import assert from "node:assert/strict"
import test from "node:test"
import {validateCatalog} from "../scripts/catalog.mjs"

const entry = {slug:"sample", element:'<div><md-sample></md-sample></div>'}
const range = {key:"delay", type:"range", min:0, max:1, step:0.1, default:0.3}
function validate(fields, presets) {
  validateCatalog([{...entry, playground:{tag:"md-sample", fields, presets}}])
}

test("the same slug or tag cannot be shared by a trial and a published component", () => {
  assert.throws(() => validateCatalog([entry, {...entry, trial:true, element:"<md-other>"}]), /Duplicate slug/)
  assert.throws(() => validateCatalog([entry, {...entry, trial:true, slug:"other"}]), /Duplicate element/)
  assert.throws(() => validateCatalog([{...entry, slug:"docs", trial:true}]), /reserved slug/)
})

test("example markup and playground must identify the same custom element", () => {
  assert.throws(() => validateCatalog([{...entry, element:"<div></div>"}]), /missing lowercase/)
  assert.throws(() => validateCatalog([{...entry, playground:{tag:"md-other"}}]), /must match/)
})

test("defaults and presets respect field types, options, limits and keys", () => {
  const select = {key:"size", type:"select", options:{s:"Small", l:"Large"}, default:"s"}
  const text = {key:"name", type:"text", max:5, default:"Title"}
  validate([range, select, text], {fast:{delay:0.1, size:"l"}})
  assert.throws(() => validate([range, range]), /duplicate field/)
  assert.throws(() => validate([{...range, step:0}]), /invalid range/)
  assert.throws(() => validate([{...range, default:"0.3"}]), /invalid value/)
  assert.throws(() => validate([range], {slow:{delay:2}}), /slow: invalid value/)
  assert.throws(() => validate([select], {large:{size:"toString"}}), /invalid value/)
  assert.throws(() => validate([text], {long:{name:"Too long"}}), /invalid value/)
  assert.throws(() => validate([range], {bad:{missing:1}}), /unknown field/)
})
