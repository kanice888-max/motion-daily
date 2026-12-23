import {useState,type CSSProperties} from "react"
import "./crop-gate.css"
export type CropRatio={id:string;label:string;ratio:number}
export type CropGateProps={src?:string;alt?:string;ratios?:CropRatio[];value?:string;defaultValue?:string;disabled?:boolean;onChange?:(id:string)=>void;className?:string;style?:CSSProperties}
export function CropGate({src="",alt="Image crop",ratios=[],value,defaultValue,disabled,onChange,className="",style}:CropGateProps){
 const valid=ratios.filter(r=>Number.isFinite(r.ratio)&&r.ratio>=.25&&r.ratio<=4)
 const [local,set]=useState(defaultValue??valid[0]?.id),selected=value??local,option=valid.find(r=>r.id===selected)??valid[0],r=option?.ratio??1
 // The source itself is displayed with a fixed 4:3 framing viewport. The gate previews a center crop of that view, not a destructive image export.
 const w=Math.min(100,r/(4/3)*100),h=Math.min(100,(4/3)/r*100)
 return <section className={"md-crop-gate "+className} style={style} aria-label={alt}><div className="cg-photo">{src?<img src={src} alt={alt} draggable={false}/>:<span>No image</span>}{src&&option&&<div className="cg-window" aria-hidden="true" style={{width:w+"%",height:h+"%"}}><i/><i/><i/><i/></div>}</div><div className="cg-choices" role="group" aria-label="Crop aspect ratio">{valid.length?valid.map(x=><button type="button" key={x.id} aria-pressed={option?.id===x.id} disabled={disabled||!src} onClick={()=>{if(value===undefined)set(x.id);if(option?.id!==x.id)onChange?.(x.id)}}><i aria-hidden="true" style={{width:Math.min(20,20*x.ratio)+"px",height:Math.min(20,20/x.ratio)+"px"}}/>{x.label}</button>):<span>No ratios</span>}</div></section>
}
