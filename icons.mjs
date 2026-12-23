// Render the site icons at build time. Portable pages need neither a CDN nor a client-side icon loader.
import {createElement} from "react"
import {renderToStaticMarkup} from "react-dom/server"
import {readFile} from "node:fs/promises"
import {createRequire} from "node:module"
import {dirname,join} from "node:path"
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Copy, Download, Link2,
  Moon, Play, RotateCcw, RotateCw, Search, Star, Sun, X,
} from "lucide-react"

const require=createRequire(import.meta.url)
const dir=dirname(require.resolve("lucide-react/package.json"))
export const iconLicense=await readFile(join(dir,"LICENSE"),"utf8")
const icons={ArrowDown,ArrowRight,ArrowUp,ArrowUpRight,Copy,Download,Link2,
  Moon,Play,RotateCcw,RotateCw,Search,Star,Sun,X}
export function icon(name,size=18){
  const Icon=icons[name]
  if(!Icon)throw new Error("Unknown site icon "+name)
  return renderToStaticMarkup(createElement(Icon,{
    size,strokeWidth:1.8,"aria-hidden":true,focusable:"false",
    ...(name==="Play"?{fill:"currentColor"}:{})
  }))
}
