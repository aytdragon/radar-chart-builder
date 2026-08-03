import ReactECharts from 'echarts-for-react'
import type { EChartsOption } from 'echarts'
import { useMemo } from 'react'
import type { AxisConfig, Dataset } from '../types'
import { formatValue } from '../utils'
import './RadarChartStep.css'

interface RadarChartStepProps {
  axes: AxisConfig[]
  datasets: Dataset[]
  onPrev: () => void
  onEditAxes: () => void
}

export function RadarChartStep({
  axes,
  datasets,
  onPrev,
  onEditAxes,
}: RadarChartStepProps) {
  const option = useMemo<EChartsOption>(() => {
    const indicators = axes.map((axis) => ({
      name: axis.unit ? `${axis.name} (${axis.unit})` : axis.name,
      min: axis.min,
      max: axis.max,
    }))

    const seriesData = datasets.map((dataset) => ({
      name: dataset.name,
      value: axes.map((axis) => {
        const raw = dataset.values[axis.id]
        if (raw === null || Number.isNaN(raw)) return axis.min
        return raw
      }),
      lineStyle: { color: dataset.color },
      itemStyle: { color: dataset.color },
      areaStyle: { color: dataset.color, opacity: 0.12 },
      _rawValues: axes.map((axis) => dataset.values[axis.id]),
    }))

    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as {
            seriesName?: string
            data?: { _rawValues?: (number | null)[] }
            color?: string
          }
          const rawValues = p.data?._rawValues ?? []
          const lines = [`<strong>${p.seriesName ?? ''}</strong>`]
          axes.forEach((axis, i) => {
            const raw = rawValues[i]
            const display =
              raw === null || Number.isNaN(raw)
                ? '-'
                : formatValue(raw, axis.unit)
            lines.push(
              `${axis.name}: <strong>${display}</strong> <span style="color:#8892a6">[${formatValue(axis.min, axis.unit)} ~ ${formatValue(axis.max, axis.unit)}]</span>`,
            )
          })
          return lines.join('<br/>')
        },
      },
      legend: {
        data: datasets.map((d) => d.name),
        bottom: 0,
      },
      radar: {
        indicator: indicators,
        radius: '62%',
        splitNumber: 4,
        axisName: {
          color: '#4a5568',
          fontSize: 12,
        },
        splitArea: {
          areaStyle: {
            color: ['#fafbfd', '#f4f6fb'],
          },
        },
        axisLine: {
          lineStyle: { color: '#dde3ef' },
        },
        splitLine: {
          lineStyle: { color: '#dde3ef' },
        },
      },
      series: [
        {
          type: 'radar',
          data: seriesData,
        },
      ],
    }
  }, [axes, datasets])

  return (
    <div className="radar-chart-step">
      <header className="panel-header radar-chart-step__header">
        <div>
          <h2>레이더 차트</h2>
          <p>
            {datasets.length}개 데이터셋 · {axes.length}개 축. 툴팁에 실제 입력값과
            기준 범위가 표시됩니다.
          </p>
        </div>
        <div className="radar-chart-step__actions">
          <button type="button" className="btn btn--secondary" onClick={onEditAxes}>
            축 설정 수정
          </button>
          <button type="button" className="btn btn--secondary" onClick={onPrev}>
            ← 데이터 입력
          </button>
        </div>
      </header>

      <div className="chart-container">
        <ReactECharts
          option={option}
          style={{ height: '520px', width: '100%' }}
          notMerge
          lazyUpdate
        />
      </div>

      <section className="axis-legend">
        <h3>축 기준값</h3>
        <div className="axis-legend__grid">
          {axes.map((axis) => (
            <div key={axis.id} className="axis-legend__item">
              <span className="axis-legend__name">{axis.name}</span>
              <span className="axis-legend__range">
                {formatValue(axis.min, axis.unit)} ~ {formatValue(axis.max, axis.unit)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
