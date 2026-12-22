import React, {useId} from 'react'
import brush from './art/brush.webp'

// Orthographic view down the diagonal of [-3, 3]². Walk each projected
// column from front to back to hide the far mesh behind the peak.
const n=120, sigma=1.27
const mesh=[]
const ridge=[]
for(let col=-n;col<=n;col++){
  const delta=6*col/n
  let top=Infinity
  for(let x=Math.min(n,n+col);x>=Math.max(0,col);x--){
    const y=x-col
    const sum=6*(x+y)/n-6
    const height=Math.exp(-(sum*sum+delta*delta)/(4*sigma*sigma))
    const screenY=59+4.25*sum-40*height
    if(screenY<=top){
      top=screenY
      mesh[x]??=[]
      mesh[x][y]=[(50+7.33*delta).toFixed(2),screenY.toFixed(2)].join(' ')
    }
  }
  ridge.push((50+7.33*delta).toFixed(2)+' '+top.toFixed(2))
}

function contours(step){
  let path=''
  for(let i=0;i<=n;i+=step){
    for(const swapped of [false,true]){
      let connected=false
      for(let j=0;j<=n;j++){
        const point=swapped?mesh[j]?.[i]:mesh[i]?.[j]
        if(point)path+=(connected?'L':'M')+point
        connected=!!point
      }
    }
  }
  return path
}
const fine=contours(12),coarse=contours(20)
export const crest='M'+ridge.join('L')
const surface=crest+'L50 84.5Z'
const dots=[[23,35,1.1],[26,32,.37],[25,39,.49],[70,28,.64],[76,39,1.1],[78,41,.45],
  [81,38,.3],[71,72,.92],[73,73,.34],[15,67,.4],[32,80,.57],[35,78,1.2],[44,21,.46]]

// Layer diluted washes, dry brush fibres and the sparse projected arcs.
// Use the same crest for the ink silhouette and its departing stroke.
export function Gaussian({opening}){
  const id='peak-'+useId().replaceAll(':','')
  return <svg data-mark="gaussian" viewBox="0 0 100 100">
    <defs>
      <filter id={id+'-bleed'} x="-15%" y="-25%" width="130%" height="150%">
        <feTurbulence type="fractalNoise" baseFrequency=".082 .12" numOctaves="4" result="grain" seed="14"/>
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="7" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <linearGradient id={id+'-wash'} x1=".14" y1=".28" x2=".92" y2=".73">
        <stop stopColor="#101726"/>
        <stop offset=".26" stopColor="#17344e" stopOpacity=".86"/>
        <stop offset=".54" stopColor="#708296" stopOpacity=".26"/>
        <stop offset=".78" stopColor="#f9fbfa" stopOpacity=".1"/>
        <stop offset="1" stopColor="#375982" stopOpacity=".5"/>
      </linearGradient>
      <clipPath id={id+'-edge'}><path d={surface}/></clipPath>
    </defs>
    <g filter={'url(#'+id+'-bleed)'}>
      <path d={surface} fill="#657782" opacity=".23"/>
      <path fill="#344a66" opacity=".21" d="M4 59L32 48 53 25 68 55 93 63 48 86Z"/>
    </g>
    <g clipPath={'url(#'+id+'-edge)'} style={{isolation:'isolate'}}>
      <path d={surface} fill={'url(#'+id+'-wash)'}/>
      <g style={{mixBlendMode:'multiply'}}>
        <image href={brush} width="67" height="45" preserveAspectRatio="none" transform="translate(33 4) rotate(66)" opacity=".9"/>
        <image href={brush} width="70" height="31" preserveAspectRatio="none" transform="translate(4 42) rotate(20)" opacity=".85"/>
        <image href={brush} width="52" height="24" preserveAspectRatio="none" transform="translate(87 44) rotate(149)" opacity=".73"/>
      </g>
      <g filter="url(#ink-tooth)">
        <path d="M18 59 Q34 58 45 27 Q37 55 31 61L33 57 26 60ZM36 65 Q43 61 50 31 Q47 55 36 65"
          fill="#fffdf6" opacity=".76"/>
        <path d={opening?fine:coarse} fill="none" stroke="#fffdfa" opacity=".72" strokeWidth={opening ? .48 : .98}/>
        <path d={coarse} fill="none" stroke="#071833" opacity=".48" strokeWidth=".61" transform="translate(.4 .93)"/>
      </g>
    </g>
    <g fill="#0c1828" filter="url(#ink-tooth)">
      <path d="M7 59L29 45C39 27 41 17 50 17Q61 17 71 45C64 35 57 17 48 21Q41 24 30 48Z"/>
      <path d="M3 61L3 17 5 22 4.8 59 54 89 46 87ZM48 88L97 59 92 64 53 87Z"/>
      <path d="M1 21L6 22M1 41L6 43M18 72L23 68M34 82L40 78M64 76L70 81M81 67L85 70"
        fill="none" stroke="#13243a" strokeWidth=".95"/>
    </g>
    {dots.map(([cx,cy,r])=><circle key={cx} cx={cx} cy={cy} r={r} fill="#112137"/>)}
  </svg>
}
