import React from 'react'

// ─── Score Badge ────────────────────────────────────────────────
export function ScoreBadge({ score, size = 'md' }) {
  if (score === null || score === undefined) {
    return <span style={styles.scorePending}>—</span>
  }

  const color =
    score >= 70 ? 'var(--color-success)' :
    score >= 50 ? 'var(--color-warning)' :
    'var(--color-danger)'

  const bg =
    score >= 70 ? 'var(--color-success-bg)' :
    score >= 50 ? 'var(--color-warning-bg)' :
    'var(--color-danger-bg)'

  const sizePx = size === 'lg' ? '15px' : size === 'sm' ? '11px' : '12px'
  const padding = size === 'lg' ? '4px 10px' : '2px 8px'

  return (
    <span style={{
      ...styles.scoreBadge,
      color,
      background: bg,
      border: `1px solid ${color}33`,
      fontSize: sizePx,
      padding,
    }}>
      {score}
    </span>
  )
}

// ─── Status Badge ────────────────────────────────────────────────
const STATUS_MAP = {
  completed:   { label: 'Completed',   color: 'var(--color-success)', bg: 'var(--color-success-bg)' },
  processing:  { label: 'Processing',  color: 'var(--color-info)',    bg: 'var(--color-info-bg)' },
  pending:     { label: 'Pending',     color: 'var(--color-warning)', bg: 'var(--color-warning-bg)' },
  failed:      { label: 'Failed',      color: 'var(--color-danger)',  bg: 'var(--color-danger-bg)' },
  no_content:  { label: 'No Content',  color: 'var(--color-neutral)', bg: 'rgba(107,114,128,0.1)' },
}

export function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || { label: status, color: 'var(--color-neutral)', bg: 'rgba(107,114,128,0.1)' }
  return (
    <span style={{
      ...styles.statusBadge,
      color: s.color,
      background: s.bg,
      border: `1px solid ${s.color}30`,
    }}>
      {status === 'processing' && <span style={styles.pulse} />}
      {s.label}
    </span>
  )
}

// ─── Severity Badge ──────────────────────────────────────────────
const SEVERITY_MAP = {
  critical:   { label: 'Critical',   color: 'var(--severity-critical)', bg: 'var(--severity-critical-bg)' },
  warning:    { label: 'Warning',    color: 'var(--severity-warning)',  bg: 'var(--severity-warning-bg)' },
  suggestion: { label: 'Suggestion', color: 'var(--severity-suggestion)', bg: 'var(--severity-suggestion-bg)' },
}

export function SeverityBadge({ severity }) {
  const s = SEVERITY_MAP[severity] || SEVERITY_MAP.suggestion
  return (
    <span style={{
      ...styles.statusBadge,
      color: s.color,
      background: s.bg,
      border: `1px solid ${s.color}30`,
    }}>
      {s.label}
    </span>
  )
}

// ─── Issue Type Badge ────────────────────────────────────────────
const TYPE_MAP = {
  bug:         { label: 'Bug',         color: 'var(--type-bug)' },
  security:    { label: 'Security',    color: 'var(--type-security)' },
  performance: { label: 'Performance', color: 'var(--type-performance)' },
  style:       { label: 'Style',       color: 'var(--type-style)' },
  test:        { label: 'Test',        color: 'var(--type-test)' },
}

export function IssueTypeBadge({ type }) {
  const t = TYPE_MAP[type] || { label: type, color: 'var(--text-secondary)' }
  return (
    <span style={{
      ...styles.typeBadge,
      color: t.color,
      background: `${t.color}18`,
      borderColor: `${t.color}35`,
    }}>
      {t.label}
    </span>
  )
}

// ─── Loading Spinner ─────────────────────────────────────────────
export function Spinner({ size = 20, color = 'var(--accent-primary)' }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        style={{ animation: 'spin 0.7s linear infinite' }}
      >
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <circle cx="12" cy="12" r="9" stroke={color} strokeOpacity="0.25" strokeWidth="2.5" />
        <path
          d="M12 3a9 9 0 0 1 9 9"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

export function PageLoader() {
  return (
    <div style={styles.pageLoader}>
      <Spinner size={28} />
      <span style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '12px' }}>Loading…</span>
    </div>
  )
}

