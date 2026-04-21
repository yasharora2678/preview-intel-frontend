import React from 'react'
import { Spinner } from './Feedback'

export function Button({
  children,
  variant  = 'primary',
  size     = 'md',
  disabled,
  loading,
  onClick,
  type     = 'button',
  style: extra,
}) {
  const variantStyle = VARIANTS[variant] || VARIANTS.primary
  const sizeStyle    = SIZES[size]       || SIZES.md

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        ...s.base,
        ...variantStyle,
        ...sizeStyle,
        ...(disabled || loading ? s.disabled : {}),
        ...extra,
      }}
    >
      {loading && <Spinner size={13} color="currentColor" />}
      {children}
    </button>
  )
}

const VARIANTS = {
  primary:   { background: 'var(--accent-primary)',    color: 'var(--text-inverse)' },
  secondary: { background: 'var(--bg-elevated)',       color: 'var(--text-primary)', border: '1px solid var(--border-default)' },
  danger:    { background: 'var(--color-danger-bg)',   color: 'var(--color-danger)', border: '1px solid var(--color-danger)30' },
  ghost:     { background: 'transparent',              color: 'var(--text-secondary)' },
}

const SIZES = {
  sm: { padding: '5px 11px',  fontSize: '12px' },
  md: { padding: '8px 16px',  fontSize: '13px' },
  lg: { padding: '11px 22px', fontSize: '15px' },
}

const s = {
  base: {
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
  disabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
}
