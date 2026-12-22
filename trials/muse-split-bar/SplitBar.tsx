import {useCallback, useEffect, useRef, useState} from "react"
import "./split-bar.css"

export type SplitPerson = {id: string; name: string; color: string}
export type SplitChange = {amounts: Record<string, number>; total: number}

type Props = {
  title?: string
  total?: number
  people?: SplitPerson[]
  onChange?: (change: SplitChange) => void
}

const DEFAULT_PEOPLE: SplitPerson[] = [
  {id: "me", name: "我", color: "#2f7d5b"},
  {id: "lin", name: "小林", color: "#e8a33d"},
  {id: "zhe", name: "阿哲", color: "#5b7fc4"},
]
const MIN = 20
const STEP = 5

function equalSplit(total: number, count: number): number[] {
  const base = Math.floor(total / count / STEP) * STEP
  const amounts = Array.from({length: count}, () => base)
  let rest = total - base * count
  let i = 0
  while (rest >= STEP) {
    amounts[i % count] += STEP
    rest -= STEP
    i++
  }
  if (rest > 0) amounts[0] += rest
  return amounts
}

export function SplitBar({title = "周五晚餐", total = 360, people = DEFAULT_PEOPLE, onChange}: Props) {
  const [amounts, setAmounts] = useState<number[]>(() => equalSplit(total, people.length))
  const [dragging, setDragging] = useState<number | null>(null)
  const [sent, setSent] = useState(false)
  const barRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{handle: number; startX: number; startAmounts: number[]} | null>(null)
  const amountsRef = useRef(amounts)
  amountsRef.current = amounts

  const emit = useCallback(
    (next: number[]) => {
      const record: Record<string, number> = {}
      people.forEach((p, i) => (record[p.id] = next[i]))
      onChange?.({amounts: record, total})
    },
    [onChange, people, total],
  )

  const apply = useCallback(
    (next: number[]) => {
      setAmounts(next)
      setSent(false)
      emit(next)
    },
    [emit],
  )

  // Move money between neighbours of a boundary; total is always conserved.
  const moveBoundary = useCallback(
    (handle: number, deltaYuan: number, from: number[]) => {
      const next = [...from]
      const maxGive = next[handle + 1] - MIN
      const maxTake = next[handle] - MIN
      const delta = Math.max(-maxTake, Math.min(maxGive, Math.round(deltaYuan / STEP) * STEP))
      next[handle] += delta
      next[handle + 1] -= delta
      return next
    },
    [],
  )

  const onPointerDown = (handle: number) => (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* synthetic pointers */
    }
    dragRef.current = {handle, startX: event.clientX, startAmounts: amountsRef.current}
    setDragging(handle)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const bar = barRef.current
    if (!drag || !bar) return
    const width = bar.getBoundingClientRect().width
    if (width <= 0) return
    const deltaYuan = ((event.clientX - drag.startX) / width) * total
    apply(moveBoundary(drag.handle, deltaYuan, drag.startAmounts))
  }

  const endDrag = () => {
    dragRef.current = null
    setDragging(null)
  }

  const onKeyDown = (handle: number) => (event: React.KeyboardEvent) => {
    const unit = event.shiftKey ? STEP * 4 : STEP
    let delta = 0
    if (event.key === "ArrowRight" || event.key === "ArrowUp") delta = unit
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") delta = -unit
    else return
    event.preventDefault()
    apply(moveBoundary(handle, delta, amountsRef.current))
  }

  const equalize = () => apply(equalSplit(total, people.length))
  const treat = () => {
    const next = people.map((_, i) => (i === 0 ? total - MIN * (people.length - 1) : MIN))
    apply(next)
  }

  useEffect(() => {
    setAmounts(equalSplit(total, people.length))
  }, [total, people.length])

  const summary = people
    .slice(1)
    .map((p, i) => `${p.name} ¥${amounts[i + 1]}`)
    .join(" · ")

  return (
    <div className="msb-root">
      <div className="msb-head">
        <div>
          <div className="msb-title">{title} · 分账</div>
          <div className="msb-sub">拖动色块之间的把手，谁多吃谁多付，总额不变</div>
        </div>
        <div className="msb-total">¥{total}</div>
      </div>

      <div className="msb-bar" ref={barRef} role="group" aria-label={`${title}分账条，总额 ${total} 元`}>
        {people.map((person, i) => (
          <div
            key={person.id}
            className="msb-segment"
            style={{width: `${(amounts[i] / total) * 100}%`, background: person.color}}
            data-person={person.id}
          >
            <span className="msb-seg-name">{person.name}</span>
            <span className="msb-seg-amount">¥{amounts[i]}</span>
          </div>
        ))}
        {people.slice(0, -1).map((person, handle) => {
          const left = (amounts.slice(0, handle + 1).reduce((a, b) => a + b, 0) / total) * 100
          return (
            <div
              key={person.id}
              className={`msb-handle${dragging === handle ? " is-dragging" : ""}`}
              style={{left: `${left}%`}}
              role="slider"
              tabIndex={0}
              aria-label={`${people[handle].name}与${people[handle + 1].name}之间的分界，${people[handle].name}付 ${amounts[handle]} 元`}
              aria-valuemin={MIN}
              aria-valuemax={total - MIN * (people.length - 1)}
              aria-valuenow={amounts[handle]}
              aria-valuetext={`${people[handle].name} ¥${amounts[handle]}，${people[handle + 1].name} ¥${amounts[handle + 1]}`}
              data-handle={handle}
              onPointerDown={onPointerDown(handle)}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={onKeyDown(handle)}
              onDoubleClick={() => {
                const pair = amountsRef.current[handle] + amountsRef.current[handle + 1]
                const next = [...amountsRef.current]
                next[handle] = Math.round(pair / 2 / STEP) * STEP
                next[handle + 1] = pair - next[handle]
                apply(next)
              }}
            >
              <span className="msb-grip" aria-hidden="true">
                <i />
                <i />
              </span>
            </div>
          )
        })}
      </div>

      <ul className="msb-rows">
        {people.map((person, i) => (
          <li key={person.id} className="msb-row">
            <span className="msb-dot" style={{background: person.color}} aria-hidden="true" />
            <span className="msb-row-name">{person.name}</span>
            <span className="msb-row-pct">{Math.round((amounts[i] / total) * 100)}%</span>
            <span className="msb-row-amount">¥{amounts[i]}</span>
          </li>
        ))}
      </ul>

      <div className="msb-actions">
        <button type="button" className="msb-btn" onClick={equalize}>
          平均分
        </button>
        <button type="button" className="msb-btn" onClick={treat}>
          我多付点
        </button>
        <button
          type="button"
          className="msb-btn msb-btn-primary"
          onClick={() => setSent(true)}
          aria-live="polite"
        >
          {sent ? "已发送收款 ✓" : "发送收款"}
        </button>
      </div>
      <div className="msb-summary" aria-live="polite">
        {sent ? `已向 ${summary} 发起收款` : `将向 ${summary} 收款`}
      </div>
    </div>
  )
}
