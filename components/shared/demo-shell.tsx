import {useState, type ComponentType} from "react"
import {createRoot} from "react-dom/client"

export function mountExamples<P extends object>(Component:ComponentType<P>, examples:readonly P[]){
  function Demo(){
    const [n,setN]=useState(0)
    return <div style={{width:"100%",display:"grid",gap:16,justifyItems:"center"}}>
      <Component key={n} {...examples[n]}/>
      <button type="button" aria-label="Switch example" data-example={n}
        onClick={()=>setN((n+1)%examples.length)}
        style={{font:"inherit",background:"transparent",color:"var(--site-ink,inherit)",border:"1px solid #969696",borderRadius:8,padding:"8px 12px"}}>
        {n===0?"Try different data":"Back to first example"}
      </button>
    </div>
  }
  createRoot(document.getElementById("demo")!).render(<Demo/>)
}
