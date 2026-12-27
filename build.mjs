import {icon,iconLicense} from "./icons.mjs"
import {inlineControls,galleryControls} from "./playground.mjs"
import {landing} from "./landing.mjs"
import {build} from "esbuild"
import {readFile,writeFile,mkdir,copyFile,appendFile,readdir} from "node:fs/promises"
import {createHash} from "node:crypto"

const categories = {type:"文字与排版",inputs:"按钮与输入",layout:"导航与布局",cards:"卡片与内容展示",media:"图片与媒体",fx:"背景与视觉特效",physics:"手势与交互操作",scroll:"滚动与动效容器",feedback:"状态与反馈",data:"数据与可视化"}
const collections = {dot:"Dot",muse:"Muse"}
const tracks = {core:"基础款",original:"原创款"}
const catalog = JSON.parse(await readFile("catalog.json","utf8")).map(c=>({...c,collection:c.collection??"dot"})).reverse().sort((a,b)=>b.date.localeCompare(a.date))
for(const c of catalog)if(!Object.hasOwn(tracks,c.track))throw Error(`Invalid or missing track for ${c.slug}: expected core or original`)
const library=group=>catalog.filter(c=>c.collection===group)
const homePath=group=>group==="dot"?"docs/":"muse/"
const trials = JSON.parse(await readFile("trials.json","utf8")).map(c=>({...c,collection:c.collection??"dot",trial:true}))
const entries = [...catalog,...trials]
for(const c of entries){
  if(typeof c.titleZh!=="string"||!c.titleZh.trim()||!/[\u3400-\u9fff]/.test(c.titleZh)||typeof c.title!=="string"||!/[A-Za-z]/.test(c.title))throw Error(`Missing bilingual title for ${c.slug}: titleZh (Chinese) and title (English) are required`)
}
const github="https://github.com/kanice888-max/motion-daily"
const host="https://kanice888-max.github.io/motion-daily/"
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")
const workName=c=>`<span class="work-title-zh">${esc(c.titleZh)}</span><span class="work-title-en" lang="en">${esc(c.title)}</span>`
const no=c=>{const items=c.trial?trials.filter(t=>t.collection===c.collection&&t.batch===c.batch):library(c.collection);return String(c.trial?items.indexOf(c)+1:items.length-items.indexOf(c)).padStart(3,"0")}
const location=c=>c.trial?"trials/"+c.slug:c.slug
// Explicit owner-approved trial promotions. December 22 is the legacy default date; later approvals must pin their exact date.
const promotions={"tuck-card":["dot","dot-check"],"frame-shift":["dot","dot-check-2"],"muse-gear-dial":["muse","muse-gear-dial"],
 "dot-paragraph-loom":["dot","dot-paragraph-loom"],
 "dot-sweep-select":["dot","dot-sweep-select"],
 "dot-rail-atlas":["dot","dot-rail-atlas"],
 "dot-peel-ticket":["dot","dot-peel-ticket"],
 "dot-proof-lens":["dot","dot-proof-lens"],
 "dot-light-rake":["dot","dot-light-rake"],
 "dot-orbit-order":["dot","dot-orbit-order"],
 "dot-depth-chronicle":["dot","dot-depth-chronicle"],
 "dot-trace-receipt":["dot","dot-trace-receipt"],
 "dot-range-echo":["dot","dot-range-echo"],"muse-split-bar":["muse","muse-split-bar"],"muse-seat-ribbon":["muse","muse-seat-ribbon"],
 "chroma-loupe":["dot","chroma-loupe","2026-12-23"],
 "ink-register":["dot","ink-register","2026-12-23"],
 "scroll-shutter":["dot","scroll-shutter","2026-12-23"],
 "pulse-stamp":["dot","pulse-stamp","2026-12-23"],
 "line-reveal":["dot","line-reveal","2026-12-23"],
 "spine-index":["dot","spine-index","2026-12-22"],
 "notice-ledger":["dot","notice-ledger","2026-12-22"],
 "hinge-nav":["dot","hinge-nav","2026-12-23"],
 "margin-note":["dot","margin-note","2026-12-23"],
 "muse-quiet-toast":["muse","muse-quiet-toast","2026-12-22"],
 "muse-step-rail":["muse","muse-step-rail","2026-12-23"],
 "muse-tag-spring":["muse","muse-tag-spring","2026-12-23"],
 "muse-avatar-stack":["muse","muse-avatar-stack","2026-12-25"],
 "contour-type":["dot","contour-type","2026-12-25"],
 "pivot-plate":["dot","pivot-plate","2026-12-25"],
 "aperture-type":["dot","aperture-type","2026-12-26"],
 "muse-magnet-button":["muse","muse-magnet-button","2026-12-26"],
 "muse-save-pulse":["muse","muse-save-pulse","2026-12-26"],
 "muse-caption-track":["muse","muse-caption-track","2026-12-26"],
 "shortcut-chord":["dot","shortcut-chord","2026-12-26"],
 "heading-reel":["dot","heading-reel","2026-12-27"],
 "palette-proof":["dot","palette-proof","2026-12-27"]}
