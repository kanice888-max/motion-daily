import type {MosaicNode} from "./MosaicDive"
export const assets:MosaicNode={id:"assets",label:"Studio assets",children:[
 {id:"photo",label:"Photography",children:[{id:"raw",label:"RAW archive",value:250},{id:"selects",label:"Selects",value:120},{id:"exports",label:"Exports",value:90}]},
 {id:"motion",label:"Motion",children:[{id:"renders",label:"Renders",value:170},{id:"clips",label:"Clips",value:120}]},
 {id:"type",label:"Type",value:140},{id:"other",label:"Other",value:110}]}
export const budget:MosaicNode={id:"budget",label:"展览预算",children:[
 {id:"build",label:"制作",children:[{id:"print",label:"物料印刷",value:84},{id:"install",label:"安装搭建",value:66}]},
 {id:"space",label:"场地",children:[{id:"rent",label:"租金",value:58},{id:"lighting",label:"灯光",value:42}]},
 {id:"event",label:"活动",value:60},{id:"reserve",label:"预留",value:40}]}
