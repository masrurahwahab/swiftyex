import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Sparkles, Zap, Activity,
  TrendingUp, TrendingDown, RefreshCw,
  AlertCircle
} from 'lucide-react'
import RuleCard from '../components/RuleCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { rulesApi } from '../services/api'
import { fetchLivePrices } from '../services/cryptoApi'
import { notificationsApi } from '../services/api'
import { Bell } from 'lucide-react'
import StreakCard from '../components/StreakCard'
// ── Price Ticker Card ─────────────────────────────────
function PriceTicker({ coin }) {
  const isPositive = parseFloat(coin.change) >= 0

  return (
    <div className="flex-shrink-0 bg-card border border-card2
                    rounded-2xl p-3 w-36 active:scale-95
                    transition-all cursor-pointer">
      <div className="flex items-center gap-2 mb-2">
        <img
          src={coin.image}
          alt={coin.symbol}
          className="w-6 h-6 rounded-full"
        />
        <div>
          <p className="text-white text-xs font-bold">
            {coin.symbol}
          </p>
          <p className="text-muted text-xs truncate w-16">
            {coin.name}
          </p>
        </div>
      </div>

      <p className="text-white text-sm font-bold">
        ${coin.price < 1
          ? coin.price.toFixed(5)
          : coin.price.toLocaleString()}
      </p>

      <div className={`flex items-center gap-1 mt-1
        ${isPositive ? 'text-primary' : 'text-danger'}`}>
        {isPositive
          ? <TrendingUp size={10} />
          : <TrendingDown size={10} />}
        <span className="text-xs font-medium">
          {isPositive ? '+' : ''}{coin.change}%
        </span>
      </div>

      <p className="text-muted text-xs mt-1">
        ₦{coin.ngnRate.toLocaleString()}
      </p>
    </div>
  )
}

