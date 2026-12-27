import {useRef,useState,type ComponentType,type SetStateAction} from "react"
import {createRoot,type Root} from "react-dom/client"
export function useValue<T>(value:T|undefined,defaultValue:T,onChange?:(next:T)=>void){
 const [internal,setInternal]=useState(defaultValue),current=value??internal,ref=useRef(current)
 ref.current=current
 const set=(next:SetStateAction<T>)=>{const n=typeof next==="function"?(next as (p:T)=>T)(ref.current):next;ref.current=n;if(value===undefined)setInternal(n);onChange?.(n)}
 return [current,set] as const
}
export function defineWidget<P extends object>(tag:string,Component:ComponentType<P>,events:Record<string,string>,legacy?:(e:HTMLElement)=>Partial<P>,detail?:(key:string,value:unknown)=>unknown){
 class Widget extends HTMLElement{
  static observedAttributes=["data-props","label","value","title","description","ratio","archived","disabled"]
  private root?:Root;private custom?:Partial<P>;private edition=0
  get props():Partial<P>{if(this.custom)return this.custom;try{const p=JSON.parse(this.getAttribute("data-props")??"{}");return p&&typeof p==="object"&&!Array.isArray(p)?p:{}}catch{return {}}}
  set props(p:Partial<P>){this.setProps(p,true)}
  setProps(p:Partial<P>,reset=false){this.custom=p;if(reset)this.edition++;this.draw()}
  replay(){this.edition++;this.draw()}
  // Separately bundled React runtimes can start useId at the same value.
  connectedCallback(){if(!this.root)this.root=createRoot(this,{identifierPrefix:tag+"-"});this.draw()}
  disconnectedCallback(){this.root?.unmount();this.root=undefined}
  attributeChangedCallback(name:string){if(name==="data-props")this.custom=undefined;this.draw()}
  private draw(){const callbacks=Object.fromEntries(Object.entries(events).map(([key,name])=>[key,(value:unknown)=>this.dispatchEvent(new CustomEvent(name,{detail:detail?detail(key,value):{value},bubbles:true}))]));this.root?.render(<Component key={this.edition} {...{...this.props,...(legacy?.(this)??{}),...callbacks, ...(this.hasAttribute("disabled")?{disabled:true}:{})} as P}/>)}
 }
 if(!customElements.get(tag))customElements.define(tag,Widget)
}
