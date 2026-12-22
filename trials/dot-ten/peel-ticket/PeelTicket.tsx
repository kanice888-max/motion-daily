import {TapButton} from "../shared"
import {useState} from "react"
import {clamp,keyMove,usePlane} from "../shared"
import "../base.css"
import "./peel.css"
import {useValue} from "../../../components/shared/reuse"
export type ReceiptLine={label:string;amount:string}
export type PeelTicketProps={title:string;amount:string;unit?:string;description?:string;items:readonly ReceiptLine[];value?:number;defaultValue?:number;disabled?:boolean;onChange?:(open:number)=>void}
export function PeelTicket({title="Receipt",amount="—",unit="",description,items=[],value,defaultValue=0,disabled=false,onChange}:PeelTicketProps){
 const [open,setOpen]=useValue(value,defaultValue,onChange),exposed=Math.round(open*100)
 const drag=usePlane((_,y)=>{if(!disabled)setOpen(clamp(1-y))})
 return <section className="ten peel" data-testid="peel" data-open={exposed}>
 <div className="peel-ticket"><div className="peel-top"><span>{title}</span><div>{unit}<b>{amount}</b></div>{description&&<small>{description}</small>}</div>
 <div className="peel-sheet ten-gesture" {...drag} style={{height:Math.max(146,items.length*32+28)}} tabIndex={disabled?-1:0} aria-disabled={disabled} role="slider" aria-label="Reveal receipt details" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={exposed} onKeyDown={e=>{if(disabled)return;if(e.key==="End"||e.key==="Home"){e.preventDefault();setOpen(e.key==="End"?1:0)}else keyMove(e,(_,dy)=>setOpen(v=>clamp(v-dy*.12)))}}>
 <dl className="peel-breakdown">{items.map((item,i)=><div key={i}><dt>{item.label}</dt><dd>{item.amount}</dd></div>)}{!items.length&&<div>No details</div>}</dl>
 <div className="peel-cover" style={{clipPath:`polygon(0 0,100% 0,100% ${100-exposed}%,40% ${Math.max(0,100-exposed-13)}%,0 ${100-exposed}%)`}}><span>Itemised receipt</span></div>
 <div className="peel-lip" style={{top:(100-exposed)+"%"}}><span>⌃</span></div>
 </div></div><footer className="ten-footer"><TapButton disabled={disabled} className="ten-quiet" onActivate={()=>setOpen(open>.5?0:1)}>{open>.5?"Fold":"Unfold"}</TapButton></footer>
 </section>
}
