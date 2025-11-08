// Custom hook for efficient virtualization of large lists

'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { VirtualizationConfig, VirtualizedRange } from '@/lib/types';
import { rafThrottle } from '@/lib/performanceUtils';

interface UseVirtualizationOptions {
  itemHeight: number;
  totalItems: number;
  containerHeight: number;
  bufferSize?: number;
  overscan?: number;
}

export function useVirtualization(options: UseVirtualizationOptions) {
  const {
    itemHeight,
    totalItems,
    containerHeight,
    bufferSize = 5,
    overscan = 3,
  } = options;

  const [scrollTop, setScrollTop] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const totalHeight = useMemo(() => {
    return itemHeight * totalItems;
  }, [itemHeight, totalItems]);

  const visibleRange = useMemo((): VirtualizedRange => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const visibleCount = Math.ceil(containerHeight / itemHeight) + overscan * 2;
    const endIndex = Math.min(totalItems - 1, startIndex + visibleCount);
    const offsetY = startIndex * itemHeight;

    return {
      startIndex,
      endIndex,
      offsetY,
    };
  }, [scrollTop, itemHeight, containerHeight, totalItems, overscan]);

  const handleScroll = useCallback(
    rafThrottle((event: Event) => {
      const target = event.target as HTMLDivElement;
      setScrollTop(target.scrollTop);
    }),
    []
  );

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll);

    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = 'smooth') => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const targetScrollTop = Math.max(0, index * itemHeight);
      container.scrollTo({
        top: targetScrollTop,
        behavior,
      });
    },
    [itemHeight]
  );

  const scrollToTop = useCallback((behavior: ScrollBehavior = 'smooth') => {
    scrollToIndex(0, behavior);
  }, [scrollToIndex]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    scrollToIndex(totalItems - 1, behavior);
  }, [scrollToIndex, totalItems]);

  const getVisibleItems = useCallback(
    <T,>(items: T[]): T[] => {
      return items.slice(visibleRange.startIndex, visibleRange.endIndex + 1);
    },
    [visibleRange]
  );

  const isItemVisible = useCallback(
    (index: number): boolean => {
      return index >= visibleRange.startIndex && index <= visibleRange.endIndex;
    },
    [visibleRange]
  );

  return {
    scrollContainerRef,
    visibleRange,
    totalHeight,
    scrollTop,
    scrollToIndex,
    scrollToTop,
    scrollToBottom,
    getVisibleItems,
    isItemVisible,
  };
}

// Hook for measuring dynamic item heights
export function useDynamicVirtualization<T>(
  items: T[],
  estimatedItemHeight: number = 50,
  containerHeight: number = 600
) {
  const [itemHeights, setItemHeights] = useState<Map<number, number>>(new Map());
  const itemRefs = useRef<Map<number, HTMLElement>>(new Map());

  const measureItem = useCallback((index: number, element: HTMLElement | null) => {
    if (!element) {
      itemRefs.current.delete(index);
      return;
    }

    itemRefs.current.set(index, element);

    const height = element.getBoundingClientRect().height;
    setItemHeights(prev => {
      const next = new Map(prev);
      next.set(index, height);
      return next;
    });
  }, []);

  const getItemHeight = useCallback(
    (index: number): number => {
      return itemHeights.get(index) || estimatedItemHeight;
    },
    [itemHeights, estimatedItemHeight]
  );

  const getTotalHeight = useCallback((): number => {
    let total = 0;
    for (let i = 0; i < items.length; i++) {
      total += getItemHeight(i);
    }
    return total;
  }, [items.length, getItemHeight]);

  const getVisibleRange = useCallback(
    (scrollTop: number): VirtualizedRange => {
      let offsetY = 0;
      let startIndex = 0;

      // Find start index
      for (let i = 0; i < items.length; i++) {
        const height = getItemHeight(i);
        if (offsetY + height > scrollTop) {
          startIndex = i;
          break;
        }
        offsetY += height;
      }

      // Find end index
      let endIndex = startIndex;
      let currentHeight = offsetY;
      while (endIndex < items.length && currentHeight < scrollTop + containerHeight) {
        currentHeight += getItemHeight(endIndex);
        endIndex++;
      }

      return {
        startIndex: Math.max(0, startIndex - 2),
        endIndex: Math.min(items.length - 1, endIndex + 2),
        offsetY,
      };
    },
    [items.length, getItemHeight, containerHeight]
  );

  return {
    itemHeights,
    measureItem,
    getItemHeight,
    getTotalHeight,
    getVisibleRange,
  };
}
