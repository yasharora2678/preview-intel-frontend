import React from 'react'

// ─── Text Input ───────────────────────────────────────────────────
export function Input({ label, id, error, style: extra, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label htmlFor={id} style={s.label}>{label}</label>}
      <input
        id={id}
        style={{ ...s.field, ...(error ? s.fieldError : {}), ...extra }}
        {...props}
      />
      {error && <span style={s.errorMsg}>{error}</span>}
    </div>
  )
}

// ─── Select ───────────────────────────────────────────────────────
export function Select({ label, id, options = [], style: extra, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label htmlFor={id} style={s.label}>{label}</label>}
      <select id={id} style={{ ...s.field, ...extra }} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

// ─── Toggle ───────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label }) {
  return (
    <label style={s.wrapper}>
      <div style={s.track} onClick={() => onChange(!checked)}>
        <div style={{
          ...s.thumb,
          transform: checked ? 'translateX(16px)' : 'translateX(2px)',
          background: checked ? 'var(--accent-primary)' : 'var(--text-tertiary)',
        }} />
        <div style={{
          ...s.bg,
          background:   checked ? 'var(--accent-primary-subtle)' : 'var(--bg-overlay)',
          borderColor:  checked ? 'var(--accent-primary)'        : 'var(--border-default)',
        }} />
      </div>
      {label && <span style={s.toggleLabel}>{label}</span>}
    </label>
  )
}

// ─── Divider ──────────────────────────────────────────────────────
export function Divider({ style: extra }) {
  return <div style={{ height: '1px', background: 'var(--border-subtle)', ...extra }} />
}

const s = {
  label: {
    fontSize: '12px',
    fontWeight: '500',
    color: 'var(--text-secondary)',
    letterSpacing: '0.02em',
  },
  field: {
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
  fieldError:  { borderColor: 'var(--color-danger)' },
  errorMsg:    { fontSize: '11px', color: 'var(--color-danger)' },
  wrapper:     { display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', userSelect: 'none' },
  track:       { position: 'relative', width: '36px', height: '20px', cursor: 'pointer' },
  bg: {
    position: 'absolute',
    inset: 0,
    borderRadius: '10px',
    border: '1px solid',
    transition: 'all var(--transition-base)',
  },
  thumb: {
    position: 'absolute',
    top: '3px',
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    transition: 'all var(--transition-base)',
    zIndex: 1,
  },
  toggleLabel: { fontSize: '13px', color: 'var(--text-primary)' },
}
