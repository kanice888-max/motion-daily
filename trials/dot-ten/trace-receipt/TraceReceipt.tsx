import {Check,CircleAlert} from "lucide-react"
import {useEffect,useState} from "react"
import "../base.css"
import "./trace.css"
export type TraceState="waiting"|"running"|"paused"|"error"|"done"
export type TraceStep={id:string;title:string;detail?:string;state:TraceState;progress?:number;message?:string}
export type TraceReceiptProps={title:string;steps:readonly TraceStep[];disabled?:boolean;onSelect?:(id:string)=>void;onRetry?:(id:string)=>void;onPause?:(id:string)=>void;onResume?:(id:string)=>void}
export function TraceReceipt({title="Task progress",steps=[],disabled=false,onSelect,onRetry,onPause,onResume}:TraceReceiptProps){
 const [expanded,setExpanded]=useState<string|null>(null),[requested,setRequested]=useState("")
 useEffect(()=>setRequested(""),[steps])
 const current=steps.find(s=>["error","paused","running"].includes(s.state))
 const phase=current?.state??(steps.length&&steps.every(s=>s.state==="done")?"done":"idle")
 const progress=(step:TraceStep)=>step.state==="done"?100:Math.max(0,Math.min(100,Number.isFinite(step.progress)?step.progress!:0))
 return <section className="ten trace" data-testid="trace" data-phase={phase} data-step={current?steps.indexOf(current):0}>
 <header className="trace-title"><b>{title}</b><span>{steps.filter(s=>s.state==="done").length}/{steps.length}</span></header>
 <div className="trace-line">{steps.map((step,i)=><div className="trace-row" data-state={step.state} key={step.id}>
 <span className="trace-node" aria-label={step.state}>{step.state==="done"?<Check size={17} aria-hidden="true"/>:step.state==="error"?<CircleAlert size={17} aria-hidden="true"/>:String(i+1).padStart(2,"0")}</span>
 <div><button type="button" className="trace-name" disabled={disabled} aria-expanded={expanded===step.id} onClick={()=>{setExpanded(v=>v===step.id?null:step.id);onSelect?.(step.id)}}>{step.title}</button><span>{step.detail}</span><div className="trace-progress" role="progressbar" aria-label={step.title} aria-valuenow={progress(step)} aria-valuemin={0} aria-valuemax={100}><i style={{width:progress(step)+"%"}}/></div>{expanded===step.id&&<p className="trace-detail">{step.message??step.state}</p>}</div>
 <small>{step.state==="waiting"?"":progress(step)+"%"}</small>
 </div>)}</div>
 {!steps.length&&<div className="trace-status">No task steps</div>}
 {current?.message&&<div className="trace-status" role="status">{current.message}</div>}
 {requested&&<div className="trace-status" role="status">{requested}</div>}
 {current&&<footer className="ten-footer">{current.state==="error"&&onRetry&&<button className="trace-action" disabled={disabled} onClick={()=>{setRequested("Retry requested · awaiting status update");onRetry(current.id)}}>Retry {current.title}</button>}{current.state==="running"&&onPause&&<button className="trace-action" disabled={disabled} onClick={()=>{setRequested("Pause requested · awaiting status update");onPause(current.id)}}>Pause</button>}{current.state==="paused"&&onResume&&<button className="trace-action" disabled={disabled} onClick={()=>{setRequested("Resume requested · awaiting status update");onResume(current.id)}}>Resume</button>}</footer>}
 </section>
}
