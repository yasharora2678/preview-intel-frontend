import React, { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { Layout, PageHeader, Section } from '../components/layout/Layout'
import {
  StatCard, ScoreBadge, StatusBadge, Spinner, EmptyState, ErrorState,
  Button, Pagination, Card,
} from '../components/common/UI'
import { ScoreTrendChart, IssueDistributionChart, SeverityBreakdownChart, AuthorStatsTable } from '../components/charts/Charts'
import { repositoriesApi } from '../api/repositories'
import { format, parseISO } from 'date-fns'
import { useNavigate as useNav } from 'react-router-dom'
import SettingsTab from './SettingsTab'

const TABS = ['overview', 'pull-requests', 'reviews', 'analytics', 'settings']

export default function RepositoryDetailPage() {
  const { id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') || 'overview'
  const navigate = useNavigate()

  const [repo, setRepo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadRepo = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await repositoriesApi.getOne(id)
      setRepo(data)
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to load repository')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { loadRepo() }, [loadRepo])

  const setTab = (tab) => setSearchParams({ tab })

  if (loading) return <Layout><div style={loaderStyle}><Spinner size={28} /></div></Layout>
  if (error) return <Layout><ErrorState message={error} onRetry={loadRepo} /></Layout>
  if (!repo) return null

  const repoName = repo.full_name || repo.id

  return (
    <Layout>
      <PageHeader
        title={
          <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={styles.backBtn}
              title="Back to repositories"
            >
              ←
            </button>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '18px' }}>{repoName}</span>
          </span>
        }
        subtitle={`Default branch: ${repo.default_branch || 'main'}`}
        actions={
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{
              fontSize: '11px',
              padding: '3px 10px',
              borderRadius: 'var(--radius-full)',
              background: repo.is_enabled ? 'var(--color-success-bg)' : 'rgba(107,114,128,0.1)',
              color: repo.is_enabled ? 'var(--color-success)' : 'var(--text-tertiary)',
              fontWeight: '500',
            }}>
              {repo.is_enabled ? '● Reviews active' : '○ Reviews off'}
            </span>
          </div>
        }
      />

      {/* Tabs */}
      <div style={styles.tabBar}>
        {TABS.map((tab) => (
          <button
            key={tab}
            style={{
              ...styles.tab,
              ...(activeTab === tab ? styles.tabActive : {}),
            }}
            onClick={() => setTab(tab)}
          >
            {tab.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && <OverviewTab repoId={id} />}
      {activeTab === 'pull-requests' && <PullRequestsTab repoId={id} />}
      {activeTab === 'reviews' && <ReviewsTab repoId={id} />}
      {activeTab === 'analytics' && <AnalyticsTab repoId={id} />}
      {activeTab === 'settings' && <SettingsTab repo={repo} onSave={loadRepo} />}
    </Layout>
  )
}

// ─── Overview Tab ────────────────────────────────────────────────
function OverviewTab({ repoId }) {
  const [summary, setSummary] = useState(null)
  const [trend, setTrend] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      repositoriesApi.getSummary(repoId).catch(() => null),
      repositoriesApi.getScoreTrend(repoId, '30d').catch(() => []),
    ]).then(([s, t]) => {
      setSummary(s)
      setTrend(t || [])
      setLoading(false)
    })
  }, [repoId])

  if (loading) return <div style={loaderStyle}><Spinner size={20} /></div>

  const avgScore = summary?.avgScore ? Number(summary.avgScore) : null

  return (
    <Section>
      <div style={styles.statsGrid}>
        <StatCard label="Avg Score" value={avgScore !== null ? avgScore.toFixed(0) : '—'}
          accent={avgScore >= 70 ? 'var(--color-success)' : avgScore >= 50 ? 'var(--color-warning)' : 'var(--color-danger)'}
          sub="out of 100"
        />
        <StatCard label="PRs Reviewed" value={summary?.totalPrs ?? '—'} />
        <StatCard label="Last Review" value={summary?.lastReviewDate ? format(parseISO(summary.lastReviewDate), 'MMM d') : '—'} />
      </div>

      <Card style={{ marginTop: '0' }}>
        <p style={styles.chartTitle}>Score Trend — Last 30 Days</p>
        <ScoreTrendChart data={trend} />
      </Card>
    </Section>
  )
}

