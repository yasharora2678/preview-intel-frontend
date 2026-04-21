import React, { useEffect, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { ScoreBadge } from '../../components/ui'
import { IconBranch, IconRepo } from '../../components/icons'
import { repositoriesApi } from '../../api/repositories'

export function RepoCard({ repo, onClick }) {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    repositoriesApi.getSummary(repo.id)
      .then(setSummary)
      .catch(() => {})
  }, [repo.id])

  const avgScore = summary?.avgScore ? Number(summary.avgScore).toFixed(0) : null

  return (
    <div
      style={s.card}
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-strong)'
        e.currentTarget.style.background  = 'var(--bg-elevated)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-subtle)'
        e.currentTarget.style.background  = 'var(--bg-surface)'
      }}
    >
      {/* Header row */}
      <div style={s.header}>
        <div style={s.iconWrap}>
          <IconRepo size={16} />
        </div>
        <div style={s.badges}>
          <StatusDot enabled={repo.is_enabled} />
          {avgScore !== null && <ScoreBadge score={Number(avgScore)} size="sm" />}
        </div>
      </div>

      {/* Repo name */}
      <p style={s.name}>{repo.full_name}</p>

      {/* Branch */}
      <p style={s.branch}>
        <span style={s.branchIcon}><IconBranch size={11} /></span>
        {repo.default_branch || 'main'}
      </p>

      {/* Summary stats */}
      {summary && (
        <div style={s.stats}>
          <span style={s.stat}>
            <span style={s.statVal}>{summary.totalPrs || 0}</span> reviews
          </span>
          {summary.lastReviewDate && (
            <span style={s.stat}>
              Last: {format(parseISO(summary.lastReviewDate), 'MMM d')}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={s.footer}>
        <span style={{ ...s.pill, ...(repo.is_enabled ? s.pillOn : s.pillOff) }}>
          {repo.is_enabled ? 'Reviews on' : 'Reviews off'}
        </span>
        <span style={s.arrow}>→</span>
      </div>
    </div>
  )
}

function StatusDot({ enabled }) {
  return (
    <span style={{
      width: '7px', height: '7px',
      borderRadius: '50%',
      background: enabled ? 'var(--color-success)' : 'var(--text-tertiary)',
      display: 'inline-block',
      flexShrink: 0,
    }} />
  )
}

const s = {
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    padding: '18px',
    cursor: 'pointer',
    transition: 'border-color var(--transition-fast), background var(--transition-fast)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  header:    { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' },
  iconWrap:  { width: '32px', height: '32px', borderRadius: 'var(--radius-md)', background: 'var(--bg-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' },
  badges:    { display: 'flex', alignItems: 'center', gap: '8px' },
  name:      { fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', lineHeight: 1.3, wordBreak: 'break-all' },
  branch:    { fontSize: '11px', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '3px' },
  branchIcon:{ display: 'flex', alignItems: 'center' },
  stats:     { display: 'flex', gap: '12px', marginTop: '4px' },
  stat:      { fontSize: '11px', color: 'var(--text-tertiary)' },
  statVal:   { fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--text-secondary)' },
  footer:    { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' },
  pill:      { fontSize: '10px', fontWeight: '500', padding: '2px 8px', borderRadius: 'var(--radius-full)' },
  pillOn:    { background: 'var(--color-success-bg)', color: 'var(--color-success)' },
  pillOff:   { background: 'rgba(107,114,128,0.1)',   color: 'var(--text-tertiary)' },
  arrow:     { fontSize: '14px', color: 'var(--text-tertiary)' },
}
