import apiClient from './client'

export const installationsApi = {
  async getAll() {
    const { data } = await apiClient.get('/v1/installations')
    return data
  },

  async addApiKey(installationId, apiKey, provider) {
    const { data } = await apiClient.patch(
      `/v1/installations/${installationId}/api-key`,
      { apiKey, provider }
    )
    return data.data
  },
}
