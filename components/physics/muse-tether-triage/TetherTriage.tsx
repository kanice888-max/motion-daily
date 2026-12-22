import { useCallback, useEffect, useMemo, useRef, useState } from "react"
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

export interface TetherTriageProps {
  items?: TetherItem[]
  label?: string
  onDecision?: (decision: TetherDecision) => void
}

const DEFAULT_ITEMS: TetherItem[] = [
  { id: "brief", title: "确认首页主视觉终稿", meta: "设计评审 · 今天 16:00 前", tag: "待确认" },
  { id: "invoice", title: "整理本月报销单据", meta: "财务 · 3 张发票待归类", tag: "行政" },
  { id: "call", title: "回电确认周四的访谈", meta: "访谈对象已回复两个时间", tag: "沟通" },
  { id: "notes", title: "把灵感碎片归到案例库", meta: "12 条截图与链接未整理", tag: "收集箱" },
]

const ACTIONS: Record<TetherAction, { name: string; verb: string; hint: string }> = {
  archive: { name: "归档", verb: "已归档", hint: "←" },
  snooze: { name: "稍后", verb: "已延后", hint: "→" },
  pin: { name: "置顶", verb: "已置顶", hint: "↑" },
  later: { name: "降级", verb: "已降级", hint: "↓" },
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

function decisionLabel(action: TetherAction, magnitude: 1 | 2 | 3): string {
  if (action === "snooze") return ["稍后 1 小时", "稍后 4 小时", "明天再看"][magnitude - 1]
  if (action === "pin") return ["置顶到今天", "置顶并提醒", "立即处理"][magnitude - 1]
  if (action === "later") return ["降为低优先级", "移到本周末", "移出本月计划"][magnitude - 1]
  return ["归档", "归档并标记完成", "归档并关闭提醒"][magnitude - 1]
}

interface Sample { x: number; y: number; t: number }

export function TetherTriage({ items = DEFAULT_ITEMS, label = "任务分诊", onDecision }: TetherTriageProps) {
  const [index, setIndex] = useState(0)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [phase, setPhase] = useState<"idle" | "drag" | "return" | "exit">("idle")
  const [status, setStatus] = useState("")
  const [history, setHistory] = useState<TetherDecision[]>([])
  const [stage, setStage] = useState({ w: 480, h: 340 })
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
      setHistory(h => [...h, decision])
      setIndex(i => i + 1)
      setPos({ x: 0, y: 0 })
      setPhase("idle")
      setStatus(`${item.title}：${decision.label}。`)
      onDecision?.(decision)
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
  }, [item, onDecision, phase, reduced])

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
    setHistory(h => h.slice(0, -1))
    setIndex(i => Math.max(0, i - 1))
    setPos({ x: 0, y: 0 })
    setPhase("idle")
    setStatus("已撤销上一项决定。")
  }

  const reset = () => {
    stopFrame()
    setHistory([])
    setIndex(0)
    setPos({ x: 0, y: 0 })
    setPhase("idle")
    setStatus("队列已重置。")
  }

  const rotate = Math.max(-9, Math.min(9, pos.x * 0.045))
  // Dual elastic bands from the stage's side anchors to the card's edges:
  // the trailing band stretches taut, the leading band sags slack.
  const cardHalf = Math.min(356, stage.w * (stage.w < 480 ? 0.72 : 0.8)) / 2
  const cy = stage.h / 2 + pos.y
  const leftEdge = stage.w / 2 + pos.x - cardHalf
  const rightEdge = stage.w / 2 + pos.x + cardHalf
  const band = (anchorX: number, edgeX: number) => {
    const stretch = Math.min(1, Math.abs(edgeX - anchorX) / (stage.w * 0.55))
    const sag = (1 - stretch) * 26
    return {
      d: `M ${anchorX} ${stage.h / 2} Q ${(anchorX + edgeX) / 2} ${(stage.h / 2 + cy) / 2 + sag} ${edgeX} ${cy}`,
      width: 3 + stretch * 4,
      opacity: 0.55 + stretch * 0.45,
    }
  }
  const leftBand = band(14, leftEdge)
  const rightBand = band(stage.w - 14, rightEdge)

  return (
    <section className="md-tether" aria-label={label} data-preview={preview ?? "none"}>
      <div className="md-tether__head">
        <span>{label}</span>
        <span aria-hidden="true">{Math.min(index + 1, items.length)} / {items.length}</span>
      </div>

      <div className="md-tether__stage" ref={stageRef}>
        {(Object.keys(ACTIONS) as TetherAction[]).map(action => (
          <span key={action} className={`md-tether__edge md-tether__edge--${action}${preview === action ? " is-on" : ""}`}>
            {ACTIONS[action].hint} {ACTIONS[action].name}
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
        ) : (
          <div className="md-tether__done">
            <strong>队列清空</strong>
            <small>{history.length} 项决定已记录</small>
            <button type="button" onClick={reset}>再来一轮</button>
          </div>
        )}
      </div>

      <div className="md-tether__readout" aria-live="polite">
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
      </div>

      <div className="md-tether__controls">
        {(Object.keys(ACTIONS) as TetherAction[]).map(action => (
          <button key={action} type="button" disabled={!item || phase === "exit"} onClick={() => commit(action, 1, 0)}>
            {ACTIONS[action].hint} {ACTIONS[action].name}
          </button>
        ))}
        <button type="button" disabled={!history.length || phase === "exit"} onClick={undo}>撤销</button>
      </div>
    </section>
  )
}
