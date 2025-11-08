// High-performance data generator for realistic time-series data

import { DataPoint } from './types';

export class DataGenerator {
  private baseValue: number;
  private volatility: number;
  private trend: number;
  private categories: string[];

  constructor(
    baseValue: number = 100,
    volatility: number = 10,
    trend: number = 0.001,
    categories: string[] = ['A', 'B', 'C', 'D']
  ) {
    this.baseValue = baseValue;
    this.volatility = volatility;
    this.trend = trend;
    this.categories = categories;
  }

  // Generate initial dataset
  generateInitialData(count: number, startTime?: number): DataPoint[] {
    const data: DataPoint[] = [];
    const start = startTime || Date.now() - count * 100;
    let currentValue = this.baseValue;

    for (let i = 0; i < count; i++) {
      const timestamp = start + i * 100;
      const noise = (Math.random() - 0.5) * this.volatility * 2;
      currentValue += noise + this.trend;
      
      data.push({
        timestamp,
        value: Math.max(0, currentValue),
        category: this.categories[Math.floor(Math.random() * this.categories.length)],
        metadata: {
          index: i,
        },
      });
    }

    return data;
  }

  // Generate single data point for real-time updates
  generateNextPoint(previousValue: number, timestamp?: number): DataPoint {
    const noise = (Math.random() - 0.5) * this.volatility * 2;
    const newValue = Math.max(0, previousValue + noise + this.trend);

    return {
      timestamp: timestamp || Date.now(),
      value: newValue,
      category: this.categories[Math.floor(Math.random() * this.categories.length)],
      metadata: {
        delta: newValue - previousValue,
      },
    };
  }

  // Generate batch of points for real-time updates
  generateBatch(previousValue: number, count: number, startTime?: number): DataPoint[] {
    const batch: DataPoint[] = [];
    let currentValue = previousValue;
    const start = startTime || Date.now();

    for (let i = 0; i < count; i++) {
      const point = this.generateNextPoint(currentValue, start + i * 100);
      batch.push(point);
      currentValue = point.value;
    }

    return batch;
  }

  // Generate heatmap data
  generateHeatmapData(rows: number, cols: number): number[][] {
    const data: number[][] = [];
    
    for (let i = 0; i < rows; i++) {
      const row: number[] = [];
      for (let j = 0; j < cols; j++) {
        // Create interesting patterns
        const wave = Math.sin(i * 0.2) * Math.cos(j * 0.2);
        const noise = Math.random() * 0.3;
        row.push((wave + 1) * 50 + noise * 20);
      }
      data.push(row);
    }

    return data;
  }
}

// Singleton instance for consistent data generation
export const dataGenerator = new DataGenerator();

// Utility functions for data manipulation
export function aggregateData(
  data: DataPoint[],
  periodMs: number
): DataPoint[] {
  if (periodMs === 0 || data.length === 0) return data;

  const aggregated: DataPoint[] = [];
  const buckets = new Map<number, DataPoint[]>();

  // Group data into time buckets
  data.forEach(point => {
    const bucketKey = Math.floor(point.timestamp / periodMs) * periodMs;
    if (!buckets.has(bucketKey)) {
      buckets.set(bucketKey, []);
    }
    buckets.get(bucketKey)!.push(point);
  });

  // Aggregate each bucket
  buckets.forEach((points, timestamp) => {
    const sum = points.reduce((acc, p) => acc + p.value, 0);
    const avg = sum / points.length;
    
    aggregated.push({
      timestamp,
      value: avg,
      category: points[0].category,
      metadata: {
        count: points.length,
        min: Math.min(...points.map(p => p.value)),
        max: Math.max(...points.map(p => p.value)),
      },
    });
  });

  return aggregated.sort((a, b) => a.timestamp - b.timestamp);
}

export function filterDataByTimeRange(
  data: DataPoint[],
  start: number,
  end: number
): DataPoint[] {
  return data.filter(point => point.timestamp >= start && point.timestamp <= end);
}

export function filterDataByCategory(
  data: DataPoint[],
  categories: string[]
): DataPoint[] {
  if (categories.length === 0) return data;
  return data.filter(point => point.category && categories.includes(point.category));
}

export function filterDataByValueRange(
  data: DataPoint[],
  min: number,
  max: number
): DataPoint[] {
  return data.filter(point => point.value >= min && point.value <= max);
}

// Downsample data for better performance when zoomed out
export function downsampleData(data: DataPoint[], targetPoints: number): DataPoint[] {
  if (data.length <= targetPoints) return data;

  const downsampledData: DataPoint[] = [];
  const bucketSize = Math.ceil(data.length / targetPoints);

  for (let i = 0; i < data.length; i += bucketSize) {
    const bucket = data.slice(i, i + bucketSize);
    const maxPoint = bucket.reduce((max, point) => 
      point.value > max.value ? point : max
    );
    const minPoint = bucket.reduce((min, point) => 
      point.value < min.value ? point : min
    );
    
    // Include both max and min to preserve visual shape
    if (maxPoint.timestamp !== minPoint.timestamp) {
      downsampledData.push(minPoint, maxPoint);
    } else {
      downsampledData.push(maxPoint);
    }
  }

  return downsampledData.sort((a, b) => a.timestamp - b.timestamp);
}
