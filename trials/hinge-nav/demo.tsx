import {HingeNav,type HingeNavProps} from "./HingeNav"
import {mountExamples} from "../../components/shared/demo-shell"
const examples:HingeNavProps[]=[{"label": "Workspace", "items": [{"id": "desk", "label": "Studio"}, {"id": "work", "label": "Projects"}, {"id": " archive", "label": "Archive"}], "defaultValue": "desk", "defaultOpen": true}, {"label": "帮助文档", "items": [{"id": "intro", "label": "入门指南"}, {"id": "api", "label": "接口与配置说明"}, {"id": "legacy", "label": "旧版本（停用）", "disabled": true}], "defaultValue": "api"}]
mountExamples(HingeNav,examples)
