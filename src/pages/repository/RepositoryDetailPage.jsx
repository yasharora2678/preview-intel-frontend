import React from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { Layout, PageHeader } from '../../components/layout/Layout'
import { SectionLoader, ErrorState } from '../../components/ui'
import { useRepository } from '../../hooks/useRepository'
import { RepoTabBar } from './RepoTabBar'
import OverviewTab     from './tabs/OverviewTab'
import PullRequestsTab from './tabs/PullRequestsTab'
import ReviewsTab      from './tabs/ReviewsTab'
import AnalyticsTab    from './tabs/AnalyticsTab'
import SettingsTab     from './tabs/SettingsTab'

export default function RepositoryDetailPage() {
  const { id }                          = useParams()
  const navigate                        = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab                       = searchParams.get('tab') || 'overview'

  const { repo, loading, error, reload } = useRepository(id)

  const setTab = (tab) => setSearchParams({ tab })

  if (loading) return <Layout><SectionLoader size={28} /></Layout>
  if (error)   return <Layout><ErrorState message={error} onRetry={reload} /></Layout>
  if (!repo)   return null

  return (
    <Layout>
      <PageHeader
        title={
          <span style={s.titleRow}>
            <button onClick={() => navigate('/dashboard')} style={s.backBtn} title="Back">←</button>
            <span style={s.repoName}>{repo.full_name || repo.id}</span>
          </span>
        }
        subtitle={`Default branch: ${repo.default_branch || 'main'}`}
        actions={<RepoStatusPill enabled={repo.is_enabled} />}
      />

      <RepoTabBar activeTab={activeTab} onTabChange={setTab} />

      {activeTab === 'overview'       && <OverviewTab     repoId={id} />}
      {activeTab === 'pull-requests'  && <PullRequestsTab repoId={id} />}
      {activeTab === 'reviews'        && <ReviewsTab      repoId={id} />}
      {activeTab === 'analytics'      && <AnalyticsTab    repoId={id} />}
      {activeTab === 'settings'       && <SettingsTab     repo={repo} onSave={reload} />}
    </Layout>
  )
}

function RepoStatusPill({ enabled }) {
  return (
    <span style={{
      fontSize: '11px',
      padding: '3px 10px',
      borderRadius: 'var(--radius-full)',
      background: enabled ? 'var(--color-success-bg)' : 'rgba(107,114,128,0.1)',
      color:      enabled ? 'var(--color-success)'    : 'var(--text-tertiary)',
      fontWeight: '500',
    }}>
      {enabled ? '● Reviews active' : '○ Reviews off'}
    </span>
  )
}

const s = {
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
    lineHeight: 1,
  },
  repoName: { fontFamily: 'var(--font-mono)', fontSize: '18px' },
}
