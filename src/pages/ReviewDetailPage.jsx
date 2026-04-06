import React, { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Layout, PageHeader, Section } from '../components/layout/Layout'
import {
  ScoreBadge, StatusBadge, SeverityBadge, IssueTypeBadge,
  Spinner, ErrorState, Button, Card, StatCard,
} from '../components/common/UI'
import { reviewsApi } from '../api/reviews'
import { format, parseISO } from 'date-fns'

export default function ReviewDetailPage() {
  const { reviewId } = useParams()
  const navigate = useNavigate()
  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [rereviewing, setRereviewing] = useState(false)
  const [rereviewMsg, setRereviewMsg] = useState(null)
  const [activeFilter, setActiveFilter] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await reviewsApi.getDetail(reviewId)
      setReview(data)
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to load review')
    } finally {
      setLoading(false)
    }
  }, [reviewId])

  useEffect(() => { load() }, [load])

  const handleRereview = async () => {
    setRereviewing(true)
    setRereviewMsg(null)
    try {
      const result = await reviewsApi.triggerRereview(reviewId)
      setRereviewMsg(`Re-review queued! Job ID: ${result.jobId}`)
    } catch (e) {
      setRereviewMsg(e.response?.data?.error?.message || 'Failed to trigger re-review')
    } finally {
      setRereviewing(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div style={loaderStyle}><Spinner size={28} /></div>
      </Layout>
    )
  }

  if (error) {
    return <Layout><ErrorState message={error} onRetry={load} /></Layout>
  }

  if (!review) return null

  const pr = review.pullRequest
  const repo = pr?.repository
  const issues = review.issues || []

  // Filter issues
  const filteredIssues = activeFilter === 'all'
    ? issues
    : issues.filter((i) => i.severity === activeFilter)

  const criticalCount = issues.filter((i) => i.severity === 'critical').length
  const warningCount = issues.filter((i) => i.severity === 'warning').length
  const suggestionCount = issues.filter((i) => i.severity === 'suggestion').length

  // Group issues by file
  const issuesByFile = filteredIssues.reduce((acc, issue) => {
    const key = issue.file_path || 'General'
    if (!acc[key]) acc[key] = []
    acc[key].push(issue)
    return acc
  }, {})

  return (
    <Layout>
      <PageHeader
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => repo ? navigate(`/repositories/${repo.id}?tab=reviews`) : navigate(-1)}
              style={styles.backBtn}
            >
              ←
            </button>
            <span style={{ fontSize: '15px' }}>
              Review{pr?.github_pr_number ? ` · PR #${pr.github_pr_number}` : ''}
            </span>
          </span>
        }
        subtitle={pr?.title || 'Pull Request Review'}
        actions={
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {rereviewMsg && (
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{rereviewMsg}</span>
            )}
            {pr?.github_pr_url && (
              <a href={pr.github_pr_url} target="_blank" rel="noreferrer">
                <Button variant="secondary" size="sm">View on GitHub ↗</Button>
              </a>
            )}
            <Button size="sm" variant="primary" loading={rereviewing} onClick={handleRereview}>
              Request Re-review
            </Button>
          </div>
        }
      />

      <Section>
        <div style={styles.layout}>
          {/* Left: Main content */}
          <div style={styles.main}>
            {/* Summary card */}
            <Card style={{ marginBottom: '16px' }}>
              <div style={styles.summaryHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <ScoreBadge score={review.score} size="lg" />
                  <StatusBadge status={review.status} />
                  {review.missing_tests && (
                    <span style={styles.warningTag}>⚠ Missing Tests</span>
                  )}
                  {review.breaking_change && (
                    <span style={styles.dangerTag}>🚨 Breaking Change</span>
                  )}
                </div>
                <div style={styles.metaRow}>
                  <MetaItem label="Provider" value={review.llm_provider || '—'} />
                  <MetaItem label="Model" value={review.llm_model || '—'} />
                  <MetaItem label="Reviewed" value={review.created_at ? format(parseISO(review.created_at), 'MMM d, yyyy HH:mm') : '—'} />
                  {review.processing_started_at && review.processing_completed_at && (
                    <MetaItem
                      label="Duration"
                      value={`${Math.round((new Date(review.processing_completed_at) - new Date(review.processing_started_at)) / 1000)}s`}
                    />
                  )}
                </div>
              </div>

              {review.summary && (
                <>
                  <div style={styles.divider} />
                  <div style={styles.summaryText}>
                    <p style={styles.summaryLabel}>AI Summary</p>
                    <p style={styles.summaryContent}>{review.summary}</p>
                  </div>
                </>
              )}
            </Card>

            {/* Issues section */}
            {issues.length > 0 && (
              <div>
                <div style={styles.issuesHeader}>
                  <p style={styles.issuesTitle}>Issues <span style={styles.issueCount}>{issues.length}</span></p>
                  <div style={styles.filterRow}>
                    {['all', 'critical', 'warning', 'suggestion'].map((f) => (
                      <button
                        key={f}
                        style={{
                          ...styles.filterBtn,
                          ...(activeFilter === f ? styles.filterBtnActive : {}),
                        }}
                        onClick={() => setActiveFilter(f)}
                      >
                        {f === 'all' ? `All (${issues.length})` :
                          f === 'critical' ? `Critical (${criticalCount})` :
                          f === 'warning' ? `Warning (${warningCount})` :
                          `Suggestions (${suggestionCount})`}
                      </button>
                    ))}
                  </div>
                </div>

                {Object.entries(issuesByFile).map(([file, fileIssues]) => (
                  <FileIssueGroup key={file} file={file} issues={fileIssues} />
                ))}
              </div>
            )}

            {issues.length === 0 && review.status === 'completed' && (
              <Card style={{ textAlign: 'center', padding: '48px 24px' }}>
                <p style={{ fontSize: '28px', marginBottom: '12px' }}>✅</p>
                <p style={{ fontWeight: '600', color: 'var(--text-primary)' }}>No issues found</p>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
                  This PR looks good! The AI review found nothing to flag.
                </p>
              </Card>
            )}
          </div>

          {/* Right: Sidebar */}
          <div style={styles.sidebar}>
            {/* Score breakdown */}
            <Card style={{ marginBottom: '12px' }}>
              <p style={styles.sideTitle}>Score</p>
              <div style={styles.scoreMeter}>
                <ScoreMeter score={review.score} />
              </div>
            </Card>

            {/* Issue summary */}
            <Card style={{ marginBottom: '12px' }}>
              <p style={styles.sideTitle}>Issue Summary</p>
              <div style={styles.issueSummary}>
                <IssueSummaryRow label="Critical" count={criticalCount} color="var(--severity-critical)" />
                <IssueSummaryRow label="Warning" count={warningCount} color="var(--severity-warning)" />
                <IssueSummaryRow label="Suggestion" count={suggestionCount} color="var(--severity-suggestion)" />
              </div>
            </Card>

            {/* PR details */}
            {pr && (
              <Card>
                <p style={styles.sideTitle}>Pull Request</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                  <Detail label="Author" value={pr.author_login || '—'} />
                  <Detail label="Base" value={pr.base_branch || '—'} mono />
                  <Detail label="Head" value={pr.head_branch || '—'} mono />
                  <Detail label="Commit" value={pr.head_commit_sha ? pr.head_commit_sha.slice(0, 8) : '—'} mono />
                </div>
              </Card>
            )}
          </div>
        </div>
      </Section>
    </Layout>
  )
}

