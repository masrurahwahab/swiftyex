import { useRef, useState } from 'react'
import {
  Power, Trash2, Clock, TrendingDown,
  DollarSign, Wallet, ChevronRight
} from 'lucide-react'
import { useHaptic } from '../hooks/useHaptic'

const TRIGGER_CONFIG = {
  0: { label: 'Rate Alert',  icon: DollarSign,   color: 'text-primary',  bg: 'bg-primary/10'  },
  1: { label: 'Price Drop',  icon: TrendingDown,  color: 'text-danger',   bg: 'bg-danger/10'   },
  2: { label: 'Scheduled',   icon: Clock,         color: 'text-purple',   bg: 'bg-purple/10'   },
  3: { label: 'Balance',     icon: Wallet,        color: 'text-amber',    bg: 'bg-amber/10'    },
}

const ACTION_LABELS = {
  0: { label: 'Sell to Bank',  emoji: '💸' },
  1: { label: 'Buy Crypto',    emoji: '📈' },
  2: { label: 'Pay Bill',      emoji: '🧾' },
  3: { label: 'Send Alert',    emoji: '🔔' },
  4: { label: 'Save to Goal',  emoji: '🏦' },
}

const COIN_IMAGES = {
  BTC:  'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
  ETH:  'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  USDT: 'https://assets.coingecko.com/coins/images/325/small/Tether.png',
  BNB:  'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png',
  SOL:  'https://assets.coingecko.com/coins/images/4128/small/solana.png',
  XRP:  'https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png',
  ADA:  'https://assets.coingecko.com/coins/images/975/small/cardano.png',
  DOGE: 'https://assets.coingecko.com/coins/images/5/small/dogecoin.png',
}

