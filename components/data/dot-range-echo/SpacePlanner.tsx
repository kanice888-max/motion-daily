import {useValue} from "../../shared/reuse"
import {Glyph} from "../../shared/Glyph"
import "../../shared/controls.css"
import "./style.css"

export type SpacePlannerProps = {
  label: string
  unit: string
  capacity: number
  items: readonly {id: string; label: string; size: number; color?: string; locked?: boolean}[]
  value?: string[]
  defaultValue?: string[]
  disabled?: boolean
  onChange?: (ids: string[]) => void
}
const format = new Intl.NumberFormat("zh-CN",{maximumFractionDigits:3})
export function SpacePlanner({label,unit,capacity,items=[],value,defaultValue=[],onChange,disabled}:SpacePlannerProps){
  const [selection,update]=useValue(value,defaultValue,onChange)
  const used=items.reduce((sum,x)=>sum+x.size,0)
  if(!(capacity>0) || !Number.isFinite(capacity) || !Number.isFinite(used) || items.some(x=>x.size<0)){
    return <section className="md-control md-planner" data-testid="space-planner" role="alert"><div className="mc-empty">用量或容量无效</div></section>
  }
  const requested=new Set(selection)
  const selected=items.filter(x=>!x.locked && x.size>0 && requested.has(x.id))
  const selectedIds=new Set(selected.map(x=>x.id))
  const freed=selected.reduce((sum,x)=>sum+x.size,0)
  const remaining=items.reduce((sum,x)=>selectedIds.has(x.id) ? sum : sum+x.size,0)
  const available=Number((capacity-remaining).toFixed(3))
  const scale=Math.max(used,capacity)
  const color=(i:number)=>items[i].color ?? "var(--md-series-"+(1+i%4)+", "+["var(--accent)","#f3ae64","#bca5ff","#72c8ec"][i%4]+")"
  return <section className="md-control md-planner" data-testid="space-planner" aria-label={label}>
    <div className="sp-head">
      <span className="mc-title">{label}</span>
      <button type="button" disabled={disabled || !selected.length} onClick={()=>update([])}>重置</button>
    </div>
    <div role="status">
      <div className="sp-usage"><strong>{format.format(remaining)}</strong> / {format.format(capacity)} {unit}</div>
      <div className="sp-delta">
        {freed ? "预计释放 "+format.format(freed)+" "+unit+" · " : ""}
        {available<0?"超出容量 ":freed?"清理后可用 ":"可用 "}{format.format(Math.abs(available))} {unit}
      </div>
    </div>
    <div className="sp-meter" aria-hidden="true">
      {items.map((item,i)=>item.size>0 && <span key={item.id} data-free={selectedIds.has(item.id)}
        style={{width:item.size/scale*100+"%",color:color(i)}}><i/></span>)}
      {used>capacity && <b style={{left:capacity/scale*100+"%"}}/>}
    </div>
    {items.length ? items.map((item,i)=>{
      const checked=selectedIds.has(item.id)
      return <label key={item.id}>
        <input type="checkbox" checked={checked} disabled={disabled || item.locked || !item.size}
          onChange={()=>update(checked ? selected.filter(x=>x!==item).map(x=>x.id) : [...selected.map(x=>x.id),item.id])}/>
        <span className="sp-box" style={{color:color(i)}}>{checked && <Glyph name="check" size={15}/>}</span>
        <span>{item.label}{item.locked && <small> · 保留</small>}</span>
        <b>{format.format(item.size)} {unit}</b>
      </label>
    }) : <div className="mc-empty">暂无用量</div>}
  </section>
}
