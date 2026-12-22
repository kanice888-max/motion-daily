import {createRoot,type Root} from "react-dom/client"
import {BalanceRail,type Allocation} from "./BalanceRail"
class BalanceElement extends HTMLElement{
 static observedAttributes=["items","value","label","unit","step","disabled"]
 private root?:Root;private data?:Allocation[];private amounts?:number[]
 private parse<T>(name:string):T[]{try{const x=JSON.parse(this.getAttribute(name)??"[]");return Array.isArray(x)?x:[]}catch{return []}}
 get items(){return this.data??this.parse<Allocation>("items").filter(x=>x&&typeof x.id==="string"&&typeof x.label==="string")}
 set items(v:Allocation[]){this.data=v;this.renderRail()}
 get value(){return this.amounts??this.parse<number>("value")}
 set value(v:number[]){this.amounts=v;this.renderRail()}
 attributeChangedCallback(name:string){if(name==="items")this.data=undefined;if(name==="value")this.amounts=undefined;this.renderRail()}
 connectedCallback(){if(!this.root){for(const key of ["items","value"] as const)if(Object.prototype.hasOwnProperty.call(this,key)){const v=(this as any)[key];delete (this as any)[key];(this as any)[key]=v}this.root=createRoot(this)}this.renderRail()}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
 private renderRail(){this.root?.render(<BalanceRail items={this.items} value={this.value} label={this.getAttribute("label")??"Allocation"} unit={this.getAttribute("unit")??""} step={Number(this.getAttribute("step")??1)} disabled={this.hasAttribute("disabled")} onChange={next=>{if(this.dispatchEvent(new CustomEvent("balance-change",{detail:{value:next},bubbles:true,cancelable:true}))){this.amounts=next;this.renderRail()}}} onCommit={next=>this.dispatchEvent(new CustomEvent("balance-commit",{detail:{value:next},bubbles:true}))}/>)}
}
if(!customElements.get("md-balance-rail"))customElements.define("md-balance-rail",BalanceElement)