function sourcePath(c){
  // Replacements keep the published slug and promotion history, with new source under components/.
  if(c.replaces || (!c.trial && !c.promotedFrom))return "components/"+c.category+"/"+c.slug
  if(c.batch==="dot-ten")return "trials/dot-ten/"+c.slug.slice(4)
  return "trials/"+(c.promotedFrom??c.slug)
}
const daily=catalog.filter(c=>!c.promotedFrom)
if(catalog.some(c=>c.promotedFrom&&(c.date!==(promotions[c.slug]?.[2]??"2026-12-22")||promotions[c.slug]?.[0]!==c.collection||promotions[c.slug]?.[1]!==c.promotedFrom)))throw Error("Unapproved trial promotion")
if(new Set(catalog.filter(c=>c.promotedFrom).map(c=>c.promotedFrom)).size!==catalog.filter(c=>c.promotedFrom).length||trials.some(t=>catalog.some(c=>c.promotedFrom===t.slug)))throw Error("Duplicate promoted trial")
if (!catalog.length || new Set(catalog.map(c=>c.slug)).size!==catalog.length || new Set(daily.map(c=>c.collection+"/"+c.date)).size!==daily.length) throw Error("Check globally unique slugs and one work per collection/date")
if(catalog.some(c=>["dot","muse","trials","docs"].includes(c.slug)))throw Error("Reserved slug")
if(new Set(trials.map(c=>c.slug)).size!==trials.length)throw Error("Duplicate trial slugs")
await mkdir("dist",{recursive:true})
// Shared demo photography stays out of the per-component JavaScript bundles.
const photoDir="assets/photos"
await mkdir("dist/"+photoDir,{recursive:true})
for(const file of await readdir(photoDir)){
  if(file.endsWith(".webp"))await copyFile(photoDir+"/"+file,"dist/"+photoDir+"/"+file)
}
await copyFile("site.css","dist/site.css")
await copyFile("site.js","dist/site.js")
// The HTML embed example is portable with only its local embed.js and embed.css.
const standaloneCss=await readFile("site.css","utf8")
const standaloneScript=await readFile("site.js","utf8")
// Use immutable filenames for the public shell. Old HTML may still use the
// stable aliases copied above, but new HTML can never load an older shell.
const fingerprint=content=>createHash("sha256").update(content).digest("hex").slice(0,16)
// The header and the tab icon share a single mark. Downloaded demos stay portable.
const brand=await readFile("brand/favicon.svg","utf8")
const animatedBrand=(await readFile("brand/loop.svg","utf8")).replace('role="img" aria-label="Motion Daily"','aria-hidden="true"')
for(const name of ["intro","film","intro-portrait","film-portrait"]){
  for(const ext of ["mp4","webm"])await copyFile(`brand/${name}.${ext}`,`dist/${name}.${ext}`)
}
const landingAssets={}
for(const ext of ["css","js"]){
  const content=await readFile("landing."+ext,"utf8")
  const dest="landing."+fingerprint(content)+"."+ext
  await writeFile("dist/"+dest,content)
  landingAssets[ext]=dest
}
const iconVersion=fingerprint(brand)
const inlineIcon="data:image/svg+xml;base64,"+Buffer.from(brand).toString("base64")
for(const file of ["favicon.svg","favicon.ico","apple-touch-icon.png"]){
  await copyFile("brand/"+file,"dist/"+file)
}
const siteCssName="site."+fingerprint(standaloneCss)+".css"
const siteJsName="site."+fingerprint(standaloneScript)+".js"
await writeFile("dist/"+siteCssName,standaloneCss)
await writeFile("dist/"+siteJsName,standaloneScript)
for(const c of entries){
  if(!/^[a-z0-9-]+$/.test(c.slug)||!Object.hasOwn(categories,c.category)||!Object.hasOwn(collections,c.collection))throw Error("Invalid entry")
  const src=sourcePath(c)
  if(c.playground){
    const {component,tag,fields,files}=c.playground
    if(!/^[A-Z]\w*$/.test(component)||!/^md-[a-z0-9-]+$/.test(tag)||
       fields.some(f=>!/^\w+$/.test(f.key)||!["text","range","select"].includes(f.type))||
       files.some(file=>!/^[-\w]+\.(tsx|css)$/.test(file))) throw Error("Invalid playground "+c.slug)
    c.sources=await Promise.all(files.map(file=>readFile(src+"/"+file,"utf8")))
    if(c.playground.reactExample === true){
      const example=await readFile(src+"/Example.tsx","utf8")
      if(!/^const settings = .+ as const$/m.test(example))throw Error("Missing example settings for "+c.slug)
      c.playground.reactExample=example
    }
    if(c.playground.gallery)galleryControls(c,esc) // validate the compact gallery configuration
  }
  const dest="dist/"+location(c)
  await mkdir(dest,{recursive:true})
  for(const file of ["demo","embed"]){
    const result=await build({metafile:true,entryPoints:[src+"/"+file+".tsx"],outfile:dest+"/"+file+".js",bundle:true,format:"iife",target:"es2020",minify:true,jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},legalComments:"eof",loader:{".svg":"dataurl",".woff2":"dataurl",".webp":"dataurl",".png":"dataurl"}})
    if(Object.keys(result.metafile.inputs).some(path=>path.includes("lucide-react/"))){
      await appendFile(dest+"/"+file+".js","\n/*! "+iconLicense+" */\n")
    }
  }
  {
    const bundle=await Promise.all(["demo.css","demo.js","embed.css","embed.js"].map(file=>readFile(dest+"/"+file)))
    c.assetVersion=fingerprint(Buffer.concat(bundle))
  }
  await writeFile(dest+"/index.html",page(c,"detail"))
  await writeFile(dest+"/demo.html",page(c,"html"))
  // Preserve links shared from the earlier trial without keeping a second editor.
  if(c.slug==="line-reveal"){
    for(const [old,target] of [["adjust.html","index.html"],["adjust-embed.html","demo.html"]])
      await writeFile(dest+"/"+old,`<!doctype html><meta charset="utf-8"><script>location.replace("./${target}"+location.hash)</script><a href="./${target}">${esc(c.titleZh)} · ${esc(c.title)}</a>`)
  }
  // Keep older shared trial links and embeds functional without a second catalog entry.
  if(c.promotedFrom){
    const old="dist/trials/"+c.promotedFrom
    await mkdir(old,{recursive:true})
    for(const file of ["demo.css","demo.js","embed.css","embed.js"])await copyFile(dest+"/"+file,old+"/"+file)
    await writeFile(old+"/index.html",page(c,"detail",c.collection,true))
    await writeFile(old+"/demo.html",page(c,"html",c.collection,true))
  }
}
// Machine-readable index for the read-only local MCP server and static consumers.
const componentIndex=entries.map(c=>({
  slug:c.slug,title:c.title,titleZh:c.titleZh,author:c.collection,category:categories[c.category],
  trial:!!c.trial,track:c.track,tags:c.tags,description:c.description,
  source:sourcePath(c),path:location(c)+"/",react:c.react,element:c.element,playground:c.playground
}))
await writeFile("dist/components.json",JSON.stringify(componentIndex,null,2))
await mkdir("dist/trials/dot-ten",{recursive:true})
await writeFile("dist/trials/dot-ten/index.html",page(null,"home-alias","dot"))
await writeFile("dist/index.html",page(null,"landing","dot"))
for(const group of Object.keys(collections)){
  const dir="dist/"+homePath(group)
  await mkdir(dir,{recursive:true})
  await writeFile(dir+"index.html",page(library(group)[0]??null,"home",group))
}

