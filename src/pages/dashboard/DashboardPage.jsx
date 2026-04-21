import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout, PageHeader, Section } from '../../components/layout/Layout'
import { StatCard, Button, EmptyState, ErrorState } from '../../components/ui'
import { SectionLoader } from '../../components/ui'
import { useRepositories } from '../../hooks/useRepositories'
import { RepoCard } from './RepoCard'

export default function DashboardPage() {
  const navigate                      = useNavigate()
  const { repos, loading, error, reload } = useRepositories()

  const totalRepos   = repos.length
  const enabledRepos = repos.filter((r) => r.is_enabled).length

  return (
    <Layout>
      <PageHeader
        title="Repositories"
        subtitle="All repositories where Preview Intel is installed"
        actions={
          <Button variant="secondary" size="sm" onClick={reload}>
            Refresh
          </Button>
        }
      />

      <Section>
        <div style={s.statsGrid}>
          <StatCard label="Total Repos"    value={totalRepos} />
          <StatCard label="Active Reviews" value={enabledRepos} accent="var(--accent-primary)" />
          <StatCard label="Disabled"       value={totalRepos - enabledRepos} accent="var(--text-tertiary)" />
        </div>

        {loading ? (
          <SectionLoader size={24} />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : repos.length === 0 ? (
          <EmptyState
            icon="📦"
            title="No repositories found"
            description="Install the Preview Intel GitHub App on a repository to get started."
          />
        ) : (
          <div style={s.grid}>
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

const s = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '12px',
    marginBottom: '28px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '14px',
  },
}
