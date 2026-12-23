import {Check} from "lucide-react"
import {useCallback, useEffect, useRef, useState} from "react"
import "./echo-gate.css"

export interface EchoGateResult {
  accuracy: number
  attempts: number
  method: "rhythm" | "hold"
}

export interface EchoGateProps {
  /** The irreversible action being guarded, e.g. "永久删除相册". */
  actionLabel?: string
  /** The thing the action applies to, e.g. "「海岸」· 128 张照片". */
  targetLabel?: string
  /** Beat offsets in ms from the first beat. Defaults to a preset that rotates per attempt. */
  pattern?: number[]
  onConfirm?: (result: EchoGateResult) => void
  onFail?: (attempts: number) => void
}

type Phase = "idle" | "listening" | "echoing" | "passed" | "failed"

// Beat offsets (ms). Distinct shapes: syncopated, gallop, heartbeat, triplet-ish.
const PRESETS: number[][] = [
  [0, 420, 760, 1240],
  [0, 300, 620, 1180],
  [0, 560, 860, 1400],
  [0, 380, 980, 1320],
]

const ECHO_TIMEOUT = 6000
const HOLD_MS = 1200

export function EchoGate({
  actionLabel = "永久删除相册",
  targetLabel = "「海岸」· 128 张照片，删除后无法恢复",
  pattern,
  onConfirm,
  onFail,
}: EchoGateProps) {
  const [phase, setPhase] = useState<Phase>("idle")
  const [attempts, setAttempts] = useState(0)
  const [activeBeat, setActiveBeat] = useState(-1)
  const [taps, setTaps] = useState<number[]>([])
  const [errors, setErrors] = useState<number[]>([])
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [holdProgress, setHoldProgress] = useState(0)
  const [ripples, setRipples] = useState<{id: number; x: number; y: number}[]>([])

  const timers = useRef<number[]>([])
  const echoStart = useRef(0)
  const tapTimes = useRef<number[]>([])
  const holdRaf = useRef(0)
  const holdStart = useRef(0)
  const rippleId = useRef(0)
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  const beats = pattern && pattern.length >= 3 ? pattern : PRESETS[attempts % PRESETS.length]
  const span = beats[beats.length - 1] + 500

  const clearTimers = () => {
    timers.current.forEach(t => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(
    () => () => {
      clearTimers()
      cancelAnimationFrame(holdRaf.current)
    },
    [],
  )

  const finish = useCallback(
    (ok: boolean, acc: number, errs: number[]) => {
      clearTimers()
      setActiveBeat(-1)
      setErrors(errs)
      setAccuracy(acc)
      setAttempts(a => a + 1)
      if (ok) {
        setPhase("passed")
        onConfirm?.({accuracy: acc, attempts: attempts + 1, method: "rhythm"})
      } else {
        setPhase("failed")
        onFail?.(attempts + 1)
      }
    },
    [attempts, onConfirm, onFail],
  )

  const playPattern = useCallback(() => {
    clearTimers()
    setTaps([])
    setErrors([])
    setAccuracy(null)
    setPhase("listening")
    beats.forEach((offset, i) => {
      timers.current.push(window.setTimeout(() => setActiveBeat(i), offset))
      timers.current.push(window.setTimeout(() => setActiveBeat(-1), offset + 240))
    })
    timers.current.push(
      window.setTimeout(() => {
        setPhase("echoing")
        echoStart.current = performance.now()
        tapTimes.current = []
        timers.current.push(
          window.setTimeout(() => {
            if (phaseRef.current === "echoing") finish(false, 0, [])
          }, ECHO_TIMEOUT),
        )
      }, beats[beats.length - 1] + 650),
    )
  }, [beats, finish])

  const registerTap = useCallback(
    (x = 50, y = 50) => {
      if (phaseRef.current !== "echoing") return
      const now = performance.now()
      tapTimes.current = [...tapTimes.current, now]
      const rel = tapTimes.current.map(t => t - tapTimes.current[0])
      setTaps(rel)
      const id = ++rippleId.current
      setRipples(r => [...r.slice(-5), {id, x, y}])
      window.setTimeout(() => setRipples(r => r.filter(rp => rp.id !== id)), 650)

      if (tapTimes.current.length < beats.length) return
      const errs = beats.slice(1).map((b, i) => rel[i + 1] - rel[i] - (b - beats[i]))
      const ok = errs.every(
        (e, i) => Math.abs(e) <= Math.max(190, (beats[i + 1] - beats[i]) * 0.38),
      )
      const meanAbs = errs.reduce((s, e) => s + Math.abs(e), 0) / errs.length
      const acc = Math.max(0, Math.min(100, Math.round(100 - meanAbs / 3.2)))
      finish(ok, acc, errs)
    },
    [beats, finish],
  )

  const onPadPointer = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    registerTap(
      ((e.clientX - rect.left) / rect.width) * 100,
      ((e.clientY - rect.top) / rect.height) * 100,
    )
  }

  const onPadKey = (e: React.KeyboardEvent) => {
    if ((e.code === "Space" || e.code === "Enter") && !e.repeat) {
      e.preventDefault()
      registerTap()
    }
  }

  // Accessible fallback: press-and-hold to confirm instead of tapping rhythm.
  const holdTick = useCallback(() => {
    const p = Math.min(1, (performance.now() - holdStart.current) / HOLD_MS)
    setHoldProgress(p)
    if (p >= 1) {
      setAttempts(a => a + 1)
      setPhase("passed")
      setAccuracy(null)
      onConfirm?.({accuracy: 100, attempts: attempts + 1, method: "hold"})
      return
    }
    holdRaf.current = requestAnimationFrame(holdTick)
  }, [attempts, onConfirm])

  const holdDown = () => {
    if (phaseRef.current === "passed") return
    holdStart.current = performance.now()
    cancelAnimationFrame(holdRaf.current)
    holdRaf.current = requestAnimationFrame(holdTick)
  }
  const holdUp = () => {
    cancelAnimationFrame(holdRaf.current)
    if (phaseRef.current !== "passed") setHoldProgress(0)
  }

  const reset = () => {
    clearTimers()
    setPhase("idle")
    setTaps([])
    setErrors([])
    setAccuracy(null)
    setHoldProgress(0)
    setActiveBeat(-1)
  }

  const statusText =
    phase === "idle"
      ? "先听一段节奏，再原样敲回来，敲对了才放行。"
      : phase === "listening"
        ? "听好这段节奏……"
        : phase === "echoing"
          ? `轮到你了：在下方敲 ${beats.length} 下（已敲 ${taps.length}）`
          : phase === "passed"
            ? accuracy !== null
              ? `节奏对上了，准确度 ${accuracy}% —— 已放行。`
              : "已通过长按确认放行。"
            : "节奏没对上，已拦截。可以重听一段新的。"

  return (
    <div className={`eg-root eg-${phase}`}>
      <div className="eg-card">
        <div className="eg-head">
          <span className="eg-badge">不可逆操作</span>
          <span className="eg-attempts" aria-label={`已尝试 ${attempts} 次`}>
            尝试 {attempts}
          </span>
        </div>
        <h3 className="eg-title">{actionLabel}</h3>
        <p className="eg-target">{targetLabel}</p>

        <div className="eg-staff" aria-hidden="true">
          {[0, 1, 2].map(line => (
            <span key={line} className="eg-line" style={{top: `${26 + line * 24}%`}} />
          ))}
          {beats.map((offset, i) => (
            <span
              key={`beat-${i}`}
              className={`eg-beat${activeBeat === i ? " eg-beat-on" : ""}${
                phase === "echoing" || phase === "passed" || phase === "failed"
                  ? taps.length > i
                    ? " eg-beat-hit"
                    : ""
                  : ""
              }`}
              style={{left: `${8 + (offset / span) * 84}%`}}
            />
          ))}
          {taps.map((t, i) => (
            <span
              key={`tap-${i}`}
              className={`eg-tapmark${
                phase === "failed" && i > 0 && Math.abs(errors[i - 1] ?? 0) > 190
                  ? " eg-tapmark-off"
                  : ""
              }`}
              style={{left: `${8 + (Math.min(t, span) / span) * 84}%`}}
            />
          ))}
        </div>

        <p className="eg-status" role="status" aria-live="polite">
          {statusText}
        </p>

        {phase === "idle" || phase === "failed" ? (
          <button type="button" className="eg-play" onClick={playPattern}>
            {phase === "failed" ? "重听一段新节奏" : "播放节奏"}
          </button>
        ) : null}

        {(phase === "listening" || phase === "echoing") && (
          <button
            type="button"
            className="eg-pad"
            aria-label={`敲击区：敲 ${beats.length} 下复现节奏，也可用空格键`}
            onPointerDown={onPadPointer}
            onKeyDown={onPadKey}
          >
            {ripples.map(r => (
              <span key={r.id} className="eg-ripple" style={{left: `${r.x}%`, top: `${r.y}%`}} />
            ))}
            <span className="eg-pad-text">
              {phase === "listening" ? "先听…" : `敲这里 · ${taps.length}/${beats.length}`}
            </span>
          </button>
        )}

        {phase === "passed" && (
          <div className="eg-done">
            <span className="eg-check" aria-hidden="true">
              <Check size="1em" aria-hidden="true" />
            </span>
            <button type="button" className="eg-reset" onClick={reset}>
              再试一次
            </button>
          </div>
        )}

        {phase !== "passed" && (
          <button
            type="button"
            className="eg-hold"
            aria-label="无障碍替代：长按确认"
            onPointerDown={holdDown}
            onPointerUp={holdUp}
            onPointerLeave={holdUp}
            onKeyDown={e => {
              if ((e.code === "Space" || e.code === "Enter") && !e.repeat) holdDown()
            }}
            onKeyUp={holdUp}
          >
            <span className="eg-hold-fill" style={{width: `${holdProgress * 100}%`}} />
            <span className="eg-hold-text">敲不准？长按 1.2 秒确认</span>
          </button>
        )}
      </div>
    </div>
  )
}
