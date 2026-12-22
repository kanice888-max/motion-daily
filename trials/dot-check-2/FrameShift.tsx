import {useId,useState,type CSSProperties} from "react"
import "./frame.css"

const options = [
  {ratio:"16:9", label:"Wide", width:1920, height:1080, x:96, y:72},
  {ratio:"1:1", label:"Square", width:1080, height:1080, x:72, y:96},
  {ratio:"4:5", label:"Portrait", width:1080, height:1350, x:57.6, y:96},
] as const
export type FrameRatio = typeof options[number]["ratio"]
export function isFrameRatio(value: string | null): value is FrameRatio {
  return options.some(option=>option.ratio===value)
}
type FrameShiftProps = {initialRatio?:FrameRatio; onChange?:(ratio:FrameRatio)=>void}

function Landscape(){
  const uid=useId()
  return <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={uid+"sky"} x2="0" y2="1"><stop stopColor="#a0b8c9"/><stop offset=".72" stopColor="#e9bda1"/><stop offset="1" stopColor="#f3d8aa"/></linearGradient>
      <linearGradient id={uid+"water"} x2="0" y2="1"><stop stopColor="#557e81"/><stop offset="1" stopColor="#172e43"/></linearGradient>
      <pattern id={uid+"grain"} width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 1h.6M4 5h.5" stroke="#fff" opacity=".12" strokeWidth=".8"/></pattern>
    </defs>
    <path fill={`url(#${uid}sky)`} d="M0 0h400v300H0z"/>
    <circle cx="226" cy="105" r="35" fill="#f7dfad"/>
    <path fill="#a58d91" d="M0 161 67 105 111 126 164 77 240 155 297 116 400 169V300H0Z"/>
    <path fill="#f0c9b0" d="m164 77 30 31-12-3-16 10-13-12-18 2zM67 105l17 18-12-4-9 4-10-7z"/>
    <path fill="#566b79" d="M0 154 41 137 109 184 159 150 202 183 281 121 356 170 400 153V300H0Z"/>
    <path fill="#3e5b65" d="M0 199 75 170 125 205 192 164 242 203 327 163 400 191V300H0Z"/>
    <path fill={`url(#${uid}water)`} d="M0 208 Q90 202 200 210T400 207V300H0Z"/>
    <g stroke="#f4d7ad" strokeLinecap="round" opacity=".55"><path d="M193 219h66m-85 8h102m-77 9h45m-61 11h89m-73 14h47m-62 13h78"/><path d="M20 222h47m260 7h43m-350 26h76m224 20h49" opacity=".48"/></g>
    <path fill="#253743" d="M0 267 39 252 71 264 96 300H0ZM400 255 354 247 317 275 307 300H400Z"/>
    <path fill={`url(#${uid}grain)`} d="M0 0h400v300H0z"/>
  </svg>
}

export function FrameShift({initialRatio="16:9",onChange}:FrameShiftProps){
  const [ratio,setRatio]=useState<FrameRatio>(initialRatio)
  const group=useId()
  const index=options.findIndex(item=>item.ratio===ratio)
  const option=options[index]
  const style={"--frame-w":option.x+"%","--frame-h":option.y+"%","--frame-index":index} as CSSProperties
  return <section className="md-frame" data-ratio={ratio} style={style} aria-label="Frame Shift aspect ratio preview">
    <div className="md-frame-top"><span className="md-frame-marker"><i/> FORMAT</span><span>01 / FIELD NOTES</span></div>
    <div className="md-frame-art">
      <Landscape/>
      <div className="md-frame-crop" aria-hidden="true">
        <span className="md-frame-grid"/>
        {["tl","tr","bl","br"].map(corner=><i key={corner} className={"md-frame-corner "+corner}/>)}
      </div>
      <span className="md-frame-live" aria-hidden="true">PREVIEW</span>
    </div>
    <div className="md-frame-heading"><div><p>Composition</p><h2>Aspect ratio</h2></div><div className="md-frame-size" role="status" aria-live="polite"><strong>{option.width} × {option.height}</strong><span>{option.label} / pixels</span></div></div>
    <fieldset className="md-frame-options">
      <legend className="md-frame-sr">Choose aspect ratio</legend>
      <span className="md-frame-selected" aria-hidden="true"/>
      {options.map(({ratio:next,label})=><label key={next} className="md-frame-opt">
        <input type="radio" name={group} value={next} checked={ratio===next} onChange={()=>{setRatio(next);onChange?.(next)}}/>
        <span className="md-frame-icon" data-shape={label.toLowerCase()} aria-hidden="true"/>
        <span className="md-frame-label"><b>{next}</b><small>{label}</small></span>
      </label>)}
    </fieldset>
    <p className="md-frame-tip">The original stays intact. Only the frame moves.</p>
  </section>
}
