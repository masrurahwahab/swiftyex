import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Check, Eye,
  DollarSign, TrendingDown,
  Clock, Wallet
} from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import CoinSelector from '../components/CoinSelector'
import { rulesApi } from '../services/api'
import { fetchLivePrices } from '../services/cryptoApi'
import { useHaptic } from '../hooks/useHaptic'

const TRIGGER_TYPES = [
  { value: 0, label: 'Rate Hits Target', emoji: '💱',
    icon: DollarSign, color: 'primary' },
  { value: 1, label: 'Price Drops %',    emoji: '📉',
    icon: TrendingDown, color: 'danger'  },
  { value: 2, label: 'Scheduled Time',   emoji: '📅',
    icon: Clock, color: 'purple'         },
  { value: 3, label: 'Balance Exceeds',  emoji: '💰',
    icon: Wallet, color: 'amber'         },
]

const ACTION_TYPES = [
  { value: 0, label: 'Sell to Bank',  emoji: '💸' },
  { value: 1, label: 'Buy Crypto',    emoji: '📈' },
  { value: 2, label: 'Pay Bill',      emoji: '🧾' },
  { value: 3, label: 'Send Alert',    emoji: '🔔' },
  { value: 4, label: 'Save to Goal',  emoji: '🏦' },
]

const CRON_PRESETS = [
  { label: 'Every day 9am',   value: '0 9 * * *'  },
  { label: 'Every Friday',    value: '0 18 * * 5' },
  { label: '1st of month',    value: '0 0 1 * *'  },
  { label: 'Every Monday',    value: '0 8 * * 1'  },
]

