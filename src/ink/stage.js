import {college} from './college'
import {recital} from './recital'
import {disperse} from './disperse'
import {signature} from './signature'
import {deck,deckSize,flightSkills} from './deck'
import {random,inkTime,signatureSpeed} from './score'
import {captions} from './captions'
import {exhibition,flightArt,printArt} from './exhibition'
import {architecture} from './architecture'

// All three layers use the same projection. +z points into the page, +y points down.
function stage(gl,ace,brush,land,icons,portraits,works,campus,experience,schoolArt,grandArt) {
  const common=`#version 300 es
    precision highp float;
    precision highp int;
    uniform vec2 size;
    uniform vec4 camera; // advance, bank, horizontal and vertical displacement
    uniform vec4 cue;    // time, opening, stillness, portrait scale
    uniform vec3 skyline;
    uniform vec2 pan;
    uniform sampler2D face, brush, fibre, terrain, focusText, studiesText;
    uniform highp sampler2DArray panels;
    #define t cue.x
    #define ar (size.x/size.y)
    mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    float sat(float x){return clamp(x,0.,1.);}
    float mast(vec2 screen){
      vec2 d=(screen-vec2(skyline.x,skyline.y))*vec2(ar,1.)/skyline.z;
      return cue.z*(1.-smoothstep(.054,.12,abs(d.x)))*
        smoothstep(-1.14,-1.,d.y)*(1.-smoothstep(-.16,.02,d.y));
    }
    float noiseAt(vec2 p){return texture(fibre,p/256.).r;}
    ${disperse}
    float paper(vec2 p){return (noiseAt(p*.85)-.5)*.032+(noiseAt(p*vec2(.29,.78))-.5)*.017;}
    vec3 mist=vec3(.993,.986,.961);
    vec3 soot=vec3(.026,.045,.075);
    vec4 lens(vec3 p){return vec4(1.48*p.x/ar,-1.48*p.y,p.z-.09,p.z);}
    vec3 space(vec3 p){
      p-=camera.zwx;
      p.xy=turn(camera.y)*p.xy;
      return p;
    }

    // Units here are fractions of the final viewport at the last bend.
    vec3 titlePlane(vec2 pt){
      return vec3(pt*vec2(ar,1.)*(4.98/.74),16.86);
    }
    float signatureScale(){
      return ar<=1.03 ? min(.00091*ar,.00052) : min(.00049*ar,.00095);
    }
    vec3 onPaper(vec2 pt){
      return titlePlane(pt*vec2(1./ar,1.)*signatureScale()+vec2(0.,-.085));
    }
    // Reserve paper around each line without cutting a rectangular hole.
    float clearing(vec2 pt){
      float mobile=step(ar,1.03);
      vec2 d=abs(pt-vec2(.0,-.085));
      vec2 bounds=signatureScale()*vec2(mix(409.,215.,mobile)/ar,mix(68.,182.,mobile));
      float name=length(max(d-bounds,vec2(0.)));
      float bottom=signatureScale()*mix(139.,259.,mobile)-.085;
      vec2 cap=abs(pt-vec2(0.,bottom+.082));
      float copy=length(max(cap-vec2(min(.45,.32/ar),.038),vec2(0.)));
      return 1.-smoothstep(.0,.045,min(name,copy));
    }
    // Wet pigment creeps into the paper grain perpendicular to the bristles.
    vec3 mark(vec2 uv,float wet){
      vec2 px=uv*vec2(1536.,512.);
      float r=noiseAt(px*.08)*.54+noiseAt(px*.21)*.30+noiseAt(px*.77)*.16;
      uv.y=(uv.y-.5)*(1.22-.22*wet)+.5+wet*(r-.5)*.027;
      vec3 pigment=texture(brush,clamp(uv,0.,1.)).rgb;
      float edge=smoothstep(.0,.075,uv.y)*(1.-smoothstep(.9,1.,uv.y))*(1.-smoothstep(.92,1.,uv.x));
      vec3 stain=1.-pigment;
      stain*=smoothstep(.035,.17,stain.r+wet*.07*(r-.5));
      return edge*stain;
    }
  `;
  function program(vert,frag){
    const p=gl.createProgram()
    for (const [stage,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const s=gl.createShader(stage)
      gl.shaderSource(s,common+source); gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(p,s);gl.deleteShader(s)
    }
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    gl.useProgram(p)
    const uniform=name=>gl.getUniformLocation(p,name)
    ;['face','brush','fibre','terrain','panels','focusText','studiesText','paintings','careerArt','collegeArt','grandArt'].forEach((name,i)=>gl.uniform1i(uniform(name),i))
    const [sz,cam,q]=['size','camera','cue'].map(uniform)
    const depart=uniform('away'),tower=uniform('skyline'),drift=uniform('pan')
    const use=({camera,cue,skyline,pan,away=0})=>{
      gl.useProgram(p)
      if(depart)gl.uniform1f(depart,away)
      gl.uniform2f(sz,gl.drawingBufferWidth,gl.drawingBufferHeight)
      gl.uniform4fv(cam,camera);gl.uniform4fv(q,cue)
      if(tower)gl.uniform3fv(tower,skyline)
      if(drift)gl.uniform2fv(drift,pan)
    }
    use.program=p
    return use
  }
  function texture(unit,source,repeat=false){
    gl.activeTexture(gl.TEXTURE0+unit)
    const target=gl.TEXTURE_2D
    gl.bindTexture(target,gl.createTexture())
    if(repeat)gl.texImage2D(target,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,source)
    else gl.texImage2D(target,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
    for (const side of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(target,side,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE)
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.generateMipmap(target)
  }
  texture(0,ace); texture(1,brush)
  const rng=random(862);texture(2,Uint8Array.from({length:65536},()=>rng()*256),true)
  texture(3,land)
  texture(7,works)
  texture(8,experience)
  texture(9,schoolArt)
  texture(10,grandArt)
  const glyphs=[]
  captions().forEach(({surface,spans},row)=>{
    texture(5+row,surface)
    for(const [left,right] of spans)glyphs.push(left,right,row)
  })
  const array=gl.TEXTURE_2D_ARRAY
  gl.activeTexture(gl.TEXTURE4)
  gl.bindTexture(array,gl.createTexture())
  gl.texStorage3D(array,10,gl.RG8,400,560,deckSize+flightSkills.length)
  const pigment=new Uint8Array(400*560*2)
  deck(ace,icons,portraits,campus,(id,page)=>{
    const data=page.getContext('2d').getImageData(0,0,400,560).data
    for(let i=0;i<data.length;i+=4){
      pigment[i/2]=data[i]
      pigment[i/2+1]=data[i+2]
    }
    gl.texSubImage3D(array,0,0,0,id,400,560,1,gl.RG,gl.UNSIGNED_BYTE,pigment)
  })
  gl.generateMipmap(array)
  gl.texParameteri(array,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  const quad=`out vec2 uv;
    void main(){
      uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
      gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
    }`
  const ground=program(`
    out vec2 uv;
    void main(){
      uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
      if(away>0.)uv.x=(float(gl_InstanceID)+uv.x)/42.;
      vec4 pos=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);
      gl_Position=launch(pos,811.+float(gl_InstanceID),vec2(.06,1.),0.);
    }`,`
    in vec2 uv;out vec4 color;
    void main(){
      vec2 p=uv-.5;
      float d=length(p*vec2(.92,1.12));
      float tooth=paper(gl_FragCoord.xy);
      float cloud=noiseAt(uv*vec2(5.,4.))*.52+noiseAt(uv*12.)*.30+noiseAt(uv*31.)*.18-.5;
      float edge=smoothstep(.09,.79,d+cloud*.084);
      vec3 ground=mix(vec3(1.,.994,.971),vec3(.68,.736,.792),edge*(.84-.48*cue.y));
      // The distant waterline moves much less than the surrounding ink.
      float approach=smoothstep(.0,10.2,camera.x);
      float panelWidth=mix(mix(.90,1.2,approach)*max(.80,min(ar,2.14)),skyline.z*3./.62,cue.z);
      vec2 offset=turn(-camera.y*.11)*(p*vec2(ar,1.));
      vec2 horizon=(offset+camera.zw*.058+pan*.006*cue.y)/vec2(panelWidth,panelWidth/3.);
      float waterline=mix(.558+.058*approach,skyline.y,cue.z);
      float towerX=mix(mix(-.08,-.19,approach),skyline.x-.5,cue.z);
      horizon+=vec2(.317-towerX*ar/panelWidth,.63-(waterline-.5)*3./panelWidth);
      vec2 crop=abs(horizon-.5);
      float mask=(1.-smoothstep(.38,.50,crop.x))*(1.-smoothstep(.88,1.,horizon.y))*smoothstep(0.,.016,horizon.y);
      vec2 grain=vec2(noiseAt(horizon*240.),noiseAt(horizon*319.))-.5;
      vec3 city=1.-texture(terrain,horizon+grain*vec2(.0012,.0024)).rgb;
      float gap=smoothstep(.082,.215,length(p*vec2(.56,1.)));
      float skylineInk=(.50+.052*approach)*(1.-cue.z*(.83-.74*gap))*(1.-.84*cue.z*clearing(p));
      ground*=1.-city*mask*mix(skylineInk,.81,mast(uv))*smoothstep(.12,1.39,t);
      if(away>0.){
        float weight=mask*mix(skylineInk,.81,mast(uv));
        float bristle=abs(fract(uv.x*42.)-.5);
        float dry=smoothstep(.02,.31,away);
        float taper=1.-smoothstep(.16,.53,bristle+grain.y*.29+.19*abs(horizon.y-.42));
        float tail=1.-smoothstep(.45,.81,horizon.y+grain.x*.16);
        color=vec4(soot,weight*city.r*mix(1.,taper*tail,dry));
      }else color=vec4(ground+tooth+cloud*.015,1.);
    }`)

  const drawCity=architecture(gl,program)

  // Strips of ink, suspended in depth. Their long axis points into the image.
  // The pigment is transparent where the dry brush left paper between hairs.
  const river=program(`
    out vec2 uv;
    out vec3 world;
    flat out float layer;
    void main(){
      float u=float(gl_VertexID/33)/160.;
      float v=float(gl_VertexID%33)/32.;
      float i=float(gl_InstanceID/2);
      float side=(gl_InstanceID&1)==0?1.:-1.;
      float z=-1.3+u*21.8;
      float phase=.78*z+.044*(min(t,15.5)+2.6*sin(max(0.,t-15.5)/2.6))+.41*side+i*.45;
      float wave=.76*sin(phase)+.28*sin(phase*1.63+i*.57);
      float x=side*(.39+i*.52+1.14*wave);
      float y=side*(2.08+.28*sin(.96*z+i+side*1.2)+.23*i);
      float span=i==0.?4.44:i==1.?2.41:i==2.?1.65:1.19;
      float bend=wave*.42+.15*side;
      vec2 ribbon=turn(bend)*vec2((v-.5)*span,(v-.5)*(v-.5)*span*(-.53*side));
      vec2 xy=vec2(x,y)+ribbon;
      xy.x*=.19+.81*cue.w;
      world=space(vec3(xy,z));
      gl_Position=launch(lens(world),302.+float(gl_InstanceID),vec2(wave,side),0.);
      uv=vec2(u,side<0.?v:1.-v);
      layer=i;
    }`,`
    in vec2 uv;in vec3 world;flat in float layer;out vec4 color;
    void main(){
      float i=layer;
      vec2 st=uv;
      st.x=st.x*.66+.026*i+.034;
      st.y+=.04*sin(st.x*12.+i);
      vec3 dye=mark(st,.98);
      // Foreshortening, then a gentle wash towards the vanishing point.
      float opacity=(1.-smoothstep(2.,7.5,world.z))*smoothstep(.18,1.26,t);
      opacity*=i==0.?.98:i==1.?.61:i==2.?.48:.63;
      vec2 ndc=gl_FragCoord.xy/size-.5;
      opacity*=mix(1.,smoothstep(.23,.52,length(ndc*vec2(.87,1.))),cue.z)*(.85-.31*cue.z);
      float blue=sat((dye.r-dye.b)*3.6);
      vec3 ink=mix(soot,vec3(.026,.21,.531),blue)+vec3(.042,.069,.09)*i;
      color=vec4(ink+paper(gl_FragCoord.xy),opacity*dye.r*(1.-smoothstep(.17,.52,away)));
    }`)

  const riverMesh=gl.createVertexArray(),indices=[]
  for(let j=0;j<160;j++)for(let i=0;i<32;i++){
    const k=j*33+i
    indices.push(k,k+1,k+33,k+33,k+1,k+34)
  }
  gl.bindVertexArray(riverMesh)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
  gl.bindVertexArray(null)

  // Incomplete trails follow the actual pitch of the deck. Their wet ends
  // advance ahead of the camera and dry out as each group of cards settles.
  const coil=program(`
    out vec2 uv;
    out vec3 world;
    flat out float layer;
    void main(){
      float u=float(gl_VertexID>>1)/144.,v=float(gl_VertexID&1)-.5;
      float i=float(gl_InstanceID);
      float index=i*6.4+u*9.5-1.;
      float a=3.141593+index*.486+t*.052-.17;
      float pan=min(1.6,ar/1.59);
      float radius=1.02+.13*sin(index*.61)+v*.39*sin(u*3.14159);
      vec3 p=vec3(1.44*pan*radius*cos(a),1.12*radius*sin(a),3.52+.26*index);
      world=space(p);
      uv=vec2(u,v+.5);
      gl_Position=lens(world);
      layer=i;
    }`,`
    in vec2 uv;in vec3 world;flat in float layer;out vec4 color;
    void main(){
      float age=(t-.16-layer*1.38)*.76-uv.x;
      float strength=smoothstep(.0,.08,age)*(1.-smoothstep(.12,1.07,age));
      float depth=smoothstep(.6,1.58,world.z)*(1.-smoothstep(4.2,10.,world.z));
      vec3 dye=mark(vec2(1.-uv.x,uv.y),.8);
      float split=smoothstep(.0,.21,uv.x)*(1.-smoothstep(.75,1.,uv.x));
      color=vec4(mix(soot,vec3(.02,.19,.52),sat(2.*(dye.r-dye.b))),
        .42*split*depth*strength*dye.r);
    }`)
  // Before the contours lock into place, wet strokes cross the entire field.
  // Their directions follow two oblique families, with a faster, finer far pass.
  const overture=program(`
    out vec2 uv;
    flat out vec3 character;
    float rnd(float k){return fract(sin(k*57.19+4.)*7358.7);}
    void main(){
      float i=float(gl_InstanceID), u=float(gl_VertexID&1), v=float(gl_VertexID>>1)-.5;
      float depth=rnd(i+.7);
      float start=rnd(i+19.2)*1.58-.55;
      float s=(t-start)/(.57+.53*depth);
      float angle=(mod(i,4.)<2.?-.33:1.24)+(rnd(i+53.8)-.5)*.52;
      vec2 dir=vec2(cos(angle),sin(angle));
      vec2 perp=vec2(-dir.y,dir.x);
      float span=dot(abs(dir),vec2(ar,1.));
      float lateral=dot(abs(perp),vec2(ar,1.))*(rnd(i+.27)*1.94-.97);
      float len=(.52+depth*1.42)*span;
      float thick=(.035+.28*pow(depth,3.))*min(1.,ar+.23);
      float head=mix(-span,span+len,s);
      float flip=mod(i,2.)<.5?1.:-1.;
      vec2 xy=dir*(head-u*len)*flip+perp*(lateral+thick*v);
      uv=vec2(u,v+.5);
      character=vec3(depth,i,smoothstep(.0,.16,s)*(1.-smoothstep(.74,1.,s)));
      gl_Position=vec4(xy.x/ar,-xy.y,0.,1.);
    }`,`
    in vec2 uv;flat in vec3 character;
    out vec4 color;
    void main(){
      float u=uv.x,v=uv.y;
      float tip=abs(v-.46)*.27+.015*(noiseAt(vec2(5.*u,66.*v))-.5);
      float shape=smoothstep(.0,.023,u-tip)*(1.-smoothstep(.80,1.,u));
      vec3 dye=mark(uv,.88);
      float strand=1.-smoothstep(.003,.040,abs(v-.46+.017*sin(u*6.+character.y)));
      float blue=sat(2.*(dye.r-dye.b)+strand*.62);
      vec3 tone=mix(soot,vec3(.036,.21,.57),blue);
      color=vec4(tone+paper(gl_FragCoord.xy),dye.r*shape*character.z*(.37+.63*character.x));
    }`)

  const vertex=`
    layout(location=0) in vec4 centre;
    layout(location=1) in vec4 pose;
    layout(location=2) in vec4 timing;
    layout(location=3) in vec4 kind;
    out vec2 uv;
    out vec3 world;
    flat out vec4 action;
    vec3 toWorld(vec3 v){
      vec3 p=vec3((v.xy-.5)*vec2(.714286,1.),v.z+pose.w*(v.y-.5)*(v.y-.5));
      p.yz=turn(pose.x)*p.yz;
      p.xz=turn(pose.y)*p.xz;
      p.xy=turn(pose.z)*p.xy;
      return space(centre.xyz+centre.w*p);
    }
  `
  // The shared frame and each transparent interior deposit only ink.
  const cards=program(vertex+`
    ${flightArt}
    uniform int part;
    flat out float card,serial;
    flat out vec2 printTile;
    void main(){
      uv=railUV(vec2(float(gl_VertexID&1),float(gl_VertexID>>1)/20.),part);
      world=toWorld(vec3(uv,0.));
      action=timing;
      card=kind.y;serial=kind.z;
      // Keep the four navigation faces. Every other card gets a print
      // or skill mark in the centre, without changing its original indices.
      bool choice=(card==0.&&serial>=52.)||card==23.||card==37.||card==51.;
      printTile=choice?vec2(-1.):flightPrint(int(serial));
      ${flightSkills.map(({serial},i)=>`if(serial==${serial}.)printTile=vec2(${deckSize+i}.,2.);`).join('\n')}
      vec2 center=toWorld(vec3(.5,.5,0.)).xy;
      gl_Position=looseCard(lens(world),part,kind.z,uv,
        toWorld(vec3(1.,.5,0.)).xy-center,toWorld(vec3(.5,1.,0.)).xy-center);
    }`,`
    ${printArt}
    in vec2 uv;in vec3 world;
    flat in vec2 printTile;
    flat in vec4 action;
    uniform int part;
    flat in float card,serial;
    out vec4 color;
    void main(){
      vec2 p=gl_FrontFacing?vec2(1.-uv.x,uv.y):uv;
      if(!ownsInk(p,part,serial))discard;
      float age=action.x;
      float decay=action.z;
      float seed=action.w;
      vec2 texel=p*vec2(1060.,1484.);
      float salt=noiseAt(texel*.35+seed);
      float grain=.54*noiseAt(texel*.052)+.28*noiseAt(texel*.131)+.18*salt-.5;
      float bleed=grain*.0035;
      // Split the two horizontal and two vertical strokes at the crossed tips.
      vec2 edge=min(p,1.-p);
      bool vertical=edge.x<.079&&edge.x<edge.y*1.4+.016;
      bool border=vertical||edge.y<.062;
      bool choice=printTile.x<0.;
      bool index=(p.x<.21&&p.y<.229)||(p.x>.79&&p.y>.771);
      bool left=p.x<.5;
      float s=0.;
      float nib=.0;
      if(border){
        if(vertical){
          s=left?.045+.30*p.y:.19+.29*p.y;
          nib=abs(edge.x-.061)*23.;
        }else{
          s=p.y<.5?.014+.204*p.x:.334+.225*(1.-p.x);
          nib=abs(edge.y-.043)*32.;
        }
      }else if(index){
        vec2 q=left?p:1.-p;
        s=(left?.255:.54)+.138*(q.y-.061)/.168;
        nib=abs(q.x-.14)*5.;
      }else if(!choice||card>0.){
        s=.386+.50*p.y+.096*(p.x-.5)+.041*sin(14.*p.y+5.*p.x);
      }else{
        // Two loaded brush lobes, then a narrow descending stem and foot.
        float x=abs(p.x-.5), y=p.y-.238;
        float stroke=smoothstep(.436,.562,p.x+y*.086);
        float path=.37+.677*y+.11*stroke+.25*abs(x-.67*y);
        path+=.112*smoothstep(.29,.39,y)*(1.-smoothstep(.095,.285,x));
        float foot=smoothstep(.535,.637,p.y)*(1.-smoothstep(.0,.21,x));
        s=mix(path,.77+(p.y-.531)*.90+x*.25,foot);
        nib=abs(x-.58*y)*3.3;
      }
      float adjacent=grain*(border?.012:.064)+.005*salt;
      float when=s+adjacent+.007*nib;
      float wet=smoothstep(.0,.106,age-when);
      float release=decay*(1.36+.12*grain);
      float open=smoothstep(-.01,.022,age-when);
      float leave=smoothstep(-.16,.09,when+.086+grain*.27-release);
      float softness=2.45*(1.-smoothstep(.41,1.35+cue.z*.42,world.z));
      vec2 samplePoint=p+vec2(bleed,bleed*.71)*(.52+wet*.5+decay*4.);
      vec3 source=texture(face,samplePoint,softness).rgb;
      if(!border){
        if(choice||index){
          if(card>.5)source=texture(panels,vec3(samplePoint,card),softness).rrg;
        }else if(printTile.y==2.){
          source=texture(panels,vec3(samplePoint,printTile.x),softness).rrg;
        }else source=illustration(samplePoint,printTile.x,printTile.y>.5,softness);
      }
      float pigment=sat((.934-source.r)*1.18);
      bool portrait=choice&&(card==23.||card==51.);
      if(!choice&&!border)pigment=sat((.95-source.r)*1.19);
      if(portrait&&!border) pigment=sat((.986-source.r)*1.26);
      float colorLine=sat((source.b-source.r)*2.38);
      float crest=exp(-max(.0,age-when)*31.);
      float a=pigment*open*leave;
      vec3 ink=mix(vec3(.018,.027,.043),vec3(.077,.107,.151),1.-smoothstep(.41,.94,pigment));
      if(portrait&&!border)ink+=vec3(.002,.087,.201);
      ink=mix(ink,vec3(.032,.209,.62),colorLine*(.69+.21*crest));
      ink+=vec3(.0,.066,.15)*crest;
      if(border&&away>0.){
        float brushSpeed=smoothstep(.08,.45,away);
        ink=mix(ink,vec3(.015,.16,.43),brushSpeed*(.26+.59*colorLine));
      }
      ink+=paper(gl_FragCoord.xy)+.047*grain;
      // Keep the delicate eyes and tie out of the skyline without painting
      // an opaque rectangle. Reserve the paper inside the face silhouette.
      // A light wash behind nearby prints separates overlapping drawings.
      float paperMask=choice?0.:.57*(1.-smoothstep(2.,5.,world.z))*
        smoothstep(.04,.18,min(edge.x,edge.y)+grain*.045)*open*leave;
      if(portrait){
        float head=length((p-vec2(.5,.407))/vec2(.247,.202));
        float neck=length((p-vec2(.5,.622))/vec2(.165,.166));
        paperMask=(1.-smoothstep(.84,1.08,min(head,neck)))*open*leave;
      }
      if(choice){
        float reserve=smoothstep(.02,.13,min(edge.x,edge.y)+grain*.045);
        paperMask=max(paperMask,.82*reserve*smoothstep(15.6,18.7,t));
      }
      float strength=a+(1.-a)*paperMask*(1.-smoothstep(0.,.10,away));
      vec2 screen=gl_FragCoord.xy/size*vec2(1.,-1.)+vec2(-.5,.5);
      float opacity=action.y*(1.-.74*cue.z*clearing(screen))*(1.-.93*mast(screen+.5));
      color=vec4(mix(mist,ink,a/max(.001,strength)),strength*opacity);
    }`)
  // At grazing incidence the textured mesh shrinks below a pixel. Project
  // its longest diagonal as a tapered ink hairline, with a smooth handoff.
  const spine=program(vertex+`
    flat out float coverage;
    vec2 project(vec3 p){return .74*size.y*p.xy/max(.08,p.z);}
    void main(){
      vec3 a=toWorld(vec3(0.,0.,0.)),b=toWorld(vec3(1.,0.,0.));
      vec3 c=toWorld(vec3(0.,1.,0.)),d=toWorld(vec3(1.,1.,0.));
      float cosine=abs(dot(normalize(cross(b-a,c-a)),normalize(a+d)));
      float reveal=smoothstep(.16,.70,timing.x);
      coverage=timing.y*reveal*(1.-smoothstep(.012,.10,cosine));
      if(coverage<.001 || min(min(a.z,b.z),min(c.z,d.z))<.12){
        gl_Position=vec4(-2.,-2.,0.,1.);
        return;
      }
      vec2 x=project(a),y=project(d),z=project(b),w=project(c);
      if(length(z-w)>length(x-y)){x=z;y=w;}
      vec2 axis=normalize(y-x);
      uv=vec2(float(gl_VertexID>>1),float(gl_VertexID&1));
      vec2 p=mix(x,y,uv.x)+vec2(-axis.y,axis.x)*(uv.y-.5)*max(2.2,length(x-y)*.022);
      gl_Position=launch(vec4(2.*p/size*vec2(1.,-1.),0.,1.),kind.z+55.,axis,uv.x-.5);
    }`,`
    in vec2 uv;flat in float coverage;
    out vec4 color;
    void main(){
      float width=.4*pow(max(0.,sin(uv.x*3.14159)),.35);
      float line=1.-smoothstep(width*.42,width+.13,abs(uv.y-.5));
      vec2 screen=gl_FragCoord.xy/size*vec2(1.,-1.)+vec2(-.5,.5);
      color=vec4(soot,line*coverage*(1.-.84*cue.z*clearing(screen))*(1.-.93*mast(screen+.5)));
    }`)
  const cardMesh=gl.createVertexArray(),buf=gl.createBuffer()
  gl.bindVertexArray(cardMesh);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  for(let i=0;i<4;i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i,1)
  }
  gl.bindVertexArray(null)
  // Each stroke flies in on a shallow curve, straightens into the frame,
  // then leaves only a few strands past the crossing.
  const gesture=program(vertex+`
    flat out vec3 stroke;
    void main(){
      int k=gl_VertexID/98;
      int j=gl_VertexID%98;
      float u=float(j>>1)/48.;
      float v=float(j&1);
      bool horizontal=k==0||k==3;
      float start=k==0?.014:k==1?.045:k==2?.19:.334;
      float speed=k==0?.204:k==1?.30:k==2?.29:.225;
      float head=(timing.x-start)/speed;
      if(head < -2.8 || head > 2.86){
        gl_Position=vec4(-2.,-2.,0.,1.);
        return;
      }
      float reach=k==0?2.69:1.74+kind.x*.47;
      float f=mix(-reach,1.33,u);
      float excess=max(0.,-f);
      float side=k%2==0?1.:-1.;
      float width=(.096+.11*excess)*(1.-smoothstep(1.,1.33,f));
      float y=(v-.5)*width;
      vec2 pos=horizontal?vec2(k==0?f:1.-f,(k==0?.043:.955)+y):
        vec2((k==1?.061:.937)+y,f);
      // Approach through the neighbouring depth slice of the helix. The
      // tangent becomes the straight edge at contact, with no screen-space warp.
      float a=kind.w+.052*t-.17;
      float arc=excess*(k==0?1.06:.46+.10*side);
      float pan=min(1.6,ar/1.59);
      float nearZ=min(centre.z-camera.x-.58,arc*(k==0?1.34:.80));
      vec3 spiral=vec3(1.53*pan*cos(a-arc),1.26*sin(a-arc),centre.z-nearZ);
      vec3 contact=toWorld(vec3(pos,0.));
      vec3 radial=vec3(cos(a-arc)*pan,sin(a-arc),.0);
      vec3 strand=space(spiral+radial*((v-.5)*width+.18*side));
      world=mix(contact,strand,smoothstep(.04,reach*.82,excess));
      uv=vec2(f,v);stroke=vec3(head,reach,kind.x);
      action=timing;
      gl_Position=lens(world);
    }`,`
    in vec2 uv;in vec3 world;
    flat in vec4 action;flat in vec3 stroke;
    out vec4 color;
    void main(){
      float behind=stroke.x-uv.x;
      float fibre=noiseAt(vec2(uv.x*6.,uv.y*41.));
      float nib=.25*abs(uv.y-.45)+.047*(fibre-.5);
      float age=smoothstep(-.004,.022,behind-nib)*(1.-smoothstep(.15,1.48,behind));
      float tip=1.-smoothstep(.01,.17,behind);
      float flow=smoothstep(-stroke.y,-stroke.y*.70,uv.x);
      vec3 d=mark(vec2(clamp(behind*.72,.0,1.),uv.y),.65);
      vec3 pigment=mix(soot,vec3(.019,.19,.58),.76*tip+.18);
      float strength=mix(action.y,sqrt(action.y),smoothstep(.0,.94,-uv.x));
      color=vec4(pigment,age*flow*d.r*strength);
    }`)

  // Follow the farthest card into the first downstroke without a scene change.
  const linking=program(`
    out vec2 uv;
    vec3 path(float u){
      float mobile=step(ar,1.03);
      float pan=min(1.6,ar/1.59);
      vec3 end=onPaper(mix(vec2(-498.,-38.),vec2(-227.,-162.),mobile));
      float a=3.141593+51.*.486+.052*t-.17;
      vec3 p=vec3(3.34*pan*cos(a),1.97*sin(a),16.74);
      vec3 a1=p+vec3(.21*pan,.9,.21);
      vec3 b=end+vec3(-.76*pan,.36,.15);
      float v=1.-u;
      return p*v*v*v+3.*a1*v*v*u+3.*b*v*u*u+end*u*u*u;
    }
    void main(){
      float u=float(gl_VertexID>>1)/128.,v=float(gl_VertexID&1);
      vec2 tangent=normalize(path(u+.002).xy-path(u-.002).xy);
      vec2 normal=vec2(-tangent.y,tangent.x);
      float width=.046+.25*pow(sin(3.14159*u),2.);
      vec3 pos=path(u)+vec3(normal*(v-.5)*width*cue.w,0.);
      uv=vec2(u,v);
      gl_Position=lens(space(pos));
    }`,`
    in vec2 uv;out vec4 color;
    void main(){
      float age=(t-${inkTime.toFixed(2)}+1.23)/1.24;
      float d=age-.60*uv.x-.40*smoothstep(.0,1.,uv.x);
      float hair=noiseAt(vec2(uv.x*7.,uv.y*109.));
      float tip=abs(uv.y-.47)*.18+(hair-.5)*.016;
      float a=smoothstep(-.002,.007,d-tip)*(1.-smoothstep(.05,.50,d));
      vec3 pigment=mark(vec2(clamp(d*2.,0.,1.),uv.y),.9);
      float blue=1.-smoothstep(.0,.044,abs(uv.y-.39+.028*sin(10.*uv.x)));
      vec3 tone=mix(soot,vec3(.04,.23,.60),sat(pigment.r-pigment.b+.09+blue*.88));
      float split=smoothstep(.04,.29,hair+.24-abs(uv.y-.52));
      color=vec4(tone,a*pigment.r*smoothstep(.0,.15,uv.x)*split);
    }`)

  // The signature is drawn in pen time, not exposed through a text wipe.
  const name=program(`
    layout(location=0)in vec4 points;
    layout(location=1)in vec4 pen;
    layout(location=2)in vec2 details;
    out vec2 uv;
    out vec4 clock;
    void main(){
      float word=details.x;
      float mobile=step(ar,1.03);
      vec2 pos=points.xy+points.zw;
      pos.y-=.076*(pos.x-204.);
      pos.x+=mix(word*433.-488.,-217.-word*30.,mobile);
      pos.y+=mix(-97.-word*22.,-93.+(word-.5)*259.,mobile);
      // A constant direction for the whole pen lift, including its curves.
      float key=121.+pen.z*49.;
      gl_Position=launch(lens(space(onPaper(pos))),key,turn(6.28*dice(key))*vec2(1.,0.),0.);
      uv=pen.xy;
      clock=vec4(pen.zw,details.y,word);
    }`,`
    in vec2 uv;in vec4 clock;out vec4 color;
    void main(){
      float u=uv.x,y=uv.y;
      float elapsed=(t-${inkTime.toFixed(2)})*${signatureSpeed.toFixed(2)}-clock.x;
      float age=elapsed-clock.y*(.41*u+.59*smoothstep(-.065,1.065,u));
      float thin=1.-smoothstep(2.,10.,clock.z);
      float seed=clock.x*143.;
      vec2 p=gl_FragCoord.xy;
      float grain=noiseAt(p*.198)*.6+noiseAt(p*.612)*.4-.5;
      float fibre=noiseAt(vec2(u*4.3+seed,y*54.))-.5;
      float taper=smoothstep(.5,1.,u);
      float edge=.49+.058*fibre+.068*grain+.045*sin(13.*u+seed);
      float head=smoothstep(-.013,.01,age+fibre*.028-.019*abs(y));
      float sink=smoothstep(.01,.48,age);
      float aa=max(.016,.60*fwidth(y));
      float boundary=edge+.05*sink+.16*grain*sink;
      float mass=1.-smoothstep(boundary-aa,boundary+aa,abs(y));
      vec2 sampleAt=vec2(.18+.46*u,.45+y*.57+.05*sin(seed));
      float wash=mark(sampleAt,sink).r;
      float hairs=smoothstep(-.23,.12,fibre+grain*.4+.64-abs(y)-.37*taper);
      float a=mass*mix(.76+.24*wash,1.,thin)*mix(hairs,1.,thin*.9);
      a+=.28*wash*(1.-mass)*(1.-smoothstep(.39,.87,abs(y)));
      float blue=pow(max(0.,1.-abs(y-.14)*4.),2.)*smoothstep(-.11,.4,fibre+.18);
      vec3 ink=mix(soot,vec3(.016,.203,.55),blue*.84*(1.-thin));
      ink+=paper(p)+grain*.046;
      color=vec4(ink,head*a);
    }`)
  const subtitle=program(`
    out vec2 uv;
    flat out int row;
    uniform vec3 glyphs[${glyphs.length/3}];
    void main(){
      row=gl_InstanceID%2;
      uv=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
      float glyph=float(gl_InstanceID);
      if(away>0.){
        vec3 span=glyphs[gl_InstanceID];
        row=int(span.z);
        uv.x=mix(span.x,span.y,uv.x);
      }
      vec2 dims=vec2(row==0?textureSize(focusText,0):textureSize(studiesText,0));
      float width=row==0?min(.62,max(.255,.480/ar)):min(.90,max(.365,.67/ar));
      width=min(width*ar,row==0?.52:.80);
      float bottom=signatureScale()*(ar<=1.03?259.:139.)-.085;
      float y=bottom+.054+(row==0?0.:mix(.044,.061,smoothstep(.5,1.45,ar)));
      vec2 offset=(uv-.5)*width*vec2(1./ar,dims.y/dims.x);
      gl_Position=launch(lens(space(titlePlane(vec2(0.,y)+offset))),
        1321.+float(gl_InstanceID),vec2(1.,dice(glyph)*3.-1.5),0.);
    }`,`
    in vec2 uv;
    flat in int row;
    out vec4 color;
    void main(){
      vec2 ink=row==0?texture(focusText,uv,-.48).rg:texture(studiesText,uv,-.42).rg;
      float arrival=ink.g/max(.001,ink.r);
      float elapsed=(t-${inkTime.toFixed(2)})*${signatureSpeed.toFixed(2)}/5.84;
      float age=elapsed-.98*arrival;
      float wet=smoothstep(0.,.078,age);
      vec3 pigment=mix(vec3(.07,.29,.55),row==0?vec3(.035,.104,.20):vec3(.105,.181,.26),wet);
      color=vec4(pigment,ink.r*smoothstep(-.001,.011,age));
    }`)
  gl.uniform3fv(gl.getUniformLocation(subtitle.program,'glyphs[0]'),glyphs)
  const letters=signature(),nib=gl.createVertexArray()
  gl.bindVertexArray(nib)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,letters,gl.STATIC_DRAW)
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?2:4,gl.FLOAT,false,40,16*i)
  }
  gl.bindVertexArray(null)
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  const cardPart=gl.getUniformLocation(cards.program,'part')
  return {recital:recital(gl,program),school:college(gl,program),gallery:exhibition(gl,program,quad),paint(state){
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
    ground(state);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,state.away?42:1)
    drawCity(state)
    river(state)
    gl.bindVertexArray(riverMesh)
    gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,8)
    gl.bindVertexArray(null)
    if(state.cue[0]<11.24){
      coil(state);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,290,7)
    }
    if(state.cue[0]<2.15){
      overture(state);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,64)
    }
    if(state.count){
      gl.bindVertexArray(cardMesh)
      gl.bindBuffer(gl.ARRAY_BUFFER,buf)
      gl.bufferData(gl.ARRAY_BUFFER,state.data,gl.DYNAMIC_DRAW)
      cards(state)
      for(let part=state.away?1:0;part<=(state.away?11:0);part++){
        gl.uniform1i(cardPart,part)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,42,state.count)
      }
      spine(state);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,state.count)
      if(state.cue[0]<12.5){
        gesture(state)
        for(let k=0;k<4;k++)gl.drawArraysInstanced(gl.TRIANGLE_STRIP,k*98,98,state.count)
      }
      gl.bindVertexArray(null)
    }
    if(state.cue[0]>inkTime-1.23&&state.cue[0]<inkTime+.68){
      linking(state);gl.drawArrays(gl.TRIANGLE_STRIP,0,258)
    }
    if(state.cue[0]>=inkTime){
      name(state);gl.bindVertexArray(nib)
      gl.drawArrays(gl.TRIANGLE_STRIP,0,letters.length/10);gl.bindVertexArray(null)
      subtitle(state);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,state.away?glyphs.length/3:2)
    }
  }}
}

export {stage}
