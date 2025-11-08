// Performance Monitor component to display real-time metrics

'use client';

import React, { useEffect, useState } from 'react';
import { PerformanceMetrics } from '@/lib/types';
import { usePerformanceMonitor } from '@/hooks/usePerformanceMonitor';

interface PerformanceMonitorProps {
  dataPointCount: number;
  updateInterval?: number;
  showDetails?: boolean;
  className?: string;
}

export default function PerformanceMonitor({
  dataPointCount,
  updateInterval = 1000,
  showDetails = true,
  className = '',
}: PerformanceMonitorProps) {
  const { metrics, startFrame, endFrame } = usePerformanceMonitor({
    dataPointCount,
    updateInterval,
    enabled: true,
  });

  const [isExpanded, setIsExpanded] = useState(false);

  // Performance status indicator
  const getPerformanceStatus = () => {
    if (metrics.fps >= 55) return { color: 'green', label: 'Excellent' };
    if (metrics.fps >= 45) return { color: 'yellow', label: 'Good' };
    if (metrics.fps >= 30) return { color: 'orange', label: 'Fair' };
    return { color: 'red', label: 'Poor' };
  };

  const status = getPerformanceStatus();

  const StatusIndicator = ({ color }: { color: string }) => {
    const colorClasses = {
      green: 'bg-green-500',
      yellow: 'bg-yellow-500',
      orange: 'bg-orange-500',
      red: 'bg-red-500',
    };

    return (
      <div
        className={`w-2 h-2 rounded-full ${colorClasses[color as keyof typeof colorClasses]} animate-pulse`}
      />
    );
  };

  return (
    <div className={`bg-gradient-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-xl shadow-xl border border-gray-700/50 ${className}`}>
      {/* Compact View */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="px-4 py-3 cursor-pointer hover:bg-gray-800/50 transition-colors"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <StatusIndicator color={status.color} />
            <div>
              <div className="text-sm font-bold text-white">Performance</div>
              <div className="text-xs text-gray-400">{status.label}</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-lg font-bold text-cyan-400">{metrics.fps}</div>
              <div className="text-xs text-gray-400">FPS</div>
            </div>
            <div className="text-gray-500">
              {isExpanded ? '▼' : '▶'}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded View */}
      {isExpanded && showDetails && (
        <div className="border-t border-gray-700/50 p-4 space-y-3">
          {/* FPS Chart */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400 font-medium">Frame Rate</span>
              <span className="font-mono font-bold text-cyan-400">{metrics.fps} FPS</span>
            </div>
            <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  metrics.fps >= 55
                    ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                    : metrics.fps >= 45
                    ? 'bg-gradient-to-r from-yellow-500 to-amber-400'
                    : metrics.fps >= 30
                    ? 'bg-gradient-to-r from-orange-500 to-yellow-400'
                    : 'bg-gradient-to-r from-red-500 to-red-400'
                }`}
                style={{ width: `${Math.min((metrics.fps / 60) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* Frame Time */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400 font-medium">Frame Time</span>
              <span className="font-mono font-bold text-blue-400">
                {metrics.frameTime.toFixed(2)} ms
              </span>
            </div>
            <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  metrics.frameTime <= 16.67
                    ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                    : metrics.frameTime <= 22
                    ? 'bg-gradient-to-r from-yellow-500 to-amber-400'
                    : metrics.frameTime <= 33
                    ? 'bg-gradient-to-r from-orange-500 to-yellow-400'
                    : 'bg-gradient-to-r from-red-500 to-red-400'
                }`}
                style={{ width: `${Math.min((metrics.frameTime / 33) * 100, 100)}%` }}
              />
            </div>
          </div>

          {/* Data Points */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 font-medium">Data Points</span>
            <span className="font-mono font-bold text-purple-400">
              {metrics.dataPoints.toLocaleString()}
            </span>
          </div>

          {/* Render Time */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 font-medium">Render Time</span>
            <span className="font-mono font-bold text-pink-400">
              {metrics.renderTime.toFixed(2)} ms
            </span>
          </div>

          {/* Memory Usage */}
          {metrics.memoryUsage > 0 && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400 font-medium">Memory Usage</span>
              <span className="font-mono font-bold text-orange-400">
                {metrics.memoryUsage.toFixed(2)} MB
              </span>
            </div>
          )}

          {/* Performance Targets */}
          <div className="pt-3 border-t border-gray-700/50 space-y-2">
            <div className="text-xs font-bold text-cyan-400 mb-2 uppercase tracking-wide">Performance Targets</div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Target FPS</span>
              <span className={metrics.fps >= 60 ? 'text-green-400 font-bold' : 'text-white font-semibold'}>
                60 FPS {metrics.fps >= 60 && '✓'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Target Frame Time</span>
              <span className={metrics.frameTime <= 16.67 ? 'text-green-400 font-bold' : 'text-white font-semibold'}>
                &lt; 16.67 ms {metrics.frameTime <= 16.67 && '✓'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Response Time</span>
              <span className={metrics.renderTime <= 100 ? 'text-green-400 font-bold' : 'text-white font-semibold'}>
                &lt; 100 ms {metrics.renderTime <= 100 && '✓'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact Performance Badge
export function PerformanceBadge({ metrics }: { metrics: PerformanceMetrics }) {
  return (
    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-800 to-gray-900 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-xs font-mono border border-gray-700 shadow-lg">
      <div className="flex items-center gap-1.5">
        <span className="text-gray-400 font-medium">FPS:</span>
        <span className="font-bold text-cyan-400">{metrics.fps}</span>
      </div>
      <div className="w-px h-4 bg-gray-600" />
      <div className="flex items-center gap-1.5">
        <span className="text-gray-400 font-medium">Frame:</span>
        <span className="font-bold text-blue-400">{metrics.frameTime.toFixed(1)}ms</span>
      </div>
      <div className="w-px h-4 bg-gray-600" />
      <div className="flex items-center gap-1.5">
        <span className="text-gray-400 font-medium">Points:</span>
        <span className="font-bold text-purple-400">{(metrics.dataPoints / 1000).toFixed(1)}k</span>
      </div>
    </div>
  );
}
