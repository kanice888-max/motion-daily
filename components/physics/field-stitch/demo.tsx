import {FieldStitch} from './FieldStitch'
import {createRoot} from 'react-dom/client'
import {useState} from 'react'
const sources=[{id:'name',label:'full_name',detail:'Avery Chen'},{id:'company',label:'organization',detail:'Northline'},{id:'email',label:'email_addr',detail:'avery@example.test'},{id:'phone',label:'mobile',detail:'+1 555 0100'}]
const targets=[{id:'email',label:'Email address'},{id:'name',label:'Contact name'},{id:'phone',label:'Phone number'},{id:'company',label:'Company'}]
function Demo(){const [pairs,setPairs]=useState([{source:'name',target:'name'},{source:'email',target:'email'}]);return <FieldStitch sources={sources} targets={targets} value={pairs} onChange={setPairs} sourceLabel="CSV columns" targetLabel="Contact fields"/>}
createRoot(document.getElementById('demo')!).render(<Demo/>)
