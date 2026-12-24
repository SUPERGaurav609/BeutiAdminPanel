import { apiRequest } from './apiClient'

export const adminApi = {
  // Dashboard
  getDashboard: async (range = '30D') =>
    (await apiRequest(`/admin/dashboard?range=${encodeURIComponent(range)}`)).data,

  // Categories
  getCategories: async () => (await apiRequest('/admin/categories')).data,
  createCategory: async (body) =>
    (await apiRequest('/admin/categories', { method: 'POST', body })).data,
  updateCategory: async (id, body) =>
    (await apiRequest(`/admin/categories/${id}`, { method: 'PATCH', body })).data,
  deleteCategory: (id) =>
    apiRequest(`/admin/categories/${id}`, { method: 'DELETE' }),

  // Products & Pricing
  getProducts: async () => (await apiRequest('/admin/products')).data,
  getProductById: async (id) => (await apiRequest(`/admin/products/${id}`)).data,
  createProduct: async (body) =>
    (await apiRequest('/admin/products', { method: 'POST', body })).data,
  updateProduct: async (id, body) =>
    (await apiRequest(`/admin/products/${id}`, { method: 'PATCH', body })).data,
  deleteProduct: (id) =>
    apiRequest(`/admin/products/${id}`, { method: 'DELETE' }),

  // Offers
  getOffers: async () => (await apiRequest('/admin/offers')).data,
  createOffer: async (body) =>
    (await apiRequest('/admin/offers', { method: 'POST', body })).data,
  updateOffer: async (id, body) =>
    (await apiRequest(`/admin/offers/${id}`, { method: 'PATCH', body })).data,
  deleteOffer: (id) =>
    apiRequest(`/admin/offers/${id}`, { method: 'DELETE' }),

  // Coupons
  getCoupons: async () => (await apiRequest('/admin/coupons')).data,
  createCoupon: async (body) =>
    (await apiRequest('/admin/coupons', { method: 'POST', body })).data,
  updateCoupon: async (id, body) =>
    (await apiRequest(`/admin/coupons/${id}`, { method: 'PATCH', body })).data,
  deleteCoupon: (id) =>
    apiRequest(`/admin/coupons/${id}`, { method: 'DELETE' }),

  // Orders & Tracking
  getOrders: async () => (await apiRequest('/admin/orders')).data,
  updateOrderStatus: async (id, body) =>
    (await apiRequest(`/admin/orders/${id}/status`, { method: 'PATCH', body })).data,

  // Payments & Transactions
  getPayments: async () => (await apiRequest('/admin/payments')).data,

  // Users / Customers
  getUsers: async () => (await apiRequest('/admin/users')).data,
  toggleUserStatus: async (id) =>
    (await apiRequest(`/admin/users/${id}/status`, { method: 'PATCH' })).data,

  // Complaints
  getComplaints: async () => (await apiRequest('/admin/complaints')).data,
  updateComplaintStatus: async (id, status) =>
    (
      await apiRequest(`/admin/complaints/${id}/status`, {
        method: 'PATCH',
        body: { status },
      })
    ).data,

  // Refunds & Cancellations
  getRefunds: async () => (await apiRequest('/admin/refunds')).data,
  updateRefundStatus: async (id, status) =>
    (
      await apiRequest(`/admin/refunds/${id}/status`, {
        method: 'PATCH',
        body: { status },
      })
    ).data,

  // Push Notifications
  getNotifications: async () => (await apiRequest('/admin/notifications')).data,
  sendNotification: async (body) =>
    (
      await apiRequest('/admin/notifications/send', {
        method: 'POST',
        body,
      })
    ).data,
  deleteNotification: (id) =>
    apiRequest(`/admin/notifications/${id}`, { method: 'DELETE' }),
}
