import {useLayoutEffect,useRef,useState} from "react"
import {FoldPath,type PathItem} from "./FoldPath"
import "./example.css"

const items:PathItem[]=[{id:"home",label:"Workspace"},{id:"studio",label:"Studio"},{id:"library",label:"Design library"},{id:"foundations",label:"Foundations"},{id:"type",label:"Typography"},{id:"scale",label:"Type scale"}]
const last=items.at(-1)!.id
// The host, not the reusable breadcrumb, owns forward navigation and its example data.
export function FoldPathExample(){
 const [value,setValue]=useState(last)
 const index=items.findIndex(item=>item.id===value)
 const next=items[index+1]
 const host=useRef<HTMLDivElement>(null),restoreFocus=useRef(false)
 function forward(id:string){restoreFocus.current=id===last;setValue(id)}
 useLayoutEffect(()=>{if(restoreFocus.current){restoreFocus.current=false;host.current?.querySelector<HTMLElement>('button[aria-expanded], [aria-current="page"]')?.focus({preventScroll:true})}},[value])
 return <div ref={host} className="md-fp-example">
  <FoldPath items={items} value={value} maxVisible={5} onChange={setValue}/>
  <div className="md-fp-example-actions">
   {next&&<><button type="button" className="md-fp-example-next" onClick={()=>forward(next.id)}>进入 {next.label}<span aria-hidden="true"> →</span></button><button type="button" onClick={()=>forward(last)}>恢复完整路径</button></>}
  </div>
 </div>
}
