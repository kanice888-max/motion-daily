import {FieldStitch} from './FieldStitch'
import {defineWidget} from '../../shared/reuse'
defineWidget('md-field-stitch',FieldStitch,{onChange:'field-map-change'},undefined,(_,value)=>value)