// ─── Empty State ─────────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <div style={styles.emptyState}>
      <div style={styles.emptyIcon}>{icon}</div>
      <p style={styles.emptyTitle}>{title}</p>
      {description && <p style={styles.emptyDesc}>{description}</p>}
      {action && <div style={{ marginTop: '16px' }}>{action}</div>}
    </div>
  )
}

// ─── Error State ─────────────────────────────────────────────────
export function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div style={styles.emptyState}>
      <div style={styles.emptyIcon}>⚠️</div>
      <p style={styles.emptyTitle}>Error</p>
      <p style={styles.emptyDesc}>{message}</p>
      {onRetry && (
        <button onClick={onRetry} style={styles.retryBtn}>
          Try again
        </button>
      )}
    </div>
  )
}

// ─── Pagination ──────────────────────────────────────────────────
export function Pagination({ page, limit, total, onPageChange }) {
  const totalPages = Math.ceil(total / limit)
  if (totalPages <= 1) return null

  return (
    <div style={styles.pagination}>
      <span style={styles.paginationInfo}>
        {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
      </span>
      <div style={styles.paginationBtns}>
        <button
          style={{ ...styles.pageBtn, ...(page <= 1 ? styles.pageBtnDisabled : {}) }}
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          ← Prev
        </button>
        <span style={styles.pageNum}>{page} / {totalPages}</span>
        <button
          style={{ ...styles.pageBtn, ...(page >= totalPages ? styles.pageBtnDisabled : {}) }}
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next →
        </button>
      </div>
    </div>
  )
}

// ─── Card ────────────────────────────────────────────────────────
export function Card({ children, style, onClick, hoverable = false }) {
  return (
    <div
      style={{
        ...styles.card,
        ...(hoverable ? styles.cardHoverable : {}),
        ...(onClick ? { cursor: 'pointer' } : {}),
        ...style,
      }}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

// ─── Stat Card ───────────────────────────────────────────────────
export function StatCard({ label, value, sub, accent }) {
  return (
    <div style={styles.statCard}>
      <p style={styles.statLabel}>{label}</p>
      <p style={{ ...styles.statValue, ...(accent ? { color: accent } : {}) }}>{value ?? '—'}</p>
      {sub && <p style={styles.statSub}>{sub}</p>}
    </div>
  )
}

// ─── Button ──────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', disabled, loading, onClick, type = 'button', style: s }) {
  const base = styles.btn
  const variantStyle = styles[`btn_${variant}`] || styles.btn_primary
  const sizeStyle = styles[`btn_${size}`] || styles.btn_md

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={{ ...base, ...variantStyle, ...sizeStyle, ...(disabled || loading ? styles.btnDisabled : {}), ...s }}
    >
      {loading && <Spinner size={13} color="currentColor" />}
      {children}
    </button>
  )
}

// ─── Input ───────────────────────────────────────────────────────
export function Input({ label, id, error, style: s, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label htmlFor={id} style={styles.inputLabel}>{label}</label>}
      <input
        id={id}
        style={{ ...styles.input, ...(error ? styles.inputError : {}), ...s }}
        {...props}
      />
      {error && <span style={styles.inputErrorMsg}>{error}</span>}
    </div>
  )
}

// ─── Select ──────────────────────────────────────────────────────
export function Select({ label, id, options = [], style: s, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label htmlFor={id} style={styles.inputLabel}>{label}</label>}
      <select id={id} style={{ ...styles.input, ...s }} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

// ─── Toggle ──────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label }) {
  return (
    <label style={styles.toggleWrapper}>
      <div style={styles.toggleTrack} onClick={() => onChange(!checked)}>
        <div style={{
          ...styles.toggleThumb,
          transform: checked ? 'translateX(16px)' : 'translateX(2px)',
          background: checked ? 'var(--accent-primary)' : 'var(--text-tertiary)',
        }} />
        <div style={{
          ...styles.toggleBg,
          background: checked ? 'var(--accent-primary-subtle)' : 'var(--bg-overlay)',
          borderColor: checked ? 'var(--accent-primary)' : 'var(--border-default)',
        }} />
      </div>
      {label && <span style={styles.toggleLabel}>{label}</span>}
    </label>
  )
}

// ─── Divider ─────────────────────────────────────────────────────
export function Divider({ style: s }) {
  return <div style={{ ...styles.divider, ...s }} />
}

