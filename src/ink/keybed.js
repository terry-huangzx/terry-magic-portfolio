// Coordinates of the middle octave in grand.webp (1536 x 1024).
// Local x spans one octave, y runs from the fallboard to the front lip.
// Both the WebGL instrument and the actual keys use this projection.
export const bed={centre:[391,575],across:[142,47],down:[-82,48]}
export function keyCamera(box,pan,zoom,aspect){
  const [cx,cy,w,h]=box
  const [x,y]=bed.centre
  const px=w/1536,py=h/1024
  const fromX=cx+(x-768)*px-pan[0]*.071/2.28
  const fromY=cy+(y-512)*py-pan[1]*.044/2.28
  const ease=zoom*zoom*(3-2*zoom)
  // Move the optical centre ahead of the push so the keys never leave frame.
  const aim=1-(1-ease)**2
  const span=Math.min(.89,1.37/aspect)
  const height=Math.min(.325,span*aspect*.48)
  const travel=(Math.pow(12,ease)-1)/11
  const a=(1-travel)*px,b=(1-travel)*py
  return {
    x:fromX+(.5-fromX)*aim, y:fromY+(.64-fromY)*aim,
    ux:bed.across[0]*a+span*travel, uy:bed.across[1]*b,
    vx:bed.down[0]*a, vy:bed.down[1]*b+height*travel,
    depth:.17*travel, approach:ease
  }
}

export function positionKeys(el,camera,w,h){
  const {x,y,ux,uy,vx,vy,depth,approach}=camera
  // Local CSS space is 800 x 320. Keep the projection centred during resizes.
  const m=[
    ux*w/800,uy*h/800,0,0,
    vx*w/320,vy*h/320,0,-depth/320,
    0,0,1,0,
    0,0,0,1
  ]
  el.style.transform='translate('+x*w+'px,'+y*h+'px) matrix3d('+m.join(',')+') translate(-50%,-50%)'
  el.style.opacity=Math.min(1,Math.max(0,(approach-.14)*5))
}
