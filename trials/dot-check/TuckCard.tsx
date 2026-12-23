import {ArrowUp,ArrowDown} from "lucide-react"
import {useState,useId,useRef,type CSSProperties,type PointerEvent,type KeyboardEvent} from "react"
import "./tuck.css"
import {useValue} from "../../components/shared/reuse"

export interface TuckCardProps {
  title?:string
  description?:string
  initialArchived?:boolean
  archived?:boolean
  disabled?:boolean
  onChange?:(archived:boolean)=>void
}

const travel=126
const clamp=(x:number)=>Math.max(0,Math.min(travel,x))
type Drag={id:number;start:number;origin:number;position:number;moved:boolean}

/** The note retains its size and identity throughout a reversible filing gesture. */
export function TuckCard({title="",description="",initialArchived=false,archived:controlled,disabled=false,onChange}:TuckCardProps){
  const [archived,setArchived]=useValue(controlled,initialArchived,onChange)
  const [offset,setOffset]=useState<number|null>(null)
  const drag=useRef<Drag|null>(null)
  const statusId=useId(),noteId=useId()
  const noteTitle=title.trim()||"Untitled note"
  const buttonTouch=useRef<{id:number;x:number;y:number}|null>(null)
  const touchStamp=useRef(-1000)
  const position=offset??(archived?travel:0)
  const ready=position>=travel*.55
  const dragging=offset!==null
  const change=(next:boolean)=>{
    if(disabled)return;if(next!==archived)setArchived(next)
    setOffset(null)
  }
  function begin(e:PointerEvent<HTMLDivElement>){
    if(disabled||e.button!==0||drag.current)return
    e.preventDefault();e.currentTarget.focus({preventScroll:true})
    const css=getComputedStyle(e.currentTarget).transform
    const origin=css==="none"?position:new DOMMatrixReadOnly(css).m42
    drag.current={id:e.pointerId,start:e.clientY,origin,position:origin,moved:false}
    e.currentTarget.setPointerCapture(e.pointerId);setOffset(origin)
  }
  function move(e:PointerEvent<HTMLDivElement>){
    const d=drag.current;if(!d||d.id!==e.pointerId)return
    const dy=e.clientY-d.start
    d.moved ||= Math.abs(dy)>5
    d.position=clamp(d.origin+dy)
    setOffset(d.position)
  }
  function end(e:PointerEvent<HTMLDivElement>){
    const d=drag.current;if(!d||d.id!==e.pointerId)return
    drag.current=null
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
    // A deliberate drag settles to the nearest side of a small hysteresis band.
    // A tap is equivalent to the explicit Archive/Restore button.
    change(d.moved?(archived?d.position>travel*.42:d.position>=travel*.55):!archived)
  }
  function cancel(){drag.current=null;setOffset(null)}
  function key(e:KeyboardEvent<HTMLDivElement>){
    if(e.key==="Enter"||e.key===" "){e.preventDefault();change(!archived)}
    if(e.key==="ArrowDown"){e.preventDefault();change(true)}
    if(e.key==="ArrowUp"){e.preventDefault();change(false)}
  }
  const style={"--tuck-y":position+"px","--tuck-travel":travel+"px","--tuck-progress":position/travel} as CSSProperties
  return <section className="md-tuck" data-archived={archived} data-dragging={dragging} data-ready={ready} style={style} aria-label="Archive a note">
    <div className="md-tuck-stage">
      <div className="md-tuck-placeholder" aria-hidden="true"><strong>Filed.</strong><span>Pull the tab up to restore.</span></div>
      <div className="md-tuck-pocket" aria-hidden="true"><div className="md-tuck-slot"/></div>
      <div className="md-tuck-card" role="button" tabIndex={disabled?-1:0} aria-disabled={disabled} aria-label={(archived?"Pull note out: ":"Tuck note in: ")+noteTitle} aria-describedby={statusId+" "+noteId}
        onDragStart={e=>e.preventDefault()} onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel}
        onLostPointerCapture={()=>{if(drag.current)cancel()}} onBlur={()=>{if(drag.current)cancel()}} onKeyDown={key}>
        <div className="md-tuck-paperhead"><strong title={noteTitle}>{noteTitle}</strong><span className="md-tuck-grip" aria-hidden="true"><i/><i/><i/><i/></span></div>
        <div className="md-tuck-note"><p id={noteId} title={description}>{description.trim()||"Empty note"}</p></div>
      </div>
      <button type="button" className="md-tuck-pocket-front" disabled={disabled} aria-label={archived?"Restore":"Archive"} aria-describedby={statusId}
        onPointerDown={e=>{if(e.pointerType==="touch")buttonTouch.current={id:e.pointerId,x:e.clientX,y:e.clientY}}}
        onPointerUp={e=>{const p=buttonTouch.current;buttonTouch.current=null;if(e.pointerType==="touch"&&p?.id===e.pointerId&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<10){touchStamp.current=performance.now();change(!archived)}}}
        onPointerCancel={()=>{buttonTouch.current=null}} onClick={e=>{if(e.detail&&performance.now()-touchStamp.current<450)return;change(!archived)}}>
        <span className="md-tuck-pocket-label"><span className="md-tuck-foldericon" aria-hidden="true">{archived?<ArrowUp size={18}/>:<ArrowDown size={18}/>}</span><strong>{archived?"Restore":"Archive"}</strong></span>
        <span className="md-tuck-pocket-count" aria-hidden="true">{archived?"01":"00"}</span>
      </button>
      {dragging&&<div className="md-tuck-drop" aria-hidden="true">{archived?(position<=travel*.42?"RELEASE TO RESTORE":"PULL UP"):(ready?"RELEASE TO FILE":"DRAG DOWN")}</div>}
    </div>
    <span id={statusId} className="md-tuck-sr" role="status">{archived?"Note filed. Pull the visible tab or activate Restore.":"Note in inbox. Drag down or activate Archive."}</span>
  </section>
}
