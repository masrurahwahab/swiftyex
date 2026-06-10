import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Wallet, Bot, Zap } from 'lucide-react'

const tabs = [
  { path: '/',         icon: Home,   label: 'Home'     },
  { path: '/holdings', icon: Wallet, label: 'Holdings' },
  { path: '/ai',       icon: Bot,    label: 'AI Chat'  },
  { path: '/rules',    icon: Zap,    label: 'Rules'    },
]

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <>
      {/* Solid background blocker — prevents bleed-through */}
      <div className="fixed bottom-0 left-0 right-0 h-24
                      bg-bg z-40 pointer-events-none" />

      {/* Actual navbar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50
                      bg-card border-t border-card2
                      flex items-center justify-around
                      px-2 pt-2 pb-8">
        {tabs.map((tab) => {
          const Icon     = tab.icon
          const isActive = location.pathname === tab.path

          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className="flex flex-col items-center gap-1
                         flex-1 py-1 transition-all
                         duration-200 active:scale-90">
              <div className={`p-2 rounded-xl transition-all
                ${isActive
                  ? 'bg-primary/20'
                  : 'bg-transparent'}`}>
                <Icon
                  size={20}
                  className={isActive
                    ? 'text-primary'
                    : 'text-muted'}
                />
              </div>
              <span className={`text-xs font-medium
                ${isActive
                  ? 'text-primary'
                  : 'text-muted'}`}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </nav>
    </>
  )
}