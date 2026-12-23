import {ParagraphLoom} from "./ParagraphLoom"
import {mountExamples} from "../../../components/shared/demo-shell"
const examples=[{"tokens": [{"text": "Make", "kind": "bold"}, {"text": "room", "kind": "bold"}, {"text": "for", "kind": "italic"}, {"text": "what", "kind": "italic"}, {"text": "matters.", "kind": "italic"}], "defaultValue": 23}, {"tokens": [{"text": "Type", "kind": "bold"}, {"text": "needs", "kind": "bold"}, {"text": "room", "kind": "italic"}, {"text": "to", "kind": "italic"}, {"text": "breathe.", "kind": "italic"}], "defaultValue": 20}] as Parameters<typeof ParagraphLoom>[0][]
mountExamples(ParagraphLoom,examples)
