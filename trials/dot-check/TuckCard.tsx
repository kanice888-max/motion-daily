import {useState,useId,useRef,type CSSProperties,type PointerEvent,type KeyboardEvent} from "react"
import "./tuck.css"

export interface TuckCardProps {
  title?:string
  description?:string
  initialArchived?:boolean
  onChange?:(archived:boolean)=>void
}

const travel=126
const clamp=(x:number)=>Math.max(0,Math.min(travel,x))
type Drag={id:number;start:number;origin:number;position:number;moved:boolean}

/** The note retains its size and identity throughout a reversible filing gesture. */
export function TuckCard({title="Field notes",description="A little space for ideas.",initialArchived=false,onChange}:TuckCardProps){
  const [archived,setArchived]=useState(initialArchived)
  const [offset,setOffset]=useState<number|null>(null)
  const drag=useRef<Drag|null>(null)
  const statusId=useId()
  const position=offset??(archived?travel:0)
  const ready=position>=travel*.55
  const dragging=offset!==null
  const change=(next:boolean)=>{
    if(next!==archived){setArchived(next);onChange?.(next)}
    setOffset(null)
  }
  function begin(e:PointerEvent<HTMLDivElement>){
    if(e.button!==0||drag.current)return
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
  const style={"--tuck-y":position+"px","--tuck-travel":travel+"px"} as CSSProperties
  return <section className="md-tuck" data-archived={archived} data-dragging={dragging} data-ready={ready} style={style} aria-label="Archive a note">
    <div className="md-tuck-top"><span><i className="md-tuck-square"/> NOTES / 01</span><span className="md-tuck-state"><i/>{archived?"FILED":"INBOX"}</span></div>
    <div className="md-tuck-stage">
      <div className="md-tuck-placeholder" aria-hidden="true"><div className="md-tuck-check">✓</div><strong>Inbox cleared.</strong><span>Your note is one pull away.</span></div>
      <div className="md-tuck-pocket" aria-hidden="true"><div className="md-tuck-slot"/></div>
      <div className="md-tuck-card" role="button" tabIndex={0} aria-label={(archived?"Pull note out: ":"Tuck note in: ")+title} aria-describedby={statusId}
        onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel}
        onLostPointerCapture={()=>{if(drag.current)cancel()}} onKeyDown={key}>
        <div className="md-tuck-paperhead"><span className="md-tuck-papericon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 3h9l4 4v14H6zM15 3v5h4M9 12h7M9 16h5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/></svg></span><strong title={title}>{title}</strong><span className="md-tuck-grip" aria-hidden="true"><i/><i/><i/></span></div>
        <div className="md-tuck-note">
          <span className="md-tuck-kicker">WORKING NOTE</span>
          <p>{description}</p>
          <div className="md-tuck-lines" aria-hidden="true"><i/><i/><i/></div>
        </div>
      </div>
      <div className="md-tuck-pocket-front" aria-hidden="true">
        <div className="md-tuck-pocket-label"><span className="md-tuck-foldericon"><svg viewBox="0 0 24 24" fill="none"><path d="M3 7h7l2 2h9v10H3zM3 7V5h7l2 2h8v2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg></span><div><strong>Archive</strong><small>FILE / A</small></div></div>
        <span className="md-tuck-pocket-count" aria-hidden="true">{archived?"01":"00"}</span>
      </div>
      {dragging&&<div className="md-tuck-drop" aria-hidden="true">{archived?(position<=travel*.42?"RELEASE TO RESTORE":"PULL UP"):(ready?"RELEASE TO FILE":"DRAG DOWN")}</div>}
    </div>
    <div className="md-tuck-controls">
      <div id={statusId} role="status" aria-live="polite"><strong>{archived?"Note tucked away.":"Ready to tuck."}</strong><span>{archived?"Pull the tab to restore.":"Drag the note down to file."}</span></div>
      <button type="button" onClick={()=>change(!archived)} aria-describedby={statusId}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d={archived?"M12 20V4m-5 5 5-5 5 5":"M12 4v16m-5-5 5 5 5-5"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>{archived?"Restore":"Archive"}
      </button>
    </div>
  </section>
}