// ─── Pull Requests Tab ────────────────────────────────────────────
function PullRequestsTab({ repoId }) {
  const [prs, setPrs] = useState([])
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const load = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const res = await repositoriesApi.getPullRequests(repoId, { page, limit: 20 })
      setPrs(res.data || [])
      setMeta(res.meta || { total: 0, page: 1, limit: 20 })
    } catch (e) {
      setError('Failed to load pull requests')
    } finally {
      setLoading(false)
    }
  }, [repoId])

  useEffect(() => { load() }, [load])

  if (loading) return <div style={loaderStyle}><Spinner size={20} /></div>
  if (error) return <ErrorState message={error} onRetry={() => load()} />
  if (!prs.length) return <EmptyState icon="🔀" title="No pull requests" description="PRs will appear here once they've been reviewed." />

  return (
    <Section style={{ paddingTop: '16px' }}>
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>PR</th>
              <th style={styles.th}>Author</th>
              <th style={styles.th}>Branch</th>
              <th style={styles.th}>State</th>
              <th style={styles.th}>Latest Score</th>
              <th style={styles.th}>Date</th>
              <th style={styles.th}></th>
            </tr>
          </thead>
          <tbody>
            {prs.map((pr) => {
              const latestReview = pr.reviews?.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
              return (
                <tr key={pr.id} style={styles.tr}>
                  <td style={styles.td}>
                    <span style={styles.prNumber}>#{pr.github_pr_number}</span>
                    <span style={styles.prTitle} title={pr.title}>{pr.title}</span>
                  </td>
                  <td style={styles.td}>
                    <AuthorCell login={pr.author_login} />
                  </td>
                  <td style={styles.td}>
                    <span style={styles.branch}>{pr.head_branch}</span>
                  </td>
                  <td style={styles.td}>
                    <StatePill state={pr.state} />
                  </td>
                  <td style={styles.td}>
                    {latestReview ? <ScoreBadge score={latestReview.score} size="sm" /> : '—'}
                  </td>
                  <td style={styles.td}>
                    <span style={styles.date}>{pr.created_at ? format(parseISO(pr.created_at), 'MMM d, yyyy') : '—'}</span>
                  </td>
                  <td style={styles.td}>
                    {pr.github_pr_url && (
                      <a href={pr.github_pr_url} target="_blank" rel="noreferrer" style={styles.ghLink}>
                        GitHub ↗
                      </a>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={(p) => load(p)} />
    </Section>
  )
}

// ─── Reviews Tab ──────────────────────────────────────────────────
function ReviewsTab({ repoId }) {
  const [reviews, setReviews] = useState([])
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({ author: '', minScore: '', maxScore: '' })
  const navigate = useNavigate()

  const load = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const res = await repositoriesApi.getReviews(repoId, {
        page,
        limit: 20,
        author: filters.author || undefined,
        minScore: filters.minScore || undefined,
        maxScore: filters.maxScore || undefined,
      })
      setReviews(res.data || [])
      setMeta(res.meta || { total: 0, page: 1, limit: 20 })
    } catch {
      setError('Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }, [repoId, filters])

  useEffect(() => { load() }, [load])

  return (
    <Section style={{ paddingTop: '16px' }}>
      {/* Filters */}
      <div style={styles.filters}>
        <input
          style={styles.filterInput}
          placeholder="Filter by author…"
          value={filters.author}
          onChange={(e) => setFilters((f) => ({ ...f, author: e.target.value }))}
        />
        <input
          style={{ ...styles.filterInput, width: '100px' }}
          type="number"
          placeholder="Min score"
          value={filters.minScore}
          onChange={(e) => setFilters((f) => ({ ...f, minScore: e.target.value }))}
        />
        <input
          style={{ ...styles.filterInput, width: '100px' }}
          type="number"
          placeholder="Max score"
          value={filters.maxScore}
          onChange={(e) => setFilters((f) => ({ ...f, maxScore: e.target.value }))}
        />
        <Button size="sm" variant="secondary" onClick={() => load(1)}>Apply</Button>
        <Button size="sm" variant="ghost" onClick={() => { setFilters({ author: '', minScore: '', maxScore: '' }) }}>Clear</Button>
      </div>

      {loading ? (
        <div style={loaderStyle}><Spinner size={20} /></div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => load()} />
      ) : !reviews.length ? (
        <EmptyState icon="📋" title="No reviews found" description="No reviews match your current filters." />
      ) : (
        <>
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>PR</th>
                  <th style={styles.th}>Author</th>
                  <th style={styles.th}>Score</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Issues</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}></th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => {
                  return (
                    <tr
                      key={review.id}
                      style={{ ...styles.tr, cursor: 'pointer' }}
                      onClick={() => navigate(`/reviews/${review.id}`)}
                    >
                      <td style={styles.td}>
                        <span style={styles.prNumber}>
                          #{review.pullRequest?.github_pr_number || '—'}
                        </span>
                        <span style={styles.prTitle} title={review.pullRequest?.title}>
                          {review.pullRequest?.title || '—'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <AuthorCell login={review.pullRequest?.author_login} />
                      </td>
                      <td style={styles.td}><ScoreBadge score={review.score} size="sm" /></td>
                      <td style={styles.td}><StatusBadge status={review.status} /></td>
                      <td style={styles.td}>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {review.issueCount > 0 && <IssuePill count={review.issueCount} type="warning" />}
                        </div>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.date}>{review.created_at ? format(parseISO(review.created_at), 'MMM d') : '—'}</span>
                      </td>
                      <td style={styles.td}>
                        <span style={styles.viewLink}>View →</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={meta.page} limit={meta.limit} total={meta.total} onPageChange={(p) => load(p)} />
        </>
      )}
    </Section>
  )
}

// ─── Analytics Tab ────────────────────────────────────────────────
function AnalyticsTab({ repoId }) {
  const [period, setPeriod] = useState('30d')
  const [trend, setTrend] = useState([])
  const [distribution, setDistribution] = useState([])
  const [authorStats, setAuthorStats] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const [t, d, a] = await Promise.all([
      repositoriesApi.getScoreTrend(repoId, period).catch(() => []),
      repositoriesApi.getIssueDistribution(repoId).catch(() => []),
      repositoriesApi.getAuthorStats(repoId).catch(() => []),
    ])
    setTrend(t || [])
    setDistribution(d || [])
    setAuthorStats(a || [])
    setLoading(false)
  }, [repoId, period])

  useEffect(() => { load() }, [load])

  return (
    <Section>
      {/* Period selector */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '20px' }}>
        {['7d', '30d', '90d', 'all'].map((p) => (
          <button
            key={p}
            style={{
              ...styles.periodBtn,
              ...(period === p ? styles.periodBtnActive : {}),
            }}
            onClick={() => setPeriod(p)}
          >
            {p === 'all' ? 'All time' : p}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={loaderStyle}><Spinner size={20} /></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Score trend */}
          <Card>
            <p style={styles.chartTitle}>Score Trend</p>
            <ScoreTrendChart data={trend} />
          </Card>

          <div style={styles.chartRow}>
            {/* Issue distribution */}
            <Card style={{ flex: 1 }}>
              <p style={styles.chartTitle}>Issues by Type</p>
              <IssueDistributionChart data={distribution} />
            </Card>

            {/* Severity breakdown */}
            <Card style={{ flex: 1 }}>
              <p style={styles.chartTitle}>Issues by Severity</p>
              <SeverityBreakdownChart data={distribution} />
            </Card>
          </div>

          {/* Author stats */}
          <Card>
            <p style={styles.chartTitle}>Author Leaderboard</p>
            <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '14px' }}>
              Ranked by critical issues introduced
            </p>
            <AuthorStatsTable data={authorStats} />
          </Card>
        </div>
      )}
    </Section>
  )
}

// ─── Helper Components ────────────────────────────────────────────
function AuthorCell({ login }) {
  if (!login) return <span style={{ color: 'var(--text-tertiary)' }}>—</span>
  return (
    <a
      href={`https://github.com/${login}`}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => e.stopPropagation()}
      style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}
    >
      <img
        src={`https://github.com/${login}.png?size=20`}
        alt={login}
        style={{ width: '18px', height: '18px', borderRadius: '50%' }}
        onError={(e) => { e.target.style.display = 'none' }}
      />
      {login}
    </a>
  )
}

