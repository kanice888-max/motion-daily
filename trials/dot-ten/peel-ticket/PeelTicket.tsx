import {TapButton} from "../shared"
import {useState} from "react"
import {clamp,keyMove,usePlane} from "../shared"
import "../base.css"
import "./peel.css"
export function PeelTicket(){
 const [open,setOpen]=useState(0),exposed=Math.round(open*100)
 const drag=usePlane((_,y)=>setOpen(clamp(1-y)))
 return <section className="ten peel" data-testid="peel" data-open={exposed}>
 <header className="ten-head"><span className="ten-code">PAYMENT PROOF</span><span className="ten-code">NO. 0784</span></header>
 <div className="peel-ticket"><div className="peel-top"><span>RECEIPT / LONDON</span><div>£<b>84.00</b></div><small>Studio materials · Paid</small></div>
 <div className="peel-sheet ten-gesture" {...drag} tabIndex={0} role="slider" aria-label="Reveal receipt details" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={exposed} onKeyDown={e=>{if(e.key==="End"||e.key==="Home"){e.preventDefault();setOpen(e.key==="End"?1:0)}else keyMove(e,(_,dy)=>setOpen(v=>clamp(v-dy*.12)))}}>
 <dl className="peel-breakdown"><div><dt>Paper stock</dt><dd>£38.00</dd></div><div><dt>Ink & finishing</dt><dd>£32.00</dd></div><div><dt>Delivery</dt><dd>£14.00</dd></div></dl>
 <div className="peel-cover" style={{clipPath:`polygon(0 0,100% 0,100% ${100-exposed}%,40% ${Math.max(0,100-exposed-13)}%,0 ${100-exposed}%)`}}><span>ITEMISED RECEIPT</span><i>✢</i></div>
 <div className="peel-lip" style={{top:(100-exposed)+"%"}}><span>↕</span></div>
 </div></div><footer className="ten-footer"><span className="ten-code">{exposed}% REVEALED</span><TapButton className="ten-quiet" onActivate={()=>setOpen(open>.5?0:1)}>{open>.5?"Fold":"Unfold"}</TapButton></footer>
 </section>
}
