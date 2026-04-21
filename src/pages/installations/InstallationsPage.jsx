import React from 'react'
import { Layout, PageHeader, Section } from '../../components/layout/Layout'
import { SectionLoader, EmptyState, ErrorState } from '../../components/ui'
import { useInstallations } from '../../hooks/useInstallations'
import { InstallationCard } from './InstallationCard'

export default function InstallationsPage() {
  const { installations, loading, error, reload } = useInstallations()

  return (
    <Layout>
      <PageHeader
        title="Installations"
        subtitle="Manage GitHub App installations and LLM provider settings"
      />

      <Section>
        {loading ? (
          <SectionLoader size={24} />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : installations.length === 0 ? (
          <EmptyState
            icon="🔌"
            title="No installations"
            description="Install the Preview Intel GitHub App on your GitHub account or organisation to get started."
            action={
              <a href="https://github.com/apps" target="_blank" rel="noreferrer" style={s.installLink}>
                Install GitHub App
              </a>
            }
          />
        ) : (
          <div style={s.list}>
            {installations.map((inst) => (
              <InstallationCard key={inst.id} installation={inst} onSaved={reload} />
            ))}
          </div>
        )}
      </Section>
    </Layout>
  )
}

const s = {
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxWidth: '700px',
  },
  installLink: {
    display: 'inline-block',
    padding: '8px 20px',
    background: 'var(--accent-primary)',
    color: 'var(--text-inverse)',
    borderRadius: 'var(--radius-md)',
    fontSize: '13px',
    fontWeight: '600',
    textDecoration: 'none',
  },
}
