const BASE     = 'https://bot.cordialexchange.com'
const getInitData = () =>
  window.Telegram?.WebApp?.initData || ''

async function call(path, body = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      initData: getInitData(),
      ...body
    })
  })

  if (!res.ok) {
    const txt = await res.text().catch(() => '')
    throw new Error(`${res.status}: ${txt}`)
  }

  return res.json()
}

// ── Endpoints ─────────────────────────────────────────
export const swiftyEx = {
  // User profile
  me: () =>
    call('/miniapp/me'),

  // All wallet balances
  wallets: () =>
    call('/miniapp/wallets'),

  // Transaction history
  transactions: (page = 1, wallet_type = '') =>
    call('/miniapp/transactions', { page, wallet_type }),

  // Live rates (GET — no initData needed)
  rates: async () => {
    const res = await fetch(`${BASE}/miniapp/rates`)
    if (!res.ok) throw new Error('Rates fetch failed')
    return res.json()
  }
}