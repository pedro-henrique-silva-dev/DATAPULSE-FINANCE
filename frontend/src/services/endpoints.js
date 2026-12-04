import { apiRequest, buildQueryString } from './api.js';

export const authService = {
  login: (data) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  demo: () => apiRequest('/auth/demo', { method: 'POST' }),
  register: (data) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => apiRequest('/auth/me'),
  updateProfile: (data) => apiRequest('/auth/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  changePassword: (data) => apiRequest('/auth/password', { method: 'PATCH', body: JSON.stringify(data) }),
};

export const analyticsService = {
  getSummary: () => apiRequest('/analytics/summary'),
  getAuditLogs: (params) => apiRequest(`/analytics/audit-logs${buildQueryString(params)}`),
};

export const datasetService = {
  list: () => apiRequest('/datasets'),
  create: (data) => apiRequest('/datasets', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/datasets/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => apiRequest(`/datasets/${id}`, { method: 'DELETE' }),
};

export const recordService = {
  list: (params) => apiRequest(`/records${buildQueryString(params)}`),
  create: (data) => apiRequest('/records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/records/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => apiRequest(`/records/${id}`, { method: 'DELETE' }),
  exportCsv: (params) =>
    apiRequest(`/records/export${buildQueryString(params)}`, { responseType: 'blob' }),
};

export const userService = {
  list: () => apiRequest('/users'),
  create: (data) => apiRequest('/users', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
};

export const marketService = {
  assets: () => apiRequest('/market/assets'),
  latestQuotes: () => apiRequest('/market/quotes/latest'),
  history: (symbol) => apiRequest(`/market/quotes/${encodeURIComponent(symbol)}/history`),
  sync: () => apiRequest('/market/sync', { method: 'POST' }),
  syncHistory: () => apiRequest('/market/sync-history'),
  status: () => apiRequest('/market/market-status'),
};

export const watchlistService = {
  list: () => apiRequest('/watchlists'),
  create: (data) => apiRequest('/watchlists', { method: 'POST', body: JSON.stringify(data) }),
  addAsset: (id, symbol) =>
    apiRequest(`/watchlists/${id}/assets`, { method: 'POST', body: JSON.stringify({ symbol }) }),
  removeAsset: (id, symbol) =>
    apiRequest(`/watchlists/${id}/assets/${encodeURIComponent(symbol)}`, { method: 'DELETE' }),
};

export const portfolioService = {
  list: () => apiRequest('/portfolios'),
  create: (data) => apiRequest('/portfolios', { method: 'POST', body: JSON.stringify(data) }),
  get: (id) => apiRequest(`/portfolios/${id}`),
  addAsset: (id, data) =>
    apiRequest(`/portfolios/${id}/assets`, { method: 'POST', body: JSON.stringify(data) }),
  removeAsset: (id, symbol) =>
    apiRequest(`/portfolios/${id}/assets/${encodeURIComponent(symbol)}`, { method: 'DELETE' }),
};

export const reportService = {
  list: () => apiRequest('/reports'),
  create: (data) => apiRequest('/reports', { method: 'POST', body: JSON.stringify(data) }),
  remove: (id) => apiRequest(`/reports/${id}`, { method: 'DELETE' }),
};
