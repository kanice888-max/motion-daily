import {build} from "esbuild"
import {readFile,writeFile,mkdir,copyFile} from "node:fs/promises"
import {createHash} from "node:crypto"

const categories = {type:"文字与排版",inputs:"按钮与输入",layout:"导航与布局",cards:"卡片与内容展示",media:"图片与媒体",fx:"背景与视觉特效",physics:"指针、手势与物理交互",scroll:"滚动与叙事",feedback:"状态与反馈",data:"数据与可视化"}
const catalog = JSON.parse(await readFile("catalog.json","utf8")).sort((a,b)=>b.date.localeCompare(a.date))
const trials = JSON.parse(await readFile("trials.json","utf8")).map(c=>({...c,trial:true}))
const entries = [...catalog,...trials]
const github="https://github.com/kanice888-max/motion-daily"
const host="https://kanice888-max.github.io/motion-daily/"
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")
const no=c=>String(c.trial?trials.indexOf(c)+1:catalog.length-catalog.indexOf(c)).padStart(3,"0")
const location=c=>c.trial?"trials/"+c.slug:c.slug
const sourcePath=c=>c.trial?"trials/"+c.slug:"components/"+c.category+"/"+c.slug
if (!catalog.length || ["slug","date"].some(k=>new Set(catalog.map(c=>c[k])).size!==catalog.length)) throw Error("Check slugs and publication dates")
if(new Set(trials.map(c=>c.slug)).size!==trials.length)throw Error("Duplicate trial slugs")
await mkdir("dist",{recursive:true})
await copyFile("site.css","dist/site.css")
await copyFile("site.js","dist/site.js")
// The HTML embed example is portable with only its local embed.js and embed.css.
const standaloneCss=await readFile("site.css","utf8")
const standaloneScript=await readFile("site.js","utf8")
// Use immutable filenames for the public shell. Old HTML may still use the
// stable aliases copied above, but new HTML can never load an older shell.
const fingerprint=content=>createHash("sha256").update(content).digest("hex").slice(0,16)
const siteCssName="site."+fingerprint(standaloneCss)+".css"
const siteJsName="site."+fingerprint(standaloneScript)+".js"
await writeFile("dist/"+siteCssName,standaloneCss)
await writeFile("dist/"+siteJsName,standaloneScript)
for(const c of entries){
  if(!/^[a-z0-9-]+$/.test(c.slug)||!Object.hasOwn(categories,c.category))throw Error("Invalid entry")
  const src=sourcePath(c)
  const dest="dist/"+location(c)
  await mkdir(dest,{recursive:true})
  for(const file of ["demo","embed"]){
    await build({entryPoints:[src+"/"+file+".tsx"],outfile:dest+"/"+file+".js",bundle:true,format:"iife",target:"es2020",minify:true,jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},legalComments:"eof",loader:{".svg":"dataurl",".woff2":"dataurl",".webp":"dataurl",".png":"dataurl"}})
  }
  await writeFile(dest+"/index.html",page(c,"detail"))
  await writeFile(dest+"/demo.html",page(c,"html"))
}
await writeFile("dist/index.html",page(catalog[0],"home"))

