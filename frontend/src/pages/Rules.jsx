import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Sparkles } from 'lucide-react'
import RuleCard from '../components/RuleCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { rulesApi } from '../services/api'
import { useHaptic } from '../hooks/useHaptic'

const FILTERS = [
  { label: 'All',      value: 'all'      },
  { label: 'Active',   value: 'active'   },
  { label: 'Paused',   value: 'paused'   },
]

export default function Rules({ toast }) {
  const navigate              = useNavigate()
  const haptic                = useHaptic()
  const [rules, setRules]     = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('all')

  const fetchRules = useCallback(async () => {
    try {
      setLoading(true)
      const res = await rulesApi.getAll()
      setRules(res.data)
    } catch {
      toast?.error('Failed to load rules.')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    const load = async () => {
      await fetchRules()
    }

    load()
  }, [fetchRules])

  const handleToggle = async (id) => {
    haptic.medium()
    try {
      await rulesApi.toggle(id)
      setRules(prev => prev.map(r =>
        r.id === id
          ? { ...r, isActive: !r.isActive }
          : r
      ))
      toast?.success('Rule updated!')
    } catch {
      toast?.error('Failed to update rule.')
    }
  }

  const handleDelete = async (id) => {
    haptic.error()
    try {
      await rulesApi.delete(id)
      setRules(prev => prev.filter(r => r.id !== id))
      toast?.success('Rule deleted.')
    } catch {
      toast?.error('Failed to delete rule.')
    }
  }

  const filtered = rules.filter(r => {
    if (filter === 'active') return r.isActive
    if (filter === 'paused') return !r.isActive
    return true
  })

  const activeCount = rules.filter(r => r.isActive).length
  const totalFired  = rules.reduce(
    (s, r) => s + r.timesTriggered, 0)

  return (
    <div className="min-h-screen bg-bg px-4 pt-6 pb-4">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-muted text-xs">
            Automation Engine
          </p>
          <h1 className="text-white text-2xl font-black">
            My Rules
          </h1>
        </div>
        <button
          onClick={() => navigate('/create')}
          className="flex items-center gap-1.5 bg-primary
                     text-bg font-bold px-4 py-2
                     rounded-xl text-sm active:scale-95
                     transition-all">
          <Plus size={16} />
          New
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-card border border-card2
                        rounded-2xl p-3 text-center">
          <p className="text-primary text-2xl font-black">
            {activeCount}
          </p>
          <p className="text-muted text-xs mt-1">
            Active
          </p>
        </div>
        <div className="bg-card border border-card2
                        rounded-2xl p-3 text-center">
          <p className="text-white text-2xl font-black">
            {rules.length}
          </p>
          <p className="text-muted text-xs mt-1">
            Total
          </p>
        </div>
        <div className="bg-card border border-card2
                        rounded-2xl p-3 text-center">
          <p className="text-amber text-2xl font-black">
            {totalFired}
          </p>
          <p className="text-muted text-xs mt-1">
            Fired
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-4 py-2 rounded-xl text-sm
                        font-medium transition-all
              ${filter === f.value
                ? 'bg-primary text-bg'
                : 'bg-card border border-card2 text-muted'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="flex flex-col items-center
                        justify-center py-16 gap-4">
          <div className="text-6xl">⚡</div>
          <div className="text-center">
            <p className="text-white font-bold text-lg">
              {filter === 'all'
                ? 'No rules yet'
                : `No ${filter} rules`}
            </p>
            <p className="text-muted text-sm mt-1">
              {filter === 'all'
                ? 'Create your first automation rule'
                : 'Change filter to see other rules'}
            </p>
          </div>
          {filter === 'all' && (
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/create')}
                className="bg-primary text-bg font-bold
                           px-5 py-2.5 rounded-xl text-sm
                           active:scale-95 transition-all">
                <Plus size={14} className="inline mr-1" />
                Create Rule
              </button>
              <button
                onClick={() => navigate('/ai')}
                className="bg-purple/20 text-purple
                           font-bold px-5 py-2.5 rounded-xl
                           border border-purple/30 text-sm
                           active:scale-95 transition-all">
                <Sparkles
                  size={14}
                  className="inline mr-1"
                />
                Use AI
              </button>
            </div>
          )}
        </div>
      )}

      {/* Rules list */}
      {!loading && filtered.length > 0 && (
        <div className="flex flex-col gap-3">
          {filtered.map(rule => (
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