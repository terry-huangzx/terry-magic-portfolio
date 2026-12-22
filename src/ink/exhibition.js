import {projects,experiences} from '../data'
import {panelId} from './deck'
import {floatPose} from './float'

const illustrations={housing:0,music:1,uno:2,gearup:3,drmario:4,'json-tool':5,event:6,
  'magic-portfolio':-1,'douyin-filter':7,'invoice-dashboard':8}
const roles={singlekey:0,lenovo:1,cmb:2,fab:3,cssa:4}
const plates={
  projects:projects.map(p=>[illustrations[p.id],panelId(p.suit,p.suitGlyph)]),
  experience:experiences.map(p=>[roles[p.id],panelId(p.suit,p.suitGlyph)])
}
const mix=(x,y,f)=>x+(y-x)*f

// Share the square crop and paper margins between the gallery and flight.
export const printArt=`
  uniform sampler2D paintings,careerArt;
  vec3 illustration(vec2 p,float tileId,bool role,float bias){
    vec2 cell=vec2(mod(tileId,3.),floor(tileId/3.));
    vec2 q=(p-.5)/vec2(.785,.561)+.5;
    vec2 tile=cell+clamp(q,.002,.998);
    vec3 art=role?texture(careerArt,tile/vec2(3.,2.),bias).rgb:texture(paintings,tile/3.,bias).rgb;
    return mix(vec3(1.),art,step(max(abs(q.x-.5),abs(q.y-.5)),.498));
  }
`

// A negative project tile is the plain spade. Only deal illustrated prints.
// Stagger each pass so neighbouring turns of the spiral show different art.
const artwork=plates.projects.filter(([tile])=>tile>=0).map(([tile])=>[tile,0])
plates.experience.forEach(([tile],i)=>artwork.splice(i*3+1,0,[tile,1]))
export const flightArt=`
  const vec2 prints[${artwork.length}]=vec2[](${artwork.map(([tile,role])=>'vec2('+tile+'.,'+role+'.)').join(',')});
  vec2 flightPrint(int serial){
    int count=prints.length();
    return prints[(serial+3*(serial/count))%count];
  }
`

