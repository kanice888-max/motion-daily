import {useState} from "react"
import "./bridge-test.css"
export interface BridgeTestProps {label?:string}
export function BridgeTest({label="Bridge test"}:BridgeTestProps){const [on,setOn]=useState(false);return <button type="button" className="md-btest" aria-pressed={on} onClick={()=>setOn(!on)}>{label}: {on?"On":"Off"}</button>}