// ─── Tooltip wrapper (title-based) ───────────────────────────────
export function Tip({ text, children }) {
  return <span title={text}>{children}</span>
}

// ─── Styles ──────────────────────────────────────────────────────
const styles = {
  scoreBadge: {
    fontFamily: 'var(--font-mono)',
    fontWeight: '500',
    borderRadius: 'var(--radius-sm)',
    display: 'inline-block',
    lineHeight: 1,
  },
  scorePending: {
    color: 'var(--text-tertiary)',
    fontFamily: 'var(--font-mono)',
  },
  statusBadge: {
    fontSize: '11px',
    fontWeight: '500',
    padding: '3px 8px',
    borderRadius: 'var(--radius-full)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    whiteSpace: 'nowrap',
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
  pulse: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'currentColor',
    display: 'inline-block',
    animation: 'pulseAnim 1.4s ease-in-out infinite',
  },
  pageLoader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 24px',
    gap: '8px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '64px 24px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '40px',
    marginBottom: '16px',
    opacity: 0.6,
  },
  emptyTitle: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '6px',
  },
  emptyDesc: {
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
  pagination: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 20px',
    borderTop: '1px solid var(--border-subtle)',
    marginTop: 'auto',
  },
  paginationInfo: {
    fontSize: '12px',
    color: 'var(--text-tertiary)',
  },
  paginationBtns: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  pageBtn: {
    padding: '5px 12px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-default)',
    background: 'var(--bg-elevated)',
    color: 'var(--text-primary)',
    fontSize: '12px',
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
    transition: 'all var(--transition-fast)',
  },
  pageBtnDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
  },
  pageNum: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    padding: '0 4px',
  },
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px',
  },
  cardHoverable: {
    transition: 'border-color var(--transition-fast), background var(--transition-fast)',
  },
  statCard: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    padding: '18px 20px',
  },
  statLabel: {
    fontSize: '11px',
    fontWeight: '500',
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '8px',
  },
  statValue: {
    fontSize: '26px',
    fontWeight: '700',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-primary)',
    lineHeight: 1.1,
  },
  statSub: {
    fontSize: '11px',
    color: 'var(--text-tertiary)',
    marginTop: '4px',
  },
  btn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontFamily: 'var(--font-ui)',
    fontWeight: '500',
    borderRadius: 'var(--radius-md)',
    border: 'none',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    whiteSpace: 'nowrap',
  },
  btn_primary: {
    background: 'var(--accent-primary)',
    color: 'var(--text-inverse)',
  },
  btn_secondary: {
    background: 'var(--bg-elevated)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-default)',
  },
  btn_danger: {
    background: 'var(--color-danger-bg)',
    color: 'var(--color-danger)',
    border: '1px solid var(--color-danger)30',
  },
  btn_ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
  },
  btn_md: { padding: '8px 16px', fontSize: '13px' },
  btn_sm: { padding: '5px 11px', fontSize: '12px' },
  btn_lg: { padding: '11px 22px', fontSize: '15px' },
  btnDisabled: { opacity: 0.5, cursor: 'not-allowed' },
  inputLabel: {
    fontSize: '12px',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    letterSpacing: '0.02em',
  },
  input: {
    background: 'var(--bg-overlay)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    padding: '9px 12px',
    color: 'var(--text-primary)',
    fontSize: '13px',
    fontFamily: 'var(--font-ui)',
    width: '100%',
    outline: 'none',
    transition: 'border-color var(--transition-fast)',
    appearance: 'none',
    WebkitAppearance: 'none',
  },
  inputError: {
    borderColor: 'var(--color-danger)',
  },
  inputErrorMsg: {
    fontSize: '11px',
    color: 'var(--color-danger)',
  },
  toggleWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  toggleTrack: {
    position: 'relative',
    width: '36px',
    height: '20px',
    cursor: 'pointer',
  },
  toggleBg: {
    position: 'absolute',
    inset: 0,
    borderRadius: '10px',
    border: '1px solid',
    transition: 'all var(--transition-base)',
  },
  toggleThumb: {
    position: 'absolute',
    top: '3px',
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    transition: 'all var(--transition-base)',
    zIndex: 1,
  },
  toggleLabel: {
    fontSize: '13px',
    color: 'var(--text-primary)',
  },
  divider: {
    height: '1px',
    background: 'var(--border-subtle)',
  },
}
