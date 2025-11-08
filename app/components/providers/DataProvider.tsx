// Data Provider - Context provider for managing global data state

'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { DataPoint, FilterOptions, PerformanceMetrics } from '@/lib/types';
import { useDataStream } from '@/hooks/useDataStream';
import { usePerformanceMonitor } from '@/hooks/usePerformanceMonitor';

interface DataContextValue {
  // Data
  data: DataPoint[];
  filteredData: DataPoint[];
  
  // Streaming controls
  isStreaming: boolean;
  toggleStreaming: () => void;
  clearData: () => void;
  resetData: () => void;
  
  // Filters
  applyFilters: (filters: FilterOptions) => void;
  
  // Stats
  getDataStats: () => {
    count: number;
    min: number;
    max: number;
    avg: number;
    latest: DataPoint | null;
  };
  
  // Performance
  performanceMetrics: PerformanceMetrics;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

interface DataProviderProps {
  children: ReactNode;
  initialDataPoints?: number;
  updateInterval?: number;
  maxDataPoints?: number;
  autoStart?: boolean;
}

export function DataProvider({
  children,
  initialDataPoints = 10000,
  updateInterval = 100,
  maxDataPoints = 20000,
  autoStart = true,
}: DataProviderProps) {
  const {
    data,
    filteredData,
    isStreaming,
    toggleStreaming,
    clearData,
    resetData,
    applyFilters,
    getDataStats,
  } = useDataStream({
    initialDataPoints,
    updateInterval,
    maxDataPoints,
    autoStart,
  });

  const { metrics: performanceMetrics } = usePerformanceMonitor({
    dataPointCount: filteredData.length,
    updateInterval: 2000,
    enabled: false, // Disabled for better performance
  });

  const value: DataContextValue = {
    data,
    filteredData,
    isStreaming,
    toggleStreaming,
    clearData,
    resetData,
    applyFilters,
    getDataStats,
    performanceMetrics,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
