import {build} from "esbuild"
import {readFile, writeFile, mkdir, copyFile} from "node:fs/promises"

const categories = {type:"文字与排版",inputs:"按钮与输入",layout:"导航与布局",cards:"卡片与内容展示",media:"图片与媒体",fx:"背景与视觉特效",physics:"指针、手势与物理交互",scroll:"滚动与叙事",feedback:"状态与反馈",data:"数据与可视化"}
const catalog = JSON.parse(await readFile("catalog.json","utf8")).sort((a,b)=>b.date.localeCompare(a.date))
const github="https://github.com/kanice888-max/motion-daily"
const host="https://kanice888-max.github.io/motion-daily/"
const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
const no=c=>String(catalog.length-catalog.indexOf(c)).padStart(3,"0")
if (!catalog.length || ["slug","date"].some(k=>new Set(catalog.map(c=>c[k])).size!==catalog.length)) throw Error("Check slugs and publication dates")
await mkdir("dist",{recursive:true})
await copyFile("site.css","dist/site.css")

for(const c of catalog){
  if(!/^[a-z0-9-]+$/.test(c.slug)||!Object.hasOwn(categories,c.category))throw Error("Invalid entry")
  const src=`components/${c.category}/${c.slug}`
  const dest=`dist/${c.slug}`
  await mkdir(dest,{recursive:true})
  for(const file of ["demo","embed"]){
    await build({entryPoints:[src+"/"+file+".tsx"],outfile:dest+"/"+file+".js",bundle:true,format:"iife",target:"es2020",minify:true,jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},legalComments:"eof",loader:{".svg":"dataurl",".woff2":"dataurl",".webp":"dataurl",".png":"dataurl"}})
  }
  await copyFile(src+"/demo.html",dest+"/demo.html")
  await writeFile(dest+"/index.html",page(c,false))
}
await writeFile("dist/index.html",page(catalog[0],true))
// Isolated Dot trial; intentionally outside the daily catalog.
await import("./trials/dot-check/build.mjs")
await import("./trials/dot-check-2/build.mjs")

function page(c, home){
 const prefix=home?"./":"../"
 const url=prefix+c.slug+"/"
 const source=github+"/tree/main/components/"+c.category+"/"+c.slug
 const embed=`<link rel="stylesheet" href="${host}${c.slug}/embed.css">
<script defer src="${host}${c.slug}/embed.js"></script>
${c.element}`
 const list=`<section id="archive"><div class="row"><h2>组件目录 <sup>${catalog.length}</sup></h2>
 <select aria-label="按类别筛选"><option value="">全部分类</option>${Object.entries(categories).map(([id,name])=>`<option value="${id}">${name} (${catalog.filter(x=>x.category===id).length})</option>`).join("")}</select></div>
 ${catalog.map(x=>`<a class="item" data-group="${x.category}" href="${prefix}${x.slug}/"><span class="no">${no(x)}</span><strong>${esc(x.title)}</strong><span class="tag">${categories[x.category]}</span><time>${x.date}</time>↗</a>`).join("")}
 <p id="empty" hidden>此分类暂时没有作品。</p></section>`
 const parts=c.title.split(" ")
 const last=parts.pop()
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.title)} · Motion Daily</title>
<link rel="stylesheet" href="${prefix}site.css"><link rel="stylesheet" href="${url}demo.css">
<script defer src="${url}demo.js"></script></head>
<body><header><a class="brand" href="${prefix}"><i aria-hidden="true"></i>Motion Daily</a><nav><a href="${prefix}#archive">组件目录</a><a href="${github}">GitHub ↗</a></nav></header>
<main>
<div class="hero"><div><div class="tag">${home?"LATEST":"COMPONENT"} / ${no(c)}　 ·　${categories[c.category]}</div>
<h1>${esc(parts.join(" "))} <em>${esc(last)}</em></h1>
<p>${esc(c.description)}</p>
<div class="links"><a class="btn" href="${home?url:"#usage"}">${home?"查看组件 ↗":"使用方法 ↓"}</a><a href="${url}demo.html">HTML 演示 ↗</a><a href="${source}">源码 ↗</a></div></div>
<div class="stage"><div id="demo"></div><p class="hint">${esc(c.hint)}</p></div></div>
${home?list:`<section id="usage"><div class="row"><h2>使用方法</h2><time>${c.date}</time></div>
<div class="tools"><button aria-selected="true">React + TS</button><button aria-selected="false">HTML</button><button id="copy">复制代码</button></div>
<pre>${esc(c.react)}</pre><pre hidden>${esc(embed)}</pre>
<div class="links"><a href="${source}#readme">接入说明 ↗</a><a href="./embed.js" download>下载 JS ↓</a><a href="./embed.css" download>下载 CSS ↓</a><a href="./demo.html" download>下载演示页 ↓</a></div></section>`}
</main><footer>Motion Daily © ${c.date.slice(0,4)}<a href="${github}">kanice888-max ↗</a></footer>
<script>
const select=document.querySelector('select');
if(select) select.onchange=()=>{
  const rows=Array.from(document.querySelectorAll('.item'));
  rows.forEach(a=>a.hidden=!!select.value && a.dataset.group!==select.value);
  document.getElementById('empty').hidden=rows.some(a=>!a.hidden)
}
const tabs=document.querySelectorAll('[aria-selected]');
tabs.forEach((b,i)=>b.onclick=()=>{
  tabs.forEach(t=>t.setAttribute('aria-selected',String(t===b)));
  document.querySelectorAll('pre').forEach((p,n)=>p.hidden=i!==n);
})
const copy=document.getElementById('copy');
if(copy)copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(document.querySelector('pre:not([hidden])').textContent);copy.textContent='已复制'}
  catch{copy.textContent='请手动复制'}
  setTimeout(()=>copy.textContent='复制代码',1500)
}
</script></body></html>`
}
