import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type PointerEvent,type KeyboardEvent} from "react"
import "./gradient-inlay.css"
export type Stop={id:string;position:number;color:string}
export interface GradientInlayProps{stops?:Stop[]|string;value?:Stop[];onChange?:(value:Stop[])=>void;mode?:"blend"|"bands";disabled?:boolean;label?:string;style?:CSSProperties;className?:string}
const hex=/^#[0-9a-f]{6}$/i, clamp=(n:number,a:number,b:number)=>Math.min(b,Math.max(a,n)), fallback:Stop[]=[{id:"start",position:0,color:"#DCE5D5"},{id:"end",position:100,color:"#314A48"}]
function validStops(input?:Stop[]|string):Stop[]{
 const list=typeof input==="string"?input.split(/\r?\n/).map((line,i)=>{const [pos,c]=line.trim().split(/\s*\|\s*/);return {id:"s"+i,position:Number(pos),color:c}}):Array.isArray(input)?input:[]
 const ids=new Set<string>(),valid=list.filter(s=>s&&typeof s.id==="string"&&s.id.trim()&&Number.isFinite(s.position)&&hex.test(s.color)&&!ids.has(s.id)&&ids.add(s.id)).map(s=>({...s,color:s.color.toUpperCase(),position:clamp(Math.round(s.position),0,100)})).sort((a,b)=>a.position-b.position)
 return valid
}
export function normalize(input?:Stop[]|string):Stop[]{
 const valid=validStops(input);if(valid.length<2)return fallback.map(s=>({...s}))
 const trimmed=valid.length>6?[...valid.slice(0,5),valid[valid.length-1]]:valid
 trimmed[0]={...trimmed[0],position:0};trimmed[trimmed.length-1]={...trimmed[trimmed.length-1],position:100}
 for(let i=1;i<trimmed.length-1;i++)trimmed[i]={...trimmed[i],position:clamp(trimmed[i].position,trimmed[i-1].position+1,100-(trimmed.length-1-i))}
 return trimmed
}
export function gradientCSS(stops:Stop[],mode:"blend"|"bands"="blend"){
 const colors=stops.map((s,i)=>{
  if(mode!=="bands")return s.color+" "+s.position+"%"
  const left=i===0?0:(stops[i-1].position+s.position)/2,right=i===stops.length-1?100:(s.position+stops[i+1].position)/2
  return s.color+" "+left+"% "+right+"%"
 })
 return "linear-gradient(90deg in srgb, "+colors.join(", ")+")"
}
function mix(stops:Stop[],p:number,mode:"blend"|"bands"){
 if(mode==="bands")return stops.reduce((best,s)=>Math.abs(s.position-p)<=Math.abs(best.position-p)?s:best).color
 const i=Math.max(0,stops.findIndex(s=>s.position>=p)-1),a=stops[i],b=stops[i+1]??a,t=clamp((p-a.position)/Math.max(1,b.position-a.position),0,1)
 return "#"+[1,3,5].map(k=>Math.round(parseInt(a.color.slice(k,k+2),16)*(1-t)+parseInt(b.color.slice(k,k+2),16)*t).toString(16).padStart(2,"0")).join("").toUpperCase()
}
type Drag={id:string;pointer:number;start:Stop[];next:Stop[];node:HTMLButtonElement;x:number;offset:number;changed:boolean}
function Edit({value,label,disabled,onCommit,type}:{value:string;label:string;disabled:boolean;onCommit:(value:string)=>void;type?:"text"|"number"}){
 const [text,setText]=useState(value);const cancelled=useRef(false);useEffect(()=>setText(value),[value])
 return <input aria-label={label} className="gi-edit" type={type??"text"} inputMode={type==="number"?"numeric":"text"} disabled={disabled} value={text} onChange={e=>setText(e.currentTarget.value)} onBlur={()=>{if(!cancelled.current)onCommit(text);cancelled.current=false;setText(value)}} onKeyDown={e=>{if(e.key==="Enter"){e.currentTarget.blur()}else if(e.key==="Escape"){cancelled.current=true;setText(value);e.currentTarget.blur()}}}/>
}
export function GradientInlay({stops,value,onChange,mode="blend",disabled=false,label="渐变色标",style,className=""}:GradientInlayProps){
 const invalid=(value!==undefined?validStops(value).length<2:stops!==undefined&&validStops(stops).length<2)
 const seed=JSON.stringify(normalize(stops)),external=value===undefined?null:JSON.stringify(normalize(value))
 const [internal,setInternal]=useState<Stop[]>(()=>JSON.parse(seed)),[selected,setSelected]=useState<string>(""),[draft,setDraft]=useState<Stop[]|null>(null),[width,setWidth]=useState(260)
 const actual=external===null?internal:JSON.parse(external) as Stop[],list=draft??actual,chosen=list.find(s=>s.id===selected)??list[Math.min(1,list.length-1)],idx=list.findIndex(s=>s.id===chosen.id),endpoint=idx===0||idx===list.length-1
 const track=useRef<HTMLButtonElement>(null),drag=useRef<Drag|null>(null),serial=useRef(0),lastConfig=useRef(seed),lastExternal=useRef(external)
 const pending=useRef(actual);pending.current=actual
 function end(cancel=false){const d=drag.current;if(!d)return;drag.current=null;setDraft(null);if(d.node.hasPointerCapture(d.pointer))d.node.releasePointerCapture(d.pointer);if(!cancel&&d.changed)commit(d.next)}
 useLayoutEffect(()=>{if(seed!==lastConfig.current||external!==lastExternal.current||disabled){end(true);if(seed!==lastConfig.current&&external===null)setInternal(JSON.parse(seed));lastConfig.current=seed;lastExternal.current=external}},[seed,external,disabled])
 useLayoutEffect(()=>{if(!track.current)return;const observer=new ResizeObserver(e=>setWidth(e[0].contentRect.width));observer.observe(track.current);return()=>observer.disconnect()},[])
 useEffect(()=>{const cancel=()=>end(true),hidden=()=>{if(document.hidden)cancel()};window.addEventListener("blur",cancel);document.addEventListener("visibilitychange",hidden);return()=>{window.removeEventListener("blur",cancel);document.removeEventListener("visibilitychange",hidden);if(drag.current){const d=drag.current;drag.current=null;if(d.node.hasPointerCapture(d.pointer))d.node.releasePointerCapture(d.pointer)}}},[])
 function commit(next:Stop[]){if(disabled||JSON.stringify(next)===JSON.stringify(pending.current))return;if(value===undefined){pending.current=next;setInternal(next)}onChange?.(next)}
 function move(source:Stop[],id:string,p:number){const i=source.findIndex(s=>s.id===id);if(i<=0||i>=source.length-1)return source;const position=clamp(Math.round(p),source[i-1].position+1,source[i+1].position-1);return source.map(s=>s.id===id?{...s,position}:s)}
 function place(p:number){if(disabled||list.length>=6)return;const v=clamp(Math.round(p),1,99);if(list.some(s=>Math.abs(s.position-v)<1)){setSelected(list.find(s=>s.position===v)!.id);return}let id:string;do{id="new"+(++serial.current)}while(list.some(s=>s.id===id));const next=[...actual,{id,position:v,color:mix(actual,v,mode)}].sort((a,b)=>a.position-b.position);setSelected(id);commit(next)}
 function addInGap(){let pair=0;for(let i=1;i<list.length-1;i++)if(list[i+1].position-list[i].position>list[pair+1].position-list[pair].position)pair=i;place((list[pair].position+list[pair+1].position)/2)}
 function onDown(e:PointerEvent<HTMLButtonElement>,s:Stop){if(disabled||!e.isPrimary||e.button!==0||drag.current)return;setSelected(s.id);const i=list.findIndex(x=>x.id===s.id);if(i===0||i===list.length-1)return;const rect=track.current!.getBoundingClientRect(),offset=e.clientX-(rect.left+rect.width*s.position/100);e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:s.id,pointer:e.pointerId,start:actual,next:actual,node:e.currentTarget,x:e.clientX,offset,changed:false}}
 function onMove(e:PointerEvent<HTMLButtonElement>){const d=drag.current;if(!d||d.pointer!==e.pointerId)return;if(Math.abs(e.clientX-d.x)<2&&!d.changed)return;const r=track.current!.getBoundingClientRect();if(r.width<=0)return;d.next=move(d.start,d.id,(e.clientX-d.offset-r.left)/r.width*100);d.changed=JSON.stringify(d.next)!==JSON.stringify(d.start);setDraft(d.next)}
 function keyboard(e:KeyboardEvent<HTMLButtonElement>,s:Stop){if(e.key==="Escape"){end(true);return}if(disabled)return;const i=list.findIndex(x=>x.id===s.id),lo=i>0?list[i-1].position+1:0,hi=i<list.length-1?list[i+1].position-1:100;let p=s.position;if(e.key==="ArrowLeft"||e.key==="ArrowDown")p-=e.shiftKey?5:1;else if(e.key==="ArrowRight"||e.key==="ArrowUp")p+=e.shiftKey?5:1;else if(e.key==="Home")p=lo;else if(e.key==="End")p=hi;else return;e.preventDefault();setSelected(s.id);if(!drag.current)commit(move(actual,s.id,p))}
 const laneEnds:number[]=[];const lanes=list.map(s=>{let lane=laneEnds.findIndex(x=>s.position/100*width-x>=45);if(lane===-1)lane=laneEnds.length;laneEnds[lane]=s.position/100*width;return lane})
 function color(c:string){if(!disabled&&hex.test(c.trim()))commit(actual.map(s=>s.id===chosen.id?{...s,color:c.trim().toUpperCase()}:s))}
 return <section className={"gi-root "+className} style={style} data-count={list.length} data-mode={mode} data-selected={chosen.id} data-position={chosen.position} data-stops={JSON.stringify(list)} aria-label={label}>
 <header className="gi-header"><strong>{label}</strong><span className="gi-add-group"><span>{list.length} / 6</span><button className="gi-add" type="button" aria-label="新增色标" title="新增色标" disabled={disabled||list.length>=6} onClick={addInGap}>+</button></span></header>
 {invalid&&<p className="gi-invalid" role="status">至少需要两个有效色标，当前显示默认色带。</p>}
 <div className="gi-stage"><button className="gi-gradient" type="button" ref={track} disabled={disabled||list.length>=6} aria-label="点击色带插入色标，键盘添加到最大空隙" style={{background:gradientCSS(list,mode)}} onClick={e=>{const r=e.currentTarget.getBoundingClientRect();if(e.detail===0){addInGap()}else place((e.clientX-r.left)/r.width*100)}}/>
 <div className="gi-rail" style={{height:Math.max(1,laneEnds.length)*46+11}}>
 {list.map((s,i)=><span key={"pin-"+s.id} className="gi-pin" aria-hidden="true" data-active={chosen.id===s.id} style={{left:s.position+"%",height:(lanes[i]*46+10)+"px"}}/>)}
 {list.map((s,i)=><button key={s.id} type="button" className="gi-marker" aria-label={s.position+"% "+s.color+" 色标"} aria-pressed={chosen.id===s.id} disabled={disabled} data-id={s.id} data-position={s.position} style={{left:s.position+"%",top:lanes[i]*46+10,"--gi-stop":s.color} as CSSProperties} onPointerDown={e=>onDown(e,s)} onPointerMove={onMove} onPointerUp={e=>{if(drag.current?.pointer===e.pointerId)end()}} onPointerCancel={()=>end(true)} onLostPointerCapture={()=>end(true)} onClick={()=>setSelected(s.id)} onFocus={()=>setSelected(s.id)} onKeyDown={e=>keyboard(e,s)}><span className="gi-mark-color"/></button>)}
 </div></div>
 <div className="gi-editor">
 <label className="gi-color"><input aria-label="选择颜色" type="color" value={chosen.color} disabled={disabled} onChange={e=>color(e.currentTarget.value)}/></label>
 <Edit key={"hex"+chosen.id} value={chosen.color} label="十六进制色值" disabled={disabled} onCommit={color}/>
 <div className="gi-pos"><Edit key={chosen.id} value={String(chosen.position)} label="色标位置" disabled={disabled||endpoint} type="number" onCommit={v=>{if(v.trim()&&Number.isFinite(Number(v)))commit(move(actual,chosen.id,Number(v)))}}/><span>%</span></div>
 <button type="button" className="gi-remove" aria-label="移除色标" title="移除色标" disabled={disabled||endpoint} onClick={()=>{setSelected(actual[Math.max(0,idx-1)].id);commit(actual.filter(s=>s.id!==chosen.id))}}><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 7h10m-8 0 1-2h4l1 2M8 9l1 10h6l1-10M11 11v5m2-5v5"/></svg></button>
 </div>
 </section>
}