export default function RuleCard({ rule, onToggle, onDelete }) {
  const haptic      = useHaptic()
  const cardRef     = useRef(null)
  const startX      = useRef(0)
  const currentX    = useRef(0)
  const [offset, setOffset]   = useState(0)
  const [swiped, setSwiped]   = useState(false)
  const [deleting, setDeleting] = useState(false)

  const trigger = TRIGGER_CONFIG[rule.triggerType]
    ?? TRIGGER_CONFIG[0]
  const action  = ACTION_LABELS[rule.actionType]
    ?? ACTION_LABELS[0]
  const TriggerIcon = trigger.icon

  // ── Coin image ─────────────────────────────────────
  const coinSymbol = rule.targetAsset || rule.actionAsset
  const coinImage  = coinSymbol
    ? COIN_IMAGES[coinSymbol.toUpperCase()]
    : null

  // ── Swipe handlers ─────────────────────────────────
  const onTouchStart = (e) => {
    startX.current   = e.touches[0].clientX
    currentX.current = e.touches[0].clientX
  }

  const onTouchMove = (e) => {
    currentX.current = e.touches[0].clientX
    const diff = currentX.current - startX.current

    // Only allow left swipe
    if (diff < 0) {
      setOffset(Math.max(diff, -80))
    }
  }

  const onTouchEnd = () => {
    const diff = currentX.current - startX.current
    if (diff < -50) {
      // Snapped open — show delete
      setOffset(-80)
      setSwiped(true)
      haptic.medium()
    } else {
      // Snap back
      setOffset(0)
      setSwiped(false)
    }
  }

  const handleDelete = async () => {
    haptic.error()
    setDeleting(true)
    await onDelete(rule.id)
  }

  const handleToggle = () => {
    haptic.light()
    onToggle(rule.id)
    // Reset swipe
    setOffset(0)
    setSwiped(false)
  }

  return (
    <div className="relative overflow-hidden rounded-2xl">

      {/* Delete button behind card */}
      <div className="absolute right-0 top-0 bottom-0
                      w-20 flex items-center justify-center
                      bg-danger/20 rounded-2xl">
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="flex flex-col items-center gap-1">
          <Trash2 size={20} className="text-danger" />
          <span className="text-danger text-xs font-medium">
            Delete
          </span>
        </button>
      </div>

      {/* Main card */}
      <div
        ref={cardRef}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{ transform: `translateX(${offset}px)` }}
        className={`relative bg-card border rounded-2xl p-4
                    transition-transform
                    ${rule.isActive
                      ? 'border-primary/20'
                      : 'border-card2 opacity-70'}
                    ${deleting ? 'opacity-0 scale-95' : ''}`}>

        {/* Top row */}
        <div className="flex items-start gap-3">

          {/* Icon */}
          <div className={`relative p-2 rounded-xl
                           ${trigger.bg} flex-shrink-0`}>
            <TriggerIcon
              size={18}
              className={trigger.color}
            />
            {/* Coin image overlay */}
            {coinImage && (
              <img
                src={coinImage}
                alt={coinSymbol}
                className="absolute -bottom-1 -right-1
                           w-4 h-4 rounded-full
                           border border-card"
              />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center
                            justify-between gap-2">
              <p className="text-white font-bold text-sm
                            truncate">
                {rule.name}
              </p>
              <div className={`flex-shrink-0 px-2 py-0.5
                              rounded-full text-xs font-bold
                ${rule.isActive
                  ? 'bg-primary/20 text-primary'
                  : 'bg-card2 text-muted'}`}>
                {rule.isActive ? '● ON' : '○ OFF'}
              </div>
            </div>

            <p className="text-muted text-xs mt-0.5">
              {trigger.label} → {action.emoji} {action.label}
            </p>
          </div>
        </div>

        {/* Details row */}
        <div className="flex gap-2 mt-3 flex-wrap">
          {rule.targetAsset && (
            <div className="flex items-center gap-1.5
                            bg-card2 rounded-lg px-2.5 py-1.5">
              {coinImage && (
                <img
                  src={coinImage}
                  alt={rule.targetAsset}
                  className="w-3.5 h-3.5 rounded-full"
                />
              )}
              <span className="text-white text-xs font-medium">
                {rule.targetAsset}
              </span>
            </div>
          )}

          {rule.targetPrice && (
            <div className="bg-card2 rounded-lg
                            px-2.5 py-1.5">
              <span className="text-primary text-xs font-medium">
                ₦{Number(rule.targetPrice).toLocaleString()}
              </span>
            </div>
          )}

          {rule.actionAmount && (
            <div className="bg-card2 rounded-lg
                            px-2.5 py-1.5">
              <span className="text-white text-xs font-medium">
                {rule.actionCurrency === 'NGN' ? '₦' : '$'}
                {Number(rule.actionAmount).toLocaleString()}
              </span>
            </div>
          )}

          {rule.cronExpression && (
            <div className="flex items-center gap-1
                            bg-card2 rounded-lg px-2.5 py-1.5">
              <Clock size={10} className="text-purple" />
              <span className="text-purple text-xs">
                Scheduled
              </span>
            </div>
          )}

          {rule.timesTriggered > 0 && (
            <div className="bg-primary/10 rounded-lg
                            px-2.5 py-1.5">
              <span className="text-primary text-xs font-medium">
                ⚡ {rule.timesTriggered}x fired
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={handleToggle}
            className={`flex-1 flex items-center justify-center
                        gap-2 py-2 rounded-xl text-sm font-medium
                        transition-all
              ${rule.isActive
                ? 'bg-primary/20 text-primary'
                : 'bg-card2 text-muted'}`}>
            <Power size={14} />
            {rule.isActive ? 'Pause' : 'Activate'}
          </button>

          {!swiped && (
            <div className="flex items-center gap-1
                            text-muted text-xs">
              <ChevronRight size={12} />
              <span>swipe</span>
            </div>
          )}

          {swiped && (
            <button
              onClick={() => {
                setOffset(0)
                setSwiped(false)
              }}
              className="px-3 py-2 rounded-xl bg-card2
                         text-muted text-sm">
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  )
}