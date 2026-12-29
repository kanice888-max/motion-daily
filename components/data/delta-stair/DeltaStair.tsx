import {useState,useEffect,useLayoutEffect,useRef,useMemo,Fragment,type CSSProperties,type KeyboardEvent} from 'react'
import './delta-stair.css'

export interface DeltaItem {id:string;label:string;delta:number}
export interface DeltaResult extends DeltaItem {before:number;after:number}
export interface DeltaStairProps {
  items:DeltaItem[]; start?:number; unit?:string; label?:string;
  selectedId?:string|null; defaultSelectedId?:string|null; disabled?:boolean;
  onSelect?:(step:DeltaResult)=>void; className?:string; style?:CSSProperties
}
const number=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1e12
const rounded=(n:number)=>Math.round((n+Number.EPSILON)*100)/100
const fmt=(n:number)=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2}).format(n)
const signed=(n:number)=>n>0?'+'+fmt(n):n<0?'−'+fmt(-n):'0'
const grouped=(text:string)=>text.split(',').map((part,i,all)=><Fragment key={i}><span className="dst-num-group">{part}{i<all.length-1?',':''}</span>{i<all.length-1&&<wbr/>}</Fragment>)
function steps(items:DeltaItem[],start:number):DeltaResult[]{
  let current=start;const ids=new Set<string>(),out:DeltaResult[]=[]
  for(const item of Array.isArray(items)?items:[]){
    if(!item||typeof item.id!=='string'||!item.id||ids.has(item.id)||typeof item.label!=='string'||!number(item.delta))continue
    if(out.length>=30)break
    const delta=rounded(item.delta);const before=current;current=rounded(before+delta)
    ids.add(item.id);out.push({id:item.id,label:item.label||item.id,delta,before,after:current})
  }
  return out
}
export function DeltaStair({items,start=0,unit='',label='数值变化',selectedId,defaultSelectedId,
disabled=false,onSelect,className='',style}:DeltaStairProps){
  const base=number(start)?rounded(start):0
  const rows=useMemo(()=>steps(items,base),[items,base])
  const [internal,setInternal]=useState<string|null>(()=>defaultSelectedId===undefined?(rows[0]?.id??null):defaultSelectedId)
  const controlled=selectedId!==undefined
  const chosen=controlled?selectedId:internal
  const active=rows.find(r=>r.id===chosen)
  const refs=useRef<(HTMLButtonElement|null)[]>([])
  const scrollRef=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(!controlled&&internal!==null&&!rows.some(r=>r.id===internal))setInternal(null)
  },[controlled,internal,rows])
  const result=rows.at(-1)?.after??base, net=rounded(result-base)
  const values=[base,...rows.map(r=>r.after)]
  const min=Math.min(...values),max=Math.max(...values),span=max-min
  const y=(v:number)=>span===0?72:119-(v-min)/span*94
  const n=Math.max(rows.length,1),cell=1000/n,activeIndex=rows.findIndex(r=>r.id===chosen)
  const x=(i:number)=>(i+.5)*cell,half=cell*.21
  useLayoutEffect(()=>{
    const viewport=scrollRef.current
    if(!viewport||activeIndex<0)return
    const reveal=()=>{
      const target=refs.current[activeIndex]
      if(!target)return
      const frame=viewport.getBoundingClientRect(),cell=target.getBoundingClientRect()
      if(cell.left<frame.left)viewport.scrollLeft+=cell.left-frame.left-1
      else if(cell.right>frame.right)viewport.scrollLeft+=cell.right-frame.right+1
    }
    reveal()
    if(typeof ResizeObserver==='undefined')return
    const observer=new ResizeObserver(reveal);observer.observe(viewport)
    return()=>observer.disconnect()
  },[activeIndex,rows.length])
  const choose=(i:number)=>{
    const row=rows[i];if(disabled||!row||row.id===chosen)return
    if(!controlled)setInternal(row.id)
    onSelect?.({...row})
  }
  const key=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{
    let target:number|undefined
    if(e.key==='ArrowLeft')target=Math.max(0,i-1)
    else if(e.key==='ArrowRight')target=Math.min(rows.length-1,i+1)
    else if(e.key==='Home')target=0
    else if(e.key==='End')target=rows.length-1
    if(target===undefined||disabled)return
    e.preventDefault();refs.current[target]?.focus();choose(target)
  }
  return <section className={'dst '+className} style={style} aria-label={label}>
    <div className="dst-head" data-wide={Math.max(fmt(base).length,fmt(result).length,signed(net).length)>8||undefined}>
      <div className="dst-total"><span className="dst-k">起始</span><span className="dst-number">{grouped(fmt(base))}{unit&&<small>{unit}</small>}</span></div>
      <span className="dst-arrow" aria-hidden="true">→</span>
      <div className="dst-total dst-total-end"><span className="dst-k">结果</span><span className="dst-number">{grouped(fmt(result))}{unit&&<small>{unit}</small>}</span></div>
      <div className="dst-net" data-tone={net>0?'up':net<0?'down':'zero'}><span className="dst-k">净变化</span><strong>{grouped(signed(net))}{unit&&<small>{unit}</small>}</strong></div>
    </div>
    {rows.length ? <>
      <div className="dst-scroll" ref={scrollRef}>
        <div className="dst-plot" style={{minWidth:Math.max(168,rows.length*64),gridTemplateColumns:'repeat('+n+',minmax(0,1fr))'}}>
          <div className="dst-selection" data-visible={activeIndex>=0||undefined} data-tone={active?.delta&&active.delta>0?'up':active?.delta&&active.delta<0?'down':'zero'} style={{left:(Math.max(0,activeIndex)*100/n)+'%',width:(100/n)+'%'}} aria-hidden="true"/>
          <svg viewBox="0 0 1000 140" preserveAspectRatio="none" className="dst-svg" aria-hidden="true">
            {rows.map((r,i)=>{
              const cx=x(i),a=y(r.before),b=y(r.after),sel=r.id===chosen
              const left=i===0?0:cx-cell/2,right=i===n-1?1000:cx+cell/2
              return <g key={r.id} data-active={sel||undefined} data-tone={r.delta>0?'up':r.delta<0?'down':'zero'} className="dst-segment">
                <path d={'M'+left+' '+a+' H'+(cx-half)+' M'+(cx+half)+' '+b+' H'+right} className="dst-connector" vectorEffect="non-scaling-stroke"/>
                <rect className="dst-bar" x={cx-half} y={Math.min(a,b)- (Math.abs(a-b)<2?1:0)}
                  width={half*2} height={Math.max(2,Math.abs(a-b))} rx={3} ry={3}/>
                <path className="dst-land" d={'M'+(cx-half)+' '+b+' H'+(cx+half)} vectorEffect="non-scaling-stroke"/>
              </g>
            })}
          </svg>
          {rows.map((r,i)=><button key={r.id} type="button" ref={el=>{refs.current[i]=el}} className="dst-step"
            data-id={r.id} data-tone={r.delta>0?'up':r.delta<0?'down':'zero'} aria-pressed={r.id===chosen}
            aria-label={r.label+'，'+signed(r.delta)+unit+'，从'+fmt(r.before)+'到'+fmt(r.after)+unit}
            disabled={disabled} onClick={()=>choose(i)} onKeyDown={e=>key(e,i)}>
            <span className="dst-delta">{grouped(signed(r.delta))}</span><span className="dst-name">{r.label}</span>
          </button>)}
        </div>
      </div>
      <div className="dst-detail" aria-live="polite">
        {active?<><span className="dst-picked"><span className="dst-dot" data-tone={active.delta>0?'up':active.delta<0?'down':'zero'}/>{active.label}</span>
          <span className="dst-reading">{grouped(fmt(active.before))} <span aria-hidden="true">→</span> {grouped(fmt(active.after))}{unit&&<small>{unit}</small>}</span></>:
          <span className="dst-k">选择一项查看起止值</span>}
      </div>
    </>:<div className="dst-empty">暂无变动</div>}
  </section>
}
