import { useState, useEffect } from 'react'
import { Search, Check } from 'lucide-react'
import { fetchLivePrices } from '../services/cryptoApi'
import BottomSheet from './BottomSheet'
import LoadingSpinner from './LoadingSpinner'

export default function CoinSelector({
  value,
  onChange,
  label = 'Select Asset'
}) {
  const [open, setOpen]     = useState(false)
  const [coins, setCoins]   = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')

  const selected = coins.find(c => c.symbol === value)

  const loadCoins = async () => {
    setLoading(true)
    try {
      const data = await fetchLivePrices()
      setCoins(data)
    } catch {
      console.error('Failed to load coins')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open && coins.length === 0) {
      const load = async () => {
        await loadCoins()
      }
      load()
    }
  }, [open, coins.length])

  const filtered = coins.filter(c =>
    c.symbol.toLowerCase().includes(search.toLowerCase()) ||
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-3 bg-bg
                   border border-card2 rounded-xl px-4 py-3
                   focus:border-primary transition-all">
        {selected
          ? <>
              <img
                src={selected.image}
                alt={selected.symbol}
                className="w-7 h-7 rounded-full"
              />
              <div className="flex-1 text-left">
                <p className="text-white text-sm font-bold">
                  {selected.symbol}
                </p>
                <p className="text-muted text-xs">
                  ${selected.price < 1
                    ? selected.price.toFixed(5)
                    : selected.price.toLocaleString()}
                </p>
              </div>
              <div className={`text-xs font-medium
                ${parseFloat(selected.change) >= 0
                  ? 'text-primary'
                  : 'text-danger'}`}>
                {parseFloat(selected.change) >= 0
                  ? '+' : ''}{selected.change}%
              </div>
            </>
          : <p className="text-muted text-sm">{label}</p>
        }
      </button>

      {/* Bottom sheet */}
      <BottomSheet
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Select Asset">

        {/* Search */}
        <div className="relative mb-4">
          <Search
            size={16}
            className="absolute left-3 top-1/2
                       -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search coins..."
            className="w-full bg-bg border border-card2
                       rounded-xl pl-9 pr-4 py-3
                       text-white placeholder-muted text-sm
                       focus:outline-none focus:border-primary"
          />
        </div>

        {/* Coin list */}
        {loading && (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        )}

        {!loading && (
          <div className="flex flex-col gap-2">
            {filtered.map(coin => (
              <button
                key={coin.id}
                onClick={() => {
                  onChange(coin.symbol)
                  setOpen(false)
                  setSearch('')
                }}
                className={`flex items-center gap-3 p-3
                            rounded-xl border transition-all
                  ${value === coin.symbol
                    ? 'bg-primary/10 border-primary/30'
                    : 'bg-bg border-card2'}`}>
                <img
                  src={coin.image}
                  alt={coin.symbol}
                  className="w-9 h-9 rounded-full"
                />
                <div className="flex-1 text-left">
                  <p className="text-white text-sm font-bold">
                    {coin.symbol}
                  </p>
                  <p className="text-muted text-xs">
                    {coin.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-white text-sm font-medium">
                    ${coin.price < 1
                      ? coin.price.toFixed(5)
                      : coin.price.toLocaleString()}
                  </p>
                  <p className={`text-xs
                    ${parseFloat(coin.change) >= 0
                      ? 'text-primary'
                      : 'text-danger'}`}>
                    {parseFloat(coin.change) >= 0
                      ? '+' : ''}{coin.change}%
                  </p>
                </div>
                {value === coin.symbol && (
                  <Check size={16} className="text-primary" />
                )}
              </button>
            ))}
          </div>
        )}
      </BottomSheet>
    </>
  )
}