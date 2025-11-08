// Main dashboard page

'use client';

import React, { useState, useCallback } from 'react';
import { DataProvider, useData } from '@/app/components/providers/DataProvider';
import LineChart, { MultiLineChart } from '@/app/components/charts/LineChart';
import BarChart from '@/app/components/charts/BarChart';
import ScatterPlot from '@/app/components/charts/ScatterPlot';
import Heatmap from '@/app/components/charts/Heatmap';
import FilterPanel from '@/app/components/controls/FilterPanel';
import TimeRangeSelector from '@/app/components/controls/TimeRangeSelector';
import DataTable from '@/app/components/ui/DataTable';
import PerformanceMonitor, { PerformanceBadge } from '@/app/components/ui/PerformanceMonitor';
import { FilterOptions, ChartType, DataPoint } from '@/lib/types';

function DashboardContent() {
  const {
    data,
    filteredData,
    isStreaming,
    toggleStreaming,
    clearData,
    resetData,
    applyFilters,
    getDataStats,
    performanceMetrics,
  } = useData();

  const [selectedChart, setSelectedChart] = useState<ChartType>('line');
  const [showTable, setShowTable] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<DataPoint | null>(null);

  const stats = getDataStats();

  const handleFilterChange = useCallback(
    (filters: FilterOptions) => {
      applyFilters(filters);
    },
    [applyFilters]
  );

  const handlePointSelect = useCallback((point: DataPoint) => {
    setSelectedPoint(point);
  }, []);

  const handleTimeRangeChange = useCallback(
    (range: { start: number; end: number }) => {
      applyFilters({
        timeRange: range,
        categories: [],
        valueRange: [0, 200],
        aggregationPeriod: { value: 'none', label: 'No Aggregation', milliseconds: 0 },
      });
    },
    [applyFilters]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-blue-950 overflow-x-hidden">
      {/* Header */}
      <header className="bg-gray-900/50 backdrop-blur-xl border-b border-blue-500/20 sticky top-0 z-50 shadow-2xl">
        <div className="max-w-screen-2xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
                Performance Dashboard
              </h1>
              <p className="text-sm text-gray-400 mt-1.5 font-medium">
                Real-time data visualization • 10,000+ points @ 60fps
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <PerformanceBadge metrics={performanceMetrics} />
              
              <button
                onClick={toggleStreaming}
                className={`px-5 py-2.5 rounded-lg font-semibold transition-all shadow-lg ${
                  isStreaming
                    ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-red-500/50'
                    : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-green-500/50'
                }`}
              >
                {isStreaming ? '⏸ Pause' : '▶ Start'} Stream
              </button>
              
              <button
                onClick={resetData}
                className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg font-semibold transition-all border border-gray-700 shadow-lg"
              >
                🔄 Reset
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-screen-2xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar - Controls */}
          <div className="col-span-12 lg:col-span-3 space-y-5">
            {/* Stats Card */}
            <div className="bg-gradient-to-br from-blue-900/40 to-cyan-900/40 backdrop-blur-sm rounded-xl shadow-xl border border-blue-500/30 p-5">
              <h3 className="text-sm font-bold text-blue-300 mb-4 uppercase tracking-wider">Statistics</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Total Points:</span>
                  <span className="font-bold text-white text-base">
                    {stats.count.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Average:</span>
                  <span className="font-bold text-cyan-300">
                    {stats.avg.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Min:</span>
                  <span className="font-bold text-blue-300">
                    {stats.min.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Max:</span>
                  <span className="font-bold text-purple-300">
                    {stats.max.toFixed(2)}
                  </span>
                </div>
                {stats.latest && (
                  <div className="pt-3 border-t border-blue-500/30 mt-3">
                    <div className="text-gray-400 mb-2 text-xs uppercase tracking-wide">Latest Value</div>
                    <div className="font-bold text-white text-lg">
                      {stats.latest.value.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {new Date(stats.latest.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Performance Monitor */}
            <PerformanceMonitor
              dataPointCount={filteredData.length}
              showDetails={true}
            />

            {/* Time Range Selector */}
            <TimeRangeSelector
              minTime={data.length > 0 ? data[0].timestamp : Date.now()}
              maxTime={data.length > 0 ? data[data.length - 1].timestamp : Date.now()}
              onRangeChange={handleTimeRangeChange}
            />

            {/* Filter Panel */}
            <FilterPanel
              onFilterChange={handleFilterChange}
              categories={['A', 'B', 'C', 'D']}
              minValue={stats.min}
              maxValue={stats.max}
              minTime={data.length > 0 ? data[0].timestamp : Date.now()}
              maxTime={data.length > 0 ? data[data.length - 1].timestamp : Date.now()}
            />
          </div>

          {/* Main Content Area */}
          <div className="col-span-12 lg:col-span-9 space-y-6">
            {/* Chart Type Selector */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-xl border border-gray-700/50 p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setSelectedChart('line')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      selectedChart === 'line'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/50'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
                    }`}
                  >
                    📈 Line
                  </button>
                  <button
                    onClick={() => setSelectedChart('bar')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      selectedChart === 'bar'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/50'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
                    }`}
                  >
                    📊 Bar
                  </button>
                  <button
                    onClick={() => setSelectedChart('scatter')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      selectedChart === 'scatter'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/50'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
                    }`}
                  >
                    🔵 Scatter
                  </button>
                  <button
                    onClick={() => setSelectedChart('heatmap')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      selectedChart === 'heatmap'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/50'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
                    }`}
                  >
                    🟧 Heat
                  </button>
                </div>
                
                <button
                  onClick={() => setShowTable(!showTable)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    showTable
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/50'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-gray-600'
                  }`}
                >
                  📋 {showTable ? 'Hide' : 'Show'} Table
                </button>
              </div>
            </div>

            {/* Primary Chart */}
            <div 
              className="rounded-xl overflow-hidden"
              onMouseEnter={(e) => {
                document.body.style.overflow = 'hidden';
              }}
              onMouseLeave={(e) => {
                document.body.style.overflow = 'auto';
              }}
            >
              <div style={{ height: '520px' }}>
                {selectedChart === 'line' && (
                  <LineChart
                    data={filteredData}
                  />
                )}
                {selectedChart === 'bar' && (
                  <BarChart
                    data={filteredData.slice(0, 100)} // Limit for better visibility
                    groupByCategory={true}
                  />
                )}
                {selectedChart === 'scatter' && (
                  <ScatterPlot
                    data={filteredData}
                    width={800}
                    height={400}
                    colorByCategory={true}
                    enableSelection={true}
                    onPointSelect={handlePointSelect}
                  />
                )}
                {selectedChart === 'heatmap' && (
                  <Heatmap
                    rows={50}
                    cols={50}
                    showColorScale={true}
                  />
                )}
              </div>
            </div>

            {/* Secondary Charts Grid */}
            <div className="grid grid-cols-2 gap-5">
              <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden shadow-xl">
                <div className="bg-gray-800/80 backdrop-blur-sm px-4 py-3 border-b border-gray-700/50">
                  <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wide">
                    Multi-Line by Category
                  </h3>
                </div>
                <div style={{ height: '320px' }}>
                  <MultiLineChart data={filteredData} />
                </div>
              </div>

              <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden shadow-xl">
                <div className="bg-gray-800/80 backdrop-blur-sm px-4 py-3 border-b border-gray-700/50">
                  <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wide">
                    Scatter Plot Preview
                  </h3>
                </div>
                <div style={{ height: '320px' }}>
                  <ScatterPlot
                    data={filteredData}
                    width={400}
                    height={300}
                    colorByCategory={true}
                    radius={2}
                  />
                </div>
              </div>
            </div>

            {/* Data Table */}
            {showTable && (
              <div>
                <DataTable
                  data={filteredData}
                  height={400}
                  onRowClick={handlePointSelect}
                />
              </div>
            )}

            {/* Selected Point Details */}
            {selectedPoint && (
              <div className="bg-gradient-to-br from-blue-900/60 to-cyan-900/60 backdrop-blur-sm border border-blue-500/50 rounded-xl p-5 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-blue-300 uppercase tracking-wider">
                    Selected Data Point
                  </h3>
                  <button
                    onClick={() => setSelectedPoint(null)}
                    className="text-cyan-400 hover:text-cyan-300 text-sm font-bold transition-colors"
                  >
                    ✕ Clear
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-400 font-medium mb-1 text-xs uppercase">Timestamp</div>
                    <div className="text-white font-semibold">
                      {new Date(selectedPoint.timestamp).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 font-medium mb-1 text-xs uppercase">Value</div>
                    <div className="text-cyan-300 font-bold font-mono text-lg">
                      {selectedPoint.value.toFixed(4)}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 font-medium mb-1 text-xs uppercase">Category</div>
                    <div className="text-white font-semibold">{selectedPoint.category || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-gray-400 font-medium mb-1 text-xs uppercase">Metadata</div>
                    <div className="text-gray-300 text-xs font-mono">
                      {selectedPoint.metadata
                        ? JSON.stringify(selectedPoint.metadata)
                        : 'None'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <DataProvider
      initialDataPoints={5000}
      updateInterval={1000}
      maxDataPoints={10000}
      autoStart={false}
    >
      <DashboardContent />
    </DataProvider>
  );
}
