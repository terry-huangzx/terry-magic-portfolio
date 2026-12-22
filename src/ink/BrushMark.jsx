import React, {useId} from 'react'

// Open brush paths, in writing order. The last pass carries the blue pigment.
const strokes = {
  Piano: ['M29 70C1 62 2 98 26 83Q32 79 30 68L26 27 77 13 82 55C59 45 47 83 75 71Q84 67 82 54','M27 35L77 21M11 80L29 72M63 65L80 57','M7 39L16 44M14 24L20 33M85 28Q99 35 88 44'],
  Books: ['M48 33Q32 17 10 20L14 72Q35 70 49 83Q72 71 91 77L89 22Q62 20 48 34L49 82','M7 33L6 80Q28 76 45 87M93 38L96 85Q76 81 53 87M20 37Q29 36 40 43M21 48L35 52M58 44Q66 36 80 36','M68 23L69 57 76 49 81 52 79 22M37 7L43 18M56 5L53 14'],
  Magic: ['M48 90L13 76 35 24 72 39 49 91M54 83L84 77 76 28 58 31','M41 68C37 60 27 45 40 45Q46 45 46 53Q58 44 57 55Q55 63 41 68','M11 22L18 17 20 5 23 17 33 19 24 22 21 32 18 23 10 22M73 15L79 13 81 4 83 12 92 14 83 17 81 23 79 16 73 15'],
  medal: ['M50 45C15 43 17 92 49 92S83 44 48 45','M42 46L17 9 38 10 57 44M51 25L61 9 83 8 59 45','M38 67L47 76 64 58'],
  cap: ['M4 39L50 16 96 38 51 59 4 39','M22 48L22 69Q48 88 78 69L79 47','M51 37L88 51 88 74M84 83L88 72 92 84'],
  certificate: ['M64 86L16 87 16 13 83 12 83 53','M28 31H71M28 45L58 44M28 60H45','M70 54C50 54 51 81 71 81S90 53 69 54M64 80L61 94 71 88 80 94 77 79'],
  laptop: ['M11 70L12 15 88 14 88 71 10 70','M37 31L23 43 37 54M63 31L77 42 63 54','M56 24L44 61'],
  keyboard: ['M13 69L3 83 97 83 87 69M6 86H95','M39 77H61'],
  dollar: ['M78 25C64 10 26 12 25 32S77 46 76 67 36 90 20 72','M51 4L48 96'],
  euro: ['M83 24C67 5 31 11 29 48S62 99 83 76','M10 42L69 41M12 58L61 57'],
  yen: ['M14 10L50 50 86 9M50 50L50 93','M19 51H82M19 66L80 65'],
  pound: ['M79 32C74 2 23 8 34 39Q47 77 16 84Q31 79 54 85Q77 91 85 77','M13 52L65 51'],
  rupee: ['M16 13H86M16 14C67 10 71 53 20 52L62 92','M14 30H82'],
  bank: ['M8 36L50 14 92 36 10 37','M21 43V73M40 44L39 74M60 44V72M79 43V74','M14 76H86M6 85L94 84','M40 29L50 24 60 29'],
  Python: ['M48 34H28V21Q28 10 51 10T73 24V40Q73 50 62 50H39Q27 50 27 63V71H19Q9 71 9 52T19 34L29 34','M40 21h2','M52 67H73V79Q73 90 50 90T28 79V70','M62 79h-2','M73 67H81Q91 67 91 49T81 29H74'],
  Java: ['M61 4C66 23 21 21 47 46','M74 20Q40 31 56 47','M34 49C3 55 50 59 70 53M74 48C96 43 84 61 73 64','M30 60Q20 68 65 64M36 70Q25 78 62 74','M21 76C-6 88 70 91 86 76Q78 94 32 91'],
  C: ['M82 28Q55 0 24 26C-9 65 45 115 83 73','M78 33C52 6 24 32 26 53Q34 90 77 69'],
  SQL: ['M17 26C17 6 83 6 83 26S17 46 17 26','M17 25V76C17 94 83 94 83 76V24','M17 51C16 70 82 70 83 51'],
  R: ['M83 59C105 26 74 14 48 16C-9 18-3 68 39 68','M41 82V36L62 35C83 34 82 58 62 58H42','M56 58Q71 55 84 83'],
  SAS: ['M72 28C65 0 25 13 31 34C35 45 60 55 64 68','M28 71C37 101 77 87 69 65C65 54 40 42 36 31','M21 27Q3 61 50 68M79 73Q97 39 50 32'],
  PyTorch: ['M48 9L23 35C-2 63 32 104 67 84Q103 61 74 32','M65 20l1 2'],
  'scikit-learn': ['M45 35C24 15 1 45 13 62Q22 78 42 62','M37 42C44 15 87 6 91 34S77 87 55 79Q30 67 37 42','M57 41C48 33 38 47 50 50S55 64 43 58M64 31V61M79 40L65 50 80 61'],
  OpenCV: ['M42 38A15 15 0 1 1 58 38','M41 63A15 15 0 1 1 27 55','M74 55A15 15 0 1 1 60 63'],
  'Labelme / LabelImg': ['M13 39V13H38M62 13H87V37M87 61V87H64M37 87H13V63','M30 30H70V70H30V29','M36 53L46 62 66 38'],
  Grafana: ['M56 9L67 17 78 16 81 27 91 35 87 45 90 56 83 64C71 107 8 87 17 42Q21 25 42 21L49 12 56 9','M21 37C45 3 96 44 69 66C50 82 26 59 44 46Q55 39 61 51'],
  Streamlit: ['M9 31L24 74 77 75 92 30 51 58 9 31','M32 43L49 24 69 45M27 72L51 58 76 72','M12 35L27 69'],
  Django: ['M47 10V73C3 89 1 26 46 36M41 21V67Q21 69 25 52Q26 42 41 43','M70 36V66Q69 85 52 89M77 35V65Q77 86 59 92','M73 12V23'],
  PostgreSQL: ['M31 61L18 73Q11 72 8 36C5 8 22 6 44 13Q57 8 69 13C99 8 96 24 81 58L91 60Q87 69 69 67','M31 54C19 23 48 0 69 17Q81 27 79 36L70 54Q67 86 57 88Q46 91 47 66C39 76 23 71 30 67L42 61 31 54','M31 37Q46 28 45 46L42 60M78 36Q56 30 68 56','M37 40h2M69 40h2M48 65Q58 51 67 61'],
  'HTML / CSS': ['M17 13L24 81 50 90 77 82 84 13 15 13','M68 30H34L36 48 65 49 63 68 51 72 38 68 37 61','M51 30H69'],
  JavaScript: ['M8 8H92V91H8V7','M44 36V68Q41 85 23 73','M79 40C64 27 47 48 68 55S81 86 55 73'],
  React: ['M6 50C6 29 94 29 94 50S6 71 6 50','M28 12C46 2 90 78 72 88S10 22 28 12','M72 12C90 22 46 98 28 88S54 2 72 12','M48 50h4'],
  'Next.js': ['M75 82A40 40 0 1 1 82 74','M34 69V31L79 86','M67 31L67 59'],
  Git: ['M5 50L50 5 95 50 50 95 5 50','M33 21L70 58M50 38V73','M48 37h3M68 57h3M49 71h3'],
  AWS: ['M15 47Q35 42 31 51Q12 60 15 47M16 38Q35 29 31 51V56','M38 35L43 56 50 35 56 56 62 35','M83 37C71 29 62 42 76 46S84 61 68 54','M8 63Q46 92 86 66M75 64L91 62 85 76'],
  Linux: ['M21 69C15 57 31 51 33 32Q32 7 50 8T68 34C68 47 94 62 77 73','M32 69C21 57 45 49 40 38L52 43 63 36Q59 49 70 64M40 36L51 30 61 35M45 24l1 1M56 24l1 1','M12 82L19 65Q31 62 40 83L34 90 12 82M88 80L80 65Q67 64 62 83L68 90 88 80M41 82H62'],
  Sentry: ['M11 80H34Q31 65 19 61L27 47Q52 58 53 80H88Q94 80 90 72L55 15Q49 5 43 18L35 32Q62 47 68 79','M11 80L17 70'],
  Photoshop: ['M9 11H91V89H9V11','M29 73V30Q57 25 53 43Q51 54 30 53','M77 46C60 36 55 53 70 57S78 78 58 69'],
  'Unit testing': ['M35 10H65M41 11V40L15 80Q10 89 23 89H80Q90 89 84 79L59 40V11','M31 55H70','M39 69L48 77 65 59']
}

