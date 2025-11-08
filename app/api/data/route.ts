// API route for data endpoints using Edge Runtime

import { NextRequest, NextResponse } from 'next/server';
import { dataGenerator } from '@/lib/dataGenerator';

// Enable Edge Runtime for optimal performance
export const runtime = 'edge';

// Enable streaming for large datasets
export const dynamic = 'force-dynamic';

// GET - Fetch initial or batch data
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const count = parseInt(searchParams.get('count') || '1000', 10);
  const startTime = searchParams.get('startTime') 
    ? parseInt(searchParams.get('startTime')!, 10)
    : undefined;

  try {
    const data = dataGenerator.generateInitialData(count, startTime);

    return NextResponse.json({
      success: true,
      data,
      meta: {
        count: data.length,
        startTime: data[0]?.timestamp,
        endTime: data[data.length - 1]?.timestamp,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to generate data' },
      { status: 500 }
    );
  }
}

// POST - Generate custom data based on parameters
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      count = 1000,
      baseValue = 100,
      volatility = 10,
      trend = 0.001,
      categories = ['A', 'B', 'C', 'D'],
      startTime,
    } = body;

    const customGenerator = new (dataGenerator.constructor as any)(
      baseValue,
      volatility,
      trend,
      categories
    );

    const data = customGenerator.generateInitialData(count, startTime);

    return NextResponse.json({
      success: true,
      data,
      meta: {
        count: data.length,
        parameters: { baseValue, volatility, trend, categories },
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to generate custom data' },
      { status: 500 }
    );
  }
}
