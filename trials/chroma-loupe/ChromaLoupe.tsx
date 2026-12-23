import {useCallback,useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent,type KeyboardEvent} from "react"
import "./chroma-loupe.css"

export type LoupePoint={x:number;y:number}
export type LoupeSample=LoupePoint & {hex:string;pixelX:number;pixelY:number}
export type ChromaLoupeProps={src?:string;alt?:string;value?:LoupePoint;defaultPoint?:LoupePoint;disabled?:boolean;onChange?:(sample:LoupeSample)=>void;className?:string;style?:CSSProperties}
type Sample={point:LoupeSample;cells:string[]}
const clamp=(n:number)=>Math.min(1,Math.max(0,Number.isFinite(n)?n:.5))
const normalized=(p:LoupePoint):LoupePoint=>({x:clamp(p.x),y:clamp(p.y)})
const initial={x:.55,y:.62}
const hex=(r:number,g:number,b:number)=>"#"+[r,g,b].map(n=>n.toString(16).padStart(2,"0")).join("").toUpperCase()
const SIDE=7
export function ChromaLoupe({src="",alt="Image color sampler",value,defaultPoint=initial,disabled=false,onChange,className="",style}:ChromaLoupeProps){
 const [stored,setStored]=useState(()=>normalized(defaultPoint)), [preview,setPreview]=useState<LoupePoint|null>(null), [active,setActive]=useState(false)
 const [ready,setReady]=useState(false),[error,setError]=useState(""),[sample,setSample]=useState<Sample|null>(null),[size,setSize]=useState({w:320,h:210})
 const [announcement,setAnnouncement]=useState("")
 const img=useRef<HTMLImageElement>(null), surface=useRef<HTMLButtonElement>(null), bitmap=useRef<CanvasRenderingContext2D|null>(null), drag=useRef<number|null>(null), pointRef=useRef<LoupePoint|null>(null)
 const selected=normalized(value??stored), point=preview??selected
 const getSample=useCallback((raw:LoupePoint):Sample|null=>{
   const ctx=bitmap.current;if(!ctx)return null
   const {width:w,height:h}=ctx.canvas,p=normalized(raw),px=Math.round(p.x*(w-1)),py=Math.round(p.y*(h-1))
   const x0=Math.max(0,px-3),y0=Math.max(0,py-3),x1=Math.min(w-1,px+3),y1=Math.min(h-1,py+3),sw=x1-x0+1
   try{const pixels=ctx.getImageData(x0,y0,sw,y1-y0+1).data
    const at=(x:number,y:number)=>{const i=((Math.max(y0,Math.min(y1,y))-y0)*sw+Math.max(x0,Math.min(x1,x))-x0)*4;return hex(pixels[i],pixels[i+1],pixels[i+2])}
    const cells=Array.from({length:SIDE*SIDE},(_,i)=>at(px+i%SIDE-3,py+Math.floor(i/SIDE)-3))
    return {point:{x:p.x,y:p.y,hex:at(px,py),pixelX:px,pixelY:py},cells}
   }catch{return null}
 },[])
 const load=useCallback(()=>{
   const el=img.current;if(!el?.naturalWidth||!el.naturalHeight)return
   try{const canvas=document.createElement("canvas");canvas.width=el.naturalWidth;canvas.height=el.naturalHeight
    const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error()
    ctx.drawImage(el,0,0);ctx.getImageData(0,0,1,1);bitmap.current=ctx;setError("");setReady(true)
   }catch{bitmap.current=null;setReady(false);setError("Image pixels unavailable")}
 },[])
 useEffect(()=>{bitmap.current=null;const id=drag.current;drag.current=null;if(id!==null&&surface.current?.hasPointerCapture(id))surface.current.releasePointerCapture(id);pointRef.current=null;setReady(false);setPreview(null);setActive(false);setSample(null);setError("");setAnnouncement("");if(img.current?.complete&&img.current.naturalWidth)load()},[src,load])
 useLayoutEffect(()=>{if(!ready)return;setSample(getSample(point))},[ready,point.x,point.y,getSample])
 useEffect(()=>{const box=surface.current;if(!box)return;const resize=()=>{const r=box.getBoundingClientRect();if(r.width&&r.height)setSize({w:r.width,h:r.height})};resize();const observer=new ResizeObserver(resize);observer.observe(box);return()=>observer.disconnect()},[src,ready])
 const cancel=useCallback(()=>{const id=drag.current;drag.current=null;pointRef.current=null;if(id!==null&&surface.current?.hasPointerCapture(id))surface.current.releasePointerCapture(id);setPreview(null);setActive(false)},[])
 useEffect(()=>{if(disabled)cancel()},[disabled,cancel])
 useEffect(()=>{window.addEventListener("blur",cancel);return()=>window.removeEventListener("blur",cancel)},[cancel])
 const commit=(p:LoupePoint)=>{const next=getSample(p);if(next){if(value===undefined)setStored(next.point);setAnnouncement("Selected "+next.point.hex);onChange?.(next.point)}cancel()}
 const pointerPoint=(e:PointerEvent<HTMLButtonElement>)=>{const r=e.currentTarget.getBoundingClientRect();return normalized({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height})}
 const down=(e:PointerEvent<HTMLButtonElement>)=>{if(!ready||disabled||e.button!==0||drag.current!==null)return;const p=pointerPoint(e);drag.current=e.pointerId;pointRef.current=p;e.currentTarget.setPointerCapture(e.pointerId);setPreview(p);setActive(true)}
 const move=(e:PointerEvent<HTMLButtonElement>)=>{if(drag.current!==e.pointerId)return;const p=pointerPoint(e);pointRef.current=p;setPreview(p)}
 const up=(e:PointerEvent<HTMLButtonElement>)=>{if(drag.current!==e.pointerId)return;commit(pointerPoint(e))}
 const key=(e:KeyboardEvent<HTMLButtonElement>)=>{if(!ready||disabled)return
  if(e.key==="Escape"){e.preventDefault();cancel();return}
  if(e.key==="Enter"||e.key===" "){e.preventDefault();commit(pointRef.current??point);return}
  const directions:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
  const d=directions[e.key];if(!d)return;e.preventDefault()
  const c=bitmap.current?.canvas;if(!c)return
  const q=pointRef.current??point,step=e.shiftKey?12:1
  const p=normalized({x:q.x+d[0]*step/Math.max(1,c.width-1),y:q.y+d[1]*step/Math.max(1,c.height-1)})
  pointRef.current=p;setPreview(p);setActive(true)
 }
 // Lens extent is intrinsic to the image area; on narrow/short images it scales down.
 const px=point.x*size.w,py=point.y*size.h,inset=4,labelH=26,gap=4,r=16
 const labelW=Math.min(98,Math.max(68,size.w*.42),Math.max(10,size.w-inset*2))
 // Keep the magnifier and readout within the image and away from the real crosshair.
 // Search both readout orientations and nearby/edge placements. Prefer the closest
 // collision-free combination; only shrink the lens when no safe placement exists.
 const limit=(n:number,min:number,max:number)=>Math.max(min,Math.min(Math.max(min,max),n))
 const overlaps=(a:number,b:number,w:number,h:number)=>a<px+r&&a+w>px-r&&b<py+r&&b+h>py-r
 const maxDiameter=Math.max(22,Math.min(132,size.w*.245,size.h*.50))
 let placement:{cx:number;cy:number;diameter:number;pillY:number;score:number}|null=null
 for(let d=maxDiameter;d>=22&&!placement;d-=Math.min(8,d-21)){
   const hw=Math.max(d,labelW)/2,xmin=hw+inset,xmax=size.w-hw-inset
   const xs=[px-hw-r-5,px+hw+r+5,px,px-d/2-r-5,px+d/2+r+5,xmin,xmax,(xmin+xmax)/2].map(x=>limit(x,xmin,xmax))
   for(const below of [true,false]){
    const ymin=d/2+inset+(below?0:labelH+gap),ymax=size.h-d/2-inset-(below?labelH+gap:0)
    if(xmax<xmin||ymax<ymin)continue
    const ys=[py,py-d/2-r-5,py+d/2+r+5,py-d/2-labelH-r-gap-5,py+d/2+labelH+r+gap+5,ymin,ymax,(ymin+ymax)/2].map(y=>limit(y,ymin,ymax))
    for(const cx of xs)for(const cy of ys){
     const pillY=below?cy+d/2+gap:cy-d/2-gap-labelH
     if(overlaps(cx-d/2,cy-d/2,d,d)||overlaps(cx-labelW/2,pillY,labelW,labelH))continue
     const score=Math.hypot(cx-px,(cy-py)*1.06)+(below?0:7)
     if(!placement||score<placement.score)placement={cx,cy,diameter:d,pillY,score}
    }
   }
 }
 // The fallback applies only to exceptionally tiny hosts where no lens/pill can
 // coexist with the target. Keep the target legible and show the readout below the image.
 const fallback=!placement, diameter=placement?.diameter??0
 const lensStyle={left:placement?.cx??0,top:placement?.cy??0,width:diameter,height:diameter} as CSSProperties
 const labelStyle={left:placement?.cx??0,top:placement?.pillY??0,width:labelW} as CSSProperties
 const markerStyle={left:point.x*100+"%",top:point.y*100+"%"} as CSSProperties
 return <div className={"md-chroma-loupe "+className} style={style}>
  {src?<button ref={surface} type="button" className="chl-surface" disabled={disabled||!ready} aria-label={alt+(sample?(preview?", preview ":", selected ")+sample.point.hex:"")+". Drag or use arrows; Enter to select, Escape to cancel."}
   onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onLostPointerCapture={()=>{if(drag.current!==null)cancel()}} onKeyDown={key} onBlur={cancel}>
   <img ref={img} src={src} crossOrigin="anonymous" alt={alt} draggable={false} onLoad={load} onError={()=>{bitmap.current=null;setReady(false);setSample(null);setError("Image unavailable")}}/>
   {ready&&sample&&<span className={"chl-layer "+(active?"is-active":"")} aria-hidden="true">
    <span className="chl-marker" style={markerStyle}><i/></span>
    {!fallback&&<span className="chl-lens" style={lensStyle}>
     <svg viewBox="0 0 70 70" shapeRendering="crispEdges">{sample.cells.map((color,i)=><rect key={i} x={i%SIDE*10} y={Math.floor(i/SIDE)*10} width={10} height={10} fill={color}/>)}<rect x="30" y="30" width="10" height="10" fill="none" stroke="#111" strokeWidth="2.1"/><rect x="31" y="31" width="8" height="8" fill="none" stroke="#fff" strokeWidth=".92"/></svg>
    </span>}
    {!fallback&&<span className="chl-value" style={labelStyle}><i style={{background:sample.point.hex}}/>{sample.point.hex}</span>}
   </span>}
   {error&&<span className="chl-error">{error}</span>}
   {!ready&&!error&&<span className="chl-error">Loading…</span>}
  </button>:<div className="chl-empty">No image</div>}
  {fallback&&ready&&sample&&<span className="chl-value chl-value-outside" aria-hidden="true"><i style={{background:sample.point.hex}}/>{sample.point.hex}</span>}
  <span className="chl-sr" role="status" aria-live="polite">{announcement}</span>
 </div>
}
