import {PrivacyVeil} from "./PrivacyVeil"
import {defineWidget} from "../../shared/reuse"

defineWidget("md-privacy-veil", PrivacyVeil, {"onChange":"privacy-veil-change","onCopy":"privacy-veil-copy"})
