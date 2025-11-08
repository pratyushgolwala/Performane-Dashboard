// Server Actions for data operations
'use server';

import { revalidatePath } from 'next/cache';

export interface DataPoint {
  timestamp: number;
  value: number;
  category?: string;
  metadata?: Record<string, unknown>;
}

export interface ChartConfig {
  id: string;
  name: string;
  type: 'line' | 'bar' | 'scatter' | 'heatmap';
  color: string;
  settings: Record<string, any>;
  createdAt: number;
  updatedAt: number;
}

// In-memory storage for demo (use database in production)
const chartConfigs: Map<string, ChartConfig> = new Map();
const dataSets: Map<string, DataPoint[]> = new Map();

/**
 * Save chart configuration
 */
export async function saveChartConfig(config: Omit<ChartConfig, 'createdAt' | 'updatedAt'>) {
  'use server';
  
  const now = Date.now();
  const fullConfig: ChartConfig = {
    ...config,
    createdAt: chartConfigs.get(config.id)?.createdAt || now,
    updatedAt: now,
  };

  chartConfigs.set(config.id, fullConfig);
  
  // Revalidate the dashboard page
  revalidatePath('/dashboard');
  
  return { success: true, config: fullConfig };
}

/**
 * Get chart configuration by ID
 */
export async function getChartConfig(id: string) {
  'use server';
  
  const config = chartConfigs.get(id);
  
  if (!config) {
    return { success: false, error: 'Configuration not found' };
  }
  
  return { success: true, config };
}

/**
 * Get all chart configurations
 */
export async function getAllChartConfigs() {
  'use server';
  
  const configs = Array.from(chartConfigs.values()).sort(
    (a, b) => b.updatedAt - a.updatedAt
  );
  
  return { success: true, configs };
}

/**
 * Delete chart configuration
 */
export async function deleteChartConfig(id: string) {
  'use server';
  
  const deleted = chartConfigs.delete(id);
  
  if (deleted) {
    revalidatePath('/dashboard');
  }
  
  return { success: deleted };
}

/**
 * Save data set
 */
export async function saveDataSet(id: string, data: DataPoint[]) {
  'use server';
  
  dataSets.set(id, data);
  revalidatePath('/dashboard');
  
  return { success: true, count: data.length };
}

/**
 * Get data set by ID
 */
export async function getDataSet(id: string) {
  'use server';
  
  const data = dataSets.get(id);
  
  if (!data) {
    return { success: false, error: 'Data set not found' };
  }
  
  return { success: true, data };
}

/**
 * Export data to JSON
 */
export async function exportDataToJSON(id: string) {
  'use server';
  
  const data = dataSets.get(id);
  
  if (!data) {
    return { success: false, error: 'Data set not found' };
  }
  
  const jsonString = JSON.stringify(data, null, 2);
  const base64 = Buffer.from(jsonString).toString('base64');
  
  return {
    success: true,
    data: base64,
    filename: `dataset-${id}-${Date.now()}.json`,
  };
}

/**
 * Import data from JSON
 */
export async function importDataFromJSON(id: string, base64Data: string) {
  'use server';
  
  try {
    const jsonString = Buffer.from(base64Data, 'base64').toString('utf-8');
    const data = JSON.parse(jsonString) as DataPoint[];
    
    // Validate data structure
    if (!Array.isArray(data) || data.length === 0) {
      return { success: false, error: 'Invalid data format' };
    }
    
    dataSets.set(id, data);
    revalidatePath('/dashboard');
    
    return { success: true, count: data.length };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to import data',
    };
  }
}

/**
 * Clear all data and configurations
 */
export async function clearAllData() {
  'use server';
  
  chartConfigs.clear();
  dataSets.clear();
  revalidatePath('/dashboard');
  
  return { success: true };
}

/**
 * Get data statistics
 */
export async function getDataStatistics(id: string) {
  'use server';
  
  const data = dataSets.get(id);
  
  if (!data || data.length === 0) {
    return { success: false, error: 'Data set not found or empty' };
  }
  
  const values = data.map(d => d.value);
  const sum = values.reduce((a, b) => a + b, 0);
  const avg = sum / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  
  const sortedValues = [...values].sort((a, b) => a - b);
  const median = sortedValues[Math.floor(sortedValues.length / 2)];
  
  // Calculate standard deviation
  const squaredDiffs = values.map(v => Math.pow(v - avg, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  const stdDev = Math.sqrt(variance);
  
  return {
    success: true,
    statistics: {
      count: data.length,
      sum,
      avg,
      min,
      max,
      median,
      stdDev,
      variance,
    },
  };
}
