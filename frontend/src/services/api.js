import axios from 'axios'

// ── SwiftyEx real API base ────────────────────────────
const SWIFTYEX_BASE = 'https://bot.cordialexchange.com'
const OUR_BASE      = import.meta.env.VITE_API_URL
                      || 'http://localhost:5265'

// ── Get Telegram initData ─────────────────────────────
const getInitData = () =>
  window.Telegram?.WebApp?.initData || ''

// ── Our backend API (rules, AI) ───────────────────────
const api = axios.create({
  baseURL: OUR_BASE,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(config => {
  const initData = getInitData()
  if (initData) {
    config.headers['X-Init-Data'] = initData
  }
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    console.error('API Error:', err.response?.data
      || err.message)
    return Promise.reject(err)
  }
)

// ── SwiftyEx direct API (wallets, rates, txns) ────────
const swiftyEx = axios.create({
  baseURL: SWIFTYEX_BASE,
  headers: { 'Content-Type': 'application/json' },
})

// Every SwiftyEx POST includes initData in body
const swiftyPost = (path, body = {}) =>
  swiftyEx.post(path, {
    initData: getInitData(),
    ...body
  })

const swiftyGet = (path) =>
  swiftyEx.get(path)

// ══════════════════════════════════════════════════════
// OUR BACKEND — Users & Rules
// ══════════════════════════════════════════════════════
export const userApi = {
  register: (firstName, username) =>
    api.post('/api/users/register', { firstName, username }),
  getMe: () => api.get('/api/users/me'),
}

export const rulesApi = {
  getAll:  ()           => api.get('/api/rules'),
  getOne:  (id)         => api.get(`/api/rules/${id}`),
  create:  (rule)       => api.post('/api/rules', rule),
  update:  (id, rule)   => api.put(`/api/rules/${id}`, rule),
  toggle:  (id)         => api.patch(`/api/rules/${id}/toggle`),
  delete:  (id)         => api.delete(`/api/rules/${id}`),
}

export const aiApi = {
  suggest:  (goal)        =>
    api.post('/api/ai/suggest', { goal }),
  activate: (suggestions) =>
    api.post('/api/ai/activate', { suggestions }),
}

// ══════════════════════════════════════════════════════
// SWIFTYEX DIRECT API
// ══════════════════════════════════════════════════════
export const swiftyExApi = {

  // ── Public — no initData needed ───────────────────
  getRates: () =>
    swiftyGet('/miniapp/rates'),

  // ── Authenticated ─────────────────────────────────
  getMe: () =>
    swiftyPost('/miniapp/me'),

  getWallets: () =>
    swiftyPost('/miniapp/wallets'),

  getTransactions: (page = 1, walletType = '') =>
    swiftyPost('/miniapp/transactions', {
      page,
      wallet_type: walletType
    }),
}

export const notificationsApi = {
  getRecent: (days = 7) =>
    api.get('/api/notifications', { params: { days } }),
}
export const chatApi = {
  send: (message, history = []) =>
    api.post('/api/chat', { message, history }),
}

export const streakApi = {
  recordOpen: () => api.post('/api/streak/open'),
  getStreak:  () => api.get('/api/streak'),
}
export default api

