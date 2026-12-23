import type {CSSProperties} from "react"
import "./slope-ledger.css"
export type SlopeEntry={id:string;label:string;before:number;after:number}
export type SlopeLedgerProps={items?:SlopeEntry[];beforeLabel?:string;afterLabel?:string;unit?:string;className?:string;style?:CSSProperties}
const fmt=(v:number)=>Number.isFinite(v)?String(v):"—"
export function SlopeLedger({items=[],beforeLabel="Before",afterLabel="After",unit="",className="",style}:SlopeLedgerProps){
 const numbers=items.flatMap(i=>[i.before,i.after]).filter(Number.isFinite),min=Math.min(0,...numbers),max=Math.max(1,...numbers),pos=(v:number)=>Number.isFinite(v)?34-(v-min)/(max-min)*26:34
 return <div className={"md-slope-ledger "+className} style={style}><div className="sl-key"><span>{beforeLabel}</span><span>{afterLabel}</span></div>{items.length?items.map(i=>{const a=pos(i.before),b=pos(i.after),positive=i.after>=i.before;return <div className="sl-row" key={i.id} data-up={positive}>
 <strong>{i.label}</strong><span className="sl-old">{fmt(i.before)}{Number.isFinite(i.before)?unit:""}</span><svg viewBox="0 0 100 42" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><line x1="12" y1={a} x2="88" y2={b} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/><circle cx="12" cy={a} r="3" fill="var(--md-surface,#f8f6f0)" stroke="currentColor" vectorEffect="non-scaling-stroke"/><circle cx="88" cy={b} r="3.5" fill="currentColor"/></svg><span className="sl-new">{fmt(i.after)}{Number.isFinite(i.after)?unit:""}</span></div>}):<p>No measurements</p>}</div>
}
