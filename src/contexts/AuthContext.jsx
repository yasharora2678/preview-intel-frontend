import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authApi } from '../api/auth'
import { setAccessToken, getAccessToken, clearAccessToken } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const fetchUser = useCallback(async () => {
    try {
      const profile = await authApi.getMe()
      setUser(profile)
      setIsAuthenticated(true)
    } catch {
      setUser(null)
      setIsAuthenticated(false)
      clearAccessToken()
    } finally {
      setIsLoading(false)
    }
  }, [])

  // On mount: check if we have a stored token and validate it
  useEffect(() => {
    const token = getAccessToken()
    if (token) {
      fetchUser()
    } else {
      setIsLoading(false)
    }
  }, [fetchUser])

  // Called after OAuth callback returns the access token
  const loginWithToken = useCallback(async (accessToken) => {
    setAccessToken(accessToken)
    await fetchUser()
  }, [fetchUser])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // best effort
    } finally {
      clearAccessToken()
      setUser(null)
      setIsAuthenticated(false)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated, loginWithToken, logout, refetchUser: fetchUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
