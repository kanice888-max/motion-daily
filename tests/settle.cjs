const assert = require("node:assert/strict")

// Current demo: enabling failure simulation starts the failing attempt.
module.exports = async function checkSettle(page, base) {
  await page.goto(base + "muse-settle-button/")
  const demo = page.locator("#demo")
  const submit = demo.getByRole("button", { name: "发布更新", exact: true })
  const fail = demo.getByRole("switch", { name: "模拟失败" })
  const wait = state => demo.locator('[data-status="' + state + '"]').waitFor()
  await submit.click()
  await wait("loading")
  await wait("success")
  await fail.click()
  await wait("error")
  assert.equal(await fail.getAttribute("aria-checked"), "true")
  await fail.click()
  assert.equal(await fail.getAttribute("aria-checked"), "false")
  await demo.getByRole("button", { name: /重试/ }).click()
  await wait("success")
}