// Cards on the index and the enlarged print share the very same artwork,
// indices and four rails. Pass the small card's actual DOM position to the GPU.
export function exhibition(gl,program,quad){
  const page=program(quad,`
    in vec2 uv;
    out vec4 color;
    void main(){
      vec3 sheet=mix(vec3(1.,.994,.97),vec3(.854,.891,.91),smoothstep(.25,.86,length(uv-.5)));
      color=vec4(sheet+paper(gl_FragCoord.xy),1.);
    }`)
  const shore=program(`
    out vec2 uv;
    flat out int layer;
    void main(){
      layer=gl_InstanceID;
      uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
      vec4 p=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
      gl_Position=launch(p,2711.+float(layer),layer==0?vec2(.1,1.):vec2(1.,.12),0.);
    }`,`
    in vec2 uv;
    flat in int layer;
    out vec4 color;
    void main(){
      vec2 city=(uv-vec2(.22,1.07))*vec2(ar,3.)/1.48+vec2(.31,.52);
      float lake=smoothstep(.62,.99,uv.y)*(1.-smoothstep(.18,.65,uv.x));
      float washStrength=(1.-.58*step(ar,.91));
      vec2 st=vec2((1.-uv.x)*ar*.89,.46+(1.024-uv.y)*2.87-.44*(1.-uv.x));
      float a;
      if(layer==0)a=(1.-texture(terrain,clamp(city,0.,1.)).r)*lake*.37;
      else if(layer==1)a=mark(st,.98).r*.43*washStrength;
      else a=mark(vec2(uv.x*ar*1.22,.46+(uv.y+.049)*3.93),.85).r*.32*washStrength;
      a*=mix(1.,.33,step(ar,.91));
      color=vec4(vec3(.08,.16,.23),a*(1.-smoothstep(.10,.48,away)));
    }`)
  const prints=program(`
    uniform int count;
    uniform vec4 pose[10]; // centre, height, roll
    uniform vec4 ink[10];  // atlas tile, deck id, yaw, opacity
    uniform vec2 drift[10]; // pitch and eye distance
    out vec2 uv;
    flat out vec4 edition;
    flat out int part;
    void main(){
      int n=gl_InstanceID%count;
      part=away>0.?1+gl_InstanceID/count:0;
      vec4 box=pose[n];
      edition=ink[n];
      uv=railUV(vec2(float(gl_VertexID&1),float(gl_VertexID>>1)),part);
      vec2 p=(uv-.5)*vec2(.714286,1.);
      vec3 local=vec3(p,0.);
      local.yz=turn(drift[n].x)*local.yz;
      local.xz=turn(edition.z)*local.xz;
      // Keep a physical ink edge at grazing angles, even at exactly 90°.
      float minWidth=2.4/(size.y*box.z*.714286);
      local.x+=p.x*max(0.,minWidth-cos(edition.z));
      float z=drift[n].y+.28*local.z;
      mat2 roll=turn(box.w);
      vec2 xy=(box.xy-.5)*z+roll*local.xy*box.z/vec2(ar,1.);
      vec4 clip=vec4(xy*vec2(2.,-2.),0.,z);
      gl_Position=looseCard(clip,part,130.+edition.y,uv,roll[0],roll[1]);
    }`,`
    ${printArt}
    uniform bool career;
    in vec2 uv;
    flat in vec4 edition;
    flat in int part;
    out vec4 color;
    void main(){
      if(!ownsInk(uv,part,130.+edition.y))discard;
      vec2 edge=min(uv,1.-uv);
      bool border=edge.x<.079||edge.y<.062;
      bool pip=(uv.x<.218&&uv.y<.229)||(uv.x>.782&&uv.y>.771);
      vec3 card=texture(face,uv).rgb;
      if(!border&&pip&&edition.y>0.)
        card=texture(panels,vec3(uv,edition.y)).rrg;
      if(!border&&!pip&&edition.x>=0.)card=illustration(uv,edition.x,career,0.);
      float pigment=sat((.95-card.r)*1.19);
      float spine=1.-smoothstep(.009,.045,cos(edition.z));
      pigment=mix(pigment,.84*smoothstep(.0,.06,edge.y),spine);
      vec3 tone=mix(soot,vec3(.013,.21,.55),sat((card.b-card.r)*2.4));
      if(border)tone=mix(tone,vec3(.018,.15,.42),.45*smoothstep(.05,.45,away));
      color=vec4(tone+paper(gl_FragCoord.xy),pigment*edition.w);
    }`)
  const poses=new Float32Array(40),inks=new Float32Array(40),depth=new Float32Array(20)
  const count=gl.getUniformLocation(prints.program,'count')
  const career=gl.getUniformLocation(prints.program,'career')
  const boxes=gl.getUniformLocation(prints.program,'pose[0]')
  const pigments=gl.getUniformLocation(prints.program,'ink[0]')
  const drift=gl.getUniformLocation(prints.program,'drift[0]')
  function paper(state){
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
    page(state)
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  }
  function draw(state,layout,index,zoom,tilt,clock,hover){
    const ar=gl.drawingBufferWidth/gl.drawingBufferHeight
    const mobile=ar<=.91
    const h=mobile?Math.min(.329,.62*ar):Math.min(.622,.58*ar)
    const f=zoom*zoom*(3-2*zoom)
    shore(state)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,3)
    prints(state)
    gl.uniform1i(count,layout.length)
    gl.uniform1i(career,state.section==='experience'?1:0)
    layout.forEach(({x,y,height},i)=>{
      const active=i===index
      const z=active?f:0
      const card=floatPose(i,clock,hover[i].value,mobile)
      const cx=x+card.dx*height/ar,cy=y+card.dy*height
      poses.set([mix(cx,mobile?.5:.277,z),mix(cy,(mobile?.241:.49)+.006*Math.sin(clock*.83),z),
        mix(height,h,z),mix(card.roll,0,z)],4*i)
      inks.set([...plates[state.section][i],mix(card.yaw,tilt,z),active?1:Math.max(0,1-3*f)],4*i)
      depth.set([mix(card.pitch,0,z),mix(card.z,1,z)],2*i)
    })
    gl.uniform2fv(drift,depth)
    gl.uniform4fv(boxes,poses)
    gl.uniform4fv(pigments,inks)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,layout.length*(state.away?11:1))
  }
  return {paper,draw}
}
