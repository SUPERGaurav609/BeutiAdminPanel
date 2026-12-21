import { apiRequest } from './apiClient'

export async function loginAdmin(credentials) {
  const res = await apiRequest('/admin/auth/login', {
    method: 'POST',
    body: credentials,
    auth: false,
  })
  return res.data
}

export async function fetchAdminProfile() {
  const res = await apiRequest('/admin/auth/profile')
  return res.data.admin
}

export async function updateAdminProfile(data) {
  const res = await apiRequest('/admin/auth/profile', {
    method: 'PUT',
    body: data,
  })
  return res.data.admin
}

export async function changeAdminPassword(data) {
  const res = await apiRequest('/admin/auth/change-password', {
    method: 'PUT',
    body: data,
  })
  return res.data
}
