import type {TraceStep} from "./TraceReceipt"
// Sample host only. It accepts a user request, retains supplied progress and never
// initiates a network operation or pretends the task completed.
export function acceptTraceRequest(steps:readonly TraceStep[],id:string,action:"retry"|"pause"|"resume"){
 const expected={retry:"error",pause:"running",resume:"paused"}[action]
 return steps.map(s=>s.id===id&&s.state===expected?{...s,state:(action==="pause"?"paused":"running") as TraceStep["state"],message:undefined}:s)
}
