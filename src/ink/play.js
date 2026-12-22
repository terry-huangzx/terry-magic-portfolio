import collegeUrl from './art/college.webp'
import {stage} from './stage'
import {follow,spinYaw,turnYaw} from './float'
import {score,arrival,endTime} from './score'
import experienceUrl from './art/experience.webp'
import aceUrl from './art/ace.webp'
import brushUrl from './art/brush.webp'
import cityUrl from './art/skyline.webp'
import motifsUrl from './art/motifs.webp'
import portraitsUrl from './art/portraits.webp'
import worksUrl from './art/works-v2.webp'
import campusUrl from './art/campus.webp'
import grandUrl from './art/grand.webp'
import {keyCamera,positionKeys} from './keybed'

const clamp=x=>Math.min(1,Math.max(0,x))

export async function start(page,signal,setIndex,switchSection,schoolRef){
  const find=s=>page.querySelector(s)
  const canvas=find('canvas'), replay=find('.replay'), choices=page.querySelectorAll('.choice')
  const gallery=find('.gallery'), back=find('.back'), ace=find('.ace'),king=find('.king')
  const overview=find('.index'),detail=find('.detail'),backLabel=find('.back span')
  const school=find('.school'),queen=find('.queen')
  const about=find('.about'),jack=find('.jack'),piano=find('.play-piano')
  const keys=find('#keyboard'),exitAbout=find('.exit-about')
  const keyboardOpen=()=>piano.getAttribute('aria-expanded')==='true'
  const beyondWork=()=>about.dataset.personal==='true'
  let jackHover=0,recitalTime=0,keyLift=0,personalPhase=0,grandBox
  let skillPhase=0,queenHover=0,schoolTime=0
  let section='projects',origin=ace
  let entries=[...overview.querySelectorAll('.entry')]
  let emphasis=entries.map(()=>({value:0,speed:0}))
  let boxes,selected=false,zoom=0
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,depth:false})
  const load=async src=>{const img=new Image();img.src=src;await img.decode();return img}
  let scene,assets
  try{
    if(gl){
      assets=await Promise.all([aceUrl,brushUrl,cityUrl,motifsUrl,portraitsUrl,worksUrl,campusUrl,experienceUrl,collegeUrl,grandUrl].map(load))
      await document.fonts.load('400 96px Cormorant')
      if(signal.aborted)return
      scene=stage(gl,...assets)
    }
  }catch(error){console.error(error)}
  const reduced=()=>!scene||media.matches
  let track,request,last,seconds=reduced()?arrival+1:0,clock=0
  let spinTime=0,yaw=0
  let progress=0,open=false,index=0,flip=0,step=0,hover=0,kingHover=0,hot=null
  const gaze=[0,0], pan=[0,0]
  const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal})
  function layout(){
    const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2,Math.sqrt(2750000/(w*h)))
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    track=score(w/h)
    boxes=null
    grandBox=null
  }
  function render(){
    const atRest=seconds>=endTime
    if(replay.classList.contains('end')!==atRest){
      replay.classList.toggle('end',atRest)
      find('.replay span').textContent=atRest?'Replay':'Skip'
      find('.replay path').setAttribute('d',atRest?'M4 4v6h6M4 10a8.5 8.5 0 1 1 1.4 7':'M2 12h19m-7-7 7 7-7 7')
    }
    replay.hidden=!scene||open||progress>0
    const campus=section==='education',bio=section==='about'
    gallery.hidden=!progress||campus||bio
    about.hidden=!progress||!bio
    about.inert=!open||progress<1||!bio
    let keyView
    if(!about.hidden){
      about.style.setProperty('--reveal',clamp((progress-.62)/.36))
      if(!grandBox){
        const {x,y,width,height}=find('.grand').getBoundingClientRect()
        grandBox=[(x+width/2)/innerWidth,(y+height/2)/innerHeight,width/innerWidth,height/innerHeight]
      }
      keyView=keyCamera(grandBox,pan,keyLift,innerWidth/innerHeight)
      about.style.setProperty('--approach',keyView.approach)
      if(keyLift>0||keys.style.opacity!=='0')
        positionKeys(keys,keyView,innerWidth,innerHeight)
    }
    school.hidden=!progress||!campus
    school.inert=!open||progress<1||!campus
    if(!school.hidden){
      school.style.setProperty('--reveal',clamp((progress-.62)/.36))
      school.classList.toggle('landed',progress>.66)
    }
    if(!gallery.hidden&&!boxes){
      // Measure only after the grid is laid out, including after a resize.
      boxes=entries.map(entry=>{
        const {left,top,width,height}=entry.querySelector('.print').getBoundingClientRect()
        return {x:(left+width/2)/innerWidth,y:(top+height/2)/innerHeight,height:height/innerHeight}
      })
    }
    gallery.inert=!open||progress<1
    if(!gallery.hidden){
      const reveal=clamp((progress-.68)/.30)
      gallery.style.setProperty('--reveal',reveal)
      gallery.style.setProperty('--detail',clamp((zoom-.41)/.56))
      overview.inert=selected||zoom>0
      overview.style.visibility=zoom>=.41?'hidden':'visible'
      overview.style.opacity=clamp(1-zoom*2.5)
      detail.hidden=zoom===0
      detail.inert=!selected||zoom<1
      const label=!selected?'Back to deck':section==='experience'?'All roles':'All projects'
      if(backLabel.textContent!==label)backLabel.textContent=label
      if(progress<1||overview.dataset.arrived!=='yes'){
        entries.forEach((entry,i)=>{
          const p=clamp((reveal-(i*7%10)*.032)/.71)
          entry.lastElementChild.style.transform='translateY('+((1-p)**2*26)+'px)'
          entry.lastElementChild.style.opacity=p
        })
        overview.dataset.arrived=progress===1?'yes':'no'
      }
      gallery.style.setProperty('--read',1-Math.sin(Math.PI*flip)**4)
    }
    find('header').hidden=progress>.4
    const state=track(seconds,hover,kingHover,queenHover,jackHover)
    state.pan=pan
    find('nav').hidden=progress>=.20
    if(progress<.20){
      choices.forEach((el,i)=>{
        const {x,y,height,opacity}=state.nav[i]
        const visible=opacity*clamp(1-progress*5)
        el.hidden=!visible
        if(!visible)return
        el.style.left=x*100+'%'
        el.style.top=y*100+'%'
        el.style.height=height*100+'%'
        el.style.opacity=visible
        const dx=[-1,1,1,-1][i],dy=[.45,-.7,.7,-.5][i]
        el.firstElementChild.style.transform=progress?
          'translate('+dx*progress*130+'vw,'+dy*progress*160+'vh)':''
      })
    }
    jack.disabled=queen.disabled=king.disabled=ace.disabled=open||progress>0||seconds<arrival-.62
    if(!scene)return
    if(!progress){
      scene.paint(state)
      return
    }
    scene.gallery.paper(state)
    if(progress<.90)scene.paint({...state,away:progress})
    if(progress>.10&&bio){
      scene.recital.draw({...state,away:1-progress},grandBox,recitalTime,keyView,personalPhase)
    }else if(progress>.10&&campus){
      const away=Math.max(1-progress,skillPhase)
      const drift=reduced()?[0,0]:[pan[0]+.21*Math.sin(schoolTime*.54),pan[1]+.16*Math.sin(schoolTime*.42)]
      if(away<.9)scene.school({...state,pan:drift,away},away+(reduced()?0:.48*Math.exp(-schoolTime*2)))
    }else if(progress>.10){
      const tilt=turnYaw(yaw,step,flip)
      scene.gallery.draw({...state,away:1-progress,section},boxes,index,zoom,tilt,clock,emphasis)
    }
  }
  function select(next){
    if(!open||progress!==1)return
    yaw=next===null?turnYaw(yaw,step,flip):0
    spinTime=step=flip=0
    selected=next!==null
    if(selected){
      index=next
      setIndex(index)
    }
    if(reduced())zoom=+selected
    resume()
    if(reduced())(selected?back:entries[index]).focus({preventScroll:true})
  }
  function goBack(){
    if(section==='about'&&beyondWork()){
      exitAbout.click()
      return
    }
    if(section==='education'&&schoolRef.current.back())return
    if(selected)select(null)
    else if(!zoom)visit(false)
  }
  function focusAfterDeal(){
    const destination=section==='education'?find('.exit-school'):section==='about'?find('.exit-about'):back
    ;(open?destination:origin).focus({preventScroll:true})
  }
  function change(by){
    index=(index+entries.length+by)%entries.length
    setIndex(index)
  }
  // Explicit replay is allowed in reduced motion. Freeze only once the
  // four choices have landed, not when the signature finishes.
  let replaying=false
  function animating(){
    return !reduced()||seconds<arrival+1||progress!==+open||zoom!==+selected||step
  }
  function frame(now){
    if(document.hidden)return
    if(reduced()&&!replaying&&seconds<arrival+1)seconds=arrival+1
    if(seconds>=arrival+1)replaying=false
    const dt=last==null?0:Math.min(.09,(now-last)*.001)
    if((seconds>=arrival&&!open&&progress===0)&&dt<.032&&last!=null){
      request=requestAnimationFrame(frame)
      return
    }
    last=now
    const transition=progress!==+open
    const focusing=zoom!==+selected
    if(transition){
      progress=clamp(progress+(open?1:-1)*dt/1.62)
      if(!open&&section==='about')keyLift=Math.max(0,keyLift-dt*2.8)
    }else if(!open){
      // Advance the original score faster, leaving idle drift at real speed.
      seconds+=dt*(seconds<endTime?1.43:seconds<arrival+.74?1.85:1)
      const ease=1-Math.exp(-dt*7)
      hover+=(+(hot===ace)-hover)*ease
      queenHover+=(+(hot===queen)-queenHover)*ease
      kingHover+=(+(hot===king)-kingHover)*ease
      jackHover+=(+(hot===jack)-jackHover)*ease
      for(let i=0;i<2;i++)pan[i]+=(gaze[i]-pan[i])*(1-Math.exp(-dt*3.1))
    }else if(section==='education'||section==='about'){
      for(let i=0;i<2;i++)pan[i]+=(gaze[i]-pan[i])*(1-Math.exp(-dt*3.1))
      if(section==='about'){
        recitalTime+=dt
        personalPhase=clamp(personalPhase+(beyondWork()?1:-1)*dt/.85)
        keyLift=clamp(keyLift+(keyboardOpen()?1:-1)*dt/1.08)
      }else{
        schoolTime+=dt
        skillPhase=clamp(skillPhase+(school.dataset.mode==='skills'?1:-1)*dt/.89)
      }
    }else{
      clock+=dt
      if(focusing)zoom=clamp(zoom+(selected?1:-1)*dt/.52)
      const target=selected?null:overview.querySelector('.entry:hover')||overview.querySelector('.entry:focus-visible')
      entries.forEach((entry,i)=>follow(emphasis[i],entry===target,dt))
      if(step){
        const next=flip+dt/.68
        if(flip<.5&&next>=.5)change(step)
        flip=next
        if(flip>=1)spinTime=yaw=step=flip=0
      }else if(selected&&!focusing&&!reduced()){
        spinTime=(spinTime+dt)%16
        yaw=spinYaw(spinTime)
      }
    }
    render()
    if(focusing&&zoom===+selected)(selected?back:entries[index]).focus({preventScroll:true})
    if(transition&&progress===+open)focusAfterDeal()
    if(animating())request=requestAnimationFrame(frame)
  }
  function resume(){
    cancelAnimationFrame(request)
    last=null
    render()
    if(!document.hidden&&animating())
      request=requestAnimationFrame(frame)
  }
  function jump(skip){
    if(open||progress>0)return
    replaying=!skip&&reduced()
    seconds=skip?arrival+1:0
    resume()
  }
  function deal(next){
    if(progress||open)return
    prepare(next)
    visit(true)
  }
  function prepare(next){
    origin=next==='experience'?king:next==='education'?queen:next==='about'?jack:ace
    if(next==='about'){
      section=next
      switchSection(next)
      recitalTime=keyLift=personalPhase=0
      scene?.recital.reset()
      return
    }
    if(next==='education'){
      section=next
      switchSection(next)
      schoolTime=skillPhase=0
      return
    }
    if(section!==next){
      section=next
      index=0
      switchSection(section)
      entries=[...overview.querySelectorAll('.entry')]
      emphasis=entries.map(()=>({value:0,speed:0}))
      boxes=null
      overview.dataset.arrived='no'
    }
  }
  function visit(next){
    if(open===next)return
    open=next
    step=flip=0
    if(reduced())progress=+open
    resume()
    if(reduced())focusAfterDeal()
  }
  function turn(by){
    if(!selected||zoom!==1||step)return
    if(reduced())change(by)
    else step=by
    resume()
  }
  layout()
  page.classList.add(scene?'ready':'fallback')
  listen(page,'pointermove',e=>{
    if(e.pointerType==='touch'||(open&&section!=='education'&&section!=='about')||reduced())return
    gaze[0]=e.clientX/innerWidth-.5
    gaze[1]=e.clientY/innerHeight-.5
  })
  listen(page,'pointerleave',()=>gaze.fill(0))
  for(const [button,name] of [[ace,'projects'],[king,'experience'],[queen,'education'],[jack,'about']]){
    listen(button,'pointerenter',()=>{hot=button})
    listen(button,'pointerleave',()=>{hot=null})
    listen(button,'click',()=>deal(name))
  }
  listen(back,'click',goBack)
  listen(exitAbout,'click',()=>{if(!beyondWork())visit(false)})
  listen(about,'pianonote',e=>{
    if(!scene){
      about.dataset.card=['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][e.detail-60]
      return
    }
    if(reduced()){
      scene.recital.reset()
      scene.recital.note(e.detail,recitalTime-1.18)
      render()
    }else scene.recital.note(e.detail,recitalTime)
  })
  listen(about,'aboutchange',()=>{
    if(!keyboardOpen()){
      scene?.recital.reset()
      delete about.dataset.card
    }
    if(reduced()){keyLift=+keyboardOpen();personalPhase=+beyondWork();resume()}
    const target=!beyondWork()?find('.beyond'):keyboardOpen()?exitAbout:piano
    target.focus({preventScroll:true})
  })
  listen(school,'schoolchange',()=>{
    if(reduced())skillPhase=+(school.dataset.mode==='skills')
    resume()
  })
  listen(school,'click',event=>{
    if(event.target.closest('.exit-school'))return goBack()
    const link=event.target.closest('[data-related]')
    if(!link||!open||progress!==1)return
    prepare(link.dataset.related)
    select(Number(link.dataset.item))
    schoolRef.current.reset()
  })
  listen(overview,'click',event=>{
    const i=entries.indexOf(event.target.closest('.entry'))
    if(i>=0)select(i)
  })
  listen(replay,'click',()=>jump(seconds<endTime))
  for(const btn of page.querySelectorAll('[data-step],.turn'))
    listen(btn,'click',()=>turn(Number(btn.dataset.step||1)))
  let swipe
  listen(page,'touchstart',e=>{swipe=e.touches[0]})
  listen(page,'touchend',e=>{
    if(!swipe||!open)return
    const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
    if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.5))turn(dx<0?1:-1)
    swipe=null
  })
  listen(window,'keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
    if(e.key==='Escape'){
      if(open)goBack()
      else if(seconds<arrival)jump(true)
    }else if(open){
      if(e.key==='ArrowRight')turn(1)
      if(e.key==='ArrowLeft')turn(-1)
    }else if(e.key.toLowerCase()==='r'&&scene)jump(false)
  })
  listen(media,'change',()=>{
    replaying=false
    if(reduced()){
      gaze.fill(0);pan.fill(0)
      progress=+open
      keyLift=+keyboardOpen()
      personalPhase=+beyondWork()
      skillPhase=+(school.dataset.mode==='skills')
      zoom=+selected
      for(const a of emphasis)a.value=a.speed=0
      seconds=arrival+1
      spinTime=yaw=step=flip=0
    }
    resume()
  })
  listen(document,'visibilitychange',resume)
  listen(window,'resize',()=>{layout();resume()})
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(request)})
  listen(canvas,'webglcontextrestored',()=>{scene=stage(gl,...assets);layout();resume()})
  if(import.meta.env.DEV)window.seekFrame=(time,f=0)=>{
    cancelAnimationFrame(request)
    seconds=time;open=f>0;progress=f;selected=false;zoom=spinTime=yaw=step=flip=0
    boxes=null
    render()
  }
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(request)
    if(import.meta.env.DEV)delete window.seekFrame
  })
  resume()
}
