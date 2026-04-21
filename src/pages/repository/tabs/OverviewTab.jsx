import React from 'react'
import { format, parseISO } from 'date-fns'
import { Section } from '../../../components/layout/Layout'
import { StatCard, ChartCard, SectionLoader } from '../../../components/ui'
import { ScoreTrendChart } from '../../../components/charts'
import { useRepositorySummary } from '../../../hooks/useRepository'
import { useAnalytics } from '../../../hooks/useAnalytics'

export default function OverviewTab({ repoId }) {
  const { summary, loading: summaryLoading } = useRepositorySummary(repoId)
  const { trend, loading: trendLoading }     = useAnalytics(repoId, '30d')

  if (summaryLoading || trendLoading) return <SectionLoader />

  const avgScore = summary?.avgScore ? Number(summary.avgScore) : null
  const scoreColor =
    avgScore === null      ? 'var(--text-tertiary)' :
    avgScore >= 70         ? 'var(--color-success)'  :
    avgScore >= 50         ? 'var(--color-warning)'  :
    'var(--color-danger)'

  return (
    <Section>
      <div style={s.statsGrid}>
        <StatCard
          label="Avg Score"
          value={avgScore !== null ? avgScore.toFixed(0) : '—'}
          accent={scoreColor}
          sub="out of 100"
        />
        <StatCard label="PRs Reviewed" value={summary?.totalPrs ?? '—'} />
        <StatCard
          label="Last Review"
          value={summary?.lastReviewDate ? format(parseISO(summary.lastReviewDate), 'MMM d') : '—'}
        />
      </div>

      <ChartCard title="Score Trend — Last 30 Days">
        <ScoreTrendChart data={trend} />
      </ChartCard>
    </Section>
  )
}

const s = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '12px',
    marginBottom: '20px',
  },
}
