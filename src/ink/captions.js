import {profile} from '../data'

// Store coverage and ink arrival separately. Propagate a pen touch through
// connected glyph pixels so that ink rounds an O and branches at a T.
function line(text,font,tracking){
  const surface=document.createElement('canvas')
  const g=surface.getContext('2d',{willReadFrequently:true})
  const spans=[]
  const chars=Array.from(text)
  g.font=font
  const widths=chars.map(c=>Math.ceil(g.measureText(c).width)+tracking)
  surface.width=widths.reduce((a,b)=>a+b,0)+12-tracking
  surface.height=144
  g.font=font
  let x=6
  chars.forEach((c,i)=>{g.fillText(c,x,105);x+=widths[i]})
  const {width:w,height:h}=surface
  const image=g.getImageData(0,0,w,h),rgba=image.data
  const arrival=new Uint16Array(w*h)
  const queue=new Int32Array(w*h)
  // Each disconnected component gets its own source (e.g. the dot on an i).
  let left=6-Math.floor(tracking/2)
  widths.forEach((width,index)=>{
    const right=left+width
    if(chars[index].trim())spans.push([Math.max(0,left/w),Math.min(1,right/w)])
    let length=0,steps=0
    for(let y=0;y<h;y++)for(let col=left;col<right;col++){
      const start=y*w+col
      if(!rgba[start*4+3]||arrival[start])continue
      let front=length
      arrival[start]=1
      queue[length++]=start
      while(front<length){
        const at=queue[front++],step=arrival[at]+1
        steps=Math.max(steps,step)
        for(const next of [at-1,at+1,at-w,at+w]){
          if(arrival[next]||!rgba[next*4+3]||next%w<left||next%w>=right)continue
          arrival[next]=step
          queue[length++]=next
        }
      }
    }
    for(let i=0;i<length;i++){
      const at=queue[i]
      const time=(index+1.55*(arrival[at]-1)/steps)/(chars.length+.55)
      rgba[at*4]=rgba[at*4+3]
      rgba[at*4+1]=rgba[at*4]*time
    }
    left=right
  })
  for(let i=3;i<rgba.length;i+=4)rgba[i]=255
  g.putImageData(image,0,0)
  return {surface,spans}
}

export function captions(){
  return [
    line(profile.focus.toUpperCase(),'400 96px Cormorant',20),
    line(profile.studies.join('  ·  '),'400 80px system-ui, sans-serif',2)
  ]
}
