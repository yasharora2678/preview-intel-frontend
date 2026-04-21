import React from 'react'
import { ChartEmpty } from './ScoreTrendChart'

export function AuthorStatsTable({ data = [] }) {
  if (!data.length) return <ChartEmpty message="No author data available" />

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>#</th>
            <th style={s.th}>Author</th>
            <th style={{ ...s.th, textAlign: 'right' }}>Reviews</th>
            <th style={{ ...s.th, textAlign: 'right' }}>Avg Score</th>
            <th style={{ ...s.th, textAlign: 'right' }}>Critical Issues</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => {
            const score      = Number(row.avgScore)
            const scoreColor =
              score >= 70 ? 'var(--color-success)' :
              score >= 50 ? 'var(--color-warning)' :
              'var(--color-danger)'

            return (
              <tr key={row.authorLogin}>
                <td style={{ ...s.td, color: 'var(--text-tertiary)', width: '32px' }}>{i + 1}</td>
                <td style={s.td}>
                  <a
                    href={`https://github.com/${row.authorLogin}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    <img
                      src={`https://github.com/${row.authorLogin}.png?size=24`}
                      alt={row.authorLogin}
                      style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                    {row.authorLogin}
                  </a>
                </td>
                <td style={{ ...s.td, textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                  {row.totalReviews}
                </td>
                <td style={{ ...s.td, textAlign: 'right', fontFamily: 'var(--font-mono)', color: scoreColor }}>
                  {score.toFixed(1)}
                </td>
                <td style={{
                  ...s.td,
                  textAlign: 'right',
                  fontFamily: 'var(--font-mono)',
                  color: Number(row.reviewsWithCritical) > 0 ? 'var(--color-danger)' : 'var(--text-tertiary)',
                }}>
                  {row.reviewsWithCritical}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

const s = {
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: {
    padding: '8px 12px',
    color: 'var(--text-tertiary)',
    fontWeight: '500',
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    textAlign: 'left',
    borderBottom: '1px solid var(--border-subtle)',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '10px 12px',
    color: 'var(--text-primary)',
    fontSize: '13px',
    borderBottom: '1px solid var(--border-subtle)',
  },
}
