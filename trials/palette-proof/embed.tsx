import {PaletteProof} from "./PaletteProof"
import {defineWidget} from "../../components/shared/reuse"
defineWidget("md-palette-proof",PaletteProof,{onPreviewChange:"palette-proof-preview",onChange:"palette-proof-change"})
