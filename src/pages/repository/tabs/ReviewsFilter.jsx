import React from 'react'
import { Button } from '../../../components/ui'

/**
 * Filter bar used in ReviewsTab.
 * Kept separate so ReviewsTab stays focused on data + table rendering.
 */
export default function ReviewsFilter({ filters, onUpdate, onApply, onClear }) {
  return (
    <div style={s.wrap}>
      <input
        style={s.input}
        placeholder="Filter by author…"
        value={filters.author}
        onChange={(e) => onUpdate('author', e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onApply()}
      />
      <input
        style={{ ...s.input, width: '110px' }}
        type="number"
        placeholder="Min score"
        value={filters.minScore}
        onChange={(e) => onUpdate('minScore', e.target.value)}
      />
      <input
        style={{ ...s.input, width: '110px' }}
        type="number"
        placeholder="Max score"
        value={filters.maxScore}
        onChange={(e) => onUpdate('maxScore', e.target.value)}
      />
      <Button size="sm" variant="secondary" onClick={onApply}>Apply</Button>
      <Button size="sm" variant="ghost" onClick={onClear}>Clear</Button>
    </div>
  )
}

const s = {
  wrap: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: '16px',
    padding: '12px 16px',
    background: 'var(--bg-surface)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-subtle)',
  },
  input: {
    background: 'var(--bg-overlay)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    padding: '6px 11px',
    color: 'var(--text-primary)',
    fontSize: '13px',
    fontFamily: 'var(--font-ui)',
    outline: 'none',
    flex: '1',
    minWidth: '160px',
  },
}
