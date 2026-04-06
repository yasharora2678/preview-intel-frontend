import apiClient from './client'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export const authApi = {
  // Redirect to GitHub OAuth — just build the URL, don't call axios
  getGithubLoginUrl() {
    return `${API_BASE}/api/v1/auth/github`
  },

  async getMe() {
    const { data } = await apiClient.get('/v1/auth/me')
    return data.data
  },

  async refresh() {
    const { data } = await apiClient.post('/v1/auth/refresh')
    return data.data
  },

  async logout() {
    await apiClient.delete('/v1/auth/logout')
  },
}
