import {useRef,type CSSProperties,type PointerEvent as PE,type KeyboardEvent as KE} from "react"
export const clamp=(n:number,min=0,max=1)=>Math.max(min,Math.min(max,n))
export const style=(v:Record<string,string|number>)=>v as CSSProperties
export function keyMove(e:KE,fn:(dx:number,dy:number)=>void,step=1){
 const directions:Record<string,[number,number]>={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}
 if(directions[e.key]){e.preventDefault();fn(...directions[e.key])}
}
export function usePlane(change:(x:number,y:number,e:PE<HTMLElement>)=>void,finish?:()=>void){
 const active=useRef<number|null>(null)
 const update=(e:PE<HTMLElement>)=>{const box=e.currentTarget.getBoundingClientRect();change(clamp((e.clientX-box.left)/box.width),clamp((e.clientY-box.top)/box.height),e)}
 return {onPointerDown:(e:PE<HTMLElement>)=>{if(e.button!==0)return;e.preventDefault();active.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);update(e)},onPointerMove:(e:PE<HTMLElement>)=>{if(active.current===e.pointerId)update(e)},onPointerUp:(e:PE<HTMLElement>)=>{if(active.current===e.pointerId){active.current=null;finish?.()}},onPointerCancel:()=>{active.current=null;finish?.()}}
}

// Native touch click can be suppressed immediately after a captured drag. A
// short touch release supplies the same activation; suppress its paired click.
export function TapButton({onActivate,children,...props}:Omit<React.ButtonHTMLAttributes<HTMLButtonElement>,"onClick">&{onActivate:()=>void}){
 const press=useRef<{x:number;y:number;id:number}|null>(null),stamp=useRef(-1000)
 return <button {...props} onPointerDown={e=>{if(e.pointerType==="touch")press.current={x:e.clientX,y:e.clientY,id:e.pointerId}}}
 onPointerUp={e=>{const p=press.current;press.current=null;if(e.pointerType==="touch"&&p?.id===e.pointerId&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<10&&!props.disabled){stamp.current=performance.now();onActivate()}}}
 onPointerCancel={()=>{press.current=null}} onClick={e=>{if(e.detail!==0&&performance.now()-stamp.current<400)return;onActivate()}}>{children}</button>
}
