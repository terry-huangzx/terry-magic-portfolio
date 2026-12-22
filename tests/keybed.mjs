import assert from 'node:assert/strict'
import {keyCamera, positionKeys} from '../src/ink/keybed.js'

for (const ratio of [.38,.46,.75,1,1.2,1.6,2.2,3]) {
  const narrow=ratio<=1
  const w=narrow?Math.min(.67,.32/ratio):Math.min(.42,.76/ratio)
  const box=[narrow?.5:.73,narrow?.76:.45,w,w*ratio/1.5]
  const pan=[.5,-.5]
  let previous=0
  for(let frame=0;frame<=60;frame++){
    const camera=keyCamera(box,pan,frame/60,ratio)
    const {x,y,ux,uy,vx,vy,depth}=camera
    // The central octave must stay in view throughout the dolly.
    assert.ok(ux*vy-uy*vx>0)
    assert.ok(ux>=previous)
    previous=ux
    const el={style:{}}
    const width=900*ratio,height=900
    positionKeys(el,camera,width,height)
    const m=el.style.transform.match(/matrix3d\(([^)]+)\)/)[1].split(',').map(Number)
    for(const u of [-.5,.5])for(const v of [-.5,.5]){
      const z=1-v*depth
      const left=x+(u*ux+v*vx)/z,top=y+(u*uy+v*vy)/z
      assert.ok(left>0&&left<1&&top>0&&top<1)
      const cssDepth=1+320*v*m[7]
      const cssX=x+(800*u*m[0]+320*v*m[4])/cssDepth/width
      const cssY=y+(800*u*m[1]+320*v*m[5])/cssDepth/height
      assert.ok(Math.abs(left-cssX)<1e-6&&Math.abs(top-cssY)<1e-6)
    }
  }
  assert.deepEqual(keyCamera(box,pan,1,ratio),keyCamera(box,[0,0],1,ratio))
}
console.log('Keybed projection, framing and stable playing surface OK')
