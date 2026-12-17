import { detectLang, localizeError } from './i18n';

const API_BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(localizeError(data, detectLang()));
  return data;
}

export const api = {
  get: (p) => request(p),
  post: (p, b) => request(p, { method: 'POST', body: JSON.stringify(b) }),
  put: (p, b) => request(p, { method: 'PUT', body: JSON.stringify(b) }),
  del: (p) => request(p, { method: 'DELETE' }),

  auth: {
    adminLogin: (u, pw) => request('/auth/admin/login', { method: 'POST', body: JSON.stringify({ username: u, password: pw }) }),
    cafeLogin: (e, pw) => request('/auth/cafe/login', { method: 'POST', body: JSON.stringify({ email: e, password: pw }) }),
    cafeRegister: (d) => request('/auth/cafe/register', { method: 'POST', body: JSON.stringify(d) }),
  },

  regions: () => request('/regions'),
  stats: () => request('/stats'),
  info: () => request('/tournament/info'),
  updateInfo: (d) => request('/tournament/info', { method: 'PUT', body: JSON.stringify(d) }),

  cafes: {
    list: () => request('/cafes'),
    get: (slug) => request(`/cafes/${slug}`),
    toggle: (id) => request(`/cafes/${id}/toggle`, { method: 'PUT' }),
  },

  teams: {
    list: (q = {}) => { const s = new URLSearchParams(q).toString(); return request(`/teams?${s}`); },
    get: (slug) => request(`/teams/${slug}`),
    create: (d) => request('/teams', { method: 'POST', body: JSON.stringify(d) }),
    updateStatus: (id, st) => request(`/teams/${id}/status`, { method: 'PUT', body: JSON.stringify({ status: st }) }),
  },

  players: {
    list: (q = {}) => { const s = new URLSearchParams(q).toString(); return request(`/players?${s}`); },
    get: (id) => request(`/players/${id}`),
    update: (id, d) => request(`/players/${id}`, { method: 'PUT', body: JSON.stringify(d) }),
  },

  stages: {
    list: () => request('/stages'),
    create: (d) => request('/stages', { method: 'POST', body: JSON.stringify(d) }),
    activate: (id) => request(`/stages/${id}/activate`, { method: 'PUT' }),
    generateBracket: (id) => request(`/stages/${id}/generate-bracket`, { method: 'POST' }),
  },

  matches: {
    list: (q = {}) => { const s = new URLSearchParams(q).toString(); return request(`/matches?${s}`); },
    start: (id) => request(`/matches/${id}/start`, { method: 'PUT' }),
    score: (id, s1, s2) => request(`/matches/${id}/score`, { method: 'PUT', body: JSON.stringify({ team1Score: s1, team2Score: s2 }) }),
  },

  bracket: (stageId) => request(`/bracket/${stageId}`),
  standings: () => request('/standings'),

  news: {
    list: () => request('/news'),
    create: (d) => request('/news', { method: 'POST', body: JSON.stringify(d) }),
  },

  schedule: {
    list: () => request('/schedule'),
    create: (d) => request('/schedule', { method: 'POST', body: JSON.stringify(d) }),
  },

  hallOfFame: {
    list: (season) => request(`/hall-of-fame${season ? `?season=${season}` : ''}`),
    create: (d) => request('/hall-of-fame', { method: 'POST', body: JSON.stringify(d) }),
  },
};
