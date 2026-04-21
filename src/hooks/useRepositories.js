import { useState, useEffect, useCallback } from 'react'
import { repositoriesApi } from '../api/repositories'

export function useRepositories() {
  const [repos, setRepos]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await repositoriesApi.getAll()
      setRepos(res.data || [])
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to load repositories')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return { repos, loading, error, reload: load }
}
