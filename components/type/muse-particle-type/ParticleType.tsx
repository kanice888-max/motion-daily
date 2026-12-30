import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import "./particle-type.css"

export type ParticleTypeScheme = "star" | "ink" | "moss"

export type ParticleTypeProps = {
  /** Headline text formed by the particles. Short lines read best; "\n" breaks lines. */
  text: string
  /** Pointer scatter radius in px. Default 92. */
  scatter?: number
  /** Spring-back strength, 1 (lazy drift) to 10 (snappy). Default 5. */
  spring?: number
  /** Particle radius in px. Default 1.6. */
  dotSize?: number
  /** Panel height in px. Default 160. */
  height?: number
  scheme?: ParticleTypeScheme
  /** Gently burst once when first scrolled into view (list previews). Default false. */
  introBurst?: boolean
  /** Increment to burst the particles from the centre (host-triggered demo / replay). */
  burstKey?: number
  /** Called once per burst, with the burst origin in panel coordinates. */
  onBurst?: (origin: { x: number; y: number }) => void
  /** Accessible name. Default: the text itself. */
  label?: string
  className?: string
  style?: CSSProperties
}

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  hx: number
  hy: number
  accent: boolean
  alpha: number
  r: number
}

const MAX_PARTICLES = 2600
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * A headline made of particles. At rest the dots sit on the glyphs and the
 * line reads as dotted type; the pointer pushes nearby dots aside, a click
 * bursts them outward, and springs pull every dot back to its home point so
 * the words reassemble. Changing `text` re-homes the same particles, so one
 * headline morphs into the next instead of cutting.
 */
