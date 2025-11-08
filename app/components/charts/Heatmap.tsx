// High-performance Heatmap component using Canvas

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { interpolateColor } from '@/lib/canvasUtils';
import { dataGenerator } from '@/lib/dataGenerator';

interface HeatmapProps {
  data?: number[][];
  rows?: number;
  cols?: number;
  width?: number;
  height?: number;
  showColorScale?: boolean;
  onRenderComplete?: (renderTime: number) => void;
}

export default function Heatmap({
  data: providedData,
  rows = 50,
  cols = 50,
  width = 800,
  height = 400,
  showColorScale = true,
  onRenderComplete,
}: HeatmapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width, height });
  const [heatmapData, setHeatmapData] = useState<number[][]>([]);
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number; value: number } | null>(null);

  const {
    canvasRef,
    renderHeatmap,
    dimensions: chartDimensions,
  } = useChartRenderer({
    data: [],
    width: dimensions.width,
    height: dimensions.height,
    onRenderComplete,
  });

  // Generate or use provided data
  useEffect(() => {
    if (providedData) {
      setHeatmapData(providedData);
    } else {
      const generated = dataGenerator.generateHeatmapData(rows, cols);
      setHeatmapData(generated);
    }
  }, [providedData, rows, cols]);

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

  // Render heatmap when data changes
  useEffect(() => {
    if (heatmapData.length === 0) return;

    renderHeatmap(heatmapData, interpolateColor);
  }, [heatmapData, renderHeatmap]);

  // Handle mouse move for hover
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || heatmapData.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const { padding } = chartDimensions;
    const chartWidth = dimensions.width - padding.left - padding.right;
    const chartHeight = dimensions.height - padding.top - padding.bottom;

    const cellWidth = chartWidth / heatmapData[0].length;
    const cellHeight = chartHeight / heatmapData.length;

    const col = Math.floor((mouseX - padding.left) / cellWidth);
    const row = Math.floor((mouseY - padding.top) / cellHeight);

    if (
      row >= 0 &&
      row < heatmapData.length &&
      col >= 0 &&
      col < heatmapData[0].length
    ) {
      setHoveredCell({
        row,
        col,
        value: heatmapData[row][col],
      });
    } else {
      setHoveredCell(null);
    }
  };

  const handleMouseLeave = () => {
    setHoveredCell(null);
  };

  // Calculate statistics
  const stats = heatmapData.length > 0 ? (() => {
    const allValues = heatmapData.flat();
    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    const avg = allValues.reduce((a, b) => a + b, 0) / allValues.length;
    return { min, max, avg };
  })() : { min: 0, max: 0, avg: 0 };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-gray-900 rounded-xl shadow-lg border border-gray-700 overflow-hidden"
    >
      <div className="absolute top-3 left-3 z-10 bg-gray-800/90 backdrop-blur-sm px-3 py-2 rounded-lg border border-gray-700">
        <div className="font-semibold text-white mb-1 text-xs">Heatmap</div>
        <div className="text-gray-300 text-xs">
          {heatmapData.length} × {heatmapData.length > 0 ? heatmapData[0].length : 0} cells
        </div>
      </div>

      {showColorScale && (
        <div className="absolute top-3 right-3 z-10 bg-gray-800/90 backdrop-blur-sm px-3 py-2 rounded-lg border border-gray-700">
          <div className="font-semibold text-white mb-2 text-xs">Color Scale</div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded border border-gray-600" style={{ backgroundColor: interpolateColor(stats.max, stats.min, stats.max) }} />
              <span className="text-gray-300 text-xs">Max: {stats.max.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded border border-gray-600" style={{ backgroundColor: interpolateColor(stats.avg, stats.min, stats.max) }} />
              <span className="text-gray-300 text-xs">Avg: {stats.avg.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded border border-gray-600" style={{ backgroundColor: interpolateColor(stats.min, stats.min, stats.max) }} />
              <span className="text-gray-300 text-xs">Min: {stats.min.toFixed(1)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="w-full h-full p-4">
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%' }}
          className="cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        />
      </div>

      {hoveredCell && (
        <div className="absolute bottom-3 left-3 z-10 bg-orange-600/90 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-xs border border-orange-400">
          <div className="font-semibold">Cell Info</div>
          <div className="text-orange-100">Row: {hoveredCell.row}, Col: {hoveredCell.col}</div>
          <div className="text-orange-100">Value: {hoveredCell.value.toFixed(2)}</div>
        </div>
      )}
    </div>
  );
}

// Animated heatmap that updates over time
export function AnimatedHeatmap({
  width = 800,
  height = 400,
  rows = 30,
  cols = 30,
  updateInterval = 500,
}: Omit<HeatmapProps, 'data'> & { updateInterval?: number }) {
  const [data, setData] = useState<number[][]>([]);

  useEffect(() => {
    // Initial data
    setData(dataGenerator.generateHeatmapData(rows, cols));

    // Update data periodically
    const interval = setInterval(() => {
      setData(dataGenerator.generateHeatmapData(rows, cols));
    }, updateInterval);

    return () => clearInterval(interval);
  }, [rows, cols, updateInterval]);

  return <Heatmap data={data} rows={rows} cols={cols} width={width} height={height} />;
}
