const {sin,cos,PI}=Math
const inkTime=10.96, signatureSpeed=1.72, endTime=15.5
const stopZ=11.88
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function ease(a,b,x){
  const f=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return f*f*(3-2*f)
}

// One physical deck. Reserve six close passes and deal every other card once.
function deal(){
  const deck=new Array(52),rng=random(414)
  for(const [i,id] of [[0,0],[7,24],[13,32],[20,49],[26,16],[33,12]])deck[i]=id
  const pool=Array.from(deck,(_,i)=>i).filter(id=>!deck.includes(id))
  for(let i=0;i<52;i++)if(deck[i]===undefined)deck[i]=pool.splice(Math.floor(rng()*pool.length),1)[0]
  // Spread the eight portraits along the flight and leave one pair at the end.
  for(const [a,b] of [[14,39],[36,39],[32,9],[48,17],[23,14],[4,39],[34,46]]){
    const card=deck[a]
    deck[a]=deck[b]
    deck[b]=card
  }
  return deck
}

export const arrival=19.15
// Order corresponds to the buttons. Only the destinations are specified in
// viewport units. The approach interpolates in the same 3D space as the deal.
const landing=[
  // desktop x, y, height / portrait x, y, height / pitch, yaw, roll, delay
  [.118,.640,.263, .222,.812,.17, -.13, .24,-.207,0],
  [.848,.302,.247, .753,.182,.148, .19,-.37, .172,.42],
  [.784,.721,.255, .748,.788,.154, .13,-.23,-.155,.74],
  [.186,.184,.222, .242,.135,.158,-.18, .32, .245,.21]
]
const lerp=(a,b,f)=>a+(b-a)*f
const nearAngle=(a,b,f)=>a+Math.atan2(sin(b-a),cos(b-a))*f

export function skylineLayout(ratio){
  // Keep the mast in the gap between the Ace and the signature on wide
  // screens, and between the two lower cards in portrait.
  if(ratio<=1.37)return [.48,.956,.257]
  const wide=ease(1.37,1.76,ratio)
  return [lerp(.222,.249,wide),.841,lerp(.297,.365,wide)]
}

