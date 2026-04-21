import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { RequireAuth, GuestOnly, NotFoundPage } from './pages/NotFound'

import LoginPage            from './pages/LoginPage'
import AuthCallbackPage     from './pages/AuthCallbackPage'
import DashboardPage        from './pages/dashboard/DashboardPage'
import RepositoryDetailPage from './pages/repository/RepositoryDetailPage'
import ReviewDetailPage     from './pages/review/ReviewDetailPage'
import InstallationsPage    from './pages/installations/InstallationsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
          <Route path="/repositories/:id" element={<RequireAuth><RepositoryDetailPage /></RequireAuth>} />
          <Route path="/reviews/:reviewId" element={<RequireAuth><ReviewDetailPage /></RequireAuth>} />
          <Route path="/installations" element={<RequireAuth><InstallationsPage /></RequireAuth>} />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
