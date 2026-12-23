import {TuckCard} from "./TuckCard"
import {mountExamples} from "../../components/shared/demo-shell"
const examples=[{"title": "Field notes", "description": "A little space for ideas."}, {"title": "Order #1088", "description": "Refund request resolved."}] as Parameters<typeof TuckCard>[0][]
mountExamples(TuckCard,examples)
