import React from 'react'
import { Card } from '../../components/ui'

// ─── Score Sidebar ─────────────────────────────────────────────────
export function ReviewScoreSidebar({ review }) {
  const issues        = review.issues || []
  const criticalCount = issues.filter((i) => i.severity === 'critical').length
  const warningCount  = issues.filter((i) => i.severity === 'warning').length
  const suggestionCount = issues.filter((i) => i.severity === 'suggestion').length

  const pr = review.pullRequest

  return (
    <div style={s.sidebar}>
      <Card style={{ marginBottom: '12px' }}>
        <p style={s.label}>Score</p>
        <ScoreMeter score={review.score} />
      </Card>

      <Card style={{ marginBottom: '12px' }}>
        <p style={s.label}>Issue Summary</p>
        <IssueSummaryRow label="Critical"   count={criticalCount}   color="var(--severity-critical)" />
        <IssueSummaryRow label="Warning"    count={warningCount}    color="var(--severity-warning)" />
        <IssueSummaryRow label="Suggestion" count={suggestionCount} color="var(--severity-suggestion)" />
      </Card>

      {pr && (
        <Card>
          <p style={s.label}>Pull Request</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
            <Detail label="Author" value={pr.author_login || '—'} />
            <Detail label="Base"   value={pr.base_branch  || '—'} mono />
            <Detail label="Head"   value={pr.head_branch  || '—'} mono />
            <Detail label="Commit" value={pr.head_commit_sha ? pr.head_commit_sha.slice(0, 8) : '—'} mono />
          </div>
        </Card>
      )}
    </div>
  )
}

function ScoreMeter({ score }) {
  if (score === null || score === undefined) {
    return <p style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>Pending</p>
  }

  const color = score >= 70 ? 'var(--color-success)' : score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)'

  return (
    <div style={{ marginTop: '8px' }}>
      <div style={s.meterTrack}>
        <div style={{ ...s.meterFill, width: `${score}%`, background: color }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>0</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color, fontSize: '18px' }}>{score}</span>
        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>100</span>
      </div>
    </div>
  )
}

function IssueSummaryRow({ label, count, color }) {
  return (
    <div style={s.issueRow}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, flexShrink: 0, display: 'inline-block' }} />
        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{label}</span>
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: '600', color: count > 0 ? color : 'var(--text-tertiary)' }}>
        {count}
      </span>
    </div>
  )
}

function Detail({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      <span style={{ fontSize: '10px', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
      <span style={{ fontSize: '12px', color: 'var(--text-primary)', fontFamily: mono ? 'var(--font-mono)' : undefined, wordBreak: 'break-all' }}>{value}</span>
    </div>
  )
}

const s = {
  sidebar:    { position: 'sticky', top: '20px' },
  label:      { fontSize: '11px', fontWeight: '600', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '12px' },
  meterTrack: { height: '6px', background: 'var(--bg-overlay)', borderRadius: '3px', overflow: 'hidden' },
  meterFill:  { height: '100%', borderRadius: '3px', transition: 'width 0.5s ease' },
  issueRow:   { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' },
}
