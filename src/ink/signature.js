// Brush centre-lines. Each group after the pen-down point is a cubic,
// followed by the width at the next change of pressure.
function signature(){
  const vertices=[]
  function stroke(word,on,duration,...path){
    let [x,y,w]=path, length=0
    const samples=[[x,y,w,0]]
    for(let k=3;k<path.length;k+=7){
      const [a,b,c,d,X,Y,W]=path.slice(k,k+7)
      const steps=Math.max(10,Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(a-c,b-d)+Math.hypot(c-X,d-Y))/2.3))
      for(let i=1;i<=steps;i++){
        const f=i/steps,g=1-f
        const px=x*g*g*g+3*a*g*g*f+3*c*f*f*g+X*f*f*f
        const py=y*g*g*g+3*b*g*g*f+3*d*f*f*g+Y*f*f*f
        const prev=samples.at(-1)
        length+=Math.hypot(px-prev[0],py-prev[1])
        samples.push([px,py,w+(W-w)*f*(1.32-.32*f),length])
      }
      x=X;y=Y;w=W
    }
    // Degenerate triangles between independent brush lifts.
    const base=vertices.length
    if(base)vertices.push(...vertices.slice(-10))
    for(let i=0;i<samples.length;i++){
      const [x,y,width,s]=samples[i],u=s/length
      const p=samples[Math.max(0,i-1)],q=samples[Math.min(i+1,samples.length-1)]
      const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1
      for(const side of [-1,1]){
        const v=[x,y,-dy/l*width*side,dx/l*width*side,u,side,on,duration,word,width]
        if(base&&i===0&&side===-1)vertices.push(...v)
        vertices.push(...v)
      }
    }
  }
  // Terry. The stem starts with a short reverse movement and ends on a lift.
  stroke(0,0,.61, -10,43,1, 21,15,66,16,111,10,18, 180,1,233,-3,265,5,.2)
  stroke(0,.42,.56, 120,4,.5, 124,16,93,64,74,102,21, 56,140,50,170,56,179,.3)
  stroke(0,.81,.5, 81,125,.2, 110,118,163,97,165,77,6, 166,61,135,80,121,105,14,
    96,154,142,150,183,109,2)
  stroke(0,1.18,.36, 166,125,1, 179,109,194,84,201,73,11, 203,77,183,115,175,138,10,
    188,118,222,65,236,72,4, 241,77,230,89,255,80,.3)
  stroke(0,1.43,.39, 231,111,.2, 243,96,253,76,262,73,10, 263,78,241,116,238,139,11,
    250,115,283,70,295,71,5, 300,73,296,92,318,81,.3)
  stroke(0,1.79,.31, 327,64,.7, 326,79,290,130,307,132,13, 319,136,352,94,368,72,1)
  stroke(0,1.97,.84, 377,63,1, 361,95,345,145,310,187,14, 282,223,236,245,231,228,4,
    226,201,375,127,469,80,.1)
  // Huang. Local coordinates let this half move to a second line in portrait.
  stroke(1,2.52,.54, 64,16,.3, 107,-28,94,9,68,61,17, 48,102,26,148,14,166,.2)
  stroke(1,2.77,.59, -20,121,.2, 13,95,74,83,106,72,12, 138,62,177,54,211,60,.3)
  stroke(1,3.04,.57, 190,-21,.4, 178,9,127,87,116,137,20, 111,154,115,167,122,174,.3)
  stroke(1,3.42,.45, 151,111,.3, 170,93,182,72,190,68,9, 190,79,158,132,175,133,13,
    190,132,220,92,232,69,3, 232,78,200,136,224,130,10, 238,126,244,119,255,109,.4)
  stroke(1,3.79,.38, 299,88,.6, 303,60,267,76,250,106,12, 222,158,271,133,300,82,3)
  stroke(1,4.03,.29, 311,68,.6, 308,83,276,133,295,132,12, 306,133,321,114,333,102,.4)
  stroke(1,4.23,.45, 325,105,.3, 345,77,360,52,341,96,12, 332,114,326,129,322,137,7,
    349,100,394,50,383,83,6, 376,107,349,155,396,115,10, 400,111,403,107,409,102,.2)
  stroke(1,4.61,.38, 455,83,1, 454,58,422,79,406,104,13, 374,156,437,125,458,76,2)
  stroke(1,4.88,.96, 471,62,.6, 450,119,412,188,358,219,14, 324,237,293,230,344,201,4,
    391,175,536,133,599,101,.15)
  return new Float32Array(vertices)
}

export {signature}
