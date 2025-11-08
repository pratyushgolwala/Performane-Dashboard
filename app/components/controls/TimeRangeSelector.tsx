// Time Range Selector component

'use client';

import React, { useState, useCallback } from 'react';
import { TimeRange } from '@/lib/types';

interface TimeRangeSelectorProps {
  minTime: number;
  maxTime: number;
  onRangeChange: (range: TimeRange) => void;
  className?: string;
}

export default function TimeRangeSelector({
  minTime,
  maxTime,
  onRangeChange,
  className = '',
}: TimeRangeSelectorProps) {
  const [startTime, setStartTime] = useState(minTime);
  const [endTime, setEndTime] = useState(maxTime);
  const [isLive, setIsLive] = useState(true);

  const handleStartChange = useCallback((value: number) => {
    setStartTime(value);
    setIsLive(false);
    onRangeChange({ start: value, end: endTime });
  }, [endTime, onRangeChange]);

  const handleEndChange = useCallback((value: number) => {
    setEndTime(value);
    setIsLive(false);
    onRangeChange({ start: startTime, end: value });
  }, [startTime, onRangeChange]);

  const handlePreset = useCallback((preset: string) => {
    const now = Date.now();
    let start: number;

    switch (preset) {
      case '1m':
        start = now - 60 * 1000;
        break;
      case '5m':
        start = now - 5 * 60 * 1000;
        break;
      case '15m':
        start = now - 15 * 60 * 1000;
        break;
      case '30m':
        start = now - 30 * 60 * 1000;
        break;
      case '1h':
        start = now - 60 * 60 * 1000;
        break;
      case 'all':
        start = minTime;
        setIsLive(false);
        onRangeChange({ start: minTime, end: maxTime });
        return;
      default:
        start = now - 5 * 60 * 1000;
    }

    setStartTime(start);
    setEndTime(now);
    setIsLive(true);
    onRangeChange({ start, end: now });
  }, [minTime, maxTime, onRangeChange]);

  const formatTime = (timestamp: number): string => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleDateString();
  };

  const timeSpan = endTime - startTime;
  const totalSpan = maxTime - minTime;
  const startPercent = ((startTime - minTime) / totalSpan) * 100;
  const endPercent = ((endTime - minTime) / totalSpan) * 100;

  return (
    <div className={`bg-gradient-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-xl shadow-xl border border-gray-700/50 p-5 space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wide">Time Range</h3>
        {isLive && (
          <span className="flex items-center gap-1.5 text-xs font-bold text-green-400">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Live
          </span>
        )}
      </div>

      {/* Quick Presets */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => handlePreset('1m')}
          className="px-2 py-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
        >
          1m
        </button>
        <button
          onClick={() => handlePreset('5m')}
          className="px-2 py-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
        >
          5m
        </button>
        <button
          onClick={() => handlePreset('15m')}
          className="px-2 py-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
        >
          15m
        </button>
        <button
          onClick={() => handlePreset('30m')}
          className="px-2 py-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
        >
          30m
        </button>
        <button
          onClick={() => handlePreset('1h')}
          className="px-2 py-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
        >
          1h
        </button>
        <button
          onClick={() => handlePreset('all')}
          className="px-2 py-2 text-xs bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
        >
          All
        </button>
      </div>

      {/* Visual Range Selector */}
      <div className="space-y-3">
        <div className="relative h-8 bg-gray-800 rounded-lg border border-gray-700">
          <div
            className="absolute top-0 h-full bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg"
            style={{
              left: `${startPercent}%`,
              width: `${endPercent - startPercent}%`,
            }}
          />
          <div
            className="absolute top-0 w-1 h-full bg-blue-400 cursor-ew-resize shadow-lg"
            style={{ left: `${startPercent}%` }}
          />
          <div
            className="absolute top-0 w-1 h-full bg-cyan-400 cursor-ew-resize shadow-lg"
            style={{ left: `${endPercent}%` }}
          />
        </div>

        {/* Sliders */}
        <div className="space-y-2">
          <input
            type="range"
            min={minTime}
            max={maxTime}
            value={startTime}
            onChange={e => handleStartChange(Number(e.target.value))}
            className="w-full h-2 bg-transparent appearance-none cursor-pointer accent-blue-500"
            style={{
              background: 'transparent',
            }}
          />
          <input
            type="range"
            min={minTime}
            max={maxTime}
            value={endTime}
            onChange={e => handleEndChange(Number(e.target.value))}
            className="w-full h-2 bg-transparent appearance-none cursor-pointer accent-cyan-500"
            style={{
              background: 'transparent',
            }}
          />
        </div>
      </div>

      {/* Time Display */}
      <div className="space-y-2.5 text-xs">
        <div className="flex justify-between items-center">
          <span className="text-gray-400 font-medium">Start:</span>
          <div className="text-right">
            <div className="font-bold text-white">{formatTime(startTime)}</div>
            <div className="text-gray-500">{formatDate(startTime)}</div>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-400 font-medium">End:</span>
          <div className="text-right">
            <div className="font-bold text-white">{formatTime(endTime)}</div>
            <div className="text-gray-500">{formatDate(endTime)}</div>
          </div>
        </div>
        <div className="flex justify-between items-center pt-2 border-t border-gray-700/50">
          <span className="text-gray-400 font-medium">Duration:</span>
          <span className="font-bold text-cyan-400">
            {Math.floor(timeSpan / 1000 / 60)} minutes
          </span>
        </div>
      </div>
    </div>
  );
}
