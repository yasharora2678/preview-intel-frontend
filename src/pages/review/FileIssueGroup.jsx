import React, { useState } from 'react'
import { IssueCard } from './IssueCard'

export function FileIssueGroup({ file, issues }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div style={s.group}>
      <button style={s.header} onClick={() => setCollapsed((c) => !c)}>
        <span style={s.chevron}>{collapsed ? '▶' : '▼'}</span>
        <span style={s.fileName}>{file}</span>
        <span style={s.count}>{issues.length}</span>
      </button>

      {!collapsed && (
        <div style={s.list}>
          {issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      )}
    </div>
  )
}

const s = {
  group: {
    marginBottom: '12px',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },
  header: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    background: 'var(--bg-surface)',
    border: 'none',
    borderBottom: '1px solid var(--border-subtle)',
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
    textAlign: 'left',
  },
  chevron:  { fontSize: '10px', color: 'var(--text-tertiary)' },
  fileName: { fontSize: '12px', color: 'var(--text-primary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  count:    { fontSize: '10px', fontWeight: '600', padding: '1px 6px', borderRadius: 'var(--radius-full)', background: 'var(--bg-overlay)', color: 'var(--text-secondary)' },
  list:     { background: 'var(--bg-base)' },
}
