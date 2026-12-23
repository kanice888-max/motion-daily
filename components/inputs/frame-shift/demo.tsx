import {TimeSlots, type TimeSlotsProps} from "./TimeSlots"
import {mountExamples} from "../../shared/demo-shell"

const examples=[
  {
    "label": "预约设计咨询 · 30 分钟",
    "defaultValue": "a1",
    "items": [
      {
        "id": "a",
        "label": "周一 12/28",
        "slots": [
          {
            "id": "a0",
            "label": "09:00",
            "disabled": true
          },
          {
            "id": "a1",
            "label": "10:30"
          },
          {
            "id": "a2",
            "label": "11:00"
          },
          {
            "id": "a3",
            "label": "13:30"
          },
          {
            "id": "a4",
            "label": "14:00",
            "disabled": true
          },
          {
            "id": "a5",
            "label": "16:30"
          }
        ]
      },
      {
        "id": "b",
        "label": "周二 12/29",
        "slots": [
          {
            "id": "b0",
            "label": "09:00"
          },
          {
            "id": "b1",
            "label": "10:30"
          },
          {
            "id": "b2",
            "label": "11:00",
            "disabled": true
          },
          {
            "id": "b3",
            "label": "13:30"
          },
          {
            "id": "b4",
            "label": "14:00"
          },
          {
            "id": "b5",
            "label": "16:30"
          }
        ]
      },
      {
        "id": "c",
        "label": "周三 12/30",
        "slots": [
          {
            "id": "c0",
            "label": "09:00"
          },
          {
            "id": "c1",
            "label": "10:30",
            "disabled": true
          },
          {
            "id": "c2",
            "label": "11:00"
          },
          {
            "id": "c3",
            "label": "13:30",
            "disabled": true
          },
          {
            "id": "c4",
            "label": "14:00",
            "disabled": true
          },
          {
            "id": "c5",
            "label": "16:30"
          }
        ]
      }
    ]
  },
  {
    "label": "生鲜配送",
    "items": [
      {
        "id": "today",
        "label": "今天",
        "slots": [
          {
            "id": "pm",
            "label": "14–16 时"
          },
          {
            "id": "eve",
            "label": "18–20 时",
            "disabled": true
          }
        ]
      },
      {
        "id": "tomorrow",
        "label": "明天",
        "slots": [
          {
            "id": "am",
            "label": "9–11 时"
          },
          {
            "id": "noon",
            "label": "11–13 时"
          }
        ]
      }
    ]
  }
] as Parameters<typeof TimeSlots>[0][]
mountExamples<TimeSlotsProps>(TimeSlots,examples)
