import {SectionReader, type SectionReaderProps} from "./SectionReader"
import {mountExamples} from "../../shared/demo-shell"

const examples=[
  {
    "label": "展览参观指南",
    "items": [
      {
        "id": "time",
        "title": "开放时间",
        "text": "周二至周日 10:00–18:00 开放，17:30 停止入场。周一闭馆布展。\n周五夜场延长至 21:00，最后入场时间为 20:30。夜场与日场使用同一张门票。"
      },
      {
        "id": "entry",
        "title": "入馆方式",
        "text": "请从东门进入，在一层服务台出示预约二维码。多人同行可使用同一订单依次核验。\n有大件行李的观众，请先到入口右侧的寄存处办理寄存。无障碍电梯位于服务台旁。"
      },
      {
        "id": "tour",
        "title": "导览服务",
        "text": "每日 11:00 和 15:00 各有一场中文导览，约 45 分钟。请提前十分钟在中庭集合。\n自助语音导览可在各展厅入口扫码收听，请自备耳机。"
      }
    ]
  },
  {
    "label": "退换货说明",
    "items": [
      {
        "id": "apply",
        "title": "提交申请",
        "text": "在订单详情中选择要退回的商品和数量，填写原因。若有破损，请附上外包装和商品照片。"
      },
      {
        "id": "ship",
        "title": "寄回商品",
        "text": "请使用申请详情中显示的地址寄回商品，并在订单页填写运单号。请保留快递底单。"
      }
    ]
  }
] as Parameters<typeof SectionReader>[0][]
mountExamples<SectionReaderProps>(SectionReader,examples)
