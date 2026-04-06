import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader, Section } from '../components/layout/Layout'
import { Card, StatCard, ScoreBadge, Spinner, EmptyState, ErrorState, Button } from '../components/common/UI'
import { repositoriesApi } from '../api/repositories'
import { format, parseISO } from 'date-fns'

export default function DashboardPage() {
  const [repos, setRepos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await repositoriesApi.getAll()
      setRepos(res.data || [])
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to load repositories')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Summary stats
  const totalRepos = repos.length
  const enabledRepos = repos.filter((r) => r.is_enabled).length

  return (
    <Layout>
      <PageHeader
        title="Repositories"
        subtitle="All repositories where Preview Intel is installed"
        actions={
          <Button variant="secondary" size="sm" onClick={load}>
            Refresh
          </Button>
        }
      />

      <Section>
        {/* Summary stats */}
        <div style={styles.statsGrid}>
          <StatCard label="Total Repos" value={totalRepos} />
          <StatCard label="Active Reviews" value={enabledRepos} accent="var(--accent-primary)" />
          <StatCard label="Disabled" value={totalRepos - enabledRepos} accent="var(--text-tertiary)" />
        </div>

        {/* Content */}
        {loading ? (
          <div style={styles.loadingCenter}>
            <Spinner size={24} />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : repos.length === 0 ? (
          <EmptyState
            icon="📦"
            title="No repositories found"
            description="Install the Preview Intel GitHub App on a repository to get started."
          />
        ) : (
          <div style={styles.repoGrid}>
            {repos.map((repo) => (
              <RepoCard
                key={repo.id}
                repo={repo}
                onClick={() => navigate(`/repositories/${repo.id}`)}
              />
            ))}
          </div>
        )}
      </Section>
    </Layout>
  )
}

function RepoCard({ repo, onClick }) {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    repositoriesApi.getSummary(repo.id)
      .then(setSummary)
      .catch(() => {}) // summary is best-effort
  }, [repo.id])

  const avgScore = summary?.avgScore ? Number(summary.avgScore).toFixed(0) : null

  return (
    <div
      style={styles.repoCard}
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-strong)'
        e.currentTarget.style.background = 'var(--bg-elevated)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-subtle)'
        e.currentTarget.style.background = 'var(--bg-surface)'
      }}
    >
      {/* Header */}
      <div style={styles.repoHeader}>
        <div style={styles.repoIconWrap}>
          <RepoIcon />
        </div>
        <div style={styles.repoMeta}>
          <StatusDot enabled={repo.is_enabled} />
          {avgScore !== null && <ScoreBadge score={Number(avgScore)} size="sm" />}
        </div>
      </div>

      {/* Name */}
      <p style={styles.repoName}>{repo.full_name}</p>
      <p style={styles.repoBranch}>
        <BranchIcon /> {repo.default_branch || 'main'}
      </p>

      {/* Stats */}
      {summary && (
        <div style={styles.repoStats}>
          <span style={styles.repoStat}>
            <span style={styles.repoStatVal}>{summary.totalPrs || 0}</span> reviews
          </span>
          {summary.lastReviewDate && (
            <span style={styles.repoStat}>
              Last: {format(parseISO(summary.lastReviewDate), 'MMM d')}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={styles.repoFooter}>
        <span style={{ ...styles.repoPill, ...(repo.is_enabled ? styles.pillActive : styles.pillInactive) }}>
          {repo.is_enabled ? 'Reviews on' : 'Reviews off'}
        </span>
        <span style={styles.repoArrow}>→</span>
      </div>
    </div>
  )
}

function StatusDot({ enabled }) {
  return (
    <span style={{
      width: '7px',
      height: '7px',
      borderRadius: '50%',
      background: enabled ? 'var(--color-success)' : 'var(--text-tertiary)',
      display: 'inline-block',
      flexShrink: 0,
    }} />
  )
}

function RepoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3h6v18H3zM15 3h6v18h-6zM9 12h6" />
    </svg>
  )
}

function BranchIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '3px' }}>
      <line x1="6" y1="3" x2="6" y2="15" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </svg>
  )
}

const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '12px',
    marginBottom: '28px',
  },
  loadingCenter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px',
  },
  repoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '14px',
  },
  repoCard: {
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
  repoHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '4px',
  },
  repoIconWrap: {
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--bg-overlay)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  repoMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  repoName: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-mono)',
    lineHeight: 1.3,
    wordBreak: 'break-all',
  },
  repoBranch: {
    fontSize: '11px',
    color: 'var(--text-tertiary)',
    display: 'flex',
    alignItems: 'center',
  },
  repoStats: {
    display: 'flex',
    gap: '12px',
    marginTop: '4px',
  },
  repoStat: {
    fontSize: '11px',
    color: 'var(--text-tertiary)',
  },
  repoStatVal: {
    fontFamily: 'var(--font-mono)',
    fontWeight: '600',
    color: 'var(--text-secondary)',
  },
  repoFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '4px',
  },
  repoPill: {
    fontSize: '10px',
    fontWeight: '500',
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
  },
  pillActive: {
    background: 'var(--color-success-bg)',
    color: 'var(--color-success)',
  },
  pillInactive: {
    background: 'rgba(107,114,128,0.1)',
    color: 'var(--text-tertiary)',
  },
  repoArrow: {
    fontSize: '14px',
    color: 'var(--text-tertiary)',
  },
}
