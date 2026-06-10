import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Sparkles, Check, ChevronRight } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { aiApi } from '../services/api'

const EXAMPLE_GOALS = [
  "Save ₦500k for a laptop by December",
  "Buy $10 BTC every Friday automatically",
  "Pay my DSTV and airtime every month",
  "Sell USDT when rate hits ₦1,850",
]

export default function AiSuggester() {
  const navigate = useNavigate()

  const [goal, setGoal]             = useState('')
  const [loading, setLoading]       = useState(false)
  const [activating, setActivating] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [selected, setSelected]     = useState([])
  const [success, setSuccess]       = useState(false)
  const [error, setError]           = useState(null)

  const handleSuggest = async () => {
    if (!goal.trim()) {
      setError('Please describe your goal first.')
      return
    }

    setLoading(true)
    setError(null)
    setSuggestions([])
    setSelected([])

    try {
      const response = await aiApi.suggest(goal)
      setSuggestions(response.data.suggestions || [])
    } catch {
  setError('AI service failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleSelect = (index) => {
    setSelected(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    )
  }

  const handleActivate = async () => {
    if (selected.length === 0) {
      setError('Select at least one rule to activate.')
      return
    }

    setActivating(true)
    setError(null)

    try {
      const toActivate = selected.map(i => suggestions[i])
      await aiApi.activate(toActivate)
      setSuccess(true)
      setTimeout(() => navigate('/'), 2000)
    } catch {
  setError('AI service failed. Please try again.')

    } finally {
      setActivating(false)
    }
  }

  // ── Success screen ─────────────────────────────────
  if (success) {
    return (
      <div className="flex flex-col items-center justify-center
                      min-h-screen bg-bg gap-4 px-6">
        <div className="w-20 h-20 rounded-full bg-primary/20
                        flex items-center justify-center">
          <Check size={40} className="text-primary" />
        </div>
        <p className="text-white font-black text-2xl text-center">
          Autopilot Activated!
        </p>
        <p className="text-muted text-sm text-center">
          {selected.length} rule(s) are now running 24/7
        </p>
        <p className="text-primary text-sm">
          Redirecting to dashboard...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg px-4 pt-6 pb-4">

      {/* ── Header ─────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/')}
          className="p-2 rounded-xl bg-card border border-card2">
          <ArrowLeft size={18} className="text-white" />
        </button>
        <div>
          <h1 className="text-white text-xl font-black">
            AI Suggester
          </h1>
          <p className="text-muted text-xs">
            Describe your goal, AI builds the rules
          </p>
        </div>
      </div>

      {/* ── Goal Input ─────────────────────────────── */}
      <div className="bg-card border border-purple/30
                      rounded-2xl p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-purple" />
          <p className="text-purple text-xs font-bold">
            SWIFTY AI
          </p>
        </div>
        <textarea
          value={goal}
          onChange={e => setGoal(e.target.value)}
          placeholder="e.g. I want to save ₦500k for a laptop by December..."
          rows={3}
          className="w-full bg-transparent text-white text-sm
                     placeholder-muted resize-none
                     focus:outline-none"
        />
        <button
          onClick={handleSuggest}
          disabled={loading}
          className="w-full mt-3 bg-purple text-white
                     font-bold py-3 rounded-xl
                     active:scale-95 transition-all
                     disabled:opacity-50 flex items-center
                     justify-center gap-2">
          {loading
            ? <><LoadingSpinner /><span>Thinking...</span></>
            : <><Sparkles size={16} /><span>Generate Rules</span></>}
        </button>
      </div>

      {/* ── Example Goals ──────────────────────────── */}
      {suggestions.length === 0 && !loading && (
        <div className="mb-4">
          <p className="text-muted text-xs font-medium mb-2">
            TRY AN EXAMPLE
          </p>
          <div className="flex flex-col gap-2">
            {EXAMPLE_GOALS.map((g, i) => (
              <button
                key={i}
                onClick={() => setGoal(g)}
                className="flex items-center justify-between
                           bg-card border border-card2
                           rounded-xl px-4 py-3
                           text-left active:scale-95
                           transition-all">
                <span className="text-muted text-sm">{g}</span>
                <ChevronRight size={14} className="text-muted
                              flex-shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Error ──────────────────────────────────── */}
      {error && (
        <div className="bg-danger/10 border border-danger/30
                        rounded-xl p-3 mb-4">
          <p className="text-danger text-sm">{error}</p>
        </div>
      )}

      {/* ── Suggestions ────────────────────────────── */}
      {suggestions.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-white font-bold">
              {suggestions.length} Rules Generated
            </p>
            <button
              onClick={() =>
                setSelected(suggestions.map((_, i) => i))}
              className="text-primary text-xs font-medium">
              Select All
            </button>
          </div>

          <div className="flex flex-col gap-3 mb-4">
            {suggestions.map((s, i) => {
              const isSelected = selected.includes(i)
              return (
                <button
                  key={i}
                  onClick={() => toggleSelect(i)}
                  className={`w-full text-left bg-card rounded-2xl
                              p-4 border transition-all
                    ${isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-card2'}`}>

                  {/* Top row */}
                  <div className="flex items-start
                                  justify-between gap-3">
                    <p className="text-white font-semibold text-sm">
                      {s.name}
                    </p>
                    <div className={`w-5 h-5 rounded-full border-2
                                    flex items-center justify-center
                                    flex-shrink-0
                      ${isSelected
                        ? 'bg-primary border-primary'
                        : 'border-muted'}`}>
                      {isSelected && (
                        <Check size={10} className="text-bg" />
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-muted text-xs mt-1.5">
                    {s.description}
                  </p>

                  {/* Tags */}
                  <div className="flex gap-2 mt-2">
                    <span className="bg-card2 text-muted
                                     text-xs px-2 py-0.5
                                     rounded-full">
                      {s.triggerType}
                    </span>
                    <span className="bg-primary/10 text-primary
                                     text-xs px-2 py-0.5
                                     rounded-full">
                      {s.actionType}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Activate Button */}
          <button
            onClick={handleActivate}
            disabled={activating || selected.length === 0}
            className="w-full bg-primary text-bg font-black
                       py-4 rounded-2xl text-lg
                       active:scale-95 transition-all
                       disabled:opacity-50 flex items-center
                       justify-center gap-2">
            {activating
              ? <LoadingSpinner />
              : <>
                  ⚡ Activate {selected.length} Rule
                  {selected.length !== 1 ? 's' : ''}
                </>}
          </button>
        </>
      )}
    </div>
  )
}