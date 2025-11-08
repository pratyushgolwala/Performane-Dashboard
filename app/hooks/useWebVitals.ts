'use client';

import { useEffect, useCallback, useState } from 'react';
import { onCLS, onFCP, onLCP, onTTFB, onINP, type Metric } from 'web-vitals';

export interface WebVitalsMetrics {
  CLS?: number; // Cumulative Layout Shift
  FCP?: number; // First Contentful Paint
  LCP?: number; // Largest Contentful Paint
  TTFB?: number; // Time to First Byte
  INP?: number; // Interaction to Next Paint
}

export interface WebVitalsRating {
  CLS?: 'good' | 'needs-improvement' | 'poor';
  FCP?: 'good' | 'needs-improvement' | 'poor';
  LCP?: 'good' | 'needs-improvement' | 'poor';
  TTFB?: 'good' | 'needs-improvement' | 'poor';
  INP?: 'good' | 'needs-improvement' | 'poor';
}

// Web Vitals thresholds based on Google's recommendations
const THRESHOLDS = {
  CLS: { good: 0.1, poor: 0.25 },
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  TTFB: { good: 800, poor: 1800 },
  INP: { good: 200, poor: 500 },
};

function getRating(name: string, value: number): 'good' | 'needs-improvement' | 'poor' {
  const threshold = THRESHOLDS[name as keyof typeof THRESHOLDS];
  if (!threshold) return 'good';
  
  if (value <= threshold.good) return 'good';
  if (value <= threshold.poor) return 'needs-improvement';
  return 'poor';
}

export function useWebVitals(options?: {
  reportToAnalytics?: boolean;
  logToConsole?: boolean;
  onMetric?: (metric: Metric) => void;
}) {
  const [metrics, setMetrics] = useState<WebVitalsMetrics>({});
  const [ratings, setRatings] = useState<WebVitalsRating>({});
  const [isLoading, setIsLoading] = useState(true);

  const handleMetric = useCallback((metric: Metric) => {
    const { name, value, rating } = metric;
    
    // Update metrics state
    setMetrics((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Update ratings state
    setRatings((prev) => ({
      ...prev,
      [name]: getRating(name, value),
    }));

    // Log to console if enabled
    if (options?.logToConsole) {
      console.log(`[Web Vitals] ${name}:`, {
        value: Math.round(value),
        rating,
        threshold: THRESHOLDS[name as keyof typeof THRESHOLDS],
      });
    }

    // Report to analytics if enabled
    if (options?.reportToAnalytics) {
      // Send to your analytics service
      // Example: gtag('event', name, { value: Math.round(value), metric_rating: rating });
      if (typeof window !== 'undefined' && 'gtag' in window) {
        (window as any).gtag('event', name, {
          value: Math.round(value),
          metric_rating: rating,
          event_category: 'Web Vitals',
        });
      }
    }

    // Custom callback
    if (options?.onMetric) {
      options.onMetric(metric);
    }

    setIsLoading(false);
  }, [options]);

  useEffect(() => {
    // Register all Web Vitals listeners
    onCLS(handleMetric);
    onFCP(handleMetric);
    onLCP(handleMetric);
    onTTFB(handleMetric);
    onINP(handleMetric);
  }, [handleMetric]);

  const getScore = useCallback(() => {
    const ratingScores = { good: 100, 'needs-improvement': 50, poor: 0 };
    const scores = Object.values(ratings).map((r) => ratingScores[r as keyof typeof ratingScores] || 0);
    
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  }, [ratings]);

  const getOverallRating = useCallback((): 'good' | 'needs-improvement' | 'poor' => {
    const score = getScore();
    if (score >= 80) return 'good';
    if (score >= 50) return 'needs-improvement';
    return 'poor';
  }, [getScore]);

  return {
    metrics,
    ratings,
    isLoading,
    getScore,
    getOverallRating,
  };
}

// Separate hook for sending metrics to an API endpoint
export function useWebVitalsReporting(endpoint: string = '/api/web-vitals') {
  const sendMetric = useCallback((metric: Metric) => {
    const body = JSON.stringify({
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      delta: metric.delta,
      id: metric.id,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    });

    // Use sendBeacon if available for better reliability
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, body);
    } else {
      fetch(endpoint, {
        method: 'POST',
        body,
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
      }).catch((err) => {
        console.error('Failed to send web vitals:', err);
      });
    }
  }, [endpoint]);

  useEffect(() => {
    onCLS(sendMetric);
    onFCP(sendMetric);
    onLCP(sendMetric);
    onTTFB(sendMetric);
    onINP(sendMetric);
  }, [sendMetric]);
}
