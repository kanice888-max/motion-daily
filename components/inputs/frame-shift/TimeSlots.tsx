import {Clock,Check} from "lucide-react"
import {useId, useState} from "react"
import {useValue} from "../../shared/reuse"
import {Glyph} from "../../shared/Glyph"
import "../../shared/controls.css"
import "./style.css"

export type SlotDay = {
  id: string
  label: string
  slots: readonly {id: string; label: string; disabled?: boolean}[]
}
export type TimeSlotsProps = {
  label: string
  items: readonly SlotDay[]
  value?: string
  defaultValue?: string
  onChange?: (id: string) => void
  disabled?: boolean
}

export function TimeSlots({label, items=[], value, defaultValue="", onChange, disabled}: TimeSlotsProps) {
  // Independently bundled React roots can produce the same useId on one page.
  const name = "md-time-slots-" + useId()
  const [chosen, select] = useValue(value, defaultValue, onChange)
  const selectedDay = items.find(d => d.slots.some(s => s.id === chosen))
  const selected = selectedDay?.slots.find(s => s.id === chosen)
  // Browsing a different day must never silently replace an appointment.
  const [view, browse] = useState<{day: string; forValue: string}>()
  const day = (view?.forValue === chosen && items.find(d => d.id === view.day)) || selectedDay || items[0]
  return <section className="md-control md-panel md-slots" data-testid="time-slots" aria-label={label}>
    <div className="mc-title"><Glyph icon={Clock}/>{label}</div>
    <div className="ts-days">
      {items.map(d => <button key={d.id} type="button" disabled={disabled} aria-pressed={d === day}
        onClick={() => browse({day:d.id, forValue:chosen})}>
        <b>{d.label}</b><span>{d.slots.filter(s=>!s.disabled).length} 个可选</span>
      </button>)}
    </div>
    {day?.slots.length ? <div key={day.id} className="ts-times" role="radiogroup" aria-label={day.label}>
      {day.slots.map(s => <label key={s.id}>
        <input type="radio" name={name} value={s.id} disabled={disabled || s.disabled}
          checked={!s.disabled && s.id === chosen} onChange={()=>{browse(undefined);select(s.id)}}/>
        <span>{s.label}</span>
      </label>)}
    </div> : <div className="mc-empty">暂无可选时段</div>}
    <div role="status" className="ts-summary">
      {selected && !selected.disabled ? <><Glyph icon={Check}/>已选 {selectedDay?.label}　{selected.label}</>
        : chosen ? "原时段已不可用，请重新选择" : "请选择时段"}
    </div>
  </section>
}
