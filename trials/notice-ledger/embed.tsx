import {createRoot,type Root} from "react-dom/client"
import {NoticeLedger,type NoticeItem} from "./NoticeLedger"
class NoticeElement extends HTMLElement{
 static observedAttributes=["items","label","empty-text","expanded","disabled"]
 private root?:Root
 private data?:NoticeItem[]
 private open?:boolean
 get items():NoticeItem[]{if(this.data)return this.data;try{const v=JSON.parse(this.getAttribute("items")??"[]");return Array.isArray(v)?v.filter(x=>x&&typeof x.id==="string"&&typeof x.title==="string"):[]}catch{return []}}
 set items(v:NoticeItem[]){this.data=v;this.renderLedger()}
 attributeChangedCallback(name:string){if(name==="items")this.data=undefined;if(name==="expanded")this.open=undefined;this.renderLedger()}
 connectedCallback(){if(!this.root){if(Object.prototype.hasOwnProperty.call(this,"items")){const v=(this as any).items;delete (this as any).items;this.items=v}this.root=createRoot(this)}this.renderLedger()}
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
 private renderLedger(){this.root?.render(<NoticeLedger items={this.items} label={this.getAttribute("label")??"Notifications"} emptyText={this.getAttribute("empty-text")??undefined} expanded={this.open??this.hasAttribute("expanded")} disabled={this.hasAttribute("disabled")} onExpandedChange={next=>{if(this.dispatchEvent(new CustomEvent("notice-expand",{detail:{expanded:next},bubbles:true,cancelable:true}))){this.open=next;this.renderLedger()}}} onDismiss={id=>{if(this.dispatchEvent(new CustomEvent("notice-dismiss",{detail:{id},bubbles:true,cancelable:true}))){this.data=this.items.filter(x=>x.id!==id);this.renderLedger()}}}/>)}
}
if(!customElements.get("md-notice-ledger"))customElements.define("md-notice-ledger",NoticeElement)
