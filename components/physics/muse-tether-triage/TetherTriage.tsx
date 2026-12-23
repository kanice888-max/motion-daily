import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, type LucideIcon } from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import "./tether-triage.css"

export type TetherAction = "archive" | "snooze" | "pin" | "later"

export interface TetherItem {
  id: string
  title: string
  meta: string
  tag: string
}

export interface TetherDecision {
  item: TetherItem
  action: TetherAction
  /** 1 = gentle pull, 2 = firm pull, 3 = long pull / fast flick */
  magnitude: 1 | 2 | 3
  /** Release speed along the chosen axis, px/ms. 0 for keyboard/buttons. */
  velocity: number
  label: string
}

export interface TetherActionConfig {
  /** Button / marker name, e.g. rename snooze to 延后处理 for a ticket queue. */
  name?: string
  /** Result labels for magnitude 1 / 2 / 3, shown in preview and status. */
  labels?: [string, string, string]
}

export interface TetherTriageProps {
  /** Queue to triage. Pass an empty array for the explicit empty state. */
  items: TetherItem[]
  label?: string
  /** Rename the four directions for the host queue; defaults are task triage. */
  actions?: Partial<Record<TetherAction, TetherActionConfig>>
  /** Scoped CSS-variable overrides, e.g. `{ "--mdt-bg": "#fff" }`. */
  style?: CSSProperties
  onDecision?: (decision: TetherDecision) => void
  /** Fired when the last item is decided, with the full decision list. */
  onComplete?: (decisions: TetherDecision[]) => void
  /** Fired when the user undoes a decision, so host state can roll back. */
  onUndo?: (decision: TetherDecision) => void
  /** Fired on reset / reload request; host may refill `items` in response. */
  onReset?: () => void
}

const ACTIONS: Record<TetherAction, { name: string; verb: string; hint: LucideIcon }> = {
  archive: { name: "归档", verb: "已归档", hint: ArrowLeft },
  snooze: { name: "稍后", verb: "已延后", hint: ArrowRight },
  pin: { name: "置顶", verb: "已置顶", hint: ArrowUp },
  later: { name: "降级", verb: "已降级", hint: ArrowDown },
}

const PREVIEW_AT = 26
const COMMIT_AT = 88
const FLICK_VELOCITY = 0.55

function actionFor(x: number, y: number): TetherAction | null {
  if (Math.max(Math.abs(x), Math.abs(y)) < PREVIEW_AT) return null
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? "archive" : "snooze"
  return y < 0 ? "pin" : "later"
}

function magnitudeFor(distance: number, velocity: number): 1 | 2 | 3 {
  if (distance > 168 || velocity > 1.15) return 3
  if (distance > 118 || velocity > 0.8) return 2
  return 1
}

const DEFAULT_LABELS: Record<TetherAction, [string, string, string]> = {
  archive: ["归档", "归档并标记完成", "归档并关闭提醒"],
  snooze: ["稍后 1 小时", "稍后 4 小时", "明天再看"],
  pin: ["置顶到今天", "置顶并提醒", "立即处理"],
  later: ["降为低优先级", "移到本周末", "移出本月计划"],
}

interface Sample { x: number; y: number; t: number }

