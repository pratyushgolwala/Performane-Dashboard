// Hook for using Web Worker for data processing

'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { DataPoint } from '@/lib/types';

interface WorkerMessage {
  type: 'generate' | 'aggregate' | 'filter' | 'downsample';
  payload: any;
}

interface WorkerResponse {
  type: string;
  data: any;
  performanceMetrics?: {
    processingTime: number;
    dataPoints: number;
  };
}

interface UseDataWorkerOptions {
  onProcessingComplete?: (metrics: { processingTime: number; dataPoints: number }) => void;
}

export function useDataWorker(options?: UseDataWorkerOptions) {
  const workerRef = useRef<Worker | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize worker
  useEffect(() => {
    // Check if Web Workers are supported
    if (typeof Worker === 'undefined') {
      setError('Web Workers are not supported in this browser');
      return;
    }

    try {
      // Create worker from public directory
      workerRef.current = new Worker('/workers/dataWorker.js');

      workerRef.current.onerror = (e) => {
        console.error('Worker error:', e);
        setError('Worker error occurred');
      };

      return () => {
        workerRef.current?.terminate();
      };
    } catch (e) {
      console.error('Failed to create worker:', e);
      setError('Failed to initialize worker');
    }
  }, []);

  // Generate data points
  const generateData = useCallback(
    (count: number, startTime?: number): Promise<DataPoint[]> => {
      return new Promise((resolve, reject) => {
        if (!workerRef.current) {
          reject(new Error('Worker not initialized'));
          return;
        }

        setIsProcessing(true);

        const handleMessage = (e: MessageEvent<WorkerResponse>) => {
          workerRef.current?.removeEventListener('message', handleMessage);
          setIsProcessing(false);

          if (e.data.type === 'error') {
            reject(new Error(e.data.data.message));
            return;
          }

          if (e.data.performanceMetrics && options?.onProcessingComplete) {
            options.onProcessingComplete(e.data.performanceMetrics);
          }

          resolve(e.data.data);
        };

        workerRef.current.addEventListener('message', handleMessage);

        const message: WorkerMessage = {
          type: 'generate',
          payload: { count, startTime: startTime || Date.now() },
        };

        workerRef.current.postMessage(message);
      });
    },
    [options]
  );

  // Aggregate data
  const aggregateData = useCallback(
    (data: DataPoint[], periodMs: number): Promise<DataPoint[]> => {
      return new Promise((resolve, reject) => {
        if (!workerRef.current) {
          reject(new Error('Worker not initialized'));
          return;
        }

        setIsProcessing(true);

        const handleMessage = (e: MessageEvent<WorkerResponse>) => {
          workerRef.current?.removeEventListener('message', handleMessage);
          setIsProcessing(false);

          if (e.data.type === 'error') {
            reject(new Error(e.data.data.message));
            return;
          }

          if (e.data.performanceMetrics && options?.onProcessingComplete) {
            options.onProcessingComplete(e.data.performanceMetrics);
          }

          resolve(e.data.data);
        };

        workerRef.current.addEventListener('message', handleMessage);

        const message: WorkerMessage = {
          type: 'aggregate',
          payload: { data, periodMs },
        };

        workerRef.current.postMessage(message);
      });
    },
    [options]
  );

  // Filter data
  const filterData = useCallback(
    (
      data: DataPoint[],
      filters: {
        categories?: string[];
        valueRange?: [number, number];
        timeRange?: { start: number; end: number };
      }
    ): Promise<DataPoint[]> => {
      return new Promise((resolve, reject) => {
        if (!workerRef.current) {
          reject(new Error('Worker not initialized'));
          return;
        }

        setIsProcessing(true);

        const handleMessage = (e: MessageEvent<WorkerResponse>) => {
          workerRef.current?.removeEventListener('message', handleMessage);
          setIsProcessing(false);

          if (e.data.type === 'error') {
            reject(new Error(e.data.data.message));
            return;
          }

          if (e.data.performanceMetrics && options?.onProcessingComplete) {
            options.onProcessingComplete(e.data.performanceMetrics);
          }

          resolve(e.data.data);
        };

        workerRef.current.addEventListener('message', handleMessage);

        const message: WorkerMessage = {
          type: 'filter',
          payload: { data, filters },
        };

        workerRef.current.postMessage(message);
      });
    },
    [options]
  );

  // Downsample data
  const downsampleData = useCallback(
    (data: DataPoint[], targetPoints: number): Promise<DataPoint[]> => {
      return new Promise((resolve, reject) => {
        if (!workerRef.current) {
          reject(new Error('Worker not initialized'));
          return;
        }

        setIsProcessing(true);

        const handleMessage = (e: MessageEvent<WorkerResponse>) => {
          workerRef.current?.removeEventListener('message', handleMessage);
          setIsProcessing(false);

          if (e.data.type === 'error') {
            reject(new Error(e.data.data.message));
            return;
          }

          if (e.data.performanceMetrics && options?.onProcessingComplete) {
            options.onProcessingComplete(e.data.performanceMetrics);
          }

          resolve(e.data.data);
        };

        workerRef.current.addEventListener('message', handleMessage);

        const message: WorkerMessage = {
          type: 'downsample',
          payload: { data, targetPoints },
        };

        workerRef.current.postMessage(message);
      });
    },
    [options]
  );

  return {
    generateData,
    aggregateData,
    filterData,
    downsampleData,
    isProcessing,
    error,
  };
}
