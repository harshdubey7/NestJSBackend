interface DataRow {
  [key: string]: any;
  period?: string;
}

interface DataReductionOptions {
  maxDataPoints?: number;
  preservePeaks?: boolean;
  smoothingMethod?: 'slidingWindow' | 'weightedAverage' | 'uniform';
  smoothingWindow?: number;
  peakPreservationThreshold?: number;
}

export class DataReducer {
  /**
   * Reduce dataset size while preserving important features
   */
  static reduceDataset(
    data: DataRow[],
    options: DataReductionOptions = {},
  ): DataRow[] {
    const {
      maxDataPoints = 20,
      preservePeaks = true,
      smoothingMethod = 'slidingWindow',
      smoothingWindow = 5,
      peakPreservationThreshold = 0.1,
    } = options;

    if (
      !data ||
      data.length <= maxDataPoints ||
      data[0].hasOwnProperty('period')
    ) {
      return data;
    }

    const numericColumns = this.identifyNumericColumns(data);
    const peakIndices = preservePeaks
      ? this.detectPeaks(data, numericColumns, peakPreservationThreshold)
      : [];

    switch (smoothingMethod) {
      case 'slidingWindow':
        return this.slidingWindowReduction(
          data,
          maxDataPoints,
          numericColumns,
          smoothingWindow,
          peakIndices,
        );
      case 'weightedAverage':
        return this.weightedAverageReduction(
          data,
          maxDataPoints,
          numericColumns,
          peakIndices,
        );
      default:
        return this.uniformSamplingReduction(data, maxDataPoints, peakIndices);
    }
  }

  /**
   * Identify numeric columns in the dataset
   */
  private static identifyNumericColumns(data: DataRow[]): string[] {
    if (!data.length) return [];

    const firstRow = data[0];
    return Object.keys(firstRow).filter((key) =>
      data.every((row) => typeof row[key] === 'number'),
    );
  }

  /**
   * Detect peaks in numeric columns
   */
  private static detectPeaks(
    data: DataRow[],
    numericColumns: string[],
    threshold: number,
  ): number[] {
    if (!numericColumns.length) return [];

    const peakIndices = new Set<number>();

    numericColumns.forEach((column) => {
      const values = data.map((row) => row[column] as number);
      const valueRange = Math.max(...values) - Math.min(...values);
      const significantThreshold = valueRange * threshold;

      // Simple peak detection algorithm
      for (let i = 1; i < values.length - 1; i++) {
        if (
          values[i] > values[i - 1] + significantThreshold &&
          values[i] > values[i + 1] + significantThreshold
        ) {
          peakIndices.add(i);
        }
      }

      // Always keep first and last indices
      peakIndices.add(0);
      peakIndices.add(values.length - 1);
    });

    return Array.from(peakIndices).sort((a, b) => a - b);
  }

  /**
   * Reduce data using sliding window averaging
   */
  private static slidingWindowReduction(
    data: DataRow[],
    maxDataPoints: number,
    numericColumns: string[],
    windowSize: number,
    peakIndices: number[],
  ): DataRow[] {
    const reducedData: DataRow[] = [];
    const step = Math.max(1, Math.floor(data.length / maxDataPoints));

    for (let i = 0; i < data.length; i += step) {
      if (peakIndices.includes(i) || reducedData.length < maxDataPoints) {
        const windowStart = Math.max(0, i - Math.floor(windowSize / 2));
        const windowEnd = Math.min(data.length - 1, windowStart + windowSize);

        const windowData = data.slice(windowStart, windowEnd);
        const smoothedRow = { ...data[i] };

        numericColumns.forEach((column) => {
          const windowValues = windowData.map((row) => row[column] as number);
          smoothedRow[column] = this.calculateAverage(windowValues);
        });

        reducedData.push(smoothedRow);
      }
    }

    return reducedData;
  }

  /**
   * Reduce data using weighted average
   */
  private static weightedAverageReduction(
    data: DataRow[],
    maxDataPoints: number,
    numericColumns: string[],
    peakIndices: number[],
  ): DataRow[] {
    const reducedData: DataRow[] = [];
    const step = Math.max(1, Math.floor(data.length / maxDataPoints));

    for (let i = 0; i < data.length; i += step) {
      if (peakIndices.includes(i) || reducedData.length < maxDataPoints) {
        const smoothedRow = { ...data[i] };

        numericColumns.forEach((column) => {
          const weights = [0.1, 0.2, 0.4, 0.2, 0.1]; // Gaussian-like weighting
          const windowStart = Math.max(0, i - 2);
          const windowEnd = Math.min(data.length - 1, i + 3);

          const windowData = data.slice(windowStart, windowEnd);
          const weightedValues = windowData.map(
            (row, index) => (row[column] as number) * weights[index],
          );

          smoothedRow[column] = weightedValues.reduce((a, b) => a + b, 0);
        });

        reducedData.push(smoothedRow);
      }
    }

    return reducedData;
  }

  /**
   * Uniform sampling reduction
   */
  private static uniformSamplingReduction(
    data: DataRow[],
    maxDataPoints: number,
    peakIndices: number[],
  ): DataRow[] {
    const reducedData: DataRow[] = [];
    const step = Math.max(1, Math.floor(data.length / maxDataPoints));

    for (let i = 0; i < data.length; i += step) {
      if (peakIndices.includes(i) || reducedData.length < maxDataPoints) {
        reducedData.push(data[i]);
      }
    }

    return reducedData;
  }

  /**
   * Calculate average of an array of numbers
   */
  private static calculateAverage(values: number[]): number {
    return values.reduce((a, b) => a + b, 0) / values.length;
  }
}
