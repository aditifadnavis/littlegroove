const TOKEN_KEY = 'lg_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(getToken() && { Authorization: `Bearer ${getToken()}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong. Please try again.');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),
  sessions: () => request('/sessions'),
  addSession: (b) => request('/sessions', { method: 'POST', body: b }),
  updateSession: (id, b) => request(`/sessions/${id}`, { method: 'PATCH', body: b }),
  deleteSession: (id) => request(`/sessions/${id}`, { method: 'DELETE' }),
  completeSession: (id) => request(`/sessions/${id}/complete`, { method: 'POST' }),
  garden: () => request('/garden'),
  stats: () => request('/stats'),
};
