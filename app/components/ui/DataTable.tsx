// High-performance virtualized Data Table component

'use client';

import React, { useMemo, useState } from 'react';
import { DataPoint } from '@/lib/types';
import { useVirtualization } from '@/hooks/useVirtualization';

interface DataTableProps {
  data: DataPoint[];
  height?: number;
  itemHeight?: number;
  onRowClick?: (point: DataPoint) => void;
}

export default function DataTable({
  data,
  height = 400,
  itemHeight = 40,
  onRowClick,
}: DataTableProps) {
  const [sortConfig, setSortConfig] = useState<{
    key: keyof DataPoint;
    direction: 'asc' | 'desc';
  }>({ key: 'timestamp', direction: 'desc' });
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  // Sort data
  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === undefined || bValue === undefined) return 0;

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [data, sortConfig]);

  // Virtualization
  const {
    scrollContainerRef,
    visibleRange,
    totalHeight,
    getVisibleItems,
  } = useVirtualization({
    itemHeight,
    totalItems: sortedData.length,
    containerHeight: height,
    overscan: 5,
  });

  const visibleData = getVisibleItems(sortedData);

  const handleSort = (key: keyof DataPoint) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleRowClick = (index: number, point: DataPoint) => {
    setSelectedRow(index);
    onRowClick?.(point);
  };

  const formatValue = (value: any): string => {
    if (typeof value === 'number') {
      return value.toFixed(2);
    }
    if (value instanceof Date || typeof value === 'number') {
      return new Date(value).toLocaleString();
    }
    return String(value);
  };

  const SortIcon = ({ column }: { column: keyof DataPoint }) => {
    if (sortConfig.key !== column) {
      return <span className="text-gray-400">⇅</span>;
    }
    return sortConfig.direction === 'asc' ? <span>↑</span> : <span>↓</span>;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Data Table</h3>
          <span className="text-xs text-gray-600">
            {sortedData.length.toLocaleString()} rows
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden">
        {/* Table Header */}
        <div className="bg-gray-50 border-b border-gray-200 grid grid-cols-4 gap-4 px-4 py-2 text-xs font-medium text-gray-700">
          <button
            onClick={() => handleSort('timestamp')}
            className="text-left hover:text-gray-900 flex items-center gap-1"
          >
            Timestamp <SortIcon column="timestamp" />
          </button>
          <button
            onClick={() => handleSort('value')}
            className="text-left hover:text-gray-900 flex items-center gap-1"
          >
            Value <SortIcon column="value" />
          </button>
          <button
            onClick={() => handleSort('category')}
            className="text-left hover:text-gray-900 flex items-center gap-1"
          >
            Category <SortIcon column="category" />
          </button>
          <div className="text-left">Metadata</div>
        </div>

        {/* Virtualized Table Body */}
        <div
          ref={scrollContainerRef}
          style={{ height: `${height}px`, overflow: 'auto' }}
          className="relative"
        >
          <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
            <div
              style={{
                position: 'absolute',
                top: `${visibleRange.offsetY}px`,
                left: 0,
                right: 0,
              }}
            >
              {visibleData.map((point, idx) => {
                const actualIndex = visibleRange.startIndex + idx;
                const isSelected = selectedRow === actualIndex;

                return (
                  <div
                    key={actualIndex}
                    onClick={() => handleRowClick(actualIndex, point)}
                    style={{ height: `${itemHeight}px` }}
                    className={`grid grid-cols-4 gap-4 px-4 items-center border-b border-gray-100 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-50'
                        : idx % 2 === 0
                        ? 'bg-white hover:bg-gray-50'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className="text-xs text-gray-900 font-mono truncate">
                      {new Date(point.timestamp).toLocaleTimeString()}
                    </div>
                    <div className="text-xs text-gray-900 font-mono">
                      {formatValue(point.value)}
                    </div>
                    <div className="text-xs">
                      {point.category && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          {point.category}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-600 truncate">
                      {point.metadata &&
                        Object.entries(point.metadata)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(', ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 border-t border-gray-200 px-4 py-2 flex items-center justify-between text-xs text-gray-600">
        <div>
          Showing {visibleRange.startIndex + 1} - {Math.min(visibleRange.endIndex + 1, sortedData.length)} of{' '}
          {sortedData.length.toLocaleString()}
        </div>
        {selectedRow !== null && (
          <div className="text-blue-600 font-medium">Row {selectedRow + 1} selected</div>
        )}
      </div>
    </div>
  );
}
