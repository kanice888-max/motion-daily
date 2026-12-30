import { ParticleType } from "./ParticleType"

const settings = {"text":"页面走丢了","scheme":"ink","scatter":120,"spring":6,"dotSize":1.8,"height":150} as const

export default function Example() {
  return (
    <ParticleType
      {...settings}
      onBurst={origin => console.log("burst at", origin.x, origin.y)}
    />
  )
}
