import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { Layout, PageHeader, Section } from '../../components/layout/Layout'
import { ScoreBadge, StatusBadge, Button, Card, ErrorState } from '../../components/ui'
import { SectionLoader } from '../../components/ui'
import { useReviewDetail, useRereview } from '../../hooks/useAnalytics'
import { FileIssueGroup } from './FileIssueGroup'
import { ReviewScoreSidebar } from './ReviewScoreSidebar'


export default function ReviewDetailPage() {
  const { reviewId }                = useParams()
  const navigate                    = useNavigate()
  const { review, loading, error, reload } = useReviewDetail(reviewId)
  const { trigger, loading: rereviewing, message: rereviewMsg } = useRereview(reviewId)
  const [activeFilter, setFilter]   = useState('all')

  if (loading) return <Layout><SectionLoader size={28} /></Layout>
  if (error)   return <Layout><ErrorState message={error} onRetry={reload} /></Layout>
  if (!review) return null

  const pr     = review.pullRequest
  const repo   = pr?.repository
  const issues = review.issues || []

  const filteredIssues =
    activeFilter === 'all' ? issues : issues.filter((i) => i.severity === activeFilter)

  const issuesByFile = filteredIssues.reduce((acc, issue) => {
    const key = issue.file_path || 'General'
    acc[key] = acc[key] ? [...acc[key], issue] : [issue]
    return acc
  }, {})

  const counts = {
    critical:   issues.filter((i) => i.severity === 'critical').length,
    warning:    issues.filter((i) => i.severity === 'warning').length,
    suggestion: issues.filter((i) => i.severity === 'suggestion').length,
  }

  return (
    <Layout>
      <PageHeader
        title={
          <span style={s.titleRow}>
            <button
              onClick={() => repo ? navigate(`/repositories/${repo.id}?tab=reviews`) : navigate(-1)}
              style={s.backBtn}
            >
              ←
            </button>
            <span>Review{pr?.github_pr_number ? ` · PR #${pr.github_pr_number}` : ''}</span>
          </span>
        }
        subtitle={pr?.title || 'Pull Request Review'}
        actions={
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {rereviewMsg && <span style={s.rereviewMsg}>{rereviewMsg}</span>}
            {pr?.github_pr_url && (
              <a href={pr.github_pr_url} target="_blank" rel="noreferrer">
                <Button variant="secondary" size="sm">View on GitHub ↗</Button>
              </a>
            )}
            <Button size="sm" loading={rereviewing} onClick={trigger}>Request Re-review</Button>
          </div>
        }
      />

      <Section>
        <div style={s.layout}>
          {/* ── Main column ───────────────────────────── */}
          <div style={s.main}>
            {/* Review summary card */}
            <Card style={{ marginBottom: '16px' }}>
              <ReviewSummaryHeader review={review} />
              {review.summary && (
                <>
                  <div style={s.divider} />
                  <p style={s.summaryLabel}>AI Summary</p>
                  <p style={s.summaryText}>{review.summary}</p>
                </>
              )}
            </Card>

            {/* Issues */}
            {issues.length > 0 && (
              <>
                <IssueFilterBar
                  active={activeFilter}
                  counts={counts}
                  total={issues.length}
                  onChange={setFilter}
                />
                {Object.entries(issuesByFile).map(([file, fileIssues]) => (
                  <FileIssueGroup key={file} file={file} issues={fileIssues} />
                ))}
              </>
            )}

            {issues.length === 0 && review.status === 'completed' && (
              <Card style={{ textAlign: 'center', padding: '48px 24px' }}>
                <p style={{ fontSize: '28px', marginBottom: '12px' }}>✅</p>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)' }}>No issues found</p>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                  This PR looks good — the AI review found nothing to flag.
                </p>
              </Card>
            )}
          </div>

          {/* ── Sidebar ───────────────────────────────── */}
          <ReviewScoreSidebar review={review} />
        </div>
      </Section>
    </Layout>
  )
}

// ─── Summary header inside the card ─────────────────────────────
function ReviewSummaryHeader({ review }) {
  const durationMs =
    review.processing_started_at && review.processing_completed_at
      ? new Date(review.processing_completed_at) - new Date(review.processing_started_at)
      : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <ScoreBadge score={review.score} size="lg" />
        <StatusBadge status={review.status} />
        {review.missing_tests   && <Tag color="var(--color-warning)">⚠ Missing Tests</Tag>}
        {review.breaking_change && <Tag color="var(--color-danger)">🚨 Breaking Change</Tag>}
      </div>
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <Meta label="Provider" value={review.llm_provider || '—'} />
        <Meta label="Model"    value={review.llm_model    || '—'} />
        <Meta label="Reviewed" value={review.created_at ? format(parseISO(review.created_at), 'MMM d, yyyy HH:mm') : '—'} />
        {durationMs !== null && <Meta label="Duration" value={`${Math.round(durationMs / 1000)}s`} />}
      </div>
    </div>
  )
}

function Tag({ color, children }) {
  return (
    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: 'var(--radius-full)', background: `${color}18`, color, fontWeight: '500' }}>
      {children}
    </span>
  )
}

function Meta({ label, value }) {
  return (
    <span style={{ display: 'flex', gap: '4px', alignItems: 'baseline' }}>
      <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{label}:</span>
      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{value}</span>
    </span>
  )
}

// ─── Filter bar above the issues list ────────────────────────────
function IssueFilterBar({ active, counts, total, onChange }) {
  const opts = [
    { key: 'all',        label: `All (${total})` },
    { key: 'critical',   label: `Critical (${counts.critical})` },
    { key: 'warning',    label: `Warning (${counts.warning})` },
    { key: 'suggestion', label: `Suggestions (${counts.suggestion})` },
  ]

  return (
    <div style={s.filterBar}>
      <p style={s.issuesTitle}>
        Issues <span style={s.issueCount}>{total}</span>
      </p>
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
        {opts.map(({ key, label }) => (
          <button
            key={key}
            style={{ ...s.filterBtn, ...(active === key ? s.filterBtnActive : {}) }}
            onClick={() => onChange(key)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

const s = {
  layout: { display: 'grid', gridTemplateColumns: '1fr 260px', gap: '20px', alignItems: 'flex-start' },
  main:   { minWidth: 0 },
  titleRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  backBtn: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-default)',
    color: 'var(--text-secondary)',
    borderRadius: 'var(--radius-sm)',
    padding: '4px 10px',
    fontSize: '14px',
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
  },
  rereviewMsg: { fontSize: '12px', color: 'var(--text-secondary)' },
  divider:     { height: '1px', background: 'var(--border-subtle)', margin: '16px 0' },
  summaryLabel: { fontSize: '11px', fontWeight: '500', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' },
  summaryText:  { fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.6 },
  filterBar:   { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' },
  issuesTitle: { fontSize: '15px', fontWeight: '600', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' },
  issueCount:  { fontSize: '11px', fontWeight: '600', padding: '2px 7px', borderRadius: 'var(--radius-full)', background: 'var(--bg-overlay)', color: 'var(--text-secondary)' },
  filterBtn: {
    padding: '4px 10px',
    borderRadius: 'var(--radius-full)',
    border: '1px solid var(--border-subtle)',
    background: 'transparent',
    color: 'var(--text-tertiary)',
    fontSize: '11px',
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
    transition: 'all var(--transition-fast)',
  },
  filterBtnActive: { background: 'var(--accent-primary-subtle)', borderColor: 'var(--accent-primary)', color: 'var(--accent-primary)', fontWeight: '500' },
}
