// Compiled Web Worker for data processing (JavaScript version)
// This is the compiled version of dataWorker.ts for browser compatibility

// Data generation utilities
class DataGenerator {
  constructor() {
    this.categories = ['A', 'B', 'C', 'D'];
    this.baseValue = 100;
    this.volatility = 0.02;
  }

  generateDataPoints(count, startTime = Date.now()) {
    const data = [];
    let currentValue = this.baseValue;

    for (let i = 0; i < count; i++) {
      const timestamp = startTime + i * 100;
      const change = (Math.random() - 0.5) * 2 * this.volatility * currentValue;
      currentValue = Math.max(10, Math.min(200, currentValue + change));

      data.push({
        timestamp,
        value: currentValue,
        category: this.categories[Math.floor(Math.random() * this.categories.length)],
        metadata: { index: i },
      });
    }

    return data;
  }

  generateNextPoint(previousValue, timestamp) {
    const change = (Math.random() - 0.5) * 2 * this.volatility * previousValue;
    const value = Math.max(10, Math.min(200, previousValue + change));

    return {
      timestamp,
      value,
      category: this.categories[Math.floor(Math.random() * this.categories.length)],
    };
  }
}

// Aggregation utilities
function aggregateData(data, periodMs) {
  if (periodMs === 0 || data.length === 0) return data;

  const aggregated = [];
  const groups = new Map();

  for (const point of data) {
    const bucket = Math.floor(point.timestamp / periodMs) * periodMs;
    if (!groups.has(bucket)) {
      groups.set(bucket, []);
    }
    groups.get(bucket).push(point);
  }

  for (const [timestamp, points] of groups) {
    const avgValue = points.reduce((sum, p) => sum + p.value, 0) / points.length;
    const categories = new Set(points.map(p => p.category).filter(Boolean));
    
    aggregated.push({
      timestamp,
      value: avgValue,
      category: categories.size === 1 ? Array.from(categories)[0] : undefined,
      metadata: { aggregated: true, count: points.length },
    });
  }

  return aggregated.sort((a, b) => a.timestamp - b.timestamp);
}

// Filtering utilities
function filterData(data, filters) {
  return data.filter(point => {
    if (filters.categories && filters.categories.length > 0) {
      if (!point.category || !filters.categories.includes(point.category)) {
        return false;
      }
    }

    if (filters.valueRange) {
      const [min, max] = filters.valueRange;
      if (point.value < min || point.value > max) {
        return false;
      }
    }

    if (filters.timeRange) {
      const { start, end } = filters.timeRange;
      if (point.timestamp < start || point.timestamp > end) {
        return false;
      }
    }

    return true;
  });
}

// Downsampling using LTTB algorithm
function downsampleData(data, targetPoints) {
  if (data.length <= targetPoints) return data;

  const sampled = [];
  const bucketSize = (data.length - 2) / (targetPoints - 2);

  sampled.push(data[0]);

  for (let i = 0; i < targetPoints - 2; i++) {
    const avgRangeStart = Math.floor((i + 1) * bucketSize) + 1;
    const avgRangeEnd = Math.floor((i + 2) * bucketSize) + 1;
    const avgRangeLength = avgRangeEnd - avgRangeStart;

    let avgX = 0;
    let avgY = 0;
    for (let j = avgRangeStart; j < avgRangeEnd && j < data.length; j++) {
      avgX += data[j].timestamp;
      avgY += data[j].value;
    }
    avgX /= avgRangeLength;
    avgY /= avgRangeLength;

    const rangeStart = Math.floor(i * bucketSize) + 1;
    const rangeEnd = Math.floor((i + 1) * bucketSize) + 1;

    const prevPoint = sampled[sampled.length - 1];
    let maxArea = -1;
    let maxAreaPoint = data[rangeStart];

    for (let j = rangeStart; j < rangeEnd && j < data.length; j++) {
      const area = Math.abs(
        (prevPoint.timestamp - avgX) * (data[j].value - prevPoint.value) -
        (prevPoint.timestamp - data[j].timestamp) * (avgY - prevPoint.value)
      );

      if (area > maxArea) {
        maxArea = area;
        maxAreaPoint = data[j];
      }
    }

    sampled.push(maxAreaPoint);
  }

  sampled.push(data[data.length - 1]);

  return sampled;
}

// Worker message handler
const generator = new DataGenerator();

self.onmessage = (e) => {
  const startTime = performance.now();
  const { type, payload } = e.data;

  let result;
  let response;

  try {
    switch (type) {
      case 'generate':
        result = generator.generateDataPoints(payload.count, payload.startTime);
        break;

      case 'aggregate':
        result = aggregateData(payload.data, payload.periodMs);
        break;

      case 'filter':
        result = filterData(payload.data, payload.filters);
        break;

      case 'downsample':
        result = downsampleData(payload.data, payload.targetPoints);
        break;

      default:
        throw new Error(`Unknown worker message type: ${type}`);
    }

    const processingTime = performance.now() - startTime;

    response = {
      type,
      data: result,
      performanceMetrics: {
        processingTime,
        dataPoints: Array.isArray(result) ? result.length : 0,
      },
    };

    self.postMessage(response);
  } catch (error) {
    self.postMessage({
      type: 'error',
      data: {
        message: error.message || 'Unknown error',
        originalType: type,
      },
    });
  }
};
