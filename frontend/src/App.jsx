import { BrowserRouter, Routes, Route, Navigate }
  from 'react-router-dom'
import { useState, useCallback, useEffect } from 'react'
import Dashboard   from './pages/Dashboard'
import Holdings    from './pages/Holdings'
import AiChat      from './pages/AiChat'
import Rules       from './pages/Rules'
import CreateRule  from './pages/CreateRule'
import Navbar      from './components/Navbar'
import LoadingSpinner from './components/LoadingSpinner'
import Splash      from './components/Splash'
import { ToastContainer } from './components/Toast'
import { useToast } from './hooks/useToast'
import { userApi } from './services/api'

export default function App() {
  const [user, setUser]             = useState(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)
  const [showSplash, setShowSplash] = useState(true)
  const { toasts, removeToast, toast } = useToast()

  const initApp = useCallback(async () => {
    try {
      const tg = window.Telegram?.WebApp
      if (tg) { tg.ready(); tg.expand() }

      const firstName =
        tg?.initDataUnsafe?.user?.first_name || 'Trader'
      const username =
        tg?.initDataUnsafe?.user?.username   || null

      const res = await userApi.register(firstName, username)
      setUser(res.data)
    } catch {
      setError('Failed to connect. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const initialize = async () => {
      await initApp()
    }

    initialize()
  }, [initApp])

  if (showSplash) {
    return <Splash onDone={() => setShowSplash(false)} />
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center
                      justify-center min-h-screen
                      bg-bg gap-4">
        <div className="text-4xl font-black">
          <span className="text-white">Swifty </span>
          <span className="text-primary">Autopilot</span>
        </div>
        <LoadingSpinner />
        <p className="text-muted text-sm">
          Starting your autopilot...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center
                      justify-center min-h-screen
                      bg-bg gap-4 px-6">
        <div className="text-5xl">⚠️</div>
        <p className="text-white font-bold text-lg
                      text-center">
          Connection Failed
        </p>
        <p className="text-muted text-sm text-center">
          {error}
        </p>
        <button
          onClick={initApp}
          className="mt-4 bg-primary text-bg font-bold
                     px-6 py-3 rounded-xl">
          Try Again
        </button>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <ToastContainer
        toasts={toasts}
        onRemove={removeToast}
      />
      <div className="min-h-screen bg-bg flex flex-col">
        <main className="flex-1 pb-24">
          <Routes>
            <Route path="/"
              element={
                <Dashboard user={user} toast={toast} />
              }
            />
            <Route path="/holdings"
              element={
                <Holdings user={user} toast={toast} />
              }
            />
            <Route path="/ai"
              element={
                <AiChat user={user} toast={toast} />
              }
            />
            <Route path="/rules"
              element={
                <Rules toast={toast} />
              }
              
            />
            <Route path="*"
              element={<Navigate to="/" replace />}
            />
            <Route path="/create"
  element={<CreateRule toast={toast} />}
/>
          </Routes>
        </main>
        <Navbar />
      </div>
    </BrowserRouter>
  )
}