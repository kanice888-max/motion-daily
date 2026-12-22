import {TapButton} from "../shared"
import {useRef,useState,type PointerEvent} from "react"
import "../base.css"
import "./orbit.css"
import {useValue} from "../../../components/shared/reuse"
export type OrbitItem={id:string;label:string}
export type OrbitOrderProps={items:readonly OrbitItem[];value?:string[];defaultValue?:string[];disabled?:boolean;onChange?:(order:string[])=>void}
const reorder=(order:string[],id:string,target:number)=>{const a=order.filter(x=>x!==id);a.splice(target,0,id);return a}
export function OrbitOrder({items=[],value,defaultValue,disabled=false,onChange}:OrbitOrderProps){
 const nodeNames=items.map(i=>i.id),n=nodeNames.length,position=(i:number)=>({x:50+35*Math.sin(i*Math.PI*2/Math.max(n,1)),y:50-35*Math.cos(i*Math.PI*2/Math.max(n,1))});const [order,setOrder]=useValue(value,defaultValue??nodeNames,onChange);const [drag,setDrag]=useState<{id:string;x:number;y:number}|null>(null)
 const start=useRef<{id:string;before:string[];pointer:number}|null>(null)
 function down(e:PointerEvent<HTMLDivElement>){
  const el=(e.target as HTMLElement).closest<HTMLButtonElement>("[data-node]");if(disabled||!el||e.button!==0)return
  e.preventDefault();const id=el.dataset.node!,r=e.currentTarget.getBoundingClientRect();e.currentTarget.setPointerCapture(e.pointerId)
  start.current={id,before:[...order],pointer:e.pointerId};setDrag({id,x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100})
 }
 function move(e:PointerEvent<HTMLDivElement>){
  const s=start.current;if(!s||s.pointer!==e.pointerId)return;const b=e.currentTarget.getBoundingClientRect(),x=Math.max(7,Math.min(93,(e.clientX-b.left)/b.width*100)),y=Math.max(7,Math.min(93,(e.clientY-b.top)/b.height*100))
  const angle=(Math.atan2(x-50,50-y)+Math.PI*2)%(Math.PI*2),target=Math.round(angle/(Math.PI*2/n))%n
  setDrag({id:s.id,x,y});setOrder(o=>o.indexOf(s.id)===target?o:reorder(o,s.id,target))
 }
 const finish=()=>{start.current=null;setDrag(null)},cancel=()=>{if(start.current)setOrder(start.current.before);finish()}
 if(!n||order.length!==n||new Set(order).size!==n||order.some(id=>!nodeNames.includes(id)))return <section className="ten orbit" data-testid="orbit">Provide a valid item order.</section>
 return <section className="ten orbit" data-testid="orbit" data-order={order.join("")}>
 <div className="orbit-field ten-gesture" onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={cancel}>
 <div className="orbit-ring"/><div className="orbit-center" aria-label={`Queue order ${order.join(", ")}`}><span>↻</span><b title={order.map(id=>items.find(x=>x.id===id)?.label??id).join(" · ")}>{order.map(id=>items.find(x=>x.id===id)?.label??id).join("·")}</b></div>
 {nodeNames.map((_,i)=>{const p={x:50+25*Math.sin(i*Math.PI*2/Math.max(n,1)),y:50-25*Math.cos(i*Math.PI*2/Math.max(n,1))};return <span key={i} className="orbit-slot" aria-hidden="true" style={{left:p.x+"%",top:p.y+"%"}}>{i+1}</span>})}
 {nodeNames.map(id=>{const slot=order.indexOf(id),p=drag?.id===id?drag:position(slot);return <button key={id} className="orbit-node" data-node={id} data-drag={drag?.id===id} style={{left:p.x+"%",top:p.y+"%"}} disabled={disabled} aria-label={`Item ${items.find(x=>x.id===id)?.label??id}, slot ${slot+1}`} onKeyDown={e=>{if(disabled||!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();const next=(slot+(e.key==="ArrowRight"?1:n-1))%n;setOrder(o=>reorder(o,id,next))}}>{items.find(x=>x.id===id)?.label??id}</button>})}
 </div>
 <footer className="ten-footer"><TapButton disabled={disabled} className="ten-quiet" onActivate={()=>{finish();setOrder(defaultValue??nodeNames)}}>Reset</TapButton></footer>
 </section>
}
