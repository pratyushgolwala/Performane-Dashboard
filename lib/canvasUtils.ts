// High-performance canvas rendering utilities

import { DataPoint, ChartDimensions } from './types';

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private dpr: number;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d', {
      alpha: false,
      desynchronized: true, // Better performance for animations
    });

    if (!ctx) {
      throw new Error('Could not get 2D context');
    }

    this.ctx = ctx;
    this.dpr = window.devicePixelRatio || 1;
  }

  setupCanvas(canvas: HTMLCanvasElement, width: number, height: number): void {
    canvas.width = width * this.dpr;
    canvas.height = height * this.dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    
    this.ctx.scale(this.dpr, this.dpr);
  }

  clear(width: number, height: number): void {
    this.ctx.clearRect(0, 0, width, height);
  }

  drawLine(
    data: DataPoint[],
    dimensions: ChartDimensions,
    color: string = '#3b82f6',
    lineWidth: number = 2
  ): void {
    if (data.length === 0) return;

    const { width, height, padding } = dimensions;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const minTime = Math.min(...data.map(d => d.timestamp));
    const maxTime = Math.max(...data.map(d => d.timestamp));
    const minValue = Math.min(...data.map(d => d.value));
    const maxValue = Math.max(...data.map(d => d.value));

    const xScale = chartWidth / (maxTime - minTime || 1);
    const yScale = chartHeight / (maxValue - minValue || 1);

    this.ctx.beginPath();
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;
    this.ctx.lineJoin = 'round';
    this.ctx.lineCap = 'round';

    data.forEach((point, index) => {
      const x = padding.left + (point.timestamp - minTime) * xScale;
      const y = padding.top + chartHeight - (point.value - minValue) * yScale;

      if (index === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    });

    this.ctx.stroke();
  }

  drawBars(
    data: DataPoint[],
    dimensions: ChartDimensions,
    color: string = '#3b82f6'
  ): void {
    if (data.length === 0) return;

    const { width, height, padding } = dimensions;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const minValue = Math.min(...data.map(d => d.value), 0);
    const maxValue = Math.max(...data.map(d => d.value));
    const yScale = chartHeight / (maxValue - minValue || 1);

    const barWidth = Math.max(1, chartWidth / data.length - 2);

    this.ctx.fillStyle = color;

    data.forEach((point, index) => {
      const x = padding.left + (index * chartWidth) / data.length;
      const barHeight = (point.value - minValue) * yScale;
      const y = padding.top + chartHeight - barHeight;

      this.ctx.fillRect(x, y, barWidth, barHeight);
    });
  }

  drawScatter(
    data: DataPoint[],
    dimensions: ChartDimensions,
    color: string = '#3b82f6',
    radius: number = 3
  ): void {
    if (data.length === 0) return;

    const { width, height, padding } = dimensions;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const minTime = Math.min(...data.map(d => d.timestamp));
    const maxTime = Math.max(...data.map(d => d.timestamp));
    const minValue = Math.min(...data.map(d => d.value));
    const maxValue = Math.max(...data.map(d => d.value));

    const xScale = chartWidth / (maxTime - minTime || 1);
    const yScale = chartHeight / (maxValue - minValue || 1);

    this.ctx.fillStyle = color;

    data.forEach(point => {
      const x = padding.left + (point.timestamp - minTime) * xScale;
      const y = padding.top + chartHeight - (point.value - minValue) * yScale;

      this.ctx.beginPath();
      this.ctx.arc(x, y, radius, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  drawHeatmap(
    data: number[][],
    dimensions: ChartDimensions,
    colorScale: (value: number, min: number, max: number) => string
  ): void {
    if (data.length === 0 || data[0].length === 0) return;

    const { width, height, padding } = dimensions;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const rows = data.length;
    const cols = data[0].length;
    const cellWidth = chartWidth / cols;
    const cellHeight = chartHeight / rows;

    const allValues = data.flat();
    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const x = padding.left + j * cellWidth;
        const y = padding.top + i * cellHeight;
        const value = data[i][j];

        this.ctx.fillStyle = colorScale(value, minValue, maxValue);
        this.ctx.fillRect(x, y, cellWidth, cellHeight);
      }
    }
  }

  drawGrid(
    dimensions: ChartDimensions,
    color: string = '#e5e7eb',
    lineWidth: number = 1
  ): void {
    const { width, height, padding } = dimensions;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;

    // Horizontal grid lines
    const hLines = 5;
    for (let i = 0; i <= hLines; i++) {
      const y = padding.top + (i * chartHeight) / hLines;
      this.ctx.beginPath();
      this.ctx.moveTo(padding.left, y);
      this.ctx.lineTo(padding.left + chartWidth, y);
      this.ctx.stroke();
    }

    // Vertical grid lines
    const vLines = 5;
    for (let i = 0; i <= vLines; i++) {
      const x = padding.left + (i * chartWidth) / vLines;
      this.ctx.beginPath();
      this.ctx.moveTo(x, padding.top);
      this.ctx.lineTo(x, padding.top + chartHeight);
      this.ctx.stroke();
    }
  }

  drawAxes(
    dimensions: ChartDimensions,
    color: string = '#374151',
    lineWidth: number = 2
  ): void {
    const { width, height, padding } = dimensions;
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;

    // X-axis
    this.ctx.beginPath();
    this.ctx.moveTo(padding.left, padding.top + chartHeight);
    this.ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
    this.ctx.stroke();

    // Y-axis
    this.ctx.beginPath();
    this.ctx.moveTo(padding.left, padding.top);
    this.ctx.lineTo(padding.left, padding.top + chartHeight);
    this.ctx.stroke();
  }

  drawText(
    text: string,
    x: number,
    y: number,
    options: {
      color?: string;
      font?: string;
      align?: CanvasTextAlign;
      baseline?: CanvasTextBaseline;
    } = {}
  ): void {
    this.ctx.fillStyle = options.color || '#000000';
    this.ctx.font = options.font || '12px sans-serif';
    this.ctx.textAlign = options.align || 'left';
    this.ctx.textBaseline = options.baseline || 'alphabetic';
    this.ctx.fillText(text, x, y);
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }
}

// Color utilities
export function interpolateColor(value: number, min: number, max: number): string {
  const normalized = (value - min) / (max - min || 1);
  
  // Blue to red gradient
  const r = Math.round(normalized * 255);
  const g = Math.round((1 - Math.abs(normalized - 0.5) * 2) * 255);
  const b = Math.round((1 - normalized) * 255);

  return `rgb(${r}, ${g}, ${b})`;
}

export function getCategoryColor(category: string, opacity: number = 1): string {
  const colors: Record<string, string> = {
    A: `rgba(59, 130, 246, ${opacity})`,   // blue
    B: `rgba(16, 185, 129, ${opacity})`,   // green
    C: `rgba(245, 158, 11, ${opacity})`,   // amber
    D: `rgba(239, 68, 68, ${opacity})`,    // red
  };

  return colors[category] || `rgba(107, 114, 128, ${opacity})`;
}

// Calculate chart dimensions with padding
export function calculateChartDimensions(
  containerWidth: number,
  containerHeight: number,
  padding: { top: number; right: number; bottom: number; left: number } = {
    top: 20,
    right: 20,
    bottom: 40,
    left: 60,
  }
): ChartDimensions {
  return {
    width: containerWidth,
    height: containerHeight,
    padding,
  };
}

// Convert canvas coordinates to data coordinates
export function canvasToDataCoords(
  canvasX: number,
  canvasY: number,
  dimensions: ChartDimensions,
  dataRange: { minTime: number; maxTime: number; minValue: number; maxValue: number }
): { timestamp: number; value: number } {
  const { width, height, padding } = dimensions;
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const relX = canvasX - padding.left;
  const relY = canvasY - padding.top;

  const timestamp = dataRange.minTime + (relX / chartWidth) * (dataRange.maxTime - dataRange.minTime);
  const value = dataRange.maxValue - (relY / chartHeight) * (dataRange.maxValue - dataRange.minValue);

  return { timestamp, value };
}
