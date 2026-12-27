import {useId,type CSSProperties} from "react"
import "./sill-light.css"

export type SillLightPalette="plaster"|"honey"|"blue-hour"
export interface SillLightProps {
  /** Horizontal travel, 0–100. */
  offset?:number
  /** Orientation of the projected window in degrees, -32–32. */
  angle?:number
  /** Penumbra in SVG design units, 0–10. */
  softness?:number
  palette?:SillLightPalette
  className?:string
  style?:CSSProperties
}

const clamp=(value:unknown,min:number,max:number,fallback:number)=>
  typeof value==="number"&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback

/* The aperture comprises four genuine panes; the gap belongs to the frame,
   rather than arbitrary stripes superimposed on the final artwork. */
const panes="M -144 -29 A 144 144 0 0 1 -7 -173 L -7 -29 Z M 7 -173 A 144 144 0 0 1 144 -29 L 7 -29 Z M -144 -16 H -7 V 146 H -144 Z M 7 -16 H 144 V 146 H 7 Z"
const aperture="M -144 146 V -29 A 144 144 0 0 1 144 -29 V 146 Z"

export function SillLight({offset=66,angle=-18,softness=3,palette="plaster",className="",style}:SillLightProps){
 const paint=useId().replace(/[^\w-]/g,""),texture=paint+"-grain"
 const o=clamp(offset,0,100,66),a=clamp(angle,-32,32,-18),s=clamp(softness,0,10,3)
 const tone=palette==="honey"||palette==="blue-hour"?palette:"plaster"
 const x=232+2.96*o
 const transform=`translate(${x}px,254px) rotate(${a}deg) skewX(${-15+a*.28}deg)`
 return <div className={`sl-root ${className}`} data-palette={tone} data-offset={o} data-angle={a} data-softness={s} style={style} aria-hidden="true">
  <svg viewBox="0 0 760 480" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" focusable="false" className="sl-illumination">
   <defs>
    <linearGradient id={paint} x1="0%" y1="4%" x2="85%" y2="100%">
     <stop offset="0" stopColor="var(--sl-sun-top,var(--sl-top-default))"/>
     <stop offset="1" stopColor="var(--sl-sun-bottom,var(--sl-bottom-default))"/>
    </linearGradient>
    <filter id={texture} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
     <feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/>
     <feColorMatrix type="saturate" values="0"/>
    </filter>
   </defs>
   <g className="sl-window" style={{transform}}>
    {/* Ambient scatter is dim and broad; the clear panes provide the projected light. */}
    <path d={aperture} className="sl-ambient"/>
    <path d={panes} className="sl-bounce" transform="translate(6 9)" />
    <path d={panes} className="sl-panes" fill={`url(#${paint})`} style={{filter:`blur(${s}px)`}}/>
   </g>
   <rect width="760" height="480" className="sl-grain" filter={`url(#${texture})`}/>
  </svg>
 </div>
}