function page(c, mode){
 const home=mode==="home", html=mode==="html"
 const prefix=home?"./":c.trial?"../../":"../"
 const url=prefix+location(c)+"/"
 const source=github+"/tree/main/"+sourcePath(c)
 const embed=`<link rel="stylesheet" href="${host}${location(c)}/embed.css">
<script defer src="${host}${location(c)}/embed.js"></script>
${c.element}`
 const buttons=[["","全部分类"],...Object.entries(categories)].map(([id,name])=>{
   const count=id?catalog.filter(x=>x.category===id).length:catalog.length
   return `<button type="button" class="category-tab" data-category="${id}" aria-pressed="${!id}" aria-controls="archive"><span>${name}</span><small>${count}</small></button>`
 }).join("")
 const sidebar=`<aside class="sidebar"><div class="side-title">CATEGORIES <span>分类</span></div><nav class="category-tabs" aria-label="作品分类">${buttons}</nav><div class="trial-nav"><div class="side-title">TRIALS <span>隔离试验</span></div>${trials.map(t=>`<a class="trial-link" href="${prefix}${location(t)}/"${t===c?' aria-current="page"':""}>${esc(t.title)} <span>↗</span></a>`).join("")}</div></aside>`
 const list=`<section id="archive" class="site-section"><div class="section-row"><h2>组件目录 <sup id="archive-count">${catalog.length}</sup></h2><span id="archive-label" class="site-tag">全部分类</span></div>
 ${catalog.map(x=>`<a class="archive-item" data-group="${x.category}" href="${prefix}${x.slug}/"><span class="archive-no">${no(x)}</span><strong>${esc(x.title)}</strong><span class="site-tag">${categories[x.category]}</span><time>${x.date}</time><span>↗</span></a>`).join("")}
 <p id="archive-empty" class="site-muted" hidden>此分类暂时没有作品。</p></section>`
 const parts=c.title.split(" "),last=parts.pop()
 const usage=`<section id="usage" class="site-section"><div class="section-row"><h2>使用方法</h2><time>${c.date}</time></div>
 <div class="site-tools"><button type="button" data-code="react" aria-pressed="${!html}">React + TS</button><button type="button" data-code="html" aria-pressed="${html}">HTML</button><button type="button" id="copy">复制代码</button></div>
 <pre data-code-panel="react"${html?" hidden":""}>${esc(c.react)}</pre><pre data-code-panel="html"${html?"":" hidden"}>${esc(embed)}</pre>
 <div class="site-links"><a href="${source}#readme">接入说明 ↗</a><a href="${url}embed.js" download>下载 JS ↓</a><a href="${url}embed.css" download>下载 CSS ↓</a><a href="${url}demo.html" download>下载演示页 ↓</a></div></section>`
 const earlyTheme=`<script>try{document.documentElement.dataset.theme=localStorage.getItem("motion-daily-theme")==="dark"?"dark":"light"}catch{document.documentElement.dataset.theme="light"}</script>`
 const siteStyle=html?`<style>${standaloneCss}</style>`:`<link rel="stylesheet" href="${prefix}${siteCssName}">`
 const siteScript=html?`<script>${standaloneScript}</script>`:`<script src="${prefix}${siteJsName}"></script>`
 // Keep local relative assets in the portable HTML demo.
 const assets=html?"./embed":url+"demo"
 const mount=html?c.element:""
 const crestControls=html&&c.slug==="crest"?`<label class="example-control">调整标题 <input data-component-title value="Intensity" maxlength="18"></label>`:""
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.title)} · Motion Daily${html?" · HTML":""}</title>${earlyTheme}
${siteStyle}<link rel="stylesheet" href="${assets}.css"><script defer src="${assets}.js"></script></head>
<body><header class="site-header"><a class="site-brand" href="${prefix}"><i aria-hidden="true"></i>Motion Daily</a><nav class="header-nav" aria-label="站点导航"><a href="#archive">组件目录</a><a href="${github}">GitHub ↗</a><button type="button" id="theme-toggle" aria-label="暗黑模式" aria-pressed="false"><span aria-hidden="true" id="theme-icon">☾</span><span id="theme-text">暗黑模式</span></button></nav></header>
<div class="site-layout">${sidebar}<main class="site-main">
<div class="site-hero"><div class="hero-copy"><div class="site-tag">${c.trial?"TRIAL":home?"LATEST":"COMPONENT"} / ${no(c)}　·　${categories[c.category]}${html?" · HTML":""}</div>
<h1>${esc(parts.join(" "))} <em>${esc(last)}</em></h1><p class="hero-description">${esc(c.description)}</p>
<div class="site-links"><a class="site-btn" href="${home?url:"#usage"}">${home?"查看组件 ↗":"使用方法 ↓"}</a><a href="${html?url:url+"demo.html"}">${html?"React 演示 ↗":"HTML 演示 ↗"}</a><a href="${source}">源码 ↗</a></div></div>
<div class="site-stage"><div id="demo">${mount}</div>${crestControls}<p class="site-hint">${esc(c.hint)}</p></div></div>
${home?"":usage}${list}
</main></div><footer class="site-footer">Motion Daily © ${c.date.slice(0,4)}<a href="${github}">kanice888-max ↗</a></footer>
${siteScript}</body></html>`
}
