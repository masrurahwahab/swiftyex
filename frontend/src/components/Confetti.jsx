import { useEffect, useRef } from 'react'

const COLORS = [
  '#00D4AA', '#F59E0B', '#8B5CF6',
  '#EF4444', '#FFFFFF', '#00C4FF'
]

export default function Confetti({ active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return

    const canvas  = canvasRef.current
    if (!canvas) return
    const ctx     = canvas.getContext('2d')
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight

    const particles = Array.from({ length: 120 }, () => ({
      x:       Math.random() * canvas.width,
      y:       Math.random() * canvas.height - canvas.height,
      r:       Math.random() * 6 + 2,
      color:   COLORS[Math.floor(Math.random() * COLORS.length)],
      speed:   Math.random() * 4 + 2,
      angle:   Math.random() * Math.PI * 2,
      spin:    Math.random() * 0.2 - 0.1,
      opacity: 1,
    }))

    let frame
    let tick = 0

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particles.forEach(p => {
        p.y      += p.speed
        p.x      += Math.sin(p.angle) * 2
        p.angle  += p.spin
        p.opacity = Math.max(0, 1 - tick / 120)

        ctx.save()
        ctx.globalAlpha = p.opacity
        ctx.fillStyle   = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })

      tick++
      if (tick < 150) {
        frame = requestAnimationFrame(draw)
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }

    draw()
    return () => cancelAnimationFrame(frame)
  }, [active])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none"
    />
  )
}