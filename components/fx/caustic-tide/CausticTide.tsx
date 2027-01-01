import {useEffect,useRef,type CSSProperties} from "react"
import "./caustic-tide.css"

export interface CausticTideProps {
  /** Preserve a quiet region for the host's foreground, or fill the whole field. */
  quiet?: "left"|"right"|"center"|"none"
  /** Static mode intentionally uses the stable first frame. */
  motion?: "flow"|"still"
  className?: string
  style?: CSSProperties
}

const TAU=Math.PI*2
const waves=[
  [1,.37,2.3,.35,8,1],[-.5,1,2.7,1.5,7,-1],
  [.33,-1,3.5,2.9,6,2],[1,-.52,3.6,.7,5,-2],
  [-.85,.25,4.9,1.2,4.3,3],[.84,.71,6.1,.2,3.5,-3]
]
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const smooth=(v:number)=>{const k=clamp(v);return k*k*(3-2*k)}
type Color=[number,number,number]
type Palette={base:Color;halo:Color;light:Color}
type Field={w:number;h:number;density:Float32Array;image:ImageData;ux:Float32Array[];vy:Float32Array[];margin:number;cols:number;rows:number}
function newField(ctx:CanvasRenderingContext2D,w:number,h:number):Field{
  const margin=24,cols=w*2+margin*4,rows=h*2+margin*4
  const scale=TAU*2.3/Math.max(w,h)
  return {w,h,density:new Float32Array(w*h),image:ctx.createImageData(w,h),margin,cols,rows,
    ux:waves.map(([a,,f])=>Float32Array.from({length:cols},(_,i)=>(i*.5-margin)*scale*a*f)),
    vy:waves.map(([,b,f])=>Float32Array.from({length:rows},(_,i)=>(i*.5-margin)*scale*b*f))}
}
function rgb(ctx:CanvasRenderingContext2D,value:string,fallback:string):Color{
  ctx.fillStyle=fallback
  if(value)ctx.fillStyle=value
  const color=ctx.fillStyle
  if(/^#[0-9a-f]{6}$/i.test(color))return [parseInt(color.slice(1,3),16),parseInt(color.slice(3,5),16),parseInt(color.slice(5,7),16)]
  ctx.clearRect(0,0,1,1);ctx.fillRect(0,0,1,1)
  const p=ctx.getImageData(0,0,1,1).data
  return [p[0],p[1],p[2]]
}
/** A bounded density projection: rays converge where the moving field folds.
 * It is an optical abstraction, not a physical fluid simulation. */
function paint(ctx:CanvasRenderingContext2D,f:Field,phase:number,quiet:string,palette:Palette){
  const {w,h,density:d,image,ux,vy,rows,cols,margin}=f
  d.fill(0)
  const size=Math.max(w,h)/340
  const phases=waves.map(v=>v[3]+phase*TAU*v[5])
  for(let j=0;j<rows;j++){
    const y=j*.5-margin
    const vertical=vy.map((v,k)=>v[j]+phases[k])
    for(let i=0;i<cols;i++){
      const x=i*.5-margin
      let dx=0,dy=0
      for(let k=0;k<waves.length;k++){
        const way=waves[k],n=Math.sin(ux[k][i]+vertical[k])*way[4]*size
        dx+=way[0]*n;dy+=way[1]*n
      }
      const X=x+dx,Y=y+dy,ix=Math.floor(X),iy=Math.floor(Y)
      if(ix<0||iy<0||ix+1>=w||iy+1>=h)continue
      const fx=X-ix,fy=Y-iy,n=iy*w+ix
      d[n]+=(1-fx)*(1-fy);d[n+1]+=fx*(1-fy);d[n+w]+=(1-fx)*fy;d[n+w+1]+=fx*fy
    }
  }
  const pixels=image.data,{base,halo,light}=palette
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const id=j*w+i
    const avg=(4*d[id]+d[j*w+Math.max(0,i-1)]+d[j*w+Math.min(w-1,i+1)]+d[Math.max(0,j-1)*w+i]+d[Math.min(h-1,j+1)*w+i])/8
    const x=i/Math.max(1,w-1),y=j/Math.max(1,h-1)
    const mask=quiet==="left"?smooth((x-.18)/.82):quiet==="right"?smooth((.82-x)/.82):quiet==="center"?smooth((Math.abs(x-.5)-.16)/.34):1
    const vertical=.62+.38*Math.exp(-Math.pow((y-.37)*1.9,2))
    const env=(.035+.965*mask)*vertical
    const soft=Math.pow(clamp(avg/11),1.3)*env*.66
    const ridge=Math.pow(clamp((avg-4.1)/13.5),.76)*env
    for(let k=0;k<3;k++)pixels[id*4+k]=base[k]+(halo[k]-base[k])*soft+(light[k]-base[k])*ridge*.91
    pixels[id*4+3]=255
  }
  ctx.putImageData(image,0,0)
}

