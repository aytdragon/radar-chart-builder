import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'
import type { AxisConfig } from '../types'
import {
  deleteTemplate,
  loadTemplateAxes,
  loadTemplates,
  saveTemplate,
} from '../storage/templateStorage'
import { createDefaultAxis, createId } from '../utils'
import './AxisConfigStep.css'

interface AxisConfigStepProps {
  axes: AxisConfig[]
  onChange: (axes: AxisConfig[]) => void
  onNext: () => void
}

function SortableAxisRow({
  axis,
  onUpdate,
  onRemove,
  canRemove,
}: {
  axis: AxisConfig
  onUpdate: (patch: Partial<AxisConfig>) => void
  onRemove: () => void
  canRemove: boolean
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: axis.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="axis-row">
      <button
        type="button"
        className="axis-row__drag"
        aria-label="순서 변경"
        {...attributes}
        {...listeners}
      >
        ⠿
      </button>
      <label className="axis-row__field">
        <span>축 이름</span>
        <input
          type="text"
          value={axis.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          placeholder="예: 속도"
        />
      </label>
      <label className="axis-row__field axis-row__field--narrow">
        <span>최소</span>
        <input
          type="number"
          value={axis.min}
          onChange={(e) => onUpdate({ min: Number(e.target.value) })}
        />
      </label>
      <label className="axis-row__field axis-row__field--narrow">
        <span>최대</span>
        <input
          type="number"
          value={axis.max}
          onChange={(e) => onUpdate({ max: Number(e.target.value) })}
        />
      </label>
      <label className="axis-row__field axis-row__field--narrow">
        <span>단위</span>
        <input
          type="text"
          value={axis.unit}
          onChange={(e) => onUpdate({ unit: e.target.value })}
          placeholder="km/h"
        />
      </label>
      <button
        type="button"
        className="axis-row__remove"
        onClick={onRemove}
        disabled={!canRemove}
        aria-label="축 삭제"
      >
        ✕
      </button>
    </div>
  )
}

export function AxisConfigStep({ axes, onChange, onNext }: AxisConfigStepProps) {
  const [templates, setTemplates] = useState(loadTemplates)
  const [templateName, setTemplateName] = useState('')
  const [selectedTemplateId, setSelectedTemplateId] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const updateAxis = (id: string, patch: Partial<AxisConfig>) => {
    onChange(axes.map((a) => (a.id === id ? { ...a, ...patch } : a)))
  }

  const removeAxis = (id: string) => {
    if (axes.length <= 1) return
    onChange(axes.filter((a) => a.id !== id))
  }

  const addAxis = () => {
    onChange([...axes, createDefaultAxis(axes.length)])
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = axes.findIndex((a) => a.id === active.id)
    const newIndex = axes.findIndex((a) => a.id === over.id)
    onChange(arrayMove(axes, oldIndex, newIndex))
  }

  const handleSaveTemplate = () => {
    const name = templateName.trim()
    if (!name) return
    saveTemplate(name, axes)
    setTemplates(loadTemplates())
    setTemplateName('')
  }

  const handleLoadTemplate = () => {
    if (!selectedTemplateId) return
    const loaded = loadTemplateAxes(selectedTemplateId)
    if (loaded) {
      onChange(loaded)
    }
  }

  const handleDeleteTemplate = () => {
    if (!selectedTemplateId) return
    deleteTemplate(selectedTemplateId)
    setTemplates(loadTemplates())
    setSelectedTemplateId('')
  }

  const validationError = axes.some((a) => a.min >= a.max)
    ? '각 축의 최소값은 최대값보다 작아야 합니다.'
    : axes.some((a) => !a.name.trim())
      ? '모든 축에 이름을 입력해 주세요.'
      : null

  return (
    <div className="axis-config-step">
      <header className="panel-header">
        <div>
          <h2>축 기준값 설정</h2>
          <p>축 이름, 최소/최대 기준값, 단위를 설정하세요. 드래그로 순서를 변경할 수 있습니다.</p>
        </div>
      </header>

      <section className="template-panel">
        <h3>템플릿</h3>
        <div className="template-panel__row">
          <input
            type="text"
            placeholder="템플릿 이름"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
          />
          <button type="button" className="btn btn--secondary" onClick={handleSaveTemplate}>
            현재 설정 저장
          </button>
        </div>
        <div className="template-panel__row">
          <select
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
          >
            <option value="">저장된 템플릿 선택</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.axes.length}축 · {new Date(t.savedAt).toLocaleDateString('ko-KR')})
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleLoadTemplate}
            disabled={!selectedTemplateId}
          >
            불러오기
          </button>
          <button
            type="button"
            className="btn btn--danger-outline"
            onClick={handleDeleteTemplate}
            disabled={!selectedTemplateId}
          >
            삭제
          </button>
        </div>
      </section>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={axes.map((a) => a.id)} strategy={verticalListSortingStrategy}>
          <div className="axis-list">
            {axes.map((axis) => (
              <SortableAxisRow
                key={axis.id}
                axis={axis}
                onUpdate={(patch) => updateAxis(axis.id, patch)}
                onRemove={() => removeAxis(axis.id)}
                canRemove={axes.length > 1}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="axis-actions">
        <button type="button" className="btn btn--secondary" onClick={addAxis}>
          + 축 추가
        </button>
      </div>

      {validationError && <p className="error-msg">{validationError}</p>}

      <footer className="step-footer">
        <button
          type="button"
          className="btn btn--primary"
          onClick={onNext}
          disabled={!!validationError}
        >
          다음: 데이터 입력 →
        </button>
      </footer>
    </div>
  )
}

export function createInitialAxes(): AxisConfig[] {
  return [
    { id: createId(), name: '속도', min: 0, max: 200, unit: 'km/h' },
    { id: createId(), name: '가속', min: 0, max: 10, unit: 'm/s²' },
    { id: createId(), name: '연비', min: 0, max: 20, unit: 'km/L' },
  ]
}
