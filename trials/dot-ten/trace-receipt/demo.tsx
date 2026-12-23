import {useState} from "react"
import {createRoot} from "react-dom/client"
import {TraceReceipt,type TraceStep} from "./TraceReceipt"
import {acceptTraceRequest} from "./preview-host"
import "./showcase.css"
const examples=[{"title": "Delivery", "steps": [{"id": "prepare", "title": "Prepare", "detail": "12 assets", "state": "done"}, {"id": "transfer", "title": "Transfer", "detail": "64 MB", "state": "error", "progress": 64, "message": "Connection interrupted. Prepared assets retained."}, {"id": "verify", "title": "Verify", "detail": "Checksum", "state": "waiting"}, {"id": "publish", "title": "Publish", "detail": "Preview", "state": "waiting"}]}, {"title": "订单履约", "steps": [{"id": "paid", "title": "付款确认", "state": "done"}, {"id": "pack", "title": "拣货", "state": "running", "progress": 42, "detail": "3 of 7 items"}, {"id": "ship", "title": "发货", "state": "waiting"}]}] as Parameters<typeof TraceReceipt>[0][]
function Demo(){
 const [n,setN]=useState(0),[steps,setSteps]=useState<TraceStep[]>([...examples[0].steps])
 const change=(id:string,action:"retry"|"pause"|"resume")=>setSteps(v=>acceptTraceRequest(v,id,action))
 return <div style={{width:"100%",display:"grid",justifyItems:"center",gap:12}}><div className="trace-showcase"><TraceReceipt key={n} title={examples[n].title} steps={steps} onRetry={id=>change(id,"retry")} onResume={id=>change(id,"resume")} onPause={id=>change(id,"pause")}/></div><button data-example={n} aria-label="Switch example" style={{background:"transparent",color:"var(--site-ink,#25392d)",border:"1px solid var(--site-line,#999)",borderRadius:8,padding:8}} onClick={()=>{const next=1-n;setN(next);setSteps([...examples[next].steps])}}>切换示例</button></div>
}
createRoot(document.getElementById("demo")!).render(<Demo/>)
