import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {StepRelay,type StepRelayProps} from './StepRelay'
function Demo(){const [config,setConfig]=useState<StepRelayProps>({defaultValue:3,min:1,max:99,unit:'件'}),[edition,setEdition]=useState(0)
useEffect(()=>{const node=document.getElementById('demo')!;const f=(e:Event)=>{const ev=e as CustomEvent<StepRelayProps>&{replay?:boolean};setConfig(ev.detail);if(ev.replay)setEdition(x=>x+1)};node.addEventListener('md-preview',f);return()=>node.removeEventListener('md-preview',f)},[])
return <StepRelay key={edition} {...config}/>}
createRoot(document.getElementById('demo')!).render(<Demo/>)
