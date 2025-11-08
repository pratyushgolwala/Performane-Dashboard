import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

// In-memory storage for web vitals (use a database in production)
const webVitalsData: Array<{
  name: string;
  value: number;
  rating: string;
  delta: number;
  id: string;
  timestamp: number;
  url: string;
  userAgent: string;
}> = [];

// Maximum number of entries to keep in memory
const MAX_ENTRIES = 1000;

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Validate the data
    if (!data.name || typeof data.value !== 'number') {
      return NextResponse.json(
        { error: 'Invalid web vitals data' },
        { status: 400 }
      );
    }

    // Store the metric
    webVitalsData.push({
      name: data.name,
      value: data.value,
      rating: data.rating || 'unknown',
      delta: data.delta || 0,
      id: data.id || '',
      timestamp: data.timestamp || Date.now(),
      url: data.url || '',
      userAgent: data.userAgent || '',
    });

    // Keep only the most recent entries
    if (webVitalsData.length > MAX_ENTRIES) {
      webVitalsData.splice(0, webVitalsData.length - MAX_ENTRIES);
    }

    // In production, you would store this in a database like:
    // await db.webVitals.create({ data });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error processing web vitals:', error);
    return NextResponse.json(
      { error: 'Failed to process web vitals' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const metric = searchParams.get('metric');
    const limit = parseInt(searchParams.get('limit') || '100');

    let filteredData = webVitalsData;

    // Filter by metric name if specified
    if (metric) {
      filteredData = webVitalsData.filter((entry) => entry.name === metric);
    }

    // Get the most recent entries
    const recentData = filteredData.slice(-limit);

    // Calculate statistics
    const stats = calculateStats(filteredData);

    return NextResponse.json({
      data: recentData,
      stats,
      total: filteredData.length,
    });
  } catch (error) {
    console.error('Error retrieving web vitals:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve web vitals' },
      { status: 500 }
    );
  }
}

function calculateStats(data: typeof webVitalsData) {
  if (data.length === 0) {
    return null;
  }

  const metrics = ['CLS', 'FCP', 'LCP', 'TTFB', 'INP'];
  const statsByMetric: Record<string, any> = {};

  for (const metricName of metrics) {
    const metricData = data.filter((entry) => entry.name === metricName);
    
    if (metricData.length > 0) {
      const values = metricData.map((entry) => entry.value);
      const sum = values.reduce((a, b) => a + b, 0);
      const avg = sum / values.length;
      const sortedValues = [...values].sort((a, b) => a - b);
      const p75 = sortedValues[Math.floor(sortedValues.length * 0.75)];
      const p95 = sortedValues[Math.floor(sortedValues.length * 0.95)];
      
      statsByMetric[metricName] = {
        count: metricData.length,
        avg: Math.round(avg * 100) / 100,
        min: Math.min(...values),
        max: Math.max(...values),
        p75: Math.round(p75 * 100) / 100,
        p95: Math.round(p95 * 100) / 100,
        goodCount: metricData.filter((e) => e.rating === 'good').length,
        needsImprovementCount: metricData.filter((e) => e.rating === 'needs-improvement').length,
        poorCount: metricData.filter((e) => e.rating === 'poor').length,
      };
    }
  }

  return statsByMetric;
}
