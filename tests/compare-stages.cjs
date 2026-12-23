// Run against a build before and after a component or shared style change.
const { chromium } = require('playwright')
const { preview } = require('vite')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const mode = process.argv[2]
assert(['before', 'after'].includes(mode))
const dir = path.resolve('node_modules/.review', mode)
fs.mkdirSync(dir, {recursive: true})

async function run() {
  const server = await preview({preview: {host: '127.0.0.1', port: 0}})
  let browser
  try {
    browser = await chromium.launch({channel: 'msedge'})
    const base = server.resolvedUrls.local[0]
    const page = await browser.newPage()
    page.setDefaultTimeout(5000)
    for (const width of [1440, 360]) {
      await page.setViewportSize({width, height: 960})
      for (const row of require('../catalog.json').filter(x => x.replaces || x.slug === 'muse-settle-button')) {
        await page.goto(base + row.slug + '/')
        const target = page.locator('#demo')
        await target.locator(':scope > *').first().waitFor()
        await target.scrollIntoViewIfNeeded()
        const save = async name => {
          const data = await target.screenshot({path: path.join(dir, width+'-'+row.slug+'-'+name+'.png')})
          const old = path.join(dir, '../before', width+'-'+row.slug+'-'+name+'.png')
          if (mode === 'after' && name === 'initial' && fs.existsSync(old))
            console.log(width, row.title, data.equals(fs.readFileSync(old)) ? 'identical' : 'review')
        }
        await save('initial')
        if (row.slug === 'muse-settle-button') {
          if (mode === 'after') await page.getByText('场景与测试', {exact:true}).click()
          await target.getByRole('button', {name:'发布更新'}).click()
        } else if (row.slug === 'dot-light-rake') {
          await target.getByRole('button', {name:'显示'}).click()
        } else if (row.slug === 'dot-range-echo') {
          await target.getByRole('checkbox', {name:/录屏备份/}).click()
        } else continue
        await save('motion')
        await page.waitForTimeout(row.collection === 'muse' ? 1700 : 400)
        await save('end')
      }
    }
  } finally {
    await browser?.close()
    await server.close()
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
