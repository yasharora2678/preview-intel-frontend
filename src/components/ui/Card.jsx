import React from 'react'

// ─── Card ─────────────────────────────────────────────────────────
export function Card({ children, style, onClick, hoverable = false }) {
  return (
    <div
      style={{
        ...s.card,
        ...(hoverable ? s.hoverable : {}),
        ...(onClick ? { cursor: 'pointer' } : {}),
        ...style,
      }}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

// ─── Stat Card ────────────────────────────────────────────────────
export function StatCard({ label, value, sub, accent }) {
  return (
    <div style={s.statCard}>
      <p style={s.label}>{label}</p>
      <p style={{ ...s.value, ...(accent ? { color: accent } : {}) }}>{value ?? '—'}</p>
      {sub && <p style={s.sub}>{sub}</p>}
    </div>
  )
}

// ─── Chart Card (titled wrapper used in analytics) ────────────────
export function ChartCard({ title, subtitle, children, style }) {
  return (
    <Card style={style}>
      <p style={s.chartTitle}>{title}</p>
      {subtitle && <p style={s.chartSubtitle}>{subtitle}</p>}
      {children}
    </Card>
  )
}

const s = {
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px',
  },
  hoverable: {
    transition: 'border-color var(--transition-fast), background var(--transition-fast)',
  },
  statCard: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    padding: '18px 20px',
  },
  label: {
    fontSize: '11px',
    fontWeight: '500',
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '8px',
  },
  value: {
    fontSize: '26px',
    fontWeight: '700',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-primary)',
    lineHeight: 1.1,
  },
  sub: {
    fontSize: '11px',
    color: 'var(--text-tertiary)',
    marginTop: '4px',
  },
  chartTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '4px',
  },
  chartSubtitle: {
    fontSize: '12px',
    color: 'var(--text-tertiary)',
    marginBottom: '14px',
  },
}
