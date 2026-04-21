import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format, parseISO } from 'date-fns'

export function ScoreTrendChart({ data = [] }) {
  if (!data.length) return <ChartEmpty message="No review data for this period" />

  const formatted = data.map((d) => ({
    ...d,
    dateLabel: safeFormat(d.date),
    avgScore: Number(d.avgScore),
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={formatted} margin={{ top: 4, right: 12, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="dateLabel"
          tick={{ fill: 'var(--text-tertiary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: 'var(--text-tertiary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<ScoreTooltip />} />
        <Line
          type="monotone"
          dataKey="avgScore"
          stroke="var(--accent-primary)"
          strokeWidth={2}
          dot={{ fill: 'var(--accent-primary)', r: 3, strokeWidth: 0 }}
          activeDot={{ r: 5, strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function ScoreTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const score = payload[0].value
  const color = score >= 70 ? 'var(--color-success)' : score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)'
  return (
    <div style={tooltipStyle}>
      <p style={{ color: 'var(--text-secondary)', fontSize: '11px', marginBottom: '4px' }}>{label}</p>
      <p style={{ color, fontFamily: 'var(--font-mono)', fontWeight: '600', fontSize: '14px' }}>{score} / 100</p>
    </div>
  )
}

function safeFormat(dateStr) {
  try { return format(parseISO(dateStr), 'MMM d') } catch { return dateStr }
}

const tooltipStyle = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border-default)',
  borderRadius: 'var(--radius-md)',
  padding: '8px 12px',
  boxShadow: 'var(--shadow-md)',
}

export function ChartEmpty({ message }) {
  return (
    <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>{message}</p>
    </div>
  )
}
