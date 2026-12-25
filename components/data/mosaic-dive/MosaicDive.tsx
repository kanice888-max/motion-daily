import {useState,useRef,useLayoutEffect,useMemo,type CSSProperties} from "react"
import "./mosaic-dive.css"
export type MosaicNode={id:string;label:string;value?:number;children?:MosaicNode[]}
export type MosaicDiveProps={data:MosaicNode;path?:string[];defaultPath?:string[];unit?:string;label?:string;disabled?:boolean;onNavigate?:(path:string[])=>void;className?:string;style?:CSSProperties}
type Node={id:string;label:string;value:number;children:Node[]}
type Rect={x:number;y:number;w:number;h:number}
type Tile={node:Node;r:Rect;color:number}
const all={x:0,y:0,w:1,h:1}
function clean(n:MosaicNode):Node{
 const children=(Array.isArray(n?.children)?n.children:[]).filter(x=>x&&typeof x.id==="string").map(clean).filter(x=>x.value>0)
 const unique=children.filter((x,i)=>children.findIndex(y=>y.id===x.id)===i)
 return {id:String(n?.id??"root"),label:String(n?.label??"—"),children:unique,value:unique.length?unique.reduce((a,c)=>a+c.value,0):Math.max(0,Number.isFinite(n?.value)?n.value!:0)}
}
function split(nodes:Node[],r:Rect):{node:Node;r:Rect}[]{
 if(!nodes.length)return []
 if(nodes.length===1)return [{node:nodes[0]!,r}]
 const total=nodes.reduce((a,n)=>a+n.value,0);let partial=0,k=0
 for(let i=0;i<nodes.length-1;i++){const next=partial+nodes[i]!.value;if(i>0&&Math.abs(total/2-partial)<Math.abs(total/2-next))break;partial=next;k=i+1}
 const ratio=partial/total;const wide=r.w*1.48>=r.h;
 const a=wide?{...r,w:r.w*ratio}:{...r,h:r.h*ratio}
 const b=wide?{...r,x:r.x+a.w,w:r.w-a.w}:{...r,y:r.y+a.h,h:r.h-a.h}
 return [...split(nodes.slice(0,k),a),...split(nodes.slice(k),b)]
}
function layout(n:Node):Tile[]{return split(n.children,all).map((t,i)=>({...t,color:i%5}))}
function follow(root:Node,path:string[]){const chain=[root];for(const id of path){const found=chain.at(-1)!.children.find(n=>n.id===id);if(!found)break;chain.push(found)}return chain}
const pct=(n:number)=> (n*100).toFixed(4).replace(/\.?0+$/,"")+"%"
const rectStyle=(r:Rect)=>({left:pct(r.x),top:pct(r.y),width:pct(r.w),height:pct(r.h)})
const valueText=(n:number)=>new Intl.NumberFormat(undefined,{maximumFractionDigits:2,notation:n>=1e8?"compact":"standard"}).format(n)
const share=(a:number,b:number)=>b?Math.round(a/b*1000)/10:0
export function MosaicDive({data,path,defaultPath=[],unit="",label="Hierarchical breakdown",disabled=false,onNavigate,className="",style}:MosaicDiveProps){
 const root=useMemo(()=>clean(data),[data]),[local,setLocal]=useState(defaultPath)
 const chain=follow(root,path??local),current=chain.at(-1)!,ids=chain.slice(1).map(n=>n.id),key=JSON.stringify(ids),parent=chain.at(-2),leaf=current.children.length===0
 const tiles=layout(current)
 const [size,setSize]=useState({w:0,h:0});const viewport=useRef<HTMLDivElement>(null),layer=useRef<HTMLDivElement>(null),back=useRef<HTMLButtonElement>(null)
 const previous=useRef({key,ids,current,tiles}),motion=useRef<{key:string;r:Rect}|null>(null),focus=useRef<string|null>(null)
 const anim=useRef<Animation|null>(null)
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const ob=new ResizeObserver(([e])=>{if(e)setSize({w:e.contentRect.width,h:e.contentRect.height})});ob.observe(el);return()=>ob.disconnect()},[])
 const expectedHeight=Math.min(420,Math.max(184,size.w/1.65))
 const dense=size.w>0&&tiles.some(({r,node})=>r.w*size.w<70||r.h*expectedHeight<62||r.w*size.w<Math.min(210,22+valueText(node.value).length*8+unit.length*5)||r.w*size.w<Math.min(165,25+node.label.length*4))
 const exact=(n:number)=>new Intl.NumberFormat(undefined,{maximumFractionDigits:8}).format(n)+(unit?" "+unit:"")
 function go(next:string[],r?:Rect,focusId?:string){
  if(disabled||JSON.stringify(next)===key)return;
  if(r)motion.current={key:JSON.stringify(next),r}
  focus.current=focusId??"back"
  if(path===undefined)setLocal(next)
  onNavigate?.(next)
 }
 function dive(t:Tile,e:React.MouseEvent<HTMLButtonElement>){
  const b=e.currentTarget.getBoundingClientRect(),v=viewport.current!.getBoundingClientRect()
  go([...ids,t.node.id],dense?undefined:{x:(b.left-v.left)/v.width,y:(b.top-v.top)/v.height,w:b.width/v.width,h:b.height/v.height})
 }
 function up(){go(ids.slice(0,-1),undefined,current.id)}
 useLayoutEffect(()=>{
  const prev=previous.current;const el=layer.current;if(!el)return
  if(prev.key!==key){
   anim.current?.cancel()
   const m=motion.current?.key===key?motion.current:null;const backTile=tiles.find(t=>t.node.id===prev.current.id)
   const r=m?.r??(ids.length<prev.ids.length?backTile?.r:prev.tiles.find(t=>t.node.id===current.id)?.r)
   if(r&&!dense&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
    const up=ids.length<prev.ids.length
    let transform:string
    if(up){const sx=Math.min(4,1/Math.max(.01,r.w)),sy=Math.min(4,1/Math.max(.01,r.h));transform=`translate(${-r.x*sx*100}%,${-r.y*sy*100}%) scale(${sx},${sy})`}
    else transform=`translate(${r.x*100}%,${r.y*100}%) scale(${Math.max(.04,r.w)},${Math.max(.04,r.h)})`
    anim.current=el.animate([{transform,opacity:.85},{transform:"none",opacity:1}],{duration:390,easing:"cubic-bezier(.22,.78,.21,1)"})
   }
   if(focus.current){
    const target=focus.current==="back"?back.current:Array.from(el.querySelectorAll<HTMLButtonElement>(".md-mosaic-tile")).find(b=>b.dataset.id===focus.current)
    if(target)target.focus({preventScroll:true});else el.focus({preventScroll:true})
    focus.current=null
   }
   motion.current=null
  }
  previous.current={key,ids,current,tiles}
 },[key,current,dense])
 useLayoutEffect(()=>()=>anim.current?.cancel(),[])
 const empty=root.value<=0
 const hue=ids.length?layout(root).find(t=>t.node.id===ids[0])?.color??0:null
 const tone=(i:number):CSSProperties=>{const c=hue??i;return {"--tile":hue==null||i===0?`var(--_md-mosaic-c${c})`:`color-mix(in srgb,var(--_md-mosaic-c${c}) ${72-(i%4)*13}%,#fffdf4)`,"--tile-ink":hue==null||i===0?`var(--_md-mosaic-ink${c})`:"#18251d"} as CSSProperties}
 return <section className={"md-mosaic "+className} style={style} aria-label={label} data-path={key} data-layout={dense?"rows":"mosaic"}>
  <header className="md-mosaic-head">
   <div className="md-mosaic-breadcrumb">
    {parent&&<button className="md-mosaic-back" ref={back} disabled={disabled} onClick={up} aria-label={"Back to "+parent.label} title={"Back to "+parent.label}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>}
    <div className="md-mosaic-heading"><span className="md-mosaic-title" title={current.label}>{current.label}</span>{parent&&<span className="md-mosaic-parent" title={parent.label}>{parent.label}</span>}</div>
   </div>
   {!empty&&!leaf&&<span className="md-mosaic-total" aria-label={exact(current.value)} title={exact(current.value)}>{valueText(current.value)}{unit&&<small>{unit}</small>}</span>}
  </header>
  <div className="md-mosaic-view" ref={viewport}>
   <div className={"md-mosaic-layer"+(dense?" md-mosaic-rows":"")} ref={layer} tabIndex={-1}>
    {empty?<div className="md-mosaic-empty" role="status">No data</div>:leaf?<div className="md-mosaic-leaf" style={tone(parent?Math.max(0,layout(parent).find(t=>t.node.id===current.id)?.color??0):0)}>
     <span className="md-mosaic-leaf-value" title={exact(current.value)}>{valueText(current.value)}{unit&&<small>{unit}</small>}</span>
     <span className="md-mosaic-leaf-share">{share(current.value,root.value)}% of {root.label}</span>
     <div className="md-mosaic-leaf-bar" aria-hidden="true"><i style={{width:share(current.value,root.value)+"%"}}/></div>
    </div>:tiles.map(t=>{
     const {node:n,r,color}=t;return <div className="md-mosaic-slot" key={n.id} style={dense?undefined:rectStyle(r)}>
      <button className="md-mosaic-tile" data-id={n.id} data-branch={n.children.length>0} disabled={disabled} aria-label={n.label+", "+exact(n.value)+", "+share(n.value,current.value)+"%"+(n.children.length?", open breakdown":", inspect")} title={n.label+" · "+exact(n.value)} onClick={e=>dive(t,e)} style={{...tone(color),"--share":share(n.value,current.value)+"%"} as CSSProperties}>
       {!dense&&n.children.length>0&&<span className="md-mosaic-outline" aria-hidden="true">{layout(n).map(({node,r})=><i key={node.id} style={rectStyle(r)}/>)}</span>}
       <span className="md-mosaic-tile-label">{n.label}</span>
       <span className="md-mosaic-tile-number">{valueText(n.value)}{unit&&<small>{unit}</small>}</span>
       {n.children.length>0&&<span className="md-mosaic-corner" aria-hidden="true"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14 14 4M7 4h7v7"/></svg></span>}
      </button>
     </div>
    })}
   </div>
  </div>
  <span className="md-mosaic-sr" aria-live="polite">{current.label}, {exact(current.value)}{parent?", "+share(current.value,parent.value)+"% of "+parent.label:""}</span>
 </section>
}
