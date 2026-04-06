import React, { useEffect, useState, useCallback } from 'react'
import { Layout, PageHeader, Section } from '../components/layout/Layout'
import { Card, Button, Input, Select, Spinner, EmptyState, ErrorState } from '../components/common/UI'
import { installationsApi } from '../api/installations'
import { repositoriesApi } from '../api/repositories'

const LLM_PROVIDERS = [
  { value: 'openai', label: 'OpenAI (GPT-4o)' },
  { value: 'anthropic', label: 'Anthropic Claude' },
  { value: 'groq', label: 'Groq' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'huggingface', label: 'HuggingFace' },
]

export default function InstallationsPage() {
  const [installations, setInstallations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await installationsApi.getAll()
      setInstallations(res.data || [])
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to load installations')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return (
    <Layout>
      <PageHeader
        title="Installations"
        subtitle="Manage GitHub App installations and LLM provider settings"
      />

      <Section>
        {loading ? (
          <div style={loaderStyle}><Spinner size={24} /></div>
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : installations.length === 0 ? (
          <EmptyState
            icon="🔌"
            title="No installations"
            description="Install the Preview Intel GitHub App on your GitHub account or organization to get started."
            action={
              <a
                href="https://github.com/apps/preview-intel/installations/new"
                target="_blank"
                rel="noreferrer"
                style={styles.installLink}
              >
                Install GitHub App
              </a>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '700px' }}>
            {installations.map((inst) => (
              <InstallationCard key={inst.id} installation={inst} onSaved={load} />
            ))}
          </div>
        )}
      </Section>
    </Layout>
  )
}

function InstallationCard({ installation, onSaved }) {
  const [provider, setProvider] = useState(installation.llm_provider || 'openai')
  const [apiKey, setApiKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)
  const [repos, setRepos] = useState([])
  const [reposLoading, setReposLoading] = useState(true)

  useEffect(() => {
    repositoriesApi.getAll()
      .then((res) => {
        const instRepos = (res.data || []).filter(
          (r) => r.installation_id === installation.id
        )
        setRepos(instRepos)
      })
      .catch(() => {})
      .finally(() => setReposLoading(false))
  }, [installation.id])

  const handleSave = async () => {
    if (!apiKey) return
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      await installationsApi.addApiKey(installation.id, apiKey, provider)
      setApiKey('')
      setSaved(true)
      onSaved?.()
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to save API key')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      {/* Header */}
      <div style={styles.instHeader}>
        <div style={styles.instIcon}>
          <OrgIcon type={installation.github_account_type} />
        </div>
        <div style={styles.instInfo}>
          <p style={styles.instName}>{installation.github_account_login}</p>
          <p style={styles.instType}>{installation.github_account_type} • ID: {installation.github_installation_id}</p>
        </div>
        <span style={{
          fontSize: '10px',
          padding: '3px 9px',
          borderRadius: 'var(--radius-full)',
          background: installation.is_active ? 'var(--color-success-bg)' : 'rgba(107,114,128,0.1)',
          color: installation.is_active ? 'var(--color-success)' : 'var(--text-tertiary)',
          fontWeight: '500',
        }}>
          {installation.is_active ? 'Active' : 'Inactive'}
        </span>
      </div>

      {/* Repos */}
      <div style={styles.reposSection}>
        <p style={styles.reposLabel}>
          Repositories
          {!reposLoading && <span style={styles.reposBadge}>{repos.length}</span>}
        </p>
        {reposLoading ? (
          <Spinner size={14} />
        ) : repos.length === 0 ? (
          <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>No repositories</p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {repos.map((r) => (
              <span key={r.id} style={styles.repoChip}>{r.full_name.split('/')[1]}</span>
            ))}
          </div>
        )}
      </div>

      <div style={styles.divider} />

      {/* LLM Config */}
      <p style={styles.llmTitle}>LLM Configuration</p>
      <p style={styles.llmDesc}>
        Configure which AI provider to use for code reviews. The API key is stored encrypted.
        Current provider: <strong style={{ color: 'var(--text-primary)' }}>{installation.llm_provider || 'openai'}</strong>
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '14px' }}>
        <Select
          label="Provider"
          id={`provider-${installation.id}`}
          options={LLM_PROVIDERS}
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
        />
        <Input
          label="API Key (write-only)"
          id={`apikey-${installation.id}`}
          type="password"
          placeholder="sk-… (leave blank to keep current)"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
      </div>

      <div style={styles.saveRow}>
        {error && <span style={{ fontSize: '12px', color: 'var(--color-danger)' }}>{error}</span>}
        {saved && <span style={{ fontSize: '12px', color: 'var(--color-success)' }}>✓ Saved</span>}
        <Button size="sm" onClick={handleSave} loading={saving} disabled={saving || !apiKey}>
          Update API Key
        </Button>
      </div>
    </Card>
  )
}

function OrgIcon({ type }) {
  if (type === 'Organization') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    )
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

const loaderStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px' }

const styles = {
  instHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  instIcon: {
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--bg-overlay)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  instInfo: { flex: 1, overflow: 'hidden' },
  instName: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  instType: {
    fontSize: '11px',
    color: 'var(--text-tertiary)',
    marginTop: '2px',
  },
  reposSection: {
    marginBottom: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  reposLabel: {
    fontSize: '11px',
    fontWeight: '500',
    color: 'var(--text-tertiary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  reposBadge: {
    fontSize: '10px',
    padding: '1px 6px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--bg-overlay)',
    color: 'var(--text-secondary)',
    fontWeight: '600',
  },
  repoChip: {
    fontSize: '11px',
    fontFamily: 'var(--font-mono)',
    padding: '2px 8px',
    background: 'var(--bg-overlay)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border-subtle)',
  },
  divider: {
    height: '1px',
    background: 'var(--border-subtle)',
    margin: '16px 0',
  },
  llmTitle: {
    fontSize: '13px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '4px',
  },
  llmDesc: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },
  saveRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '14px',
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
