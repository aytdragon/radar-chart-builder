export interface AxisConfig {
  id: string
  name: string
  min: number
  max: number
  unit: string
}

export interface AxisTemplate {
  id: string
  name: string
  axes: AxisConfig[]
  savedAt: string
}

export interface Dataset {
  id: string
  name: string
  /** axisId -> actual value */
  values: Record<string, number | null>
  color: string
}

export type Step = 1 | 2 | 3

export interface AppState {
  axes: AxisConfig[]
  datasets: Dataset[]
  step: Step
}
