import {TapButton} from "../shared"
import {useRef,useState,type PointerEvent} from "react"
import "./sweep.css"
const items=["Design","Motion","Brand","Research","Code","Copy","Photo","Audio","Video","Type","3D","Data"]
type Stroke={id:number;set:boolean;before:number[];seen:Set<number>;last:[number,number];path:string[]}
export function SweepSelect(){
 const [chosen,setChosen]=useState<number[]>([0,2,7]),[undo,setUndo]=useState<number[][]>([]),[active,setActive]=useState<"add"|"remove"|null>(null),[seen,setSeen]=useState<number[]>([]),[trail,setTrail]=useState(""),[message,setMessage]=useState("Start on an empty or selected tile.")
 const value=useRef(chosen),stroke=useRef<Stroke|null>(null)
 const assign=(next:number[])=>{value.current=next;setChosen(next)}
 const paint=(i:number)=>{const s=stroke.current;if(!s||s.seen.has(i))return;s.seen.add(i);setSeen([...s.seen]);assign(s.set?[...new Set([...value.current,i])]:value.current.filter(x=>x!==i))}
 const hit=(x:number,y:number)=>{const q=document.elementFromPoint(x,y)?.closest("[data-sweep-index]");return q?Number(q.getAttribute("data-sweep-index")):null}
 const point=(e:PointerEvent<HTMLDivElement>)=>{const r=e.currentTarget.getBoundingClientRect();return [Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))].map(n=>n.toFixed(2)).join(",")}
 const start=(e:PointerEvent<HTMLDivElement>)=>{if(e.button!==0||stroke.current)return;const i=hit(e.clientX,e.clientY);if(i===null)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);const set=!value.current.includes(i);stroke.current={id:e.pointerId,set,before:[...value.current],seen:new Set(),last:[e.clientX,e.clientY],path:[point(e)]};setTrail(point(e));setActive(set?"add":"remove");paint(i)}
 const move=(e:PointerEvent<HTMLDivElement>)=>{const s=stroke.current;if(!s||s.id!==e.pointerId)return;const [x,y]=s.last,steps=Math.max(1,Math.ceil(Math.hypot(e.clientX-x,e.clientY-y)/12));for(let n=1;n<=steps;n++){const i=hit(x+(e.clientX-x)*n/steps,y+(e.clientY-y)*n/steps);if(i!==null)paint(i)}s.last=[e.clientX,e.clientY];s.path.push(point(e));if(s.path.length>80)s.path.shift();setTrail(s.path.join(" "))}
 const finish=(cancelled=false)=>{const s=stroke.current;if(!s)return;if(cancelled){assign(s.before);setMessage("Stroke cancelled. Selection restored.")}else {const delta=value.current.length-s.before.length;if(delta){setUndo(u=>[...u,s.before]);setMessage((delta>0?"+":"")+delta+" tiles · one stroke")}else setMessage("No change.")}stroke.current=null;setActive(null);setSeen([]);setTrail("")}
 const keyToggle=(i:number)=>{setUndo(u=>[...u,[...value.current]]);const add=!value.current.includes(i);assign(add?[...value.current,i]:value.current.filter(x=>x!==i));setMessage((add?"+1":"−1")+" tile · keyboard")}
 const revert=()=>{const before=undo.at(-1);if(!before)return;assign(before);setUndo(x=>x.slice(0,-1));setMessage("Last stroke restored.")}
 const delta=stroke.current?chosen.length-stroke.current.before.length:0
 const cursor=trail.split(" ").at(-1)?.split(",")
 return <section className="sweep" data-testid="sweep" data-selected={chosen.length} data-stroke={active||"idle"}>
 <header className="sweep-head">
  <div className="sweep-total"><b>{String(chosen.length).padStart(2,"0")}<small> / 12</small></b><span>selected</span></div>
  <div className="sweep-intent" data-mode={active||"idle"} aria-live="off">{active?<><i/>{active==="add"?"ADD":"REMOVE"} <strong>{delta>0?"+":""}{delta}</strong></>:<span aria-hidden="true"></span>}</div>
  <TapButton className="sweep-undo" disabled={!undo.length} onActivate={revert} aria-label="Undo">↶ <span>Undo</span></TapButton>
 </header>
 <div className="sweep-field ten-gesture" data-active={!!active} onPointerDown={start} onPointerMove={move} onPointerUp={e=>{if(stroke.current?.id===e.pointerId)finish()}} onPointerCancel={e=>{if(stroke.current?.id===e.pointerId)finish(true)}} onLostPointerCapture={e=>{if(stroke.current?.id===e.pointerId)finish(true)}}>
 {items.map((x,i)=><button type="button" key={x} data-sweep-index={i} data-swept={seen.includes(i)} aria-pressed={chosen.includes(i)} onClick={e=>{if(e.detail===0)keyToggle(i)}}><span className="sweep-cell-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span className="sweep-cell-name">{x}</span></button>)}
 {!!active&&<svg className="sweep-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={trail} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/></svg>}
 {!!active&&cursor&&<i className="sweep-cursor" aria-hidden="true" style={{left:cursor[0]+"%",top:cursor[1]+"%"}}/>}
 </div><div className="sweep-status" role="status">{active?"Release to commit one stroke.":message}</div>
 </section>
}
