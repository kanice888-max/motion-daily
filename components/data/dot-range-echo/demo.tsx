import {SpacePlanner, type SpacePlannerProps} from "./SpacePlanner"
import {mountExamples} from "../../shared/demo-shell"

const examples=[
  {
    "label": "云盘空间",
    "capacity": 100,
    "unit": "GB",
    "items": [
      {
        "id": "docs",
        "label": "工作文档",
        "size": 34,
        "locked": true
      },
      {
        "id": "video",
        "label": "录屏备份",
        "size": 26.5
      },
      {
        "id": "copy",
        "label": "重复文件",
        "size": 16
      },
      {
        "id": "bin",
        "label": "回收站",
        "size": 9.5
      }
    ]
  },
  {
    "label": "构建缓存",
    "capacity": 4096,
    "unit": "MB",
    "items": [
      {
        "id": "pkg",
        "label": "历史依赖",
        "size": 1330
      },
      {
        "id": "logs",
        "label": "任务日志",
        "size": 275
      },
      {
        "id": "prod",
        "label": "当前发行版本",
        "size": 840,
        "locked": true
      }
    ]
  }
] as Parameters<typeof SpacePlanner>[0][]
mountExamples<SpacePlannerProps>(SpacePlanner,examples)
