import {build} from "esbuild"
import {readFile,writeFile,mkdir,copyFile} from "node:fs/promises"
import {createHash} from "node:crypto"

const categories = {type:"文字与排版",inputs:"按钮与输入",layout:"导航与布局",cards:"卡片与内容展示",media:"图片与媒体",fx:"背景与视觉特效",physics:"指针、手势与物理交互",scroll:"滚动与叙事",feedback:"状态与反馈",data:"数据与可视化"}
const collections = {dot:"Dot",muse:"Muse"}
const catalog = JSON.parse(await readFile("catalog.json","utf8")).map(c=>({...c,collection:c.collection??"dot"})).reverse().sort((a,b)=>b.date.localeCompare(a.date))
const library=group=>catalog.filter(c=>c.collection===group)
const homePath=group=>group==="dot"?"":"muse/"
const trials = JSON.parse(await readFile("trials.json","utf8")).map(c=>({...c,collection:c.collection??"dot",trial:true}))
const entries = [...catalog,...trials]
const github="https://github.com/kanice888-max/motion-daily"
const host="https://kanice888-max.github.io/motion-daily/"
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")
const no=c=>{const items=c.trial?trials.filter(t=>t.collection===c.collection):library(c.collection);return String(c.trial?items.indexOf(c)+1:items.length-items.indexOf(c)).padStart(3,"0")}
const location=c=>c.trial?"trials/"+c.slug:c.slug
// One-time owner-approved promotion of the December 22 experiments.
const promotions={"tuck-card":["dot","dot-check"],"frame-shift":["dot","dot-check-2"],"muse-gear-dial":["muse","muse-gear-dial"]}
const sourcePath=c=>c.trial?"trials/"+c.slug:c.promotedFrom?"trials/"+c.promotedFrom:"components/"+c.category+"/"+c.slug
const daily=catalog.filter(c=>!c.promotedFrom)
if(catalog.some(c=>c.promotedFrom&&(c.date!=="2026-12-22"||promotions[c.slug]?.[0]!==c.collection||promotions[c.slug]?.[1]!==c.promotedFrom)))throw Error("Unapproved trial promotion")
if(new Set(catalog.filter(c=>c.promotedFrom).map(c=>c.promotedFrom)).size!==catalog.filter(c=>c.promotedFrom).length||trials.some(t=>catalog.some(c=>c.promotedFrom===t.slug)))throw Error("Duplicate promoted trial")
if (!catalog.length || new Set(catalog.map(c=>c.slug)).size!==catalog.length || new Set(daily.map(c=>c.collection+"/"+c.date)).size!==daily.length) throw Error("Check globally unique slugs and one work per collection/date")
if(catalog.some(c=>["dot","muse","trials"].includes(c.slug)))throw Error("Reserved slug")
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
  if(!/^[a-z0-9-]+$/.test(c.slug)||!Object.hasOwn(categories,c.category)||!Object.hasOwn(collections,c.collection))throw Error("Invalid entry")
  const src=sourcePath(c)
  const dest="dist/"+location(c)
  await mkdir(dest,{recursive:true})
  for(const file of ["demo","embed"]){
    await build({entryPoints:[src+"/"+file+".tsx"],outfile:dest+"/"+file+".js",bundle:true,format:"iife",target:"es2020",minify:true,jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},legalComments:"eof",loader:{".svg":"dataurl",".woff2":"dataurl",".webp":"dataurl",".png":"dataurl"}})
  }
  if(c.trial||c.promotedFrom){
    const bundle=await Promise.all(["demo.css","demo.js","embed.css","embed.js"].map(file=>readFile(dest+"/"+file)))
    c.assetVersion=fingerprint(Buffer.concat(bundle))
  }
  await writeFile(dest+"/index.html",page(c,"detail"))
  await writeFile(dest+"/demo.html",page(c,"html"))
  // Keep older shared trial links and embeds functional without a second catalog entry.
  if(c.promotedFrom){
    const old="dist/trials/"+c.promotedFrom
    await mkdir(old,{recursive:true})
    for(const file of ["demo.css","demo.js","embed.css","embed.js"])await copyFile(dest+"/"+file,old+"/"+file)
    await writeFile(old+"/index.html",page(c,"detail",c.collection,true))
    await writeFile(old+"/demo.html",page(c,"html",c.collection,true))
  }
}
for(const group of Object.keys(collections)){
  const dir="dist/"+homePath(group)
  await mkdir(dir,{recursive:true})
  await writeFile(dir+"index.html",page(library(group)[0]??null,"home",group))
}

