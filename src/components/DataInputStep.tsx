import type { AxisConfig, Dataset } from '../types'
import { createDefaultDataset, createId, pickDatasetColor } from '../utils'
import './DataInputStep.css'

interface DataInputStepProps {
  axes: AxisConfig[]
  datasets: Dataset[]
  onChange: (datasets: Dataset[]) => void
  onPrev: () => void
  onNext: () => void
}

export function DataInputStep({
  axes,
  datasets,
  onChange,
  onPrev,
  onNext,
}: DataInputStepProps) {
  const updateDataset = (id: string, patch: Partial<Dataset>) => {
    onChange(datasets.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  }

  const updateValue = (datasetId: string, axisId: string, raw: string) => {
    const value = raw === '' ? null : Number(raw)
    onChange(
      datasets.map((d) =>
        d.id === datasetId
          ? { ...d, values: { ...d.values, [axisId]: value } }
          : d,
      ),
    )
  }

  const addDataset = () => {
    const name = `케이스 ${String.fromCharCode(65 + datasets.length)}`
    onChange([
      ...datasets,
      {
        ...createDefaultDataset(name, axes),
        color: pickDatasetColor(datasets.length),
      },
    ])
  }

  const removeDataset = (id: string) => {
    if (datasets.length <= 1) return
    onChange(datasets.filter((d) => d.id !== id))
  }

  const duplicateDataset = (dataset: Dataset) => {
    onChange([
      ...datasets,
      {
        ...dataset,
        id: createId(),
        name: `${dataset.name} (복사)`,
        values: { ...dataset.values },
        color: pickDatasetColor(datasets.length),
      },
    ])
  }

  const validationError = datasets.some((d) =>
    axes.some((a) => {
      const v = d.values[a.id]
      return v === null || Number.isNaN(v)
    }),
  )
    ? '모든 데이터셋의 각 축 값을 입력해 주세요.'
    : datasets.some((d) =>
          axes.some((a) => {
            const v = d.values[a.id]
            return v !== null && (v < a.min || v > a.max)
          }),
        )
      ? '일부 값이 해당 축의 기준 범위(min~max)를 벗어났습니다. 차트에는 그대로 표시됩니다.'
      : null

  const hasEmptyValues = datasets.some((d) =>
    axes.some((a) => {
      const v = d.values[a.id]
      return v === null || Number.isNaN(v)
    }),
  )

  return (
    <div className="data-input-step">
      <header className="panel-header">
        <div>
          <h2>데이터 입력</h2>
          <p>
            설정된 {axes.length}개 축에 맞춰 값을 입력하세요. 여러 데이터셋을 추가해
            비교할 수 있습니다.
          </p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={addDataset}>
          + 데이터셋 추가
        </button>
      </header>

      <div className="dataset-grid">
        {datasets.map((dataset) => (
          <article key={dataset.id} className="dataset-card">
            <div className="dataset-card__header">
              <span
                className="dataset-card__color"
                style={{ background: dataset.color }}
              />
              <input
                type="text"
                className="dataset-card__name"
                value={dataset.name}
                onChange={(e) => updateDataset(dataset.id, { name: e.target.value })}
              />
              <input
                type="color"
                className="dataset-card__color-picker"
                value={dataset.color}
                onChange={(e) => updateDataset(dataset.id, { color: e.target.value })}
                title="색상 변경"
              />
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => duplicateDataset(dataset)}
                title="복제"
              >
                복제
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--danger-text"
                onClick={() => removeDataset(dataset.id)}
                disabled={datasets.length <= 1}
              >
                삭제
              </button>
            </div>

            <div className="dataset-card__fields">
              {axes.map((axis) => {
                const raw = dataset.values[axis.id]
                const outOfRange =
                  raw !== null &&
                  !Number.isNaN(raw) &&
                  (raw < axis.min || raw > axis.max)
                return (
                  <label
                    key={axis.id}
                    className={`data-field ${outOfRange ? 'data-field--warn' : ''}`}
                  >
                    <span className="data-field__label">
                      {axis.name}
                      <small>
                        ({axis.min}~{axis.max}
                        {axis.unit ? ` ${axis.unit}` : ''})
                      </small>
                    </span>
                    <input
                      type="number"
                      value={raw ?? ''}
                      onChange={(e) =>
                        updateValue(dataset.id, axis.id, e.target.value)
                      }
                      placeholder={`${axis.min} ~ ${axis.max}`}
                    />
                  </label>
                )
              })}
            </div>
          </article>
        ))}
      </div>

      {validationError && (
        <p
          className={
            hasEmptyValues ? 'error-msg' : 'warn-msg'
          }
        >
          {validationError}
        </p>
      )}

      <footer className="step-footer">
        <button type="button" className="btn btn--secondary" onClick={onPrev}>
          ← 기준값 설정
        </button>
        <button
          type="button"
          className="btn btn--primary"
          onClick={onNext}
          disabled={hasEmptyValues}
        >
          차트 보기 →
        </button>
      </footer>
    </div>
  )
}
