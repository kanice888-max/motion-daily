import {CropGate,type CropGateProps} from "./CropGate"
import {mountExamples} from "../../components/shared/demo-shell"
const photoBase=document.getElementById("demo")?.dataset.photoBase??"../../assets/photos/"
const examples:CropGateProps[]=[{"src": "harbor.webp", "alt": "A coral fishing boat in blue harbor water", "ratios": [{"id": "square", "label": "1:1", "ratio": 1}, {"id": "portrait", "label": "4:5", "ratio": 0.8}, {"id": "wide", "label": "16:9", "ratio": 1.7777777777777777}], "defaultValue": "portrait"}, {"src": "surf.webp", "alt": "航拍青绿色海面上的冲浪者", "ratios": [{"id": "square", "label": "方形", "ratio": 1}, {"id": "tall", "label": "竖版", "ratio": 0.6}, {"id": "landscape", "label": "横版", "ratio": 1.5}], "defaultValue": "square"}]
mountExamples(CropGate,examples.map(example=>({...example,src:photoBase+example.src})))
