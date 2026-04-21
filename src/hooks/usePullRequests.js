import { useState, useEffect, useCallback } from 'react'
import { repositoriesApi } from '../api/repositories'

const DEFAULT_META = { total: 0, page: 1, limit: 20 }

// ─── Pull Requests ───────────────────────────────────────────────
export function usePullRequests(repoId) {
  const [prs, setPrs]         = useState([])
  const [meta, setMeta]       = useState(DEFAULT_META)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const load = useCallback(async (page = 1) => {
    setLoading(true)
    setError(null)
    try {
      const res = await repositoriesApi.getPullRequests(repoId, { page, limit: 20 })
      setPrs(res.data || [])
      setMeta(res.meta || DEFAULT_META)
    } catch {
      setError('Failed to load pull requests')
    } finally {
      setLoading(false)
    }
  }, [repoId])

  useEffect(() => { load() }, [load])

  return { prs, meta, loading, error, loadPage: load }
}

// ─── Reviews (with filters) ──────────────────────────────────────
export function useReviews(repoId) {
  const [reviews, setReviews] = useState([])
  const [meta, setMeta]       = useState(DEFAULT_META)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [filters, setFilters] = useState({ author: '', minScore: '', maxScore: '' })

  const load = useCallback(async (page = 1) => {
    setLoading(true)
    setError(null)
    try {
      const res = await repositoriesApi.getReviews(repoId, {
        page,
        limit: 20,
        author:   filters.author   || undefined,
        minScore: filters.minScore || undefined,
        maxScore: filters.maxScore || undefined,
      })
      setReviews(res.data || [])
      setMeta(res.meta || DEFAULT_META)
    } catch {
      setError('Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }, [repoId, filters])

  useEffect(() => { load() }, [load])

  const updateFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }))
  const clearFilters = () => setFilters({ author: '', minScore: '', maxScore: '' })

  return { reviews, meta, loading, error, filters, updateFilter, clearFilters, loadPage: load }
}
