import "../../shared/controls.css"
import "./meter.css"

type Segment={id:string;size:number;color?:string}
export type SegmentedMeterProps={
  label:string
  capacity:number
  items:readonly Segment[]
  previewIds?:readonly string[]
}

export function segmentColor(item:Segment,i:number){
  const fallback=["var(--accent)","#f3ae64","#bca5ff","#72c8ec"][i%4]
  return item.color ?? "var(--md-series-"+(1+i%4)+", "+fallback+")"
}

export function SegmentedMeter({label,capacity,items=[],previewIds=[]}:SegmentedMeterProps){
  const preview=new Set(previewIds)
  const used=items.reduce((sum,x)=>sum+x.size,0)
  const scale=Math.max(used,capacity)
  if(!Number.isFinite(scale)||!Number.isFinite(capacity)||capacity<=0||items.some(x=>x.size<0 || !Number.isFinite(x.size))) return null
  return <div className="md-control sp-meter" role="img" aria-label={label}>
    {items.map((item,i)=>item.size>0 && <span key={item.id} data-free={preview.has(item.id)}
      style={{width:item.size/scale*100+"%",color:segmentColor(item,i)}}><i/></span>)}
    {used>capacity && <b style={{left:capacity/scale*100+"%"}}/>}
  </div>
}