// The last bend opens out around the lettering. The cards stay in world space
// while the camera goes past them, including during the signature.
function score(ratio){
  const skyline=skylineLayout(ratio)
  const rand=random(802), scale=Math.min(1,ratio*.99)
  const pan=Math.min(1.6,ratio/1.59)
  // Inverse-project the final turn once, so the same positions also work
  // during the approach. Each row is x/y radius, height, pitch and yaw bias.
  const closing=[
    [.69,.89,1.02,0,-.15],[.56,.63,.77,0,-.28],[.59,.56,.95,.28,.33],
    [.443,.406,.71,0,.17],[.43,.436,.63,.32,0],[.439,.405,.84,.48,.36],
    [.404,.433,.76,.21,-.36],[.412,.405,.99,0,0],[.424,.383,.74,.33,.11],
    [.40,.404,.86,-.29,-.49],[.38,.374,.87,-.55,-.70],[.37,.36,.93,-.25,-.28],
    [.35,.36,1.08,0,-.24],[.34,.34,.91,0,0],[.34,.31,.95,0,.47],[.336,.285,.93,.18,.33]
  ]
  const spin=random(7308)
  const crossings=new Set([3,8,16,22,29,35,40,45,49])
  const cast=deal().map((id,i)=>{
    const hero=[0,7,13,20,26,33].indexOf(i)
    const lead=hero>=0
    const z=3.48+.26*i
    const phase=PI+(i===1?-2.77:i===2?2.31:i)*.486+.083*(rand()-.5)
    const span=lead?1.84:1.44+rand()*.51
    const start=lead?[.43,1.83,3.52,5.1,6.76,8.19][hero]:
      .52+rand()*.72+Math.max(0,i-10)*.216
    const r=lead?(i===0?.86:1):1.05+.17*rand()
    const h=lead?[1.94,1.78,1.72,1.7,1.53,1.56][hero]:.65+.32*rand()
    const early=!lead&&i<11
    const [rx,ry,height,dp,dq]=closing[i-36]||[0,0,h,0,0]
    const distance=(z-stopZ)/.74
    return {id,lead,hero,phase,z,start:early?.48+.18*(start-.58)+i*.066:start,
      span:early?span*.68:span,h:height*scale*(rx?.8+.2*ease(1,1.53,ratio):1),
      rx:rx?rx*distance*ratio:1.34*r*pan,ry:ry?ry*distance:1.06*r,
      pitch:dp+(lead?.13:.38)*sin(phase+1)+(rand()-.5)*.39,
      yaw:dq+(lead?-.21:.23)*cos(phase+.17)+(rand()-.5)*(lead?.32:1.23),
      roll:lead?[-.23,.04,.13,-.38,-.09,.19][hero]:.55*sin(phase*2+.43)+.42*(rand()-.5),
      seed:rand()*6.28,
      offset:(spin()-.5)*.29, turn:PI*(spin()-.5),
      speed:(spin()>.5?1:-1)*(.22+.34*spin()),
      tumble:(spin()-.5)*.41, bob:.17+spin()*.25}
  })
  // Continue the last card's tangent beyond the signature plane. Reuse the
  // existing faces for distant impressions without a second texture array.
  const pips=cast.filter(c=>c.id%13<10&&c.id!==0)
  const echoes=Array.from({length:26},(_,j)=>({
    z:17.04+j*.34,
    phase:PI+51*.486+.454*(j+1)+(rand()-.5)*.09,
    seed:rand()*2*PI, h:scale*(.82+.34*rand()),
    speed:(rand()>.5?1:-1)*(.062+.094*rand()),
    // The spade ace from the first pass returns on the far turn.
    id:j===11?0:pips[(j*17+4)%pips.length].id
  }))
  const data=new Float32Array((cast.length+echoes.length)*16)
  const sorted=new Float32Array(data.length)
  const instances=Array.from({length:data.length/16},(_,i)=>data.subarray(i*16,i*16+16))
  const camera=new Float32Array(4),cue=new Float32Array(4)
  const nav=landing.map(()=>({}))
  return (t,hover=0,kingHover=0,queenHover=0,jackHover=0)=>{
    const settle=ease(9.7,15.5,t), rest=ease(9.25,14.7,t)
    const z=(stopZ+.12)*ease(-1.15,15.48,t)-.12
    const bank=(-.08+.36*ease(.8,5.74,t)-.41*ease(5.74,11.6,t))*(1-settle)
    const drift=Math.max(0,t-endTime)
    const time=Math.min(t,endTime)+.86*sin(drift/.86)
    camera.set([z,bank,pan*(.15*sin(t*.79)-.05*cos(.78*t))*(1-settle),.11*sin(t*.64)*(1-settle)])
    cue.set([t,settle,rest,scale])
    for(const c of cast){
      const a=c.phase+time*.052-.17+.052*sin(c.seed+t*c.bob)+c.offset*(c.lead?.2:1-.74*rest)
      const portrait=c.hero===3||c.hero===5
      c.x=c.rx*cos(a)*(portrait?.91:1)+pan*.076*sin(c.seed+t*.31)
      c.y=c.ry*sin(a)*(portrait?.79:1)+.069*sin(c.seed+t*.19)
    }
    let count=0
    for(let j=echoes.length-1;j>=0;j--){
      const c=echoes[j], depth=c.z-z
      const opacity=.46*ease(6.4,10.6,t)*(1-.75*ease(5,15,depth))
      if(opacity<.012)continue
      const a=c.phase+time*.052-.17+.065*sin(c.seed+t*.21)+drift*.018
      const x=ratio*(2.28+.11*cos(c.seed))*cos(a)
      const y=(2.10+.14*sin(c.seed)+.66*ease(0,.94,sin(a)))*sin(a)
      const angle=c.seed+c.speed*t
      data.set([x,y,c.z,c.h,.54*sin(angle),1.43*cos(angle),.65*sin(c.seed+t*.16),
        .04,4,opacity,0,c.seed,0,c.id,52+j,c.phase],count++*16)
    }
    for(let i=51;i>=0;i--){
      const c=cast[i], depth=c.z-z
      const age=(t-c.start)/c.span
      if(age<-.89||depth<.14||depth>16)continue
      const a=c.seed+time*.289+.13*sin(drift*.38+c.seed)*ease(0,2,drift)
      let alpha=(c.lead?1:.91)*(1-.96*ease(2.65,13.8,depth))*ease(.26,1,depth)
      if(!c.lead){
        for(const hero of cast){
          if(!hero.lead)continue
          const dz=hero.z-z
          if(dz<.08||dz>=depth+1.1)continue
          const k=dz/depth
          const dx=hero.x-camera[2]-(c.x-camera[2])*k
          const dy=hero.y-camera[3]-(c.y-camera[3])*k
          const distance=Math.hypot(dx*1.28,dy)
          const coverage=1-ease(hero.h*.40,hero.h*.65+c.h*k*.28,distance)
          alpha*=1-(.80+.15*ease(1,1.46,ratio))*coverage*ease(hero.start+.05,hero.start+.92,t)*ease(.22,1.29,dz)
        }
      }
      alpha*=1-rest*(.18+.31*ease(1,5,depth)+.20*(1-ease(1.25,1.95,depth)))
      if(alpha<.008)continue
      // Inertial drift about different local axes. Slow the turns after arrival
      // without reversing their direction or winding all the cards in sync.
      const clock=Math.min(t,endTime)+drift*.24+2.28*(1-Math.exp(-drift/3))
      const elapsed=clock-c.start-1.34
      let pitch=c.pitch+.40*sin(c.seed+clock*c.bob)+elapsed*c.tumble
      let yaw=c.yaw+c.turn+c.speed*elapsed
      let roll=c.roll+.48*sin(c.seed+clock*c.bob*.87)+elapsed*c.tumble*.53
      // Some cards rotate across the viewer's line of sight on the close pass.
      if(crossings.has(i)){
        const crossing=c.start+(i<36?2.47:6.30)
        yaw=PI/2+c.speed*(clock-crossing)
        pitch=.14*sin(a)
      }
      if(c.id%13===10||c.id%13===12){
        pitch=.19*sin(c.seed+clock*.42)
        yaw=.9*sin(clock*c.bob+c.seed)
        roll=.55*cos(clock*.34+c.seed)
        if(i===17)yaw=PI/2-.46*(clock-7.33)-Math.atan2((c.x-camera[2])*cos(roll)+(c.y-camera[3])*sin(roll),depth)
      }
      if(i===41||i===47){
        pitch=.37*sin(a)
        yaw=.78*sin(a+1.)
      }
      if(c.lead||i===39||i===43){
        const k=c.lead?c.hero:(i===39?6:7)
        const dt=clock-[2.41,3.98,5.85,7.53,9.28,11.25,15.76,15.32][k]
        const arc=1.8*Math.tanh(dt/1.8)
        roll=[-.21,.16,.36,-.28,-.48,.17,.30,-.19][k]+.21*sin(dt*.7)
        const x=c.x-camera[2],y=c.y-camera[3]
        const across=x*cos(roll)+y*sin(roll), down=y*cos(roll)-x*sin(roll)
        const focus=Math.atan2(-across,Math.max(1.4,depth))
        pitch=Math.atan2(down,Math.hypot(across,depth))+.19*sin(dt*.94+c.seed)
        yaw=focus+[.35,-.49,.68,-.44,.64,.43,.21,-.19][k]*arc
        if(k===2||k===4)yaw+=k===2?1.24:-1.06
        // Keep portraits close to the image plane during their readable beat.
        // Away from it, turn the outer edges towards the lens.
        if(k===3||k===5){
          const turn=k===3?-.32:.29
          pitch=.085*sin(dt*.90+c.seed)
          yaw=.11*focus+turn*arc
          roll=(k===3?-.27:.25)+.165*sin(dt*.89)
        }else if(k>=6){
          const steady=1-ease(0,4,drift)
          pitch=.05*sin(t*.61+c.seed)
          yaw=(k===6?.47:.22)*arc*steady+.083*sin(t*.46+c.seed)
          roll=(k===6?.26:-.23)+.093*sin(t*.5+c.seed)
        }
      }
      data.set([c.x,c.y,c.z,c.h,pitch,yaw,roll,.038*cos(a),
        age,alpha,0,c.seed,+c.lead,c.id,i,c.phase],count*16)
      count++
    }
    if(t>=endTime){
      for(let n=0;n<count;n++){
        const k=n*16
        const slot=[0,23,37,51].indexOf(data[k+13])
        if(slot<0){
          data[k+9]*=1-.58*ease(15.5,18.85,t)
          continue
        }
        const [x,y,h,mx,my,mh,rx,ry,rz,delay]=landing[slot]
        const narrow=slot%2===0?1-ease(1.37,1.58,ratio):1-ease(.83,1.28,ratio)
        const approach=ease(endTime+delay,arrival+delay,t)
        // The Ace starts much farther back. Ease in projected scale as well
        // as depth to avoid a sudden acceleration as it reaches the camera.
        const u=slot===0?1-(1-approach)**1.65:approach
        const beat=drift*(.53+slot*.061)+slot*2.26
        const lift=slot===0?hover:slot===3?kingHover:slot===2?queenHover:jackHover
        const px=lerp(x,mx,slot===0?+(ratio<=1.37):narrow)+(slot===0?.006:.012)*sin(beat*.72)
        const py=lerp(y,my,narrow)+.014*cos(beat)-.014*lift
        const height=lerp(h,Math.min(mh,.41*ratio),narrow)*(1+.024*sin(beat)+.076*lift)
        const depth=1.69+.187*slot+.047*sin(beat)-.13*lift
        const arc=sin(u*PI)
        data[k]=lerp(data[k],(px-.5)*ratio*depth/.74,u)+arc*ratio*(slot%2?.12:-.148)
        const bow=slot===0?(ratio<=1.37?.49:1.62):slot===3?-.26:.24*cos(1.9*slot)
        data[k+1]=lerp(data[k+1],(py-.5)*depth/.74,u)+arc*bow
        data[k+2]=lerp(data[k+2],z+depth,u)
        data[k+3]=lerp(data[k+3],height*depth/.74,u)
        data[k+4]=nearAngle(data[k+4],rx+.123*sin(beat),u)+arc*.32
        data[k+5]=nearAngle(data[k+5],ry+.16*cos(beat*.87),u)+arc*(slot===0?.39:slot%2?.6:-.75)
        data[k+6]=nearAngle(data[k+6],rz+.082*sin(beat*.86)+lift*.117,u)+arc*.29*sin(slot+1)
        data[k+9]=lerp(data[k+9],slot===0?1:.90,u)
        const zoom=.74/(data[k+2]-z)
        Object.assign(nav[slot],{x:.5+data[k]*zoom/ratio,y:.5+data[k+1]*zoom,
          height:data[k+3]*zoom,opacity:ease(.64,.98,approach)})
      }
      // The four choices pass other cards as they approach. Re-establish
      // back-to-front blending once their original deal order no longer holds.
      const order=instances.slice(0,count).sort((a,b)=>b[2]-a[2])
      for(let n=0;n<count;n++)sorted.set(order[n],n*16)
      return {camera,cue,data:sorted,count,nav,skyline}
    }else for(const card of nav)card.opacity=0
    return {camera,cue,data,count,nav,skyline}
  }
}

export {score,deal,random,inkTime,signatureSpeed,endTime}
