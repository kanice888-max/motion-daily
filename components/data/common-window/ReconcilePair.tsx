import {useEffect,useMemo,useRef,useState,type CSSProperties} from 'react'
import './reconcile-pair.css'
export type LedgerEntry={id:string;label:string;amount:number;reference?:string}
export type LedgerPair={leftId:string;rightId:string}
export type ReconcilePairProps={left:LedgerEntry[];right:LedgerEntry[];leftTitle?:string;rightTitle?:string;currency?:string;value?:LedgerPair[];defaultValue?:LedgerPair[];disabled?:boolean;onChange?:(pairs:LedgerPair[])=>void;className?:string;style?:CSSProperties}
const MAX=1e12
const cleanEntries=(entries:LedgerEntry[]|undefined):LedgerEntry[]=>{
 const ids=new Set<string>();return Array.isArray(entries)?entries.filter(e=>e&&typeof e.id==='string'&&e.id.trim()&&typeof e.label==='string'&&e.label.trim()&&Number.isSafeInteger(e.amount)&&Math.abs(e.amount)<=MAX&&!ids.has(e.id)&&ids.add(e.id)):[]
}
export function validPairs(input:LedgerPair[]|undefined,l:LedgerEntry[],r:LedgerEntry[]):LedgerPair[]{
 const a=new Set<string>(),b=new Set<string>();
 return Array.isArray(input)?input.filter(p=>{if(!p||a.has(p.leftId)||b.has(p.rightId))return false;const x=l.find(e=>e.id===p.leftId),y=r.find(e=>e.id===p.rightId);if(!x||!y||x.amount!==y.amount)return false;a.add(x.id);b.add(y.id);return true}).map(p=>({leftId:p.leftId,rightId:p.rightId})):[]
}
function Tick(){return <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M3.2 8.4l3 3.1 6.4-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
function Mark(){return <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>}
export function ReconcilePair({left,right,leftTitle='Bank entries',rightTitle='Receipts',currency='USD',value,defaultValue,disabled=false,onChange,className='',style}:ReconcilePairProps){
 const l=cleanEntries(left),r=cleanEntries(right);
 const [local,setLocal]=useState(()=>validPairs(defaultValue,l,r))
 const matches=validPairs(value??local,l,r)
 const signature=JSON.stringify(matches)
 const [pick,setPick]=useState<{leftId?:string;rightId?:string}>({})
 const [announcement,setAnnouncement]=useState('')
 const pending=useRef(false),rootRef=useRef<HTMLElement>(null)
 const dataSignature=JSON.stringify([l,r])
 useEffect(()=>{setPick({});setAnnouncement('');pending.current=false},[dataSignature,signature,disabled])
 useEffect(()=>{if(value===undefined)setLocal(old=>{const next=validPairs(old,l,r);return JSON.stringify(next)===JSON.stringify(old)?old:next})},[dataSignature,value===undefined])
 const formatter=useMemo(()=>{try{return new Intl.NumberFormat('en-US',{style:'currency',currency,minimumFractionDigits:2,maximumFractionDigits:2})}catch{return new Intl.NumberFormat('en-US',{style:'decimal',minimumFractionDigits:2,maximumFractionDigits:2})}},[currency])
 const fmt=(v:number)=>formatter.format(v/100)
 const x=l.find(v=>v.id===pick.leftId),y=r.find(v=>v.id===pick.rightId)
 const xl=matches.find(p=>p.leftId===x?.id),yr=matches.find(p=>p.rightId===y?.id)
 const linked=!!(xl&&yr&&xl.leftId===yr.leftId&&xl.rightId===yr.rightId)
 const delta=x&&y?x.amount-y.amount:null
 const equal=delta===0,eligible=!!(x&&y&&equal&&!xl&&!yr)
 const choose=(side:'leftId'|'rightId',id:string)=>{
   if(disabled)return
   pending.current=false;setAnnouncement('')
   const existing=matches.find(p=>p[side]===id)
   setPick(old=>{
    if(existing)return old.leftId===existing.leftId&&old.rightId===existing.rightId?{}:{...existing}
    const wasPaired=matches.some(p=>p.leftId===old.leftId||p.rightId===old.rightId)
    return {...(wasPaired?{}:old),[side]:old[side]===id?undefined:id}
   })
 }
 const cancel=()=>{setPick({});setAnnouncement('');pending.current=false}
 const commit=(e:React.MouseEvent<HTMLButtonElement>)=>{
   if(disabled||pending.current||!x||!y||(!eligible&&!linked))return;
   pending.current=true
   if(e.currentTarget.matches(':focus-visible'))rootRef.current?.querySelector<HTMLButtonElement>('.rp-ledger:first-child .rp-row.rp-selected')?.focus()
   const next=linked?matches.filter(p=>p.leftId!==x.id):[...matches,{leftId:x.id,rightId:y.id}]
   if(value===undefined)setLocal(next)
   onChange?.(next)
   setPick({});setAnnouncement('Selection submitted. Review the matched rows.')
 }
 const entries=(side:'leftId'|'rightId',data:LedgerEntry[],title:string)=><div className="rp-ledger">
  <div className="rp-ledger-head"><b>{title}</b><small>{data.filter(row=>!matches.some(p=>p[side]===row.id)).length} open</small></div>
  <div className="rp-rows">{data.length?data.map((row,i)=>{
   const m=matches.find(p=>p[side]===row.id),chosen=pick[side]===row.id;const number=m?matches.indexOf(m)+1:null
   return <button type="button" key={row.id} className={'rp-row'+(chosen?' rp-selected':'')+(m?' rp-matched':'')} disabled={disabled} aria-pressed={chosen} aria-label={title+': '+row.label+', '+fmt(row.amount)+(row.reference?', '+row.reference:'')+(m?', matched pair '+number:'')} onClick={()=>choose(side,row.id)}>
    <span className="rp-row-copy"><span className="rp-title">{row.label}</span><small>{row.reference??('Entry '+String(i+1).padStart(2,'0'))}</small><strong className="rp-amount">{fmt(row.amount)}</strong></span>
    <span className="rp-mark" aria-hidden="true">{m?<><Tick/><span>{String(number).padStart(2,'0')}</span></>:chosen?<Tick/>:<Mark/>}</span>
   </button>
  }):<p className="rp-empty">No entries</p>}</div>
 </div>
 const status=linked?'Already paired':x&&y?equal?'Amounts agree':'Amount mismatch':x||y?'Select the other entry':'Select one entry from each ledger'
 return <section ref={rootRef} className={'rp-root '+className} style={style} aria-label="Reconcile entries" aria-disabled={disabled} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();cancel()}}}>
  <header className="rp-head"><div className="rp-meter" aria-hidden="true">{Array.from({length:Math.min(12,Math.max(1,Math.min(l.length,r.length)))},(_,i)=><i key={i} className={i<matches.length?'rp-filled':''}/>)}</div><span><b>{matches.length}</b> matched</span></header>
  <div className="rp-grid">{entries('leftId',l,leftTitle)}{entries('rightId',r,rightTitle)}</div>
  <div className={'rp-proof'+(linked||eligible?' rp-agree':delta!==null?' rp-disagree':'')}>
   <div className="rp-proof-content">
    <span className="rp-caption">Difference</span>
    <span className="rp-difference">{delta!==null?fmt(delta):'—'}</span>
    <span role="status" className="rp-status">{status}</span>
   </div>
   <div className="rp-actions"><button type="button" className="rp-clear" onClick={cancel} disabled={disabled||(!x&&!y)}>Clear</button><button type="button" className="rp-commit" disabled={disabled||(!eligible&&!linked)} onClick={commit}>{linked?'Unpair':'Pair entries'}</button></div>
  </div>
  <span aria-live="polite" className="rp-sr">{announcement}</span>
 </section>
}
