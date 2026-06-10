import { useEffect } from 'react'
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react'

const ICONS = {
  success: <CheckCircle size={18} className="text-primary" />,
  error:   <XCircle size={18} className="text-danger" />,
  warning: <AlertCircle size={18} className="text-amber" />,
}

const BORDERS = {
  success: 'border-primary/30',
  error:   'border-danger/30',
  warning: 'border-amber/30',
}

export function Toast({ id, type = 'success', message, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(id), 3000)
    return () => clearTimeout(timer)
  }, [id, onRemove])

  return (
    <div className={`flex items-center gap-3 bg-card border
                     ${BORDERS[type]} rounded-2xl px-4 py-3
                     shadow-lg animate-slide-up min-w-72
                     max-w-sm`}>
      {ICONS[type]}
      <p className="text-white text-sm flex-1">{message}</p>
      <button onClick={() => onRemove(id)}>
        <X size={14} className="text-muted" />
      </button>
    </div>
  )
}

export function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed top-4 left-0 right-0 z-50
                    flex flex-col items-center gap-2 px-4
                    pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto w-full
                                    flex justify-center">
          <Toast {...t} onRemove={onRemove} />
        </div>
      ))}
    </div>
  )
}