export function TetherTriage({ items, label = "任务分诊", actions, style, onDecision, onComplete, onUndo, onReset }: TetherTriageProps) {
  const hintIcon = (action:TetherAction) => {
    const Icon = ACTIONS[action].hint
    return <Icon aria-hidden="true" size={15} strokeWidth={1.9} />
  }
  const actionName = (a: TetherAction) => actions?.[a]?.name ?? ACTIONS[a].name
  const decisionLabel = (a: TetherAction, m: 1 | 2 | 3) => actions?.[a]?.labels?.[m - 1] ?? DEFAULT_LABELS[a][m - 1]
  const [index, setIndex] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [phase, setPhase] = useState<"idle" | "drag" | "return" | "exit">("idle")
  const [status, setStatus] = useState("")
  const [history, setHistory] = useState<TetherDecision[]>([])
  const [stage, setStage] = useState({ w: 480, h: 260 })
  const [hint, setHint] = useState(true)
  useEffect(() => { const t = setTimeout(() => setHint(false), 2600); return () => clearTimeout(t) }, [])
  const stageRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = stageRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => setStage({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const drag = useRef<{ pointerId: number; startX: number; startY: number; baseX: number; baseY: number; samples: Sample[] } | null>(null)
  const frame = useRef<number>(0)
  const posRef = useRef(pos)
  posRef.current = pos
  const reduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  )

  useEffect(() => {
    if (items.length === 0 && (index !== 0 || history.length !== 0)) {
      setIndex(0)
      setHistory([])
      setPos({ x: 0, y: 0 })
      setPhase("idle")
    }
  }, [items.length, index, history.length])

  const item = items[index]
  const preview = phase === "drag" || phase === "return" ? actionFor(pos.x, pos.y) : null
  const distance = Math.max(Math.abs(pos.x), Math.abs(pos.y))
  const tension = Math.min(1, distance / 180)
  const previewMagnitude = magnitudeFor(distance, 0)

  const stopFrame = useCallback(() => cancelAnimationFrame(frame.current), [])
  useEffect(() => stopFrame, [stopFrame])

  const springBack = useCallback((from: { x: number; y: number }, velocity = { x: 0, y: 0 }) => {
    if (reduced) { setPos({ x: 0, y: 0 }); setPhase("idle"); return }
    setPhase("return")
    let p = { ...from }
    let v = { ...velocity }
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(32, now - last) / 1000
      last = now
      const stiffness = 210
      const damping = 17
      v = {
        x: v.x + (-stiffness * p.x - damping * v.x) * dt,
        y: v.y + (-stiffness * p.y - damping * v.y) * dt,
      }
      p = { x: p.x + v.x * dt, y: p.y + v.y * dt }
      setPos(p)
      if (Math.hypot(p.x, p.y) < 0.6 && Math.hypot(v.x, v.y) < 14) {
        setPos({ x: 0, y: 0 })
        setPhase("idle")
        return
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [reduced])

  const commit = useCallback((action: TetherAction, magnitude: 1 | 2 | 3, velocity: number) => {
    if (!item || phase === "exit") return
    const decision: TetherDecision = {
      item, action, magnitude, velocity,
      label: decisionLabel(action, magnitude),
    }
    const finish = () => {
      const nextHistory = [...history, decision]
      setHistory(nextHistory)
      setIndex(i => i + 1)
      setPos({ x: 0, y: 0 })
      setPhase("idle")
      setStatus(`${item.title}：${decision.label}。`)
      onDecision?.(decision)
      if (index >= items.length - 1) onComplete?.(nextHistory)
    }
    if (reduced) { finish(); return }
    setPhase("exit")
    const dir = action === "archive" ? { x: -1, y: 0.12 }
      : action === "snooze" ? { x: 1, y: 0.12 }
      : action === "pin" ? { x: 0.1, y: -1 } : { x: 0.1, y: 1 }
    let p = { ...posRef.current }
    let v = { x: dir.x * (560 + velocity * 520), y: dir.y * (560 + velocity * 520) }
    let last = performance.now()
    const started = last
    const tick = (now: number) => {
      const dt = Math.min(32, now - last) / 1000
      last = now
      v = { x: v.x + dir.x * 1500 * dt, y: v.y + dir.y * 1500 * dt }
      p = { x: p.x + v.x * dt, y: p.y + v.y * dt }
      setPos(p)
      if (Math.abs(p.x) > 540 || Math.abs(p.y) > 440 || now - started > 800) { finish(); return }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [item, index, items.length, history, onDecision, onComplete, phase, reduced])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!item || phase === "exit") return
    stopFrame()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX, startY: e.clientY,
      baseX: posRef.current.x, baseY: posRef.current.y,
      samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
    }
    setPhase("drag")
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.pointerId !== e.pointerId) return
    const rawX = d.baseX + e.clientX - d.startX
    const rawY = d.baseY + e.clientY - d.startY
    // Soft resistance past the useful range keeps the card reachable.
    const soften = (v: number) => Math.sign(v) * (Math.abs(v) <= 190 ? Math.abs(v) : 190 + (Math.abs(v) - 190) * 0.32)
    setPos({ x: soften(rawX), y: soften(rawY) })
    d.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp })
    d.samples = d.samples.filter(s => e.timeStamp - s.t <= 110)
  }

  const endDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const d = drag.current
    if (!d || d.pointerId !== e.pointerId) return
    drag.current = null
    const first = d.samples[0]
    const span = Math.max(1, e.timeStamp - first.t)
    const velocity = {
      x: ((e.clientX - first.x) / span) * 1000,
      y: ((e.clientY - first.y) / span) * 1000,
    }
    const p = posRef.current
    const action = actionFor(p.x, p.y)
    if (!cancelled && action) {
      const axisDistance = action === "archive" || action === "snooze" ? Math.abs(p.x) : Math.abs(p.y)
      const axisVelocity = action === "archive" ? -velocity.x / 1000
        : action === "snooze" ? velocity.x / 1000
        : action === "pin" ? -velocity.y / 1000 : velocity.y / 1000
      if (axisDistance >= COMMIT_AT || (axisDistance >= 36 && axisVelocity >= FLICK_VELOCITY)) {
        commit(action, magnitudeFor(axisDistance, Math.max(0, axisVelocity)), Math.max(0, axisVelocity))
        return
      }
    }
    setStatus(cancelled ? "已取消，卡片回到原位。" : "还没拉过决定线，松手不会执行。")
    springBack(p, velocity)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, TetherAction> = {
      ArrowLeft: "archive", ArrowRight: "snooze", ArrowUp: "pin", ArrowDown: "later",
    }
    const action = map[e.key]
    if (!action) return
    e.preventDefault()
    commit(action, e.shiftKey ? 3 : 1, 0)
  }

  const undo = () => {
    if (!history.length || phase === "exit") return
    stopFrame()
    const undone = history[history.length - 1]
    setHistory(h => h.slice(0, -1))
    setIndex(i => Math.max(0, i - 1))
    setPos({ x: 0, y: 0 })
    setPhase("idle")
    setStatus("已撤销上一项决定。")
    onUndo?.(undone)
  }

  const reset = () => {
    stopFrame()
    setHistory([])
    setIndex(0)
    setPos({ x: 0, y: 0 })
    setPhase("idle")
    setStatus(items.length ? "队列已重置。" : "")
    onReset?.()
  }

  const rotate = Math.max(-9, Math.min(9, pos.x * 0.045))
  // Dual elastic bands from the stage's side anchors to the card's edges:
  // the trailing band stretches taut, the leading band sags slack.
  const cardHalf = Math.min(320, stage.w * 0.72) / 2
  const cy = stage.h / 2 + pos.y
  const leftEdge = stage.w / 2 + pos.x - cardHalf
  const rightEdge = stage.w / 2 + pos.x + cardHalf
  const band = (anchorX: number, edgeX: number) => {
    const stretch = Math.min(1, Math.abs(edgeX - anchorX) / (stage.w * 0.55))
    const sag = (1 - stretch) * 26
    return {
      d: `M ${anchorX} ${stage.h / 2} Q ${(anchorX + edgeX) / 2} ${(stage.h / 2 + cy) / 2 + sag} ${edgeX} ${cy}`,
      width: 2 + stretch * 3.5,
      opacity: 0.35 + stretch * 0.65,
    }
  }
  const leftBand = band(14, leftEdge)
  const rightBand = band(stage.w - 14, rightEdge)

  return (
    <section className="md-tether" aria-label={label} data-preview={preview ?? "none"} style={style}>
      <div className="md-tether__head">
        <span aria-label={items.length ? `第 ${Math.min(index + 1, items.length)} 项，共 ${items.length} 项` : "队列为空"}>{items.length ? `${Math.min(index + 1, items.length)} / ${items.length}` : "0 / 0"}</span>
      </div>

      <div className="md-tether__stage" ref={stageRef}>
        {(Object.keys(ACTIONS) as TetherAction[]).map(action => (
          <span key={action} aria-hidden="true" className={`md-tether__edge md-tether__edge--${action}${preview === action ? " is-on" : ""}${hint && !preview ? " is-hint" : ""}`}>
            {hintIcon(action)}<em>{actionName(action)}</em>
          </span>
        ))}
        <svg className="md-tether__line" viewBox={`0 0 ${stage.w} ${stage.h}`} aria-hidden="true">
          {[leftBand, rightBand].map((b, i) => (
            <path key={i} d={b.d} style={{ strokeWidth: b.width, opacity: b.opacity }} />
          ))}
          <circle cx="14" cy={stage.h / 2} r="5" />
          <circle cx={stage.w - 14} cy={stage.h / 2} r="5" />
          <circle className="md-tether__knot" cx={leftEdge} cy={cy} r="4.5" />
          <circle className="md-tether__knot" cx={rightEdge} cy={cy} r="4.5" />
        </svg>

        {item ? (
          <div
            className={`md-tether__card${phase === "drag" ? " is-dragging" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={`${item.title}。拖动或用方向键分诊，按住 Shift 加方向键为强力度。`}
            style={{
              transform: `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px) rotate(${rotate}deg)`,
              opacity: phase === "exit" ? Math.max(0, 1 - distance / 520) : 1,
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={e => endDrag(e)}
            onPointerCancel={e => endDrag(e, true)}
            onKeyDown={onKeyDown}
          >
            <span className="md-tether__tag">{item.tag}</span>
            <strong>{item.title}</strong>
            <small>{item.meta}</small>
            <span className="md-tether__grip" aria-hidden="true"><i /><i /><i /></span>
          </div>
        ) : items.length === 0 ? (
          <div className="md-tether__done" role="status">
            <strong>队列为空</strong>
            <small>暂无待分诊项</small>
            {onReset ? <button type="button" onClick={reset}>重新加载队列</button> : null}
          </div>
        ) : (
          <div className="md-tether__done" role="status">
            <strong>队列清空</strong>
            <small>{history.length} 项决定已记录</small>
            <button type="button" onClick={reset}>再来一轮</button>
          </div>
        )}
      </div>

      <div className="md-tether__readout" aria-live="polite">
        {preview || status ? (
          <>
            <span className="md-tether__meter" aria-hidden="true">
              <i style={{ transform: `scaleX(${preview ? Math.max(0.12, tension) : 0})` }} />
            </span>
            <p>
              {preview
                ? distance >= COMMIT_AT
                  ? `松手：${decisionLabel(preview, previewMagnitude)}`
                  : `继续拉：${decisionLabel(preview, previewMagnitude)}（或快速甩出）`
                : status}
            </p>
          </>
        ) : null}
      </div>

      <div className="md-tether__controls">
        {(Object.keys(ACTIONS) as TetherAction[]).map(action => (
          <button key={action} type="button" disabled={!item || phase === "exit"} onClick={() => commit(action, 1, 0)}>
            {hintIcon(action)} {actionName(action)}
          </button>
        ))}
        <button type="button" disabled={!history.length || phase === "exit"} onClick={undo}>撤销</button>
      </div>
    </section>
  )
}