function FileIssueGroup({ file, issues }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div style={styles.fileGroup}>
      <button style={styles.fileHeader} onClick={() => setCollapsed((c) => !c)}>
        <span style={styles.fileIcon}>{collapsed ? '▶' : '▼'}</span>
        <span style={styles.fileName}>{file}</span>
        <span style={styles.fileCount}>{issues.length}</span>
      </button>
      {!collapsed && (
        <div style={styles.issuesList}>
          {issues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      )}
    </div>
  )
}

function IssueCard({ issue }) {
  const borderColor =
    issue.severity === 'critical' ? 'var(--severity-critical)' :
    issue.severity === 'warning' ? 'var(--severity-warning)' :
    'var(--severity-suggestion)'

  return (
    <div style={{ ...styles.issueCard, borderLeftColor: borderColor }}>
      <div style={styles.issueCardHeader}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <SeverityBadge severity={issue.severity} />
          <IssueTypeBadge type={issue.type} />
          {issue.line_number && (
            <span style={styles.lineNum}>Line {issue.line_number}</span>
          )}
        </div>
      </div>
      <p style={styles.issueDesc}>{issue.description}</p>
      {issue.suggestion && (
        <div style={styles.suggestionBox}>
          <p style={styles.suggestionLabel}>Suggestion</p>
          <p style={styles.suggestionText}>{issue.suggestion}</p>
        </div>
      )}
    </div>
  )
}

