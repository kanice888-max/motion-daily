import {useEffect,useLayoutEffect,useMemo,useRef,type CSSProperties} from "react"
import "./countercut.css"
export type CountercutProps={value:number;precision?:number;locale?:string;duration?:number;className?:string;style?:CSSProperties}
const mods=(n:number)=>((n%10)+10)%10
const ease=(t:number)=>1-(1-t)**3
const durations=(n:number)=>Number.isFinite(n)?Math.max(140,Math.min(1200,n)):420
const numbers=Array.from({length:30},(_,i)=>String(i%10))
const clips=["upper","middle","lower"]
function Digit({digit,deltaSign,duration,locale}:{digit:number;deltaSign:number;duration:number;locale:string}){
 const cell=useRef<HTMLSpanElement>(null),tracks=useRef<(HTMLSpanElement|null)[]>([])
 const pos=useRef([digit,digit,digit]),target=useRef(digit),raf=useRef(0),oldDigit=useRef(digit),reduced=useRef(false)
 const labels=useMemo(()=>{const f=new Intl.NumberFormat(locale,{useGrouping:false,maximumFractionDigits:0});return numbers.map(n=>f.format(Number(n)))},[locale])
 function paint(){for(let i=0;i<3;i++){const e=tracks.current[i];if(e)e.style.transform="translateY("+(-(mods(pos.current[i])+10)*100/30)+"%)"}}
 function snap(){cancelAnimationFrame(raf.current);pos.current=[target.current,target.current,target.current];paint();if(cell.current)cell.current.dataset.moving="false"}
 function animate(sign:number,ms:number){
  cancelAnimationFrame(raf.current)
  if(reduced.current){snap();return}
  const shift=10*Math.floor(target.current/10)
  target.current-=shift;pos.current=pos.current.map(v=>v-shift)
  const from=[...pos.current],to=target.current,t0=performance.now()
  if(cell.current)cell.current.dataset.moving="true"
  const tick=(now:number)=>{
   const elapsed=now-t0
   for(let i=0;i<3;i++){
    const offset=(sign<0?2-i:i)*ms*.07
    const f=Math.max(0,Math.min(1,(elapsed-offset)/(ms*.86)))
    pos.current[i]=from[i]+(to-from[i])*ease(f)
   }
   paint()
   if(elapsed<ms)raf.current=requestAnimationFrame(tick);else snap()
  }
  raf.current=requestAnimationFrame(tick)
 }
 useLayoutEffect(()=>{
  const m=window.matchMedia("(prefers-reduced-motion: reduce)");reduced.current=m.matches
  if(!m.matches){pos.current=[digit-.58,digit-.38,digit-.18];paint();animate(1,Math.min(360,durations(duration)))}else snap()
  const sync=()=>{reduced.current=m.matches;if(m.matches)snap()}
  m.addEventListener("change",sync);return()=>{m.removeEventListener("change",sync);cancelAnimationFrame(raf.current)}
 },[])
 useLayoutEffect(()=>{
  if(digit===oldDigit.current)return
  const before=oldDigit.current;oldDigit.current=digit
  const forward=mods(digit-before),backward=forward-10
  const step=deltaSign>0?forward:deltaSign<0?backward:(forward<=5?forward:backward)
  target.current+=step
  // Retarget from actual visible positions, including mid-animation updates.
  animate(deltaSign,durations(duration))
  return()=>cancelAnimationFrame(raf.current)
 },[digit])
 return <span className="cc-digit" ref={cell} data-moving="false" aria-hidden="true">
  {clips.map((clip,i)=><span key={clip} className={"cc-facet cc-"+clip}><span className="cc-track" ref={e=>{tracks.current[i]=e}}>{labels.map((n,j)=><span className="cc-glyph" key={j}>{n}</span>)}</span></span>)}
 </span>
}
export function Countercut({value,precision=0,locale="en-US",duration=420,className="",style}:CountercutProps){
 const prev=useRef(value),direction=Number.isFinite(value)&&Number.isFinite(prev.current)?Math.sign(value-prev.current):0
 useEffect(()=>{prev.current=value},[value])
 const settings=useMemo(()=>{const places=Number.isFinite(precision)?Math.max(0,Math.min(4,Math.round(precision))):0;try{return new Intl.NumberFormat(locale,{minimumFractionDigits:places,maximumFractionDigits:places})}catch{return new Intl.NumberFormat("en-US",{minimumFractionDigits:places,maximumFractionDigits:places})}},[locale,precision])
 const safeLocale=settings.resolvedOptions().locale
 const glyphMap=useMemo(()=>{const f=new Intl.NumberFormat(safeLocale,{useGrouping:false,maximumFractionDigits:0});return new Map(Array.from({length:10},(_,i)=>[f.format(i),i]))},[safeLocale])
 const formatted=Number.isFinite(value)?settings.format(value):"—"
 const glyphs=Array.from(formatted)
 let right=0
 const nodes=glyphs.slice().reverse().map((g,i)=>glyphMap.has(g)?<Digit key={"digit"+right++} digit={glyphMap.get(g)!} deltaSign={direction} duration={duration} locale={safeLocale}/>:<span key={"literal"+i+g} className="cc-literal" aria-hidden="true">{g}</span>).reverse()
 return <span className={"md-countercut "+className} style={style}><span className="cc-sr">{formatted}</span><span className="cc-display" aria-hidden="true">{nodes}</span></span>
}
