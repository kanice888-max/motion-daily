import {test} from "node:test"
import assert from "node:assert/strict"
import {validateFields} from "../playground.mjs"

test("conditional fields, replay and reduced motion settings", () => {
  const delay={key:"delay",type:"range",label:"ms",min:200,max:2400,step:100,default:900}
  const mode={key:"mode",type:"select",label:"模式",options:{a:"甲",b:"乙"},default:"a"}
  const check=(fields,values={})=>validateFields({slug:"example",playground:{
    component:"Example", files:["Example.tsx","style.css"], fields, presets:{test:values}
  }})
  check([delay,mode],{delay:700})
  const replay=(replayWhen,respectReducedMotion)=>validateFields({slug:"replay",playground:{component:"Example",files:["Example.tsx","style.css"],fields:[delay,mode],presets:{},replayWhen,respectReducedMotion}})
  replay({mode:"a"},true)
  assert.throws(()=>replay({mode:"bad"},true),/replayWhen/)
  assert.throws(()=>replay({mode:"a"},"yes"),/respectReducedMotion/)
  check([{...delay,enabledWhen:{mode:"a"}},mode])
  assert.throws(()=>check([{...delay,enabledWhen:{mode:"bad"}},mode]),/enabledWhen/)
  assert.throws(()=>check([{...delay,enabledWhen:{delay:900}},mode]),/enabledWhen/)
})
