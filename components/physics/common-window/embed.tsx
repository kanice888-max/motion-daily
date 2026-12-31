import { CornerCut } from './CornerCut'
import { defineWidget } from '../../shared/reuse'
defineWidget('md-corner-cut',CornerCut,{onChange:'corner-cut-change',onPreview:'corner-cut-preview'},undefined,(_key,result)=>result)
