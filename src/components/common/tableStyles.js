/**
 * Shared table style tokens.
 * Import and spread these into your component-level style objects.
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