function ScoreMeter({ score }) {
  if (score === null || score === undefined) {
    return <p style={{ color: 'var(--text-tertiary)', fontSize: '13px' }}>Pending</p>
  }

  const color =
    score >= 70 ? 'var(--color-success)' :
    score >= 50 ? 'var(--color-warning)' :
    'var(--color-danger)'

  return (
    <div>
      <div style={styles.meterBar}>
        <div style={{
          ...styles.meterFill,
          width: `${score}%`,
          background: color,
        }} />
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
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)' }}>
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

function MetaItem({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: '4px', alignItems: 'baseline' }}>
      <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{label}:</span>
      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{value}</span>
    </div>
  )
}

const loaderStyle = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px',
}

const styles = {
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 260px',
    gap: '20px',
    alignItems: 'flex-start',
  },
  main: { minWidth: 0 },
  sidebar: { position: 'sticky', top: '20px' },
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
  summaryHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  metaRow: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  divider: {
    height: '1px',
    background: 'var(--border-subtle)',
    margin: '16px 0',
  },
  summaryLabel: {
    fontSize: '11px',
    fontWeight: '500',
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '8px',
  },
  summaryContent: {
    fontSize: '13px',
    color: 'var(--text-primary)',
    lineHeight: 1.6,
  },
  issuesHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    marginBottom: '12px',
    flexWrap: 'wrap',
  },
  issuesTitle: {
    fontSize: '15px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  issueCount: {
    fontSize: '11px',
    fontWeight: '600',
    padding: '2px 7px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--bg-overlay)',
    color: 'var(--text-secondary)',
  },
  filterRow: {
    display: 'flex',
    gap: '4px',
    flexWrap: 'wrap',
  },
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
  filterBtnActive: {
    background: 'var(--accent-primary-subtle)',
    borderColor: 'var(--accent-primary)',
    color: 'var(--accent-primary)',
    fontWeight: '500',
  },
  fileGroup: {
    marginBottom: '12px',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },
  fileHeader: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    background: 'var(--bg-surface)',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
    textAlign: 'left',
    borderBottom: '1px solid var(--border-subtle)',
  },
  fileIcon: { fontSize: '10px', color: 'var(--text-tertiary)' },
  fileName: {
    fontSize: '12px',
    color: 'var(--text-primary)',
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  fileCount: {
    fontSize: '10px',
    fontWeight: '600',
    padding: '1px 6px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--bg-overlay)',
    color: 'var(--text-secondary)',
  },
  issuesList: {
    background: 'var(--bg-base)',
  },
  issueCard: {
    padding: '14px 16px',
    borderBottom: '1px solid var(--border-subtle)',
    borderLeft: '3px solid transparent',
  },
  issueCardHeader: {
    marginBottom: '8px',
  },
  lineNum: {
    fontSize: '10px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-tertiary)',
    background: 'var(--bg-overlay)',
    padding: '1px 6px',
    borderRadius: '3px',
  },
  issueDesc: {
    fontSize: '13px',
    color: 'var(--text-primary)',
    lineHeight: 1.5,
    marginBottom: '8px',
  },
  suggestionBox: {
    background: 'var(--accent-primary-subtle)',
    border: '1px solid var(--accent-primary-glow)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 12px',
  },
  suggestionLabel: {
    fontSize: '10px',
    fontWeight: '600',
    color: 'var(--accent-primary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '4px',
  },
  suggestionText: {
    fontSize: '12px',
    color: 'var(--text-primary)',
    lineHeight: 1.5,
  },
  warningTag: {
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--color-warning-bg)',
    color: 'var(--color-warning)',
    fontWeight: '500',
  },
  dangerTag: {
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--color-danger-bg)',
    color: 'var(--color-danger)',
    fontWeight: '500',
  },
  sideTitle: {
    fontSize: '11px',
    fontWeight: '600',
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.07em',
    marginBottom: '12px',
  },
  scoreMeter: { padding: '4px 0' },
  meterBar: {
    height: '6px',
    background: 'var(--bg-overlay)',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.5s ease',
  },
  issueSummary: { display: 'flex', flexDirection: 'column' },
  summaryText: {},
}