function StatePill({ state }) {
  const map = {
    open: { color: 'var(--color-success)', bg: 'var(--color-success-bg)', label: 'Open' },
    closed: { color: 'var(--color-danger)', bg: 'var(--color-danger-bg)', label: 'Closed' },
    merged: { color: '#a855f7', bg: 'rgba(168,85,247,0.1)', label: 'Merged' },
  }
  const s = map[state] || { color: 'var(--text-tertiary)', bg: 'var(--bg-overlay)', label: state }
  return (
    <span style={{
      fontSize: '10px',
      fontWeight: '500',
      padding: '2px 8px',
      borderRadius: 'var(--radius-full)',
      color: s.color,
      background: s.bg,
    }}>{s.label}</span>
  )
}

function IssuePill({ count, type }) {
  const colors = { critical: '#ef4444', warning: '#f59e0b' }
  const color = colors[type] || '#6b7280'
  return (
    <span style={{
      fontSize: '10px',
      fontWeight: '600',
      padding: '1px 6px',
      borderRadius: 'var(--radius-full)',
      background: `${color}18`,
      color,
    }}>
      {count}
    </span>
  )
}

const loaderStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '80px',
}

const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '12px',
    marginBottom: '20px',
  },
  chartTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '16px',
  },
  chartRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '16px',
  },
  tabBar: {
    display: 'flex',
    gap: '2px',
    padding: '0 32px',
    borderBottom: '1px solid var(--border-subtle)',
    background: 'var(--bg-base)',
  },
  tab: {
    padding: '12px 16px',
    fontSize: '13px',
    fontWeight: '400',
    color: 'var(--text-secondary)',
    background: 'none',
    border: 'none',
    borderBottom: '2px solid transparent',
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
    transition: 'color var(--transition-fast)',
    marginBottom: '-1px',
    textTransform: 'capitalize',
  },
  tabActive: {
    color: 'var(--accent-primary)',
    borderBottomColor: 'var(--accent-primary)',
    fontWeight: '500',
  },
  tableWrap: {
    overflowX: 'auto',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--bg-surface)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    padding: '10px 16px',
    textAlign: 'left',
    fontSize: '11px',
    fontWeight: '500',
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid var(--border-subtle)',
    background: 'var(--bg-elevated)',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-subtle)',
    color: 'var(--text-primary)',
    verticalAlign: 'middle',
  },
  tr: {
    transition: 'background var(--transition-fast)',
  },
  prNumber: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-tertiary)',
    marginRight: '8px',
    whiteSpace: 'nowrap',
  },
  prTitle: {
    fontSize: '12px',
    color: 'var(--text-primary)',
    maxWidth: '240px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    display: 'inline-block',
    verticalAlign: 'middle',
  },
  branch: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-secondary)',
    background: 'var(--bg-overlay)',
    padding: '2px 6px',
    borderRadius: 'var(--radius-sm)',
    maxWidth: '140px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    display: 'inline-block',
  },
  date: { fontSize: '12px', color: 'var(--text-tertiary)', whiteSpace: 'nowrap' },
  ghLink: {
    fontSize: '11px',
    color: 'var(--accent-primary)',
    whiteSpace: 'nowrap',
  },
  viewLink: {
    fontSize: '12px',
    color: 'var(--accent-primary)',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  },
  filters: {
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
  filterInput: {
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
  periodBtn: {
    padding: '5px 12px',
    borderRadius: 'var(--radius-full)',
    border: '1px solid var(--border-default)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: '12px',
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
    fontWeight: '400',
    transition: 'all var(--transition-fast)',
  },
  periodBtnActive: {
    background: 'var(--accent-primary-subtle)',
    borderColor: 'var(--accent-primary)',
    color: 'var(--accent-primary)',
    fontWeight: '500',
  },
  backBtn: {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-default)',
    color: 'var(--text-secondary)',
    borderRadius: 'var(--radius-sm)',
    padding: '4px 10px',
    fontSize: '14px',
    cursor: 'pointer',
    fontFamily: 'var(--font-ui)',
    lineHeight: 1,
  },
}
