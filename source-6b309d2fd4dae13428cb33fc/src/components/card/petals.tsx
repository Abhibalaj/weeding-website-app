import { useCallback, useEffect, useRef } from 'react'

const INKS = ['#b81f56', '#d6457a', '#fff1d0', '#d9730d', '#e9900f']
const MAX_PETALS = 420

type Petal = {
  x: number
  y: number
  size: number
  fall: number
  sway: number
  phase: number
  spin: number
  ink: string
}

/** Phoolon ki barish. `shower(n)` drops n petals from above the screen. */
export function usePetals() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const petals = useRef<Petal[]>([])
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const shower = useCallback((count: number) => {
    const canvas = canvasRef.current
    const pen = canvas?.getContext('2d')
    if (!canvas || !pen) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const width = window.innerWidth
    const height = window.innerHeight
    const room = MAX_PETALS - petals.current.length
    for (let i = 0; i < Math.min(count, room); i++) {
      petals.current.push({
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.9,
        size: 6 + Math.random() * 8,
        fall: 110 + Math.random() * 150,
        sway: 14 + Math.random() * 30,
        phase: Math.random() * Math.PI * 2,
        spin: 1 + Math.random() * 3,
        ink: INKS[Math.floor(Math.random() * INKS.length)],
      })
    }
    if (frame.current) return

    let last = performance.now()
    const draw = (time: number) => {
      const w = window.innerWidth
      const h = window.innerHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      if (canvas.width !== Math.round(w * ratio)) {
        canvas.width = Math.round(w * ratio)
      }
      if (canvas.height !== Math.round(h * ratio)) {
        canvas.height = Math.round(h * ratio)
      }
      const delta = Math.min(0.05, (time - last) / 1000)
      last = time
      pen.setTransform(ratio, 0, 0, ratio, 0, 0)
      pen.clearRect(0, 0, w, h)

      petals.current = petals.current.filter((petal) => petal.y < h + 30)
      for (const petal of petals.current) {
        petal.y += petal.fall * delta
        petal.phase += petal.spin * delta
        pen.save()
        pen.translate(petal.x + Math.sin(petal.phase) * petal.sway, petal.y)
        pen.rotate(petal.phase)
        pen.scale(1, 0.35 + Math.abs(Math.cos(petal.phase)) * 0.4)
        pen.fillStyle = petal.ink
        pen.beginPath()
        pen.moveTo(-petal.size, 0)
        pen.quadraticCurveTo(0, -petal.size, petal.size, 0)
        pen.quadraticCurveTo(0, petal.size, -petal.size, 0)
        pen.fill()
        pen.restore()
      }
      frame.current = petals.current.length ? requestAnimationFrame(draw) : 0
    }
    frame.current = requestAnimationFrame(draw)
  }, [])

  return { canvasRef, shower }
}
