import React from 'react'

// ─── Spinner ──────────────────────────────────────────────────────
export function Spinner({ size = 20, color = 'var(--accent-primary)' }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <circle cx="12" cy="12" r="9" stroke={color} strokeOpacity="0.25" strokeWidth="2.5" />
        <path d="M12 3a9 9 0 0 1 9 9" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </span>
  )
}

// ─── Full-page loader ─────────────────────────────────────────────
export function PageLoader() {
  return (
    <div style={s.pageLoader}>
      <Spinner size={28} />
      <span style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '12px' }}>Loading…</span>
    </div>
  )
}

// ─── Centred loader (inside a tab/section) ────────────────────────
export function SectionLoader({ size = 20 }) {
  return (
    <div style={s.sectionLoader}>
      <Spinner size={size} />
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <div style={s.wrap}>
      <div style={s.icon}>{icon}</div>
      <p style={s.title}>{title}</p>
      {description && <p style={s.desc}>{description}</p>}
      {action && <div style={{ marginTop: '16px' }}>{action}</div>}
    </div>
  )
}

// ─── Error State ──────────────────────────────────────────────────
export function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div style={s.wrap}>
      <div style={s.icon}>⚠️</div>
      <p style={s.title}>Error</p>
      <p style={s.desc}>{message}</p>
      {onRetry && (
        <button onClick={onRetry} style={s.retryBtn}>
          Try again
        </button>
      )}
    </div>
  )
}

const s = {
  pageLoader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 24px',
    gap: '8px',
  },
  sectionLoader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px',
  },
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '64px 24px',
    textAlign: 'center',
  },
  icon: {
    fontSize: '40px',
    marginBottom: '16px',
    opacity: 0.6,
  },
  title: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '6px',
  },
  desc: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    maxWidth: '360px',
  },
  retryBtn: {
    marginTop: '16px',
    padding: '8px 16px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--bg-elevated)',
    color: 'var(--text-primary)',
    fontSize: '13px',
    border: '1px solid var(--border-default)',
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
  },
}
