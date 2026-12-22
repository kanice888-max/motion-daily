import {TapButton} from "../shared"
import {useId,useState} from "react"
import {clamp,keyMove,usePlane} from "../shared"
import "../base.css"
import "./proof.css"
function Art({warm=false}:{warm?:boolean}){
 const id=useId().replace(/:/g,""),c=warm?["#b69b86","#f6d6ac","#725348","#bb7858","#d2b38d","#624538"]:["#709da0","#dbe4c8","#344e59","#8da7a0","#b1c3b6","#355862"]
 return <><defs><linearGradient id={id+"wall"} x1="0" x2="1" y1="0" y2="1"><stop stopColor={c[0]}/><stop offset="1" stopColor={c[2]}/></linearGradient><linearGradient id={id+"vase"}><stop stopColor={c[2]}/><stop offset=".29" stopColor={c[4]}/><stop offset=".72" stopColor={c[1]}/><stop offset="1" stopColor={c[3]}/></linearGradient><radialGradient id={id+"light"}><stop stopColor={c[1]} stopOpacity=".55"/><stop offset="1" stopColor={c[1]} stopOpacity="0"/></radialGradient></defs>
 <rect width="400" height="250" fill={`url(#${id}wall)`}/><path d="M0 0H145L400 181V250H276Z" fill={c[1]} opacity=".21"/><rect y="190" width="400" height="60" fill={c[3]}/><path d="M0 250L139 190H400V250Z" fill={c[2]} opacity=".23"/>
 <path d="M42 192V87a53 53 0 0 1 106 0v105z" fill={c[2]} opacity=".85"/><path d="M55 192V89a40 40 0 0 1 80 0v103z" fill={c[0]}/><path d="M68 192V96a27 27 0 0 1 54 0v96z" fill={c[4]}/><path d="M81 192V104a14 14 0 0 1 28 0v88z" fill={c[2]} opacity=".75"/>
 <circle cx="290" cy="69" r="43" fill={c[1]} opacity=".88"/><circle cx="290" cy="69" r="88" fill={`url(#${id}light)`}/>
 <ellipse cx="276" cy="220" rx="83" ry="10" fill={c[5]} opacity=".35"/><path d="M234 112h36v24c0 8 7 18 18 25 17 11 22 39 10 57q-11 11-46 11t-47-11c-12-18-7-46 10-57 11-7 18-17 19-25z" fill={`url(#${id}vase)`}/><ellipse cx="252" cy="112" rx="18" ry="5" fill={c[2]}/><ellipse cx="252" cy="112" rx="11" ry="2.5" fill={c[5]}/>
 <path d="M252 111q2-34 32-57M251 110Q226 83 222 64M252 106q4-29 9-40" fill="none" stroke={c[2]} strokeWidth="1.6"/><path d="M272 75q13-4 18-16-12-1-18 16M236 87q-14-1-20-13 12 1 20 13M257 80q-6-12 5-17 4 9-5 17" fill={c[2]}/>
 <path d="M314 212l45-30 41 2v32l-55 18z" fill={c[4]}/><path d="M314 212l31 22 55-18v-21l-55 19z" fill={c[5]} opacity=".53"/><path d="M332 198l28-12 32 3-28 12z" fill={c[1]} opacity=".5"/>
 </>
}
export function ProofLens(){
 const id=useId().replace(/:/g,""),[p,setP]=useState({x:.64,y:.46}),[large,setLarge]=useState(false),r=large?77:50
 const drag=usePlane((x,y)=>setP({x,y}))
 return <section className="ten proof" data-testid="proof" data-x={Math.round(p.x*100)} data-size={large?"large":"small"}>
 <header className="ten-head"><span className="ten-code">COLOUR PROOF</span><span className="ten-code">A / B · LOCAL</span></header>
 <div className="proof-stage ten-gesture" role="group" tabIndex={0} aria-label="Move comparison lens with arrow keys" {...drag} onKeyDown={e=>keyMove(e,(dx,dy)=>setP(v=>({x:clamp(v.x+dx*.04),y:clamp(v.y+dy*.04)})))}>
 <svg viewBox="0 0 400 250" role="img" aria-label="Architectural still life showing cool grade and warmer original inside a lens"><defs><clipPath id={id}><circle cx={p.x*400} cy={p.y*250} r={r}/></clipPath></defs><Art/><g clipPath={`url(#${id})`}><Art warm/></g><circle cx={p.x*400} cy={p.y*250} r={r} fill="none" stroke="#fff" strokeWidth="2"/><circle cx={p.x*400} cy={p.y*250} r="3" fill="#fff"/><path d={`M${p.x*400+r} ${p.y*250}h18`} stroke="#fff" strokeWidth="1.5"/></svg>
 <span className="proof-label">GRADE 02</span>
 </div><div className="proof-bar"><span><i/> Graded</span><span><i/> Original in lens</span></div>
 <footer className="ten-footer"><p className="ten-help">Move the lens over a detail.</p><TapButton className="ten-quiet" onActivate={()=>setLarge(v=>!v)}>{large?"Small lens":"Large lens"}</TapButton></footer>
 </section>
}
