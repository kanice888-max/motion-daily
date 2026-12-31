import {createRoot, type Root} from 'react-dom/client'
import {SignaturePair,type SignaturePairProps,type SheetResult} from './SignaturePair'

/** Expose actual rendered result separately from user-selection requests. */
class SignaturePairElement extends HTMLElement{
 static observedAttributes=['data-props','disabled']
 private root?:Root
 private custom?:Partial<SignaturePairProps>
 private edition=0
 private latest:SheetResult|null=null
 get props():Partial<SignaturePairProps>{
  if(this.custom)return this.custom
  try{const p=JSON.parse(this.getAttribute('data-props')??'{}');return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{return {}}
 }
 set props(p:Partial<SignaturePairProps>){this.setProps(p,true)}
 /** Current committed view, even for listeners attached after the initial event. */
 get result(){return this.latest?{...this.latest}:null}
 setProps(p:Partial<SignaturePairProps>,reset=false){this.custom=p;if(reset)this.edition++;this.draw()}
 replay(){this.edition++;this.draw()}
 connectedCallback(){if(!this.root)this.root=createRoot(this);this.draw()}
 disconnectedCallback(){this.root?.unmount();this.root=undefined;this.latest=null}
 attributeChangedCallback(name:string){if(name==='data-props')this.custom=undefined;this.draw()}
 private draw(){
  this.root?.render(<SignaturePair key={this.edition} {...this.props} disabled={this.hasAttribute('disabled')||!!this.props.disabled}
   onChange={result=>this.dispatchEvent(new CustomEvent('md-change',{detail:result,bubbles:true}))}
   onResultChange={result=>{this.latest=result?{...result}:null;this.dispatchEvent(new CustomEvent('md-result-change',{detail:result,bubbles:true}))}}/>)
 }
}
if(!customElements.get('md-signature-pair'))customElements.define('md-signature-pair',SignaturePairElement)
