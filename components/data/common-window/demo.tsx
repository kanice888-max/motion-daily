import {createRoot} from 'react-dom/client'
import {useState} from 'react'
import {ReconcilePair,type LedgerPair} from './ReconcilePair'
export const left=[{id:'b08',label:'Northline Paper',reference:'12 Dec · B-008',amount:12800},{id:'b09',label:'Studio Transit',reference:'14 Dec · B-009',amount:4200},{id:'b10',label:'Aster Press',reference:'15 Dec · B-010',amount:9600}]
export const right=[{id:'r21',label:'Aster Press',reference:'R-021 · Print',amount:9600},{id:'r22',label:'Northline Paper',reference:'R-022 · Stock',amount:12800},{id:'r23',label:'Studio Transit',reference:'R-023 · Travel',amount:4100}]
function Demo(){const [value,setValue]=useState<LedgerPair[]>([])
return <ReconcilePair left={left} right={right} value={value} onChange={setValue}/>}
createRoot(document.getElementById('demo')!).render(<Demo/>)
