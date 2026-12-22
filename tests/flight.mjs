// Project card centres using the same camera and frustum as stage.js.
import assert from 'node:assert/strict'
import {score,deal} from '../src/ink/score.js'
assert.deepEqual(Array.from(deal()).sort((a,b)=>a-b),Array.from({length:52},(_,i)=>i))
for(const ratio of [16/9,390/844,1.6,4/3,1,2.36]){
  const frames=new Uint16Array(52),track=score(ratio)
  const edgeOn=new Set()
  const {sin,cos,hypot}=Math
  let lastZ=-Infinity
  for(let frame=0;frame<660;frame++){
    const {data,count,camera:[z,bank,x,y]}=track(frame/30)
    assert(z>=lastZ,'Camera reversed before reaching the signature')
    lastZ=z
    let visible=0, distant=0
    for(let i=0;i<count;i++){
      const [u,v,w,,pitch,yaw,roll,,age,opacity,release,,,id]=data.subarray(16*i,16*i+16)
      if(data[16*i+14]>=52){
        assert(w>16.86||id===0&&frame>465,"Echo crossed the title plane")
        distant++
        continue
      }
      const dx=(u-x)*1.48/(w-z),dy=(v-y)*1.48/(w-z)
      const left=Math.abs(dx*Math.cos(bank)-dy*Math.sin(bank))
      const top=Math.abs(dx*Math.sin(bank)+dy*Math.cos(bank))
      if(left<ratio&&top<1&&age>.87&&release<.1&&opacity>.16){
        frames[id]++
        visible++
        const across=cos(roll)*(u-x)+sin(roll)*(v-y)
        const down=cos(roll)*(v-y)-sin(roll)*(u-x)
        const cosine=Math.abs(cos(pitch)*(cos(yaw)*(w-z)-sin(yaw)*across)-sin(pitch)*down)/hypot(u-x,v-y,w-z)
        if(frame<465&&cosine<.032)edgeOn.add(id)
        if((id===49&&frame===226)||(id===12&&frame===333))
          assert(cosine>.60,'Face turned away at its close-up')
      }
    }
    if(frame>=465)assert.equal(distant,26)
    if(frame>=330&&frame<=465)assert(visible>=10,'Final turn lost its cards at '+frame/30)
  }
  frames.forEach((n,id)=>assert(n>=13,'Card '+id+' fades too soon at ratio '+ratio))
  assert(edgeOn.size>=6,'Too few edge-on passes')
  console.log(ratio.toFixed(2),edgeOn.size,'cards pass edge-on')
}
console.log('52 distinct cards, forward camera and sustained final turn across six aspect ratios')
for(const ratio of [.4,.6,.9,1.2,1.55,1.92,2.5]){
  const track=score(ratio)
  for(let t=20;t<64;t+=.2){
    const {data,count,nav}=track(t)
    const faces=[]
    for(let n=0;n<count;n++)if(data[16*n+2]<14.6&&data[16*n+9]>.8)faces.push(data[16*n+13])
    assert.deepEqual(faces.sort((a,b)=>a-b),[0,23,37,51])
    for(const {x,y,height,opacity} of nav){
      assert.equal(opacity,1)
      assert(Math.min(x,1-x)*ratio>.38*height && Math.min(y,1-y)>.53*height)
    }
  }
}

// Check the projected right edge of the Ace, including the larger hover pose.
// The tower's observation deck and the camera's small lateral travel need room.
const {sin,cos}=Math
for(const ratio of [.36,.46,.8,1.1,1.37,1.38,1.46,1.5,1.53,1.58,1.77,2.4]){
  const track=score(ratio)
  for(let t=19;t<68;t+=.2)for(const hover of [0,1]){
    const {data,count,camera,skyline:[mast,,height]}=track(t,hover)
    const offset=data.subarray(0,count*16).findIndex((id,k)=>k%16===13&&id===0)-13
    assert(offset>=0)
    const [x,,z,h,pitch,yaw,roll]=data.subarray(offset,offset+7)
    for(const v of [-.5,.5]){
      const u=.714286/2
      const a=u*cos(yaw)-v*sin(pitch)*sin(yaw)
      const depth=z-camera[0]+h*(u*sin(yaw)+v*sin(pitch)*cos(yaw))
      const edge=.5+.74*(x+h*(a*cos(roll)-v*cos(pitch)*sin(roll)))/depth/ratio
      assert(edge+(height*.052+.003)/ratio<mast,'Ace obscures CN Tower at '+ratio+' and '+t)
    }
  }
}
console.log('CN Tower stays clear of the Ace across 12 aspect ratios, including hover')
