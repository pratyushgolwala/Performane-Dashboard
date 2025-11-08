// Filter Panel component for dashboard controls

'use client';

import React, { useState, useCallback } from 'react';
import { FilterOptions, AggregationPeriod } from '@/lib/types';

interface FilterPanelProps {
  onFilterChange: (filters: FilterOptions) => void;
  categories?: string[];
  minValue?: number;
  maxValue?: number;
  minTime?: number;
  maxTime?: number;
}

const AGGREGATION_PERIODS: AggregationPeriod[] = [
  { value: 'none', label: 'No Aggregation', milliseconds: 0 },
  { value: '1min', label: '1 Minute', milliseconds: 60 * 1000 },
  { value: '5min', label: '5 Minutes', milliseconds: 5 * 60 * 1000 },
  { value: '1hour', label: '1 Hour', milliseconds: 60 * 60 * 1000 },
];

export default function FilterPanel({
  onFilterChange,
  categories = ['A', 'B', 'C', 'D'],
  minValue = 0,
  maxValue = 200,
  minTime,
  maxTime,
}: FilterPanelProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(categories);
  const [valueRange, setValueRange] = useState<[number, number]>([minValue, maxValue]);
  const [aggregation, setAggregation] = useState<AggregationPeriod>(AGGREGATION_PERIODS[0]);
  const [timeRange, setTimeRange] = useState<{ start: number; end: number }>({
    start: minTime || Date.now() - 5 * 60 * 1000,
    end: maxTime || Date.now(),
  });

  const applyFilters = useCallback(() => {
    const filters: FilterOptions = {
      timeRange,
      categories: selectedCategories,
      valueRange,
      aggregationPeriod: aggregation,
    };
    onFilterChange(filters);
  }, [timeRange, selectedCategories, valueRange, aggregation, onFilterChange]);

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev => {
      const newCategories = prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category];
      return newCategories;
    });
  };

  const handleSelectAllCategories = () => {
    setSelectedCategories(categories);
  };

  const handleDeselectAllCategories = () => {
    setSelectedCategories([]);
  };

  const handleResetFilters = () => {
    setSelectedCategories(categories);
    setValueRange([minValue, maxValue]);
    setAggregation(AGGREGATION_PERIODS[0]);
    setTimeRange({
      start: minTime || Date.now() - 5 * 60 * 1000,
      end: maxTime || Date.now(),
    });
  };

  return (
    <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-xl shadow-xl border border-gray-700/50 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-cyan-400 uppercase tracking-wide">Filters</h3>
        <button
          onClick={handleResetFilters}
          className="text-sm text-blue-400 hover:text-blue-300 font-bold transition-colors"
        >
          Reset All
        </button>
      </div>

      {/* Categories Filter */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-gray-300 uppercase tracking-wide">Categories</label>
          <div className="flex gap-2">
            <button
              onClick={handleSelectAllCategories}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold"
            >
              All
            </button>
            <button
              onClick={handleDeselectAllCategories}
              className="text-xs text-gray-400 hover:text-gray-300 font-semibold"
            >
              None
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => handleCategoryToggle(category)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                selectedCategories.includes(category)
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/50'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Value Range Filter */}
      <div className="space-y-3">
        <label className="text-sm font-bold text-gray-300 uppercase tracking-wide">Value Range</label>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={valueRange[0]}
              onChange={e => setValueRange([Number(e.target.value), valueRange[1]])}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-sm text-white font-semibold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              placeholder="Min"
            />
            <span className="text-gray-400 font-semibold">to</span>
            <input
              type="number"
              value={valueRange[1]}
              onChange={e => setValueRange([valueRange[0], Number(e.target.value)])}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-sm text-white font-semibold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              placeholder="Max"
            />
          </div>
          <input
            type="range"
            min={minValue}
            max={maxValue}
            value={valueRange[0]}
            onChange={e => setValueRange([Number(e.target.value), valueRange[1]])}
            className="w-full accent-blue-500"
          />
          <input
            type="range"
            min={minValue}
            max={maxValue}
            value={valueRange[1]}
            onChange={e => setValueRange([valueRange[0], Number(e.target.value)])}
            className="w-full accent-blue-500"
          />
        </div>
      </div>

      {/* Aggregation Period */}
      <div className="space-y-3">
        <label className="text-sm font-bold text-gray-300 uppercase tracking-wide">Aggregation</label>
        <select
          value={aggregation.value}
          onChange={e => {
            const selected = AGGREGATION_PERIODS.find(p => p.value === e.target.value);
            if (selected) setAggregation(selected);
          }}
          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-sm text-white font-semibold focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
        >
          {AGGREGATION_PERIODS.map(period => (
            <option key={period.value} value={period.value} className="bg-gray-800">
              {period.label}
            </option>
          ))}
        </select>
      </div>

      {/* Time Range Presets */}
      <div className="space-y-3">
        <label className="text-sm font-bold text-gray-300 uppercase tracking-wide">Time Range</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setTimeRange({
              start: Date.now() - 5 * 60 * 1000,
              end: Date.now(),
            })}
            className="px-3 py-2 text-sm bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
          >
            Last 5 min
          </button>
          <button
            onClick={() => setTimeRange({
              start: Date.now() - 15 * 60 * 1000,
              end: Date.now(),
            })}
            className="px-3 py-2 text-sm bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
          >
            Last 15 min
          </button>
          <button
            onClick={() => setTimeRange({
              start: Date.now() - 60 * 60 * 1000,
              end: Date.now(),
            })}
            className="px-3 py-2 text-sm bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
          >
            Last 1 hour
          </button>
          <button
            onClick={() => setTimeRange({
              start: minTime || Date.now() - 5 * 60 * 1000,
              end: maxTime || Date.now(),
            })}
            className="px-3 py-2 text-sm bg-gray-700 hover:bg-gray-600 text-gray-200 font-semibold rounded-lg border border-gray-600 transition-colors"
          >
            All Time
          </button>
        </div>
      </div>

      {/* Apply Button */}
      <button
        onClick={applyFilters}
        className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold rounded-lg transition-all shadow-lg shadow-blue-500/50"
      >
        Apply Filters
      </button>

      {/* Active Filters Summary */}
      <div className="pt-3 border-t border-gray-700/50">
        <div className="text-xs text-gray-400 space-y-1.5 font-medium">
          <div><span className="text-gray-500">Categories:</span> <span className="text-white font-semibold">{selectedCategories.length} selected</span></div>
          <div><span className="text-gray-500">Value:</span> <span className="text-white font-semibold">{valueRange[0].toFixed(0)} - {valueRange[1].toFixed(0)}</span></div>
          <div><span className="text-gray-500">Aggregation:</span> <span className="text-white font-semibold">{aggregation.label}</span></div>
        </div>
      </div>
    </div>
  );
}
