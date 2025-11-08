'use client';

import { useWebVitals } from '../hooks/useWebVitals';

export function WebVitalsMonitor() {
  const { metrics, ratings, isLoading, getScore, getOverallRating } = useWebVitals({
    logToConsole: process.env.NODE_ENV === 'development',
  });

  if (isLoading || Object.keys(metrics).length === 0) {
    return null; // Don't show anything until we have metrics
  }

  const score = getScore();
  const overallRating = getOverallRating();
  
  const ratingColors = {
    good: 'text-emerald-400 bg-emerald-500/20',
    'needs-improvement': 'text-amber-400 bg-amber-500/20',
    poor: 'text-red-400 bg-red-500/20',
  };

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900/95 backdrop-blur-md border border-gray-700 rounded-lg p-4 shadow-2xl max-w-sm z-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-cyan-400">Core Web Vitals</h3>
        <div className={`px-3 py-1 rounded-full text-xs font-bold ${ratingColors[overallRating]}`}>
          {score}/100
        </div>
      </div>

      <div className="space-y-2">
        {metrics.LCP !== undefined && (
          <MetricRow
            name="LCP"
            fullName="Largest Contentful Paint"
            value={metrics.LCP}
            rating={ratings.LCP!}
            unit="ms"
          />
        )}
        
        {metrics.INP !== undefined && (
          <MetricRow
            name="INP"
            fullName="Interaction to Next Paint"
            value={metrics.INP}
            rating={ratings.INP!}
            unit="ms"
          />
        )}
        
        {metrics.CLS !== undefined && (
          <MetricRow
            name="CLS"
            fullName="Cumulative Layout Shift"
            value={metrics.CLS}
            rating={ratings.CLS!}
            unit=""
          />
        )}
        
        {metrics.FCP !== undefined && (
          <MetricRow
            name="FCP"
            fullName="First Contentful Paint"
            value={metrics.FCP}
            rating={ratings.FCP!}
            unit="ms"
          />
        )}
        
        {metrics.TTFB !== undefined && (
          <MetricRow
            name="TTFB"
            fullName="Time to First Byte"
            value={metrics.TTFB}
            rating={ratings.TTFB!}
            unit="ms"
          />
        )}
      </div>
    </div>
  );
}

function MetricRow({
  name,
  fullName,
  value,
  rating,
  unit,
}: {
  name: string;
  fullName: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  unit: string;
}) {
  const ratingColors = {
    good: 'bg-emerald-500',
    'needs-improvement': 'bg-amber-500',
    poor: 'bg-red-500',
  };

  const ratingIcons = {
    good: '✓',
    'needs-improvement': '!',
    poor: '✗',
  };

  return (
    <div className="flex items-center justify-between text-xs group">
      <div className="flex items-center gap-2 flex-1">
        <div
          className={`w-5 h-5 rounded-full ${ratingColors[rating]} flex items-center justify-center text-white font-bold text-[10px]`}
        >
          {ratingIcons[rating]}
        </div>
        <span className="text-gray-300 font-medium" title={fullName}>
          {name}
        </span>
      </div>
      <span className="text-gray-400 font-mono">
        {Math.round(value)}
        {unit}
      </span>
    </div>
  );
}
