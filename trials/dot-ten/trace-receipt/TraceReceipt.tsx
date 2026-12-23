import {Check,Pause,AlertCircle,ChevronDown,RotateCcw,Play} from "lucide-react"
import {useEffect,useId,useRef,useState,type CSSProperties} from "react"
import "./trace.css"
export type TraceState="waiting"|"running"|"paused"|"error"|"done"
export type TraceStep={id:string;title:string;detail?:string;state:TraceState;progress?:number;message?:string}
export type TraceReceiptProps={title:string;steps:readonly TraceStep[];disabled?:boolean;onSelect?:(id:string)=>void;onRetry?:(id:string)=>void;onPause?:(id:string)=>void;onResume?:(id:string)=>void;className?:string;style?:CSSProperties}
const emptySteps:readonly TraceStep[]=[]
const labels:Record<TraceState,string>={waiting:"Waiting",running:"In progress",paused:"Paused",error:"Interrupted",done:"Complete"}
const active=(s:TraceState)=>s==="running"||s==="paused"||s==="error"
const value=(s:TraceStep)=>typeof s.progress==="number"&&Number.isFinite(s.progress)?Math.round(Math.max(0,Math.min(100,s.progress))):undefined
export function TraceReceipt({title="Task progress",steps=emptySteps,disabled=false,onSelect,onRetry,onPause,onResume,className="",style}:TraceReceiptProps){
 const uid=useId(),[expanded,setExpanded]=useState<Record<string,boolean>>({}),[requested,setRequested]=useState<{id:string;action:string}|null>(null)
 const pending=useRef(false)
 // The host acknowledges requests by replacing its step data; no invented progress.
 useEffect(()=>{pending.current=false;setRequested(null);setExpanded(old=>Object.fromEntries(Object.entries(old).filter(([id])=>steps.some(s=>s.id===id))))},[steps])
 const rows=steps.filter((s,i)=>steps.findIndex(x=>x.id===s.id)===i)
 const current=rows.find(s=>active(s.state))
 const phase=current?.state??(rows.length&&rows.every(s=>s.state==="done")?"done":"idle")
 const count=rows.filter(s=>s.state==="done").length
 return <section className={("trace "+className).trim()} style={style} data-testid="trace" data-phase={phase} data-step={current?rows.indexOf(current):0} aria-label={title}>
  <header className="trace-title"><h3>{title}</h3><span aria-label={count+" of "+rows.length+" complete"}><strong>{String(count).padStart(2,"0")}</strong><span aria-hidden="true"> / </span>{String(rows.length).padStart(2,"0")}</span></header>
  <ol className="trace-line">
   {rows.map((step,i)=>{
    const state=Object.hasOwn(labels,step.state)?step.state:"waiting",isActive=active(state),amount=value(step)
    const message=step.message?.trim(),detail=step.detail?.trim()
    const expandable=!!(message||(!isActive&&detail))
    const open=expandable&&(expanded[step.id]??(isActive&&!!message))
    const action=state==="error"?{label:"Retry",request:onRetry,Icon:RotateCcw}:state==="running"?{label:"Pause",request:onPause,Icon:Pause}:state==="paused"?{label:"Resume",request:onResume,Icon:Play}:null
    const busy=requested?.id===step.id
    return <li className="trace-row" data-state={state} key={step.id}>
     <span className="trace-node" aria-hidden="true">{state==="done"?<Check size={15}/>:state==="error"?<AlertCircle size={17}/>:state==="paused"?<Pause size={13} fill="currentColor"/>:state==="running"?<span className="trace-running-dot"/>:String(i+1).padStart(2,"0")}</span>
     <div className="trace-content">
      <div className="trace-heading">
       {expandable||onSelect?<button type="button" className="trace-name" disabled={disabled} aria-expanded={expandable?open:undefined} aria-controls={expandable?uid+"-"+i:undefined} onClick={()=>{if(expandable)setExpanded(v=>({...v,[step.id]:!open}));onSelect?.(step.id)}}><span>{step.title}</span>{expandable&&<ChevronDown size={14} aria-hidden="true"/>}</button>:<span className="trace-name">{step.title}</span>}
       <span className="trace-state">{labels[state]}</span>
      </div>
      {isActive&&detail&&<div className="trace-meta">{detail}</div>}
      {isActive&&amount!==undefined&&<div className="trace-measure"><div className="trace-progress" role="progressbar" aria-label={step.title} aria-valuenow={amount} aria-valuemin={0} aria-valuemax={100}><i style={{width:amount+"%"}}/></div><span>{amount}%</span></div>}
      {expandable&&<div id={uid+"-"+i} className="trace-disclosure" data-open={open} aria-hidden={!open} inert={!open}>
       <div className="trace-disclosure-inner">{(!isActive&&detail)&&<p className="trace-detail">{detail}</p>}{message&&<p className="trace-detail">{message}</p>}</div>
      </div>}
      {isActive&&action?.request&&<div className="trace-command">
       <button type="button" className="trace-action" aria-label={action.label+" "+step.title+(busy?" requested":"")} disabled={disabled} aria-disabled={disabled||!!requested} onClick={()=>{
        if(disabled||pending.current||requested)return
        pending.current=true;setRequested({id:step.id,action:action.label});action.request?.(step.id)
       }}><action.Icon size={15} aria-hidden="true"/>{busy?"Requested":action.label}</button>
       {busy&&<span role="status" className="trace-request">Awaiting update</span>}
      </div>}
     </div>
    </li>
   })}
  </ol>
  {!rows.length&&<p className="trace-empty">No task steps</p>}
  <span className="trace-sr" role="status">{current?current.title+" · "+labels[current.state]:count+" of "+rows.length+" complete"}</span>
 </section>
}
