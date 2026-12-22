import {random} from './score'
import {inkPaths} from './BrushMark'
const {PI}=Math
// These are flight positions, independent of the rank and suit at the corners.
export const flightSkills=[
  {serial:7,name:'Python'},
  {serial:20,name:'AWS'},
  {serial:33,name:'PostgreSQL'}
]
export const deckSize=52
// Numbers are pressure-varied brush paths; one suit at a time from 1 to 13.
const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
const letters={
  A:['M6 98 L53 3 L92 99','M10 67 L91 48'],
  2:['M13 32 C31 -19 114 3 67 50 L10 95 Q51 87 91 93'],
  3:['M9 23 Q46 -3 81 9 L41 49 C113 24 98 112 15 90'],
  4:['M59 1 L7 69 L96 56','M77 16 L61 101'],
  5:['M92 3 L25 10 L15 51 C94 10 112 105 14 94'],
  6:['M83 1 C22 20 -7 88 35 94 C86 104 114 11 21 55'],
  7:['M6 15 L91 5 Q49 40 32 99'],
  8:['M49 49 C-67 1 156 -25 49 49 C-81 112 180 113 49 49'],
  9:['M80 44 C-16 99 8 -7 62 6 Q119 19 25 99'],
  1:['M12 27 L57 4 L43 96'],
  0:['M57 7 C11 -7 -8 93 36 94 C81 100 109 2 57 7'],
  J:['M24 12 L94 3','M73 5 Q74 132 6 82'],
  Q:['M60 5 C5 -7 -10 93 42 89 C100 86 111 4 60 5','M38 63 Q54 91 98 101'],
  K:['M25 2 L10 99','M92 2 L17 55','M43 37 Q60 82 98 99']
}
function deck(ace,icons,portraits,campus,upload){
  const page=document.createElement('canvas')
  page.width=400;page.height=560
  const g=page.getContext('2d',{willReadFrequently:true})
  const rng=random(818)
  const box=[[194,342,677,737],[39,41,470,435],[534,15,462,458],[1096,4,373,483],
    [5,509,458,507],[550,495,457,526],[1080,506,456,514]]
  const pip=(s,x,y,size,reversed=false)=>{
    g.save();g.translate(x,y)
    if(reversed)g.rotate(PI)
    const w=size*[.94,1,.98,.79,.91,.88,.89][s]
    g.drawImage(s===0?ace:icons,...box[s],-w/2,-size/2,w,size)
    g.restore()
  }
  function mark(letter,x,y,w,h){
    g.save();g.translate(x,y);g.scale(w/100,h/100)
    for(const path of letters[letter]){
      const line=new Path2D(path)
      g.lineJoin='round'
      g.strokeStyle='#0b0d12'
      g.lineWidth=12;g.stroke(line)
      for(let j=0;j<13;j++){
        g.save();g.translate(rng()*16-8,rng()*13-6)
        g.globalAlpha=.25+rng()*.48;g.lineWidth=1.4+rng()*2;g.stroke(line);g.restore()
      }
    }
    g.restore()
  }
  // Conventional two-column layouts, plus the inner pips of 7–10.
  function dots(n){
    if(n===1)return [[0,0]]
    if(n<4)return n===2?[[0,-1],[0,1]]:[[0,-1],[0,0],[0,1]]
    const rows=n<=5?[-1,1]:n<=8?[-1,0,1]:[-1,-1/3,1/3,1]
    const points=rows.flatMap(y=>[[-1,y],[1,y]])
    if(n===5||n===9)points.push([0,0])
    if(n===7||n===8)points.push([0,-.5])
    if(n===8)points.push([0,.5])
    if(n===10)points.push([0,-2/3],[0,2/3])
    return points
  }
  for(let id=0;id<deckSize;id++){
    const suit=Math.floor(id/13),n=1+id%13
    g.fillStyle='white';g.fillRect(0,0,400,560)
    if(n===11||n===13){
      const half=portraits.width/2
      const side=358
      g.drawImage(portraits,n===11?0:half,0,half,portraits.height,
                  200-side/2,277-side/2,side,side)
    }else if(n===12){
      // Every Queen carries the same campus illustration throughout the flight.
      g.drawImage(campus,43,124,314,314)
    }else{
      const size=n===1?269:n<4?118:n<=5?94:n<9?79:67
      const points=dots(n)
      if(points.length!==n)throw Error('Invalid pip count')
      for(const [x,y] of points)
        pip(suit,200+x*71,280+y*(n<=3?140:153),size,y>0)
    }
    for(let j=0;j<2;j++){
      g.save()
      if(j){g.translate(400,560);g.rotate(PI)}
      if(n===10){
        mark('1',31,41,20,42);mark('0',49,41,26,42)
      }else mark(ranks[n-1],37,41,37,44)
      pip(suit,55,108,33)
      g.restore()
    }
    // Retain only pigment. The frame is sampled separately at original resolution.
    upload(id,page)
  }
  // Keep the regular faces intact for the piano. Extra layers contain only
  // the same pressure-varied paths and blue highlights used on the Skills page.
  flightSkills.forEach(({name},i)=>{
    g.fillStyle='white';g.fillRect(0,0,page.width,page.height)
    g.save()
    g.translate(200,280)
    g.scale(2.95,2.95)
    g.translate(-50,-50)
    const strokes=inkPaths(name)
    strokes.forEach(({ink,hair,white},j)=>{
      g.fillStyle='#0d1827';g.fill(new Path2D(ink))
      g.fillStyle='#0d1827a6';g.fill(new Path2D(hair))
      g.fillStyle=j===strokes.length-1?'#2071cc':'#fffdfa'
      g.fill(new Path2D(white))
    })
    g.restore()
    upload(deckSize+i,page)
  })
}

export {deck}

export function panelId(rank,suit){
  return '♠♥♣♦'.indexOf(suit)*13+ranks.indexOf(rank)
}
