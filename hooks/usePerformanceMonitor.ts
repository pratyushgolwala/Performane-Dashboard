// Custom hook for monitoring performance metrics

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { PerformanceMetrics } from '@/lib/types';
import { PerformanceMonitor as PerfMonitor } from '@/lib/performanceUtils';

interface UsePerformanceMonitorOptions {
  dataPointCount: number;
  updateInterval?: number;
  enabled?: boolean;
}

export function usePerformanceMonitor(options: UsePerformanceMonitorOptions) {
  const { dataPointCount, updateInterval = 1000, enabled = true } = options;
  
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 0,
    frameTime: 0,
    dataPoints: 0,
    memoryUsage: 0,
    renderTime: 0,
  });

  const monitorRef = useRef<PerfMonitor>(new PerfMonitor());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const frameCountRef = useRef<number>(0);

  // Update metrics periodically
  useEffect(() => {
    if (!enabled) return;

    intervalRef.current = setInterval(() => {
      const newMetrics = monitorRef.current.getMetrics(dataPointCount);
      setMetrics(newMetrics);
    }, updateInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [dataPointCount, updateInterval, enabled]);

  const startFrame = useCallback((): number => {
    frameCountRef.current++;
    return monitorRef.current.startFrame();
  }, []);

  const endFrame = useCallback((startTime: number): void => {
    monitorRef.current.endFrame(startTime);
  }, []);

  const reset = useCallback(() => {
    monitorRef.current.reset();
    frameCountRef.current = 0;
    setMetrics({
      fps: 0,
      frameTime: 0,
      dataPoints: 0,
      memoryUsage: 0,
      renderTime: 0,
    });
  }, []);

  const getFrameCount = useCallback(() => {
    return frameCountRef.current;
  }, []);

  return {
    metrics,
    startFrame,
    endFrame,
    reset,
    getFrameCount,
  };
}
