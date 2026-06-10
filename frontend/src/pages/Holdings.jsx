import { useEffect, useState, useCallback } from 'react'
import {
  RefreshCw, TrendingUp, TrendingDown,
  ArrowUpRight, ArrowDownLeft, Clock
} from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  getSwiftyWallets,
  getSwiftyTransactions,
  fetchLivePrices
} from '../services/cryptoApi'

// ── Coin images ───────────────────────────────────────
const COIN_IMAGES = {
  BTC:    'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
  ETH:    'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  USDT:   'https://assets.coingecko.com/coins/images/325/small/Tether.png',
  BNB:    'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png',
  SOL:    'https://assets.coingecko.com/coins/images/4128/small/solana.png',
  XRP:    'https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png',
  NAIRA:  '🇳🇬',
}

// ── Wallet Card ───────────────────────────────────────
function WalletCard({ wallet, prices, ngnRate }) {
  const symbol    = wallet.wallet_type?.toUpperCase()
  const coinImage = COIN_IMAGES[symbol]
  const isNaira   = symbol === 'NAIRA'

  // Find live price for this coin
  const livePrice = prices.find(
    p => p.symbol === symbol)

  const usdValue = isNaira
    ? wallet.balance / ngnRate
    : (livePrice?.price || 0) * wallet.balance

  const ngnValue = isNaira
    ? wallet.balance
    : usdValue * ngnRate

  const change = livePrice?.change || 0
  const isPositive = parseFloat(change) >= 0

  return (
    <div className="bg-card border border-card2
                    rounded-2xl p-4 transition-all
                    active:scale-98">
      <div className="flex items-center justify-between">

        {/* Left — coin info */}
        <div className="flex items-center gap-3">
          {typeof coinImage === 'string'
            && coinImage.startsWith('http')
            ? (
              <img
                src={coinImage}
                alt={symbol}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className="w-10 h-10 rounded-full
                              bg-card2 flex items-center
                              justify-center text-xl">
                {coinImage || '🪙'}
              </div>
            )}
          <div>
            <p className="text-white font-bold">
              {symbol}
            </p>
            <p className="text-muted text-xs">
              {wallet.blockchain || 'SwiftyEx'}
            </p>
          </div>
        </div>

        {/* Right — balance */}
        <div className="text-right">
          <p className="text-white font-bold">
            {isNaira
              ? `₦${Number(wallet.balance)
                  .toLocaleString()}`
              : `${Number(wallet.balance)
                  .toFixed(6)} ${symbol}`}
          </p>
          <p className="text-muted text-xs">
            ≈ ₦{Math.round(ngnValue).toLocaleString()}
          </p>
          {!isNaira && livePrice && (
            <div className={`flex items-center gap-1
                             justify-end mt-0.5
              ${isPositive
                ? 'text-primary'
                : 'text-danger'}`}>
              {isPositive
                ? <TrendingUp size={10} />
                : <TrendingDown size={10} />}
              <span className="text-xs">
                {isPositive ? '+' : ''}{change}%
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Deposit address */}
      {wallet.deposit_address && (
        <div className="mt-3 pt-3 border-t border-card2">
          <p className="text-muted text-xs mb-1">
            DEPOSIT ADDRESS
          </p>
          <p className="text-white text-xs font-mono
                        truncate bg-bg rounded-lg
                        px-3 py-2">
            {wallet.deposit_address}
          </p>
        </div>
      )}
    </div>
  )
}

// ── Transaction Item ──────────────────────────────────
function TxItem({ tx }) {
  const isCredit = tx.type === 'credit'
    || tx.type === 'deposit'
    || tx.type === 'buy'

  return (
    <div className="flex items-center gap-3 py-3
                    border-b border-card2 last:border-0">
      <div className={`w-9 h-9 rounded-full flex items-center
                       justify-center flex-shrink-0
        ${isCredit
          ? 'bg-primary/10'
          : 'bg-danger/10'}`}>
        {isCredit
          ? <ArrowDownLeft size={16} className="text-primary" />
          : <ArrowUpRight size={16} className="text-danger" />}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-medium
                      capitalize">
          {tx.type || 'Transaction'}
        </p>
        <div className="flex items-center gap-1 mt-0.5">
          <Clock size={10} className="text-muted" />
          <p className="text-muted text-xs">
            {tx.created_at
              ? new Date(tx.created_at)
                  .toLocaleDateString()
              : 'Recently'}
          </p>
        </div>
      </div>

      <div className="text-right">
        <p className={`font-bold text-sm
          ${isCredit ? 'text-primary' : 'text-danger'}`}>
          {isCredit ? '+' : '-'}
          {Number(tx.amount).toLocaleString()}
        </p>
        <p className="text-muted text-xs uppercase">
          {tx.currency}
        </p>
      </div>
    </div>
  )
}

export default function Holdings({ toast }) {
  const [wallets, setWallets]   = useState([])
  const [txs, setTxs]           = useState([])
  const [prices, setPrices]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [txLoading, setTxLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [ngnRate, setNgnRate]   = useState(1600)
  const [totalNgn, setTotalNgn] = useState(0)
  const [activeTab, setActiveTab] = useState('wallets')

  const loadData = useCallback(async () => {
    try {
      // Load prices and wallets in parallel
      const [priceData, walletData] = await Promise.all([
        fetchLivePrices().catch(() => []),
        getSwiftyWallets().catch(() => ({ wallets: [] }))
      ])

      setPrices(priceData)

      // Get NGN/USD rate from USDT price
      const usdt = priceData.find(p => p.symbol === 'USDT')
      const rate = usdt?.ngnRate || 1600
      setNgnRate(rate)

      // Handle wallets response
      const walletList = Array.isArray(walletData)
        ? walletData
        : walletData?.wallets || []

      setWallets(walletList)

      // Calculate total portfolio in NGN
      let total = 0
      walletList.forEach(w => {
        const sym = w.wallet_type?.toUpperCase()
        if (sym === 'NAIRA') {
          total += Number(w.balance)
        } else {
          const livePrice = priceData.find(
            p => p.symbol === sym)
          if (livePrice) {
            total += livePrice.price
              * Number(w.balance) * rate
          }
        }
      })
      setTotalNgn(total)

    } catch {
      toast?.error('Failed to load holdings.')
    } finally {
      setLoading(false)
    }
  }, [toast])

  const loadTransactions = useCallback(async () => {
    try {
      setTxLoading(true)
      const data = await getSwiftyTransactions()
      const txList = Array.isArray(data)
        ? data
        : data?.transactions || []
      setTxs(txList)
    } catch {
      // Silently fail for transactions
    } finally {
      setTxLoading(false)
    }
  }, [])

  useEffect(() => {
    const load = async () => {
      await loadData()
      await loadTransactions()
    }

    load()
  }, [loadData, loadTransactions])

  const handleRefresh = async () => {
    setRefreshing(true)
    await Promise.all([loadData(), loadTransactions()])
    setRefreshing(false)
    toast?.success('Holdings refreshed!')
  }

  return (
    <div className="min-h-screen bg-bg px-4 pt-6 pb-4">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-muted text-xs">
            SwiftyEx Portfolio
          </p>
          <h1 className="text-white text-2xl font-black">
            Holdings
          </h1>
        </div>
        <button
          onClick={handleRefresh}
          className="w-9 h-9 rounded-xl bg-card border
                     border-card2 flex items-center
                     justify-center">
          <RefreshCw
            size={15}
            className={`text-muted
              ${refreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      {/* Total Portfolio Card */}
      <div className="bg-gradient-to-br from-primary/20
                      via-card to-purple/20 border
                      border-primary/20 rounded-3xl
                      p-6 mb-6 relative overflow-hidden">

        {/* Background glow */}
        <div className="absolute top-0 right-0 w-32 h-32
                        rounded-full bg-primary/10
                        blur-2xl" />

        <p className="text-muted text-xs font-medium mb-1">
          TOTAL PORTFOLIO VALUE
        </p>
        <p className="text-white text-4xl font-black mb-1">
          {loading
            ? '...'
            : `₦${Math.round(totalNgn)
                .toLocaleString()}`}
        </p>
        <p className="text-primary text-sm">
          SwiftyEx Wallet
        </p>

        {/* Mini stats */}
        <div className="flex gap-4 mt-4 pt-4
                        border-t border-white/10">
          <div>
            <p className="text-muted text-xs">Assets</p>
            <p className="text-white font-bold">
              {wallets.length}
            </p>
          </div>
          <div>
            <p className="text-muted text-xs">
              NGN/USDT
            </p>
            <p className="text-white font-bold">
              ₦{ngnRate.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-muted text-xs">
              Transactions
            </p>
            <p className="text-white font-bold">
              {txs.length}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 bg-card
                      border border-card2 rounded-2xl p-1">
        {['wallets', 'activity'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 rounded-xl text-sm
                        font-bold capitalize transition-all
              ${activeTab === tab
                ? 'bg-primary text-bg'
                : 'text-muted'}`}>
            {tab === 'wallets'
              ? '💼 Wallets'
              : '📋 Activity'}
          </button>
        ))}
      </div>

      {/* Wallets Tab */}
      {activeTab === 'wallets' && (
        <>
          {loading && (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          )}

          {!loading && wallets.length === 0 && (
            <div className="flex flex-col items-center
                            justify-center py-16 gap-3">
              <div className="text-5xl">💼</div>
              <p className="text-white font-bold">
                No wallets found
              </p>
              <p className="text-muted text-sm text-center">
                Open SwiftyEx bot to create your wallet
              </p>
            </div>
          )}

          {!loading && wallets.length > 0 && (
            <div className="flex flex-col gap-3">
              {wallets.map((wallet, i) => (
                <WalletCard
                  key={i}
                  wallet={wallet}
                  prices={prices}
                  ngnRate={ngnRate}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Activity Tab */}
      {activeTab === 'activity' && (
        <>
          {txLoading && (
            <div className="flex justify-center py-12">
              <LoadingSpinner />
            </div>
          )}

          {!txLoading && txs.length === 0 && (
            <div className="flex flex-col items-center
                            justify-center py-16 gap-3">
              <div className="text-5xl">📋</div>
              <p className="text-white font-bold">
                No transactions yet
              </p>
              <p className="text-muted text-sm">
                Your activity will appear here
              </p>
            </div>
          )}

          {!txLoading && txs.length > 0 && (
            <div className="bg-card border border-card2
                            rounded-2xl px-4">
              {txs.map((tx, i) => (
                <TxItem key={i} tx={tx} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}