// ── NGN Rate Banner ───────────────────────────────────
function RateBanner({ usdtRate }) {
  return (
    <div className="bg-gradient-to-r from-primary/20
                    to-purple/20 border border-primary/30
                    rounded-2xl p-4 mb-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted text-xs font-medium">
            USDT / NGN RATE
          </p>
          <p className="text-white text-2xl font-black mt-0.5">
            ₦{usdtRate.toLocaleString()}
            <span className="text-primary text-sm
                             font-medium ml-2">
              /USDT
            </span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-muted text-xs">SwiftyEx</p>
          <div className="flex items-center gap-1
                          justify-end mt-1">
            <TrendingUp size={14} className="text-primary" />
            <p className="text-primary font-bold text-sm">
              Live
            </p>
          </div>
          <p className="text-muted text-xs mt-1">
            Buy: ₦{(usdtRate + 10).toLocaleString()} ·
            Sell: ₦{(usdtRate - 10).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  )
}


export default function Dashboard({ user }) {
  const navigate              = useNavigate()
  const [rules, setRules]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [prices, setPrices]   = useState([])
  const [pricesLoading, setPricesLoading] = useState(true)
  const [pricesError, setPricesError]     = useState(false)
  const [refreshing, setRefreshing]       = useState(false)
  const [usdtRate, setUsdtRate]           = useState(1600)
  const [notifCount, setNotifCount]       = useState(0)

  const fetchRules = useCallback(async () => {
    try {
      setLoading(true)
      const response = await rulesApi.getAll()
      setRules(response.data)
    } catch {
      setError('Failed to load rules.')
    } finally {
      setLoading(false)
    }
  }, [])
  
  const loadNotifications = useCallback(async () => {
    try {
      const res = await notificationsApi.getRecent(7)
      setNotifCount(res.data.filter(n => n.success).length)
    } catch {
      // Silent fail
    }
  }, [])

  // Initial load
  useEffect(() => {
    const load = async () => {
      await fetchRules()
      await loadNotifications()
    }

    load()
  }, [fetchRules, loadNotifications])

  const loadPrices = useCallback(async () => {
    try {
      setPricesLoading(true)
      setPricesError(false)
      const data = await fetchLivePrices()
      setPrices(data)

      // Update USDT NGN rate from live data
      const usdt = data.find(c => c.symbol === 'USDT')
      if (usdt) setUsdtRate(usdt.ngnRate)
    } catch {
      setPricesError(true)
    } finally {
      setPricesLoading(false)
    }
  }, [])

  

  useEffect(() => {
    Promise.resolve().then(loadPrices)
    // Refresh prices every 60 seconds
    const interval = setInterval(loadPrices, 60000)
    return () => clearInterval(interval)
  }, [loadPrices])

  const handleRefresh = async () => {
    setRefreshing(true)
    await Promise.all([fetchRules(), loadPrices()])
    setRefreshing(false)
  }

  const handleToggle = async (id) => {
    try {
      await rulesApi.toggle(id)
      setRules(prev => prev.map(r =>
        r.id === id ? { ...r, isActive: !r.isActive } : r
      ))
    } catch {
      console.error('Toggle failed')
    }
  }

  const handleDelete = async (id) => {
    try {
      await rulesApi.delete(id)
      setRules(prev => prev.filter(r => r.id !== id))
    } catch {
      console.error('Delete failed')
    }
  }

  const activeRules   = rules.filter(r => r.isActive).length
  const totalRules    = rules.length
  const totalTriggers = rules.reduce(
    (sum, r) => sum + r.timesTriggered, 0)

  return (
    <div className="min-h-screen bg-bg px-4 pt-6 pb-4">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-muted text-xs">Welcome back,</p>
          <h1 className="text-white text-2xl font-black">
            {user?.firstName || 'Trader'} 👋
          </h1>
        </div>
        <div className="flex items-center gap-2">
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
          <div className="w-9 h-9 rounded-xl bg-primary/20
                          flex items-center justify-center">
            <Zap size={18} className="text-primary" />
          </div>
          <button className="relative w-9 h-9 rounded-xl bg-card
                   border border-card2 flex items-center
                   justify-center">
                    <Bell size={16} className="text-muted" />
                    {notifCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-4 h-4
                                      rounded-full bg-primary flex items-center
                                      justify-center">
                        <span className="text-bg text-xs font-bold">
                          {notifCount > 9 ? '9+' : notifCount}
                        </span>
                      </div>
                    )}
                  </button>
        </div>
      </div>
      
     
{/* Streak */}
<StreakCard />


      {/* NGN Rate Banner */}
      <RateBanner usdtRate={usdtRate} />
      
      {/* Live Prices */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-muted text-xs font-medium">
            LIVE PRICES
          </p>
          {!pricesLoading && !pricesError && (
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full
                              bg-primary animate-pulse" />
              <p className="text-primary text-xs">
                CoinGecko
              </p>
            </div>
          )}
        </div>

        {/* Prices loading */}
        {pricesLoading && (
          <div className="flex gap-3 overflow-x-hidden">
            {[...Array(4)].map((_, i) => (
              <div key={i}
                className="flex-shrink-0 bg-card border
                           border-card2 rounded-2xl p-3
                           w-36 h-28 animate-pulse" />
            ))}
          </div>
        )}

        {/* Prices error */}
        {pricesError && !pricesLoading && (
          <div className="flex items-center gap-2
                          bg-card border border-card2
                          rounded-2xl p-3">
            <AlertCircle size={16} className="text-muted" />
            <p className="text-muted text-xs">
              Could not load prices.
            </p>
            <button
              onClick={loadPrices}
              className="text-primary text-xs underline ml-auto">
              Retry
            </button>
          </div>
        )}

        {/* Prices list */}
        {!pricesLoading && !pricesError && (
          <div className="flex gap-3 overflow-x-auto pb-2
                          scrollbar-hide">
            {prices.map(coin => (
              <PriceTicker key={coin.id} coin={coin} />
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-card rounded-2xl p-3 border
                        border-card2 text-center">
          <p className="text-primary text-xl font-black">
            {activeRules}
          </p>
          <p className="text-muted text-xs mt-1">Active</p>
        </div>
        <div className="bg-card rounded-2xl p-3 border
                        border-card2 text-center">
          <p className="text-white text-xl font-black">
            {totalRules}
          </p>
          <p className="text-muted text-xs mt-1">Rules</p>
        </div>
        <div className="bg-card rounded-2xl p-3 border
                        border-card2 text-center">
          <p className="text-amber text-xl font-black">
            {totalTriggers}
          </p>
          <p className="text-muted text-xs mt-1">Triggered</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3 mb-6">
       <button
       onClick={() => navigate('/create')}
          className="flex items-center justify-center gap-2
                     bg-primary text-bg font-bold px-4
                     py-3.5 rounded-2xl transition-all
                     active:scale-95">
          <Plus size={18} />
          New Rule
        </button>
        <button
          onClick={() => navigate('/ai')}
          className="flex items-center justify-center gap-2
                     bg-purple/20 text-purple font-bold
                     px-4 py-3.5 rounded-2xl border
                     border-purple/30 transition-all
                     active:scale-95">
          <Sparkles size={18} />
          AI Suggest
        </button>
      </div>

      {/* Rules Header */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-white font-bold text-lg">
          Autopilot Rules
        </h2>
        {totalRules > 0 && (
          <div className="flex items-center gap-1.5
                          bg-primary/10 px-2.5 py-1
                          rounded-full">
            <Activity size={12} className="text-primary" />
            <span className="text-primary text-xs font-medium">
              {activeRules} running
            </span>
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-danger/10 border border-danger/30
                        rounded-2xl p-4 text-center">
          <p className="text-danger text-sm">{error}</p>
          <button
            onClick={fetchRules}
            className="mt-2 text-white text-sm underline">
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && totalRules === 0 && (
        <div className="flex flex-col items-center
                        justify-center py-12 gap-4">
          <div className="w-20 h-20 rounded-full bg-card
                          border border-card2
                          flex items-center justify-center">
            <Zap size={32} className="text-muted" />
          </div>
          <div className="text-center">
            <p className="text-white font-bold text-lg">
              No rules yet
            </p>
            <p className="text-muted text-sm mt-1 max-w-xs">
              Create your first autopilot rule or let
              AI build one from your goal
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/create')}
              className="bg-primary text-bg font-bold
                         px-5 py-2.5 rounded-xl
                         active:scale-95 transition-all
                         text-sm">
              Create Rule
            </button>
            <button
              onClick={() => navigate('/ai')}
              className="bg-purple/20 text-purple font-bold
                         px-5 py-2.5 rounded-xl border
                         border-purple/30
                         active:scale-95 transition-all
                         text-sm">
              Use AI
            </button>
          </div>
        </div>
      )}

      {/* Rules List */}
      {!loading && !error && totalRules > 0 && (
        <div className="flex flex-col gap-3">
          {rules.map(rule => (
            <RuleCard
              key={rule.id}
              rule={rule}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}