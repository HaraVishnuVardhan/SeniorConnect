const API_ROOT = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem('seniorconnect_token');
  const response = await fetch(`${API_ROOT}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(payload.message || 'Something went wrong. Please try again.', response.status);
  }
  return payload;
}

export const api = {
  auth: {
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (details) => request('/auth/register', { method: 'POST', body: JSON.stringify(details) }),
    me: () => request('/auth/me')
  },
  users: {
    dashboard: () => request('/users/dashboard'),
    directory: (query = '') => request(`/users/directory${query}`),
    updateMe: (payload) => request('/users/me', { method: 'PATCH', body: JSON.stringify(payload) })
  },
  dashboard: () => request('/users/dashboard'),
  connections: {
    list: () => request('/connections'),
    request: (recipientId) => request(`/connections/${recipientId}/request`, { method: 'POST' }),
    respond: (id, action) => request(`/connections/${id}`, { method: 'PATCH', body: JSON.stringify({ action }) })
  },
  doubts: {
    list: () => request('/doubts'),
    create: (payload) => request('/doubts', { method: 'POST', body: JSON.stringify(payload) }),
    detail: (id) => request(`/doubts/${id}`),
    vote: (id) => request(`/doubts/${id}/vote`, { method: 'POST' }),
    answer: (id, body) => request(`/doubts/${id}/answers`, { method: 'POST', body: JSON.stringify({ body }) })
  },
  resources: {
    list: () => request('/resources'),
    upload: (form) => request('/resources', { method: 'POST', body: form }),
    save: (id) => request(`/resources/${id}/save`, { method: 'POST' })
  },
  messages: {
    list: () => request('/messages'),
    thread: (userId) => request(`/messages/${userId}`),
    send: (userId, body) => request(`/messages/${userId}`, { method: 'POST', body: JSON.stringify({ body }) })
  },
  ai: {
    assistContext: (query) => request('/ai/assist-context', { method: 'POST', body: JSON.stringify({ query }) })
  },
};
