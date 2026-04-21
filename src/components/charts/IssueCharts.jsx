import React from 'react'
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ISSUE_TYPE_COLORS, ISSUE_SEVERITY_COLORS } from '../../constants/badges'
import { ChartEmpty } from './ScoreTrendChart'

// ─── Issues by Type ───────────────────────────────────────────────
export function IssueDistributionChart({ data = [] }) {
  if (!data.length) return <ChartEmpty message="No issues recorded yet" />

  const byType = data.reduce((acc, row) => {
    if (!acc[row.type]) acc[row.type] = 0
    acc[row.type] += Number(row.count)
    return acc
  }, {})

  const chartData = Object.entries(byType).map(([type, count]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    typeRaw: type,
    count,
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 4, right: 12, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="type" tick={axisTickStyle} axisLine={false} tickLine={false} />
        <YAxis tick={{ ...axisTickStyle, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
        <Tooltip content={<BarTooltip unit="issues" />} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.typeRaw} fill={ISSUE_TYPE_COLORS[entry.typeRaw] || '#6b7280'} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── Issues by Severity ───────────────────────────────────────────
export function SeverityBreakdownChart({ data = [] }) {
  if (!data.length) return <ChartEmpty message="No severity data" />

  const bySeverity = data.reduce((acc, row) => {
    if (!acc[row.severity]) acc[row.severity] = 0
    acc[row.severity] += Number(row.count)
    return acc
  }, {})

  const chartData = Object.entries(bySeverity).map(([key, count]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    key,
    count,
  }))

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 12, left: 60, bottom: 0 }}>
        <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={{ ...axisTickStyle, fontFamily: 'var(--font-mono)' }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<BarTooltip unit="issues" />} />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.key} fill={ISSUE_SEVERITY_COLORS[entry.key] || '#6b7280'} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── Shared tooltip ───────────────────────────────────────────────
function BarTooltip({ active, payload, unit }) {
  if (!active || !payload?.length) return null
  return (
    <div style={tooltipStyle}>
      <p style={{ color: 'var(--text-primary)', fontWeight: '500', fontSize: '13px' }}>
        {payload[0].payload?.type || payload[0].payload?.name}
      </p>
      <p style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>
        {payload[0].value} {unit}
      </p>
    </div>
  )
}

const axisTickStyle = { fill: 'var(--text-tertiary)', fontSize: 11 }

const tooltipStyle = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border-default)',
  borderRadius: 'var(--radius-md)',
  padding: '8px 12px',
  boxShadow: 'var(--shadow-md)',
}
