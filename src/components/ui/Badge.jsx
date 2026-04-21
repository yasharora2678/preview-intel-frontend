import React from 'react'
import { STATUS_MAP, SEVERITY_MAP, ISSUE_TYPE_MAP, PR_STATE_MAP } from '../../constants/badges'

// ─── Score Badge ─────────────────────────────────────────────────
export function ScoreBadge({ score, size = 'md' }) {
  if (score === null || score === undefined) {
    return <span style={s.pending}>—</span>
  }

  const color = score >= 70 ? 'var(--color-success)' : score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)'
  const bg    = score >= 70 ? 'var(--color-success-bg)' : score >= 50 ? 'var(--color-warning-bg)' : 'var(--color-danger-bg)'
  const px    = size === 'lg' ? '15px' : size === 'sm' ? '11px' : '12px'
  const pad   = size === 'lg' ? '4px 10px' : '2px 8px'

  return (
    <span style={{ ...s.score, color, background: bg, border: `1px solid ${color}33`, fontSize: px, padding: pad }}>
      {score}
    </span>
  )
}

// ─── Status Badge ─────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || { label: status, color: 'var(--color-neutral)', bg: 'rgba(107,114,128,0.1)' }
  return (
    <span style={{ ...s.pill, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}30` }}>
      {status === 'processing' && <span style={s.pulse} />}
      {cfg.label}
    </span>
  )
}

// ─── Severity Badge ───────────────────────────────────────────────
export function SeverityBadge({ severity }) {
  const cfg = SEVERITY_MAP[severity] || SEVERITY_MAP.suggestion
  return (
    <span style={{ ...s.pill, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}30` }}>
      {cfg.label}
    </span>
  )
}

// ─── Issue Type Badge ─────────────────────────────────────────────
export function IssueTypeBadge({ type }) {
  const cfg = ISSUE_TYPE_MAP[type] || { label: type, color: 'var(--text-secondary)' }
  return (
    <span style={{ ...s.typeBadge, color: cfg.color, background: `${cfg.color}18`, borderColor: `${cfg.color}35` }}>
      {cfg.label}
    </span>
  )
}

// ─── PR State Pill ────────────────────────────────────────────────
export function StatePill({ state }) {
  const cfg = PR_STATE_MAP[state] || { label: state, color: 'var(--text-tertiary)', bg: 'var(--bg-overlay)' }
  return (
    <span style={{ ...s.statePill, color: cfg.color, background: cfg.bg }}>
      {cfg.label}
    </span>
  )
}

// ─── Issue Count Pill ─────────────────────────────────────────────
export function IssuePill({ count, type }) {
  const colors = { critical: '#ef4444', warning: '#f59e0b' }
  const color = colors[type] || '#6b7280'
  return (
    <span style={{ ...s.issuePill, background: `${color}18`, color }}>
      {count}
    </span>
  )
}

// ─── Styles ───────────────────────────────────────────────────────
const s = {
  score: {
    fontFamily: 'var(--font-mono)',
    fontWeight: '500',
    borderRadius: 'var(--radius-sm)',
    display: 'inline-block',
    lineHeight: 1,
  },
  pending: {
    color: 'var(--text-tertiary)',
    fontFamily: 'var(--font-mono)',
  },
  pill: {
    fontSize: '11px',
    fontWeight: '500',
    padding: '3px 8px',
    borderRadius: 'var(--radius-full)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    whiteSpace: 'nowrap',
  },
  pulse: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'currentColor',
    display: 'inline-block',
  },
  typeBadge: {
    fontSize: '11px',
    fontWeight: '500',
    padding: '2px 7px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid',
    display: 'inline-block',
    lineHeight: '1.4',
  },
  statePill: {
    fontSize: '10px',
    fontWeight: '500',
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
  },
  issuePill: {
    fontSize: '15px',
    fontWeight: '600',
    padding: '1px 6px',
    borderRadius: 'var(--radius-full)',
  },
}
