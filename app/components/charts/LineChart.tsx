// High-performance Line Chart component using Canvas

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DataPoint } from '@/lib/types';
import { useChartRenderer } from '@/hooks/useChartRenderer';
import { getCategoryColor } from '@/lib/canvasUtils';

interface LineChartProps {
  data: DataPoint[];
  width?: number;
  height?: number;
  color?: string;
  lineWidth?: number;
  showGrid?: boolean;
  onRenderComplete?: (renderTime: number) => void;
}

export default function LineChart({
  data,
  width = 800,
  height = 400,
  color = '#3b82f6',
  lineWidth = 2,
  showGrid = true,
  onRenderComplete,
}: LineChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width, height });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  const {
    canvasRef,
    renderLine,
    dimensions: chartDimensions,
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

  // Render chart when data or dimensions change
  useEffect(() => {
    if (data.length > 0) {
      renderLine(color, lineWidth);
    }
  }, [data, color, lineWidth, renderLine]);

  // Handle wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoomLevel(prev => Math.max(0.5, Math.min(5, prev * delta)));
  };

  // Handle pan start
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  // Handle pan move
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    
    const deltaX = e.clientX - lastMousePosRef.current.x;
    const deltaY = e.clientY - lastMousePosRef.current.y;
    
    setOffset(prev => ({
      x: prev.x + deltaX / zoomLevel,
      y: prev.y + deltaY / zoomLevel,
    }));
    
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  // Handle pan end
  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Handle reset on double-click
  const handleDoubleClick = () => {
    setZoomLevel(1);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-gray-900 rounded-xl shadow-lg border border-gray-700 overflow-hidden"
    >
      <div className="absolute top-3 left-3 z-10 bg-gray-800/90 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-mono border border-gray-700">
        <span className="text-gray-400">Points: </span>
        <span className="font-semibold text-white">{data.length.toLocaleString()}</span>
      </div>

      {zoomLevel !== 1 && (
        <div className="absolute top-3 right-3 z-10 bg-cyan-600/90 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-mono border border-cyan-500">
          <span className="text-white font-semibold">Zoom: {zoomLevel.toFixed(1)}x</span>
        </div>
      )}
      
      <div 
        className="w-full h-full p-4"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        style={{ cursor: isDraggingRef.current ? 'grabbing' : 'grab' }}
      >
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
            transform: `scale(${zoomLevel}) translate(${offset.x}px, ${offset.y}px)`,
            transformOrigin: 'center',
            transition: isDraggingRef.current ? 'none' : 'transform 0.1s ease-out',
          }}
        />
      </div>
    </div>
  );
}

// Multi-line chart for category comparison
export function MultiLineChart({
  data,
  width = 400,
  height = 300,
  onRenderComplete,
}: Omit<LineChartProps, 'color' | 'lineWidth'>) {
  const categories = Array.from(new Set(data.map(d => d.category).filter(Boolean)));
  const [dimensions, setDimensions] = useState({ width, height });
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    canvasRef,
    renderLine,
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

    // Render each category separately
    categories.forEach(category => {
      if (!category) return;
      const categoryData = data.filter(d => d.category === category);
      const color = getCategoryColor(category);
      renderLine(color, 1.5);
    });
  }, [data, categories, renderLine]);

  return (
    <div ref={containerRef} className="relative w-full h-full bg-gray-900 rounded-xl shadow-lg border border-gray-700">
      <div className="w-full h-full p-2">
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
      </div>
      
      <div className="absolute top-2 right-2 z-10 bg-gray-800/90 backdrop-blur-sm px-2 py-1.5 rounded-lg border border-gray-700">
        <div className="font-semibold text-white mb-1.5 text-xs">Categories</div>
        {categories.map(category => (
          <div key={category} className="flex items-center gap-1.5 mb-1">
            <div
              className="w-2.5 h-2.5 rounded"
              style={{ backgroundColor: getCategoryColor(category || '') }}
            />
            <span className="text-gray-300 text-xs">{category}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
