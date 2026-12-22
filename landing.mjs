// Graphic studies of four published components. No React bundles on the front page.
const repeat=(n,template)=>Array.from({length:n},(_,i)=>template(i)).join("")
const dial=`<svg viewBox="-100 -100 200 200" aria-hidden="true">
  <g transform="rotate(135)" fill="none" stroke-linecap="round">
    <circle r="90" stroke="#b5b7b7" stroke-width="2" pathLength="100" stroke-dasharray="75 25"/>
    <circle class="arc" r="90" stroke="#1c40d3" stroke-width="3" pathLength="100" stroke-dasharray="54 100"/>
  </g>
  ${repeat(41,i=>`<path d="M0 -86V-${i%5?81:76}" transform="rotate(${-135+i*6.75})" stroke="${i>28?'#a0a1a2':'#18191d'}" stroke-width="${i%5?1:1.6}"/>`)}
  <g class="needle"><path d="M0 -55V-77" stroke="#18191d" stroke-width="5" stroke-linecap="round"/><circle cy="-86" r="6" fill="#ff5726" stroke="white" stroke-width="1.5"/></g>
</svg>`

const dialog=`<dialog class="cinema" aria-label="Motion Daily 品牌动画" autofocus>
  <video playsinline preload="none" aria-label="品牌动画"></video>
  <div class="cinema-tools"><button type="button" id="sound">开启声音</button><button type="button" id="leave">跳过 ↗</button></div>
</dialog>
<script>
  if(new URLSearchParams(location.search).has("category") || /^#(archive$|work-)/.test(location.hash)){
    location.replace("./docs/"+location.search+location.hash)
  }else if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    try{
      if(!localStorage.getItem("motion-daily-intro-v1")){
        const modal=document.querySelector(".cinema")
        modal.showModal()
        setTimeout(()=>{if(!document.getElementById("leave").onclick)modal.close()},6000)
      }
    }catch{}
  }
</script>`

const hero=`<main class="showcase">
  <div class="hero-title">
    <h1>Motion <em>Daily<span class="stop"></span></em></h1>
    <p>每天探索一种有用的交互动效。<br>原创组件，支持 React 和 HTML。</p>
    <div class="actions">
      <a href="./docs/" class="open-docs">查看 Docs <svg aria-hidden="true" width="21" height="18" viewBox="0 0 21 18"><path d="M1 9h18m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></a>
      <button type="button" id="watch"><svg aria-hidden="true" width="15" height="16" viewBox="0 0 15 16"><path d="M2 1.5v13L13 8Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="currentColor"/></svg>品牌短片</button>
    </div>
  </div>
  <a href="./crest/" class="sample wave" aria-label="查看 Crest Slider"><div>
    <span>Intensity</span><strong>64<sup>%</sup></strong>
    <div class="ticks">${repeat(47,i=>`<i style="--h:${i%5?8:16}%"></i>`)}<b></b></div>
    <div class="scale"><span>00</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
  </div></a>
  <a href="./muse-gear-dial/" class="sample gear" aria-label="查看 Gear Dial"><div>${dial}<strong>72<sup>%</sup></strong></div></a>
  <a href="./dot-peel-ticket/" class="sample stub" aria-label="查看 Peel Ticket"><div>
    <div class="slip"><div class="stub-top">MOTION DAILY <span>№ 0784</span></div>
    <div class="price"><sup>£</sup>84.00</div><span class="stamp">PAID</span>
    <div class="barcode"></div><div class="serial">0 7840 2212 0026</div></div>
    <div class="fold"><span>RECEIPT</span><b>✳</b></div>
  </div></a>
  <a href="./dot-paragraph-loom/" class="sample type" aria-label="查看 Paragraph Loom"><div>
    <div class="poster"><span>Flow</span><em>Follows.</em></div><div class="guide"><i>↔</i></div>
  </div></a>
</main>
<footer class="film-footer"><button type="button" id="replay"><svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 9a7 7 0 1 1 1 5M3 3v6h6"/></svg>重播片头</button></footer>`
export const landing={dialog,hero}
