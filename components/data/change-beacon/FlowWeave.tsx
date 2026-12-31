import {useEffect,useRef,useState,type CSSProperties,type KeyboardEvent} from 'react'
import './flow-weave.css'

export interface FlowNode {id:string;label:string}
export interface FlowLink {id:string;source:string;target:string;value:number}
export type FlowSelection={kind:'source'|'target'|'link';id:string}|null
export interface FlowResult {selection:FlowSelection;links:FlowLink[];total:number}
export interface FlowWeaveProps {
 sources:readonly FlowNode[];targets:readonly FlowNode[];links:readonly FlowLink[];
 sourceLabel?:string;targetLabel?:string;unit?:string;label?:string;
 value?:FlowSelection;defaultValue?:FlowSelection;onSelect?:(result:FlowResult)=>void;disabled?:boolean;
 className?:string;style?:CSSProperties;
}
const colors=['var(--fw-flow-1)','var(--fw-flow-2)','var(--fw-flow-3)','var(--fw-flow-4)','var(--fw-flow-5)']
const normalizeNodes=(nodes:readonly FlowNode[]|undefined)=>{
 const map=new Map<string,FlowNode>()
 if(Array.isArray(nodes))for(const n of nodes)if(n&&typeof n.id==='string'&&n.id&&typeof n.label==='string'&&n.label.trim()&&!map.has(n.id))map.set(n.id,{id:n.id,label:n.label.trim()})
 return [...map.values()]
}
const formatter=new Intl.NumberFormat('zh-CN',{maximumSignificantDigits:15})
const num=(v:number)=>v===0?'0':Math.abs(v)<1e-4||Math.abs(v)>=1e12?v.toExponential():formatter.format(v)
const same=(a:FlowSelection,b:FlowSelection)=>a?.kind===b?.kind&&a?.id===b?.id
export function FlowWeave({sources,targets,links,sourceLabel='来源',targetLabel='去向',unit='笔',label='流向织桥',value,defaultValue=null,onSelect,disabled=false,className='',style}:FlowWeaveProps){
 const src=normalizeNodes(sources),dst=normalizeNodes(targets)
 const allowed=src.length<=5&&dst.length<=5
 const sMap=new Map(src.map((n,i)=>[n.id,i])),dMap=new Map(dst.map((n,i)=>[n.id,i]))
 const seen=new Set<string>(),valid:FlowLink[]=[]
 if(allowed&&Array.isArray(links))for(const l of links)if(l&&typeof l.id==='string'&&l.id&&!seen.has(l.id)&&sMap.has(l.source)&&dMap.has(l.target)&&Number.isFinite(l.value)&&l.value>0){
  valid.push({id:l.id,source:l.source,target:l.target,value:l.value});seen.add(l.id)
 }
 // Multiple input records with the same endpoint stay separately identifiable.
 // Distinguish records whose displayed route and amount coincide; preserve
 // user-provided identity without adding IDs to ordinary distinct routes.
 const routeKey=(l:FlowLink)=>JSON.stringify([src[sMap.get(l.source)!].label,dst[dMap.get(l.target)!].label,num(l.value)])
 const routeCounts=new Map<string,number>()
 for(const l of valid){const k=routeKey(l);routeCounts.set(k,(routeCounts.get(k)??0)+1)}
 const ambiguous=(l:FlowLink)=>(routeCounts.get(routeKey(l))??0)>1
 const routeName=(l:FlowLink)=>src[sMap.get(l.source)!].label+' → '+dst[dMap.get(l.target)!].label
 const accessibleRoute=(l:FlowLink)=>routeName(l)+'，'+num(l.value)+unit+(ambiguous(l)?'，记录 '+l.id:'')
 const total=valid.reduce((v,l)=>v+l.value,0)
 const usable=allowed&&valid.length>0&&valid.length<=30&&Number.isFinite(total)
 const [local,setLocal]=useState<FlowSelection>(defaultValue)
 const input=value===undefined?local:value
 const selected:FlowSelection=usable&&input&&(input.kind==='source'?sMap.has(input.id):input.kind==='target'?dMap.has(input.id):input.kind==='link'?seen.has(input.id):false)?input:null
 useEffect(()=>{if(value===undefined&&!same(local,selected))setLocal(selected)},[value,local,selected])
 const matches=(l:FlowLink,s=selected)=>!s||(s.kind==='source'?l.source===s.id:s.kind==='target'?l.target===s.id:l.id===s.id)
 const shown=usable?valid.filter(l=>matches(l)):[]
 const sum=shown.reduce((v,l)=>v+l.value,0)
 function choose(next:FlowSelection){
  if(disabled||!usable)return
  const s=same(next,selected)?null:next
  if(same(s,selected))return
  if(value===undefined)setLocal(s)
  const filtered=valid.filter(l=>matches(l,s))
  onSelect?.({selection:s?{...s}:null,links:filtered.map(l=>({...l})),total:filtered.reduce((v,l)=>v+l.value,0)})
 }
 const sourceTotals=src.map(n=>valid.filter(l=>l.source===n.id).reduce((v,l)=>v+l.value,0)),targetTotals=dst.map(n=>valid.filter(l=>l.target===n.id).reduce((v,l)=>v+l.value,0))
 const chartRef=useRef<HTMLDivElement>(null)
 const [rowHeight,setRowHeight]=useState(80)
 const labelKey=JSON.stringify([src,dst,sourceTotals,targetTotals])
 useEffect(()=>{
  if(!usable||!chartRef.current)return
  const nodes=[...chartRef.current.querySelectorAll<HTMLElement>('.fw-node')]
  const measure=()=>setRowHeight(Math.max(80,...nodes.map(n=>Math.ceil(n.getBoundingClientRect().height)+15)))
  measure()
  if(typeof ResizeObserver==='undefined')return
  const ro=new ResizeObserver(measure);nodes.forEach(n=>ro.observe(n));return()=>ro.disconnect()
 },[labelKey,usable])
 const height=Math.max(216,Math.max(src.length,dst.length)*rowHeight)
 const positions=(ns:FlowNode[])=>ns.map((_,i)=>(i+.5)*height/ns.length)
 const ys=positions(src),yt=positions(dst)
 const maxTotal=usable?Math.max(...sourceTotals,...targetTotals):1
 const thickness=(n:number)=>n/maxTotal*54
 const so=ys.map((y,i)=>y-thickness(sourceTotals[i])/2),to=yt.map((y,i)=>y-thickness(targetTotals[i])/2)
 // Stable destination order at origins and source order at destinations.
 const xs=new Map<string,number>(),xt=new Map<string,number>()
 const ordered=[...valid].sort((a,b)=>sMap.get(a.source)!-sMap.get(b.source)!||dMap.get(a.target)!-dMap.get(b.target)!)
 for(const l of ordered){const i=sMap.get(l.source)!;xs.set(l.id,so[i]);so[i]+=thickness(l.value);const j=dMap.get(l.target)!;xt.set(l.id,to[j]);to[j]+=thickness(l.value)}
 const selectedName=selected?(selected.kind==='source'?src[sMap.get(selected.id)!]?.label:selected.kind==='target'?dst[dMap.get(selected.id)!]?.label:(()=>{const l=valid.find(l=>l.id===selected.id)!;return routeName(l)+(ambiguous(l)?' · '+l.id:'')})()):'全部路径'
 const activate=(e:KeyboardEvent<SVGGElement>,l:FlowLink)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose({kind:'link',id:l.id})}}
 function lane(ns:FlowNode[],totals:number[],ys:number[],kind:'source'|'target'){
  return <div className={'fw-lane fw-'+kind} style={{height}}>{ns.map((n,i)=>{
   const active=selected?.kind===kind&&selected.id===n.id
   const relevant=!selected||shown.some(l=>(kind==='source'?l.source:l.target)===n.id)
   const quantity=selected?shown.filter(l=>(kind==='source'?l.source:l.target)===n.id).reduce((v,l)=>v+l.value,0):totals[i]
   return <button key={n.id} type="button" disabled={disabled} aria-pressed={active} aria-label={n.label+'，'+(selected?'匹配 '+num(quantity)+unit+'，总计 ':'')+num(totals[i])+unit} title={n.label+' · '+num(quantity)+unit+(selected?' / 总计 '+num(totals[i])+unit:'')} className={'fw-node '+(active?'fw-active':'')+(relevant?'':' fw-muted')} style={{top:ys[i], '--fw-node-color':kind==='source'?colors[i]:'var(--fw-ink)'} as CSSProperties} onClick={()=>choose({kind,id:n.id})}>
    <span className="fw-node-title">{n.label}</span><strong>{num(quantity)}</strong>
   </button>
  })}</div>
 }
 return <section className={'fw-weave '+className} style={style} aria-label={label} data-disabled={disabled||undefined}>
  <header className="fw-top"><div><span className="fw-eyebrow">{label}</span><div className="fw-total">{usable?num(total):'—'} <small>{unit}</small></div></div><span className="fw-count">{usable?valid.length:0} 条路径</span></header>
  {usable?<>
   <div className="fw-headings"><span>{sourceLabel}</span><span>{selected?'匹配流量':'流向'} <span aria-hidden="true">→</span></span><span>{targetLabel}</span></div>
   <div className="fw-chart" ref={chartRef}>
    {lane(src,sourceTotals,ys,'source')}
    <svg className="fw-svg" aria-label="流向图，选择路径" viewBox={`0 0 240 ${height}`} preserveAspectRatio="none" height={height}>
     <g aria-hidden="true">{ys.map((y,i)=><path key={i} className="fw-guide" d={`M 0 ${y} H 240`}/>)}</g>
     {ordered.map(l=>{
      const x=xs.get(l.id)!,y=xt.get(l.id)!,h=thickness(l.value),c=colors[sMap.get(l.source)!],matched=matches(l)
      const d=`M 5 ${x} C 88 ${x} 152 ${y} 235 ${y} L 235 ${y+h} C 152 ${y+h} 88 ${x+h} 5 ${x+h} Z`
      return <g key={l.id} role="button" tabIndex={disabled?-1:0} aria-disabled={disabled||undefined} aria-pressed={selected?.kind==='link'&&selected.id===l.id} aria-label={accessibleRoute(l)} data-flow-id={l.id} className={'fw-band '+(matched?'fw-matched':'fw-faded')} style={{'--fw-band-color':c} as CSSProperties} onClick={()=>choose({kind:'link',id:l.id})} onKeyDown={e=>!disabled&&activate(e,l)}>
       {ambiguous(l)&&<title>{accessibleRoute(l)}</title>}
       <path className="fw-ribbon" d={d}/>
       <rect className="fw-terminal" x="0" y={x} width="5" height={h}/><rect className="fw-terminal" x="235" y={y} width="5" height={h}/>
      </g>
     })}
    </svg>
    {lane(dst,targetTotals,yt,'target')}
   </div>
   <footer className="fw-foot" aria-live="polite">
    <div className="fw-result"><span>{selectedName}</span><strong>{num(sum)} <small>{unit}</small></strong></div>
    <div className="fw-proportion"><span>{num(total?sum/total*100:0)}% · {shown.length} 条</span><button type="button" disabled={disabled} aria-disabled={!selected||undefined} onClick={()=>choose(null)}>全部 ↗</button></div>
   </footer>
   <details className="fw-exact"><summary>精确路径明细 <span>（{shown.length}）</span></summary><div className="fw-route-list">{shown.map(l=><button type="button" key={l.id} disabled={disabled} aria-label={accessibleRoute(l)} aria-pressed={selected?.kind==='link'&&selected.id===l.id} onClick={()=>choose({kind:'link',id:l.id})}><span>{routeName(l)}{ambiguous(l)&&<small className="fw-route-id">{l.id}</small>}</span><strong>{num(l.value)}</strong></button>)}</div></details>
  </>:<p className="fw-empty" role="status">{!allowed?'此图每侧最多支持 5 个节点。':valid.length>30?'路径最多支持 30 条，请先聚合。':'暂无有效流量。'}</p>}
 </section>
}
