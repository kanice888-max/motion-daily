import {Eye,EyeOff,Check,Copy} from "lucide-react"
import {useEffect, useEffectEvent, useRef, useState} from "react"
import {Glyph} from "../../shared/Glyph"
import "../../shared/controls.css"
import "./style.css"

export type PrivacyVeilProps = {
  label: string
  text: string
  inline?: boolean
  copyable?: boolean
  disabled?: boolean
  onChange?: (visible: boolean) => void
  onCopy?: (success: boolean) => void
}
export function PrivacyVeil({label,text="",inline=false,copyable=!inline,disabled=false,onChange,onCopy}: PrivacyVeilProps) {
  const [shown, setShown] = useState<string>()
  const [result, setResult] = useState("")
  const request = useRef(0)
  const visible = !!text && !disabled && shown === text
  function toggle(next:boolean) {
    request.current++
    setResult("")
    setShown(next ? text : undefined)
    onChange?.(next)
  }
  const close=useEffectEvent(()=>toggle(false))
  useEffect(()=>{
    if(shown === undefined) return
    if(!visible) {close();return}
    const hide = ()=>close()
    const leave = ()=>{if(document.hidden) hide()}
    window.addEventListener("blur",hide)
    document.addEventListener("visibilitychange",leave)
    return ()=>{
      window.removeEventListener("blur",hide)
      document.removeEventListener("visibilitychange",leave)
      request.current++
    }
  },[shown,visible])
  async function copy(){
    if(!visible || result==="复制中") return
    const id = ++request.current
    setResult("复制中")
    let ok = false
    try {await navigator.clipboard.writeText(text);ok=true} catch {}
    if(id !== request.current) return
    setResult(ok ? "已复制" : "请手动复制")
    onCopy?.(ok)
  }
  const Container=inline ? "span" : "section"
  return <Container className={inline ? "md-control md-veil md-veil-inline" : "md-control md-panel md-veil"} data-testid="privacy-veil" data-visible={visible}
    onKeyDown={e=>{if(e.key==="Escape" && visible) toggle(false)}}>
    {!inline && <div className="mc-title">{label}</div>}
    <span className="pv-strip">
      {visible ? <code>{text}</code> : text ? <span aria-label="内容已隐藏" role="img" className="pv-mask"/> : "暂无内容"}
    </span>
    <span className="pv-tools">
      <button type="button" disabled={disabled || !text} aria-label={inline ? (visible?"隐藏":"显示")+label : undefined} aria-pressed={visible} onClick={()=>toggle(!visible)}>
        <Glyph icon={visible?EyeOff:Eye}/>{!inline && (visible?"隐藏":"显示")}
      </button>
      {copyable && <button type="button" aria-label={visible && result || "复制"} disabled={!visible} aria-busy={result==="复制中"} onClick={copy}>
        <Glyph icon={result==="已复制"?Check:Copy}/><span role="status">{visible && result || "复制"}</span>
      </button>}
    </span>
  </Container>
}
