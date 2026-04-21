import React from 'react'
import { REPO_TABS } from '../../constants/badges'

export function RepoTabBar({ activeTab, onTabChange }) {
  return (
    <div style={s.bar}>
      {REPO_TABS.map((tab) => (
        <button
          key={tab}
          style={{ ...s.tab, ...(activeTab === tab ? s.active : {}) }}
          onClick={() => onTabChange(tab)}
        >
          {tab.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
        </button>
      ))}
    </div>
  )
}

const s = {
  bar: {
    display: 'flex',
    gap: '2px',
    padding: '0 32px',
    borderBottom: '1px solid var(--border-subtle)',
    background: 'var(--bg-base)',
  },
  tab: {
    padding: '12px 16px',
    fontSize: '13px',
    fontWeight: '400',
    color: 'var(--text-secondary)',
    background: 'none',
    border: 'none',
    borderBottom: '2px solid transparent',
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
    transition: 'color var(--transition-fast)',
    marginBottom: '-1px',
    textTransform: 'capitalize',
  },
  active: {
    color: 'var(--accent-primary)',
    borderBottomColor: 'var(--accent-primary)',
    fontWeight: '500',
  },
}
