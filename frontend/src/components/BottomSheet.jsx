import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function BottomSheet({
  isOpen,
  onClose,
  title,
  children
}) {
  // Prevent background scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-40
                   backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50
                      bg-card rounded-t-3xl border-t
                      border-card2 animate-slide-up
                      max-h-[90vh] overflow-y-auto">

        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-card2" />
        </div>

        {/* Header */}
        {title && (
          <div className="flex items-center justify-between
                          px-5 py-3 border-b border-card2">
            <h3 className="text-white font-bold text-lg">
              {title}
            </h3>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-card2
                         flex items-center justify-center">
              <X size={16} className="text-muted" />
            </button>
          </div>
        )}

        {/* Content */}
        <div className="px-5 py-4 pb-10">
          {children}
        </div>
      </div>
    </>
  )
}