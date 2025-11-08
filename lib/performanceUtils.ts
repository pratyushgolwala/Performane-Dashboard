// Performance monitoring and optimization utilities

import { PerformanceMetrics } from './types';

export class PerformanceMonitor {
  private frameTimestamps: number[] = [];
  private renderTimes: number[] = [];
  private maxSamples: number = 60;
  private lastFrameTime: number = 0;

  startFrame(): number {
    return performance.now();
  }

  endFrame(startTime: number): void {
    const endTime = performance.now();
    const frameTime = endTime - startTime;
    
    this.renderTimes.push(frameTime);
    if (this.renderTimes.length > this.maxSamples) {
      this.renderTimes.shift();
    }

    this.frameTimestamps.push(endTime);
    if (this.frameTimestamps.length > this.maxSamples) {
      this.frameTimestamps.shift();
    }
  }

  getMetrics(dataPointCount: number): PerformanceMetrics {
    const fps = this.calculateFPS();
    const avgFrameTime = this.calculateAverageFrameTime();
    const memoryUsage = this.getMemoryUsage();

    return {
      fps,
      frameTime: avgFrameTime,
      dataPoints: dataPointCount,
      memoryUsage,
      renderTime: avgFrameTime,
    };
  }

  private calculateFPS(): number {
    if (this.frameTimestamps.length < 2) return 0;

    const timeSpan = this.frameTimestamps[this.frameTimestamps.length - 1] - this.frameTimestamps[0];
    const frameCount = this.frameTimestamps.length - 1;

    return Math.round((frameCount / timeSpan) * 1000);
  }

  private calculateAverageFrameTime(): number {
    if (this.renderTimes.length === 0) return 0;
    
    const sum = this.renderTimes.reduce((acc, time) => acc + time, 0);
    return Math.round(sum / this.renderTimes.length * 100) / 100;
  }

  private getMemoryUsage(): number {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return Math.round(memory.usedJSHeapSize / 1048576 * 100) / 100; // MB
    }
    return 0;
  }

  reset(): void {
    this.frameTimestamps = [];
    this.renderTimes = [];
  }
}

// RequestAnimationFrame wrapper for smooth animations
export class AnimationScheduler {
  private rafId: number | null = null;
  private callback: ((timestamp: number) => void) | null = null;
  private isRunning: boolean = false;

  start(callback: (timestamp: number) => void): void {
    this.callback = callback;
    this.isRunning = true;
    this.scheduleFrame();
  }

  stop(): void {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private scheduleFrame = (): void => {
    if (!this.isRunning || !this.callback) return;

    this.rafId = requestAnimationFrame((timestamp) => {
      this.callback!(timestamp);
      this.scheduleFrame();
    });
  };
}

// Debounce function for resize events
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout !== null) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

// Throttle function for continuous events
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false;
  let lastArgs: Parameters<T> | null = null;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;

      setTimeout(() => {
        inThrottle = false;
        if (lastArgs) {
          executedFunction(...lastArgs);
          lastArgs = null;
        }
      }, limit);
    } else {
      lastArgs = args;
    }
  };
}

// RAF-based throttle for smooth updates
export function rafThrottle<T extends (...args: any[]) => any>(
  func: T
): (...args: Parameters<T>) => void {
  let rafId: number | null = null;
  let latestArgs: Parameters<T> | null = null;

  return function executedFunction(...args: Parameters<T>) {
    latestArgs = args;

    if (rafId === null) {
      rafId = requestAnimationFrame(() => {
        if (latestArgs) {
          func(...latestArgs);
        }
        rafId = null;
        latestArgs = null;
      });
    }
  };
}

// Memory-efficient circular buffer
export class CircularBuffer<T> {
  private buffer: T[];
  private head: number = 0;
  private tail: number = 0;
  private size: number = 0;

  constructor(private capacity: number) {
    this.buffer = new Array(capacity);
  }

  push(item: T): void {
    this.buffer[this.tail] = item;
    this.tail = (this.tail + 1) % this.capacity;

    if (this.size < this.capacity) {
      this.size++;
    } else {
      this.head = (this.head + 1) % this.capacity;
    }
  }

  toArray(): T[] {
    const result: T[] = [];
    for (let i = 0; i < this.size; i++) {
      const index = (this.head + i) % this.capacity;
      result.push(this.buffer[index]);
    }
    return result;
  }

  get length(): number {
    return this.size;
  }

  clear(): void {
    this.head = 0;
    this.tail = 0;
    this.size = 0;
  }
}

// Batch updates for better performance
export class BatchProcessor<T> {
  private batch: T[] = [];
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private processFn: (items: T[]) => void,
    private batchSize: number = 10,
    private maxWaitMs: number = 100
  ) {}

  add(item: T): void {
    this.batch.push(item);

    if (this.batch.length >= this.batchSize) {
      this.flush();
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), this.maxWaitMs);
    }
  }

  flush(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    if (this.batch.length > 0) {
      this.processFn(this.batch);
      this.batch = [];
    }
  }

  destroy(): void {
    this.flush();
  }
}

// Object pool for reusing objects
export class ObjectPool<T> {
  private pool: T[] = [];

  constructor(
    private createFn: () => T,
    private resetFn: (obj: T) => void,
    initialSize: number = 10
  ) {
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createFn());
    }
  }

  acquire(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }
    return this.createFn();
  }

  release(obj: T): void {
    this.resetFn(obj);
    this.pool.push(obj);
  }

  clear(): void {
    this.pool = [];
  }
}
