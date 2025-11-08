// High-performance Bar Chart component using Canvas

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DataPoint } from '@/lib/types';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { getCategoryColor } from '@/lib/canvasUtils';

interface BarChartProps {
  data: DataPoint[];
  width?: number;
  height?: number;
  color?: string;
  showGrid?: boolean;
  groupByCategory?: boolean;
  onRenderComplete?: (renderTime: number) => void;
}

export default function BarChart({
  data,
  width = 800,
  height = 400,
  color = '#3b82f6',
  showGrid = true,
  groupByCategory = false,
  onRenderComplete,
}: BarChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width, height });
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const {
    canvasRef,
    renderBars,
    dimensions: chartDimensions,
    getRenderer,
  } = useChartRenderer({
    data,
    width: dimensions.width,
    height: dimensions.height,
    onRenderComplete,
  });

  // Handle responsive sizing
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({
          width: width || rect.width,
          height: height || rect.height,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [width, height]);

  // Render chart when data changes
  useEffect(() => {
    if (data.length === 0) return;

    if (groupByCategory) {
      renderBarsByCategory();
    } else {
      renderBars(color);
    }
  }, [data, color, groupByCategory, renderBars]);

  // Render bars grouped by category
  const renderBarsByCategory = () => {
    const renderer = getRenderer();
    if (!renderer || !canvasRef.current) return;

    renderer.clear(dimensions.width, dimensions.height);
    renderer.drawGrid(chartDimensions);
    renderer.drawAxes(chartDimensions);

    const categories = Array.from(new Set(data.map(d => d.category).filter(Boolean)));
    const { padding } = chartDimensions;
    const chartWidth = dimensions.width - padding.left - padding.right;
    const chartHeight = dimensions.height - padding.top - padding.bottom;

    const minValue = Math.min(...data.map(d => d.value), 0);
    const maxValue = Math.max(...data.map(d => d.value));
    const yScale = chartHeight / (maxValue - minValue || 1);

    const barWidth = Math.max(1, chartWidth / data.length - 2);

    data.forEach((point, index) => {
      const x = padding.left + (index * chartWidth) / data.length;
      const barHeight = (point.value - minValue) * yScale;
      const y = padding.top + chartHeight - barHeight;

      const barColor = point.category ? getCategoryColor(point.category) : color;
      
      const ctx = renderer.getContext();
      ctx.fillStyle = hoveredIndex === index ? barColor.replace('1)', '0.8)') : barColor;
      ctx.fillRect(x, y, barWidth, barHeight);
    });
  };

  // Handle mouse move for hover effect
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    
    const { padding } = chartDimensions;
    const chartWidth = dimensions.width - padding.left - padding.right;
    const barWidth = chartWidth / data.length;
    const index = Math.floor((x - padding.left) / barWidth);

    if (index >= 0 && index < data.length) {
      setHoveredIndex(index);
    } else {
      setHoveredIndex(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
  };

  // Get stats for display
  const stats = {
    min: data.length > 0 ? Math.min(...data.map(d => d.value)) : 0,
    max: data.length > 0 ? Math.max(...data.map(d => d.value)) : 0,
    avg: data.length > 0 ? data.reduce((sum, d) => sum + d.value, 0) / data.length : 0,
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-gray-900 rounded-xl shadow-lg border border-gray-700 overflow-hidden"
    >
      <div className="absolute top-3 left-3 z-10 bg-gray-800/90 backdrop-blur-sm px-3 py-2 rounded-lg border border-gray-700">
        <div className="flex gap-4 text-xs">
          <div>
            <span className="text-gray-400">Bars: </span>
            <span className="font-semibold text-white">{data.length}</span>
          </div>
          <div>
            <span className="text-gray-400">Avg: </span>
            <span className="font-semibold text-white">{stats.avg.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="w-full h-full p-4">
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        />
      </div>

      {hoveredIndex !== null && data[hoveredIndex] && (
        <div className="absolute bottom-3 right-3 z-10 bg-blue-600/90 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-xs border border-blue-400">
          <div className="font-semibold">Bar {hoveredIndex + 1}</div>
          <div className="text-blue-100">Value: {data[hoveredIndex].value.toFixed(2)}</div>
          {data[hoveredIndex].category && (
            <div className="text-blue-100">Category: {data[hoveredIndex].category}</div>
          )}
        </div>
      )}
    </div>
  );
}

// Stacked bar chart variant
export function StackedBarChart({
  data,
  width = 800,
  height = 400,
  onRenderComplete,
}: Omit<BarChartProps, 'color' | 'groupByCategory'>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width, height });

  const {
    canvasRef,
    dimensions: chartDimensions,
    getRenderer,
  } = useChartRenderer({
    data,
    width: dimensions.width,
    height: dimensions.height,
    onRenderComplete,
  });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({
          width: width || rect.width,
          height: height || rect.height,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [width, height]);

  useEffect(() => {
    if (data.length === 0) return;

    const renderer = getRenderer();
    if (!renderer || !canvasRef.current) return;

    renderer.clear(dimensions.width, dimensions.height);
    renderer.drawGrid(chartDimensions);
    renderer.drawAxes(chartDimensions);

    // Group data by time bucket
    const bucketSize = Math.ceil(data.length / 50); // 50 bars max
    const buckets: { [key: string]: DataPoint[] } = {};

    for (let i = 0; i < data.length; i += bucketSize) {
      const bucketKey = Math.floor(i / bucketSize).toString();
      buckets[bucketKey] = data.slice(i, i + bucketSize);
    }

    // Render stacked bars
    const { padding } = chartDimensions;
    const chartWidth = dimensions.width - padding.left - padding.right;
    const chartHeight = dimensions.height - padding.top - padding.bottom;
    const barWidth = Math.max(1, chartWidth / Object.keys(buckets).length - 4);

    Object.entries(buckets).forEach(([key, points], index) => {
      const categories = Array.from(new Set(points.map(p => p.category).filter(Boolean)));
      let currentY = padding.top + chartHeight;

      categories.forEach(category => {
        const categoryPoints = points.filter(p => p.category === category);
        const sum = categoryPoints.reduce((acc, p) => acc + p.value, 0);
        const barHeight = (sum / 100) * 2; // Scale appropriately

        currentY -= barHeight;
        const x = padding.left + index * (barWidth + 4);

        const ctx = renderer.getContext();
        ctx.fillStyle = getCategoryColor(category || '');
        ctx.fillRect(x, currentY, barWidth, barHeight);
      });
    });
  }, [data, dimensions, chartDimensions, getRenderer]);

  return (
    <div ref={containerRef} className="relative w-full h-full bg-gray-900 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
      <div className="w-full h-full p-4">
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}
