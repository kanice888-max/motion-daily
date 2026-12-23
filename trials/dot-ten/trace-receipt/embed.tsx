import {TraceReceipt,type TraceReceiptProps} from "./TraceReceipt"
import {defineWidget} from "../../../components/shared/reuse"
import {acceptTraceRequest} from "./preview-host"
import "./showcase.css"
defineWidget("md-dot-trace-receipt",TraceReceipt,{onSelect:"trace-select",onRetry:"trace-retry",onPause:"trace-pause",onResume:"trace-resume"})
// Only explicitly marked example hosts accept the demonstration callbacks.
// Ordinary copied embeds dispatch events and wait for their own business data.
type Widget=HTMLElement&{props:TraceReceiptProps;setProps:(props:TraceReceiptProps,reset?:boolean)=>void}
for(const host of document.querySelectorAll("[data-trace-preview]")){
 const widget=host.querySelector<Widget>("md-dot-trace-receipt")
 if(!widget)continue
 for(const action of ["retry","pause","resume"] as const)host.addEventListener("trace-"+action,e=>{
  if(e.target!==widget)return
  const id=(e as CustomEvent).detail.value,p=widget.props
  widget.setProps({...p,steps:acceptTraceRequest(p.steps??[],id,action)},false)
 })
}
