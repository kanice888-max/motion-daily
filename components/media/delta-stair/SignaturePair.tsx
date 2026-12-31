import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import './signature-pair.css'

export type Side='front'|'back'
export type SheetSelection={sheet:number;side:Side}
export type SheetResult=SheetSelection & { left:number|null;right:number|null;sheetCount:number;pageCount:number;paddedCount:number }
export type SignaturePairProps={
 pageCount?:number; titles?:Record<number,string>; value?:SheetSelection;defaultValue?:SheetSelection;
 onChange?:(result:SheetResult)=>void;onResultChange?:(result:SheetResult|null)=>void;disabled?:boolean;className?:string;style?:CSSProperties;
}
const count=(n:unknown)=>typeof n==='number'&&Number.isInteger(n)&&n>=1&&n<=256?n:0
function normalize(selection:SheetSelection|undefined,sheets:number):SheetSelection {
 return {sheet:Math.min(Math.max(1,Number.isFinite(selection?.sheet)?Math.trunc(selection!.sheet):1),Math.max(1,sheets)),side:selection?.side==='back'?'back':'front'}
}
/** Left-to-right saddle-stitched booklet. null indicates a blank padding page, not a missing page. */
export function getSheet(pageCount:number,selection:SheetSelection):SheetResult|null {
 const n=count(pageCount);if(!n)return null
 const paddedCount=Math.ceil(n/4)*4,sheetCount=paddedCount/4
 const {sheet,side}=normalize(selection,sheetCount),i=sheet-1
 const pair=side==='front'?[paddedCount-2*i,1+2*i]:[2+2*i,paddedCount-1-2*i]
 return {sheet,side,left:pair[0]>n?null:pair[0],right:pair[1]>n?null:pair[1],pageCount:n,paddedCount,sheetCount}
}
const format=(n:number)=>String(n).padStart(2,'0')
function Page({index,label,edge}:{index:number|null;label?:string;edge:'left'|'right'}){
 return <div className={'sp-page'+(index===null?' sp-blank':'')} data-page={index??'blank'}>
  <span className="sp-page-edge">{edge==='left'?'LEFT / 左页':'RIGHT / 右页'}</span>
  <div className="sp-page-body"><span className="sp-folio">{index===null?'—':format(index)}</span><span className="sp-title" title={label}>{index===null?'补齐空白页':label||'正文页'}</span></div>
  <span className="sp-page-id">{index===null?'BLANK':`P / ${format(index)}`}</span>
 </div>
}
export function SignaturePair({pageCount=12,titles={},value,defaultValue={sheet:1,side:'front'},onChange,onResultChange,disabled=false,className='',style}:SignaturePairProps){
 const n=count(pageCount),sheets=Math.ceil(n/4)
 const [internal,setInternal]=useState(defaultValue)
 const selection=normalize(value??internal,sheets),result=getSheet(n,selection)
 const delivered=useRef<string|undefined>(undefined)
 useLayoutEffect(()=>{
  if(!onResultChange){delivered.current=undefined;return}
  const key=JSON.stringify(result)
  if(delivered.current!==key){delivered.current=key;onResultChange(result)}
 })
 useEffect(()=>{if(value===undefined&&n>0){setInternal(old=>{const next=normalize(old,sheets);return old.sheet===next.sheet&&old.side===next.side?old:next})}},[value,n,sheets])
 function select(next:SheetSelection){
  if(disabled||!result)return
  const x=getSheet(n,next)
  if(!x||x.sheet===selection.sheet&&x.side===selection.side)return
  if(value===undefined)setInternal({sheet:x.sheet,side:x.side})
  onChange?.(x)
 }
 if(!result)return <section className={'sp '+className} style={style}><p className="sp-empty" role="status">请提供 1–256 页的文档</p></section>
 return <section className={'sp '+className} style={style} aria-label="骑马订拼版预览">
  <header className="sp-head"><div><span className="sp-eyebrow">SADDLE-STITCH / 骑马订</span><h3>印张拼版</h3></div><div className="sp-meta"><b>{n}</b> 页 <span>·</span> <b>{sheets}</b> 张 {result.paddedCount>n&&<small>补 {result.paddedCount-n} 空白页</small>}</div></header>
  <div className="sp-sidebar">
   <div className="sp-sheet-selector">
    <button aria-label="上一印张" disabled={disabled||selection.sheet===1} onClick={()=>select({...selection,sheet:selection.sheet-1})}>‹</button>
    <label>印张 <select aria-label="选择印张" value={selection.sheet} disabled={disabled} onChange={e=>select({...selection,sheet:Number(e.target.value)})}>{Array.from({length:sheets},(_,i)=><option value={i+1} key={i}>{format(i+1)} / {format(sheets)}</option>)}</select></label>
    <button aria-label="下一印张" disabled={disabled||selection.sheet===sheets} onClick={()=>select({...selection,sheet:selection.sheet+1})}>›</button>
   </div>
   <div className="sp-sides" aria-label="印张面">{(['front','back'] as const).map(side=><button key={side} disabled={disabled} aria-pressed={selection.side===side} onClick={()=>select({...selection,side})}><i className={'sp-leaf sp-'+side} aria-hidden="true"/>{side==='front'?'正面':'反面'}</button>)}</div>
  </div>
  <div className="sp-proof">
   <div className="sp-ruler" aria-hidden="true"><span>左翻 / LTR</span><span>印张 {format(selection.sheet)} · {selection.side==='front'?'A':'B'} 面</span></div>
   <div className="sp-spread" data-side={selection.side} data-sheet={selection.sheet}>
    <Page index={result.left} label={result.left===null?undefined:titles?.[result.left]} edge="left"/>
    <div className="sp-fold" aria-hidden="true"/>
    <Page index={result.right} label={result.right===null?undefined:titles?.[result.right]} edge="right"/>
   </div>
   <div className="sp-caption" aria-hidden="true"><span>裁切边界</span><span>折线</span><span>裁切边界</span></div>
  </div>
  <footer className="sp-result" role="status" aria-live="polite"><span><i aria-hidden="true"/> 本面印刷页序</span><b>{result.left===null?'空白':format(result.left)} <em>／</em> {result.right===null?'空白':format(result.right)}</b></footer>
 </section>
}
