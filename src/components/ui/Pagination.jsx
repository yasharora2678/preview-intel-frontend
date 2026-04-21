import React from 'react'

export function Pagination({ page, limit, total, onPageChange }) {
  const totalPages = Math.ceil(total / limit)
  if (totalPages <= 1) return null

  return (
    <div style={s.wrap}>
      <span style={s.info}>
        {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
      </span>
      <div style={s.btns}>
        <button
          style={{ ...s.btn, ...(page <= 1 ? s.btnDisabled : {}) }}
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          ← Prev
        </button>
        <span style={s.pageNum}>{page} / {totalPages}</span>
        <button
          style={{ ...s.btn, ...(page >= totalPages ? s.btnDisabled : {}) }}
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
        >
          Next →
        </button>
      </div>
    </div>
  )
}

const s = {
  wrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 20px',
    borderTop: '1px solid var(--border-subtle)',
  },
  info:        { fontSize: '12px', color: 'var(--text-tertiary)' },
  btns:        { display: 'flex', alignItems: 'center', gap: '8px' },
  btn: {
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
  btnDisabled: { opacity: 0.4, cursor: 'not-allowed' },
  pageNum:     { fontSize: '12px', color: 'var(--text-secondary)', padding: '0 4px' },
}
