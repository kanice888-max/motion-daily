import {PleatSplit,type PleatSplitProps} from "./PleatSplit"
import {mountExamples} from "../../components/shared/demo-shell"
const base=document.getElementById("demo")?.dataset.photoBase??"../../assets/photos/"
const surface={height:"100%",minHeight:120,boxSizing:"border-box" as const}
const examples:PleatSplitProps[]=[
 {leftContent:<div style={{...surface,background:"#e9e8df",border:"1px solid #d3d4cb",borderRadius:3}}/>,rightContent:<div style={{...surface,background:"#dfe8e2",border:"1px solid #ccd5cb",borderRadius:3}}/>,defaultValue:44,style:{height:"clamp(160px,32vw,270px)"}},
 {leftContent:<img style={{display:"block",width:"100%",height:"100%",objectFit:"cover"}} src={base+"harbor.webp"} alt="红色木船"/>,rightContent:<article style={{padding:12,font:"inherit"}}><strong>编辑区</strong><p>宿主任意内容可继续阅读与滚动。</p></article>,defaultValue:56,style:{height:200}}
]
mountExamples(PleatSplit,examples)
