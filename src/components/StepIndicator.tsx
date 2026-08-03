import type { Step } from '../types'
import './StepIndicator.css'

const STEPS: { num: Step; label: string }[] = [
  { num: 1, label: '기준값 설정' },
  { num: 2, label: '데이터 입력' },
  { num: 3, label: '차트' },
]

interface StepIndicatorProps {
  current: Step
  onStepClick: (step: Step) => void
}

export function StepIndicator({ current, onStepClick }: StepIndicatorProps) {
  return (
    <nav className="step-indicator" aria-label="진행 단계">
      {STEPS.map(({ num, label }, index) => {
        const isActive = current === num
        const isDone = current > num
        return (
          <div key={num} className="step-indicator__item">
            {index > 0 && (
              <div
                className={`step-indicator__line ${isDone || isActive ? 'step-indicator__line--active' : ''}`}
              />
            )}
            <button
              type="button"
              className={`step-indicator__btn ${isActive ? 'step-indicator__btn--active' : ''} ${isDone ? 'step-indicator__btn--done' : ''}`}
              onClick={() => onStepClick(num)}
            >
              <span className="step-indicator__num">{num}</span>
              <span className="step-indicator__label">{label}</span>
            </button>
          </div>
        )
      })}
    </nav>
  )
}
