import {useEffect,useState} from "react"
import "../base.css"
import "./trace.css"
const stages=[["01","Prepare","12 assets"],["02","Transfer","64 MB"],["03","Verify","Checksum"],["04","Publish","Preview"]]
type Phase="idle"|"running"|"paused"|"error"|"done"
export function TraceReceipt(){
 const [phase,setPhase]=useState<Phase>("idle"),[step,setStep]=useState(0),[progress,setProgress]=useState(0),[retried,setRetried]=useState(false)
 useEffect(()=>{if(phase!=="running")return;const id=window.setInterval(()=>setProgress(p=>Math.min(step===1&&!retried?64:100,p+8)),85);return()=>clearInterval(id)},[phase,step,retried])
 useEffect(()=>{if(phase!=="running")return;if(step===1&&!retried&&progress>=64){setPhase("error");return}if(progress<100)return;if(step===3){setPhase("done");return}setStep(x=>x+1);setProgress(0)},[phase,progress,step,retried])
 const reset=()=>{setPhase("idle");setStep(0);setProgress(0);setRetried(false)}
 const act=()=>{if(phase==="error"){setRetried(true);setProgress(64);setPhase("running")}else if(phase==="idle"||phase==="paused"){setPhase("running")}else if(phase==="done"){reset();setPhase("running")}else setPhase("paused")}
 return <section className="ten trace" data-testid="trace" data-phase={phase} data-step={step}>
 <header className="trace-title"><b>Delivery</b><span>Simulation</span></header>
 <div className="trace-line">{stages.map(([num,name,detail],i)=>{const done=i<step||phase==="done",current=i===step&&!done;return <div className="trace-row" data-state={done?"done":current?phase:"waiting"} key={num}><span className="trace-node">{done?"✓":current&&phase==="error"?"!":num}</span><div><b>{name}</b><span>{detail}</span><div className="trace-progress"><i style={{width:(done?100:current?progress:0)+"%"}}/></div></div><small>{current&&phase==="error"?"64%":current&&(phase==="running"||phase==="paused")?progress+"%":""}</small></div>})}</div>
 <div className="trace-status" role="status">{phase==="error"?"Transfer interrupted · retry from 64%":phase==="done"?"All 4 stages complete.":phase==="paused"?"Paused":phase==="running"?"Running":"No files will be uploaded."}</div>
 <footer className="ten-footer"><button className="trace-action" onClick={act}>{phase==="error"?"↻ Retry transfer":phase==="done"?"Run again":phase==="running"?"Pause":phase==="paused"?"Resume":"Run"}</button><button className="ten-quiet" onClick={reset}>Reset</button></footer>
 </section>
}
