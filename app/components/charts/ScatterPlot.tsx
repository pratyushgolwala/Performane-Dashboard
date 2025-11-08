// High-performance Scatter Plot component using Canvas

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DataPoint } from '@/lib/types';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { getCategoryColor, canvasToDataCoords } from '@/lib/canvasUtils';

interface ScatterPlotProps {
  data: DataPoint[];
  width?: number;
  height?: number;
  color?: string;
  radius?: number;
  showGrid?: boolean;
  colorByCategory?: boolean;
  enableSelection?: boolean;
  onRenderComplete?: (renderTime: number) => void;
  onPointSelect?: (point: DataPoint) => void;
}

export default function ScatterPlot({
  data,
  width = 400,
  height = 300,
  color = '#3b82f6',
  radius = 3,
  showGrid = true,
  colorByCategory = true,
  enableSelection = true,
  onRenderComplete,
  onPointSelect,
}: ScatterPlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width, height });
  const [selectedPoint, setSelectedPoint] = useState<DataPoint | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);

  const {
    canvasRef,
    renderScatter,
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

    if (colorByCategory) {
      renderScatterByCategory();
    } else {
      renderScatter(color, radius);
    }

    // Highlight selected point if any
    if (selectedPoint) {
      highlightPoint(selectedPoint, '#ff0000', radius + 2);
    }
    if (hoveredPoint) {
      highlightPoint(hoveredPoint, '#fbbf24', radius + 1);
    }
  }, [data, color, radius, colorByCategory, renderScatter, selectedPoint, hoveredPoint]);

  // Render scatter plot with category colors
  const renderScatterByCategory = () => {
    const renderer = getRenderer();
    if (!renderer || !canvasRef.current) return;

    renderer.clear(dimensions.width, dimensions.height);
    renderer.drawGrid(chartDimensions);
    renderer.drawAxes(chartDimensions);

    const categories = Array.from(new Set(data.map(d => d.category).filter(Boolean)));

    categories.forEach(category => {
      if (!category) return;
      const categoryData = data.filter(d => d.category === category);
      const categoryColor = getCategoryColor(category);
      
      if (categoryData.length > 0) {
        const { padding } = chartDimensions;
        const chartWidth = dimensions.width - padding.left - padding.right;
        const chartHeight = dimensions.height - padding.top - padding.bottom;

        const minTime = Math.min(...data.map(d => d.timestamp));
        const maxTime = Math.max(...data.map(d => d.timestamp));
        const minValue = Math.min(...data.map(d => d.value));
        const maxValue = Math.max(...data.map(d => d.value));

        const xScale = chartWidth / (maxTime - minTime || 1);
        const yScale = chartHeight / (maxValue - minValue || 1);

        const ctx = renderer.getContext();
        ctx.fillStyle = categoryColor;

        categoryData.forEach(point => {
          const x = padding.left + (point.timestamp - minTime) * xScale;
          const y = padding.top + chartHeight - (point.value - minValue) * yScale;

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    });
  };

  // Highlight a specific point
  const highlightPoint = (point: DataPoint, highlightColor: string, highlightRadius: number) => {
    const renderer = getRenderer();
    if (!renderer || !canvasRef.current || data.length === 0) return;

    const { padding } = chartDimensions;
    const chartWidth = dimensions.width - padding.left - padding.right;
    const chartHeight = dimensions.height - padding.top - padding.bottom;

    const minTime = Math.min(...data.map(d => d.timestamp));
    const maxTime = Math.max(...data.map(d => d.timestamp));
    const minValue = Math.min(...data.map(d => d.value));
    const maxValue = Math.max(...data.map(d => d.value));

    const xScale = chartWidth / (maxTime - minTime || 1);
    const yScale = chartHeight / (maxValue - minValue || 1);

    const x = padding.left + (point.timestamp - minTime) * xScale;
    const y = padding.top + chartHeight - (point.value - minValue) * yScale;

    const ctx = renderer.getContext();
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, highlightRadius, 0, Math.PI * 2);
    ctx.stroke();
  };

  // Find nearest point to mouse position
  const findNearestPoint = (mouseX: number, mouseY: number): DataPoint | null => {
    if (data.length === 0) return null;

    const { padding } = chartDimensions;
    const chartWidth = dimensions.width - padding.left - padding.right;
    const chartHeight = dimensions.height - padding.top - padding.bottom;

    const minTime = Math.min(...data.map(d => d.timestamp));
    const maxTime = Math.max(...data.map(d => d.timestamp));
    const minValue = Math.min(...data.map(d => d.value));
    const maxValue = Math.max(...data.map(d => d.value));

    const xScale = chartWidth / (maxTime - minTime || 1);
    const yScale = chartHeight / (maxValue - minValue || 1);

    let nearestPoint: DataPoint | null = null;
    let minDistance = Infinity;
    const threshold = 10; // pixels

    data.forEach(point => {
      const x = padding.left + (point.timestamp - minTime) * xScale;
      const y = padding.top + chartHeight - (point.value - minValue) * yScale;

      const distance = Math.sqrt((x - mouseX) ** 2 + (y - mouseY) ** 2);

      if (distance < minDistance && distance < threshold) {
        minDistance = distance;
        nearestPoint = point;
      }
    });

    return nearestPoint;
  };

  // Handle mouse move for hover
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!enableSelection) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const nearest = findNearestPoint(mouseX, mouseY);
    setHoveredPoint(nearest);
  };

  // Handle click for selection
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!enableSelection) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const nearest = findNearestPoint(mouseX, mouseY);
    setSelectedPoint(nearest);
    
    if (nearest && onPointSelect) {
      onPointSelect(nearest);
    }
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-gray-900 rounded-xl shadow-lg border border-gray-700"
    >
      <div className="absolute top-2 left-2 z-10 bg-gray-800/90 backdrop-blur-sm px-2 py-1.5 rounded-lg border border-gray-700">
        <div className="flex gap-2 text-xs">
          <div>
            <span className="text-gray-400">Points: </span>
            <span className="font-semibold text-white">{data.length.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {colorByCategory && (
        <div className="absolute top-2 right-2 z-10 bg-gray-800/90 backdrop-blur-sm px-2 py-1.5 rounded-lg border border-gray-700">
          <div className="font-semibold text-white mb-1.5 text-xs">Categories</div>
          {Array.from(new Set(data.map(d => d.category).filter(Boolean))).map(category => (
            <div key={category} className="flex items-center gap-1.5 mb-1">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: getCategoryColor(category || '') }}
              />
              <span className="text-gray-300 text-xs">{category}</span>
            </div>
          ))}
        </div>
      )}

      <div className="w-full h-full p-2">
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%' }}
          className="cursor-crosshair"
          onMouseMove={handleMouseMove}
          onClick={handleClick}
          onMouseLeave={handleMouseLeave}
        />
      </div>

      {hoveredPoint && (
        <div className="absolute bottom-2 left-2 z-10 bg-purple-600/90 backdrop-blur-sm text-white px-2 py-1.5 rounded-lg text-xs border border-purple-400">
          <div className="font-semibold text-xs">Hovered</div>
          <div className="text-purple-100 text-[10px]">Val: {hoveredPoint.value.toFixed(1)}</div>
        </div>
      )}

      {selectedPoint && (
        <div className="absolute bottom-2 right-2 z-10 bg-blue-600/90 backdrop-blur-sm text-white px-2 py-1.5 rounded-lg text-xs border border-blue-400">
          <div className="font-semibold text-xs">Selected</div>
          <div className="text-blue-100 text-[10px]">Val: {selectedPoint.value.toFixed(1)}</div>
        </div>
      )}
    </div>
  );
}
