import { detectLang, localizeError, translate } from './i18n';

const API_BASE = '/api';
const BACKOFF_MS = [600, 1200, 2400];
const MAX_IN_FLIGHT = 2;

let inFlight = 0;
const waiters = [];

function sleep(ms) {
  return new Promise((resolve) => { setTimeout(resolve, ms); });
}

function busyMessage() {
  return translate(detectLang(), 'error.busy');
}

function retryDelay(res, attempt) {
  const header = res && res.headers ? res.headers.get('Retry-After') : '';
  if (header) {
    const seconds = Number(header);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
    const when = Date.parse(header);
    if (!Number.isNaN(when)) return Math.max(0, when - Date.now());
  }
  return BACKOFF_MS[attempt] || BACKOFF_MS[BACKOFF_MS.length - 1];
}

function schedule(task) {
  return new Promise((resolve, reject) => {
    const start = () => {
      inFlight += 1;
      task().then(resolve, reject).finally(() => {
        inFlight -= 1;
        const next = waiters.shift();
        if (next) next();
      });
    };
    if (inFlight < MAX_IN_FLIGHT) start();
    else waiters.push(start);
  });
}

async function readJson(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function once(path, options) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await readJson(res);
  return { res, data };
}

async function attempt(path, options) {
  let lastStatus = 0;
  for (let attemptNo = 0; attemptNo < BACKOFF_MS.length; attemptNo += 1) {
    let res;
    let data;
    try {
      ({ res, data } = await once(path, options));
    } catch {
      lastStatus = 0;
      if (attemptNo < BACKOFF_MS.length - 1) {
        await sleep(BACKOFF_MS[attemptNo]);
        continue;
      }
      throw new Error(busyMessage());
    }
    lastStatus = res.status;
    if (res.status === 429 || res.status === 503) {
      if (attemptNo < BACKOFF_MS.length - 1) {
        await sleep(retryDelay(res, attemptNo));
        continue;
      }
      throw new Error(busyMessage());
    }
    if (data === null) throw new Error(busyMessage());
    if (!res.ok) throw new Error(localizeError(data, detectLang()));
    return data;
  }
  if (lastStatus === 429 || lastStatus === 503) throw new Error(busyMessage());
  throw new Error(busyMessage());
}

function request(path, options = {}) {
  return schedule(() => attempt(path, options));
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
