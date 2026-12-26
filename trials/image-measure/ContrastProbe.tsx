import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as PE,type KeyboardEvent as KE} from "react"
import {useValue} from "../../components/shared/reuse"
import "./contrast-probe.css"
export type ProbePoint={x:number;y:number}
export interface ContrastProbeProps{src:string;alt?:string;text?:string;value?:ProbePoint;defaultValue?:ProbePoint;ink?:"light"|"dark";defaultInk?:"light"|"dark";size?:number;disabled?:boolean;className?:string;style?:CSSProperties;onChange?:(point:ProbePoint)=>void;onInkChange?:(ink:"light"|"dark")=>void}
type ImageDataState={src:string;w:number;h:number;data:Uint8ClampedArray|null;status:"loading"|"ready"|"failed"|"restricted"}
const clamp=(n:number|undefined,f:number,min=0,max=1)=>typeof n==="number"&&Number.isFinite(n)?Math.max(min,Math.min(max,n)):f
const linear=(n:number)=>{const x=n/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}
const lum=(r:number,g:number,b:number)=>.2126*linear(r)+.7152*linear(g)+.0722*linear(b)
export function ContrastProbe({src,alt="",text="Aa",value,defaultValue={x:.5,y:.5},ink,defaultInk="light",size=28,disabled=false,className,style,onChange,onInkChange}:ContrastProbeProps){
 const half=clamp(size,28,18,42)/200
 const point=(q:ProbePoint|undefined)=>({x:clamp(q?.x,.5,half,1-half),y:clamp(q?.y,.5,half,1-half)})
 const [raw,set]=useValue(value,point(defaultValue),onChange),p=point(raw),[tone,setTone]=useValue(ink,defaultInk,onInkChange)
 const [photo,setPhoto]=useState<ImageDataState>({src,w:0,h:0,data:null,status:"loading"})
 if(photo.src!==src)setPhoto({src,w:0,h:0,data:null,status:"loading"})
 const current=photo.src===src&&photo.status==="ready"&&!!photo.data,stage=useRef<HTMLDivElement>(null),latest=useRef(p);latest.current=p
 const selectedInk=useRef(tone);selectedInk.current=tone
 function choose(v:"light"|"dark"){if(disabled||!current||selectedInk.current===v)return;selectedInk.current=v;setTone(v)}
 function touchInk(e:PE<HTMLButtonElement>,v:"light"|"dark"){if(e.pointerType!=="touch")return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)choose(v)}
 const drag=useRef<{id:number;el:HTMLButtonElement;dx:number;dy:number}|null>(null)
 function end(){const g=drag.current;drag.current=null;if(g?.el.hasPointerCapture(g.id))try{g.el.releasePointerCapture(g.id)}catch{}}
 useEffect(()=>{if(disabled||!current)end();return end},[disabled,current,src])
 function load(img:HTMLImageElement){
  const w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)return
  try {
   // Sample a bounded, proportionally scaled image, preserving luminance distribution at preview resolution.
   const scale=Math.min(1,768/Math.max(w,h)),canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale))
   const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error("canvas")
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
   setPhoto({src,w:canvas.width,h:canvas.height,data:ctx.getImageData(0,0,canvas.width,canvas.height).data,status:"ready"})
  }catch{setPhoto({src,w,h,data:null,status:"restricted"})}
 }
 function update(x:number,y:number){if(disabled||!current)return;const q=point({x,y});if(Math.abs(q.x-latest.current.x)<.0001&&Math.abs(q.y-latest.current.y)<.0001)return;latest.current=q;set(q)}
 function locate(x:number,y:number,dx=0,dy=0){const r=stage.current?.getBoundingClientRect();if(r?.width&&r.height)update((x-r.left-dx)/r.width,(y-r.top-dy)/r.height)}
 function down(e:PE<HTMLButtonElement>){if(disabled||!current||drag.current||e.button!==0)return;const r=stage.current!.getBoundingClientRect();e.currentTarget.focus({preventScroll:true});drag.current={id:e.pointerId,el:e.currentTarget,dx:e.clientX-r.left-p.x*r.width,dy:e.clientY-r.top-p.y*r.height};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}}
 function move(e:PE<HTMLButtonElement>){const g=drag.current;if(g?.id===e.pointerId)locate(e.clientX,e.clientY,g.dx,g.dy)}
 function keys(e:KE<HTMLButtonElement>){const a=e.shiftKey?.05:.01,b:Record<string,[number,number]>={ArrowLeft:[-a,0],ArrowRight:[a,0],ArrowUp:[0,-a],ArrowDown:[0,a]};if(e.key==="Escape")end();if(b[e.key]){e.preventDefault();update(p.x+b[e.key][0],p.y+b[e.key][1])}}
 let ratio=0,min=1,max=0
 if(current&&photo.data){const d=photo.data;for(let y=0;y<13;y++)for(let x=0;x<13;x++){const sx=Math.min(photo.w-1,Math.round((p.x-half+2*half*x/12)*(photo.w-1))),sy=Math.min(photo.h-1,Math.round((p.y-half+2*half*y/12)*(photo.h-1))),k=(sy*photo.w+sx)*4,l=lum(d[k],d[k+1],d[k+2]);min=Math.min(min,l);max=Math.max(max,l)}ratio=tone==="light"?1.05/(max+.05):(min+.05)/.05}
 const pass=ratio>=4.5
 return <div className={["md-contrast-probe",className].filter(Boolean).join(" ")} style={style} data-ratio={ratio.toFixed(3)} data-ready={current?"true":"false"}>
 <div className="md-cp-stage" ref={stage} style={{aspectRatio:photo.w&&photo.h?`${photo.w}/${photo.h}`:"3/2"}} onClick={e=>{if(!drag.current)locate(e.clientX,e.clientY)}}>
 {src&&photo.status!=="failed"&&<img key={src} src={src} alt={alt} crossOrigin="anonymous" draggable={false} onLoad={e=>load(e.currentTarget)} onError={()=>setPhoto({src,w:0,h:0,data:null,status:"failed"})}/>}
 {!current&&<div className="md-cp-message" role="status">{!src?"暂无图像":photo.status==="restricted"?"该图片无法读取像素":photo.status==="failed"?"图片无法加载或不允许跨域":"加载图片"}</div>}
 {current&&<button type="button" className="md-cp-window" disabled={disabled} style={{left:p.x*100+"%",top:p.y*100+"%",width:half*200+"%",height:half*200+"%",color:tone==="light"?"#fff":"#000"}} aria-label={`对比探针，横向${Math.round(p.x*100)}%，纵向${Math.round(p.y*100)}%`} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onBlur={end} onKeyDown={keys} onClick={e=>e.stopPropagation()}><span>{text}</span></button>}
 </div><div className="md-cp-status"><div aria-live="polite" role="status" aria-label="区域采样最低对比度，仅供参考"><span className="md-cp-caption">区域最低采样</span><strong>{current?ratio.toFixed(2):"—"}</strong><small> : 1</small><span className="md-cp-badge" data-pass={pass}>{current?(pass?"≥ 4.5":"< 4.5"):"待检测"}</span></div><div role="group" aria-label="文字颜色" className="md-cp-swatches"><button type="button" disabled={disabled||!current} aria-label="白色文字" aria-pressed={tone==="light"} onPointerUp={e=>touchInk(e,"light")} onClick={()=>choose("light")}><i style={{background:"#fff"}}/></button><button type="button" disabled={disabled||!current} aria-label="黑色文字" aria-pressed={tone==="dark"} onPointerUp={e=>touchInk(e,"dark")} onClick={()=>choose("dark")}><i style={{background:"#000"}}/></button></div></div>
 </div>
}
