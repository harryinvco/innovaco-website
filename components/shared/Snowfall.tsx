'use client'

import { useEffect, useRef } from 'react'
import { useFestiveSeason } from '@/components/shared/useFestiveSeason'

/** Crystal blue: visible on the white sections, still snow on the navy ones. */
const FLAKE_COLOUR = '#7FC2EE'

interface Flake {
  x: number
  y: number
  radius: number
  speed: number
  drift: number
  phase: number
  opacity: number
}

/** Roughly one flake per 26,000 px² of viewport, clamped so phones stay light. */
function flakeCount(width: number, height: number): number {
  return Math.round(Math.min(90, Math.max(24, (width * height) / 26000)))
}

/**
 * Canvas snow, drawn once per frame rather than as dozens of animating DOM
 * nodes. Sits above the page but below the header and the mobile action bar,
 * and never takes pointer events.
 */
export function Snowfall() {
  const festive = useFestiveSeason()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!festive) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduceMotion.matches) return

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let flakes: Flake[] = []
    let frame = 0
    let last = performance.now()

    const spawn = (atTop: boolean): Flake => ({
      x: Math.random() * width,
      y: atTop ? -10 : Math.random() * height,
      radius: 1 + Math.random() * 2.4,
      speed: 14 + Math.random() * 34,
      drift: 6 + Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.4 + Math.random() * 0.45,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      flakes = Array.from({ length: flakeCount(width, height) }, () => spawn(false))
    }

    const draw = (now: number) => {
      // Seconds since the last frame, capped so a backgrounded tab does not
      // teleport every flake down the screen when it comes back.
      const delta = Math.min((now - last) / 1000, 0.05)
      last = now

      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = FLAKE_COLOUR

      for (const flake of flakes) {
        flake.y += flake.speed * delta
        flake.phase += delta
        const x = flake.x + Math.sin(flake.phase) * flake.drift

        if (flake.y - flake.radius > height) {
          Object.assign(flake, spawn(true))
          continue
        }

        ctx.globalAlpha = flake.opacity
        ctx.beginPath()
        ctx.arc(x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }

    const start = () => {
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
    const stop = () => cancelAnimationFrame(frame)

    // Nothing to animate while the tab is hidden.
    const onVisibility = () => (document.hidden ? stop() : start())

    resize()
    start()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)

    // Someone can switch reduced motion on mid-visit.
    const onPreferenceChange = () => {
      if (reduceMotion.matches) {
        stop()
        ctx.clearRect(0, 0, width, height)
      } else {
        start()
      }
    }
    reduceMotion.addEventListener('change', onPreferenceChange)

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      reduceMotion.removeEventListener('change', onPreferenceChange)
    }
  }, [festive])

  if (!festive) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 hidden motion-safe:block"
    />
  )
}
