import apiClient from './client'

export const repositoriesApi = {
  async getAll() {
    const { data } = await apiClient.get('/v1/repositories')
    return data
  },

  async getOne(id) {
    const { data } = await apiClient.get(`/v1/repositories/${id}`)
    return data.data
  },

  async getSummary(id) {
    const { data } = await apiClient.get(`/v1/repositories/${id}/summary`)
    return data.data
  },

  async updateSettings(id, settings) {
    const { data } = await apiClient.patch(`/v1/repositories/${id}/settings`, settings)
    return data.data
  },

  async enable(id) {
    const { data } = await apiClient.post(`/v1/repositories/${id}/enable`)
    return data.data
  },

  async disable(id) {
    const { data } = await apiClient.post(`/v1/repositories/${id}/disable`)
    return data.data
  },

  async getPullRequests(id, { page = 1, limit = 20 } = {}) {
    const { data } = await apiClient.get(`/v1/repositories/${id}/pull-requests`, {
      params: { page, limit },
    })
    return data
  },

  async getReviews(repoId, { page = 1, limit = 20, author, minScore, maxScore } = {}) {
    const { data } = await apiClient.get(`/v1/repositories/${repoId}/reviews`, {
      params: { page, limit, author, minScore, maxScore },
    })
    return data
  },

  async getScoreTrend(id, period = '30d') {
    const { data } = await apiClient.get(`/v1/repositories/${id}/analytics/score-trend`, {
      params: { period },
    })
    return data.data
  },

  async getIssueDistribution(id) {
    const { data } = await apiClient.get(`/v1/repositories/${id}/analytics/issue-distribution`)
    return data.data
  },

  async getAuthorStats(id) {
    const { data } = await apiClient.get(`/v1/repositories/${id}/analytics/author-stats`)
    return data.data
  },
}
