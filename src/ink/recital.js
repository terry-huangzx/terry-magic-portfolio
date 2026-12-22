import {bed} from './keybed'
// The DOM reserves the instrument's footprint. Project the skyline, piano
// and individual cards at separate distances through the same moving eye.
export function recital(gl,program){
  const projection=`
    uniform vec4 box;
    uniform float lift,seconds;
    vec4 project(vec2 centre,vec2 offset,float z){
      vec2 p=(centre-.5+offset)*z-pan*vec2(.071,.044);
      return vec4(p*vec2(2.,-2.),0.,z+.22*away);
    }
    uniform vec4 keyFrame,axes;
    vec4 keyPlane(vec2 coords){
      float z=1.-coords.y*keyFrame.z;
      vec2 p=(keyFrame.xy-.5)*z+mat2(axes.xy,axes.zw)*coords;
      return vec4(p*vec2(2.,-2.),0.,z);
    }
  `
  const shore=program(projection+`
    out vec2 uv;
    void main(){
      float x=float(gl_VertexID&1), y=float(gl_VertexID>>1);
      uv=vec2((float(gl_InstanceID)+x)/48.,y);
      bool narrow=ar<=1.;
      float width=narrow?min(1.72,.82/ar):min(.88,1.25/ar);
      vec2 pos=vec2(narrow?.09:.16,1.);
      vec2 offset=(uv-vec2(.317,.63))*vec2(width,width*ar/3.);
      gl_Position=launch(project(pos,offset,6.7),3130.+float(gl_InstanceID),vec2(.23*sin(uv.x*12.),1.),y-.5);
    }`,`
    in vec2 uv;
    out vec4 color;
    void main(){
      float alpha=1.-texture(terrain,uv).r;
      float fade=1.-smoothstep(.66,.98,uv.x);
      fade*=smoothstep(.0,.03,uv.y)*smoothstep(.0,.09,uv.x);
      float bottom=1.-gl_FragCoord.y/size.y;
      float fog=smoothstep(.78,.94,bottom);
      color=vec4(vec3(.085,.18,.285),alpha*fade*(ar<=1.?.27:.45)*fog);
    }`)
  // Each section is traced in its own direction. Clip to slanted brush
  // passes on the lid and keyboard, upright strokes for the feet and pedals.
  const grand=program(projection+`
    out vec2 uv;
    out vec2 stroke;
    flat out int band;
    void main(){
      band=gl_InstanceID;
      vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
      bool lid=band<16, keys=band<32, feet=band<60;
      float slope=lid?-.91:keys?.26:0.;
      float i=float(band);
      if(away<=0.)uv=q;
      else if(lid)uv=vec2(q.x,(i+q.y)*.092+slope*q.x);
      else if(keys)uv=vec2(q.x,(i-16.+q.y)*.066-.27+slope*q.x);
      else if(feet)uv=vec2((i-32.+q.x)/28.,.45+q.y*.55);
      else uv=vec2(q.x,.68+(i-60.+q.y)*.04);
      vec4 p=project(box.xy,(uv-.5)*box.zw,2.28);
      if(lift>0.){
        // Roll with the front lip, keeping the case upright as we turn
        // towards the keybed. Only the playing surface tilts toward us.
        vec2 offset=uv*vec2(1536.,1024.)-vec2(${bed.centre});
        vec2 basis=vec2(${bed.across});
        vec2 rotated=turn(-atan(basis.y,basis.x))*offset/length(basis);
        vec2 axis=axes.xy*vec2(ar,1.);
        vec2 projected=keyFrame.xy+mat2(axis,vec2(-axis.y,axis.x))*rotated/vec2(ar,1.);
        p=vec4((projected-.5)*vec2(2.,-2.),0.,1.);
      }
      bool upright=feet&&!keys;
      stroke=upright?q.yx:q;
      vec2 axis=upright?vec2(0.,1.):vec2(1.5,slope);
      gl_Position=launch(p,3250.+i,axis,(upright?q.y:q.x)-.5);
    }`,`
    in vec2 uv;
    in vec2 stroke;
    flat in int band;
    uniform sampler2D grandArt;
    uniform float lift;
    out vec4 color;
    void main(){
      vec3 paint=texture(grandArt,uv).rgb;
      float a=sat((.986-paint.r)*1.17);
      if(away>0.){
        if(any(notEqual(uv,clamp(uv,0.,1.))))discard;
        float grain=.012*(noiseAt(uv*112.)-.5);
        float y=uv.y+grain;
        bool lid=y<.324&&uv.x>.28;
        bool body=y<min(.713+.12*uv.x,.50+.26*uv.x)&&y<.96-.51*uv.x;
        bool feet=uv.y<.68||y<min(.998,1.04-.32*uv.x+.12*sin(uv.x*8.));
        int region=lid?0:body?1:feet?2:3;
        if(region!=(band<16?0:band<32?1:band<60?2:3))discard;
        // Let paper show through between the hairs as the brush lifts.
        float f=dice(float(band)+47.);
        float tooth=noiseAt(stroke*vec2(9.,52.)+f*96.);
        float edge=abs(stroke.y-.5)+.16*(tooth-.5)+abs(grain)*12.;
        float pressure=sat(mark(vec2(.12+.62*stroke.x+.15*f,stroke.y),.4).r*1.55);
        float dry=(1.-smoothstep(.21,.50,edge))*(.27+.73*pressure);
        a*=mix(1.,dry,smoothstep(.02,.24,away));
      }
      vec3 ink=mix(soot,vec3(.026,.215,.435),sat((paint.b-paint.r)*3.7));
      // Clear the painted key faces under the moving action, retaining
      // the surrounding dry edges and the reflection on the case.
      if(lift>0.){
        vec2 texel=uv*vec2(1536.,1024.)-vec2(${bed.centre});
        vec2 key=inverse(mat2(${bed.across},${bed.down}))*texel;
        float cover=(1.-smoothstep(.59,.82,abs(key.y)))*
          (1.-smoothstep(1.49,1.61,abs(key.x)))*smoothstep(.12,.32,lift);
        a=mix(a,.97,cover);
      }
      color=vec4(ink+paper(gl_FragCoord.xy),a*(1.-smoothstep(.51,.91,lift)));
    }`)
  // At close range the broad brush marks of the fallboard and front
  // rail take over from the small details of the full instrument.
  const casework=program(projection+`
    out vec2 p;
    void main(){
      p=vec2(float(gl_VertexID&1)*3.-1.5,float(gl_VertexID>>1)*3.7-2.15);
      gl_Position=keyPlane(p);
    }`,`
    in vec2 p;
    uniform float lift;
    out vec4 color;
    void main(){
      vec2 grain=vec2(noiseAt(p*vec2(64.,177.)),noiseAt(p*vec2(22.,1123.)))-.5;
      float x=p.x+grain.x*.004;
      float y=p.y+.013*grain.x+.003*grain.y;
      float span=mix(1.5,.72,lift);
      vec2 coord=vec2(.47+x/(span*2.3),.50+(y+.66)*.87);
      float wash=mark(coord,.85).r;
      float front=mark(vec2(1.-coord.x,.49+(y-.59)*1.38),.97).r;
      float solid=smoothstep(-.89,-.66,y)*(1.-smoothstep(.63,.81,y));
      float base=max(solid,max(wash,front));
      float wear=texture(brush,vec2(coord.x,.47+.25*sin(y*3.))).r;
      vec3 ink=mix(vec3(.02,.043,.078),vec3(.095,.21,.32),sat(.8*wear+.28*grain.x+.15*grain.y));
      ink+=.2*smoothstep(.8,.95,wear);
      ink*=.64+.36*smoothstep(.0,.26,abs(y+.5));
      float glint=1.-smoothstep(.0,.006,abs(y+.58));
      glint+=1.-smoothstep(.0,.011,abs(y-.624));
      ink+=glint*(.14+wear*.35);
      float edge=1.-smoothstep(span*.76,span,abs(x));
      color=vec4(ink+paper(gl_FragCoord.xy),base*edge*smoothstep(.23,.76,lift));
    }`)
  const cards=program(projection+`
    uniform vec2 notes[24];
    uniform float personal;
    out vec2 uv;
    flat out float rank,opacity;
    flat out int part,slot;
    // Perch relative to the piano, projected height and eye distance.
    const vec4 rests[5]=vec4[](
      vec4(-.29,-.36,.135,4.7),vec4(-.14,-.51,.18,3.8),
      vec4(.37,-.428,.21,3.35),vec4(-.457,-.23,.225,1.41),
      vec4(.465,.27,.294,1.03)
    );
    // Keep the centre of the page clear until the reader opens the piano.
    const vec2 margins[5]=vec2[](
      vec2(.42,.064),vec2(.55,.126),vec2(.70,.05),
      vec2(.02,.69),vec2(.98,.72)
    );
    void main(){
      int n=gl_InstanceID%29;
      slot=n;
      part=away>0.?1+gl_InstanceID/29:0;
      uv=railUV(vec2(float(gl_VertexID&1),float(gl_VertexID>>1)),part);
      float i=float(n), phase=seconds*(.41+i*.022)+i*4.78;
      vec4 place;
      float roll,yaw,pitch;
      if(n<5){
        place=rests[n];
        vec2 margin=margins[n];
        if(ar<=1.)margin.y*=.44;
        place.xy=mix((margin-box.xy)/box.zw,place.xy,personal);
        place.xy+=vec2(.017*cos(phase),.037*sin(phase));
        rank=13.+mod(1.+i*5.,9.);
        opacity=(.76-.105*place.w)*(1.-smoothstep(.14,.72,lift));
        opacity*=mix(ar<=1.?.07:.27,1.,personal*personal);
        place.xy*=1.+lift*2.3/place.w;
        roll=.55*cos(i*3.5)+.31*sin(phase);
        yaw=.29+.75*sin(phase*.79+i*.73);
        pitch=.72*cos(phase*.66);
      }else{
        vec2 event=notes[n-5];
        float seed=event.x*1.284+i*3.46;
        float age=(seconds-event.y)/(4.6+.45*sin(seed));
        if(age>=1.||age<0.){gl_Position=vec4(3.,3.,0.,1.);return;}
        rank=13.+event.x;
        const float centres[13]=float[](.5,1.,1.5,2.,2.5,3.5,4.,4.5,5.,5.5,6.,6.5,7.5);
        float k=centres[int(event.x)]/8.-.5;
        vec4 key=keyPlane(vec2(k,-.50));
        vec2 start=key.xy/key.w*vec2(.5,-.5)+.5;
        // Momentum from the key gives way to a slow, tumbling drift.
        float arc=1.-pow(1.-age,3.);
        float sway=sin(age*6.+seed)-sin(seed);
        float depth=mix(2.1,1.18+.58*cos(seed),arc);
        float height=min(.145,.249*ar)*(.91+.15*sin(seed))*(1.7/depth);
        vec2 offset=vec2(.06*sway-.22*k*arc,
          -(.245+.068*sin(seed))*arc-.10*age+.03*(cos(age*7.+seed)-cos(seed)));
        vec2 centre=start+offset-pan*vec2(.027,.018)*arc/depth;
        place=vec4(centre,height,depth);
        opacity=smoothstep(0.,.061,age)*(1.-smoothstep(.67,1.,age));
        roll=.41*sin(seed+age*4.8)+age*.54*cos(seed);
        yaw=sin(seed*.43+age*4.9)*1.38;
        pitch=.62*cos(seed+age*4.2);
      }
      vec3 local=vec3((uv-.5)*vec2(.714,1.),0.);
      local.yz=turn(pitch)*local.yz;
      local.xz=turn(yaw)*local.xz;
      mat2 spin=turn(roll);
      if(n>=5){
        vec2 xy=(place.xy-.5)*place.w+spin*local.xy*place.z*place.w/vec2(ar,1.);
        gl_Position=vec4(xy*vec2(2.,-2.),0.,place.w+local.z*place.z);
        return;
      }
      vec2 offset=place.xy*box.zw+spin*local.xy*place.z*box.w/vec2(ar,1.);
      vec4 point=project(box.xy,offset,place.w);
      point.w+=local.z*place.z*box.w;
      gl_Position=looseCard(point,part,191.+i,uv,spin[0],spin[1]);
    }`,`
    in vec2 uv;
    flat in float rank,opacity;
    flat in int part,slot;
    out vec4 color;
    void main(){
      if(!ownsInk(uv,part,191.+float(slot)))discard;
      vec2 d=min(uv,1.-uv);
      bool edge=d.x<.079||d.y<.062;
      float pigment=edge?texture(face,uv).r:texture(panels,vec3(uv,rank)).r;
      float ink=sat((.977-pigment)*1.52);
      float base=edge?0.:.91*(1.-smoothstep(.0,.13,away));
      color=vec4(mix(mist,vec3(.025,.109,.22),ink),max(base,ink)*opacity);
    }`)
  const notes=new Float32Array(48)
  let next=0
  function reset(){
    notes.fill(-100)
    next=0
  }
  function note(midi,at){
    notes[next]=midi-60
    notes[next+1]=at
    next=(next+2)%notes.length
  }
  const positions=gl.getUniformLocation(cards.program,'notes[0]')
  const blend=gl.getUniformLocation(cards.program,'personal')
  function setup(pass){
    const uniform=name=>gl.getUniformLocation(pass.program,name)
    const bounds=uniform('box'),zoom=uniform('lift'),time=uniform('seconds')
    const frame=uniform('keyFrame'),axes=uniform('axes')
    return (state,box,seconds,camera)=>{
      const {x,y,ux,uy,vx,vy,depth,approach}=camera
      pass(state)
      gl.uniform4fv(bounds,box)
      gl.uniform1f(zoom,approach)
      gl.uniform4f(frame,x,y,depth,0)
      gl.uniform4f(axes,ux,uy,vx,vy)
      gl.uniform1f(time,seconds)
    }
  }
  const instrument=setup(grand),deck=setup(cards),rim=setup(casework)
  function draw(state,box,seconds,camera,personal){
    shore(state)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,48)
    if(personal>0){
      const away=Math.max(state.away,1-personal)
      instrument({...state,away},box,seconds,camera)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,away?68:1)
      if(camera.approach>.23){
        rim(state,box,seconds,camera)
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
      }
    }
    deck(state,box,seconds,camera)
    gl.uniform1f(blend,personal*personal*(3-2*personal))
    gl.uniform2fv(positions,notes)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,state.away?319:29)
  }
  reset()
  return {draw,reset,note}
}
