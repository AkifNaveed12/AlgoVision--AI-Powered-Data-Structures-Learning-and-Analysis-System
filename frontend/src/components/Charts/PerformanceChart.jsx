import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler)

const INK = '#252422'
const ASH = '#5f594f'
const LINE = '#e6e0d5'
export const CHART_FONT = { family: "'Schibsted Grotesk Variable', system-ui, sans-serif", size: 12 }
const MONO = { family: "'JetBrains Mono Variable', monospace", size: 11 }

export const inkScales = () => ({
  x: { grid: { display: false }, border: { color: INK }, ticks: { color: ASH, font: CHART_FONT } },
  y: { beginAtZero: true, grid: { color: LINE }, border: { display: false }, ticks: { color: ASH, font: MONO } },
})

const tooltip = {
  backgroundColor: INK, titleColor: '#f8f9fa', bodyColor: '#efe9dd', padding: 10, cornerRadius: 3,
  titleFont: CHART_FONT, bodyFont: MONO, displayColors: false,
}

export function CompareChart({ data, metric, title, chartRef, disableAnimation }) {
  if (!data) return null
  const labels = Object.keys(data)
  const isTime = metric === 'avg_time_ms'
  return (
    <figure>
      <figcaption className="label">{title}</figcaption>
      <div className="h-56 w-full">
        <Bar
          ref={chartRef}
          data={{
            labels: labels.map((l) => l.replace(/_/g, ' ')),
            datasets: [{
              label: isTime ? 'Time (ms)' : 'Memory (KB)',
              data: labels.map((l) => data[l][metric]),
              backgroundColor: isTime ? INK : '#d6c6a4',
              borderRadius: 3,
              maxBarThickness: 44,
            }],
          }}
          options={{ responsive: true, maintainAspectRatio: false, animation: !disableAnimation, plugins: { legend: { display: false }, tooltip }, scales: inkScales() }}
        />
      </div>
    </figure>
  )
}

export function HistoryLineChart({ runs, chartRef, disableAnimation }) {
  if (!runs || runs.length === 0) return null
  const sorted = [...runs].reverse().slice(-20)
  return (
    <div className="h-72 w-full">
      <Line
        ref={chartRef}
        data={{
          labels: sorted.map((r) => new Date(r.ran_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
          datasets: [
            {
              label: 'Time (ms)', data: sorted.map((r) => r.execution_time_ms), yAxisID: 'y',
              borderColor: INK, backgroundColor: 'rgba(232,220,196,.55)', fill: true, tension: 0.3,
              borderWidth: 2, pointRadius: 3, pointBackgroundColor: INK,
            },
            {
              label: 'Operations', data: sorted.map((r) => r.operation_count), yAxisID: 'y1',
              borderColor: '#eb5e28', backgroundColor: 'transparent', borderDash: [5, 4], tension: 0.3,
              borderWidth: 2, pointRadius: 3, pointStyle: 'rectRot', pointBackgroundColor: '#eb5e28',
            },
          ],
        }}
        options={{
          responsive: true, maintainAspectRatio: false, animation: !disableAnimation,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'top', align: 'end', labels: { color: INK, font: CHART_FONT, usePointStyle: true, boxWidth: 8 } },
            tooltip: { ...tooltip, displayColors: true },
          },
          scales: {
            ...inkScales(),
            y: { ...inkScales().y, title: { display: true, text: 'ms', color: ASH, font: MONO } },
            y1: { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false }, border: { display: false }, ticks: { color: ASH, font: MONO }, title: { display: true, text: 'ops', color: ASH, font: MONO } },
          },
        }}
      />
    </div>
  )
}
