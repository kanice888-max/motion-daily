import {ChromaLoupe,type ChromaLoupeProps} from "./ChromaLoupe"
import {mountExamples} from "../../components/shared/demo-shell"
const photoBase=document.getElementById("demo")?.dataset.photoBase??"../../assets/photos/"
const examples:ChromaLoupeProps[]=[
 {src:photoBase+"citrus.webp",alt:"Citrus fruit and colorful coastal light",defaultPoint:{x:.326,y:.534}},
 {src:photoBase+"harbor.webp",alt:"Harbor and coral fishing boat",defaultPoint:{x:.48,y:.54}},
]
mountExamples(ChromaLoupe,examples)
