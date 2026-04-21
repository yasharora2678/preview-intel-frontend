import { useState, useEffect, useCallback } from 'react'
import { repositoriesApi } from '../api/repositories'

export function useRepository(id) {
  const [repo, setRepo]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await repositoriesApi.getOne(id)
      setRepo(data)
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to load repository')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  return { repo, loading, error, reload: load }
}

export function useRepositorySummary(repoId) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    repositoriesApi.getSummary(repoId)
      .then(setSummary)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [repoId])

  return { summary, loading }
}

export function useRepositorySettings(repo, onSaved) {
  const [form, setForm]       = useState({
    isEnabled:              repo?.is_enabled ?? true,
    skipDrafts:             repo?.skip_drafts ?? true,
    skipBots:               repo?.skip_bots ?? true,
    scoreFailureThreshold:  repo?.score_failure_threshold ?? 50,
    scoreSuccessThreshold:  repo?.score_success_threshold ?? 70,
    skipFilePatterns:       (repo?.skip_file_patterns || []).join(', '),
  })
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const [error, setError]     = useState(null)

  const updateField = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const save = async () => {
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      await repositoriesApi.updateSettings(repo.id, {
        isEnabled:             form.isEnabled,
        skipDrafts:            form.skipDrafts,
        skipBots:              form.skipBots,
        scoreFailureThreshold: Number(form.scoreFailureThreshold),
        scoreSuccessThreshold: Number(form.scoreSuccessThreshold),
        skipFilePatterns:      form.skipFilePatterns
          ? form.skipFilePatterns.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      })
      setSaved(true)
      onSaved?.()
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return { form, updateField, save, saving, saved, error }
}
