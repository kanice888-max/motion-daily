import { MagnetButton } from "./MagnetButton"

const settings = {"strength":6,"tone":"paper"} as const

export default function Example() {
  return <MagnetButton {...settings}>预订首采茶</MagnetButton>
}
