import React, {forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState} from 'react'
import {university, toolkit, experiences, projects} from '../data'
import {BlankDeck} from './BlankDeck'
import {BrushMark} from './BrushMark'
import './school.css'
import {FieldIntro,FieldMark} from './FieldMark'

function Campus({onField,onSkills,Arrow}){
  return <div className="campus">
    <div className="school-heading">
      <p className="small-caps">Bachelor’s degree · {university.dates}</p>
      <h2>{university.name}</h2>
      <p className="standing">CGPA {university.cgpa} / 4.0 <i/> Dean’s List every year <i/> ASIP</p>
    </div>
    <div className="disciplines" role="group" aria-label="Fields of study">
      {university.fields.map((field,i)=><button key={field.name} onClick={event=>onField(i,event.currentTarget.querySelector('.subject-mark').getBoundingClientRect())}>
        <FieldMark icon={field.icon}/>
        <span className="field-name">{field.name} <Arrow angle={-35}/></span>
        <span className="qualification">{field.degree}{field.focus&&' · '+field.focus}</span>
      </button>)}
    </div>
    <svg className="confluence" viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden="true">
      <path pathLength="1" d="M2 2 C4 53 233 16 294 77"/>
      <path pathLength="1" d="M300 1 Q298 33 300 73"/>
      <path pathLength="1" d="M598 2 C592 51 366 18 306 77"/>
    </svg>
    <button className="to-skills skills-link" onClick={onSkills}>
      Explore Skills <Arrow angle={-25}/>
    </button>
  </div>
}

function Courses({field}){
  return <div className="field-view">
    <div className="school-heading">
      <p className="small-caps">{field.degree}{field.focus&&' · '+field.focus}</p>
      <h2>{field.name}</h2>
      <p className="relation"><strong>Related fields</strong> {field.related}</p>
    </div>
    <h3 className="small-caps">Related courses</h3>
    <ul>{field.courses.map((course,i)=><li key={course} style={{'--course':i}}>{course}</li>)}</ul>
  </div>
}

function Application({item:[skill,id,area]}){
  const role=experiences.findIndex(row=>row.id===id)
  const index=role>=0?role:projects.findIndex(row=>row.id===id)
  return <div className="application" aria-live="polite">
    <span className="small-caps">{skill}</span>
    {id?<button data-related={role>=0?'experience':'projects'} data-item={index}>
      {role>=0?experiences[role].subtitle:projects[index].title} <span>↗</span>
    </button>:<span>{area}</span>}
  </div>
}

const allSkills=toolkit.flatMap(group=>group.items)
const categories=[{name:'All',items:allSkills},...toolkit]

// The same centre is used for gathering and dealing, even when a narrow
// screen wraps the deck into six rows. Measure the untransformed slots.
function SkillDeck({group,gather,onGather,onPick,active}){
  const fan=useRef(null)
  const {items,name}=categories[group]
  useLayoutEffect(()=>{
    const board=fan.current
    const measure=()=>{
      for(const button of board.children){
        const slot=button.querySelector('.packet')
        const x=board.clientWidth/2-button.offsetLeft-slot.offsetLeft-slot.offsetWidth/2
        const y=board.clientHeight/2-button.offsetTop-slot.offsetTop-slot.offsetHeight/2
        button.style.setProperty('--dx',x+'px')
        button.style.setProperty('--dy',y+'px')
      }
    }
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(board)
    return ()=>observer.disconnect()
  },[])
  return <div ref={fan} className={'skill-fan '+(group===0?'all ':'filtered ')+(gather?'gather':'deal')}
    role="group" aria-label={name+' skills'}>
    {items.map(([skill],i)=>{
      const side=i%2===0?-1:1
      const pose={
        '--n':i, '--order':(i*7)%items.length, '--side':side,
        '--offset':((i*13+3)%11-5), '--tilt':((i*11+1)%25-12)+'deg',
        '--yaw':((i*19+5)%57-28)+'deg', '--dist':((i*43+28)%151-104)+'px',
        '--period':(5.1+(i*17%29)/7)+'s','--phase':(-i*2.73)+'s',
        '--roll':(i%2?1:-1)*(3+i%5)+'deg'
      }
      return <button key={skill} style={pose} aria-pressed={active===i}
        onPointerMove={e=>{if(e.pointerType==='mouse')onPick(i,false)}}
        onFocus={()=>onPick(i,false)} onClick={()=>onPick(i,true)}>
        <span className="packet" onAnimationEnd={event=>{
          if(i===0&&event.animationName==='gather-cards')onGather()
        }}>
          <span className="leaf">
            <span className="skill-back" aria-hidden="true">T</span>
            <span className="card-paper print-mark"><BrushMark name={skill}/></span>
          </span>
        </span>
        <span className="skill-name">{skill==='Labelme / LabelImg'?<>Labelme /<wbr/> LabelImg</>:skill}</span>
      </button>
    })}
  </div>
}

