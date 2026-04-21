import React, { useEffect, useState } from 'react'
import { Card, Button, Input, Select, Divider, Spinner } from '../../components/ui'
import { IconOrg, IconUser } from '../../components/icons'
import { repositoriesApi } from '../../api/repositories'
import { useApiKeyForm } from '../../hooks/useInstallations'
import { LLM_PROVIDERS } from '../../constants/badges'

export function InstallationCard({ installation, onSaved }) {
  const [repos, setRepos]         = useState([])
  const [reposLoading, setLoading] = useState(true)

  const { provider, setProvider, apiKey, setApiKey, save, saving, saved, error } =
    useApiKeyForm(installation.id, installation.llm_provider, onSaved)

  // Load repos that belong to this installation
  useEffect(() => {
    repositoriesApi.getAll()
      .then((res) => {
        const mine = (res.data || []).filter((r) => r.installation_id === installation.id)
        setRepos(mine)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [installation.id])

  return (
    <Card>
      <InstallationHeader installation={installation} />

      <RepoChips repos={repos} loading={reposLoading} />

      <Divider style={{ margin: '16px 0' }} />

      <LlmSection
        installation={installation}
        provider={provider}
        apiKey={apiKey}
        onProviderChange={setProvider}
        onApiKeyChange={setApiKey}
        onSave={save}
        saving={saving}
        saved={saved}
        error={error}
      />
    </Card>
  )
}

// ─── Sub-components ────────────────────────────────────────────────

function InstallationHeader({ installation }) {
  const isOrg = installation.github_account_type === 'Organization'

  return (
    <div style={s.header}>
      <div style={s.iconWrap}>
        {isOrg ? <IconOrg size={18} /> : <IconUser size={18} />}
      </div>
      <div style={s.meta}>
        <p style={s.name}>{installation.github_account_login}</p>
        <p style={s.subline}>
          {installation.github_account_type} · ID: {installation.github_installation_id}
        </p>
      </div>
      <ActivePill active={installation.is_active} />
    </div>
  )
}

function ActivePill({ active }) {
  return (
    <span style={{
      fontSize: '10px',
      padding: '3px 9px',
      borderRadius: 'var(--radius-full)',
      background: active ? 'var(--color-success-bg)' : 'rgba(107,114,128,0.1)',
      color:      active ? 'var(--color-success)'    : 'var(--text-tertiary)',
      fontWeight: '500',
      flexShrink: 0,
    }}>
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}

function RepoChips({ repos, loading }) {
  return (
    <div style={s.reposSection}>
      <p style={s.reposLabel}>
        Repositories
        {!loading && <span style={s.repoBadge}>{repos.length}</span>}
      </p>
      {loading ? (
        <Spinner size={14} />
      ) : repos.length === 0 ? (
        <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>No repositories</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {repos.map((r) => (
            <span key={r.id} style={s.chip}>
              {r.full_name.split('/')[1]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function LlmSection({ installation, provider, apiKey, onProviderChange, onApiKeyChange, onSave, saving, saved, error }) {
  return (
    <>
      <p style={s.llmTitle}>LLM Configuration</p>
      <p style={s.llmDesc}>
        Configure which AI provider to use for code reviews. The API key is stored encrypted.
        Current provider: <strong style={{ color: 'var(--text-primary)' }}>
          {installation.llm_provider || 'openai'}
        </strong>
      </p>

      <div style={s.llmGrid}>
        <Select
          label="Provider"
          id={`provider-${installation.id}`}
          options={LLM_PROVIDERS}
          value={provider}
          onChange={(e) => onProviderChange(e.target.value)}
        />
        <Input
          label="API Key (write-only)"
          id={`apikey-${installation.id}`}
          type="password"
          placeholder="sk-… (leave blank to keep current)"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
        />
      </div>

      <div style={s.saveRow}>
        {error && <span style={s.errMsg}>{error}</span>}
        {saved && <span style={s.okMsg}>✓ Saved</span>}
        <Button size="sm" onClick={onSave} loading={saving} disabled={saving || !apiKey}>
          Update API Key
        </Button>
      </div>
    </>
  )
}

// ─── Styles ───────────────────────────────────────────────────────
const s = {
  header:      { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  iconWrap:    { width: '36px', height: '36px', borderRadius: 'var(--radius-md)', background: 'var(--bg-overlay)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  meta:        { flex: 1, overflow: 'hidden' },
  name:        { fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  subline:     { fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '2px' },
  reposSection: { marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' },
  reposLabel:  { fontSize: '11px', fontWeight: '500', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '6px' },
  repoBadge:   { fontSize: '10px', padding: '1px 6px', borderRadius: 'var(--radius-full)', background: 'var(--bg-overlay)', color: 'var(--text-secondary)', fontWeight: '600' },
  chip:        { fontSize: '11px', fontFamily: 'var(--font-mono)', padding: '2px 8px', background: 'var(--bg-overlay)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' },
  llmTitle:    { fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' },
  llmDesc:     { fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' },
  llmGrid:     { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  saveRow:     { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', marginTop: '14px' },
  errMsg:      { fontSize: '12px', color: 'var(--color-danger)' },
  okMsg:       { fontSize: '12px', color: 'var(--color-success)' },
}
