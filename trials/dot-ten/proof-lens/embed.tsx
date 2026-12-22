import {ProofLens} from "./ProofLens"
import {defineWidget} from "../../../components/shared/reuse"
defineWidget("md-dot-proof-lens",ProofLens,{"onChange": "proof-change", "onSizeChange": "proof-size"})
