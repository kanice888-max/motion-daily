import {useEffect,useRef,useState,type CSSProperties} from "react"
import "./tap-tempo.css"
export interface TapTempoProps{
 label?:string;windowSize?:number;gap?:number;disabled?:boolean;resetKey?:string|number;className?:string;style?:CSSProperties;onTempo?:(bpm:number|null)=>void
}
export function TapTempo({label="TAP",windowSize=5,gap=2200,disabled=false,resetKey,className,style,onTempo}:TapTempoProps){
 const size=Math.max(2,Math.min(8,Math.round(Number.isFinite(windowSize)?windowSize:5)))
 const timeout=Math.max(800,Math.min(4000,Number.isFinite(gap)?gap:2200))
 const history=useRef<number[]>([]),last=useRef<number|null>(null)
 const [bpm,setBpm]=useState<number|null>(null),[count,setCount]=useState(0),[flash,setFlash]=useState(0)
 useEffect(()=>{history.current=[];last.current=null;setCount(0);setBpm(null)},[resetKey])
 function tap(){
   if(disabled)return
   const now=performance.now(),delta=last.current===null?null:now-last.current
   if(delta!==null&&delta<200)return
   last.current=now;setFlash(v=>v+1)
   if(delta===null||delta>timeout){
     history.current=[];setCount(0);setBpm(null);onTempo?.(null);return
   }
   history.current=[...history.current,delta].slice(-size)
   const sorted=[...history.current].sort((a,b)=>a-b),mid=Math.floor(sorted.length/2)
   const interval=sorted.length%2?sorted[mid]:(sorted[mid]+sorted[mid-1])/2
   const value=Math.round(60000/interval)
   setCount(history.current.length);setBpm(value);onTempo?.(value)
 }
 return <div className={["md-tap-tempo",className].filter(Boolean).join(" ")} style={style}>
  <button type="button" className="md-tt-button" disabled={disabled} aria-label={`节拍采样，${bpm===null?"点按开始":bpm+" BPM"}`} onClick={tap} onKeyDown={e=>{if(e.repeat&&(e.key==="Enter"||e.key===" "))e.preventDefault()}}>
   <span className="md-tt-readout"><span className="md-tt-unit">BPM</span><span className="md-tt-number" data-bpm={bpm??""}>{bpm??"—"}</span><span className="md-tt-samples" aria-hidden="true">{Array.from({length:size},(_,i)=><i key={i} data-filled={i<Math.min(count,size)}/>)}</span></span>
   <span className="md-tt-pad"><span key={flash} className={flash?"md-tt-flash is-hit":"md-tt-flash"} aria-hidden="true"/><span className="md-tt-label">{label}</span></span>
  </button><span className="md-tt-sr" role="status" aria-live="polite">{bpm===null?"等待连续点按":`${bpm} BPM，${Math.min(count,size)} 个有效间隔`}</span>
 </div>
}
