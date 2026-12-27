import { AvatarStack } from "./AvatarStack"

const content = [
  { id: "lin", name: "林小满", presence: "online" },
  { id: "zhou", name: "周亦舟", presence: "online" },
  { id: "shen", name: "沈亦安", presence: "busy" },
  { id: "wu", name: "吴桐", presence: "away" },
  { id: "he", name: "何青禾", presence: "online" },
  { id: "su", name: "苏蔓" },
  { id: "tang", name: "唐梨" },
  { id: "gu", name: "顾遥" },
] as const

const settings = {"overlap":12,"size":40,"max":5,"tone":"warm"} as const

export default function Example() {
  return <AvatarStack {...settings} items={[...content]} />
}
