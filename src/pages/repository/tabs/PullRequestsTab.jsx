import React from 'react'
import { format, parseISO } from 'date-fns'
import { Section } from '../../../components/layout/Layout'
import { ScoreBadge, StatePill, Pagination, EmptyState, ErrorState, SectionLoader } from '../../../components/ui'
import { AuthorCell } from '../../../components/common/AuthorCell'
import { tableStyles as t } from '../../../components/common/tableStyles'
import { usePullRequests } from '../../../hooks/usePullRequests'

export default function PullRequestsTab({ repoId }) {
  const { prs, meta, loading, error, loadPage } = usePullRequests(repoId)

  if (loading) return <SectionLoader />
  if (error)   return <ErrorState message={error} onRetry={() => loadPage(1)} />
  if (!prs.length) {
    return (
      <EmptyState
        icon="🔀"
        title="No pull requests"
        description="PRs will appear here once they've been reviewed."
      />
    )
  }

  return (
    <Section style={{ paddingTop: '16px' }}>
      <div style={t.wrap}>
        <table style={t.table}>
          <thead>
            <tr>
              <th style={t.th}>PR</th>
              <th style={t.th}>Author</th>
              <th style={t.th}>Branch</th>
              <th style={t.th}>State</th>
              <th style={t.th}>Latest Score</th>
              <th style={t.th}>Date</th>
              <th style={t.th}></th>
            </tr>
          </thead>
          <tbody>
            {prs.map((pr) => {
              const latestReview = pr.reviews
                ?.slice()
                .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]

              return (
                <tr key={pr.id} style={t.tr}>
                  <td style={t.td}>
                    <span style={t.prNumber}>#{pr.github_pr_number}</span>
                    <span style={t.prTitle} title={pr.title}>{pr.title}</span>
                  </td>
                  <td style={t.td}><AuthorCell login={pr.author_login} /></td>
                  <td style={t.td}><span style={t.branch}>{pr.head_branch}</span></td>
                  <td style={t.td}><StatePill state={pr.state} /></td>
                  <td style={t.td}>
                    {latestReview ? <ScoreBadge score={latestReview.score} size="sm" /> : '—'}
                  </td>
                  <td style={t.td}>
                    <span style={t.date}>
                      {pr.created_at ? format(parseISO(pr.created_at), 'MMM d, yyyy') : '—'}
                    </span>
                  </td>
                  <td style={t.td}>
                    {pr.github_pr_url && (
                      <a href={pr.github_pr_url} target="_blank" rel="noreferrer" style={t.ghLink}>
                        GitHub ↗
                      </a>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        page={meta.page}
        limit={meta.limit}
        total={meta.total}
        onPageChange={loadPage}
      />
    </Section>
  )
}
