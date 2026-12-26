import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { FoldTide, type FoldTideItem, type FoldTideProps } from "./FoldTide"

type Tuning = Partial<FoldTideProps>

const FAQ: FoldTideItem[] = [
  { id: "reset", title: "忘记密码了，怎么重置？", body: "在登录页点「忘记密码」，我们会把重置链接发到你的注册邮箱，链接 30 分钟内有效。如果一直没收到，先看垃圾邮件箱，再确认邮箱没有输错。" },
  { id: "invoice", title: "发票抬头写错了能改吗？", body: "开票后 7 天内可以在账单页自助修改抬头和税号，修改后旧发票自动作废。超过 7 天请联系支持，并附上订单号。" },
  { id: "export", title: "数据可以导出成什么格式？", body: "支持 CSV 和 JSON 两种格式，在设置 → 数据导出里选择范围后打包下载。导出文件保留 48 小时，过期需要重新生成。" },
  { id: "seat", title: "团队成员席位怎么计算？", body: "按当月实际活跃成员数计算，邀请未接受的不占席位。移除成员后，下个账单周期自动释放。" },
  { id: "sla", title: "服务不可用时有补偿吗？", body: "月度可用性低于 99.9% 时，按不可用时长比例抵扣下期费用，状态页会公布每月的统计结果。" },
]

const GYM: FoldTideItem[] = [
  { id: "yoga", title: "晨间瑜伽 · 周二四六 7:00", meta: "45 分钟", body: "适合所有水平，自带瑜伽垫。课程以呼吸和脊柱活动为主，结束前有十分钟冥想放松。" },
  { id: "hiit", title: "燃脂间歇 · 周一三五 19:30", meta: "30 分钟", body: "高强度间歇训练，心脏或膝盖不适请提前告知教练。课后提供拉伸区和免费毛巾。" },
  { id: "swim", title: "泳池开放时间", meta: "每日", body: "工作日 6:00–22:00，周末 8:00–21:00。儿童须有成人陪同，深水区需通过 200 米测试。" },
  { id: "freeze", title: "会员卡可以冻结吗？", meta: "暂停办理", body: "年卡每年可冻结两次，每次最长 30 天，在前台或小程序里申请，冻结期间不计入有效期。", disabled: true },
]

function Demo() {
  const [scene, setScene] = useState<"faq" | "gym">("faq")
  const [tuning, setTuning] = useState<Tuning>({})
  const [openIds, setOpenIds] = useState<string[]>(["reset"])
  const step = useRef(0)
  const tuningRef = useRef<Tuning>({})
  const items = scene === "faq" ? FAQ : GYM

  useEffect(() => {
    const el = document.getElementById("demo")
    if (!el) return
    const handler = (e: Event) => {
      const detail = ((e as CustomEvent<Tuning>).detail ?? {}) as Tuning
      const prev = tuningRef.current
      tuningRef.current = detail
      setTuning(detail)
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
      const enabled = items.filter(it => !it.disabled)
      const isMulti = detail.exclusive === false || (detail.exclusive as unknown) === "false"
      const prevMulti = prev.exclusive === false || (prev.exclusive as unknown) === "false"
      if (!isMulti && prevMulti) {
        // back to exclusive: converge immediately to the first open panel
        setOpenIds(ids => ids.slice(0, 1))
      } else if (isMulti && !prevMulti) {
        // demonstrate multi-open directly: two panels open at once
        setOpenIds(enabled.slice(0, 2).map(it => it.id))
      } else if (detail.duration !== (prev.duration ?? 420)) {
        // duration only shows during a fold: demonstrate one fold
        step.current = (step.current + 1) % enabled.length
        setOpenIds([enabled[step.current].id])
      }
      // tone changes only recolour; content stays put
    }
    el.addEventListener("md-preview", handler)
    return () => el.removeEventListener("md-preview", handler)
  }, [items])

  const chip = (active: boolean): CSSProperties => ({
    border: `1px solid ${active ? "#0f766e" : "rgba(14,58,52,.35)"}`,
    background: active ? "#0f766e" : "#eef4f2",
    color: active ? "#fff" : "#0e3a34",
    borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
  })

  return (
    <div style={{ fontFamily: "inherit", padding: 16, maxWidth: scene === "gym" ? 420 : 640, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button type="button" style={chip(scene === "faq")} onClick={() => { setScene("faq"); setOpenIds(["reset"]) }}>帮助中心</button>
        <button type="button" style={chip(scene === "gym")} onClick={() => { setScene("gym"); setOpenIds(["yoga"]) }}>健身房课程</button>
      </div>
      <FoldTide
        key={scene}
        items={items}
        label={scene === "faq" ? "虚构云服务帮助中心" : "虚构健身房课程说明"}
        openIds={openIds}
        onOpenChange={setOpenIds}
        exclusive={tuning.exclusive === undefined ? true : tuning.exclusive === true || (tuning.exclusive as unknown) === "true"}
        duration={tuning.duration}
        tone={tuning.tone ?? (scene === "gym" ? "ink" : "mist")}
      />
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
