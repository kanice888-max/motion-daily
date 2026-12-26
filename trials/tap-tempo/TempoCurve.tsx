import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as PE,type KeyboardEvent as KE} from "react"
import {useValue} from "../../components/shared/reuse"
import "./tempo-curve.css"
type Point={x:number;y:number}
export type CurvePoints=[Point,Point]
export interface TempoCurveProps{value?:CurvePoints;defaultValue?:CurvePoints;duration?:number;disabled?:boolean;style?:CSSProperties;className?:string;onChange?:(points:CurvePoints)=>void}
const defaults:CurvePoints=[{x:.25,y:.10},{x:.25,y:1}]
const clamp=(v:number,f:number,min=0,max=1)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):f
const clean=(v:CurvePoints|undefined):CurvePoints=>[0,1].map(i=>({x:clamp(v?.[i]?.x??NaN,defaults[i].x),y:clamp(v?.[i]?.y??NaN,defaults[i].y,-.25,1.25)})) as CurvePoints
const bez=(t:number,a:number,b:number)=>3*(1-t)**2*t*a+3*(1-t)*t*t*b+t*t*t
function ease(x:number,p:CurvePoints){let lo=0,hi=1;for(let i=0;i<22;i++){const t=(lo+hi)/2;if(bez(t,p[0].x,p[1].x)<x)lo=t;else hi=t}return bez((lo+hi)/2,p[0].y,p[1].y)}
const px=(v:number)=>v*100
const py=(v:number)=>(1.25-v)/1.5*100
const round=(v:number)=>Math.round(v*100)/100
export function TempoCurve({value,defaultValue,duration=1000,disabled=false,style,className,onChange}:TempoCurveProps){
 const [raw,set]=useValue(value,clean(defaultValue),onChange),p=clean(raw)
 const root=useRef<HTMLDivElement>(null),graph=useRef<HTMLDivElement>(null),latest=useRef(p);latest.current=p
 const drag=useRef<{id:number;idx:0|1;el:HTMLButtonElement;dx:number;dy:number}|null>(null)
 const [active,setActive]=useState<0|1>(0),[progress,setProgress]=useState(0),[playing,setPlaying]=useState(false),[revision,setRevision]=useState(0)
 const frame=useRef(0),dur=clamp(duration,1000,250,3000)
 function finish(){const d=drag.current;drag.current=null;if(d?.el.hasPointerCapture(d.id))try{d.el.releasePointerCapture(d.id)}catch{}}
 useEffect(()=>{if(disabled)finish();return finish},[disabled])
 useEffect(()=>{
  if(!playing)return
  let live=true,elapsed=0,last:number|null=null,vis=true;const m=matchMedia("(prefers-reduced-motion: reduce)")
  const stop=()=>{if(frame.current)cancelAnimationFrame(frame.current);frame.current=0;last=null}
  const tick=(t:number)=>{frame.current=0;if(!live||!vis||document.hidden)return;if(last!==null)elapsed+=Math.min(100,t-last);last=t;const v=Math.min(1,elapsed/dur);setProgress(v);if(v<1)frame.current=requestAnimationFrame(tick);else setPlaying(false)}
  const sync=()=>{stop();if(m.matches){setProgress(1);setPlaying(false)}else if(vis&&!document.hidden)frame.current=requestAnimationFrame(tick)}
  const io=new IntersectionObserver(([e])=>{vis=!!e?.isIntersecting;sync()});if(root.current)io.observe(root.current)
  m.addEventListener("change",sync);document.addEventListener("visibilitychange",sync);sync()
  return()=>{live=false;stop();io.disconnect();m.removeEventListener("change",sync);document.removeEventListener("visibilitychange",sync)}
 },[playing,dur,revision])
 function replay(){if(disabled)return;setProgress(0);setRevision(v=>v+1);setPlaying(true)}
 function update(i:0|1,x:number,y:number){if(disabled)return;const q=clean(latest.current);q[i]={x:round(clamp(x,q[i].x)),y:round(clamp(y,q[i].y,-.25,1.25))};if(q[i].x===latest.current[i].x&&q[i].y===latest.current[i].y)return;latest.current=q;set(q)}
 function locate(i:0|1,x:number,y:number,dx=0,dy=0){const r=graph.current!.getBoundingClientRect();update(i,(x-r.left-dx)/r.width,1.25-(y-r.top-dy)/r.height*1.5)}
 function down(i:0|1,e:PE<HTMLButtonElement>){if(disabled||drag.current||e.button!==0)return;const r=graph.current!.getBoundingClientRect();setActive(i);e.currentTarget.focus({preventScroll:true});drag.current={id:e.pointerId,idx:i,el:e.currentTarget,dx:e.clientX-r.left-p[i].x*r.width,dy:e.clientY-r.top-py(p[i].y)/100*r.height};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}
 function select(i:0|1){const r=graph.current?.getBoundingClientRect();if(r&&Math.hypot((p[0].x-p[1].x)*r.width,(p[0].y-p[1].y)*r.height/1.5)<20)setActive(i===0?1:0);else setActive(i)}
 function move(e:PE<HTMLButtonElement>){const d=drag.current;if(d?.id===e.pointerId)locate(d.idx,e.clientX,e.clientY,d.dx,d.dy)}
 function keys(i:0|1,e:KE<HTMLButtonElement>){if(e.key==="Escape"){finish();return}const d=e.shiftKey?.05:.01,a:Record<string,[number,number]>={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,d],ArrowDown:[0,-d]};if(a[e.key]){e.preventDefault();setActive(i);update(i,p[i].x+a[e.key][0],p[i].y+a[e.key][1])}}
 const path=`M0 ${py(0)} C ${px(p[0].x)} ${py(p[0].y)}, ${px(p[1].x)} ${py(p[1].y)},100 ${py(1)}`
 const yy=ease(progress,p),css=`cubic-bezier(${p.flatMap(q=>[q.x,q.y]).join(", ")})`
 return <div ref={root} className={["md-tempo-curve",className].filter(Boolean).join(" ")} style={style} data-ease={css}>
  <div className="md-tc-top"><code>{css}</code><button type="button" className="md-tc-play" disabled={disabled} onClick={replay} aria-label="播放缓动"><span className="md-tc-triangle" aria-hidden="true"/></button></div>
  <div className="md-tc-pad"><div ref={graph} className="md-tc-graph" onClick={e=>{if(e.target===e.currentTarget||!(e.target as Element).closest('button'))locate(active,e.clientX,e.clientY)}}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
     {[0,.25,.5,.75,1].map(v=><g key={v}><line x1={px(v)} x2={px(v)} y1={0} y2={100} className="md-tc-grid"/><line x1={0} x2={100} y1={py(v)} y2={py(v)} className="md-tc-grid"/></g>)}
     <path d={`M0 ${py(0)} L100 ${py(1)}`} className="md-tc-reference"/>
     <path d={`M0 ${py(0)} L${px(p[0].x)} ${py(p[0].y)} M100 ${py(1)} L${px(p[1].x)} ${py(p[1].y)}`} className="md-tc-tangent"/>
     <path d={path} className="md-tc-path"/>
     <line x1={progress*100} x2={progress*100} y1="0" y2="100" className="md-tc-playhead"/>
    </svg>
    <span className="md-tc-origin" style={{top:py(0)+"%",left:0}}/><span className="md-tc-origin" style={{top:py(1)+"%",left:"100%"}}/>
    {p.map((q,i)=><button key={i} type="button" disabled={disabled} className="md-tc-handle" style={{top:py(q.y)+"%",left:px(q.x)+"%",zIndex:active===i?4:3}} aria-label={`控制点 ${i+1}，时间 ${q.x}，进度 ${q.y}`} aria-pressed={active===i} onFocus={()=>setActive(i as 0|1)} onPointerDown={e=>down(i as 0|1,e)} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish} onBlur={finish} onKeyDown={e=>keys(i as 0|1,e)} onClick={e=>{e.stopPropagation();select(i as 0|1)}}><i>{i+1}</i></button>)}
    <span className="md-tc-dot" style={{left:progress*100+"%",top:py(yy)+"%"}} aria-hidden="true"/>
  </div></div>
  <div className="md-tc-preview"><div className="md-tc-lane"><span className="md-tc-linear" style={{left:(progress*.8+.1)*100+"%"}}/><span className="md-tc-moving" style={{left:(yy*.8+.1)*100+"%"}}/></div><span>{Math.round(progress*dur)} ms</span></div>
 </div>
}
