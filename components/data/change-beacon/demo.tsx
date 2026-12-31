import {FlowWeave} from './FlowWeave'
import {mountExamples} from '../../shared/demo-shell'
const node=(id:string,label:string)=>({id,label})
const link=(id:string,source:string,target:string,value:number)=>({id,source,target,value})
mountExamples(FlowWeave,[
 {label:'订单来源 / 最终状态',sourceLabel:'订单渠道',targetLabel:'最终状态',unit:'单',sources:[node('search','自然搜索'),node('social','社交推荐'),node('email','邮件')],targets:[node('renew','已购买'),node('ask','已咨询'),node('exit','已离开')],links:[link('a','search','renew',320),link('b','search','ask',120),link('c','search','exit',40),link('d','social','renew',80),link('e','social','ask',180),link('f','social','exit',60),link('g','email','renew',130),link('h','email','exit',70)]},
 {label:'区域仓 / 调拨去向',sourceLabel:'始发仓',targetLabel:'到达仓',unit:'箱',sources:[node('a','North depot'),node('b','南区仓'),node('c','东区分拣中心')],targets:[node('x','城区门店'),node('y','Regional hub')],links:[link('1','a','x',60),link('2','a','y',190),link('3','b','x',200),link('4','b','y',50),link('5','c','x',60)]}
])
