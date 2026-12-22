import React from 'react'
import {BrushMark} from './BrushMark'
import {Gaussian,crest} from './Gaussian'
import './field.css'

// Continue from the right corner of the surface as the grid lifts away.
const flight='M94 59 C143 88 163 19 112 19 S23 90 9 30 C-10 -13 -46 -4 -59 33 S-3 122 115 72 S214 -8 295 5 S602 -40 930 -260'
// A narrow tip, loaded centre and fine split hairs travel along the same
// path. Distances are fractions of its arc length, independent of aspect.
const strands=[
  [0,.255,.62,0], [.018,.206,1.8,0], [.035,.155,3.5,0], [.048,.108,5,0],
  [.054,.078,6.4,0], [.019,.201,.62,-3.1], [.035,.139,1.12,1.1],
  [.061,.08,.82,3.7], [.104,.108,.4,-1.8]
]
const currencies=['pound','yen','dollar','euro','rupee']

// Short fragments of a depth-first walk. Start each at a different line
// inside the screen, then separate them along the camera's depth axis.
const code=[
  'def visit(node):','if node in seen:', 'return', 'seen.add(node)',
  'for child in node.children:', 'visit(child)', 'yield node', 'stack = [root]',
  'while stack:', 'node = stack.pop()', 'seen = set()', 'visit(root)',
  'node.left', 'node.right', 'children = []', 'stack.append(child)'
]
function CodeFlight(){
  return <span className="code-flight">
    {code.map((line,i)=>{
      const a=2.4*i+.4
      return <span key={line} style={{
        '--line':i%5,'--delay':(.36+.021*i)+'s',
        '--dx':Math.cos(a)*(19+i%4*4)+'vw','--dy':Math.sin(a)*(23+i%3*5)+'vh',
        '--roll':Math.sin(a*3)*16+'deg','--yaw':Math.cos(a)*32+'deg'
      }}>{line}</span>
    })}
  </span>
}

export function FieldMark({icon,opening=false}){
  return <span className={'subject-mark '+icon} aria-hidden="true">
    {icon==='laptop'&&<BrushMark name="keyboard"/>}
    {icon==='gaussian'?<Gaussian opening={opening}/>:<BrushMark name={icon}/>}
    {opening&&icon==='laptop'&&<CodeFlight/>}
    {icon==='gaussian'&&<svg className="spline" viewBox="0 0 100 100">
      <path className="fitted" pathLength="1" d={crest}/>
      {opening&&<g className="ink-flight">
        {strands.map(([lag,span,width,offset],i)=>
          <path key={i} pathLength="1" d={flight} transform={`translate(0 ${offset})`}
            strokeWidth={width} strokeDasharray={span+' 2'}
            style={{'--head':span+lag,'--tail':span+lag-1.25}}/>
        )}
      </g>}
    </svg>}
    {opening&&icon==='bank'&&currencies.map((name,i)=>
      <span className={'cash cash-'+name} key={name} style={{'--i':i}}>
        <BrushMark name={name}/>
      </span>)}
  </span>
}

export function FieldIntro({icon,origin,onFinish}){
  const style={
    '--entry-x':origin.x+'px','--entry-y':origin.y+'px','--entry-size':origin.width+'px'
  }
  return <div className="field-intro" style={style} aria-hidden="true"
    onAnimationEnd={e=>{if(e.animationName==='finish-field')onFinish()}}>
    <FieldMark icon={icon} opening/>
  </div>
}
