import React from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, Legend,
} from 'recharts'
import { format, parseISO } from 'date-fns'

// ─── Score Trend Chart ────────────────────────────────────────────
export function ScoreTrendChart({ data = [] }) {
  if (!data.length) return <ChartEmpty message="No review data for this period" />

  const formatted = data.map((d) => ({
    ...d,
    dateLabel: formatDate(d.date),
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
      <p style={{ color, fontFamily: 'var(--font-mono)', fontWeight: '600', fontSize: '14px' }}>
        {score} / 100
      </p>
    </div>
  )
}

// ─── Issue Distribution Chart ─────────────────────────────────────
const ISSUE_COLORS = {
  bug: '#ef4444',
  security: '#f97316',
  performance: '#a855f7',
  style: '#3b82f6',
  test: '#06b6d4',
}

export function IssueDistributionChart({ data = [] }) {
  if (!data.length) return <ChartEmpty message="No issues recorded yet" />

  // Aggregate by type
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
        <XAxis
          dataKey="type"
          tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: 'var(--text-tertiary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<IssueTooltip />} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.typeRaw} fill={ISSUE_COLORS[entry.typeRaw] || '#6b7280'} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

function IssueTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  return (
    <div style={tooltipStyle}>
      <p style={{ color: 'var(--text-primary)', fontWeight: '500', fontSize: '13px' }}>
        {payload[0].payload.type}
      </p>
      <p style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>
        {payload[0].value} issues
      </p>
    </div>
  )
}

// ─── Severity Breakdown ───────────────────────────────────────────
export function SeverityBreakdownChart({ data = [] }) {
  if (!data.length) return <ChartEmpty message="No severity data" />

  const bySeverity = data.reduce((acc, row) => {
    if (!acc[row.severity]) acc[row.severity] = 0
    acc[row.severity] += Number(row.count)
    return acc
  }, {})

  const COLORS = {
    critical: '#ef4444',
    warning: '#f59e0b',
    suggestion: '#3b82f6',
  }

  const chartData = Object.entries(bySeverity).map(([s, count]) => ({
    name: s.charAt(0).toUpperCase() + s.slice(1),
    key: s,
    count,
  }))

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 12, left: 60, bottom: 0 }}>
        <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: 'var(--text-tertiary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<IssueTooltip />} />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.key} fill={COLORS[entry.key] || '#6b7280'} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── Author Stats Table ───────────────────────────────────────────
export function AuthorStatsTable({ data = [] }) {
  if (!data.length) return <ChartEmpty message="No author data available" />

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={tableStyle.table}>
        <thead>
          <tr>
            <th style={tableStyle.th}>#</th>
            <th style={tableStyle.th}>Author</th>
            <th style={{ ...tableStyle.th, textAlign: 'right' }}>Reviews</th>
            <th style={{ ...tableStyle.th, textAlign: 'right' }}>Avg Score</th>
            <th style={{ ...tableStyle.th, textAlign: 'right' }}>Critical Issues</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => {
            const score = Number(row.avgScore)
            const scoreColor =
              score >= 70 ? 'var(--color-success)' :
              score >= 50 ? 'var(--color-warning)' :
              'var(--color-danger)'

            return (
              <tr key={row.authorLogin} style={tableStyle.tr}>
                <td style={{ ...tableStyle.td, color: 'var(--text-tertiary)', width: '32px' }}>{i + 1}</td>
                <td style={tableStyle.td}>
                  <a
                    href={`https://github.com/${row.authorLogin}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <img
                      src={`https://github.com/${row.authorLogin}.png?size=24`}
                      alt={row.authorLogin}
                      style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                    {row.authorLogin}
                  </a>
                </td>
                <td style={{ ...tableStyle.td, textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                  {row.totalReviews}
                </td>
                <td style={{ ...tableStyle.td, textAlign: 'right', fontFamily: 'var(--font-mono)', color: scoreColor }}>
                  {score.toFixed(1)}
                </td>
                <td style={{ ...tableStyle.td, textAlign: 'right', fontFamily: 'var(--font-mono)', color: Number(row.reviewsWithCritical) > 0 ? 'var(--color-danger)' : 'var(--text-tertiary)' }}>
                  {row.reviewsWithCritical}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────
function formatDate(dateStr) {
  try {
    return format(parseISO(dateStr), 'MMM d')
  } catch {
    return dateStr
  }
}

function ChartEmpty({ message }) {
  return (
    <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>{message}</p>
    </div>
  )
}

const tooltipStyle = {
  background: 'var(--bg-elevated)',
  border: '1px solid var(--border-default)',
  borderRadius: 'var(--radius-md)',
  padding: '8px 12px',
  boxShadow: 'var(--shadow-md)',
}

const tableStyle = {
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    padding: '8px 12px',
    color: 'var(--text-tertiary)',
    fontWeight: '500',
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    textAlign: 'left',
    borderBottom: '1px solid var(--border-subtle)',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '10px 12px',
    color: 'var(--text-primary)',
    fontSize: '13px',
    borderBottom: '1px solid var(--border-subtle)',
  },
  tr: {
    transition: 'background var(--transition-fast)',
  },
}
