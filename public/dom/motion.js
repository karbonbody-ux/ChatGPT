// The whole desk performance is one take. Scroll, the play button and its
// reverse all address the same timeline, including after a change of direction.
export const watchButton=`<button class="cream pill watch" data-go="next">
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10.5"/>
    <circle cx="12" cy="12" r="10.5" pathLength="1"/>
    <path class="playGlyph" d="M10 7.5 17 12l-7 4.5z"/>
    <path class="pauseGlyph" d="M8.5 8h2.5v8H8.5zM13 8h2.5v8H13z"/>
  </svg>
  <span>Смотреть</span>
</button>`

export function setupMotion(stage,reduced,onChange){
 const take=document.createElement('div')
 take.id='take'
 take.setAttribute('aria-hidden','true')
 take.innerHTML='<img alt=""><video muted playsinline preload="auto" disablepictureinpicture tabindex="-1"></video>'
 const video=take.querySelector('video'),poster=take.firstElementChild
 video.muted=true
 video.disableRemotePlayback=true
 stage.querySelector('#cinema').append(take)
 const fps=24
 let playing=false
 let active=false,loaded=false,failed=false,showing=false
 let requested=-1,wanted=0,position=0,from=0,to=0,since=0,raf=0
 const enabled=()=>!reduced.matches&&!failed
 const ready=()=>showing&&enabled()
 function reveal(on){
  if(showing===on)return
  showing=on
  take.classList.toggle('ready',on)
  stage.toggleAttribute('data-film',on)
 }
 function load(){
  if(loaded||!enabled())return
  loaded=true
  video.src=new URL('./art/motion.mp4',import.meta.url).href
 }
 // Never stack pending seeks. On slower decoders, go straight to the latest
 // requested frame as soon as the preceding one has been presented.
 function seek(){
  if(playing||!active||!enabled()||video.readyState<1||video.seeking||!Number.isFinite(video.duration))return
  if(requested!==wanted){
   requested=wanted
   // Aim inside the frame, avoiding either side of the timestamp boundary.
   video.currentTime=Math.min(video.duration-.001,(wanted+.4)/fps)
  }else if(video.readyState>=2)reveal(true)
 }
 video.addEventListener('loadedmetadata',seek)
 video.addEventListener('loadeddata',seek)
 video.addEventListener('seeked',seek)
 video.addEventListener('error',()=>{
  failed=true
  reveal(false)
  onChange()
 })
 function pose(p){
  position=p
  stage.style.setProperty('--pose',p)
  wanted=Math.round(p*120)
  seek()
 }
 function interpolate(now){
  const t=Math.min(1,Math.max(0,(now-since)/190))
  pose(t===1?to:to+(from-to)*(1-t)**3)
  return t<1
 }
 function tick(now){
  raf=interpolate(now)?requestAnimationFrame(tick):0
 }
 function render(x,timed){
  const entering=!active
  active=x>=1&&x<4
  if(x<4)load()
  if(!active&&entering)return
  take.classList.toggle('visible',active)
  stage.toggleAttribute('data-take',active)
  if(!active){
   cancelAnimationFrame(raf)
   raf=0
   reveal(false)
   return
  }
  const key=x<2?'first':'last'
  if(poster.dataset.still!==key){
   poster.dataset.still=key
   poster.src=new URL('./art/motion-'+key+'.jpg',import.meta.url).href
  }
  if(!enabled())reveal(false)
  const p=Math.min(1,x-1)
  if(entering||timed||!ready()){
   cancelAnimationFrame(raf)
   raf=0
   to=p
   pose(p)
  }else if(p!==to){
   const now=performance.now()
   if(raf)interpolate(now)
   from=position
   to=p
   since=now
   if(!raf)raf=requestAnimationFrame(tick)
  }
 }
 function controls(playing){
  const button=stage.querySelector('.watch')
  if(!button)return
  const label=!enabled()?'Дальше':playing?'Пауза':'Смотреть'
  const text=button.querySelector('span')
  if(text.textContent!==label){
   text.textContent=label
   button.classList.toggle('running',playing)
  }
  button.classList.toggle('still',!enabled())
  button.setAttribute('aria-label',label==='Смотреть'?'Смотреть сцену за чертежом':label)
 }
 // Use the native decoder clock for uninterrupted forward playback. Scrubbing
 // and reverse motion are still addressed by frame number.
 function startForward(){
  if(!ready()||video.seeking||raf||Math.abs(wanted-requested)>1)return false
  playing=true
  video.play().catch(()=>{playing=false})
  return true
 }
 function stopForward(){
  if(!playing)return
  playing=false
  video.pause()
  requested=-1
  seek()
 }
 function progress(){
  return playing?Math.min(1,video.currentTime/5):null
 }
 return {render,controls,ready,enabled,startForward,stopForward,progress}
}
