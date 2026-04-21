import React from 'react'
import { Section } from '../../../components/layout/Layout'
import { Card, Button, Input, Toggle, Divider } from '../../../components/ui'
import { useRepositorySettings } from '../../../hooks/useRepository'

export default function SettingsTab({ repo, onSave }) {
  const { form, updateField, save, saving, saved, error } = useRepositorySettings(repo, onSave)

  return (
    <Section>
      <div style={s.container}>

        {/* Review behaviour */}
        <Card>
          <SectionHeading
            title="Review Behaviour"
            desc="Control when and how the AI reviews pull requests in this repository."
          />
          <Divider style={{ margin: '16px 0' }} />
          <div style={s.rows}>
            <SettingRow
              label="Enable AI Reviews"
              desc="When off, no new reviews will be triggered for this repository."
            >
              <Toggle checked={form.isEnabled} onChange={(v) => updateField('isEnabled', v)} />
            </SettingRow>
            <SettingRow
              label="Skip Draft PRs"
              desc="Don't review pull requests marked as draft."
            >
              <Toggle checked={form.skipDrafts} onChange={(v) => updateField('skipDrafts', v)} />
            </SettingRow>
            <SettingRow
              label="Skip Bot PRs"
              desc="Ignore PRs from bot accounts like Dependabot or Renovate."
            >
              <Toggle checked={form.skipBots} onChange={(v) => updateField('skipBots', v)} />
            </SettingRow>
          </div>
        </Card>

        {/* Score thresholds */}
        <Card>
          <SectionHeading
            title="Score Thresholds"
            desc="Configure the score boundaries that control the GitHub commit status check."
          />
          <Divider style={{ margin: '16px 0' }} />
          <div style={s.twoCol}>
            <Input
              label="Failure threshold (score below this → ❌)"
              id="failThreshold"
              type="number"
              min={0} max={100}
              value={form.scoreFailureThreshold}
              onChange={(e) => updateField('scoreFailureThreshold', e.target.value)}
            />
            <Input
              label="Success threshold (score above this → ✅)"
              id="successThreshold"
              type="number"
              min={0} max={100}
              value={form.scoreSuccessThreshold}
              onChange={(e) => updateField('scoreSuccessThreshold', e.target.value)}
            />
          </div>
          <p style={s.hint}>
            Scores between {form.scoreFailureThreshold} and {form.scoreSuccessThreshold} will show as neutral (⚪).
          </p>
        </Card>

        {/* Skip patterns */}
        <Card>
          <SectionHeading
            title="Skip File Patterns"
            desc={
              <>
                Comma-separated glob patterns for files to exclude from review.
                e.g. <code style={s.code}>*.min.js, *.generated.ts, package-lock.json</code>
              </>
            }
          />
          <Divider style={{ margin: '16px 0' }} />
          <Input
            label="Glob patterns (comma separated)"
            id="skipPatterns"
            placeholder="*.min.js, package-lock.json, *.lock"
            value={form.skipFilePatterns}
            onChange={(e) => updateField('skipFilePatterns', e.target.value)}
          />
        </Card>

        {/* Save row */}
        <div style={s.saveRow}>
          {error  && <span style={s.errMsg}>{error}</span>}
          {saved  && <span style={s.okMsg}>✓ Settings saved</span>}
          <Button onClick={save} loading={saving} disabled={saving}>
            {saving ? 'Saving…' : 'Save Settings'}
          </Button>
        </div>
      </div>
    </Section>
  )
}

// ─── Small sub-components ─────────────────────────────────────────
function SectionHeading({ title, desc }) {
  return (
    <>
      <p style={s.sectionTitle}>{title}</p>
      <p style={s.sectionDesc}>{desc}</p>
    </>
  )
}

function SettingRow({ label, desc, children }) {
  return (
    <div style={s.settingRow}>
      <div>
        <p style={s.settingLabel}>{label}</p>
        <p style={s.settingDesc}>{desc}</p>
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  )
}

const s = {
  container:    { maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '16px' },
  rows:         { display: 'flex', flexDirection: 'column', gap: '16px' },
  twoCol:       { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  sectionTitle: { fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' },
  sectionDesc:  { fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 },
  settingRow:   { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' },
  settingLabel: { fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', marginBottom: '2px' },
  settingDesc:  { fontSize: '12px', color: 'var(--text-tertiary)', lineHeight: 1.4 },
  hint:         { fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '10px' },
  code:         { fontFamily: 'var(--font-mono)', fontSize: '11px', background: 'var(--bg-overlay)', padding: '1px 5px', borderRadius: '3px', color: 'var(--text-secondary)' },
  saveRow:      { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' },
  errMsg:       { fontSize: '12px', color: 'var(--color-danger)' },
  okMsg:        { fontSize: '12px', color: 'var(--color-success)' },
}
