import React from 'react'
import { SeverityBadge, IssueTypeBadge } from '../../components/ui'

export function IssueCard({ issue }) {
  const borderColor =
    issue.severity === 'critical'   ? 'var(--severity-critical)'   :
    issue.severity === 'warning'    ? 'var(--severity-warning)'    :
    'var(--severity-suggestion)'

  return (
    <div style={{ ...s.card, borderLeftColor: borderColor }}>
      <div style={s.header}>
        <SeverityBadge severity={issue.severity} />
        <IssueTypeBadge type={issue.type} />
        {issue.line_number && (
          <span style={s.lineNum}>Line {issue.line_number}</span>
        )}
      </div>

      <p style={s.desc}>{issue.description}</p>

      {issue.suggestion && (
        <div style={s.suggestion}>
          <p style={s.suggestionLabel}>Suggestion</p>
          <p style={s.suggestionText}>{issue.suggestion}</p>
        </div>
      )}
    </div>
  )
}

const s = {
  card: {
    padding: '14px 16px',
    borderBottom: '1px solid var(--border-subtle)',
    borderLeft: '3px solid transparent',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexWrap: 'wrap',
    marginBottom: '8px',
  },
  lineNum: {
    fontSize: '10px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-tertiary)',
    background: 'var(--bg-overlay)',
    padding: '1px 6px',
    borderRadius: '3px',
  },
  desc: {
    fontSize: '13px',
    color: 'var(--text-primary)',
    lineHeight: 1.5,
    marginBottom: '8px',
  },
  suggestion: {
    background: 'var(--accent-primary-subtle)',
    border: '1px solid var(--accent-primary-glow)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 12px',
  },
  suggestionLabel: {
    fontSize: '10px',
    fontWeight: '600',
    color: 'var(--accent-primary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '4px',
  },
  suggestionText: {
    fontSize: '12px',
    color: 'var(--text-primary)',
    lineHeight: 1.5,
  },
}
