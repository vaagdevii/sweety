import { api, unwrap } from './client'

/** Every API call in one place, so components never build URLs themselves. */

export const authApi = {
  register: (body) => api.post('/auth/register', body).then((r) => r.data),
  login: (body) => api.post('/auth/login', body).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data.user),
}

export const readingsApi = {
  forDay: (date) => unwrap(api.get('/readings', { params: { date, limit: 4 } })),
  page: ({ page, limit, from, to }) => api.get('/readings', { params: { page, limit, from, to } }).then((r) => r.data),
  create: (body) => unwrap(api.post('/readings', body)),
  update: (id, body) => unwrap(api.patch(`/readings/${id}`, body)),
  remove: (id) => api.delete(`/readings/${id}`),
}

export const reportsApi = {
  summary: (date) => unwrap(api.get('/reports', { params: { date } })),
  trend: (month) => unwrap(api.get('/reports/trend', { params: { month } })),
  insights: (date) => unwrap(api.get('/reports/insights', { params: { date } })),
}

export const learnApi = {
  topic: (key) => unwrap(api.get(`/learn/${key}`)),
}

export const doctorApi = {
  patients: () => unwrap(api.get('/doctor/patients')),
  summary: (patientId, date) => unwrap(api.get(`/doctor/patients/${patientId}/reports`, { params: { date } })),
  trend: (patientId, month) => unwrap(api.get(`/doctor/patients/${patientId}/trend`, { params: { month } })),
  insights: (patientId, date) => unwrap(api.get(`/doctor/patients/${patientId}/insights`, { params: { date } })),
}
