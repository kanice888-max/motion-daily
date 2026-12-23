import type {LucideIcon} from "lucide-react"

// Callers import just the icons they render so unused shapes stay out of embed.js.
export function Glyph({icon:Icon,size=19}:{icon:LucideIcon;size?:number}){
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" focusable="false"/>
}
