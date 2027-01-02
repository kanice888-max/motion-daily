import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent as RPointerEvent} from 'react'
import './field-stitch.css'
export type Field={id:string;label:string;detail?:string}
export type FieldPair={source:string;target:string}
export type FieldStitchProps={sources:readonly Field[];targets:readonly Field[];value?:readonly FieldPair[];defaultValue?:readonly FieldPair[];onChange?:(pairs:FieldPair[])=>void;sourceLabel?:string;targetLabel?:string;disabled?:boolean;className?:string;style?:CSSProperties}
type Point={x:number;y:number}
type Side="source"|"target"
type Drag={pointer:number;id:string;side:Side;startX:number;startY:number;moved:boolean;el:HTMLButtonElement}
const clean=(items:readonly Field[]|undefined)=>{
 const seen=new Set<string>()
 return (Array.isArray(items)?items:[]).filter((x):x is Field=>!!x&&typeof x.id==='string'&&!!x.id&&typeof x.label==='string'&&!seen.has(x.id)&&!!seen.add(x.id)).map(x=>({id:x.id,label:x.label,...(typeof x.detail==='string'?{detail:x.detail}:{})}))
}
function valid(pairs:readonly FieldPair[]|undefined,sources:Field[],targets:Field[]){
 const s=new Set(sources.map(x=>x.id)),t=new Set(targets.map(x=>x.id)),out:FieldPair[]=[]
 for(const p of Array.isArray(pairs)?pairs:[])if(p&&s.has(p.source)&&t.has(p.target)&&!out.some(a=>a.source===p.source||a.target===p.target))out.push({source:p.source,target:p.target})
 return out
}
const line=(a:Point,b:Point)=>{const d=Math.max(8,Math.abs(b.x-a.x)*.48);return `M${a.x},${a.y} C${a.x+d},${a.y} ${b.x-d},${b.y} ${b.x},${b.y}`}
export function FieldStitch({sources,targets,value,defaultValue=[],onChange,sourceLabel='Source fields',targetLabel='Destination fields',disabled=false,className='',style}:FieldStitchProps){
 const left=clean(sources),right=clean(targets)
 const [internal,setInternal]=useState<readonly FieldPair[]>(defaultValue)
 const controlled=value!==undefined,current=valid(controlled?value:internal,left,right)
 const signature=JSON.stringify([left.map(x=>x.id),right.map(x=>x.id),current,disabled])
 const [active,setActive]=useState<string|null>(null),[targetPick,setTargetPick]=useState<string|null>(null),[dragging,setDragging]=useState<{id:string;side:Side;point:Point;target:string|null}|null>(null)
 const [animated,setAnimated]=useState<string|null>(null),[hovered,setHovered]=useState<{side:Side;id:string}|null>(null)
 const wrap=useRef<HTMLDivElement>(null),drag=useRef<Drag|null>(null),swallowClick=useRef(false)
 const [geometry,setGeometry]=useState<{a:Record<string,Point>;b:Record<string,Point>;w:number;h:number}>({a:Object.create(null),b:Object.create(null),w:0,h:0})
 const cancel=()=>{const d=drag.current;drag.current=null;if(d){swallowClick.current=true;if(d.el.hasPointerCapture(d.pointer))d.el.releasePointerCapture(d.pointer)}setDragging(null);setActive(null);setTargetPick(null);setHovered(null)}
 useEffect(()=>{cancel();if(!controlled&&JSON.stringify(internal)!==JSON.stringify(current))setInternal(current)},[signature])
 useEffect(()=>{const blur=()=>cancel();const hide=()=>{if(document.hidden)cancel()};window.addEventListener('blur',blur);document.addEventListener('visibilitychange',hide);return()=>{window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',hide);const d=drag.current;drag.current=null;if(d?.el.hasPointerCapture(d.pointer))d.el.releasePointerCapture(d.pointer)}},[])
 useLayoutEffect(()=>{
  const el=wrap.current;if(!el)return
  const measure=()=>{const r=el.getBoundingClientRect(),a:Record<string,Point>=Object.create(null),b:Record<string,Point>=Object.create(null)
   el.querySelectorAll<HTMLElement>('[data-fs-port]').forEach(p=>{const q=p.getBoundingClientRect();(p.dataset.fsSide==='source'?a:b)[p.dataset.fsPort!]={x:q.left+q.width/2-r.left,y:q.top+q.height/2-r.top}})
   setGeometry({a,b,w:r.width,h:r.height})
  }
  measure();const observer=new ResizeObserver(measure);observer.observe(el);el.querySelectorAll('[data-fs-port]').forEach(p=>observer.observe(p.parentElement!))
  const fonts=document.fonts;fonts?.addEventListener('loadingdone',measure)
  return()=>{observer.disconnect();fonts?.removeEventListener('loadingdone',measure)}
 },[JSON.stringify([left,right])])
 const byTarget=new Map(current.map(p=>[p.target,p.source])),bySource=new Map(current.map(p=>[p.source,p.target]))
 const change=(pairs:FieldPair[])=>{if(disabled||JSON.stringify(pairs)===JSON.stringify(current))return;if(!controlled)setInternal(pairs);onChange?.(pairs)}
 const connect=(s:string,t:string)=>{if(disabled||!left.some(x=>x.id===s)||!right.some(x=>x.id===t))return
  if(byTarget.get(t)!==s){setAnimated(JSON.stringify({source:s,target:t}));change([...current.filter(p=>p.source!==s&&p.target!==t),{source:s,target:t}])}setActive(null);setTargetPick(null)
 }
 const relative=(x:number,y:number)=>{const r=wrap.current!.getBoundingClientRect();return {x:x-r.left,y:y-r.top}}
 const locate=(x:number,y:number,side:Side)=>{const el=document.elementFromPoint(x,y)?.closest<HTMLElement>(side==='source'?'[data-fs-target]':'[data-fs-source]');return el&&wrap.current?.contains(el)?(side==='source'?el.dataset.fsTarget:el.dataset.fsSource)??null:null}
 const start=(e:RPointerEvent<HTMLButtonElement>,id:string,side:Side)=>{
  if(disabled||!e.isPrimary||e.button!==0||drag.current)return
  swallowClick.current=false;drag.current={pointer:e.pointerId,id,side,startX:e.clientX,startY:e.clientY,moved:false,el:e.currentTarget}
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 const move=(e:RPointerEvent<HTMLButtonElement>)=>{
  const d=drag.current;if(!d||d.pointer!==e.pointerId)return
  if(!d.moved&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<6)return
  d.moved=true;setActive(d.side==="source"?d.id:null);setTargetPick(d.side==="target"?d.id:null);setDragging({id:d.id,side:d.side,point:relative(e.clientX,e.clientY),target:locate(e.clientX,e.clientY,d.side)})
 }
 const end=(e:RPointerEvent<HTMLButtonElement>)=>{
  const d=drag.current;if(!d||d.pointer!==e.pointerId)return
  drag.current=null;if(d.el.hasPointerCapture(d.pointer))d.el.releasePointerCapture(d.pointer)
  if(d.moved){swallowClick.current=true;const t=locate(e.clientX,e.clientY,d.side);if(t)d.side==="source"?connect(d.id,t):connect(t,d.id);else{setActive(null);setTargetPick(null)}setDragging(null)}
 }
 const selected=active&&left.some(s=>s.id===active)?active:null
 const pickedTarget=targetPick&&right.some(t=>t.id===targetPick)?targetPick:null
 const other=dragging?(dragging.target?{side:dragging.side==="source"?"target":"source",id:dragging.target}:null):hovered
 const candidate=selected&&other?.side==="target"?{source:selected,target:other.id}:pickedTarget&&other?.side==="source"?{source:other.id,target:pickedTarget}:null
 const pending=candidate&&byTarget.get(candidate.target)!==candidate.source?candidate:null
 const replaced=pending?current.filter(p=>p.source===pending.source||p.target===pending.target):[]
 const oldTarget=selected?right.find(f=>f.id===bySource.get(selected)):undefined
 const oldSource=pickedTarget?left.find(f=>f.id===byTarget.get(pickedTarget)):undefined
 const pendingOldTarget=pending?right.find(f=>f.id===bySource.get(pending.source)&&f.id!==pending.target):undefined
 const pendingOldSource=pending?left.find(f=>f.id===byTarget.get(pending.target)&&f.id!==pending.source):undefined
 const preview=dragging?(dragging.side==="source"?geometry.a[dragging.id]:geometry.b[dragging.id]):pending?geometry.a[pending.source]:null
 const previewEnd=dragging?(dragging.target&&(dragging.side==="source"?geometry.b[dragging.target]:geometry.a[dragging.target])||dragging.point):pending?geometry.b[pending.target]:null
 const hover=(side:Side,id:string)=>setHovered({side,id})
 const unhover=(side:Side,id:string)=>setHovered(p=>p?.side===side&&p.id===id?null:p)
 const status=disabled?'Mapping locked':pending?(replaced.length?'Replace: '+[pendingOldSource?'disconnect '+pendingOldSource.label:null,pendingOldTarget?pendingOldTarget.label+' becomes unmapped':null].filter(Boolean).join(' · ')+' · '+(current.length-replaced.length+1)+'/'+right.length+' mapped':(dragging?'Release':'Select')+' to connect '+left.find(f=>f.id===pending.source)?.label+' → '+right.find(f=>f.id===pending.target)?.label):candidate?'Already connected':selected?'Connect '+left.find(f=>f.id===selected)?.label+(oldTarget?' · moving unmaps '+oldTarget.label:' to a destination'):pickedTarget?'Connect a source to '+right.find(f=>f.id===pickedTarget)?.label+(oldSource?' · replaces '+oldSource.label:''):current.length===right.length&&right.length?'All destination fields mapped':'Drag between ports or select both fields'
 return <section className={`fs-root ${className}`} style={style} aria-label="Field mapping" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();cancel()}}}>
  <div className="fs-head"><span>{sourceLabel}</span><span className="fs-progress" aria-live="polite"><span>{current.length}</span> / {right.length}</span><span>{targetLabel}</span></div>
  <div className={'fs-map'+(dragging?' is-dragging':'')} ref={wrap}>
   <svg className="fs-wires" width={geometry.w} height={geometry.h} aria-hidden="true">
    {current.map(p=>{const a=geometry.a[p.source],b=geometry.b[p.target];return a&&b?<g key={JSON.stringify(p)} className={'fs-wire'+(selected===p.source||pickedTarget===p.target?' active':'')+(replaced.includes(p)?' replaced':'')}><path className="fs-wire-shadow" d={line(a,b)}/><path pathLength={1} className={"fs-wire-line"+(animated===JSON.stringify(p)?" draw":"")} onAnimationEnd={()=>setAnimated(a=>a===JSON.stringify(p)?null:a)} d={line(a,b)}/></g>:null})}
    {preview&&previewEnd&&(!candidate||pending)&&<path className="fs-preview" d={dragging?.side==="target"?line(previewEnd,preview):line(preview,previewEnd)}/>}
   </svg>
   <div className="fs-col fs-from">
    {left.map(f=><button key={f.id} type="button" data-fs-source={f.id} className={'fs-source'+(selected===f.id?' selected':'')+(bySource.has(f.id)?' connected':'')+(pending?.source===f.id?" selected":"")} aria-label={f.label+(bySource.has(f.id)?', mapped':'')+(f.detail?', '+f.detail:'')+(pickedTarget?', connect to '+right.find(x=>x.id===pickedTarget)?.label:'')} aria-pressed={selected===f.id} disabled={disabled}
      onPointerEnter={()=>hover("source",f.id)} onPointerLeave={()=>unhover("source",f.id)} onFocus={()=>hover("source",f.id)} onBlur={()=>unhover("source",f.id)} onPointerDown={e=>start(e,f.id,"source")} onPointerMove={move} onPointerUp={end} onPointerCancel={e=>{if(drag.current?.pointer===e.pointerId){swallowClick.current=true;cancel()}}} onLostPointerCapture={e=>{if(drag.current?.pointer===e.pointerId)cancel()}}
      onClick={e=>{if(swallowClick.current){swallowClick.current=false;if(e.detail!==0)return}if(pickedTarget)connect(f.id,pickedTarget);else{setTargetPick(null);setActive(a=>a===f.id?null:f.id)}}}>
      <span className="fs-copy"><strong>{f.label}</strong>{f.detail!==undefined&&<small>{f.detail}</small>}</span><span className="fs-port" data-fs-port={f.id} data-fs-side="source" aria-hidden="true"/>
    </button>)}
    {!left.length&&<p className="fs-empty">No source fields</p>}
   </div>
   <div className="fs-col fs-to">
    {right.map(f=>{const s=left.find(x=>x.id===byTarget.get(f.id));return <div key={f.id} className={'fs-target-row'+(s?' connected':'')+(pending?.target===f.id||pickedTarget===f.id?' target-hover':'')+(selected?' available':'')}>
      <button type="button" data-fs-target={f.id} disabled={disabled} aria-label={f.label+(s?', mapped from '+s.label:', unmapped')+(selected?', connect '+left.find(x=>x.id===selected)?.label:'')} aria-pressed={pickedTarget===f.id} onPointerEnter={()=>hover("target",f.id)} onPointerLeave={()=>unhover("target",f.id)} onFocus={()=>hover("target",f.id)} onBlur={()=>unhover("target",f.id)} onPointerDown={e=>start(e,f.id,"target")} onPointerMove={move} onPointerUp={end} onPointerCancel={e=>{if(drag.current?.pointer===e.pointerId){swallowClick.current=true;cancel()}}} onLostPointerCapture={e=>{if(drag.current?.pointer===e.pointerId)cancel()}} onClick={e=>{if(swallowClick.current){swallowClick.current=false;if(e.detail!==0)return}if(selected)connect(selected,f.id);else{setActive(null);setTargetPick(t=>t===f.id?null:f.id)}}} className="fs-target">
       <span className="fs-port" data-fs-port={f.id} data-fs-side="target" aria-hidden="true"/><span className="fs-copy"><strong>{f.label}</strong><small>{s?s.label:(f.detail||'Unmapped')}</small></span>
      </button>
      {s&&<button type="button" className="fs-remove" disabled={disabled} aria-label={'Disconnect '+f.label} onClick={()=>{change(current.filter(p=>p.target!==f.id));setActive(null);setTargetPick(null)}}>×</button>}
    </div>})}
    {!right.length&&<p className="fs-empty">No destination fields</p>}
   </div>
  </div>
  <div className="fs-status" role="status">{status}{(selected||pickedTarget)&&<button type="button" onClick={cancel}>Cancel</button>}</div>
 </section>
}
export default FieldStitch
