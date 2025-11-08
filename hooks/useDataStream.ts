// Custom hook for managing real-time data stream

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { DataPoint, FilterOptions } from '@/lib/types';
import { 
  dataGenerator, 
  aggregateData, 
  filterDataByTimeRange, 
  filterDataByCategory,
  filterDataByValueRange,
  downsampleData
} from '@/lib/dataGenerator';
import { CircularBuffer, BatchProcessor } from '@/lib/performanceUtils';

interface UseDataStreamOptions {
  initialDataPoints?: number;
  updateInterval?: number;
  maxDataPoints?: number;
  autoStart?: boolean;
}

export function useDataStream(options: UseDataStreamOptions = {}) {
  const {
    initialDataPoints = 10000,
    updateInterval = 100,
    maxDataPoints = 20000,
    autoStart = true,
  } = options;

  const [data, setData] = useState<DataPoint[]>([]);
  const [filteredData, setFilteredData] = useState<DataPoint[]>([]);
  const [isStreaming, setIsStreaming] = useState(autoStart);
  const dataBufferRef = useRef<CircularBuffer<DataPoint>>(
    new CircularBuffer(maxDataPoints)
  );
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const batchProcessorRef = useRef<BatchProcessor<DataPoint> | null>(null);

  // Initialize data
  useEffect(() => {
    const initialData = dataGenerator.generateInitialData(initialDataPoints);
    initialData.forEach(point => dataBufferRef.current.push(point));
    setData(initialData);
    setFilteredData(initialData);
  }, [initialDataPoints]);

  // Setup batch processor
  useEffect(() => {
    batchProcessorRef.current = new BatchProcessor<DataPoint>(
      (newPoints) => {
        const currentData = dataBufferRef.current.toArray();
        setData([...currentData]);
      },
      5, // Batch size
      50  // Max wait time
    );

    return () => {
      batchProcessorRef.current?.destroy();
    };
  }, []);

  // Start/stop streaming
  useEffect(() => {
    if (isStreaming) {
      intervalRef.current = setInterval(() => {
        const currentData = dataBufferRef.current.toArray();
        const lastValue = currentData.length > 0 
          ? currentData[currentData.length - 1].value 
          : 100;

        const newPoint = dataGenerator.generateNextPoint(lastValue);
        dataBufferRef.current.push(newPoint);
        batchProcessorRef.current?.add(newPoint);
      }, updateInterval);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isStreaming, updateInterval]);

  const applyFilters = useCallback((filters: FilterOptions) => {
    let filtered = dataBufferRef.current.toArray();

    // Apply time range filter
    if (filters.timeRange) {
      filtered = filterDataByTimeRange(
        filtered,
        filters.timeRange.start,
        filters.timeRange.end
      );
    }

    // Apply category filter
    if (filters.categories && filters.categories.length > 0) {
      filtered = filterDataByCategory(filtered, filters.categories);
    }

    // Apply value range filter
    if (filters.valueRange) {
      filtered = filterDataByValueRange(
        filtered,
        filters.valueRange[0],
        filters.valueRange[1]
      );
    }

    // Apply aggregation
    if (filters.aggregationPeriod && filters.aggregationPeriod.milliseconds > 0) {
      filtered = aggregateData(filtered, filters.aggregationPeriod.milliseconds);
    }

    // Downsample if too many points
    if (filtered.length > 5000) {
      filtered = downsampleData(filtered, 5000);
    }

    setFilteredData(filtered);
  }, []);

  const toggleStreaming = useCallback(() => {
    setIsStreaming(prev => !prev);
  }, []);

  const clearData = useCallback(() => {
    dataBufferRef.current.clear();
    setData([]);
    setFilteredData([]);
  }, []);

  const resetData = useCallback(() => {
    dataBufferRef.current.clear();
    const initialData = dataGenerator.generateInitialData(initialDataPoints);
    initialData.forEach(point => dataBufferRef.current.push(point));
    setData(initialData);
    setFilteredData(initialData);
  }, [initialDataPoints]);

  const addDataPoint = useCallback((point: DataPoint) => {
    dataBufferRef.current.push(point);
    batchProcessorRef.current?.add(point);
  }, []);

  const getDataStats = useCallback(() => {
    const currentData = dataBufferRef.current.toArray();
    if (currentData.length === 0) {
      return {
        count: 0,
        min: 0,
        max: 0,
        avg: 0,
        latest: null,
      };
    }

    const values = currentData.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const latest = currentData[currentData.length - 1];

    return { count: currentData.length, min, max, avg, latest };
  }, []);

  return {
    data,
    filteredData,
    isStreaming,
    toggleStreaming,
    clearData,
    resetData,
    addDataPoint,
    applyFilters,
    getDataStats,
  };
}
