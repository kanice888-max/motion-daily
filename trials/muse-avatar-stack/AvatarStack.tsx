import { useState, type CSSProperties } from "react"
import "./avatar-stack.css"

export type AvatarPerson = {
  id: string
  name: string
  /** Disc colour; falls back to the stack palette by position. */
  tone?: string
  /** Presence dot: online shows a green dot, away amber, busy rose. */
  presence?: "online" | "away" | "busy"
}

export type AvatarStackProps = {
  items: AvatarPerson[]
  /** How many faces show before the +N disc. Default 5. */
  max?: number
  /** Disc diameter in px. Default 40. */
  size?: number
  /** Pixels each disc overlaps the previous one at rest. Default 12. */
  overlap?: number
  /** Palette for discs without their own tone. */
  tone?: "warm" | "cool" | "ink"
  label?: string
  onSelect?: (id: string, person: AvatarPerson) => void
  className?: string
  style?: CSSProperties
}

const PALETTES: Record<NonNullable<AvatarStackProps["tone"]>, string[]> = {
  warm: ["#c8502e", "#d98a3d", "#a8643c", "#b04a5a", "#7d6a4f", "#96604a"],
  cool: ["#1f6f5c", "#3d5a74", "#2e7d8a", "#4a6fa5", "#5b7a5e", "#3c5a6e"],
  ink: ["#2b2620", "#4a4238", "#655c4e", "#38312a", "#57503f", "#2e2a24"],
}

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/)
  return parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : name.trim().slice(0, 1)
}

export function AvatarStack({
  items,
  max = 5,
  size = 40,
  overlap = 12,
  tone = "warm",
  label = "成员",
  onSelect,
  className,
  style,
}: AvatarStackProps) {
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const shown = items.slice(0, Math.max(1, max))
  const rest = items.length - shown.length
  const expanded = open || pinned
  const palette = PALETTES[tone]

  const vars = {
    "--md-stack-size": `${size}px`,
    "--md-stack-overlap": `${Math.min(overlap, Math.round(size * 0.35))}px`,
    ...style,
  } as CSSProperties

  return (
    <div
      className={`md-stack${expanded ? " is-open" : ""}${className ? ` ${className}` : ""}`}
      style={vars}
      role="group"
      aria-label={`${label}，共 ${items.length} 人`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false) }}
    >
      {shown.map((person, i) => (
        <button
          key={person.id}
          type="button"
          className="md-stack__face"
          style={{ "--i": i, background: person.tone ?? palette[i % palette.length] } as CSSProperties}
          aria-label={person.name}
          onClick={() => onSelect?.(person.id, person)}
        >
          <span aria-hidden="true">{initials(person.name)}</span>
          {person.presence && <i className={`md-stack__dot is-${person.presence}`} aria-hidden="true" />}
          <em className="md-stack__name" aria-hidden="true">{person.name}</em>
        </button>
      ))}
      {rest > 0 && (
        <button
          type="button"
          className={`md-stack__face md-stack__more${pinned ? " is-pinned" : ""}`}
          style={{ "--i": shown.length } as CSSProperties}
          aria-label={pinned ? `收起，其余 ${rest} 人` : `展开，其余 ${rest} 人`}
          aria-expanded={pinned}
          aria-pressed={pinned}
          onClick={() => setPinned(p => !p)}
        >
          <span aria-hidden="true">+{rest}</span>
          <em className="md-stack__name" aria-hidden="true">
            {items.slice(shown.length).map(p => p.name).join("、")}
          </em>
        </button>
      )}
    </div>
  )
}
