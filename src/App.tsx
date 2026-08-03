import { useCallback, useState } from 'react'
import {
  AxisConfigStep,
  createInitialAxes,
} from './components/AxisConfigStep'
import { DataInputStep } from './components/DataInputStep'
import { RadarChartStep } from './components/RadarChartStep'
import { StepIndicator } from './components/StepIndicator'
import type { AxisConfig, Dataset, Step } from './types'
import { createDefaultDataset, syncDatasetValues } from './utils'
import './App.css'

function createInitialState(): { axes: AxisConfig[]; datasets: Dataset[] } {
  const axes = createInitialAxes()
  return {
    axes,
    datasets: [
      createDefaultDataset('케이스 A', axes),
      createDefaultDataset('케이스 B', axes),
    ],
  }
}

function App() {
  const [step, setStep] = useState<Step>(1)
  const [initial] = useState(createInitialState)
  const [axes, setAxes] = useState<AxisConfig[]>(initial.axes)
  const [datasets, setDatasets] = useState<Dataset[]>(initial.datasets)

  const handleAxesChange = useCallback((nextAxes: AxisConfig[]) => {
    setAxes(nextAxes)
    setDatasets((prev) => syncDatasetValues(prev, nextAxes))
  }, [])

  const goToStep = (target: Step) => {
    if (target >= 2) {
      setDatasets((prev) => syncDatasetValues(prev, axes))
    }
    setStep(target)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>레이더 차트 빌더</h1>
        <p>축 기준값을 설정하고, 여러 데이터셋을 겹쳐 비교하세요.</p>
      </header>

      <StepIndicator current={step} onStepClick={goToStep} />

      <main className="app-main">
        {step === 1 && (
          <AxisConfigStep
            axes={axes}
            onChange={handleAxesChange}
            onNext={() => goToStep(2)}
          />
        )}
        {step === 2 && (
          <DataInputStep
            axes={axes}
            datasets={datasets}
            onChange={setDatasets}
            onPrev={() => goToStep(1)}
            onNext={() => goToStep(3)}
          />
        )}
        {step === 3 && (
          <RadarChartStep
            axes={axes}
            datasets={datasets}
            onPrev={() => goToStep(2)}
            onEditAxes={() => goToStep(1)}
          />
        )}
      </main>
    </div>
  )
}

export default App
