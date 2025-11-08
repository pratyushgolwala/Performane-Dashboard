// Static chart configurations generated at build time
// This file is pre-generated for optimal performance

export interface ChartConfig {
  id: string;
  name: string;
  type: 'line' | 'bar' | 'scatter' | 'heatmap';
  color: string;
  lineWidth?: number;
  showGrid?: boolean;
  radius?: number;
  groupByCategory?: boolean;
  colorByCategory?: boolean;
  rows?: number;
  cols?: number;
  showColorScale?: boolean;
}

// Pre-configured chart presets
export const CHART_PRESETS: ChartConfig[] = [
  {
    id: 'default-line',
    name: 'Default Line Chart',
    type: 'line',
    color: '#3b82f6',
    lineWidth: 2,
    showGrid: true,
  },
  {
    id: 'smooth-line',
    name: 'Smooth Line Chart',
    type: 'line',
    color: '#10b981',
    lineWidth: 3,
    showGrid: false,
  },
  {
    id: 'category-bar',
    name: 'Category Bar Chart',
    type: 'bar',
    color: '#8b5cf6',
    groupByCategory: true,
  },
  {
    id: 'simple-bar',
    name: 'Simple Bar Chart',
    type: 'bar',
    color: '#f59e0b',
    groupByCategory: false,
  },
  {
    id: 'color-scatter',
    name: 'Colored Scatter Plot',
    type: 'scatter',
    color: '#ef4444',
    radius: 3,
    colorByCategory: true,
  },
  {
    id: 'simple-scatter',
    name: 'Simple Scatter Plot',
    type: 'scatter',
    color: '#06b6d4',
    radius: 2,
    colorByCategory: false,
  },
  {
    id: 'large-heatmap',
    name: 'Large Heatmap',
    type: 'heatmap',
    color: '#ec4899',
    rows: 50,
    cols: 50,
    showColorScale: true,
  },
  {
    id: 'compact-heatmap',
    name: 'Compact Heatmap',
    type: 'heatmap',
    color: '#14b8a6',
    rows: 20,
    cols: 20,
    showColorScale: false,
  },
];

// Color themes for charts
export const COLOR_THEMES = {
  default: {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#06b6d4',
  },
  dark: {
    primary: '#60a5fa',
    secondary: '#a78bfa',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
    info: '#22d3ee',
  },
  vibrant: {
    primary: '#6366f1',
    secondary: '#ec4899',
    success: '#22c55e',
    warning: '#eab308',
    error: '#dc2626',
    info: '#0ea5e9',
  },
};

// Performance optimization presets
export const PERFORMANCE_PRESETS = {
  highQuality: {
    maxDataPoints: 20000,
    downsampleThreshold: 5000,
    updateInterval: 100,
    enableAnimations: true,
  },
  balanced: {
    maxDataPoints: 10000,
    downsampleThreshold: 2000,
    updateInterval: 100,
    enableAnimations: true,
  },
  performance: {
    maxDataPoints: 5000,
    downsampleThreshold: 1000,
    updateInterval: 50,
    enableAnimations: false,
  },
};

// Grid configurations
export const GRID_CONFIGS = {
  dense: {
    xLines: 20,
    yLines: 20,
    color: '#e5e7eb',
    lineWidth: 0.5,
  },
  normal: {
    xLines: 10,
    yLines: 10,
    color: '#d1d5db',
    lineWidth: 1,
  },
  sparse: {
    xLines: 5,
    yLines: 5,
    color: '#9ca3af',
    lineWidth: 1,
  },
};

// Export helper functions
export function getChartConfigById(id: string): ChartConfig | undefined {
  return CHART_PRESETS.find((preset) => preset.id === id);
}

export function getChartConfigsByType(type: ChartConfig['type']): ChartConfig[] {
  return CHART_PRESETS.filter((preset) => preset.type === type);
}

export function getDefaultConfigForType(type: ChartConfig['type']): ChartConfig | undefined {
  return CHART_PRESETS.find((preset) => preset.type === type);
}