function page(c,mode,group=c?.collection??"dot",legacy=false){
 const alias=mode==="home-alias",home=mode==="home"||alias,html=mode==="html"
 const preview=!home&&c?.playground?inlineControls(c,esc):null
 const front=mode==="landing"
 const prefix=front?"./":(alias||legacy||c?.trial)?"../../":"../"
 const localPhotos=markup=>markup.replaceAll(host+photoDir+"/",prefix+photoDir+"/")
 const demoMarkup=x=>localPhotos(x.previewElement??x.element)
 const current=library(group)
 const groupTrials=trials.filter(t=>t.collection===group&&!t.batch)
 const url=c?prefix+location(c)+"/":""
 const source=c?github+"/tree/main/"+sourcePath(c):github
 const assetQuery=c?.assetVersion?"?v="+c.assetVersion:""
 const collectionNav=`<nav class="collection-nav" aria-label="作品库">${Object.entries(collections).map(([id,name])=>`<a class="collection-tab" href="${prefix}${homePath(id)}"${id===group?' aria-current="page"':""}><span>${name}</span><small>${String(library(id).length).padStart(2,"0")} 作品</small></a>`).join("")}</nav>`
 const trackTabs=home?`<div class="track-tabs" role="group" aria-label="作品类型">${[["","全部"],...Object.entries(tracks)].map(([id,name])=>{
   const count=id?current.filter(x=>x.track===id).length:current.length
   return `<button type="button" class="track-tab" data-track="${id}" aria-pressed="${!id}" aria-controls="archive">${name}<small>${count}</small></button>`
 }).join("")}</div>`:""
 const embedBase=preview?"./":c?host+location(c)+"/":""
 const embed=c?`<link rel="stylesheet" href="${embedBase}embed.css${assetQuery}">
<script defer src="${embedBase}embed.js${assetQuery}"></script>
${c.element}`:""
 const buttons=[["","全部分类"],...Object.entries(categories)].map(([id,name])=>{
   const count=id?current.filter(x=>x.category===id).length:current.length
   const content=`<span>${name}</span><small>${count}</small>`
   const categoryHome=homePath(group)
   return home?`<button type="button" class="category-tab" data-category="${id}" aria-pressed="${!id}" aria-controls="archive">${content}</button>`:`<a class="category-tab" href="${prefix}${categoryHome}${id?"?category="+id:""}#archive"${id===c?.category?' aria-current="true"':""}>${content}</a>`
 }).join("")
 const finder=html?"":`<dialog class="finder" aria-label="搜索和收藏">
 <form method="dialog"><strong>搜索和收藏</strong><button aria-label="关闭搜索">${icon("X",19)}</button></form>
 <div class="finder-row"><input type="search" id="find-work" placeholder="搜索全部作品" aria-label="搜索全部作品" autocomplete="off" aria-controls="find-results">
 <button id="saved" aria-pressed="false" aria-label="只看收藏" title="只看收藏">${icon("Star",19)}</button></div>
 <div id="find-results" hidden><span role="status"></span>${entries.map(x=>`<div data-match="${esc([x.slug,x.titleZh,x.title,x.collection,categories[x.category],x.description,...(x.tags||[])].join(" ").toLowerCase())}" data-slug="${x.slug}"><a href="${prefix+location(x)}/"><span class="work-name-short">${workName(x)}</span><small>${x.trial?"试验 · ":""}${collections[x.collection]}</small></a><button aria-label="收藏 ${esc(x.titleZh)} · ${esc(x.title)}" aria-pressed="false">${icon("Star",19)}</button></div>`).join("")}</div></dialog>`
 const sidebar=`<aside class="sidebar"><div class="side-title">${html?"CATEGORIES":`<button class="finder-open" title="搜索和收藏 (Ctrl+K)" aria-label="搜索和收藏" aria-haspopup="dialog">${icon("Search",15)}CATEGORIES</button>`} <span>分类</span></div><nav class="category-tabs" aria-label="作品分类">${buttons}</nav>${groupTrials.length?`<div class="trial-nav"><div class="side-title">TRIALS <span>隔离试验</span></div>${groupTrials.map(t=>`<a class="trial-link" href="${prefix}${location(t)}/"${t===c?' aria-current="page"':""}><span class="work-name-short">${workName(t)}</span> ${icon("ArrowUpRight",15)}</a>`).join("")}</div>`:""}</aside>`
 const gallery=home?`<section id="archive" class="gallery" aria-label="${collections[group]} 作品演示">
 <h1 class="visually-hidden">${collections[group]} 作品库</h1>
 ${current.map(x=>{
   const link=prefix+location(x)+"/",query="?v="+x.assetVersion
   const quick=galleryControls(x,esc)
   return `<article id="work-${x.slug}" class="site-hero gallery-item" data-group="${x.category}" data-track="${x.track}">
   <div class="hero-copy"><div class="site-tag">COMPONENT / ${no(x)} · ${tracks[x.track]} · ${categories[x.category]}</div><h2 class="work-title"><a href="${link}">${workName(x)}</a></h2><p class="hero-description">${esc(x.description)}</p><div class="site-links"><a class="site-btn" href="${link}">查看组件${icon("ArrowUpRight",16)}</a></div></div>
   <div class="site-stage"><div class="gallery-demo" data-css="${link}embed.css${query}" data-js="${link}embed.js${query}" aria-busy="true"><span class="demo-loading" role="status">加载演示…</span>${demoMarkup(x)}</div>${quick||`<p class="site-hint">${esc(x.hint)}</p>`}</div></article>`
 }).join("")}
 <p id="archive-empty" class="site-muted gallery-empty"${current.length?" hidden":""}>此分类暂时没有作品。</p></section>`:""
 const usage=c?`<section id="usage" class="site-section"><div class="section-row"><h2>使用方法</h2><time>${c.date}</time></div>
 <div class="site-tools"><button type="button" data-code="react" aria-pressed="${!html}">React + TS</button><button type="button" data-code="html" aria-pressed="${html}">HTML</button><button type="button" id="copy">${icon("Copy",15)}<span aria-live="polite">复制代码</span></button></div>
 ${preview?.tools??""}
 <pre data-code-panel="react"${html?" hidden":""}>${esc(c.react)}</pre><pre data-code-panel="html"${html?"":" hidden"}>${esc(embed)}</pre>
 ${preview?.panels??""}
 <div class="site-links">${preview?"":`<a href="${source}#readme">接入说明${icon("ArrowUpRight",16)}</a>`}<a href="${url}embed.js" download>下载 JS${icon("Download",15)}</a><a href="${url}embed.css" download>下载 CSS${icon("Download",15)}</a><a href="${url}demo.html" download>下载演示页${icon("Download",15)}</a></div></section>`:""
 const earlyTheme=`<script>try{document.documentElement.dataset.theme=localStorage.getItem("motion-daily-theme")==="dark"?"dark":"light"}catch{document.documentElement.dataset.theme="light"}</script>`
 const siteStyle=html?`<style>${standaloneCss}</style>`:`<link rel="stylesheet" href="${prefix}${siteCssName}">`
 const icons=html?`<link rel="icon" type="image/svg+xml" href="${inlineIcon}">`:
   `<link rel="icon" sizes="16x16 32x32 48x48" href="${prefix}favicon.ico?v=${iconVersion}">
<link rel="icon" type="image/svg+xml" sizes="any" href="${prefix}favicon.svg?v=${iconVersion}">
<link rel="apple-touch-icon" sizes="180x180" href="${prefix}apple-touch-icon.png?v=${iconVersion}">`
 const siteScript=html?`<script>${standaloneScript}</script>`:`<script src="${prefix}${siteJsName}"></script>`
 // Keep local relative assets in the portable HTML demo.
 const assets=html?"./embed":url+"demo"
 const mount=html&&c?demoMarkup(c):""
 const crestControls=html&&c?.slug==="crest"?`<label class="example-control">调整标题 <input data-component-title value="Intensity" maxlength="18"></label>`:""
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${front?"每日原创交互动效组件":esc(home?"Docs · "+collections[group]:c?`${c.titleZh} · ${c.title}`:collections[group])} · Motion Daily${html?" · HTML":""}</title>${earlyTheme}
${icons}
<!-- ${iconLicense.replaceAll("---","===")} -->
${siteStyle}${front?`<link rel="stylesheet" href="./${landingAssets.css}">`:""}${!home&&c?`<link rel="stylesheet" href="${assets}.css${assetQuery}"><script defer src="${assets}.js${assetQuery}"></script>`:""}</head>
<body${front?' class="front"':""}>${front?landing.dialog:""}
<header class="site-header"><a class="site-brand" href="${prefix}">${animatedBrand}<span>Motion <em>Daily</em></span></a><nav class="header-nav" aria-label="站点导航"><a class="docs-link" href="${prefix}${homePath(group)}"${home?' aria-current="page"':""}>Docs</a><a class="git-link" href="${github}">GitHub${icon("ArrowUpRight",16)}</a><button type="button" id="theme-toggle" aria-label="暗黑模式" aria-pressed="false"><span aria-hidden="true" id="theme-icon">${icon("Moon")}${icon("Sun")}</span><span id="theme-text">暗黑模式</span></button></nav></header>
${front?landing.hero+`<script src="./${landingAssets.js}"></script>`:`
${home?`<div class="library-bar">${collectionNav}${trackTabs}</div>`:collectionNav}<div class="site-layout">${sidebar}<main class="site-main">
${home?gallery:c?`<div class="site-hero"><div class="hero-copy"><div class="site-tag">${c.trial?"TRIAL":"COMPONENT"} / ${no(c)}${c.trial?"":" · "+tracks[c.track]} · ${categories[c.category]}${html?" · HTML":""}</div>
<h1 class="work-title">${workName(c)}</h1><p class="hero-description">${esc(c.description)}</p>
<div class="site-links"><a class="site-btn" href="${home?url:"#usage"}">使用方法${icon("ArrowDown",16)}</a><a href="${html?url:url+"demo.html"}">${html?"React":"HTML"} 演示${icon("ArrowUpRight",16)}</a><a href="${preview?"#source":source}">源码${icon(preview?"ArrowDown":"ArrowUpRight",16)}</a></div></div>
<div class="site-stage"><div id="demo" data-photo-base="${prefix}${photoDir}/"${preview?` data-preview="${c.slug}"`:""}>${mount}</div>${crestControls}<p class="site-hint">${preview?.hint??esc(c.hint)}</p></div></div>`:`<div class="site-hero site-empty"><div class="hero-copy"><div class="site-tag">COLLECTION / ${collections[group].toUpperCase()}</div><h1>Made by <em>${collections[group]}.</em></h1><p class="hero-description">这里将收录 ${collections[group]} 每天创作的原创交互动效组件。</p><div class="site-links"><a class="site-btn" href="${github}/blob/main/MUSE.md">项目任务书${icon("ArrowUpRight",16)}</a></div></div><div class="empty-stage"><span>00</span><p>等待第一件作品</p></div></div>`}
${preview?.controls??""}${home?"":usage}
</main></div><footer class="site-footer">Motion Daily © ${(c?.date??catalog[0].date).slice(0,4)}<a href="${github}">kanice888-max${icon("ArrowUpRight",16)}</a></footer>`}
${front?"":finder}${siteScript}</body></html>`
}
