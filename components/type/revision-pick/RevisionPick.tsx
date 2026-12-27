import {useId,useLayoutEffect,useMemo,useRef,useState,type CSSProperties} from "react"
import "./revision-pick.css"
export type RevisionValue="original"|"revision"
export interface RevisionPickProps {
 original:string
 revision:string
 value?:RevisionValue
 defaultValue?:RevisionValue
 onChange?:(value:RevisionValue)=>void
 disabled?:boolean
 label?:string
 originalLabel?:string
 revisionLabel?:string
 emptyLabel?:string
 limitedLabel?:string
 className?:string
 style?:CSSProperties
}
const normalize=(v:unknown):RevisionValue=>v==="original"?"original":"revision"
const safe=(t:unknown)=>typeof t==="string"?t:""
export type RevisionRun={text:string;changed:boolean}
export function revisionDiff(before:string,after:string):{runs:[RevisionRun[],RevisionRun[]];limited:boolean}{
 const tokenize=(s:string)=>typeof Intl.Segmenter==="function"?Array.from(new Intl.Segmenter(undefined,{granularity:"word"}).segment(s),x=>x.segment):s.match(/\s+|[\p{L}\p{N}\p{M}]+|[^\s]/gu)??[]
 const a=tokenize(before),b=tokenize(after),left:RevisionRun[]=[],right:RevisionRun[]=[]
 const append=(runs:RevisionRun[],text:string,changed:boolean)=>{if(!text)return;const last=runs.at(-1);if(last?.changed===changed)last.text+=text;else runs.push({text,changed})}
 let start=0,end=0
 while(start<a.length&&start<b.length&&a[start]===b[start])start++
 while(end<a.length-start&&end<b.length-start&&a[a.length-1-end]===b[b.length-1-end])end++
 append(left,a.slice(0,start).join(""),false);append(right,b.slice(0,start).join(""),false)
 const x=a.slice(start,a.length-end),y=b.slice(start,b.length-end),width=y.length+1
 // This control compares phrases, not whole documents. Limit quadratic work.
 // Very long unrelated inputs remain readable; never falsely underline an uncertain interior.
 const limited=(x.length+1)*width>1000000
 if(!limited){
  const table=new Uint32Array((x.length+1)*width)
  for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)table[i*width+j]=x[i]===y[j]?1+table[(i+1)*width+j+1]:Math.max(table[(i+1)*width+j],table[i*width+j+1])
  let i=0,j=0
  while(i<x.length||j<y.length){
   if(i<x.length&&j<y.length&&x[i]===y[j]){append(left,x[i++],false);append(right,y[j++],false)}
   else if(j>=y.length||(i<x.length&&table[(i+1)*width+j]>=table[i*width+j+1]))append(left,x[i++],true)
   else append(right,y[j++],true)
  }
 }else{append(left,x.join(""),false);append(right,y.join(""),false)}
 if(end){append(left,a.slice(-end).join(""),false);append(right,b.slice(-end).join(""),false)}
 return {runs:[left,right],limited}
}
export function RevisionPick({original,revision,value,defaultValue="revision",onChange,disabled=false,label="选择修订版本",originalLabel="原稿",revisionLabel="修订",emptyLabel="空文本",limitedLabel="长文本仅对照，不标记差异",className="",style}:RevisionPickProps){
 const [own,setOwn]=useState(()=>normalize(defaultValue)),current=normalize(value??own),name=useId()
 const group=useRef<HTMLDivElement>(null),first=useRef<HTMLLabelElement>(null),second=useRef<HTMLLabelElement>(null),marker=useRef<HTMLSpanElement>(null)
 const mounted=useRef(false)
 const selectionRef=useRef(current);selectionRef.current=current
 const choose=(next:RevisionValue)=>{if(disabled||next===(value===undefined?selectionRef.current:current))return;if(value===undefined){selectionRef.current=next;setOwn(next)}onChange?.(next)}
 useLayoutEffect(()=>{
  const g=group.current,a=first.current,b=second.current,m=marker.current
  if(!g||!a||!b||!m)return
  const update=()=>{const row=current==="original"?a:b;m.style.setProperty("--rp-y",`${row.offsetTop}px`);m.style.setProperty("--rp-h",`${row.offsetHeight}px`)}
  if(!mounted.current){m.style.transition="none";update();void m.offsetHeight;m.style.removeProperty("transition");mounted.current=true}else update()
  const ro=new ResizeObserver(update);ro.observe(g);ro.observe(a);ro.observe(b);return()=>ro.disconnect()
 },[current])
 const texts=[safe(original),safe(revision)]
 const {runs:fragments,limited}=useMemo(()=>revisionDiff(texts[0],texts[1]),[texts[0],texts[1]])
 return <div className={`rp-control ${className}`} style={style} role="radiogroup" aria-label={label} aria-describedby={limited?name+"-limit":undefined} aria-disabled={disabled||undefined} ref={group} data-disabled={disabled||undefined}>
  <span className="rp-rail" aria-hidden="true"><span className="rp-marker" ref={marker}/></span>
  {(["original","revision"] as const).map((key,i)=>{
   const selected=current===key
   return <label key={key} ref={i===0?first:second} className="rp-row" data-selected={selected}>
    <input className="rp-input" type="radio" name={name} value={key} checked={selected} disabled={disabled} onChange={()=>choose(key)}/>
    <span className="rp-caption">{i===0?originalLabel:revisionLabel}</span>
    <span className="rp-text">{texts[i]?fragments[i].map((run,index)=>run.changed?<span key={index} className="rp-change">{run.text}</span>:<span key={index}>{run.text}</span>):<span className="rp-empty">{emptyLabel}</span>}</span>
    <span className="rp-indicator" aria-hidden="true"><svg width="17" height="17" viewBox="0 0 20 20" fill="none"><path d="m5 10 3.4 3.4L15 6.7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
   </label>
  })}
  {limited&&<span id={name+"-limit"} className="rp-limit">{limitedLabel}</span>}
 </div>
}
export default RevisionPick
