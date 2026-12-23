import {PleatSplit,type PleatSplitProps} from "./PleatSplit"
import {mountExamples} from "../../components/shared/demo-shell"
const base=document.getElementById("demo")?.dataset.photoBase??"../../assets/photos/"
const examples:PleatSplitProps[]=[
 {left:{title:"Harbor",src:base+"harbor.webp",alt:"Red boat in a blue harbor"},right:{title:"Low tide",text:"A weathered red boat drifts alongside the quay. The morning light fractures into copper across the water."},defaultValue:44},
 {left:{title:"编辑区",text:"独立内容面板，可随拖动调整宽度。"},right:{title:"检查器",text:"参数面板随宽度变化，内容保留。"},defaultValue:64}
]
mountExamples(PleatSplit,examples)
