const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const overview = $('dialog video')
const players = []
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>'

function options(selector, change) {
  const buttons = [...$(selector).querySelectorAll('button')]
  buttons.forEach((button,index) => button.onclick = () => {
    buttons.forEach(item => item.setAttribute('aria-pressed',item===button))
    change(index,button)
  })
}

// One timeline per figure. Shorter clips hold their last frame.
function player(selector) {
  const screen = $(selector+' .screen')
  const clips = [...screen.querySelectorAll('video')]
  const controls = screen.querySelector('.controls')
  controls.insertAdjacentHTML('afterbegin','<button></button><input type="range" min="0" max="1000" value="0" aria-label="Video position"><output></output>')
  controls.insertAdjacentHTML('beforeend','<button aria-label="Full screen">'+icon('full')+'</button>')
  const [toggle,full] = controls.querySelectorAll(':scope > button')
  const bar = controls.querySelector('input')
  const time = controls.querySelector('output')
  let visible = false, enabled = !matchMedia('(prefers-reduced-motion: reduce)').matches
  let primary = clips[0]
  let version = 0
  const clock = t => Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  function paint() {
    const running = !primary.paused
    toggle.innerHTML = icon(running?'pause':'play')
    toggle.setAttribute('aria-label',running?'Pause':'Play')
  }
  function update() {
    const t = primary.currentTime, end = primary.duration || 0
    time.value = end ? clock(t)+' / '+clock(Math.round(end)) : '–:––'
    bar.value = end ? 1000*t/end : 0
    if(!primary.paused) for(const clip of clips) {
      if(clip!==primary && t<clip.duration && Math.abs(clip.currentTime-t)>.12) clip.currentTime=t
    }
  }
  function seek(t) {
    clips.forEach(clip => {if(clip.readyState) clip.currentTime=Math.min(t,clip.duration)})
    update()
  }
  function sync() {
    const run = visible && enabled && !dialog.open && !document.hidden
    const request = ++version
    if(!run) clips.forEach(clip => clip.pause())
    else {
      if(primary.ended) seek(0)
      Promise.all(clips.filter(c=>!c.ended || primary.currentTime<c.duration).map(c=>c.play())).catch(()=>{
        if(version===request){enabled=false;sync()}
      })
    }
    paint()
  }
  for(const clip of clips) {
    clip.muted = true
    clip.onloadedmetadata = () => {
      primary = clips.reduce((a,b)=>(b.duration||0)>(a.duration||0)?b:a)
      update()
    }
    clip.onplay = clip.onpause = paint
    clip.ontimeupdate = () => {if(clip===primary) update()}
    clip.onended = () => {if(clip===primary && enabled){seek(0);sync()}}
    clip.onclick = () => toggle.click()
  }
  toggle.onclick = () => {enabled=primary.paused;visible=true;sync()}
  bar.oninput = () => {
    if(!primary.duration)return
    seek(primary.duration*bar.value/1000)
    if(enabled) sync()
  }
  if(!document.fullscreenEnabled) full.hidden=true
  full.onclick = () => document.fullscreenElement ? document.exitFullscreen() : screen.requestFullscreen()
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    if(visible) clips.forEach(c=>c.preload='auto')
    sync()
  },{threshold:0.15}).observe(screen)
  players.push(sync)
  paint()
  update()
  return (names,labels) => {
    version++
    clips.forEach((clip,i)=>{
      clip.poster='media/'+names[i]+'.jpg'
      clip.src='media/'+names[i]+'.mp4'
      clip.setAttribute('aria-label',labels[i])
      clip.load()
    })
    sync()
  }
}
const demo = player('#demo')
options('#demo .switch',(index,button)=>{
  const policy = button.textContent
  demo([policy+'-before',policy+'-after',policy+'-bev'],[policy+' before fine-tuning',policy+' after fine-tuning',policy+' overhead comparison'])
  $('#scene').textContent=index
    ? 'In this closed-loop simulation, DriveWAM enters the intersection as a truck crosses. After fine-tuning, it yields to the truck.'
    : 'In this closed-loop simulation, Epona hits the car ahead. After fine-tuning, it slows down and leaves a gap.'
})
const gallery = player('#rollout')
options('#gallery .switch',(index,button)=>{
  gallery([button.dataset.clip],[button.textContent+' comparison'])
  $('#rollout figcaption').textContent=[
    'As the camera car accelerates, the gap to the white SUV closes.',
    'A vehicle moves in from the left as the camera car slows down.',
    'A vulnerable road user appears in the headlights on a residential street.',
    'As the camera car turns at the intersection, a red car comes into its path.'
  ][index]
})
player('#plans')

const refresh = () => players.forEach(sync=>sync())
document.addEventListener('visibilitychange',refresh)
$('#watch').onclick=()=>{
  dialog.showModal()
  refresh()
  overview.play().catch(()=>{})
}
$('dialog button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog) dialog.close()}
dialog.onclose=()=>{overview.pause();refresh()}

