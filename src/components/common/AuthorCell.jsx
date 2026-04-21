import React from 'react'

/**
 * Renders a GitHub author with their avatar.
 * Used in PullRequestsTab, ReviewsTab, and any other table that shows PR authors.
 */
export function AuthorCell({ login }) {
  if (!login) return <span style={{ color: 'var(--text-tertiary)' }}>—</span>

  return (
    <a
      href={`https://github.com/${login}`}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => e.stopPropagation()}
      style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}
    >
      <img
        src={`https://github.com/${login}.png?size=20`}
        alt={login}
        style={{ width: '18px', height: '18px', borderRadius: '50%', flexShrink: 0 }}
        onError={(e) => { e.target.style.display = 'none' }}
      />
      {login}
    </a>
  )
}

/**
 * Shared table style tokens used across any data table in the app.
 * Import as: import { tableStyles } from '../common/tableStyles'
 */
export const tableStyles = {
  wrap: {
    overflowX: 'auto',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--bg-surface)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    padding: '10px 16px',
    textAlign: 'left',
    fontSize: '11px',
    fontWeight: '500',
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid var(--border-subtle)',
    background: 'var(--bg-elevated)',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-subtle)',
    color: 'var(--text-primary)',
    verticalAlign: 'middle',
  },
  tr: {
    transition: 'background var(--transition-fast)',
  },
  prNumber: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-tertiary)',
    marginRight: '8px',
    whiteSpace: 'nowrap',
  },
  prTitle: {
    fontSize: '12px',
    color: 'var(--text-primary)',
    maxWidth: '240px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    display: 'inline-block',
    verticalAlign: 'middle',
  },
  branch: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-secondary)',
    background: 'var(--bg-overlay)',
    padding: '2px 6px',
    borderRadius: 'var(--radius-sm)',
    maxWidth: '140px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    display: 'inline-block',
  },
  date:     { fontSize: '12px', color: 'var(--text-tertiary)', whiteSpace: 'nowrap' },
  ghLink:   { fontSize: '11px', color: 'var(--accent-primary)', whiteSpace: 'nowrap' },
  viewLink: { fontSize: '12px', color: 'var(--accent-primary)', whiteSpace: 'nowrap', cursor: 'pointer' },
}
