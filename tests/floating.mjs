import assert from 'node:assert/strict'
import {floatPose,follow,spinYaw,turnYaw} from '../src/ink/float.js'
import {projects} from '../src/data.js'

const {sin,cos,abs}=Math
for(let i=0;i<projects.length;i++){
  for(let time=0;time<120;time+=.13){
    const idle=floatPose(i,time,0,false)
    const near=floatPose(i,time,1,false)
    assert(near.z<idle.z && abs(near.yaw)<=abs(idle.yaw))
    // Project the inked corners using the same rotations as the vertex shader.
    for(const lift of [0,.5,1]){
      const {yaw,pitch,roll,dy,z}=floatPose(i,time,lift,false)
      for(const u of [-.314,.314])for(const v of [-.46,.46]){
        const x=u*cos(yaw)-v*sin(pitch)*sin(yaw)
        const y=v*cos(pitch)
        const w=z+.28*(u*sin(yaw)+v*sin(pitch)*cos(yaw))
        const bottom=dy+(x*sin(roll)+y*cos(roll))/w
        assert(bottom<.5+1.4/22.7,'Print overlaps its title at '+i+' / '+time)
      }
    }
  }
}
function simulate(fps){
  const a={value:0,speed:0}
  for(let i=0;i<fps/2;i++)follow(a,true,1/fps)
  assert(a.value>.94 && a.value<1)
  for(let i=0;i<fps;i++)follow(a,false,1/fps)
  assert(a.value>0 && a.value<.02)
  return a.value
}
assert(abs(simulate(30)-simulate(120))<1e-6)
console.log('Floating print bounds, depth and frame-rate independent hover OK')

for(const t of [0,8,16])assert(abs(spinYaw(t))<1e-8)
for(const t of [4,12])assert(abs(cos(spinYaw(t)))<1e-8)
for(const dir of [-1,1])for(const t of [0,2.7,4,5.3,11.9]){
  const yaw=spinYaw(t)
  assert.equal(turnYaw(yaw,dir,0),yaw)
  assert(abs(cos(turnYaw(yaw,dir,.5)))<1e-8)
  assert(abs(turnYaw(yaw,dir,1))<1e-8)
}
console.log('Detail card rotation and manual turn handoff OK')
