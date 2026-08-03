import type { AxisConfig, Dataset } from './types'

export function createId(): string {
  return crypto.randomUUID()
}

export function createDefaultAxis(index = 0): AxisConfig {
  return {
    id: createId(),
    name: `축 ${index + 1}`,
    min: 0,
    max: 100,
    unit: '',
  }
}

export function createDefaultDataset(name: string, axes: AxisConfig[]): Dataset {
  const values: Record<string, number | null> = {}
  for (const axis of axes) {
    values[axis.id] = null
  }
  return {
    id: createId(),
    name,
    values,
    color: pickDatasetColor(0),
  }
}

const DATASET_COLORS = [
  '#5470c6',
  '#91cc75',
  '#fac858',
  '#ee6666',
  '#73c0de',
  '#3ba272',
  '#fc8452',
  '#9a60b4',
]

export function pickDatasetColor(index: number): string {
  return DATASET_COLORS[index % DATASET_COLORS.length]
}

/** Normalize actual value to ECharts radar scale using axis min/max */
export function normalizeValue(value: number, axis: AxisConfig): number {
  const range = axis.max - axis.min
  if (range === 0) return 0
  return ((value - axis.min) / range) * 100
}

export function formatValue(value: number, unit: string): string {
  const formatted = Number.isInteger(value) ? String(value) : value.toFixed(2)
  return unit ? `${formatted} ${unit}` : formatted
}

export function syncDatasetValues(
  datasets: Dataset[],
  axes: AxisConfig[],
): Dataset[] {
  const axisIds = new Set(axes.map((a) => a.id))
  return datasets.map((dataset) => {
    const values: Record<string, number | null> = {}
    for (const axis of axes) {
      values[axis.id] = dataset.values[axis.id] ?? null
    }
    for (const key of Object.keys(dataset.values)) {
      if (!axisIds.has(key)) {
        delete values[key]
      }
    }
    return { ...dataset, values }
  })
}
