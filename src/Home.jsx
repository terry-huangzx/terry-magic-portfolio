import React, { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { profile, projects, experiences } from './data'
import { start } from './ink/play'
import './ink/home.css'
import Education from './ink/Education'
import About from './ink/About'

function Arrow({angle=0}) {
  return <svg viewBox="0 0 38 20" width="38" height="20" aria-hidden="true"
    style={{transform:`rotate(${angle}deg)`}}>
    <path d="M1 10h35m-9-8 9 8-9 8" fill="none" stroke="currentColor" strokeWidth="1.4"/>
  </svg>
}

function RoleHighlights({item}){
  const [active,setActive]=useState(0)
  const topics=item.topics || [{label:item.title,lines:item.highlights}]
  return <>
    {item.topics&&<div className="topics" role="group" aria-label="Areas of work">
      {topics.map(({label},i)=>(
        <button key={label} aria-pressed={active===i} onClick={()=>setActive(i)}>{label}</button>
      ))}
    </div>}
    <div className="role-copy">
      {topics.map(({label,lines},i)=>(
        <ul className="highlights" key={label} style={{visibility:active===i?'visible':'hidden'}}>
          {lines.map(line=><li key={line}>{line}</li>)}
        </ul>
      ))}
    </div>
  </>
}

function Gallery({index,section}){
  const career=section==='experience'
  const items=career?experiences:projects
  const item=items[index]
  const noun=career?'role':'project'
  const heading=career?'Experience':'Projects'
  const number=n=>String(n).padStart(2,'0')
  return (
    <section className={`gallery ${career?'experience':'projects'}`} aria-label={heading} hidden>
      <button className="back"><Arrow angle={180}/> <span>Back to deck</span></button>
      <div className="section-name"><span>{career?'♦':'♠'}</span> {heading}</div>
      <div className="index" aria-label={`All ${noun}s`} role="group">
        {items.map((item,i)=>(
          <button className="entry" key={item.id} data-project={career?undefined:i} data-role={career?i:undefined}>
            <span className="print" aria-hidden="true">{item.suit}{item.suitGlyph}</span>
            <span className="legend">
              <span className="tag">{career?item.period:item.tag}</span>
              <span className="title">{career?item.subtitle:item.title}</span>
              {career&&<span className="role">{item.title}</span>}
            </span>
          </button>
        ))}
      </div>
      <div className="detail" hidden>
        <button className="turn" aria-label={`Turn card to next ${noun}`} tabIndex={-1}/>
        <article aria-live="polite" aria-atomic="true">
          <div key={item.id}>
            {career?<>
              <p className="tech">{item.period} · {item.location}</p>
              <h2>{item.subtitle}</h2>
              <p className="position">{item.title}</p>
              <RoleHighlights item={item}/>
            </>:<>
              <p className="tech">{item.tag}</p>
              <h2>{item.title}</h2>
              <p className="summary">{item.blurb || item.summary}</p>
              <a href={item.link} target="_blank" rel="noreferrer">View on GitHub <Arrow angle={-45}/></a>
            </>}
          </div>
        </article>
        <div className="pager">
          <button aria-label={`Previous ${noun}`} data-step="-1"><Arrow angle={180}/></button>
          <span>{number(index+1)} <i/> {number(items.length)}</span>
          <button aria-label={`Next ${noun}`} data-step="1"><Arrow/></button>
        </div>
      </div>
    </section>
  )
}

function Home() {
  const page = useRef(null)
  const school = useRef(null)
  const [section,setSection]=useState('projects')
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    // The canvas measures the new buttons on the first frame of a deal.
    function switchSection(next){
      flushSync(()=>{setIndex(0);setSection(next)})
    }
    start(page.current, controller.signal, setIndex, switchSection, school).catch(console.error)
    return () => controller.abort()
  }, [])
  return (
    <main ref={page}>
      <header>
        <h1>{profile.name}</h1>
        <p>{profile.focus}</p>
        <p>{profile.studies.join(' · ')}</p>
      </header>
      <canvas aria-hidden="true" />
      <button className="replay" hidden type="button">
        <span>Skip</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7"/></svg>
      </button>
      <nav aria-label="Deck">
        <button hidden className="choice ace" aria-label="Ace of spades, Projects">
          <span>Projects <Arrow angle={-30}/></span>
        </button>
        <button hidden className="choice jack" aria-label="Jack of hearts, About me">
          <span>About me <Arrow angle={-30}/></span>
        </button>
        <button hidden className="choice queen" aria-label="Queen of clubs, Education and skills">
          <span>Education &amp; Skills <Arrow angle={-30}/></span>
        </button>
        <button hidden className="choice king" aria-label="King of diamonds, Experience">
          <span>Experience <Arrow angle={-30}/></span>
        </button>
      </nav>
      <Education ref={school} Arrow={Arrow} active={section==='education'}/>
      <Gallery index={index} section={section}/>
      <About Arrow={Arrow}/>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<Home />)
