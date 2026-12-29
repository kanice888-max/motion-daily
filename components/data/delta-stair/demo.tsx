import {mountExamples} from '../../shared/demo-shell'
import {DeltaStair} from './DeltaStair'
mountExamples(DeltaStair,[
  {label:'本周有效席位',start:48,unit:'席',items:[{id:'new',label:'新增',delta:18},{id:'lost',label:'流失',delta:-7},{id:'grow',label:'扩容',delta:9},{id:'back',label:'回退',delta:-6}]},
  {label:'项目工时',start:80,unit:'h',items:[{id:'design',label:'设计',delta:14},{id:'reuse',label:'复用',delta:-20},{id:'test',label:'测试',delta:8}]}
])
