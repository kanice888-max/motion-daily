import {useLayoutEffect,useRef} from "react"
import {createRoot,type Root} from "react-dom/client"
import {PleatSplit,type PleatSplitProps} from "./PleatSplit"
type Props=Omit<PleatSplitProps,"leftContent"|"rightContent"|"onChange">
function NativePane({nodes}:{nodes:HTMLElement[]}){
 const ref=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{const el=ref.current;if(el)nodes.forEach(node=>el.append(node))},[nodes])
 return <div ref={ref} style={{height:"100%",minWidth:0}}/>
}
class PleatElement extends HTMLElement{
 static observedAttributes=["data-props","disabled"]
 private root?:Root;private mount?:HTMLElement;private left?:HTMLElement[];private right?:HTMLElement[];private custom?:Partial<Props>;private edition=0
 get props():Partial<Props>{if(this.custom)return this.custom;try{const value=JSON.parse(this.getAttribute("data-props")??"{}");return value&&typeof value==="object"?value:{}}catch{return {}}}
 set props(next:Partial<Props>){this.setProps(next,true)}
 setProps(next:Partial<Props>,reset=false){this.custom=next;if(reset)this.edition++;this.draw()}
 replay(){this.edition++;this.draw()}
 connectedCallback(){
  if(!this.mount){const nodes=Array.from(this.children) as HTMLElement[];this.left=nodes.filter(e=>e.getAttribute("slot")==="left");this.right=nodes.filter(e=>e.getAttribute("slot")==="right")
   this.mount=document.createElement("div");this.mount.style.height="100%";this.mount.style.minWidth="0";this.append(this.mount)}
  if(!this.root)this.root=createRoot(this.mount);this.draw()
 }
 disconnectedCallback(){this.root?.unmount();this.root=undefined}
 attributeChangedCallback(name:string){if(name==="data-props")this.custom=undefined;this.draw()}
 private draw(){this.root?.render(<PleatSplit key={this.edition} {...this.props} leftContent={<NativePane nodes={this.left??[]}/>} rightContent={<NativePane nodes={this.right??[]}/>} disabled={this.hasAttribute("disabled")||this.props.disabled} onChange={value=>this.dispatchEvent(new CustomEvent("pleat-change",{detail:{value},bubbles:true}))}/>)}
}
if(!customElements.get("md-pleat-split"))customElements.define("md-pleat-split",PleatElement)
