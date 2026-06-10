import { useEffect, useState } from 'react'
import { Zap } from 'lucide-react'

export default function Splash({ onDone }) {
  const [stage, setStage] = useState(0)

  useEffect(() => {
    // Stage 0 → show logo
    const t1 = setTimeout(() => setStage(1), 800)
    // Stage 1 → show tagline
    const t2 = setTimeout(() => setStage(2), 1600)
    // Stage 2 → fade out
    const t3 = setTimeout(() => onDone(), 2600)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [onDone])

  return (
    <div className={`fixed inset-0 bg-bg z-50
                     flex flex-col items-center
                     justify-center gap-6
                     transition-opacity duration-500
                     ${stage === 2
                       ? 'opacity-0'
                       : 'opacity-100'}`}>

      {/* Logo */}
      <div className={`transition-all duration-500
        ${stage >= 0
          ? 'scale-100 opacity-100'
          : 'scale-50 opacity-0'}`}>
        <div className="w-24 h-24 rounded-3xl bg-primary/20
                        border border-primary/30
                        flex items-center justify-center
                        mb-4 mx-auto">
          <Zap size={48} className="text-primary" />
        </div>
        <div className="text-center">
          <h1 className="text-5xl font-black">
            <span className="text-white">Swifty </span>
            <span className="text-primary">Autopilot</span>
          </h1>
        </div>
      </div>

      {/* Tagline */}
      <p className={`text-muted text-lg italic
                     transition-all duration-500
        ${stage >= 1
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-4'}`}>
        Set it. Forget it. Stack crypto.
      </p>

      {/* Loader */}
      <div className={`transition-all duration-500
        ${stage >= 1
          ? 'opacity-100'
          : 'opacity-0'}`}>
        <div className="flex gap-1.5">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-primary
                         animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}