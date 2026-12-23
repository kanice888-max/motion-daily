import {useState,useId,useEffect,type CSSProperties} from "react"
import "./margin-note.css"
export type MarginNoteProps={title?:string;text?:string;note?:string;noteLabel?:string;open?:boolean;defaultOpen?:boolean;disabled?:boolean;onChange?:(open:boolean)=>void;className?:string;style?:CSSProperties}
export function MarginNote({title="",text="",note="",noteLabel="Note",open,defaultOpen=false,disabled,onChange,className="",style}:MarginNoteProps){
 const [local,set]=useState(defaultOpen),hasNote=Boolean(note.trim()),visible=hasNote&&(open??local),id=useId()
 useEffect(()=>{if(!hasNote)set(false)},[hasNote])
 return <article className={"md-margin-note "+className} style={style} data-open={visible}><div className="mn-shell">
 <div className="mn-main">{title&&<h3>{title}</h3>}{text&&<p>{text}</p>}<button aria-expanded={visible} aria-controls={id} disabled={disabled||!hasNote} onClick={()=>{if(open===undefined)set(!visible);onChange?.(!visible)}}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="M11 2v18M2 11h18M4.6 4.6l12.8 12.8M17.4 4.6 4.6 17.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>{noteLabel||"Note"}</button></div>
 <div id={id} className="mn-gutter" inert={!visible}><div className="mn-reveal"><div className="mn-paper"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26"><path d="M5 3v15h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg><p>{note}</p></div></div></div></div></article>
}
