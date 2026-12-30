import {CommonWindow} from './CommonWindow'
import {mountExamples} from '../../shared/demo-shell'
mountExamples(CommonWindow,[
  {participants:[{id:'design',label:'设计',free:[{start:540,end:690}]},{id:'pm',label:'产品',free:[{start:570,end:720}]},{id:'eng',label:'研发',free:[{start:600,end:690}]}],rangeStart:540,rangeEnd:720,step:30,duration:60,defaultValue:600},
  {label:'评审空档',participants:[{id:'a',label:'甲方',free:[{start:780,end:900},{start:930,end:1020}]},{id:'b',label:'制作',free:[{start:810,end:960}]}],rangeStart:780,rangeEnd:1020,step:30,duration:30,defaultValue:810}
])
