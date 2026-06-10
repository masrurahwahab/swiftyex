import { useEffect, useState } from 'react'
import { streakApi } from '../services/api'

export default function StreakCard() {
  const [streak, setStreak] = useState(null)
  const [newBadges, setNewBadges] = useState([])
  const [showBadge, setShowBadge] = useState(false)

  useEffect(() => {
    let active = true
    let timeoutId

    const load = async () => {
      try {
        const res = await streakApi.recordOpen()
        if (!active) return

        setStreak(res.data)

        if (res.data.newBadges?.length > 0) {
          setNewBadges(res.data.newBadges)
          setShowBadge(true)
          timeoutId = window.setTimeout(() => {
            if (active) setShowBadge(false)
          }, 4000)
        }
      } catch {
        // Silent fail
      }
    }

    void load()

    return () => {
      active = false
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [])

  if (!streak) return null

  return (
    <>
      {/* New badge popup */}
      {showBadge && newBadges.map((badge, i) => (
        <div
          key={i}
          className="fixed top-4 left-1/2 -translate-x-1/2
                     z-50 bg-amber border border-amber/50
                     rounded-2xl px-6 py-3 shadow-lg
                     animate-bounce">
          <p className="text-bg font-black text-center">
            🎉 New Badge!
          </p>
          <p className="text-bg text-sm text-center mt-1">
            {badge}
          </p>
        </div>
      ))}

      {/* Streak card */}
      <div className="bg-gradient-to-r from-amber/20
                      to-danger/20 border border-amber/30
                      rounded-2xl p-4 mb-4">
        <div className="flex items-center
                        justify-between">
          <div className="flex items-center gap-3">
            {/* Fire emoji — grows with streak */}
            <div className={`text-center leading-none
              ${streak.currentStreak >= 30
                ? 'text-5xl'
                : streak.currentStreak >= 7
                  ? 'text-4xl'
                  : 'text-3xl'}`}>
              {streak.fireEmoji}
            </div>
            <div>
              <p className="text-white font-black text-2xl
                            leading-none">
                {streak.currentStreak}
                <span className="text-amber text-sm
                                 font-normal ml-1">
                  day streak
                </span>
              </p>
              <p className="text-muted text-xs mt-1">
                {streak.message}
              </p>
            </div>
          </div>

          {/* Longest streak */}
          <div className="text-right">
            <p className="text-muted text-xs">Best</p>
            <p className="text-amber font-black text-lg">
              {streak.longestStreak}🏅
            </p>
          </div>
        </div>

        {/* Streak progress bar */}
        {streak.currentStreak > 0 && (
          <div className="mt-3">
            {/* Next milestone */}
            {(() => {
              const milestones = [7, 14, 30, 100]
              const next = milestones.find(
                m => m > streak.currentStreak) || 100
              const prev = milestones[
                milestones.indexOf(next) - 1] || 0
              const progress = ((streak.currentStreak - prev)
                / (next - prev)) * 100

              return (
                <>
                  <div className="flex justify-between
                                  mb-1">
                    <span className="text-muted text-xs">
                      {streak.currentStreak} days
                    </span>
                    <span className="text-amber text-xs">
                      {next} day milestone 🎯
                    </span>
                  </div>
                  <div className="w-full bg-card2
                                  rounded-full h-2">
                    <div
                      className="bg-amber rounded-full h-2
                                 transition-all duration-500"
                      style={{
                        width: `${Math.min(progress, 100)}%`
                      }}
                    />
                  </div>
                </>
              )
            })()}
          </div>
        )}

        {/* Badges row */}
        {streak.badges?.length > 0 && (
          <div className="mt-3 pt-3 border-t
                          border-amber/20">
            <p className="text-muted text-xs mb-2">
              MY BADGES
            </p>
            <div className="flex gap-2 overflow-x-auto
                            scrollbar-hide pb-1">
              {streak.badges.map((badge, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 bg-card2
                             rounded-xl px-3 py-1.5
                             border border-amber/20">
                  <p className="text-white text-xs
                                whitespace-nowrap">
                    {badge}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}