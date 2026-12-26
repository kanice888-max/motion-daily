import {useEffect,useLayoutEffect,useId,useMemo,useRef,useState,type CSSProperties,type KeyboardEvent as KE,type MouseEvent as ME} from "react"
import {useValue} from "../../components/shared/reuse"
import "./fold-path.css"
export type PathItem={id:string;label:string;href?:string;disabled?:boolean}
export interface FoldPathProps{items:PathItem[];value?:string;defaultValue?:string;maxVisible?:number;disabled?:boolean;label?:string;className?:string;style?:CSSProperties;onChange?:(id:string)=>void}
const safe=(items:PathItem[])=>Array.isArray(items)?items.filter((x,i,a)=>x&&typeof x.id==="string"&&typeof x.label==="string"&&a.findIndex(v=>v?.id===x.id)===i):[]
export function FoldPath({items,value,defaultValue,maxVisible=6,disabled=false,label="当前位置",className,style,onChange}:FoldPathProps){
 const data=safe(items),[raw,set]=useValue(value,defaultValue??data.at(-1)?.id??"",onChange)
 const ix=Math.max(0,data.findIndex(x=>x.id===raw)),at=data.some(x=>x.id===raw)?ix:data.length-1
 const path=data.slice(0,at+1),current=path.at(-1),middle=path.slice(1,-1),forward=data.slice(at+1),hasForward=forward.length>0
 const [width,setWidth]=useState(480),[font,setFont]=useState("500 13px system-ui"),[anchor,setAnchor]=useState(0),[open,setOpen]=useState<false|"hidden"|"forward">(false),[lastKind,setLastKind]=useState<"hidden"|"forward">("hidden"),[placement,setPlacement]=useState({above:false,height:320})
 const root=useRef<HTMLElement>(null),trigger=useRef<HTMLButtonElement>(null),currentRef=useRef<HTMLElement>(null),panel=useRef<HTMLDivElement>(null),pendingFocus=useRef<string|null>(null)
 const id="md-fp-"+useId().replace(/[^a-z0-9_-]/gi,"")
 // Measure actual labels rather than assuming each ancestor takes equal space.
 const count=useMemo(()=>{
  if(middle.length===0)return 0
  const ctx=typeof document==="undefined"?null:document.createElement("canvas").getContext("2d")
  if(ctx)ctx.font=font
  const measure=(s:string)=>Math.ceil(ctx?.measureText(s).width??s.length*7)
  const max=Math.max(3,Math.min(12,Math.round(Number.isFinite(maxVisible)?maxVisible:6)))
  const rootWidth=width<=400?44:Math.min(width*.32,measure(path[0]?.label??"")+41)
  const currentWidth=Math.max(40,Math.min(width*.45,measure(current?.label??"")+(width<=220?12:24)+(hasForward?20:0)))
  const available=width-rootWidth-currentWidth-30
  const cost=(x:PathItem)=>Math.max(44,measure(x.label)+31)
  if(path.length<=max&&middle.reduce((total,x)=>total+cost(x),0)<=available)return middle.length
  let budget=available-(width<=400?78:91),n=0
  for(let i=middle.length-1;i>=0&&n<max-3;i--){const c=cost(middle[i]);if(c>budget)break;budget-=c;n++}
  return n
 },[width,font,maxVisible,current?.label,hasForward,JSON.stringify(path)])
 const hidden=middle.slice(0,middle.length-count),shown=middle.slice(middle.length-count)
 const hasHidden=hidden.length>0
 const shownKind=open||lastKind, revealed=shownKind==="forward"?forward:hidden
 const activeTrigger=()=>open==="forward"?currentRef.current:trigger.current
 // Read actual width and font; anchor either disclosure to its real trigger.
 useEffect(()=>{const n=root.current;if(!n)return;const read=()=>{setWidth(n.clientWidth);const f=getComputedStyle(n);setFont(f.fontWeight+" "+f.fontSize+" "+f.fontFamily)};read();const ro=new ResizeObserver(read);ro.observe(n);return()=>ro.disconnect()},[])
 useLayoutEffect(()=>{if(open){const n=root.current,t=activeTrigger();if(n&&t)setAnchor(Math.max(0,Math.min(t.getBoundingClientRect().left-n.getBoundingClientRect().left,n.clientWidth-250)))}},[open,width,shown.length,current?.id])
 useLayoutEffect(()=>{setOpen(false);if(pendingFocus.current===current?.id)currentRef.current?.focus({preventScroll:true});pendingFocus.current=null},[current?.id])
 useEffect(()=>{if((open==="hidden"&&!hasHidden)||(open==="forward"&&!hasForward)||disabled)setOpen(false)},[open,hasHidden,hasForward,disabled])
 useLayoutEffect(()=>{
  if(!open)return
  const update=()=>{const r=root.current?.getBoundingClientRect();if(!r)return
   const bottom=window.visualViewport?.height??window.innerHeight,above=r.top-12,below=bottom-r.bottom-12
   const content=panel.current?.querySelector<HTMLOListElement>(".md-fp-ancestors");const desired=Math.min(430,Math.max(revealed.length*44+20,(content?.scrollHeight??0)+8)),up=below<desired&&above>below
   setPlacement({above:up,height:Math.max(52,Math.min(430,up?above:below))})
  };update();window.addEventListener("resize",update);window.addEventListener("scroll",update,true);window.visualViewport?.addEventListener("resize",update)
  return()=>{window.removeEventListener("resize",update);window.removeEventListener("scroll",update,true);window.visualViewport?.removeEventListener("resize",update)}
 },[open,revealed.length,width])
 useEffect(()=>{if(!open)return;const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside)},[open])
 function toggle(kind:"hidden"|"forward"){setLastKind(kind);setOpen(v=>v===kind?false:kind)}
 function close(restore=false){const t=activeTrigger();setOpen(false);if(restore)t?.focus({preventScroll:true})}
 function activate(item:PathItem,e:ME<HTMLElement>){
  if(disabled||item.disabled){e.preventDefault();return}
  if(item.id===current?.id||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
  // Native links retain standard navigation; the callback also reports the selected path.
  if(!item.href)pendingFocus.current=item.id
  close(!!open);set(item.id)
 }
 function keys(e:KE<HTMLElement>){
  if(e.key==="Escape"&&open){e.preventDefault();close(true);return}
  if((e.key==="ArrowDown"||e.key==="ArrowUp"||e.key==="Home"||e.key==="End")&&open){
   const list=Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a:not([aria-disabled="true"])')??[])
   if(!list.length)return
   const index=list.indexOf(document.activeElement as HTMLElement)
   if(index<0&&document.activeElement!==activeTrigger())return
   e.preventDefault()
   const next=e.key==="Home"?0:e.key==="End"?list.length-1:e.key==="ArrowDown"?Math.min(list.length-1,index+1):Math.max(0,index-1)
   list[next]?.focus()
  }
 }
 function link(item:PathItem,kind:"root"|"near"|"hidden"){
  const body=<>{kind==="root"&&<svg className="md-fp-home" viewBox="0 0 18 18" aria-hidden="true"><path d="M2.5 7.5 9 2l6.5 5.5V15h-4.3v-5H6.8v5H2.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>}<span className="md-fp-label">{item.label}</span></>
  const props={className:"md-fp-link md-fp-"+kind,title:item.label,"aria-label":item.label,onClick:(e:ME<HTMLElement>)=>activate(item,e)}
  return item.href&&!disabled&&!item.disabled?<a {...props} href={item.href}>{body}</a>:<button {...props} type="button" disabled={disabled||item.disabled}>{body}</button>
 }
 return <nav ref={root} aria-label={label} className={["md-fold-path",className].filter(Boolean).join(" ")} style={{"--fp-anchor":anchor+"px","--fp-panel-height":placement.height+"px",...style} as CSSProperties} data-above={placement.above?"true":"false"} data-open={open?"true":"false"} data-kind={open||"none"} data-current={current?.id??""} data-short={path.length<=3?"true":"false"} onKeyDown={keys} onBlur={e=>{if(open&&!e.currentTarget.contains(e.relatedTarget as Node|null))close()}}>
  {!current?<span className="md-fp-empty">暂无路径</span>:<>
   <ol className="md-fp-trail">
    {path.length>1&&<li className="md-fp-root-item">{link(path[0],"root")}<span className="md-fp-sep" aria-hidden="true">/</span></li>}
    {hasHidden&&<li className="md-fp-fold-item"><button ref={trigger} type="button" className="md-fp-fold" aria-label={`${open==="hidden"?"收起":"展开"} ${hidden.length} 层隐藏路径`} aria-expanded={open==="hidden"} aria-controls={id} disabled={disabled} onClick={()=>toggle("hidden")}><span className="md-fp-ellipsis" aria-hidden="true">···</span><b>{hidden.length}<span className="md-fp-unit"> 层</span></b><svg viewBox="0 0 16 16" className="md-fp-caret" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button><span className="md-fp-sep" aria-hidden="true">/</span></li>}
    {shown.map(item=><li className="md-fp-near-item" key={item.id}>{link(item,"near")}<span className="md-fp-sep" aria-hidden="true">/</span></li>)}
    <li className="md-fp-current-item">{hasForward?<button ref={n=>{currentRef.current=n}} type="button" aria-current="page" aria-expanded={open==="forward"} aria-controls={id} aria-label={`${current.label}，${open==="forward"?"收起":"展开"} ${forward.length} 层后续路径`} title={`${current.label} · 后续路径`} className="md-fp-current md-fp-forward" disabled={disabled} onClick={()=>toggle("forward")}><span>{current.label}</span><svg viewBox="0 0 16 16" className="md-fp-caret" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></button>:<span tabIndex={-1} ref={n=>{currentRef.current=n}} aria-current="page" title={current.label} className="md-fp-current"><span>{current.label}</span></span>}</li>
   </ol>
   {(hasHidden||hasForward)&&<div id={id} ref={panel} className="md-fp-reveal" inert={!open} aria-hidden={!open}>
    <div className="md-fp-inner"><ol className="md-fp-ancestors" aria-label={shownKind==="forward"?"已知后续路径":"隐藏上级路径"}>
     {revealed.map((item,i)=><li key={item.id} style={{"--fp-depth":String(i)} as CSSProperties}><span className="md-fp-node" aria-hidden="true"/>{link(item,"hidden")}</li>)}
    </ol></div>
   </div>}
  </>}
 </nav>
}
