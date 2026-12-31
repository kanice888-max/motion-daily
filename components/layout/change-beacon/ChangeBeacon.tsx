import {useMemo,useState,type CSSProperties,type KeyboardEvent,type MouseEvent} from 'react'
import './change-beacon.css'

export type ChangeKind='add'|'remove'|'edit'
export interface ChangeMark {id:string;label:string;start:number;end?:number;kind:ChangeKind}
export interface ChangeBeaconProps {marks:ChangeMark[];length:number;label?:string;unit?:string;selectedId?:string|null;defaultSelectedId?:string|null;disabled?:boolean;onSelect?:(mark:ChangeMark)=>void;className?:string;style?:CSSProperties}
const kinds={add:'新增',remove:'删除',edit:'修改'} as const
const fit=(n:number,max:number)=>Math.max(1,Math.min(max,Math.round(n)))
function normalize(marks:ChangeMark[],length:number){
 const seen=new Set<string>();const out:ChangeMark[]=[]
 for(const m of Array.isArray(marks)?marks:[]){
  if(!m||typeof m.id!=='string'||!m.id||seen.has(m.id)||typeof m.label!=='string'||!Number.isFinite(m.start)||!Object.hasOwn(kinds,m.kind))continue
  const start=fit(m.start,length),end=Math.max(start,fit(Number.isFinite(m.end)?m.end!:start,length));seen.add(m.id);out.push({...m,start,end});if(out.length>=400)break
 }
 return out.sort((a,b)=>a.start-b.start||(a.end??a.start)-(b.end??b.start))
}
export function ChangeBeacon({marks,length,label='文档变更',unit='行',selectedId,defaultSelectedId,disabled=false,onSelect,className='',style}:ChangeBeaconProps){
 const max=Number.isFinite(length)&&length>=1?Math.min(1e9,Math.round(length)):1
 const rows=useMemo(()=>normalize(marks,max),[marks,max]);const [local,setLocal]=useState(defaultSelectedId===undefined?rows[0]?.id??null:defaultSelectedId)
 const controlled=selectedId!==undefined;const activeId=controlled?selectedId:local;const idx=rows.findIndex(m=>m.id===activeId);const active=rows[idx]
 const coordinate=(n:number)=>((n-1)/Math.max(1,max-1))*100
 const choose=(i:number)=>{const m=rows[i];if(!m||disabled||m.id===activeId)return;if(!controlled)setLocal(m.id);onSelect?.({...m})}
 const step=(dir:number)=>choose(idx<0?(dir>0?0:rows.length-1):idx+dir)
 const keys=(e:KeyboardEvent<HTMLButtonElement>)=>{if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();if(e.key==='Home')choose(0);else if(e.key==='End')choose(rows.length-1);else step(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1)}
 const click=(e:MouseEvent<HTMLButtonElement>)=>{
  if(e.detail===0){if(idx<0)choose(0);return}
  const rail=e.currentTarget.querySelector('.cb-map')!.getBoundingClientRect();const x=Math.max(0,Math.min(100,(e.clientX-rail.left)/Math.max(rail.width,1)*100));const y=(e.clientY-rail.top)/Math.max(rail.height,1);
  let best=-1,score=Infinity;rows.forEach((m,i)=>{const a=coordinate(m.start),b=coordinate(m.end??m.start);const dx=Math.max(a-x,x-b,0);const dy=Math.abs(y-(m.kind==='add'?.29:m.kind==='remove'?.71:.50));const cost=dx+dy*3;if(cost<score){score=cost;best=i}});choose(best)
 }
 const counts=rows.reduce((tot,m)=>(tot[m.kind]++,tot),{add:0,remove:0,edit:0})
 return <section className={'cb-beacon '+className} style={style} aria-label={label}>
  <header className="cb-header"><span className="cb-label">{label}</span><span className="cb-total"><strong>{rows.length}</strong> 处</span></header>
  <div className="cb-legend" aria-label="变更分类">{(Object.keys(kinds) as ChangeKind[]).map(k=><span key={k} data-kind={k}><i aria-hidden="true"/>{kinds[k]} <b>{counts[k]}</b></span>)}</div>
  <button className="cb-rail" type="button" disabled={disabled||!rows.length} onClick={click} onKeyDown={keys} aria-label="变更位置，点击定位；方向键切换" >
   <span className="cb-map" aria-hidden="true">
    <span className="cb-axis"/>
    {[0,25,50,75,100].map(x=><i className="cb-graduation" key={x} style={{left:x+'%'}}/>)}
    {rows.map(m=><span className="cb-mark" key={m.id} data-kind={m.kind} data-active={m.id===activeId||undefined} style={{left:coordinate(m.start)+'%',width:Math.max(0,coordinate(m.end??m.start)-coordinate(m.start))+'%'}}/>)}
    {active&&<span className="cb-beam" style={{left:coordinate(active.start)+'%'}}><i/></span>}
   </span>
   <span className="cb-scale"><span>1</span><span>{max.toLocaleString('zh-CN')} {unit}</span></span>
  </button>
  <div className="cb-result">
   <div className="cb-reading" aria-live="polite">{active?<><span className="cb-kind" data-kind={active.kind}>{kinds[active.kind]} · {active.start.toLocaleString('zh-CN')}{active.end!==active.start?'–'+active.end?.toLocaleString('zh-CN'):''} {unit}</span><strong>{active.label}</strong></>:<><span className="cb-kind">{rows.length?'等待定位':'无变更'}</span><strong>{rows.length?'请选择一处变更':'当前没有可导航内容'}</strong></>}</div>
   <div className="cb-navigate"><button aria-label="上一处" type="button" disabled={disabled||!rows.length||idx===0} onClick={()=>step(-1)}>‹</button><span className="cb-count">{idx+1}<small>/{rows.length}</small></span><button aria-label="下一处" type="button" disabled={disabled||!rows.length||idx===rows.length-1} onClick={()=>step(1)}>›</button></div>
  </div>
 </section>
}
