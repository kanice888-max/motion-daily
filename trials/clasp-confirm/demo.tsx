import { useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import { ClaspConfirm, type ClaspStatus } from "./ClaspConfirm"

const THEMES: Record<string, CSSProperties> = {
  light: {},
  dark: {
    "--md-cc-bg": "#1c1c21",
    "--md-cc-fg": "#f4f4f5",
    "--md-cc-border": "rgba(255,255,255,0.16)",
    "--md-cc-tooth": "rgba(255,255,255,0.22)",
    "--md-cc-done-bg": "#f4f4f5",
    "--md-cc-done-fg": "#18181b",
  } as CSSProperties,
}

const pill = (active: boolean): CSSProperties => ({
  appearance: "none",
  border: "1px solid rgba(127,127,127,0.3)",
  background: active ? "#18181b" : "transparent",
  color: active ? "#fff" : "inherit",
  borderRadius: 8,
  padding: "5px 10px",
  fontSize: 12,
  cursor: "pointer",
})

function Demo() {
  const [scene, setScene] = useState<"delete" | "publish">("delete")
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [status,setStatus]=useState<ClaspStatus>("idle")
  const [log, setLog] = useState("按住按钮感受 72% 棘齿卡顿与后果揭示，松手可回弹取消。")

  return (
    <div style={{ width: "100%", maxWidth: 460, display: "grid", gap: 18, justifyItems: "center", ...THEMES[theme] }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        <button type="button" style={pill(scene === "delete")} onClick={() => {setScene("delete");setStatus("idle")}}>场景 A：删除工作区</button>
        <button type="button" style={pill(scene === "publish")} onClick={() => {setScene("publish");setStatus("idle")}}>场景 B：群发通知</button>
        <button type="button" style={pill(theme === "dark")} onClick={() => setTheme(t => (t === "light" ? "dark" : "light"))}>
          {theme === "dark" ? "暗色变量" : "浅色变量"}
        </button>
      </div>

      {scene === "delete" ? (
        <ClaspConfirm
          key="delete"
          status={status}
          pendingLabel="等待宿主处理…"
          errorLabel="删除失败，按住重试"
          label="按住删除工作区"
          holdingLabel="继续按住合拢"
          thresholdLabel="将把 18 个项目移入回收站"
          doneLabel="已放入回收站"
          undoDuration={4000}
          undoLabel="撤销"
          tone="danger"
          onConfirm={() => {setStatus("pending");setLog("已收到删除请求，等待业务结果")}}
          onCancel={() => setLog("已触发 onCancel：未过棘齿，弹簧回弹取消")}
          onUndo={() => {setStatus("idle");setLog("示例宿主已恢复工作区")}}
        />
      ) : (
        <ClaspConfirm
          key="publish"
          status={status}
          pendingLabel="等待发送结果…"
          errorLabel="发送失败，按住重试"
          label="按住群发给 1,280 人"
          holdingLabel="继续按住解锁"
          thresholdLabel="松手取消，合拢立即发送"
          doneLabel="已提交发送队列"
          holdDuration={1000}
          detentAt={0.68}
          undoDuration={3500}
          undoLabel="撤回"
          tone="primary"
          onConfirm={() => {setStatus("pending");setLog("已收到发送请求，等待业务结果")}}
          onCancel={() => setLog("已触发 onCancel：已拦截误发")}
          onUndo={() => {setStatus("idle");setLog("示例宿主已撤回未发送队列")}}
        />
      )}

      <div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"center"}}>
        <button type="button" style={pill(false)} disabled={status!=="pending"} onClick={()=>{setStatus("success");setLog("示例宿主返回成功，可撤销")}}>宿主返回成功</button>
        <button type="button" style={pill(false)} disabled={status!=="pending"} onClick={()=>{setStatus("error");setLog("示例宿主返回失败，可重新确认")}}>宿主返回失败</button>
        <button type="button" style={pill(false)} onClick={()=>{setStatus("idle");setLog("示例宿主重置")}}>重置</button>
      </div>
      <div style={{ fontSize: 12.5, opacity: 0.72, textAlign: "center", minHeight: 20 }}>{log}</div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
