import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent,type KeyboardEvent as ReactKeyboardEvent} from "react"
import {useValue} from "../../components/shared/reuse"
import "./image-measure.css"
export type MeasurePoint={x:number;y:number}
export type MeasurePoints=[MeasurePoint,MeasurePoint]
export type MeasureResult={points:MeasurePoints;pixels:number}
export interface ImageMeasureProps{src:string;alt?:string;value?:MeasurePoints;defaultValue?:MeasurePoints;disabled?:boolean;className?:string;style?:CSSProperties;onChange?:(result:MeasureResult)=>void}
const defaults:MeasurePoints=[{x:.27,y:.35},{x:.72,y:.62}]
const num=(n:number|undefined,f:number)=>typeof n==="number"&&Number.isFinite(n)?Math.max(0,Math.min(1,n)):f
const points=(p:MeasurePoints|undefined):MeasurePoints=>[0,1].map(i=>({x:num(p?.[i]?.x,defaults[i].x),y:num(p?.[i]?.y,defaults[i].y)})) as MeasurePoints
const distance=(p:MeasurePoints,w:number,h:number)=>Math.hypot((p[1].x-p[0].x)*w,(p[1].y-p[0].y)*h)
export function ImageMeasure({src,alt="",value,defaultValue,disabled=false,className,style,onChange}:ImageMeasureProps){
 const [image,setImage]=useState({src,w:0,h:0,failed:false})
 if(image.src!==src)setImage({src,w:0,h:0,failed:false})
 const ready=!!src&&image.src===src&&image.w>0&&image.h>0&&!image.failed
 const [raw,set]=useValue(value,points(defaultValue),v=>onChange?.({points:v,pixels:distance(v,image.w,image.h)}))
 const p=points(raw),[active,setActive]=useState<0|1>(1),stage=useRef<HTMLDivElement>(null)
 const drag=useRef<{id:number;idx:0|1;dx:number;dy:number;el:HTMLButtonElement}|null>(null)
 function end(){const d=drag.current;drag.current=null;if(d?.el.hasPointerCapture(d.id))try{d.el.releasePointerCapture(d.id)}catch{}}
 useEffect(()=>{if(disabled||!ready)end();return end},[disabled,ready,src])
 function update(idx:0|1,x:number,y:number){if(disabled||!ready)return
  set(old=>{const q=points(old);q[idx]={x:num(x,q[idx].x),y:num(y,q[idx].y)};return q})}
 function locate(idx:0|1,x:number,y:number,dx=0,dy=0){const r=stage.current?.getBoundingClientRect();if(!r?.width||!r.height)return;update(idx,(x-r.left-dx)/r.width,(y-r.top-dy)/r.height)}
 function down(idx:0|1,e:ReactPointerEvent<HTMLButtonElement>){
  if(disabled||!ready||drag.current||e.button!==0){e.preventDefault();return}
  const r=stage.current!.getBoundingClientRect();setActive(idx);e.currentTarget.focus({preventScroll:true})
  drag.current={id:e.pointerId,idx,dx:e.clientX-r.left-p[idx].x*r.width,dy:e.clientY-r.top-p[idx].y*r.height,el:e.currentTarget}
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
 }
 function move(e:ReactPointerEvent<HTMLButtonElement>){const d=drag.current;if(d&&d.id===e.pointerId)locate(d.idx,e.clientX,e.clientY,d.dx,d.dy)}
 function keys(idx:0|1,e:ReactKeyboardEvent<HTMLButtonElement>){
  if(e.key==="Escape"){end();return}
  const delta=e.shiftKey?.05:.01,dirs:Record<string,[number,number]>={ArrowLeft:[-delta,0],ArrowRight:[delta,0],ArrowUp:[0,-delta],ArrowDown:[0,delta]}
  const d=dirs[e.key];if(d){e.preventDefault();setActive(idx);update(idx,p[idx].x+d[0],p[idx].y+d[1])}
 }
 const pixels=ready?distance(p,image.w,image.h):0
 return <div className={["md-image-measure",className].filter(Boolean).join(" ")} style={style} data-ready={ready?"true":"false"} data-distance={pixels.toFixed(3)}>
  <div className="md-im-inset"><div ref={stage} className="md-im-stage" style={{aspectRatio:ready?`${image.w}/${image.h}`:"3/2"}} onClick={e=>{if(!drag.current)locate(active,e.clientX,e.clientY)}}>
   {src&&!image.failed&&<img key={src} src={src} alt={alt} draggable={false} onLoad={e=>setImage({src,w:e.currentTarget.naturalWidth,h:e.currentTarget.naturalHeight,failed:false})} onError={()=>setImage({src,w:0,h:0,failed:true})}/>}
   {!ready&&<div className="md-im-placeholder" role="status">{!src?"暂无图片":image.failed?"图片无法加载":"正在加载图片"}</div>}
   {ready&&<><svg className="md-im-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1={p[0].x*100} y1={p[0].y*100} x2={p[1].x*100} y2={p[1].y*100} strokeWidth="4" stroke="var(--im-shadow,#151c1b)" opacity=".75" vectorEffect="non-scaling-stroke"/><line x1={p[0].x*100} y1={p[0].y*100} x2={p[1].x*100} y2={p[1].y*100} strokeWidth="2" stroke="var(--im-accent,#f5df85)" vectorEffect="non-scaling-stroke"/></svg>
   {p.map((q,i)=>{const idx=i as 0|1;return <button key={i} className="md-im-handle" type="button" aria-label={`${i?"B":"A"} 点，横向 ${Math.round(q.x*100)}%、纵向 ${Math.round(q.y*100)}%`} aria-pressed={active===idx} disabled={disabled} style={{left:q.x*100+"%",top:q.y*100+"%",zIndex:active===idx?3:2}} onFocus={()=>setActive(idx)} onClick={e=>{e.stopPropagation();setActive(idx)}} onPointerDown={e=>down(idx,e)} onPointerMove={move} onPointerUp={e=>{if(drag.current?.id===e.pointerId)end()}} onPointerCancel={e=>{if(drag.current?.id===e.pointerId)end()}} onLostPointerCapture={e=>{if(drag.current?.id===e.pointerId)end()}} onBlur={end} onKeyDown={e=>keys(idx,e)}><span>{i?"B":"A"}</span></button>})}</>}
  </div></div>
  <div className="md-im-readout"><span role="status" aria-live="polite"><strong>{ready?Math.round(pixels):"—"}</strong> <small>px</small></span><div role="group" aria-label="选择测距端点">{([0,1] as const).map(i=><button key={i} type="button" aria-label={`选择端点 ${i?"B":"A"}`} aria-pressed={active===i} disabled={!ready||disabled} onClick={()=>setActive(i)}>{i?"B":"A"}</button>)}</div></div>
 </div>
}
