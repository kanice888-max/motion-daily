(() => {
  const cinema=document.querySelector(".cinema")
  const movie=cinema.querySelector("video")
  const leave=document.querySelector("#leave")
  const sound=document.querySelector("#sound")
  const reduced=matchMedia("(prefers-reduced-motion: reduce)")
  window.addEventListener("hashchange",()=>{
    if(/^#(archive$|work-)/.test(location.hash))location.replace("./docs/"+location.search+location.hash)
  })
  const canPlayMP4=movie.canPlayType("video/mp4; codecs=\"avc1.64002a, mp4a.40.2\"")
  let timeout,run=0
  function stop(){
    ++run
    clearTimeout(timeout)
    movie.pause()
    cinema.close()
    movie.removeAttribute("src")
    movie.load()
  }
  function play(clip,first=false){
    const token=++run
    const version=clip+(matchMedia("(orientation: portrait)").matches?"-portrait":"")
    const intro=clip==="intro"
    leave.querySelector("span").textContent=intro?"跳过":"关闭"
    sound.hidden=!intro
    sound.textContent=first?"开启声音":"静音"
    cinema.classList.toggle("feature",!intro)
    movie.controls=!intro
    movie.muted=first
    if(!cinema.open)cinema.showModal()
    const fail=()=>{
      if(token!==run)return
      stop()
      if(!first)location.assign("./"+version+".mp4")
    }
    movie.src="./"+version+(canPlayMP4?".mp4":".webm")
    // An unplayable clip must never obstruct navigation.
    timeout=setTimeout(fail,first?5900:12000)
    movie.play().then(()=>{
      if(token!==run)return
      clearTimeout(timeout)
      if(intro)timeout=setTimeout(stop,4900)
    }).catch(fail)
  }
  movie.addEventListener("ended",stop)
  cinema.addEventListener("cancel",e=>{e.preventDefault();stop()})
  leave.onclick=stop
  sound.onclick=()=>{
    movie.muted=!movie.muted
    sound.textContent=movie.muted?"开启声音":"静音"
  }
  document.querySelector("#watch").onclick=()=>play("film")
  document.querySelector("#replay").onclick=()=>play("intro")
  if(cinema.open){
    try{localStorage.setItem("motion-daily-intro-v1","1")}catch{}
    play("intro",true)
  }
  window.addEventListener("pagehide",()=>{if(cinema.open)stop()})
  const stage=document.querySelector(".showcase")
  const samples=[...stage.querySelectorAll(".sample")]
  const bars=[...stage.querySelectorAll(".ticks i")]
  const dial=stage.querySelector(".gear strong")
  const reading=stage.querySelector(".wave strong")
  let last=-100
  let raf=0
  function tick(now){
    if(now-last<30&&now>=last){raf=requestAnimationFrame(tick);return}
    last=now
    const v=.56+.26*Math.sin(now*.00158)
    const n=Math.round(59+22*Math.sin(now*.0019+1))
    stage.style.setProperty("--cursor",v*100+"%")
    stage.style.setProperty("--dial",n)
    dial.firstChild.nodeValue=n
    reading.firstChild.nodeValue=Math.round(v*100)
    bars.forEach((bar,i)=>{
      const delta=i/46-v
      bar.style.height="calc(var(--h) + "+Math.round(58*Math.exp(-delta*delta*75))+"%)"
      bar.style.background=Math.abs(delta)<.011?"#ff632f":delta<0?"white":"#8095ff"
    })
    raf=requestAnimationFrame(tick)
  }
  function animate(){
    cancelAnimationFrame(raf)
    if(!document.hidden&&!cinema.open&&!reduced.matches)raf=requestAnimationFrame(tick)
  }
  new MutationObserver(animate).observe(cinema,{attributes:true,attributeFilter:["open"]})
  reduced.addEventListener("change",animate)
  document.addEventListener("visibilitychange",animate)
  tick(200)
  animate()
  stage.addEventListener("pointermove",e=>{
    if(reduced.matches||e.pointerType!=="mouse")return
    samples.forEach((card,i)=>{
      const depth=[20,31,29,17][i]
      card.style.translate=(e.clientX/innerWidth-.5)*depth+"px "+(e.clientY/innerHeight-.5)*depth+"px"
    })
  })
})()