// Sweep a pressure-sensitive nib down each subpath, leaving a broken
// channel of paper and a second, finer thread along the outside edge.
const marks=new Map()
export function inkPaths(name){
  if(marks.has(name))return marks.get(name)
  const pen=document.createElementNS('http://www.w3.org/2000/svg','path')
  const marksForName=strokes[name].map((d,i)=>{
    let ink='',hair='',white=''
    for(const line of d.match(/M[^M]+/g)){
      pen.setAttribute('d',line)
      const length=pen.getTotalLength()
      if(length<4){
        const {x,y}=pen.getPointAtLength(0)
        ink+='M'+(x-3)+' '+y+'a4 4 0 1 1 8 0a4 4 0 1 1 -8 0'
        continue
      }
      const n=Math.max(10,Math.ceil(length/1.65))
      const points=Array.from({length:n+1},(_,j)=>pen.getPointAtLength(length*j/n))
      const edge=(k,j)=>{
        const prev=points[Math.max(0,j-1)],next=points[Math.min(n,j+1)]
        const angle=Math.atan2(next.y-prev.y,next.x-prev.x)
        const u=j/n
        const pressure=.86+.23*Math.sin(u*9+i)+.12*Math.cos(19*u+i)
        const tip=Math.min(1,.18+u*9,.06+(1-u)*8)
        const weight=i===0?4.4:3.25
        const w=k*weight*tip*pressure
        return (points[j].x-w*Math.sin(angle)).toFixed(2)+' '+(points[j].y+w*Math.cos(angle)).toFixed(2)
      }
      const ribbon=(a,b,start,end)=>{
        const span=points.slice(Math.floor(n*start),Math.ceil(n*end)+1).map((_,j)=>Math.floor(n*start)+j)
        return 'M'+span.map(j=>edge(a,j)).concat(span.reverse().map(j=>edge(b,j))).join('L')+'Z'
      }
      ink+=ribbon(-1,1,0,1)
      hair+=ribbon(1.17,1.43,.04,.95)
      white+=ribbon(-.69,-.45,.45,.98)
    }
    return {d,ink,hair,white}
  })
  marks.set(name,marksForName)
  return marksForName
}

export function BrushMark({name}){
  const uid=useId().replaceAll(':','')
  const paths=inkPaths(name)
  return <svg viewBox="0 0 100 100" className="brush-mark" data-mark={name} aria-hidden="true">
    <g filter="url(#ink-tooth)" fill="#0d1827" stroke="none">
      {paths.map(({d,ink,hair,white},i)=>{
        const id='stroke-'+uid+'-'+i
        return <g key={d} style={{'--stroke':i}}>
          <mask id={id} maskUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110">
            <path className="tracer" pathLength="1" d={d} stroke="white" fill="none" strokeWidth="18" strokeLinecap="round"/>
          </mask>
          <g mask={'url(#'+id+')'}>
            <path d={ink}/>
            <path d={hair} opacity=".65"/>
            <path d={white} fill={i===paths.length-1?'#2071cc':'#fffdfa'} opacity=".94"/>
          </g>
        </g>
      })}
    </g>
  </svg>
}
