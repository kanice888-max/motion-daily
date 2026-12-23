import {Upload,X} from "lucide-react"
import {useLayoutEffect, useRef, useState} from "react"
import {Glyph} from "../../shared/Glyph"
import "../../shared/controls.css"
import "./style.css"

export type ImageDropProps = {
  label: string
  maxBytes?: number
  disabled?: boolean
  value?: File | null
  defaultValue?: File | null
  onChange?: (file: File | null) => void
  onError?: (message: string) => void
}
export function ImageDrop({label, maxBytes=5242880, disabled, value, defaultValue=null, onChange, onError}: ImageDropProps) {
  const [local,setLocal] = useState(defaultValue)
  const file = value === undefined ? local : value
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const request = useRef(0)
  const [preview,setPreview] = useState("")
  const [over,setOver] = useState(false)
  const [message,setMessage] = useState("")

  useLayoutEffect(()=>{
    setMessage("")
    setOver(false)
    return ()=>{request.current++}
  },[file,disabled,maxBytes])
  useLayoutEffect(()=>{
    const url = file ? URL.createObjectURL(file) : ""
    setPreview(url)
    return ()=>{if(url) URL.revokeObjectURL(url)}
  },[file])

  function commit(next: File|null) {
    request.current++
    setMessage("")
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  async function choose(files: File[]) {
    if(disabled || !files.length) return
    const id = ++request.current
    function reject(reason:string) {setMessage(reason);onError?.(reason)}
    if(files.length !== 1) return reject("请一次选择一张图片")
    const next = files[0]
    if(!["image/jpeg","image/png","image/webp"].includes(next.type)) return reject("请选择 JPG、PNG 或 WebP 图片")
    if(next.size > maxBytes) return reject("图片超过大小限制，请重新选择")
    const url = URL.createObjectURL(next)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
    } catch {
      if(id === request.current) reject("无法读取图片，请更换文件")
      return
    } finally {URL.revokeObjectURL(url)}
    if(id === request.current) commit(next)
  }
  return <section className="md-control md-panel md-image-drop" data-testid="image-drop" data-over={over}
    onDragOver={e=>{e.preventDefault(); if(!disabled) setOver(true)}}
    onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null)) setOver(false)}}
    onDrop={e=>{e.preventDefault();setOver(false);void choose(Array.from(e.dataTransfer.files))}}>
    <input ref={input} type="file" hidden disabled={disabled} accept="image/jpeg,image/png,image/webp"
      onChange={e=>{const files=Array.from(e.target.files??[]);e.target.value="";void choose(files)}}/>
    <div className="mc-title">{label}</div>
    <button type="button" ref={trigger} className="id-target" disabled={disabled} onClick={()=>input.current?.click()}>
      {file && preview ? <img src={preview} alt="图片预览"/> :
        <span className="id-stack" aria-hidden="true"><i/><i/><i><Glyph icon={Upload} size={28}/></i></span>}
      <strong>{file ? "更换图片" : over ? "松开以预览" : "选择或拖入图片"}</strong>
      <span className="mc-note">JPG · PNG · WebP　≤ {Number((maxBytes/1048576).toPrecision(3))} MB</span>
    </button>
    {file && <div className="id-file"><span>{file.name}<small> · {Math.ceil(file.size/1024)} KB</small></span>
      <button className="mc-icon" type="button" aria-label="移除图片" disabled={disabled}
        onClick={()=>{commit(null);trigger.current?.focus()}}><Glyph icon={X}/></button></div>}
    {message && <div role="alert">{message}</div>}
  </section>
}
