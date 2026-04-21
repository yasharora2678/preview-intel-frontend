import React from 'react'
import { useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { Section } from '../../../components/layout/Layout'
import { ScoreBadge, StatusBadge, IssuePill, Button, Pagination, EmptyState, ErrorState, SectionLoader } from '../../../components/ui'
import { AuthorCell } from '../../../components/common/AuthorCell'
import { tableStyles as t } from '../../../components/common/tableStyles'
import { useReviews } from '../../../hooks/usePullRequests'
import ReviewsFilter from './ReviewsFilter'

export default function ReviewsTab({ repoId }) {
  const navigate = useNavigate()
  const {
    reviews, meta, loading, error,
    filters, updateFilter, clearFilters, loadPage,
  } = useReviews(repoId)

  return (
    <Section style={{ paddingTop: '16px' }}>
      <ReviewsFilter
        filters={filters}
        onUpdate={updateFilter}
        onApply={() => loadPage(1)}
        onClear={clearFilters}
      />

      {loading ? (
        <SectionLoader />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadPage(1)} />
      ) : !reviews.length ? (
        <EmptyState icon="📋" title="No reviews found" description="No reviews match your current filters." />
      ) : (
        <>
          <div style={t.wrap}>
            <table style={t.table}>
              <thead>
                <tr>
                  <th style={t.th}>PR</th>
                  <th style={t.th}>Author</th>
                  <th style={t.th}>Score</th>
                  <th style={t.th}>Status</th>
                  <th style={t.th}>Issues</th>
                  <th style={t.th}>Date</th>
                  <th style={t.th}></th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <ReviewRow
                    key={review.id}
                    review={review}
                    onClick={() => navigate(`/reviews/${review.id}`)}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={meta.page}
            limit={meta.limit}
            total={meta.total}
            onPageChange={loadPage}
          />
        </>
      )}
    </Section>
  )
}

function ReviewRow({ review, onClick }) {
  const issueCount = review.issueCount ?? 0

  return (
    <tr style={{ ...t.tr, cursor: 'pointer' }} onClick={onClick}>
      <td style={t.td}>
        <span style={t.prNumber}>#{review.pullRequest?.github_pr_number || '—'}</span>
        <span style={t.prTitle} title={review.pullRequest?.title}>
          {review.pullRequest?.title || '—'}
        </span>
      </td>
      <td style={t.td}><AuthorCell login={review.pullRequest?.author_login} /></td>
      <td style={t.td}><ScoreBadge score={review.score} size="sm" /></td>
      <td style={t.td}><StatusBadge status={review.status} /></td>
      <td style={t.td}>
        {issueCount > 0 && <IssuePill count={issueCount} type="critical" />}
      </td>
      <td style={t.td}>
        <span style={t.date}>
          {review.created_at ? format(parseISO(review.created_at), 'MMM d') : '—'}
        </span>
      </td>
      <td style={t.td}>
        <span style={t.viewLink}>View →</span>
      </td>
    </tr>
  )
}
