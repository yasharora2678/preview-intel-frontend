import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { PageLoader } from '../components/common/UI'

// ─── 404 Page ────────────────────────────────────────────────────
export function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      textAlign: 'center',
      padding: '24px',
    }}>
      <p style={{ fontSize: '64px', fontFamily: 'var(--font-mono)', fontWeight: '700', color: 'var(--border-strong)' }}>404</p>
      <h1 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)' }}>Page not found</h1>
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '360px' }}>
        The page you're looking for doesn't exist or you don't have permission to access it.
      </p>
      <a
        href="/dashboard"
        style={{
          marginTop: '8px',
          display: 'inline-block',
          padding: '8px 20px',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-primary)',
          fontSize: '13px',
          fontFamily: 'var(--font-ui)',
          textDecoration: 'none',
        }}
      >
        Go to Dashboard
      </a>
    </div>
  )
}

// ─── Protected Route ─────────────────────────────────────────────
export function RequireAuth({ children }) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <PageLoader />
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />
  return children
}

// ─── Guest Route (redirect to dashboard if already logged in) ────
export function GuestOnly({ children }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <PageLoader />
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return children
}