export function CausticTide({quiet="left",motion="flow",className="",style}:CausticTideProps){
  const canvas=useRef<HTMLCanvasElement>(null)
  const config=useRef({quiet,motion})
  config.current={quiet:["left","right","center","none"].includes(quiet)?quiet:"left",motion:motion==="still"?"still":"flow"}
  const refresh=useRef<()=>void>(()=>{})
  useEffect(()=>{
    const node=canvas.current!,ctx=node.getContext("2d",{alpha:false})
    if(!ctx)return
    const colorCanvas=document.createElement("canvas");colorCanvas.width=colorCanvas.height=1
    const colorCtx=colorCanvas.getContext("2d")!
    let field:Field|undefined,palette:Palette,frame=0,last=0,painted=0,elapsed=0,visible=false,disposed=false
    const reduce=matchMedia("(prefers-reduced-motion: reduce)")
    const colors=()=>{const s=getComputedStyle(node);palette={
      base:rgb(colorCtx,s.getPropertyValue("--caustic-base").trim(),"#0c1c23"),
      halo:rgb(colorCtx,s.getPropertyValue("--caustic-halo").trim(),"#226353"),
      light:rgb(colorCtx,s.getPropertyValue("--caustic-light").trim(),"#afefd6")}}
    const canRun=()=>!disposed&&visible&&!document.hidden&&!reduce.matches&&config.current.motion==="flow"&&!!field
    const draw=()=>{if(field)paint(ctx,field,reduce.matches||config.current.motion==="still"?0:elapsed,config.current.quiet,palette)}
    const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0;painted=0}
    const tick=(now:number)=>{
      frame=0
      if(!canRun()){last=0;return}
      if(last)elapsed=(elapsed+Math.min(100,now-last)/18000)%1
      last=now
      if(!painted||now-painted>=32){draw();painted=now}
      frame=requestAnimationFrame(tick)
    }
    const update=()=>{if(reduce.matches||config.current.motion==="still")elapsed=0;colors();draw();if(canRun()){if(!frame)frame=requestAnimationFrame(tick)}else stop()}
    const resize=()=>{
      const r=node.getBoundingClientRect()
      if(!r.width||!r.height){field=undefined;stop();return}
      // Bounded internal resolution, aspect preserved; bilinear projection is smoothly scaled by CSS.
      const max=260,scale=Math.min(max/Math.max(r.width,r.height),1)
      const w=Math.max(32,Math.round(r.width*scale)),h=Math.max(32,Math.round(r.height*scale))
      if(!field||field.w!==w||field.h!==h){node.width=w;node.height=h;field=newField(ctx,w,h)}
      update()
    }
    const ro=new ResizeObserver(resize);ro.observe(node)
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()});io.observe(node)
    const mo=new MutationObserver(update)
    for(let n:HTMLElement|null=node;n;n=n.parentElement)mo.observe(n,{attributes:true,attributeFilter:["class","style","data-theme"]})
    document.addEventListener("visibilitychange",update);reduce.addEventListener("change",update)
    refresh.current=update;resize()
    return()=>{disposed=true;stop();ro.disconnect();io.disconnect();mo.disconnect();document.removeEventListener("visibilitychange",update);reduce.removeEventListener("change",update);field=undefined;node.width=node.height=1;refresh.current=()=>{}}
  },[])
  useEffect(()=>{refresh.current()},[quiet,motion,style,className])
  return <canvas ref={canvas} aria-hidden="true" className={"caustic-tide "+className} style={style}/>
}