export function ParticleType({
  text,
  scatter = 92,
  spring = 5,
  dotSize = 1.6,
  height = 160,
  scheme = "star",
  introBurst = false,
  burstKey = 0,
  onBurst,
  label,
  className,
  style,
}: ParticleTypeProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef(0)
  const runningRef = useRef(false)
  const visibleRef = useRef(true)
  const reducedRef = useRef(false)
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: -999, y: -999, active: false })
  const sizeRef = useRef({ w: 0, h: 0 })
  const colorsRef = useRef({ ink: "#dbe6ff", accent: "#ffc46b" })
  const paramsRef = useRef({ scatter, spring, dotSize })
  paramsRef.current = { scatter, spring, dotSize }
  const burstCbRef = useRef(onBurst)
  burstCbRef.current = onBurst
  const lastBurstKeyRef = useRef(burstKey)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const { w, h } = sizeRef.current
    ctx.clearRect(0, 0, w, h)
    const { ink, accent } = colorsRef.current
    // Faint static specks so the panel reads as a field, not a void.
    ctx.fillStyle = ink
    for (let i = 0; i < 46; i++) {
      const sx = ((i * 137.5) % 100) / 100 * w
      const sy = ((i * 89.3 + 31) % 100) / 100 * h
      ctx.globalAlpha = 0.10 + (i % 4) * 0.035
      ctx.beginPath()
      ctx.arc(sx, sy, 0.9, 0, Math.PI * 2)
      ctx.fill()
    }
    for (const p of particlesRef.current) {
      ctx.globalAlpha = p.alpha
      ctx.fillStyle = p.accent ? accent : ink
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }, [])

  const step = useCallback(() => {
    const { scatter: radius, spring: springVal } = paramsRef.current
    const k = 0.018 + clamp(springVal, 1, 10) * 0.009
    const pointer = pointerRef.current
    let energy = 0
    for (const p of particlesRef.current) {
      p.vx += (p.hx - p.x) * k
      p.vy += (p.hy - p.y) * k
      if (pointer.active && !reducedRef.current) {
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < radius * radius && d2 > 0.01) {
          const d = Math.sqrt(d2)
          const force = (1 - d / radius) * 2.4
          // Radial push plus a slight tangential swirl, like dust in a draught.
          p.vx += (dx / d) * force + (-dy / d) * force * 0.35
          p.vy += (dy / d) * force + (dx / d) * force * 0.35
        }
      }
      p.vx *= 0.86
      p.vy *= 0.86
      p.x += p.vx
      p.y += p.vy
      energy += Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.hx - p.x) * 0.02
    }
    draw()
    if (energy > 0.6 && visibleRef.current && !document.hidden) {
      rafRef.current = requestAnimationFrame(step)
    } else {
      runningRef.current = false
      // Settle exactly on the glyphs so the resting frame is crisp.
      if (!pointer.active) {
        for (const p of particlesRef.current) { p.x = p.hx; p.y = p.hy; p.vx = 0; p.vy = 0 }
        draw()
      }
    }
  }, [draw])

  const start = useCallback(() => {
    if (runningRef.current || reducedRef.current) return
    runningRef.current = true
    rafRef.current = requestAnimationFrame(step)
  }, [step])

  const burst = useCallback((ox: number, oy: number, strength = 1) => {
    if (reducedRef.current) return
    const radius = paramsRef.current.scatter * 2.4
    for (const p of particlesRef.current) {
      const dx = p.x - ox
      const dy = p.y - oy
      const d = Math.hypot(dx, dy) || 1
      if (d < radius) {
        const force = (1 - d / radius) * 7.5 * strength + 0.6
        p.vx += (dx / d) * force + (Math.random() - 0.5) * 1.6
        p.vy += (dy / d) * force + (Math.random() - 0.5) * 1.6 - 0.8
      }
    }
    burstCbRef.current?.({ x: ox, y: oy })
    start()
  }, [start])

  /** Sample the glyphs of `text` and re-home the particle pool onto them. */
  const resample = useCallback(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const w = wrap.clientWidth
    const h = wrap.clientHeight
    if (w < 40 || h < 40) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const ctx = canvas.getContext("2d")
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    sizeRef.current = { w, h }

    const cs = getComputedStyle(wrap)
    colorsRef.current = {
      ink: cs.getPropertyValue("--md-pt-ink").trim() || "#dbe6ff",
      accent: cs.getPropertyValue("--md-pt-accent").trim() || "#ffc46b",
    }
    const family = cs.fontFamily || "sans-serif"

    const rawLines = text.split("\n").map(s => s.trim()).filter(Boolean)
    if (rawLines.length === 0) {
      particlesRef.current = []
      draw()
      return
    }

    const off = document.createElement("canvas")
    off.width = w
    off.height = h
    const octx = off.getContext("2d", { willReadFrequently: true })
    if (!octx) return
    // Wrap long lines instead of shrinking them into illegibility.
    octx.font = `800 24px ${family}`
    const lines: string[] = []
    for (const raw of rawLines) {
      if (octx.measureText(raw).width <= w * 0.92) { lines.push(raw); continue }
      let current = ""
      for (const ch of raw) {
        if (current && octx.measureText(current + ch).width > w * 0.92) {
          lines.push(current)
          current = ch === " " ? "" : ch
        } else current += ch
      }
      if (current) lines.push(current)
    }
    octx.font = `800 100px ${family}`
    const widest = Math.max(...lines.map(line => octx.measureText(line).width), 1)
    const fontSize = clamp(
      Math.min(((w * 0.92) / widest) * 100, (h * 0.70) / lines.length, 104),
      14,
      104,
    )
    octx.font = `800 ${fontSize}px ${family}`
    octx.textAlign = "center"
    octx.textBaseline = "middle"
    octx.fillStyle = "#000"
    const lineHeight = fontSize * 1.14
    const startY = h / 2 - ((lines.length - 1) * lineHeight) / 2
    lines.forEach((line, i) => octx.fillText(line, w / 2, startY + i * lineHeight))

    const { dotSize: dot } = paramsRef.current
    let stepSize = clamp(dot * 2.1, 3, 7)
    let homes: { x: number; y: number }[] = []
    for (let attempt = 0; attempt < 4; attempt++) {
      const img = octx.getImageData(0, 0, w, h).data
      homes = []
      for (let y = stepSize / 2; y < h; y += stepSize) {
        for (let x = stepSize / 2; x < w; x += stepSize) {
          const idx = (Math.floor(y) * w + Math.floor(x)) * 4
          if (img[idx + 3] > 128) homes.push({ x, y })
        }
      }
      if (homes.length <= MAX_PARTICLES) break
      stepSize *= Math.sqrt(homes.length / MAX_PARTICLES) * 1.05
    }

    const prev = particlesRef.current
    const reduced = reducedRef.current
    particlesRef.current = homes.map((home, i) => {
      const old = prev[i]
      if (old) {
        return { ...old, hx: home.x, hy: home.y, r: Math.min(dot * (0.75 + (i % 5) * 0.12), stepSize * 0.45) }
      }
      const angle = Math.random() * Math.PI * 2
      const dist = reduced ? 0 : 26 + Math.random() * 54
      return {
        x: home.x + Math.cos(angle) * dist,
        y: home.y + Math.sin(angle) * dist,
        vx: 0,
        vy: 0,
        hx: home.x,
        hy: home.y,
        accent: Math.random() < 0.08,
        alpha: 0.65 + Math.random() * 0.35,
        r: Math.min(dot * (0.75 + Math.random() * 0.5), stepSize * 0.45),
      }
    })
    if (reduced) {
      for (const p of particlesRef.current) { p.x = p.hx; p.y = p.hy }
      draw()
    } else {
      start()
    }
  }, [text, draw, start])

  // Resample when the words, scheme colours or dot size change.
  useEffect(() => { resample() }, [resample, scheme, dotSize, height])

  // Host-triggered burst (demo button, tuning change, replay).
  useEffect(() => {
    if (burstKey !== lastBurstKeyRef.current) {
      lastBurstKeyRef.current = burstKey
      const { w, h } = sizeRef.current
      if (w > 0) burst(w / 2, h / 2, 1.6)
    }
  }, [burstKey, burst])

  // Reduced motion, visibility and resize handling.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const applyMotion = () => {
      reducedRef.current = mq.matches
      if (mq.matches) {
        cancelAnimationFrame(rafRef.current)
        runningRef.current = false
        for (const p of particlesRef.current) { p.x = p.hx; p.y = p.hy; p.vx = 0; p.vy = 0 }
        draw()
      }
    }
    applyMotion()
    mq.addEventListener("change", applyMotion)

    const wrap = wrapRef.current
    let introDone = false
    const io = wrap
      ? new IntersectionObserver(entries => {
          visibleRef.current = entries[0]?.isIntersecting ?? true
          if (visibleRef.current && introBurst && !introDone) {
            introDone = true
            setTimeout(() => {
              const { w, h } = sizeRef.current
              if (w > 0) burst(w / 2, h / 2, 0.55)
            }, 750)
          }
          if (visibleRef.current) start()
          else { cancelAnimationFrame(rafRef.current); runningRef.current = false }
        }, { threshold: 0.05 })
      : null
    if (wrap && io) io.observe(wrap)

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current)
        runningRef.current = false
      } else if (visibleRef.current) start()
    }
    document.addEventListener("visibilitychange", onVisibility)

    let resizeRaf = 0
    const ro = wrap
      ? new ResizeObserver(() => {
          cancelAnimationFrame(resizeRaf)
          resizeRaf = requestAnimationFrame(() => resample())
        })
      : null
    if (wrap && ro) ro.observe(wrap)

    return () => {
      mq.removeEventListener("change", applyMotion)
      io?.disconnect()
      ro?.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      cancelAnimationFrame(rafRef.current)
      cancelAnimationFrame(resizeRaf)
      runningRef.current = false
    }
  }, [draw, start, resample, burst, introBurst])

  const localPoint = (e: PointerEvent<HTMLDivElement>) => {
    const rect = wrapRef.current?.getBoundingClientRect()
    return rect ? { x: e.clientX - rect.left, y: e.clientY - rect.top } : { x: 0, y: 0 }
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const pt = localPoint(e)
    pointerRef.current = { ...pt, active: true }
    start()
  }
  const onPointerLeave = () => {
    pointerRef.current.active = false
    start()
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const pt = localPoint(e)
    burst(pt.x, pt.y)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      const { w, h } = sizeRef.current
      burst(w / 2, h / 2)
    }
  }

  return (
    <div
      ref={wrapRef}
      className={`md-pt${className ? ` ${className}` : ""}`}
      data-scheme={scheme}
      style={{ height, ...style }}
      role="img"
      aria-label={label ?? text}
      tabIndex={0}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    >
      <canvas ref={canvasRef} className="md-pt-canvas" aria-hidden="true" />
      <span className="md-pt-sr">{text}</span>
    </div>
  )
}
