import {RouteFork,type RouteForkProps} from "./RouteFork"
import {mountExamples} from "../../shared/demo-shell"
const examples:RouteForkProps[]=[
 {label:"Delivery method",items:[{id:"standard",label:"Standard",detail:"3–5 business days · Free"},{id:"express",label:"Express",detail:"Next business day · $12"},{id:"pickup",label:"Collect in store",detail:"Ready within 2 hours"}],defaultValue:"express"},
 {label:"Publish environment",items:[{id:"dev",label:"Development",detail:"Only your team"},{id:"preview",label:"Preview",detail:"Shareable preview URL"},{id:"production",label:"Production",detail:"Public release",disabled:true}],defaultValue:"dev"}
]
mountExamples(RouteFork,examples)
