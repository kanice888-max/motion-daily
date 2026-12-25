import {useLayoutEffect,useMemo,useRef,type CSSProperties} from "react"
import "./contour-type.css"

export interface ContourTypeProps {
  text: string
  /** Signed curvature from -100 to 100; zero unfolds to plain typesetting. */
  bend?: number
  /** Per-word reflow transition in milliseconds. */
  duration?: number
  className?: string
  style?: CSSProperties
}

const number=(v:number|undefined,fallback:number,min:number,max:number)=>typeof v==="number"&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback
function contour(side:"left"|"right",bend:number){
  const magnitude=Math.abs(bend)/100,sign=bend<0?-1:1
  const points=Array.from({length:17},(_,i)=>{
    const t=i/16
    const envelope=Math.pow(Math.sin(Math.PI*t),.45)
    // Complementary edge envelopes let the same reading corridor meander.
    const flow=Math.sin(t*Math.PI*2+.25)*sign
    const fraction=magnitude*envelope*(.49+(side==="left"?1:-1)*.48*flow)
    return `${(side==="left"?fraction*100:(1-fraction)*100).toFixed(2)}% ${(t*100).toFixed(2)}%`
  })
  return "polygon("+[side==="left"?"0 0":"100% 0",...points,side==="left"?"0 100%":"100% 100%"].join(",")+")"
}

function tokenize(text:string){
  // Preserve whitespace and punctuation. CJK supports natural word-level breaks.
  const segmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter(undefined,{granularity:"word"}):null
  return text.split(/(\s+)/u).filter(Boolean).flatMap(part=>{
    if(/^\s+$/u.test(part))return [part]
    if(!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(part))return [part]
    const words=segmenter?Array.from(segmenter.segment(part),x=>x.segment):Array.from(part)
    const grouped:string[]=[]
    for(const word of words){
      if(/^[\p{Pe}\p{Pf}，。！？、；：,.!?;:]$/u.test(word)&&grouped.length)grouped[grouped.length-1]+=word
      else if(grouped.length&&/^[\p{Ps}\p{Pi}]$/u.test(grouped[grouped.length-1]))grouped[grouped.length-1]+=word
      else grouped.push(word)
    }
    return grouped
  })
}

type Point={x:number,y:number}
const positions=(el:HTMLElement,box:DOMRect):Point=>{
  const r=el.getBoundingClientRect()
  return {x:r.left-box.left,y:r.top-box.top}
}
function translation(el:HTMLElement):Point{
  const transform=getComputedStyle(el).transform
  if(transform==="none")return {x:0,y:0}
  const m=new DOMMatrixReadOnly(transform)
  return {x:m.m41,y:m.m42}
}
export function ContourType({text,bend=88,duration=360,className="",style}:ContourTypeProps){
  const safeText=typeof text==="string"?text:""
  const curve=number(bend,88,-100,100)
  const speed=number(duration,360,0,900)
  const words=useMemo(()=>tokenize(safeText),[safeText])
  const wrap=useRef<HTMLParagraphElement>(null)
  const current=useRef({speed})
  current.current={speed}
  const state=useRef<{positions:Map<HTMLElement,Point>,animations:Map<HTMLElement,Animation>}>({positions:new Map(),animations:new Map()})
  const measure=useRef<()=>void>(()=>{})
  const first=useRef(true)
  useLayoutEffect(()=>{
    const root=wrap.current!
    const reduced=matchMedia("(prefers-reduced-motion: reduce)")
    let width=root.getBoundingClientRect().width
    const update=()=>{
      const previous=state.current
      const box=root.getBoundingClientRect()
      const items=Array.from(root.querySelectorAll<HTMLElement>(".ct-word"))
      // Sample the current animated offsets before cancelling; old base positions
      // plus these offsets preserve the visual position when a new reflow arrives.
      const visible=new Map(items.map(el=>{
        const old=previous.positions.get(el)
        if(!old)return [el,null] as const
        const offset=translation(el)
        return [el,{x:old.x+offset.x,y:old.y+offset.y}] as const
      }))
      previous.animations.forEach(a=>a.cancel())
      const next={positions:new Map<HTMLElement,Point>(),animations:new Map<HTMLElement,Animation>()}
      let bottom=0
      for(const el of items){
        const target=positions(el,box);next.positions.set(el,target)
        bottom=Math.max(bottom,el.getBoundingClientRect().bottom-box.top)
        const start=visible.get(el)
        if(!start||reduced.matches||!current.current.speed)continue
        const dx=start.x-target.x,dy=start.y-target.y
        if(Math.hypot(dx,dy)<.45)continue
        const a=el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:"translate(0px,0px)"}],{duration:current.current.speed,easing:"cubic-bezier(.2,.72,.2,1)"})
        next.animations.set(el,a)
        a.onfinish=()=>{if(state.current.animations.get(el)===a)state.current.animations.delete(el)}
      }
      // Floats define wrap geometry, not host block height. Use only actual
      // text extent so a one-line heading never reserves six invisible rows.
      root.style.height=items.length?Math.ceil(bottom+1)+"px":"0px"
      state.current=next
    }
    const ro=new ResizeObserver(([entry])=>{
      const next=entry.contentRect.width
      if(Math.abs(next-width)>.5){width=next;update()}
    })
    ro.observe(root)
    const onPreference=()=>update()
    reduced.addEventListener("change",onPreference)
    measure.current=update
    if(!reduced.matches&&current.current.speed){
      const left=root.querySelector<HTMLElement>(".ct-edge-l"),right=root.querySelector<HTMLElement>(".ct-edge-r")
      if(left&&right){
        const l=left.style.shapeOutside,r=right.style.shapeOutside
        left.style.shapeOutside=contour("left",0);right.style.shapeOutside=contour("right",0)
        const box=root.getBoundingClientRect()
        for(const el of root.querySelectorAll<HTMLElement>(".ct-word"))state.current.positions.set(el,positions(el,box))
        left.style.shapeOutside=l;right.style.shapeOutside=r
      }
    }
    update()
    return ()=>{ro.disconnect();reduced.removeEventListener("change",onPreference);state.current.animations.forEach(a=>a.cancel());state.current={positions:new Map(),animations:new Map()};measure.current=()=>{}}
  },[])
  useLayoutEffect(()=>{if(first.current){first.current=false;return}measure.current()},[safeText,curve,speed,style,className])
  const length=Array.from(safeText.trim()).length
  const lines=length<20?1.5:length<60?3.5:6
  return <div className={"contour-box "+className} style={style}><p ref={wrap} className="contour-type" dir="auto" style={{"--ct-lines":lines,"--ct-duration":speed+"ms"} as CSSProperties}>
    {!!length&&<><span aria-hidden="true" className="ct-edge ct-edge-l" style={{shapeOutside:contour("left",curve)}}/><span aria-hidden="true" className="ct-edge ct-edge-r" style={{shapeOutside:contour("right",curve)}}/></>}
    {words.map((word,i)=>/^\s+$/u.test(word)?word:<span className="ct-word" key={i+":"+word}>{word}</span>)}
  </p></div>
}
