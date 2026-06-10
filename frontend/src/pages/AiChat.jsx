import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Sparkles, Bot, Zap, Plus } from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { chatApi, aiApi } from '../services/api'
import { useHaptic } from '../hooks/useHaptic'

const SUGGESTIONS = [
  { icon: '👋', text: 'Hi, what can you do?'            },
  { icon: '📈', text: 'Should I buy BTC now?'           },
  { icon: '💸', text: 'When should I sell my USDT?'     },
  { icon: '🎯', text: 'Help me save ₦1M by next year'   },
  { icon: '⚡', text: 'What rules should I create?'     },
  { icon: '📊', text: 'Explain DCA strategy to me'      },
]

// ── Message bubble ────────────────────────────────────
function Message({ msg }) {
  const isUser = msg.role === 'user'

  return (
    <div className={`flex gap-2 mb-3
      ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>

      {/* Avatar */}
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-purple/20
                        flex items-center justify-center
                        flex-shrink-0 mt-1">
          <Bot size={12} className="text-purple" />
        </div>
      )}

      {/* Bubble */}
      <div className={`max-w-[80%] rounded-2xl px-4 py-3
        ${isUser
          ? 'bg-primary text-bg rounded-tr-sm'
          : 'bg-card border border-card2 rounded-tl-sm'}`}>

        {/* Loading dots */}
        {msg.loading && (
          <div className="flex items-center gap-1.5 py-1">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-2 h-2 rounded-full
                           bg-purple animate-bounce"
                style={{
                  animationDelay: `${i * 0.15}s`
                }}
              />
            ))}
          </div>
        )}

        {/* Text */}
        {!msg.loading && (
          <p className={`text-sm leading-relaxed
                         whitespace-pre-wrap
            ${isUser ? 'text-bg' : 'text-white'}`}>
            {msg.content}
          </p>
        )}

        {/* Rule suggestions */}
        {msg.rules && msg.rules.length > 0 && (
          <div className="mt-3 flex flex-col gap-2">
            {msg.rules.map((rule, i) => (
              <div key={i}
                className="bg-primary/10 border
                           border-primary/20 rounded-xl
                           px-3 py-2">
                <p className="text-primary text-xs font-bold">
                  ⚡ {rule.name}
                </p>
                <p className="text-muted text-xs mt-0.5">
                  {rule.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Timestamp */}
        {!msg.loading && (
          <p className={`text-xs mt-1
            ${isUser ? 'text-bg/60' : 'text-muted'}`}>
            {new Date(msg.timestamp)
              .toLocaleTimeString([], {
                hour: '2-digit', minute: '2-digit'
              })}
          </p>
        )}
      </div>
    </div>
  )
}

export default function AiChat({ user, toast }) {
  const haptic    = useHaptic()
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  const [messages, setMessages] = useState(() => [
    {
      id:        1,
      role:      'assistant',
      content:   `Hey ${user?.firstName || 'there'}! 👋 I'm Swifty AI.\n\nI can help you:\n• Answer any crypto questions\n• Build automation rules\n• Plan your savings goals\n• Analyze your strategy\n\nWhat's on your mind?`,
      timestamp: Date.now(),
      loading:   false,
      rules:     null,
    }
  ])

  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: 'smooth'
    })
  }, [messages])

  // Build history for context
  const buildHistory = useCallback(() => {
    return messages
      .filter(m => !m.loading)
      .slice(-10)
      .map(m => ({
        role:    m.role,
        content: m.content,
      }))
  }, [messages])

  const sendMessage = useCallback(async (text) => {
    const content = (text || input).trim()
    if (!content || loading) return

    haptic.light()
    setInput('')
    setShowSuggestions(false)

    // Add user message
    const userMsg = {
      id:        Date.now(),
      role:      'user',
      content,
      timestamp: Date.now(),
      loading:   false,
      rules:     null,
    }

    // Add loading AI message
    const loadingId  = Date.now() + 1
    const loadingMsg = {
      id:        loadingId,
      role:      'assistant',
      content:   '',
      timestamp: Date.now(),
      loading:   true,
      rules:     null,
    }

    setMessages(prev => [...prev, userMsg, loadingMsg])
    setLoading(true)

    try {
      const history = buildHistory()

      // Check if message is about creating rules
      const isRuleRequest = /rule|automat|set up|create|schedule|alert|buy|sell|save|dca|when.*hit/i.test(content)

      let aiReply = ''
      let rules   = null

      if (isRuleRequest) {
        // Try to get rule suggestions
        try {
          const ruleRes = await aiApi.suggest(content)
          const suggestions =
            ruleRes.data?.suggestions || []

          if (suggestions.length > 0) {
            rules   = suggestions
            aiReply = `I've built ${suggestions.length} automation rule${suggestions.length > 1 ? 's' : ''} for you! 🎯\n\nThese will run 24/7 on SwiftyEx automatically. Tap "Activate" to turn them on.`
          } else {
            // Fall back to chat
            const chatRes = await chatApi.send(
              content, history)
            aiReply = chatRes.data.reply
          }
        } catch {
          const chatRes = await chatApi.send(
            content, history)
          aiReply = chatRes.data.reply
        }
      } else {
        // Regular chat
        const chatRes = await chatApi.send(
          content, history)
        aiReply = chatRes.data.reply
      }

      haptic.success()

      // Replace loading with real response
      setMessages(prev => prev.map(m =>
        m.id === loadingId
          ? {
              ...m,
              content:   aiReply,
              loading:   false,
              rules,
              timestamp: Date.now(),
            }
          : m
      ))

    } catch {
      haptic.error()
      setMessages(prev => prev.map(m =>
        m.id === loadingId
          ? {
              ...m,
              content:   "Sorry, I'm having trouble connecting right now. Please try again! 🙏",
              loading:   false,
              timestamp: Date.now(),
            }
          : m
      ))
    } finally {
      setLoading(false)
    }
  }, [input, loading, haptic, buildHistory])

  const handleActivateRules = async (rules) => {
    try {
      haptic.success()
      await aiApi.activate(rules)
      toast?.success(`${rules.length} rule(s) activated! ⚡`)

      setMessages(prev => [...prev, {
        id:        Date.now(),
        role:      'assistant',
        content:   `✅ Done! ${rules.length} rule${rules.length > 1 ? 's are' : ' is'} now running 24/7 on SwiftyEx.\n\nI'll notify you on Telegram every time one triggers. You can manage them in the Rules tab. 🚀`,
        timestamp: Date.now(),
        loading:   false,
        rules:     null,
      }])
    } catch {
      toast?.error('Failed to activate rules.')
    }
  }

  return (
    <div className="flex flex-col bg-bg"
         style={{ height: 'calc(100vh - 80px)' }}>

      {/* Header */}
      <div className="flex items-center gap-3 px-4
                      pt-6 pb-4 border-b border-card2
                      flex-shrink-0 bg-bg">
        <div className="w-10 h-10 rounded-full bg-purple/20
                        border border-purple/30
                        flex items-center justify-center">
          <Sparkles size={18} className="text-purple" />
        </div>
        <div className="flex-1">
          <h1 className="text-white font-black">
            Swifty AI
          </h1>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full
                            bg-primary animate-pulse" />
            <p className="text-primary text-xs">
              Online · Financial Assistant
            </p>
          </div>
        </div>

        {/* New chat button */}
        <button
          onClick={() => {
            haptic.light()
            setMessages([{
              id:        Date.now(),
              role:      'assistant',
              content:   `Fresh start! 👋 What can I help you with?`,
              timestamp: Date.now(),
              loading:   false,
              rules:     null,
            }])
            setShowSuggestions(true)
          }}
          className="w-9 h-9 rounded-xl bg-card border
                     border-card2 flex items-center
                     justify-center active:scale-90
                     transition-all">
          <Plus size={16} className="text-muted" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4
                      py-4 scrollbar-hide">

        {messages.map(msg => (
          <div key={msg.id}>
            <Message msg={msg} />

            {/* Activate rules button */}
            {msg.rules && msg.rules.length > 0 &&
             !msg.loading && (
              <div className="flex gap-2 mb-3 ml-9">
                <button
                  onClick={() =>
                    handleActivateRules(msg.rules)}
                  className="flex items-center gap-1.5
                             bg-primary text-bg text-xs
                             font-bold px-4 py-2
                             rounded-xl active:scale-95
                             transition-all">
                  <Zap size={12} />
                  Activate Rules
                </button>
                <button
                  onClick={() =>
                    sendMessage(
                      `Tell me more about these rules`)}
                  className="bg-card border border-card2
                             text-muted text-xs font-bold
                             px-4 py-2 rounded-xl
                             active:scale-95 transition-all">
                  Learn More
                </button>
              </div>
            )}
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Quick suggestions */}
      {showSuggestions && (
        <div className="px-4 mb-3 flex-shrink-0">
          <div className="flex gap-2 overflow-x-auto
                          scrollbar-hide pb-1">
            {SUGGESTIONS.map((s, i) => (
              <button
                key={i}
                onClick={() => sendMessage(s.text)}
                className="flex-shrink-0 flex items-center
                           gap-1.5 bg-card border border-card2
                           rounded-xl px-3 py-2
                           active:scale-95 transition-all">
                <span className="text-sm">{s.icon}</span>
                <span className="text-muted text-xs
                                 whitespace-nowrap">
                  {s.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-4 pb-3 flex-shrink-0
                      border-t border-card2 pt-3 bg-bg">
        <div className="flex items-end gap-2 bg-card
                        border border-card2 rounded-2xl
                        px-4 py-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            placeholder="Ask me anything..."
            rows={1}
            className="flex-1 bg-transparent text-white
                       text-sm placeholder-muted
                       resize-none focus:outline-none
                       max-h-24"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="flex-shrink-0 w-9 h-9 rounded-xl
                       bg-primary flex items-center
                       justify-center active:scale-90
                       transition-all disabled:opacity-40">
            {loading
              ? <LoadingSpinner />
              : <Send size={16} className="text-bg" />}
          </button>
        </div>
        <p className="text-muted text-xs text-center mt-2">
          Powered by Groq · SwiftyEx Hackfest 2026
        </p>
      </div>
    </div>
  )
}