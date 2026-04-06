import React, { useState } from 'react'
import { Section } from '../components/layout/Layout'
import { Card, Button, Input, Select, Toggle, Divider } from '../components/common/UI'
import { repositoriesApi } from '../api/repositories'

const LLM_PROVIDERS = [
  { value: 'openai', label: 'OpenAI (GPT-4o)' },
  { value: 'anthropic', label: 'Anthropic (Claude)' },
  { value: 'groq', label: 'Groq' },
  { value: 'openrouter', label: 'OpenRouter' },
  { value: 'huggingface', label: 'HuggingFace' },
]

export default function SettingsTab({ repo, onSave }) {
  const [form, setForm] = useState({
    isEnabled: repo.is_enabled ?? true,
    skipDrafts: repo.skip_drafts ?? true,
    skipBots: repo.skip_bots ?? true,
    scoreFailureThreshold: repo.score_failure_threshold ?? 50,
    scoreSuccessThreshold: repo.score_success_threshold ?? 70,
    skipFilePatterns: (repo.skip_file_patterns || []).join(', '),
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      await repositoriesApi.updateSettings(repo.id, {
        isEnabled: form.isEnabled,
        skipDrafts: form.skipDrafts,
        skipBots: form.skipBots,
        scoreFailureThreshold: Number(form.scoreFailureThreshold),
        scoreSuccessThreshold: Number(form.scoreSuccessThreshold),
        skipFilePatterns: form.skipFilePatterns
          ? form.skipFilePatterns.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      })
      setSaved(true)
      onSave?.()
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Section>
      <div style={{ maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Review Settings */}
        <Card>
          <p style={styles.sectionTitle}>Review Behaviour</p>
          <p style={styles.sectionDesc}>Control when and how the AI reviews pull requests in this repository.</p>
          <Divider style={{ margin: '16px 0' }} />

          <div style={styles.settingsRows}>
            <SettingRow
              label="Enable AI Reviews"
              desc="When off, no new reviews will be triggered for this repository."
            >
              <Toggle
                checked={form.isEnabled}
                onChange={(v) => update('isEnabled', v)}
              />
            </SettingRow>

            <SettingRow
              label="Skip Draft PRs"
              desc="Don't review pull requests marked as draft."
            >
              <Toggle
                checked={form.skipDrafts}
                onChange={(v) => update('skipDrafts', v)}
              />
            </SettingRow>

            <SettingRow
              label="Skip Bot PRs"
              desc="Ignore PRs from bot accounts like Dependabot or Renovate."
            >
              <Toggle
                checked={form.skipBots}
                onChange={(v) => update('skipBots', v)}
              />
            </SettingRow>
          </div>
        </Card>

        {/* Score Thresholds */}
        <Card>
          <p style={styles.sectionTitle}>Score Thresholds</p>
          <p style={styles.sectionDesc}>Configure the score boundaries that control the GitHub commit status check.</p>
          <Divider style={{ margin: '16px 0' }} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Input
              label="Failure threshold (score below this → ❌)"
              id="failThreshold"
              type="number"
              min={0}
              max={100}
              value={form.scoreFailureThreshold}
              onChange={(e) => update('scoreFailureThreshold', e.target.value)}
            />
            <Input
              label="Success threshold (score above this → ✅)"
              id="successThreshold"
              type="number"
              min={0}
              max={100}
              value={form.scoreSuccessThreshold}
              onChange={(e) => update('scoreSuccessThreshold', e.target.value)}
            />
          </div>
          <p style={styles.thresholdHint}>
            Scores between {form.scoreFailureThreshold} and {form.scoreSuccessThreshold} will show as neutral (⚪).
          </p>
        </Card>

        {/* Skip Patterns */}
        <Card>
          <p style={styles.sectionTitle}>Skip File Patterns</p>
          <p style={styles.sectionDesc}>
            Comma-separated glob patterns for files to exclude from review.
            e.g. <code style={styles.code}>*.min.js, *.generated.ts, package-lock.json</code>
          </p>
          <Divider style={{ margin: '16px 0' }} />

          <Input
            label="Glob patterns (comma separated)"
            id="skipPatterns"
            placeholder="*.min.js, package-lock.json, *.lock"
            value={form.skipFilePatterns}
            onChange={(e) => update('skipFilePatterns', e.target.value)}
          />
        </Card>

        {/* Save button */}
        <div style={styles.saveRow}>
          {error && <p style={styles.errorMsg}>{error}</p>}
          {saved && <p style={styles.successMsg}>✓ Settings saved</p>}
          <Button onClick={handleSave} loading={saving} disabled={saving}>
            {saving ? 'Saving…' : 'Save Settings'}
          </Button>
        </div>
      </div>
    </Section>
  )
}

function SettingRow({ label, desc, children }) {
  return (
    <div style={styles.settingRow}>
      <div style={styles.settingText}>
        <p style={styles.settingLabel}>{label}</p>
        <p style={styles.settingDesc}>{desc}</p>
      </div>
      <div style={styles.settingControl}>{children}</div>
    </div>
  )
}

const styles = {
  sectionTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginBottom: '4px',
  },
  sectionDesc: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },
  settingsRows: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  settingRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: '13px',
    fontWeight: '500',
    color: 'var(--text-primary)',
    marginBottom: '2px',
  },
  settingDesc: {
    fontSize: '12px',
    color: 'var(--text-tertiary)',
    lineHeight: 1.4,
  },
  settingControl: {
    flexShrink: 0,
  },
  thresholdHint: {
    fontSize: '11px',
    color: 'var(--text-tertiary)',
    marginTop: '10px',
  },
  code: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    background: 'var(--bg-overlay)',
    padding: '1px 5px',
    borderRadius: '3px',
    color: 'var(--text-secondary)',
  },
  saveRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '12px',
  },
  errorMsg: {
    fontSize: '12px',
    color: 'var(--color-danger)',
  },
  successMsg: {
    fontSize: '12px',
    color: 'var(--color-success)',
  },
}
