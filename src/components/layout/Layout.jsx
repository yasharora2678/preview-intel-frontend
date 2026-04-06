import React from 'react'
import { Sidebar } from './Sidebar'

export function Layout({ children }) {
  return (
    <div style={styles.root}>
      <Sidebar />
      <main style={styles.main}>
        {children}
      </main>
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={styles.pageHeader}>
      <div>
        <h1 style={styles.pageTitle}>{title}</h1>
        {subtitle && <p style={styles.pageSubtitle}>{subtitle}</p>}
      </div>
      {actions && <div style={styles.pageActions}>{actions}</div>}
    </div>
  )
}

export function Section({ children, style }) {
  return <div style={{ ...styles.section, ...style }}>{children}</div>
}

const styles = {
  root: {
    display: 'flex',
    minHeight: '100vh',
  },
  main: {
    marginLeft: 'var(--sidebar-width)',
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
  },
  pageHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: '28px 32px 20px',
    borderBottom: '1px solid var(--border-subtle)',
    gap: '16px',
    flexWrap: 'wrap',
  },
  pageTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  pageSubtitle: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    marginTop: '2px',
  },
  pageActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexShrink: 0,
  },
  section: {
    padding: '24px 32px',
  },
}
