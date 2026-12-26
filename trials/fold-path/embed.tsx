import {FoldPath} from "./FoldPath"
import {defineWidget} from "../../components/shared/reuse"
defineWidget("md-fold-path",FoldPath,{onChange:"fold-path-change"})
import {FoldPathExample} from "./FoldPathExample"
defineWidget("md-fold-path-example",FoldPathExample,{})
