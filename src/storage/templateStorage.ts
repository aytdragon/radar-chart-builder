import type { AxisConfig, AxisTemplate } from './types'
import { createId } from './utils'

const STORAGE_KEY = 'radar-chart-builder:templates'

export function loadTemplates(): AxisTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as AxisTemplate[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveTemplate(name: string, axes: AxisConfig[]): AxisTemplate {
  const templates = loadTemplates()
  const template: AxisTemplate = {
    id: createId(),
    name,
    axes: axes.map((a) => ({ ...a })),
    savedAt: new Date().toISOString(),
  }
  templates.unshift(template)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
  return template
}

export function deleteTemplate(id: string): void {
  const templates = loadTemplates().filter((t) => t.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
}

export function loadTemplateAxes(id: string): AxisConfig[] | null {
  const template = loadTemplates().find((t) => t.id === id)
  if (!template) return null
  return template.axes.map((a) => ({ ...a, id: createId() }))
}
