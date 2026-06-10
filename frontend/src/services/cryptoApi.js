import axios from 'axios'

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3'

// ── Supported coins ───────────────────────────────────
const COIN_IDS = [
  'bitcoin',
  'ethereum',
  'tether',
  'binancecoin',
  'solana',
  'ripple',
  'cardano',
  'dogecoin',
  'tron',
  'avalanche-2',
  'chainlink',
  'polygon',
  'litecoin',
  'shiba-inu',
  'uniswap',
]

// ── Symbol map ────────────────────────────────────────
export const COIN_SYMBOLS = {
  'bitcoin':      'BTC',
  'ethereum':     'ETH',
  'tether':       'USDT',
  'binancecoin':  'BNB',
  'solana':       'SOL',
  'ripple':       'XRP',
  'cardano':      'ADA',
  'dogecoin':     'DOGE',
  'tron':         'TRX',
  'avalanche-2':  'AVAX',
  'chainlink':    'LINK',
  'polygon':      'MATIC',
  'litecoin':     'LTC',
  'shiba-inu':    'SHIB',
  'uniswap':      'UNI',
}

// ── Fetch live prices ─────────────────────────────────
export const fetchLivePrices = async () => {
  const response = await axios.get(
    `${COINGECKO_BASE}/coins/markets`,
    {
      params: {
        vs_currency:           'usd',
        ids:                   COIN_IDS.join(','),
        order:                 'market_cap_desc',
        per_page:              15,
        page:                  1,
        sparkline:             false,
        price_change_percentage: '24h',
      }
    }
  )

  // Add NGN rate (USDT rate * USD price)
  // Using a fixed NGN/USD rate — replace with live later
  const NGN_PER_USD = 1600

  return response.data.map(coin => ({
    id:        coin.id,
    symbol:    coin.symbol.toUpperCase(),
    name:      coin.name,
    image:     coin.image,
    price:     coin.current_price,
    change:    coin.price_change_percentage_24h?.toFixed(2) || 0,
    marketCap: coin.market_cap,
    volume:    coin.total_volume,
    ngnRate:   Math.round(coin.current_price * NGN_PER_USD),
  }))
}

// ── Fetch single coin ─────────────────────────────────
export const fetchCoinPrice = async (coinId) => {
  const response = await axios.get(
    `${COINGECKO_BASE}/simple/price`,
    {
      params: {
        ids:                   coinId,
        vs_currencies:         'usd',
        include_24hr_change:   true,
      }
    }
  )
  return response.data[coinId]
}

const SWIFTYEX_BASE = import.meta.env.VITE_SWIFTYEX_URL
  || 'https://bot.cordialexchange.com'

const getInitData = () =>
  window.Telegram?.WebApp?.initData || ''

// ── SwiftyEx API helper ───────────────────────────────
const swiftyApi = async (path, body = {}) => {
  const res = await fetch(`${SWIFTYEX_BASE}${path}`, {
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

// ── SwiftyEx endpoints ────────────────────────────────
export const getSwiftyProfile = () =>
  swiftyApi('/miniapp/me')

export const getSwiftyWallets = () =>
  swiftyApi('/miniapp/wallets')

export const getSwiftyTransactions = (
  page = 1,
  wallet_type = ''
) =>
  swiftyApi('/miniapp/transactions', { page, wallet_type })

export const getSwiftyRates = () =>
  fetch(`${SWIFTYEX_BASE}/miniapp/rates`)
    .then(r => r.json())