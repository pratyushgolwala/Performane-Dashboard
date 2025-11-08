// Core types for the dashboard

export interface DataPoint {
  timestamp: number;
  value: number;
  category?: string;
  metadata?: Record<string, any>;
}

export interface ChartData {
  points: DataPoint[];
  minValue: number;
  maxValue: number;
  minTime: number;
  maxTime: number;
}

export interface TimeRange {
  start: number;
  end: number;
}

export interface AggregationPeriod {
  value: '1min' | '5min' | '1hour' | 'none';
  label: string;
  milliseconds: number;
}

export interface FilterOptions {
  timeRange: TimeRange;
  categories: string[];
  valueRange: [number, number];
  aggregationPeriod: AggregationPeriod;
}

export interface ChartDimensions {
  width: number;
  height: number;
  padding: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  dataPoints: number;
  memoryUsage: number;
  renderTime: number;
}

export interface HeatmapCell {
  x: number;
  y: number;
  value: number;
  color: string;
}

export type ChartType = 'line' | 'bar' | 'scatter' | 'heatmap';

export interface VirtualizationConfig {
  itemHeight: number;
  bufferSize: number;
  totalItems: number;
}

export interface VirtualizedRange {
  startIndex: number;
  endIndex: number;
  offsetY: number;
}