// ── Rule Preview Card ─────────────────────────────────
function RulePreview({ form, coins }) {
  const trigger = TRIGGER_TYPES.find(
    t => t.value === form.triggerType)
  const action  = ACTION_TYPES.find(
    a => a.value === form.actionType)
  const coin    = coins.find(
    c => c.symbol === form.targetAsset
      || c.symbol === form.actionAsset)

  return (
    <div className="bg-gradient-to-br from-primary/10
                    to-purple/10 border border-primary/30
                    rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Eye size={14} className="text-primary" />
        <p className="text-primary text-xs font-bold">
          RULE PREVIEW
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* IF */}
        <span className="bg-card2 text-muted text-xs
                         px-2 py-1 rounded-lg font-bold">
          IF
        </span>

        {/* Trigger */}
        <div className="flex items-center gap-1.5 bg-card
                        border border-card2 rounded-lg
                        px-2.5 py-1">
          <span className="text-sm">{trigger?.emoji}</span>
          <span className="text-white text-xs font-medium">
            {form.targetAsset || form.actionAsset
              ? (form.targetAsset || form.actionAsset)
              : trigger?.label}
          </span>
          {form.targetPrice && (
            <span className="text-primary text-xs">
              = ₦{Number(form.targetPrice).toLocaleString()}
            </span>
          )}
          {form.priceDropPercent && (
            <span className="text-danger text-xs">
              drops {form.priceDropPercent}%
            </span>
          )}
        </div>

        {/* Arrow */}
        <span className="text-primary font-bold">→</span>

        {/* THEN */}
        <span className="bg-card2 text-muted text-xs
                         px-2 py-1 rounded-lg font-bold">
          THEN
        </span>

        {/* Action */}
        <div className="flex items-center gap-1.5 bg-card
                        border border-card2 rounded-lg
                        px-2.5 py-1">
          <span className="text-sm">{action?.emoji}</span>
          <span className="text-white text-xs font-medium">
            {action?.label}
          </span>
          {form.actionAmount && (
            <span className="text-primary text-xs">
              {form.actionCurrency === 'NGN' ? '₦' : '$'}
              {Number(form.actionAmount).toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Live coin price */}
      {coin && (
        <div className="flex items-center gap-2 mt-3
                        pt-3 border-t border-card2">
          <img
            src={coin.image}
            alt={coin.symbol}
            className="w-5 h-5 rounded-full"
          />
          <span className="text-muted text-xs">
            Current price:
          </span>
          <span className="text-white text-xs font-bold">
            ${coin.price < 1
              ? coin.price.toFixed(5)
              : coin.price.toLocaleString()}
          </span>
          <span className={`text-xs ml-auto
            ${parseFloat(coin.change) >= 0
              ? 'text-primary'
              : 'text-danger'}`}>
            {parseFloat(coin.change) >= 0 ? '+' : ''}
            {coin.change}%
          </span>
        </div>
      )}
    </div>
  )
}

export default function CreateRule({ toast }) {
  const navigate = useNavigate()
  const haptic   = useHaptic()
  const [loading, setLoading]   = useState(false)
  const [success, setSuccess]   = useState(false)
  const [coins, setCoins]       = useState([])

  const [form, setForm] = useState({
    name:             '',
    triggerType:      0,
    actionType:       0,
    targetAsset:      '',
    targetPrice:      '',
    priceDropPercent: '',
    balanceThreshold: '',
    cronExpression:   '',
    actionAsset:      '',
    actionAmount:     '',
    actionCurrency:   'NGN',
    bankAccount:      '',
    billType:         '',
  })

  useEffect(() => {
    fetchLivePrices()
      .then(setCoins)
      .catch(() => {})
  }, [])

  const set = (key, value) => {
    haptic.select()
    setForm(prev => ({ ...prev, [key]: value }))
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      haptic.error()
      toast?.error('Rule name is required.')
      return
    }

    haptic.success()
    setLoading(true)

    try {
      await rulesApi.create({
        ...form,
        targetPrice:      form.targetPrice
          ? Number(form.targetPrice) : null,
        priceDropPercent: form.priceDropPercent
          ? Number(form.priceDropPercent) : null,
        balanceThreshold: form.balanceThreshold
          ? Number(form.balanceThreshold) : null,
        actionAmount:     form.actionAmount
          ? Number(form.actionAmount) : null,
      })

      setSuccess(true)
      toast?.success('Rule created successfully!')
      setTimeout(() => navigate('/'), 1500)
    } catch (err) {
      haptic.error()
      toast?.error(
        err.response?.data?.message || 'Failed to create rule.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center
                      min-h-screen bg-bg gap-4">
        <div className="w-20 h-20 rounded-full bg-primary/20
                        flex items-center justify-center
                        animate-bounce">
          <Check size={36} className="text-primary" />
        </div>
        <p className="text-white font-black text-2xl">
          Rule Activated! ⚡
        </p>
        <p className="text-muted text-sm">
          Your autopilot is now running.
        </p>
      </div>
    )
  }

  const showPreview = form.name || form.targetAsset
    || form.actionAsset || form.targetPrice

  return (
    <div className="min-h-screen bg-bg px-4 pt-6 pb-4">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/')}
          className="p-2 rounded-xl bg-card border border-card2">
          <ArrowLeft size={18} className="text-white" />
        </button>
        <div>
          <h1 className="text-white text-xl font-black">
            Create Rule
          </h1>
          <p className="text-muted text-xs">
            Build your IF/THEN automation
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">

        {/* Rule Name */}
        <div>
          <label className="text-muted text-xs
                            font-medium mb-2 block">
            RULE NAME
          </label>
          <input
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="e.g. Sell USDT at peak"
            className="w-full bg-card border border-card2
                       rounded-xl px-4 py-3 text-white
                       placeholder-muted text-sm
                       focus:outline-none focus:border-primary"
          />
        </div>

        {/* Trigger Type */}
        <div>
          <label className="text-muted text-xs
                            font-medium mb-2 block">
            IF — TRIGGER
          </label>
          <div className="grid grid-cols-2 gap-2">
            {TRIGGER_TYPES.map(t => (
              <button
                key={t.value}
                onClick={() => set('triggerType', t.value)}
                className={`flex items-center gap-2 px-3
                            py-3 rounded-xl border text-sm
                            font-medium transition-all text-left
                  ${form.triggerType === t.value
                    ? 'bg-primary/20 border-primary text-primary'
                    : 'bg-card border-card2 text-muted'}`}>
                <span>{t.emoji}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Trigger Config */}
        <div className="bg-card border border-card2
                        rounded-2xl p-4 flex flex-col gap-3">
          <p className="text-muted text-xs font-medium">
            TRIGGER SETTINGS
          </p>

          {form.triggerType === 0 && (
            <>
              <CoinSelector
                value={form.targetAsset}
                onChange={v => set('targetAsset', v)}
                label="Select asset to monitor"
              />
              <input
                type="number"
                value={form.targetPrice}
                onChange={e => set('targetPrice', e.target.value)}
                placeholder="Target NGN price (e.g. 1850)"
                className="w-full bg-bg border border-card2
                           rounded-xl px-4 py-3 text-white
                           placeholder-muted text-sm
                           focus:outline-none focus:border-primary"
              />
            </>
          )}

          {form.triggerType === 1 && (
            <>
              <CoinSelector
                value={form.targetAsset}
                onChange={v => set('targetAsset', v)}
                label="Select asset to watch"
              />
              <input
                type="number"
                value={form.priceDropPercent}
                onChange={e =>
                  set('priceDropPercent', e.target.value)}
                placeholder="Drop % (e.g. 5 for 5%)"
                className="w-full bg-bg border border-card2
                           rounded-xl px-4 py-3 text-white
                           placeholder-muted text-sm
                           focus:outline-none focus:border-primary"
              />
            </>
          )}

          {form.triggerType === 2 && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {CRON_PRESETS.map(p => (
                  <button
                    key={p.value}
                    onClick={() => set('cronExpression', p.value)}
                    className={`px-3 py-2 rounded-xl border
                                text-xs font-medium transition-all
                      ${form.cronExpression === p.value
                        ? 'bg-purple/20 border-purple text-purple'
                        : 'bg-bg border-card2 text-muted'}`}>
                    {p.label}
                  </button>
                ))}
              </div>
              <input
                value={form.cronExpression}
                onChange={e =>
                  set('cronExpression', e.target.value)}
                placeholder="Custom cron: 0 18 * * 5"
                className="w-full bg-bg border border-card2
                           rounded-xl px-4 py-3 text-white
                           placeholder-muted text-sm
                           focus:outline-none focus:border-primary"
              />
            </>
          )}

          {form.triggerType === 3 && (
            <input
              type="number"
              value={form.balanceThreshold}
              onChange={e =>
                set('balanceThreshold', e.target.value)}
              placeholder="Balance threshold in NGN (e.g. 200000)"
              className="w-full bg-bg border border-card2
                         rounded-xl px-4 py-3 text-white
                         placeholder-muted text-sm
                         focus:outline-none focus:border-primary"
            />
          )}
        </div>

        {/* Action Type */}
        <div>
          <label className="text-muted text-xs
                            font-medium mb-2 block">
            THEN — ACTION
          </label>
          <div className="grid grid-cols-2 gap-2">
            {ACTION_TYPES.map(a => (
              <button
                key={a.value}
                onClick={() => set('actionType', a.value)}
                className={`flex items-center gap-2 px-3
                            py-3 rounded-xl border text-sm
                            font-medium transition-all text-left
                  ${form.actionType === a.value
                    ? 'bg-primary/20 border-primary text-primary'
                    : 'bg-card border-card2 text-muted'}`}>
                <span>{a.emoji}</span>
                <span>{a.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Action Config */}
        <div className="bg-card border border-card2
                        rounded-2xl p-4 flex flex-col gap-3">
          <p className="text-muted text-xs font-medium">
            ACTION SETTINGS
          </p>

          {form.actionType === 0 && (
            <>
              <input
                type="number"
                value={form.actionAmount}
                onChange={e =>
                  set('actionAmount', e.target.value)}
                placeholder="Amount to sell (e.g. 200 USDT)"
                className="w-full bg-bg border border-card2
                           rounded-xl px-4 py-3 text-white
                           placeholder-muted text-sm
                           focus:outline-none focus:border-primary"
              />
              <input
                value={form.bankAccount}
                onChange={e =>
                  set('bankAccount', e.target.value)}
                placeholder="Bank account number"
                className="w-full bg-bg border border-card2
                           rounded-xl px-4 py-3 text-white
                           placeholder-muted text-sm
                           focus:outline-none focus:border-primary"
              />
            </>
          )}

          {form.actionType === 1 && (
            <>
              <CoinSelector
                value={form.actionAsset}
                onChange={v => set('actionAsset', v)}
                label="Select crypto to buy"
              />
              <input
                type="number"
                value={form.actionAmount}
                onChange={e =>
                  set('actionAmount', e.target.value)}
                placeholder="Amount in USD (e.g. 10)"
                className="w-full bg-bg border border-card2
                           rounded-xl px-4 py-3 text-white
                           placeholder-muted text-sm
                           focus:outline-none focus:border-primary"
              />
            </>
          )}

          {form.actionType === 2 && (
            <>
              <div className="grid grid-cols-3 gap-2">
                {['DSTV', 'AIRTIME', 'ELECTRICITY'].map(b => (
                  <button
                    key={b}
                    onClick={() => set('billType', b)}
                    className={`py-2.5 rounded-xl border
                                text-xs font-medium
                                transition-all
                      ${form.billType === b
                        ? 'bg-amber/20 border-amber text-amber'
                        : 'bg-bg border-card2 text-muted'}`}>
                    {b}
                  </button>
                ))}
              </div>
              <input
                type="number"
                value={form.actionAmount}
                onChange={e =>
                  set('actionAmount', e.target.value)}
                placeholder="Amount in NGN"
                className="w-full bg-bg border border-card2
                           rounded-xl px-4 py-3 text-white
                           placeholder-muted text-sm
                           focus:outline-none focus:border-primary"
              />
            </>
          )}

          {(form.actionType === 3 ||
            form.actionType === 4) && (
            <input
              type="number"
              value={form.actionAmount}
              onChange={e =>
                set('actionAmount', e.target.value)}
              placeholder={
                form.actionType === 4
                  ? 'Amount to save in NGN'
                  : 'No amount needed for alert'
              }
              disabled={form.actionType === 3}
              className="w-full bg-bg border border-card2
                         rounded-xl px-4 py-3 text-white
                         placeholder-muted text-sm
                         focus:outline-none focus:border-primary
                         disabled:opacity-40"
            />
          )}
        </div>

        {/* Rule Preview */}
        {showPreview && (
          <RulePreview form={form} coins={coins} />
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-primary text-bg font-black
                     py-4 rounded-2xl text-lg active:scale-95
                     transition-all disabled:opacity-50
                     flex items-center justify-center gap-2">
          {loading
            ? <LoadingSpinner />
            : <>⚡ Activate Rule</>}
        </button>
      </div>
    </div>
  )
}