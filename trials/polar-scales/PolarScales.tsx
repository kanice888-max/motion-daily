import {useEffect,useRef,type CSSProperties} from "react"
import "./polar-scales.css"

export interface PolarScalesProps {
  /** 0–100, rotates the two field centres through a complete cycle. */
  phase?: number
  /** Size of each reflective scale, 20–100. */
  density?: number
  /** Seconds per revolution, 6–36. */
  period?: number
  motion?: "flow"|"still"
  className?: string
  style?: CSSProperties
}

const clamp=(value:number|undefined, fallback:number, min:number,max:number)=>typeof value==="number"&&Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback
const tau=Math.PI*2
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
/** The same field is used for every frame, including the static composition. */
export function drawPolarField(ctx:CanvasRenderingContext2D,w:number,h:number,turn:number,density:number,colors:string[]){
  const [surface,shadow,light,accent]=colors
  ctx.clearRect(0,0,w,h)
  ctx.fillStyle=surface
  ctx.fillRect(0,0,w,h)
  const spacing=Math.max(13,Math.min(24,w/25))
  const cols=Math.max(1,Math.floor(w/spacing)),rows=Math.max(1,Math.floor(h/spacing))
  const sx=(w-(cols-1)*spacing)/2,sy=(h-(rows-1)*spacing)/2
  const a=turn*tau
  const fx=Math.cos(a)*.13,fy=Math.sin(a)*.16
  // Opposed vortices: the direction and reflective width arise from the same field.
  const cx1=.31+fx,cy1=.48+fy,cx2=.73-fx,cy2=.52-fy
  const base=spacing*(.28+.2*density/100)
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=sx+i*spacing,y=sy+j*spacing
    const nx=x/w,ny=y/h,ratio=h/w
    const dx1=nx-cx1,dy1=(ny-cy1)*ratio,dx2=nx-cx2,dy2=(ny-cy2)*ratio
    const r1=dx1*dx1+dy1*dy1+.013,r2=dx2*dx2+dy2*dy2+.013
    const vx=-dy1/r1+dy2/r2+.18,vy=dx1/r1-dx2/r2+.08
    const angle=Math.atan2(vy,vx)
    const band=.5+.5*Math.cos((Math.sqrt(r1)-Math.sqrt(r2))*17+a)
    const glint=Math.pow(.5+.5*Math.cos(angle*2-a),3)
    const width=base*lerp(.23,.79,band)
    const height=base*lerp(.85,1.04,glint)
    ctx.save();ctx.translate(x,y);ctx.rotate(angle)
    // A two-faced lens-shaped scale. The seam is the physical ridge, not an extra overlay.
    ctx.globalAlpha=.46+.54*band
    ctx.fillStyle=shadow
    ctx.beginPath();ctx.moveTo(-height,0);ctx.quadraticCurveTo(0,-width,height,0);ctx.quadraticCurveTo(0,width,-height,0);ctx.fill()
    ctx.globalAlpha=.28+.72*glint
    ctx.fillStyle=light
    ctx.beginPath();ctx.moveTo(-height,0);ctx.quadraticCurveTo(0,-width,height,0);ctx.quadraticCurveTo(0,width*.18,-height,0);ctx.fill();ctx.globalAlpha=glint*Math.max(0,(band-.65)/.35);ctx.fillStyle=accent;ctx.fill()
    ctx.restore()
  }
}

export function PolarScales({phase=16,density=82,period=16,motion="flow",className="",style}:PolarScalesProps){
  const canvas=useRef<HTMLCanvasElement>(null)
  const config=useRef({phase:0,density:82,period:16,motion})
  config.current={phase:clamp(phase,16,0,100)/100,density:clamp(density,82,20,100),period:clamp(period,16,6,36),motion}
  const refresh=useRef<()=>void>(()=>{})
  useEffect(()=>{
    const node=canvas.current!,ctx=node.getContext("2d")
    if(!ctx)return
    let frame=0,last=0,elapsed=0,visible=false,disposed=false
    let width=0,height=0
    const media=matchMedia("(prefers-reduced-motion: reduce)")
    const draw=()=>{
      if(!width||!height)return
      const css=getComputedStyle(node)
      const palette=["surface","shadow","light","accent"].map((key,index)=>css.getPropertyValue("--polar-"+key).trim()||["#151e2b","#34485c","#b9d8e5","#f0c18a"][index])
      const c=config.current
      drawPolarField(ctx,width,height,c.phase+(media.matches?0:elapsed),c.density,palette)
    }
    const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0}
    const canRun=()=>!disposed&&visible&&!document.hidden&&!media.matches&&config.current.motion==="flow"&&width>0&&height>0
    const tick=(now:number)=>{
      frame=0
      if(!canRun()){last=0;return}
      if(last)elapsed=(elapsed+Math.min(now-last,64)/(config.current.period*1000))%1
      last=now;draw();frame=requestAnimationFrame(tick)
    }
    const update=()=>{draw();if(canRun()){if(!frame)frame=requestAnimationFrame(tick)}else stop()}
    const resize=()=>{
      const rect=node.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1)
      width=rect.width;height=rect.height
      node.width=Math.max(1,Math.round(width*dpr));node.height=Math.max(1,Math.round(height*dpr))
      ctx.setTransform(dpr,0,0,dpr,0,0);update()
    }
    const ro=new ResizeObserver(resize);ro.observe(node)
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});io.observe(node)
    // Repaint inherited theme changes even while paused.
    const mo=new MutationObserver(update)
    for(let parent:HTMLElement|null=node.parentElement;parent;parent=parent.parentElement)mo.observe(parent,{attributes:true,attributeFilter:["class","style","data-theme"]})
    document.addEventListener("visibilitychange",update);media.addEventListener("change",update)
    refresh.current=update;resize()
    return ()=>{disposed=true;stop();ro.disconnect();io.disconnect();mo.disconnect();document.removeEventListener("visibilitychange",update);media.removeEventListener("change",update);refresh.current=()=>{}}
  },[])
  useEffect(()=>{refresh.current()},[phase,density,period,motion,style,className])
  return <canvas ref={canvas} aria-hidden="true" className={"polar-scales "+className} style={style}/>
}
