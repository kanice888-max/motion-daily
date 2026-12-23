// Run after npm run build. Resolve URLs under the same subpath as GitHub Pages.
import assert from "node:assert/strict"
import {readFileSync,existsSync} from "node:fs"

const root=new URL("https://kanice888-max.github.io/motion-daily/")
const read=file=>readFileSync(file,"utf8")
const catalog=JSON.parse(read("catalog.json"))
const pending=new Set(["","trials/dot-ten/","docs/","muse/"])
for(const item of [...catalog,...JSON.parse(read("trials.json")).map(x=>({slug:"trials/"+x.slug}))]){
  pending.add(item.slug+"/")
  pending.add(item.slug+"/demo.html")
  if(item.promotedFrom){
    pending.add("trials/"+item.promotedFrom+"/")
    pending.add("trials/"+item.promotedFrom+"/demo.html")
  }
}
for(const path of pending){
  const html=read("dist/"+path+(path.endsWith(".html")?"":"index.html"))
  const page=new URL(path,root)
  const logo=html.match(/class="site-brand" href="([^"]+)"/)
  assert.equal(new URL(logo[1],page).href,root.href,path)
  assert.match(html,/@keyframes md-hop/)
  if(!path){
    assert.match(html,/href=".\/docs\/"/)
    assert.match(html,/class="cinema"/)
    assert.doesNotMatch(html,/class="gallery"|embed\.js|<video[^>]+src=/)
  }else assert.doesNotMatch(html,/class="cinema"/)
  if(["docs/","muse/","trials/dot-ten/"].includes(path)){
    const group=path==="muse/"?"muse":"dot"
    assert.equal((html.match(/class="site-hero gallery-item"/g)||[]).length,catalog.filter(c=>(c.collection??"dot")===group).length)
  }
  // Ignore JavaScript template strings while preserving actual script src attributes.
  const markup=html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi,"$1</script>")
  for(const [,url] of markup.matchAll(/(?:href|src|data-css|data-js)="([^"]+)"/g)){
    if(url.startsWith("data:")||url.startsWith("https:"))continue
    const target=new URL(url,page)
    assert.ok(target.pathname.startsWith(root.pathname),path+" "+url)
    const file=target.pathname.slice(root.pathname.length)
    assert.ok(existsSync("dist/"+file+(!file||file.endsWith("/")?"index.html":"")),path+" "+file)
  }
}
for(const clip of ["intro","intro-portrait","film","film-portrait"]){
  for(const format of ["mp4","webm"])assert.ok(existsSync("dist/"+clip+"."+format))
}
console.log("PASS",pending.size,"pages, local links, both libraries, animated marks and video sources")
