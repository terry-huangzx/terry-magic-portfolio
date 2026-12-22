import React, {useLayoutEffect,useRef,useState} from 'react'
import {BrushMark} from './BrushMark'
import {about,profile} from '../data'
import Piano from '../components/Piano'
import './about.css'

function Profile({Arrow,onExplore}){
  return (
    <div className="profile-view">
      <div className="profile-copy">
        <p className="tech">{profile.focus} · {about.location}</p>
        <h2>{profile.name}</h2>
        {about.bio.map(text=><p key={text} className="story">{text}</p>)}
        <nav aria-label="Contact">
          {about.links.map(({label,href})=>
            <a key={label} href={href} target={href.startsWith('https:')?'_blank':undefined}
               rel="noreferrer">{label} <Arrow angle={-38}/></a>)}
        </nav>
      </div>
      <aside className="credentials">
        <h3 className="tech">Awards &amp; credentials</h3>
        <dl>
          {about.credentials.map(({mark,title,detail})=>
            <div key={mark}>
              <dt><BrushMark name={mark}/>{title}</dt>
              <dd>{detail}</dd>
            </div>)}
        </dl>
        <h3 className="tech">Languages</h3>
        <dl className="languages">
          {about.languages.map(([name,level])=>
            <div key={name}><dt>{name}</dt><dd>{level}</dd></div>)}
        </dl>
        <button className="beyond" onClick={onExplore}>
          <span className="interest-title">{about.interests.title} <Arrow angle={-30}/></span>
          <span className="interest-sketches">
            {about.interests.labels.map(label=>
              <span key={label}><BrushMark name={label}/>{label}</span>)}
          </span>
        </button>
      </aside>
    </div>
  )
}

// The adjacent registers continue the painted keys during the camera move.
function Register({side}){
  const sharps=side==='left'?[2,3,5,6,7]:[1,3,4,5,7]
  return <div className={'key-wing '+side} aria-hidden="true">
    {Array.from({length:8},(_,i)=><i className="k-w" key={i}/>)}
    {sharps.map(n=><i className="k-b" key={'b'+n} style={{left:(n-.31)*12.5+'%'}}/>)}
  </div>
}

export default function About({Arrow}){
  const [view,setView]=useState('profile')
  const personal=view!=='profile', playing=view==='piano'
  const {title,intro,books,chinese,western,pianoHint}=about.interests
  const root=useRef(null)
  useLayoutEffect(()=>{
    root.current.dispatchEvent(new Event('aboutchange'))
  },[view])
  const note=midi=>root.current.dispatchEvent(new CustomEvent('pianonote',{detail:midi}))
  return <section ref={root} className="about" data-playing={playing} data-personal={personal} aria-label="About me" hidden>
    <button className="back exit-about" onClick={()=>setView(playing?'interests':'profile')}>
      <Arrow angle={180}/> {playing?title:personal?'About me':'Back to deck'}
    </button>
    {(!personal||playing)&&<div className="section-name"><span aria-hidden="true">♥</span> {playing?'Piano':'About me'}</div>}
    {!personal&&<Profile Arrow={Arrow} onExplore={()=>setView('interests')}/>}
    <article hidden={!personal} inert={playing?'':undefined}>
      <h2>{title}</h2>
      <p className="story">{intro}</p>
      <p className="story">{books} Shi Tiesheng’s <strong>{chinese}</strong> and Kurt Vonnegut’s <strong>{western}</strong>.</p>
    </article>
    <div className="instrument" inert={!personal||playing?'':undefined}>
      <button className="play-piano" aria-expanded={playing} aria-controls="keyboard"
        onClick={()=>setView('piano')}>
        <span className="grand" aria-hidden="true"/>
        <span className="recital">{pianoHint}</span>
        <span className="invitation">Play piano <Arrow angle={-30}/></span>
      </button>
    </div>
    <div id="keyboard" inert={playing?undefined:''} aria-label="Piano, C4 to C5" role="group">
      <Register side="left"/>
      <Register side="right"/>
      <Piano key={String(playing)} onNote={note}/>
    </div>
  </section>
}
