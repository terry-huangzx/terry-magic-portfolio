// Local rest angles, distance from the viewer, and a separate clock per print.
// The captions and pointer targets stay anchored while the paper drifts.
const poses=[
  // roll, yaw, depth, phase, speed
  [-.14, .21, .98,  .6,.64],
  [ .11,-.26,1.05, 3.7,.52],
  [-.11, .04,1.13, 5.1,.71],
  [ .16, .28, .99, 1.9,.45],
  [-.07,-.32,1.09, 2.7,.61],
  [ .11, .30,1.11, 4.3,.74],
  [-.17,-.19,1.01, 2.2,.56],
  [ .07, .14,1.04,  .2,.69],
  [-.14, .21,1.12, 5.7,.48],
  [ .12,-.27, .99, 1.4,.60]
]

export function floatPose(i,clock,lift,mobile){
  const [lean,turn,depth,phase,speed]=poses[i]
  const t=clock*speed
  const sway=Math.sin(t+phase), drift=Math.cos(.71*t+phase*2)
  const near=1-.72*lift
  const roll=(lean+.13*Math.sin(.86*t+phase*2.2))*near
  const pitch=.32*Math.sin(t*.91+phase*1.3)*near
  const yaw=(turn+.47*Math.cos(.78*t+phase))*near
  const distance=depth+.045*Math.sin(.67*t+phase*3)
  const z=distance+(mobile?.10:.84)*(.84-distance)*lift
  return {
    roll:roll*(mobile?.59:1),yaw,pitch,z,
    dx:mobile?.018*drift:.069*drift+.024*sway,
    // Keep the lower corners clear of the labels as the near edge grows.
    dy:mobile?.065*sway:.048*sway+.020*drift-.51*(1/z-1)-.052+.018*lift
  }
}

// Critically damped approach. Preserve velocity when the pointer changes
// direction so that a passing cursor does not snap the paper back in place.
export function follow(a,hover,dt){
  const target=hover?1:0,rate=hover?10:6.6
  const d=a.value-target,v=a.speed+rate*d
  const decay=Math.exp(-rate*dt)
  a.value=target+(d+v*dt)*decay
  a.speed=(a.speed-rate*v*dt)*decay
}

// The same print is inked on both faces. Exchange them only at the edge
// so the lettering reads correctly and the returning angle stays small.
export function spinYaw(seconds){
  const phase=seconds*Math.PI/8
  return phase-Math.PI*Math.floor(phase/Math.PI+.5)
}

// A manual turn starts at the current pose. The project changes edge-on.
export function turnYaw(start,step,flip){
  if(!step)return start
  const edge=step*Math.PI/2
  return flip<.5 ? start+(edge-start)*2*flip : edge*2*(flip-1)
}
