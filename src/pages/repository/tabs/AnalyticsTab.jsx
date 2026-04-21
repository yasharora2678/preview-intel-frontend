import React, { useState } from 'react'
import { Section } from '../../../components/layout/Layout'
import { ChartCard, SectionLoader } from '../../../components/ui'
import { ScoreTrendChart, IssueDistributionChart, SeverityBreakdownChart, AuthorStatsTable } from '../../../components/charts'
import { useAnalytics } from '../../../hooks/useAnalytics'
import { ANALYTICS_PERIODS } from '../../../constants/badges'

export default function AnalyticsTab({ repoId }) {
  const [period, setPeriod] = useState('30d')
  const { trend, distribution, authorStats, loading } = useAnalytics(repoId, period)

  return (
    <Section>
      <PeriodSelector active={period} onChange={setPeriod} />

      {loading ? (
        <SectionLoader />
      ) : (
        <div style={s.stack}>
          <ChartCard title="Score Trend">
            <ScoreTrendChart data={trend} />
          </ChartCard>

          <div style={s.row}>
            <ChartCard title="Issues by Type" style={{ flex: 1 }}>
              <IssueDistributionChart data={distribution} />
            </ChartCard>
            <ChartCard title="Issues by Severity" style={{ flex: 1 }}>
              <SeverityBreakdownChart data={distribution} />
            </ChartCard>
          </div>

          <ChartCard
            title="Author Leaderboard"
            subtitle="Ranked by critical issues introduced"
          >
            <AuthorStatsTable data={authorStats} />
          </ChartCard>
        </div>
      )}
    </Section>
  )
}

function PeriodSelector({ active, onChange }) {
  return (
    <div style={s.periods}>
      {ANALYTICS_PERIODS.map(({ value, label }) => (
        <button
          key={value}
          style={{ ...s.periodBtn, ...(active === value ? s.periodBtnActive : {}) }}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

const s = {
  periods: { display: 'flex', gap: '6px', marginBottom: '20px' },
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
  stack: { display: 'flex', flexDirection: 'column', gap: '20px' },
  row: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '16px',
  },
}
