import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {CornerCut,cornerCutResult,type CutValue,type CutResult} from './CornerCut'
const initial={label:'Corner chamfer',aspect:1.36,defaultValue:{tl:18,tr:6,br:32,bl:0}}
function initialConfig(){
 try{const spec=JSON.parse(new URLSearchParams(location.hash.slice(1)).get('config')??'{}');const a=Number(spec.aspect);if(Number.isFinite(a)&&a>=.8&&a<=2)return {...initial,aspect:a}}catch{}
 return initial
}
function Demo(){
 const [config,setConfig]=useState(initialConfig),[result,setResult]=useState<CutResult>(()=>cornerCutResult(initial.defaultValue,initial.aspect))
 const [trial,setTrial]=useState<CutResult|null>(null)
 useEffect(()=>{const el=document.getElementById('demo')!;const update=(e:Event)=>{const settings=(e as CustomEvent).detail??{};setConfig(old=>({...old,...settings}));setTrial(null);if((e as any).replay)setResult(cornerCutResult(settings.defaultValue??initial.defaultValue,settings.aspect??initial.aspect))};el.addEventListener('md-preview',update);return()=>el.removeEventListener('md-preview',update)},[])
 const output=cornerCutResult((trial??result).corners,config.aspect)
 return <div style={{display:'grid',gridTemplateColumns:'minmax(0,1fr)',gap:12,justifyItems:'center',width:'100%',minWidth:0}}>
  <CornerCut {...config} value={result.corners} onPreview={setTrial} onChange={r=>{setResult(r);setTrial(null)}}/>
  <div style={{display:'flex',alignItems:'center',gap:16,maxWidth:580,minWidth:0,width:'100%',justifyContent:'space-between'}}>
    <span style={{fontSize:12,opacity:.72}}>应用到实际标签</span>
    <div aria-label="Applied label" style={{background:'#b94222',color:'#fff',height:58,aspectRatio:output.aspect,clipPath:output.clipPath,display:'grid',placeItems:'center',fontWeight:650,fontSize:12}}>SPEC 04</div>
  </div>
 </div>
}
createRoot(document.getElementById('demo')!).render(<Demo/>)
