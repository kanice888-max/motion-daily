import {createRoot} from 'react-dom/client'
import {SignaturePair} from './SignaturePair'
createRoot(document.querySelector('#demo')!).render(<SignaturePair pageCount={10} titles={{1:'FIELD NOTES / 封面',2:'目录',9:'出版信息',10:'后记'}}/>)
