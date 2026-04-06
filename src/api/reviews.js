import apiClient from './client'

export const reviewsApi = {
  async getDetail(reviewId) {
    const { data } = await apiClient.get(`/v1/reviews/${reviewId}`)
    return data.data
  },

  async triggerRereview(reviewId) {
    const { data } = await apiClient.post(`/v1/reviews/${reviewId}/rereview`)
    return data.data
  },

  async getPullRequestReviews(prId) {
    const { data } = await apiClient.get(`/v1/pull-requests/${prId}/reviews`)
    return data
  },
}
