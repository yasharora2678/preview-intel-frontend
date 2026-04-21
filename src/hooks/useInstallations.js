import { useState, useEffect, useCallback } from 'react'
import { installationsApi } from '../api/installations'

export function useInstallations() {
  const [installations, setInstallations] = useState([])
  const [loading, setLoading]             = useState(true)
  const [error, setError]                 = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await installationsApi.getAll()
      setInstallations(res.data || [])
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to load installations')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return { installations, loading, error, reload: load }
}

export function useApiKeyForm(installationId, currentProvider, onSaved) {
  const [provider, setProvider] = useState(currentProvider || 'openai')
  const [apiKey, setApiKey]     = useState('')
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [error, setError]       = useState(null)

  const save = async () => {
    if (!apiKey) return
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      await installationsApi.addApiKey(installationId, apiKey, provider)
      setApiKey('')
      setSaved(true)
      onSaved?.()
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      setError(e.response?.data?.error?.message || 'Failed to save API key')
    } finally {
      setSaving(false)
    }
  }

  return { provider, setProvider, apiKey, setApiKey, save, saving, saved, error }
}