function Skills(){
  const [group,setGroup]=useState(0)
  const [shown,setShown]=useState(0)
  const [active,setActive]=useState(null)
  const pinned=useRef(false)
  const gathering=group!==shown
  useLayoutEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const finish=()=>{if(motion.matches)setShown(group)}
    finish()
    motion.addEventListener('change',finish)
    return ()=>motion.removeEventListener('change',finish)
  },[group])
  function choose(i){
    pinned.current=false
    setActive(null)
    setGroup(i)
  }
  function pick(i,lock){
    if(gathering||(!lock&&(pinned.current||active===i)))return
    pinned.current=lock&&!(pinned.current&&active===i)
    setActive(i)
  }
  return <div className={'skills-view'+(shown!==0?' compact':'')}>
    <h2>Skills</h2>
    <div className="categories" role="group" aria-label="Skill categories">
      {categories.map(({name},i)=><button key={name} aria-pressed={group===i}
        onClick={()=>choose(i)}>{name}</button>)}
    </div>
    <BlankDeck gather={gathering}/>
    <SkillDeck key={shown} group={shown} gather={gathering} onGather={()=>setShown(group)}
      onPick={pick} active={active}/>
    {active!==null&&<Application item={categories[shown].items[active]}/>}
  </div>
}

export default forwardRef(function Education({Arrow,active},ref){
  const [view,setView]=useState('campus')
  const [origin,setOrigin]=useState(null)
  const root=useRef(null)
  function openField(i,bounds){
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setOrigin(bounds)
    setView(i)
  }
  const mode=typeof view==='number'?'field':view
  useImperativeHandle(ref,()=>({
    back(){
      if(mode==='campus')return false
      setOrigin(null)
      setView('campus')
      return true
    },
    reset(){setView('campus')}
  }),[mode])
  useLayoutEffect(()=>{
    const el=root.current
    if(!active)return
    el.dispatchEvent(new Event('schoolchange'))
    if(!el.hidden)el.querySelector('.exit-school').focus({preventScroll:true})
  },[mode,active])
  return <section className="school" ref={root} data-mode={mode} data-subject={university.fields[view]?.icon} hidden aria-label="Education and skills">
    {active&&<>
    <svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}>
      <defs><filter id="ink-tooth" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".21 .37" numOctaves="3" seed="7" result="fibres"/>
        <feDisplacementMap in="SourceGraphic" in2="fibres" scale="2.3" xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs>
    </svg>
    <button className="back exit-school"><Arrow angle={180}/>
      {mode==='campus'?'Back to deck':'Education'}
    </button>
    {mode==='field'&&<button className="section-name to-skills" onClick={()=>setView('skills')}>
      Explore skills <Arrow angle={-30}/>
    </button>}
    {(mode==='campus'||(mode==='field'&&origin))&&
      <div className="campus-layer" inert={mode==='field'?'':undefined}>
        <Campus onField={openField} onSkills={()=>setView('skills')} Arrow={Arrow}/>
      </div>}
    {mode==='field'&&<>
      {origin&&<FieldIntro icon={university.fields[view].icon} origin={origin} onFinish={()=>setOrigin(null)}/>}
      <Courses field={university.fields[view]}/>
    </>}
    {mode==='skills'&&<Skills/>}
    </>}
  </section>
})
