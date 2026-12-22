import {TapButton} from "../shared"
import {useRef,useState,type PointerEvent} from "react"
import "../base.css"
import "./orbit.css"
const nodeNames=["A","B","C","D","E","F"],position=(i:number)=>({x:50+35*Math.sin(i*Math.PI/3),y:50-35*Math.cos(i*Math.PI/3)})
const reorder=(order:string[],id:string,target:number)=>{const a=order.filter(x=>x!==id);a.splice(target,0,id);return a}
export function OrbitOrder(){
 const [order,setOrder]=useState(nodeNames),[drag,setDrag]=useState<{id:string;x:number;y:number}|null>(null)
 const start=useRef<{id:string;before:string[];pointer:number}|null>(null)
 function down(e:PointerEvent<HTMLDivElement>){
  const el=(e.target as HTMLElement).closest<HTMLButtonElement>("[data-node]");if(!el||e.button!==0)return
  e.preventDefault();const id=el.dataset.node!,r=e.currentTarget.getBoundingClientRect();e.currentTarget.setPointerCapture(e.pointerId)
  start.current={id,before:[...order],pointer:e.pointerId};setDrag({id,x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100})
 }
 function move(e:PointerEvent<HTMLDivElement>){
  const s=start.current;if(!s||s.pointer!==e.pointerId)return;const b=e.currentTarget.getBoundingClientRect(),x=Math.max(7,Math.min(93,(e.clientX-b.left)/b.width*100)),y=Math.max(7,Math.min(93,(e.clientY-b.top)/b.height*100))
  const angle=(Math.atan2(x-50,50-y)+Math.PI*2)%(Math.PI*2),target=Math.round(angle/(Math.PI/3))%6
  setDrag({id:s.id,x,y});setOrder(o=>o.indexOf(s.id)===target?o:reorder(o,s.id,target))
 }
 const finish=()=>{start.current=null;setDrag(null)},cancel=()=>{if(start.current)setOrder(start.current.before);finish()}
 return <section className="ten orbit" data-testid="orbit" data-order={order.join("")}>
 <header className="ten-head"><span className="ten-code">QUEUE / ORBITAL</span><span className="ten-code">{drag?"REORDERING":"IN SEQUENCE"}</span></header>
 <div className="orbit-field ten-gesture" onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={cancel}>
 <div className="orbit-ring"/><div className="orbit-center"><b>06</b><span>ITEMS</span></div>
 {nodeNames.map((_,i)=>{const p=position(i);return <span key={i} className="orbit-slot" style={{left:p.x+"%",top:p.y+"%"}}>{i+1}</span>})}
 {nodeNames.map(id=>{const slot=order.indexOf(id),p=drag?.id===id?drag:position(slot);return <button key={id} className="orbit-node" data-node={id} data-drag={drag?.id===id} style={{left:p.x+"%",top:p.y+"%"}} aria-label={`Item ${id}, slot ${slot+1}`} onKeyDown={e=>{if(!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();const next=(slot+(e.key==="ArrowRight"?1:5))%6;setOrder(o=>reorder(o,id,next))}}>{id}</button>})}
 </div><div className="orbit-tape">{order.map((x,i)=><span key={x}>{i+1}<b>{x}</b></span>)}</div>
 <footer className="ten-footer"><p className="ten-help">Drag a node around the ring to reorder.</p><TapButton className="ten-quiet" onActivate={()=>{finish();setOrder(nodeNames)}}>Reset</TapButton></footer>
 </section>
}
