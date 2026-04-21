import { useState, useEffect, useCallback } from 'react'
import { repositoriesApi } from '../api/repositories'
import { reviewsApi } from '../api/reviews'

// ─── Analytics (score trend + distribution + author stats) ───────
export function useAnalytics(repoId, period) {
  const [trend, setTrend]             = useState([])
  const [distribution, setDist]       = useState([])
  const [authorStats, setAuthorStats] = useState([])
  const [loading, setLoading]         = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const [t, d, a] = await Promise.all([
      repositoriesApi.getScoreTrend(repoId, period).catch(() => []),
      repositoriesApi.getIssueDistribution(repoId).catch(() => []),
      repositoriesApi.getAuthorStats(repoId).catch(() => []),
    ])
    setTrend(t || [])
    setDist(d || [])
    setAuthorStats(a || [])
    setLoading(false)
  }, [repoId, period])

  useEffect(() => { load() }, [load])

  return { trend, distribution, authorStats, loading }
}

// ─── Review Detail ───────────────────────────────────────────────
export function useReviewDetail(reviewId) {
  const [review, setReview]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await reviewsApi.getDetail(reviewId)
      setReview(data)
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to load review')
    } finally {
      setLoading(false)
    }
  }, [reviewId])

  useEffect(() => { load() }, [load])

  return { review, loading, error, reload: load }
}

// ─── Re-review trigger ───────────────────────────────────────────
export function useRereview(reviewId) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  const trigger = async () => {
    setLoading(true)
    setMessage(null)
    try {
      const result = await reviewsApi.triggerRereview(reviewId)
      setMessage(`Re-review queued! Job ID: ${result.jobId}`)
    } catch (e) {
      setMessage(e.response?.data?.error?.message || 'Failed to trigger re-review')
    } finally {
      setLoading(false)
    }
  }

  return { trigger, loading, message }
}
