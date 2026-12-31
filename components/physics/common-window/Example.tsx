import {useState} from 'react'
import {CornerCut, cornerCutResult, type CutResult} from './CornerCut'

const settings = {"aspect":1.36} as const
const defaults={tl:18,tr:6,br:32,bl:0}
export default function Example(){
 const [result,setResult]=useState<CutResult>(()=>cornerCutResult(defaults,settings.aspect))
 return <div style={{display:'grid',gap:12,maxWidth:580}}>
   <CornerCut label="Corner chamfer" {...settings} value={result.corners} onChange={setResult}/>
   <div aria-label="Applied label" style={{width:120,aspectRatio:settings.aspect,clipPath:result.clipPath,background:'#b94222',color:'#fff',display:'grid',placeItems:'center',fontWeight:600}}>SPEC 04</div>
 </div>
}
