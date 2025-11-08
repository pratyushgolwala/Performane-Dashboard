// Custom hook for high-performance chart rendering

'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { DataPoint, ChartDimensions } from '@/lib/types';
import { CanvasRenderer, calculateChartDimensions } from '@/lib/canvasUtils';
import { AnimationScheduler, rafThrottle } from '@/lib/performanceUtils';

interface UseChartRendererOptions {
  data: DataPoint[];
  width: number;
  height: number;
  onRenderComplete?: (renderTime: number) => void;
}

export function useChartRenderer(options: UseChartRendererOptions) {
  const { data, width, height, onRenderComplete } = options;
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const animationSchedulerRef = useRef<AnimationScheduler | null>(null);
  const [dimensions, setDimensions] = useState<ChartDimensions>(
    calculateChartDimensions(width, height)
  );

  // Initialize canvas and renderer
  useEffect(() => {
    if (!canvasRef.current) return;

    try {
      rendererRef.current = new CanvasRenderer(canvasRef.current);
      rendererRef.current.setupCanvas(canvasRef.current, width, height);
      animationSchedulerRef.current = new AnimationScheduler();
    } catch (error) {
      console.error('Failed to initialize canvas renderer:', error);
    }

    return () => {
      animationSchedulerRef.current?.stop();
    };
  }, [width, height]);

  // Update dimensions when size changes
  useEffect(() => {
    const newDimensions = calculateChartDimensions(width, height);
    setDimensions(newDimensions);

    if (canvasRef.current && rendererRef.current) {
      rendererRef.current.setupCanvas(canvasRef.current, width, height);
    }
  }, [width, height]);

  const renderLine = useCallback(
    (color?: string, lineWidth?: number) => {
      if (!rendererRef.current || !canvasRef.current) return;

      const startTime = performance.now();
      
      rendererRef.current.clear(width, height);
      rendererRef.current.drawGrid(dimensions);
      rendererRef.current.drawAxes(dimensions);
      rendererRef.current.drawLine(data, dimensions, color, lineWidth);

      const endTime = performance.now();
      onRenderComplete?.(endTime - startTime);
    },
    [data, dimensions, width, height, onRenderComplete]
  );

  const renderBars = useCallback(
    (color?: string) => {
      if (!rendererRef.current || !canvasRef.current) return;

      const startTime = performance.now();
      
      rendererRef.current.clear(width, height);
      rendererRef.current.drawGrid(dimensions);
      rendererRef.current.drawAxes(dimensions);
      rendererRef.current.drawBars(data, dimensions, color);

      const endTime = performance.now();
      onRenderComplete?.(endTime - startTime);
    },
    [data, dimensions, width, height, onRenderComplete]
  );

  const renderScatter = useCallback(
    (color?: string, radius?: number) => {
      if (!rendererRef.current || !canvasRef.current) return;

      const startTime = performance.now();
      
      rendererRef.current.clear(width, height);
      rendererRef.current.drawGrid(dimensions);
      rendererRef.current.drawAxes(dimensions);
      rendererRef.current.drawScatter(data, dimensions, color, radius);

      const endTime = performance.now();
      onRenderComplete?.(endTime - startTime);
    },
    [data, dimensions, width, height, onRenderComplete]
  );

  const renderHeatmap = useCallback(
    (
      heatmapData: number[][],
      colorScale: (value: number, min: number, max: number) => string
    ) => {
      if (!rendererRef.current || !canvasRef.current) return;

      const startTime = performance.now();
      
      rendererRef.current.clear(width, height);
      rendererRef.current.drawAxes(dimensions);
      rendererRef.current.drawHeatmap(heatmapData, dimensions, colorScale);

      const endTime = performance.now();
      onRenderComplete?.(endTime - startTime);
    },
    [dimensions, width, height, onRenderComplete]
  );

  const clear = useCallback(() => {
    if (!rendererRef.current) return;
    rendererRef.current.clear(width, height);
  }, [width, height]);

  const getRenderer = useCallback(() => {
    return rendererRef.current;
  }, []);

  const startAnimation = useCallback((callback: (timestamp: number) => void) => {
    animationSchedulerRef.current?.start(callback);
  }, []);

  const stopAnimation = useCallback(() => {
    animationSchedulerRef.current?.stop();
  }, []);

  return {
    canvasRef,
    dimensions,
    renderLine,
    renderBars,
    renderScatter,
    renderHeatmap,
    clear,
    getRenderer,
    startAnimation,
    stopAnimation,
  };
}
