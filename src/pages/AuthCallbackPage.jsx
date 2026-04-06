import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Spinner } from '../components/common/UI'

export default function AuthCallbackPage() {
  const { loginWithToken } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const processed = useRef(false)

  useEffect(() => {
    if (processed.current) return
    processed.current = true

    // The backend redirects to /auth/callback#access_token=xxx&expires_in=xxx
    const hash = window.location.hash.slice(1)
    const params = new URLSearchParams(hash)
    const accessToken = params.get('access_token')

    if (!accessToken) {
      setError('No access token received. Please try logging in again.')
      return
    }

    // Clear the hash from the URL for security
    window.history.replaceState(null, '', window.location.pathname)

    loginWithToken(accessToken)
      .then(() => navigate('/dashboard', { replace: true }))
      .catch(() => setError('Authentication failed. Please try again.'))
  }, [loginWithToken, navigate])

  if (error) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <p style={styles.errorIcon}>⚠️</p>
          <h2 style={styles.title}>Authentication Error</h2>
          <p style={styles.message}>{error}</p>
          <a href="/login" style={styles.backBtn}>Back to Login</a>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <Spinner size={32} />
        <h2 style={styles.title}>Signing you in…</h2>
        <p style={styles.message}>Completing GitHub authentication</p>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  card: {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-xl)',
    padding: '48px 36px',
    textAlign: 'center',
    maxWidth: '360px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    boxShadow: 'var(--shadow-lg)',
  },
  errorIcon: { fontSize: '32px' },
  title: {
    fontSize: '18px',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  message: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
  },
  backBtn: {
    marginTop: '8px',
    display: 'inline-block',
    padding: '8px 20px',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    fontSize: '13px',
    fontFamily: 'var(--font-ui)',
    cursor: 'pointer',
    textDecoration: 'none',
  },
}
