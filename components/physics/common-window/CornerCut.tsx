import {useEffect,useId,useLayoutEffect,useRef,useState,type CSSProperties,type KeyboardEvent,type PointerEvent as ReactPointerEvent} from 'react'
import './corner-cut.css'
export type CutCorner = 'tl'|'tr'|'br'|'bl'
export type CutValue = Record<CutCorner,number>
export type CutResult = {corners:CutValue;aspect:number;clipPath:string}
export type CornerCutProps = {
  label?:string;aspect?:number;value?:Partial<CutValue>;defaultValue?:Partial<CutValue>;disabled?:boolean;
  onChange?:(result:CutResult)=>void;onPreview?:(result:CutResult)=>void;className?:string;style?:CSSProperties
}
const ids:CutCorner[]=['tl','tr','br','bl']
const labels:Record<CutCorner,string>={tl:'Top left',tr:'Top right',br:'Bottom right',bl:'Bottom left'}
const signs:Record<CutCorner,[number,number]>={tl:[1,1],tr:[-1,1],br:[-1,-1],bl:[1,-1]}
const initial:CutValue={tl:18,tr:6,br:32,bl:0}
const number=(n:unknown,fallback:number)=>typeof n==='number'&&isFinite(n)?n:fallback
const cap=(n:number)=>Math.max(0,Math.min(45,Math.round(n)))
const clean=(input:Partial<CutValue>|undefined,base=initial):CutValue=>Object.fromEntries(ids.map(id=>[id,cap(number(input?.[id],base[id]))])) as CutValue
const ratio=(n:unknown)=>Math.max(.8,Math.min(2,number(n,1.36)))
const sig=(v:CutValue)=>ids.map(id=>v[id]).join(',')
const decimal=(v:number)=>Number(v.toFixed(4))
export function cornerCutResult(corners:Partial<CutValue>,aspect=1.36):CutResult{
 const v=clean(corners),a=ratio(aspect),w=a,h=1,s=Math.min(w,h)
 const X=(n:number)=>decimal(n*s/w),Y=(n:number)=>decimal(n*s/h)
 const pts=[[X(v.tl),0],[100-X(v.tr),0],[100,Y(v.tr)],[100,100-Y(v.br)],[100-X(v.br),100],[X(v.bl),100],[0,100-Y(v.bl)],[0,Y(v.tl)]]
 return {corners:v,aspect:a,clipPath:'polygon('+pts.map(([x,y])=>decimal(x)+'% '+decimal(y)+'%').join(', ')+')'}
}
const BW=320,BH=216
type Point=[number,number]
type Geometry={w:number;h:number;x:number;y:number;short:number;anchors:Record<CutCorner,Point>}
const geo=(a:number):Geometry=>{const w=Math.min(228,150*a),h=w/a,x=(BW-w)/2,y=(BH-h)/2
 return {w,h,x,y,short:Math.min(w,h),anchors:{tl:[x,y],tr:[x+w,y],br:[x+w,y+h],bl:[x,y+h]}}
}
const midpoint=(g:Geometry,id:CutCorner,v:number):Point=>{const [x,y]=g.anchors[id],[sx,sy]=signs[id],d=g.short*v/200;return [x+sx*d,y+sy*d]}
const path=(g:Geometry,v:CutValue)=>{const {x,y,w,h,short:s}=g,t=(n:number)=>s*n/100
 return `M ${x+t(v.tl)} ${y} H ${x+w-t(v.tr)} L ${x+w} ${y+t(v.tr)} V ${y+h-t(v.br)} L ${x+w-t(v.br)} ${y+h} H ${x+t(v.bl)} L ${x} ${y+h-t(v.bl)} V ${y+t(v.tl)} Z`
}
type Drag={id:CutCorner;pointer:number;target:Element;origin:CutValue;start:Point;absolute:boolean;moved:boolean}
export function CornerCut({label='Corner chamfer',aspect=1.36,value,defaultValue,disabled=false,onChange,onPreview,className='',style}:CornerCutProps){
 const [local,setLocal]=useState(()=>clean(defaultValue)),[active,setActive]=useState<CutCorner>('tl'),[draft,setDraft]=useState<CutValue|null>(null),[entry,setEntry]=useState<string|null>(null)
 const suppressEntry=useRef(false)
 const committed=clean(value??local), a=ratio(aspect),g=geo(a), display=draft??committed, output=cornerCutResult(display,a)
 const svg=useRef<SVGSVGElement>(null), drag=useRef<Drag|null>(null), latest=useRef({committed,a,disabled,onChange,onPreview}), draftRef=useRef<CutValue|null>(null)
 latest.current={committed,a,disabled,onChange,onPreview}
 const uid=useId().replace(/[^a-zA-Z0-9_-]/g,'')
 const signature=sig(committed)+'|'+a+'|'+disabled
 const cancel=(notify=true)=>{const old=drag.current;drag.current=null;draftRef.current=null;setDraft(null);if(old){try{if((old.target as Element).hasPointerCapture(old.pointer))(old.target as Element).releasePointerCapture(old.pointer)}catch{}if(notify)latest.current.onPreview?.(cornerCutResult(latest.current.committed,latest.current.a))}}
 useLayoutEffect(()=>{if(drag.current)cancel();setEntry(null)},[signature])
 useEffect(()=>{const stop=()=>cancel();const invisible=()=>{if(document.hidden)stop()};window.addEventListener('blur',stop);document.addEventListener('visibilitychange',invisible);return()=>{const old=drag.current;drag.current=null;if(old)try{old.target.releasePointerCapture(old.pointer)}catch{}window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',invisible)}},[])
 const point=(x:number,y:number):Point=>{const node=svg.current;if(!node)return [0,0];const p=node.createSVGPoint();p.x=x;p.y=y;const m=node.getScreenCTM();if(!m)return [0,0];const q=p.matrixTransform(m.inverse());return [q.x,q.y]}
 const update=(d:Drag,p:Point)=>{const gg=geo(latest.current.a),[sx,sy]=signs[d.id],[ox,oy]=d.absolute?gg.anchors[d.id]:d.start
  const v=cap((d.absolute?0:d.origin[d.id])+((p[0]-ox)*sx+(p[1]-oy)*sy)/gg.short*100)
  const next={...d.origin,[d.id]:v};if(sig(next)!==sig(draftRef.current??d.origin)){draftRef.current=next;setDraft(next);latest.current.onPreview?.(cornerCutResult(next,latest.current.a))}
 }
 const begin=(e:ReactPointerEvent<Element>,id:CutCorner,absolute=false)=>{if(disabled||drag.current||e.button!==0||!e.isPrimary)return
  const target=e.currentTarget;if(!absolute&&target instanceof HTMLElement)target.focus({preventScroll:true}); e.preventDefault();e.stopPropagation()
  const p=point(e.clientX,e.clientY),d={id,pointer:e.pointerId,target,origin:{...committed},start:p,absolute,moved:false};setActive(id);setEntry(null);drag.current=d;draftRef.current=null
  try{target.setPointerCapture(e.pointerId)}catch{cancel(false);return}
  if(absolute)update(d,p)
 }
 const move=(e:ReactPointerEvent<HTMLElement>)=>{const d=drag.current;if(!d||e.pointerId!==d.pointer)return;const p=point(e.clientX,e.clientY);if(Math.hypot(p[0]-d.start[0],p[1]-d.start[1])>.5)d.moved=true;update(d,p)}
 const commit=(next:CutValue)=>{if(sig(next)===sig(latest.current.committed))return; if(value===undefined)setLocal(next);const result=cornerCutResult(next,latest.current.a);latest.current.onChange?.(result)}
 const release=(e:ReactPointerEvent<HTMLElement>)=>{const d=drag.current;if(!d||e.pointerId!==d.pointer)return
  if(d.absolute||d.moved)update(d,point(e.clientX,e.clientY));const next=draftRef.current??d.origin;cancel(false);commit(next)
 }
 const submitEntry=()=>{const v=entry;setEntry(null);if(suppressEntry.current){suppressEntry.current=false;return}if(v!==null&&v.trim()!==''&&Number.isFinite(Number(v))&&!disabled)commit({...committed,[active]:cap(Number(v))})}
 const abort=(e:ReactPointerEvent<HTMLElement>)=>{if(drag.current?.pointer===e.pointerId)cancel()}
 const key=(e:KeyboardEvent<HTMLButtonElement>,id:CutCorner)=>{setActive(id);let next=committed[id];if(e.key==='Escape'){if(drag.current){e.preventDefault();cancel()}return}
  if(e.key==='Home')next=0;else if(e.key==='End')next=45;else if(e.key==='ArrowRight'||e.key==='ArrowUp')next+=e.shiftKey?5:1;else if(e.key==='ArrowLeft'||e.key==='ArrowDown')next-=e.shiftKey?5:1;else return
  e.preventDefault();if(disabled)return;cancel(false);const n={...committed,[id]:cap(next)};commit(n)
 }
 return <section className={'cc-editor '+className} style={style} aria-label={label} aria-disabled={disabled} onPointerMove={move} onPointerUp={release} onPointerCancel={abort} onLostPointerCapture={abort} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))cancel()}} onKeyDown={e=>{if(e.key==='Escape'&&drag.current){e.preventDefault();cancel()}}}>
  <header className="cc-head"><span>{label}</span><span className="cc-reading"><span>{labels[active]}</span><span className="cc-entry"><input aria-label={labels[active]+' exact percent'} type="number" min="0" max="45" step="1" disabled={disabled} value={entry??display[active]} onFocus={e=>{suppressEntry.current=false;setEntry(String(display[active]));e.currentTarget.select()}} onChange={e=>setEntry(e.currentTarget.value)} onBlur={submitEntry} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}else if(e.key==='Escape'){e.preventDefault();suppressEntry.current=true;e.currentTarget.blur()}}}/><small>%</small></span></span></header>
  <div className={'cc-board'+(draft?' cc-dragging':'')}>
   <svg ref={svg} viewBox={`0 0 ${BW} ${BH}`} role="img" aria-label="Live chamfer geometry">
    <defs><pattern id={uid+'grid'} width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0V14" fill="none" className="cc-grid"/></pattern>
      <linearGradient id={uid+'mat'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" className="cc-stop-1"/><stop offset="1" className="cc-stop-2"/></linearGradient>
      <clipPath id={uid+'shape'}><path d={path(g,display)}/></clipPath>
    </defs>
    <rect width={BW} height={BH} fill={`url(#${uid}grid)`}/>
    <rect className="cc-original" x={g.x} y={g.y} width={g.w} height={g.h}/>
    <path className="cc-shape" d={path(g,display)} fill={`url(#${uid}mat)`}/>
    <path d="M156 108h8M160 104v8" className="cc-imprint"/>
    {ids.map(id=>{const [x,y]=g.anchors[id],[sx,sy]=signs[id],m=midpoint(g,id,45),p=midpoint(g,id,display[id]),d=display[id]*g.short/100
     return <g key={id} className={id===active?'cc-selected':''}>
       {d>0&&<path className="cc-offcut" d={`M${x} ${y}L${x+sx*d} ${y}L${x} ${y+sy*d}Z`}/>}
       <line className="cc-rail" x1={x} y1={y} x2={m[0]} y2={m[1]}/>
       <line className="cc-rail-hit" x1={x} y1={y} x2={m[0]} y2={m[1]} onPointerDown={e=>begin(e,id,true)} />
       <circle className="cc-end" cx={m[0]} cy={m[1]} r="2"/>
       <line className="cc-edge" x1={x+sx*d} y1={y} x2={x} y2={y+sy*d}/>
       <circle cx={p[0]} cy={p[1]} r="6.5" className="cc-handle"/>
       <circle cx={p[0]} cy={p[1]} r="2" className="cc-handle-dot"/>
     </g>})}
   </svg>
   {ids.map(id=>{const p=midpoint(g,id,display[id]);return <button key={id} type="button" role="slider" aria-label={labels[id]+' chamfer'} aria-valuemin={0} aria-valuemax={45} aria-valuenow={display[id]} aria-valuetext={display[id]+' percent of shorter side'} disabled={disabled} className={'cc-hit'+(active===id?' cc-hit-active':'')} style={{left:p[0]/BW*100+'%',top:p[1]/BH*100+'%'}} onFocus={()=>setActive(id)} onPointerDown={e=>begin(e,id)} onKeyDown={e=>key(e,id)} onClick={()=>setActive(id)}/>})}
  </div>
  <footer className="cc-foot" aria-label="Current corner values">{ids.map(id=><div key={id} className={active===id?'cc-focus-value':''}><span>{id.toUpperCase()}</span><b>{display[id].toString().padStart(2,'0')}</b></div>)}</footer>
 </section>
}
