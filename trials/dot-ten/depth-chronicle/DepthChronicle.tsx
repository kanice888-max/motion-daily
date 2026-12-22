import {useEffect,useRef,useState} from "react"
import {clamp} from "../shared"
import {useValue} from "../../../components/shared/reuse"
import "../base.css"
import "./depth.css"
export type Milestone={id:string;title:string;description:string;metric:number;symbol?:string}
export type DepthChronicleProps={items:readonly Milestone[];label:string;unit?:string;value?:number;defaultValue?:number;disabled?:boolean;onChange?:(index:number)=>void}
export function DepthChronicle({items=[],label="Milestones",unit="",value,defaultValue=0,disabled=false,onChange}:DepthChronicleProps){
 const rail=useRef<HTMLDivElement>(null),[idx,setIdx]=useValue(value,defaultValue,onChange),[pos,setPos]=useState(defaultValue),[ready,setReady]=useState(false),n=items.length,target=useRef<number|null>(null)
 const offsets=(e:HTMLDivElement)=>Array.from(e.children).map(c=>(c as HTMLElement).offsetLeft-(e.children[0] as HTMLElement).offsetLeft)
 const go=(i:number)=>{const e=rail.current;if(e&&n){const at=clamp(i,0,n-1);target.current=at;e.scrollTo({left:offsets(e)[at],behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});setIdx(at)}}
 useEffect(()=>{if(n&&rail.current){rail.current.scrollLeft=offsets(rail.current)[clamp(idx,0,n-1)];setReady(true)}},[n])
 useEffect(()=>{if(value===undefined||!ready||!rail.current||!n)return;const at=clamp(value,0,n-1);if(Math.abs(rail.current.scrollLeft-offsets(rail.current)[at])>2){target.current=at;rail.current.scrollTo({left:offsets(rail.current)[at],behavior:"instant"})}},[value,ready,n])
 if(!n)return <section className="ten depth" data-testid="depth">No milestones</section>
 const index=clamp(idx,0,n-1),metric=items[index].metric
 return <section className="ten depth" data-testid="depth" data-chapter={index} aria-label={label} data-disabled={disabled}>
 <div className="depth-index"><b className="ten-num">{metric.toLocaleString()} <small>{unit}</small></b><div className="depth-gauge" aria-hidden="true"><i style={{width:(n>1?pos/(n-1)*100:100)+"%"}}/></div></div>
 <div ref={rail} className="depth-rail" tabIndex={disabled?-1:0} aria-label={label} onScroll={e=>{const t=e.currentTarget,a=offsets(t),x=t.scrollLeft;let nearest=0;a.forEach((v,i)=>{if(Math.abs(v-x)<Math.abs(a[nearest]-x))nearest=i});setPos(nearest);if(target.current!==null){if(Math.abs(x-a[target.current])<2)target.current=null;return}if(!disabled&&nearest!==index)setIdx(nearest)}} onPointerDown={()=>target.current=null} onWheel={()=>target.current=null} onKeyDown={e=>{if(!disabled&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();go(index+(e.key==="ArrowRight"?1:-1))}}}>
 {items.map(l=><article key={l.id} className="depth-chapter">{l.symbol&&!/^\d+$/.test(l.symbol)&&<span className="depth-symbol" aria-hidden="true">{l.symbol}</span>}<h3>{l.title}</h3><p>{l.description}</p></article>)}
 </div><div className="depth-tabs">{items.map((l,i)=><button key={l.id} disabled={disabled} aria-label={`${String(i+1).padStart(2,"0")} · ${l.title}`} aria-pressed={index===i} onClick={()=>go(i)}>{String(i+1).padStart(2,"0")}</button>)}</div>
 </section>
}