function page(c,mode,group=c?.collection??"dot",legacy=false){
 const home=mode==="home",html=mode==="html"
 const prefix=home?(group==="dot"?"./":"../"):(c.trial||legacy)?"../../":"../"
 const current=library(group)
 const groupTrials=trials.filter(t=>t.collection===group)
 const url=c?prefix+location(c)+"/":""
 const source=c?github+"/tree/main/"+sourcePath(c):github
 const assetQuery=c?.assetVersion?"?v="+c.assetVersion:""
 const collectionNav=`<nav class="collection-nav" aria-label="作品库">${Object.entries(collections).map(([id,name])=>`<a class="collection-tab" href="${prefix}${homePath(id)}"${id===group?' aria-current="page"':""}><span>${name}</span><small>${String(library(id).length).padStart(2,"0")} 作品</small></a>`).join("")}</nav>`
 const embed=c?`<link rel="stylesheet" href="${host}${location(c)}/embed.css${assetQuery}">
<script defer src="${host}${location(c)}/embed.js${assetQuery}"></script>
${c.element}`:""
 const buttons=[["","全部分类"],...Object.entries(categories)].map(([id,name])=>{
   const count=id?current.filter(x=>x.category===id).length:current.length
   return `<button type="button" class="category-tab" data-category="${id}" aria-pressed="${!id}" aria-controls="archive"><span>${name}</span><small>${count}</small></button>`
 }).join("")
 const sidebar=`<aside class="sidebar"><div class="side-title">CATEGORIES <span>分类</span></div><nav class="category-tabs" aria-label="作品分类">${buttons}</nav>${groupTrials.length?`<div class="trial-nav"><div class="side-title">TRIALS <span>隔离试验</span></div>${groupTrials.map(t=>`<a class="trial-link" href="${prefix}${location(t)}/"${t===c?' aria-current="page"':""}>${esc(t.title)} <span>↗</span></a>`).join("")}</div>`:""}</aside>`
 const list=`<section id="archive" class="site-section"><div class="section-row"><h2>组件目录 <sup id="archive-count">${current.length}</sup></h2><span id="archive-label" class="site-tag">全部分类</span></div>
 ${current.map(x=>`<a class="archive-item" data-group="${x.category}" href="${prefix}${x.slug}/"><span class="archive-no">${no(x)}</span><strong>${esc(x.title)}</strong><span class="site-tag">${categories[x.category]}</span><time>${x.date}</time><span>↗</span></a>`).join("")}
 <p id="archive-empty" class="site-muted"${current.length?" hidden":""}>此分类暂时没有作品。</p></section>`
 const parts=c?c.title.split(" "):[],last=parts.pop()
 const usage=c?`<section id="usage" class="site-section"><div class="section-row"><h2>使用方法</h2><time>${c.date}</time></div>
 <div class="site-tools"><button type="button" data-code="react" aria-pressed="${!html}">React + TS</button><button type="button" data-code="html" aria-pressed="${html}">HTML</button><button type="button" id="copy">复制代码</button></div>
 <pre data-code-panel="react"${html?" hidden":""}>${esc(c.react)}</pre><pre data-code-panel="html"${html?"":" hidden"}>${esc(embed)}</pre>
 <div class="site-links"><a href="${source}#readme">接入说明 ↗</a><a href="${url}embed.js" download>下载 JS ↓</a><a href="${url}embed.css" download>下载 CSS ↓</a><a href="${url}demo.html" download>下载演示页 ↓</a></div></section>`:""
 const earlyTheme=`<script>try{document.documentElement.dataset.theme=localStorage.getItem("motion-daily-theme")==="dark"?"dark":"light"}catch{document.documentElement.dataset.theme="light"}</script>`
 const siteStyle=html?`<style>${standaloneCss}</style>`:`<link rel="stylesheet" href="${prefix}${siteCssName}">`
 const siteScript=html?`<script>${standaloneScript}</script>`:`<script src="${prefix}${siteJsName}"></script>`
 // Keep local relative assets in the portable HTML demo.
 const assets=html?"./embed":url+"demo"
 const mount=html&&c?c.element:""
 const crestControls=html&&c?.slug==="crest"?`<label class="example-control">调整标题 <input data-component-title value="Intensity" maxlength="18"></label>`:""
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c?.title??collections[group])} · Motion Daily${html?" · HTML":""}</title>${earlyTheme}
${siteStyle}${c?`<link rel="stylesheet" href="${assets}.css${assetQuery}"><script defer src="${assets}.js${assetQuery}"></script>`:""}</head>
<body><header class="site-header"><a class="site-brand" href="${prefix}${homePath(group)}"><i aria-hidden="true"></i>Motion Daily</a><nav class="header-nav" aria-label="站点导航"><a href="#archive">组件目录</a><a href="${github}">GitHub ↗</a><button type="button" id="theme-toggle" aria-label="暗黑模式" aria-pressed="false"><span aria-hidden="true" id="theme-icon">☾</span><span id="theme-text">暗黑模式</span></button></nav></header>
${collectionNav}<div class="site-layout">${sidebar}<main class="site-main">
${c?`<div class="site-hero"><div class="hero-copy"><div class="site-tag">${c.trial?"TRIAL":home?"LATEST":"COMPONENT"} / ${no(c)}　·　${categories[c.category]}${html?" · HTML":""}</div>
<h1>${esc(parts.join(" "))} <em>${esc(last)}</em></h1><p class="hero-description">${esc(c.description)}</p>
<div class="site-links"><a class="site-btn" href="${home?url:"#usage"}">${home?"查看组件 ↗":"使用方法 ↓"}</a><a href="${html?url:url+"demo.html"}">${html?"React 演示 ↗":"HTML 演示 ↗"}</a><a href="${source}">源码 ↗</a></div></div>
<div class="site-stage"><div id="demo">${mount}</div>${crestControls}<p class="site-hint">${esc(c.hint)}</p></div></div>`:`<div class="site-hero site-empty"><div class="hero-copy"><div class="site-tag">COLLECTION / ${collections[group].toUpperCase()}</div><h1>Made by <em>${collections[group]}.</em></h1><p class="hero-description">这里将收录 ${collections[group]} 每天创作的原创交互动效组件。</p><div class="site-links"><a class="site-btn" href="${github}/blob/main/MUSE.md">项目任务书 ↗</a></div></div><div class="empty-stage"><span>00</span><p>等待第一件作品</p></div></div>`}
${home?"":usage}${list}
</main></div><footer class="site-footer">Motion Daily © ${(c?.date??catalog[0].date).slice(0,4)}<a href="${github}">kanice888-max ↗</a></footer>
${siteScript}</body></html>`
}
