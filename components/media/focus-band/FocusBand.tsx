import {useId,useState,type CSSProperties} from "react"
import {useValue} from "../../shared/reuse"
import "./focus-band.css"
export interface FocusBandProps {
 src:string; alt?:string; label?:string; value?:number; defaultValue?:number;
 band?:number; blur?:number; disabled?:boolean; className?:string; style?:CSSProperties;
 onChange?:(position:number)=>void
}
const number=(n:number|undefined,fallback:number,min=0,max=100)=>typeof n==="number"&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback
export function FocusBand({src,alt="",label="焦域位置",value,defaultValue=50,band=24,blur=8,disabled=false,className,style,onChange}:FocusBandProps){
 const filterId="md-fb-"+useId().replace(/[^a-zA-Z0-9_-]/g,"")
 const [raw,set]=useValue(value,number(defaultValue,50),onChange)
 const pos=Math.round(number(raw,50)),width=number(band,24,8,90),strength=number(blur,8,0,30)
 const [image,setImage]=useState<{src:string,status:"loading"|"ready"|"failed"}>({src,status:"loading"})
 if(image.src!==src)setImage({src,status:"loading"})
 const ready=!!src&&image.src===src&&image.status==="ready",failed=image.src===src&&image.status==="failed"
 const stops=[pos-width/2-18,pos-width/2,pos+width/2,pos+width/2+18].map(x=>number(x,0)+"%")
 const vars={"--md-fb-a":stops[0],"--md-fb-b":stops[1],"--md-fb-c":stops[2],"--md-fb-d":stops[3],...style} as CSSProperties
 return <div className={["md-focus-band",className].filter(Boolean).join(" ")} style={vars} data-ready={ready?"true":"false"}>
   {src&&!failed?<><img key={src} className="md-fb-image" src={src} alt={alt} draggable={false} onLoad={()=>setImage({src,status:"ready"})} onError={()=>setImage({src,status:"failed"})}/>{ready&&<><svg width="0" height="0" style={{position:"absolute"}} aria-hidden="true" focusable="false"><defs><filter id={filterId} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={strength} edgeMode="duplicate" result="soft"/><feComponentTransfer in="soft" result="edgeFilled"><feFuncA type="linear" slope="8"/></feComponentTransfer><feComposite in="edgeFilled" in2="SourceAlpha" operator="in"/></filter></defs></svg><img className="md-fb-image md-fb-blur" style={{filter:"url(#"+filterId+")"}} src={src} alt="" aria-hidden="true" draggable={false}/></>}</>:null}
   {!ready&&<div className="md-fb-placeholder" role="status">{src&&!failed?"正在加载图片":src?"图片无法加载":"暂无图片"}</div>}
   {ready&&<div className="md-fb-ruler">
    <span aria-hidden="true" className="md-fb-word">FOCUS</span>
    <div className="md-fb-track"><span className="md-fb-ticks" aria-hidden="true"/><span className="md-fb-window" aria-hidden="true"/><input className="md-fb-input" type="range" min="0" max="100" step="1" value={Math.round(pos)} aria-label={label} aria-orientation="vertical" aria-valuetext={Math.round(pos)+"%"} disabled={disabled} onChange={e=>set(+e.currentTarget.value)}/></div>
   </div>}
 </div>
}
