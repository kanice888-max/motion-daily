import {TapButton} from "../shared"
import {useRef,useState,type PointerEvent} from "react"
import "../base.css"
import "./sweep.css"
const items=["Design","Motion","Brand","Research","Code","Copy","Photo","Audio","Video","Type","3D","Data"]
export function SweepSelect(){
 const [chosen,setChosen]=useState<number[]>([0,2,7]),[undo,setUndo]=useState<number[][]>([]),[active,setActive]=useState(false)
 const value=useRef(chosen),stroke=useRef<{id:number;set:boolean;before:number[];seen:Set<number>;last:[number,number]}|null>(null)
 const assign=(next:number[])=>{value.current=next;setChosen(next)}
 const paint=(i:number)=>{const s=stroke.current;if(!s||s.seen.has(i))return;s.seen.add(i);assign(s.set?[...new Set([...value.current,i])]:value.current.filter(x=>x!==i))}
 const hit=(x:number,y:number)=>{const q=document.elementFromPoint(x,y)?.closest("[data-sweep-index]");return q?Number(q.getAttribute("data-sweep-index")):null}
 const start=(e:PointerEvent<HTMLDivElement>)=>{if(e.button!==0)return;const i=hit(e.clientX,e.clientY);if(i===null)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);stroke.current={id:e.pointerId,set:!value.current.includes(i),before:[...value.current],seen:new Set(),last:[e.clientX,e.clientY]};setActive(true);paint(i)}
 const move=(e:PointerEvent<HTMLDivElement>)=>{const s=stroke.current;if(!s||s.id!==e.pointerId)return;const [x,y]=s.last,steps=Math.max(1,Math.ceil(Math.hypot(e.clientX-x,e.clientY-y)/14));for(let n=1;n<=steps;n++){const i=hit(x+(e.clientX-x)*n/steps,y+(e.clientY-y)*n/steps);if(i!==null)paint(i)}s.last=[e.clientX,e.clientY]}
 const finish=()=>{if(stroke.current){const before=stroke.current.before;setUndo(u=>[...u,before]);stroke.current=null;setActive(false)}}
 const keyToggle=(i:number)=>{setUndo(u=>[...u,[...value.current]]);assign(value.current.includes(i)?value.current.filter(x=>x!==i):[...value.current,i])}
 return <section className="ten sweep" data-testid="sweep" data-selected={chosen.length}>
 <header className="ten-head"><span className="ten-code">SELECTION BRUSH</span><b className="ten-num">{String(chosen.length).padStart(2,"0")}<small> / 12</small></b></header>
 <div className="sweep-field ten-gesture" data-active={active} onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}>
 {items.map((x,i)=><button type="button" key={x} data-sweep-index={i} aria-pressed={chosen.includes(i)} onClick={e=>{if(e.detail===0)keyToggle(i)}}><span className="sweep-cell-mark">{chosen.includes(i)?"✓":"+"}</span><span>{x}</span></button>)}
 </div><footer className="ten-footer"><span className="ten-help">{active?"Painting directly…":"One gesture · one undo"}</span><TapButton className="ten-quiet" disabled={!undo.length} onActivate={()=>{assign(undo.at(-1)!);setUndo(x=>x.slice(0,-1))}}>↶ Undo</TapButton></footer>
 </section>
}
