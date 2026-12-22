// Two adjoining elevations per tower. Positions are keyed by the closest
// corner of each building, ordered from the waterfront toward the viewer.
export function architecture(gl,program){
  const facade=program(`
    out vec2 uv;
    out float depth;
    out float crown;
    flat out vec3 features;
    // x, roof elevation, z, width. Buildings on opposite sides are staggered.
    const vec4 site[12]=vec4[](
      vec4( 3.36, 1.68,19.2,.68),vec4(-3.65, 1.26,18.5,.76),
      vec4( 2.24,-.13,16.21,.82),vec4(-2.36, .56,15.99,.98),
      vec4( 1.40,-.61,14.14,.67),vec4(-1.08,-.47,13.56,.52),
      vec4( 1.81,-.63,11.60,1.15),vec4(-1.95,-1.13,10.1,1.23),
      vec4( 2.17,-1.21,8.80,1.22),vec4(-1.70,-.42,7.15,.96),
      vec4( 2.26,-.66,5.73,1.41),vec4(-2.01,-1.41,4.62,1.28)
    );
    void main(){
      int slices=away>0.?11:1;
      int strip=gl_InstanceID%slices;
      int i=gl_InstanceID/(2*slices);
      float wall=float((gl_InstanceID/slices)%2);
      vec4 b=site[i];
      float side=sign(b.x);
      int row=gl_VertexID>>1;
      uv=vec2(float(gl_VertexID&1),float(max(0,row-1)));
      crown=i==4&&row==0?1.:0.;
      // Lift the roof ledge first, then separate the vertical glass ribs.
      bool roof=away>0.&&strip==0;
      if(away>0.){
        if(roof)uv.y*=.045;
        else{
          uv.x=(float(strip-1)+uv.x)/10.;
          uv.y=.045+uv.y*.955;
          crown=0.;
          if(row==0)uv.y=.045;
        }
      }
      float seed=float(i)*8.231;
      // A receding wall and its perpendicular street front meet at u=0.
      float angle=.21+.16*sin(seed);
      vec2 span=turn(angle)*mix(vec2(1.,0.),vec2(0.,1.),wall);
      vec3 p=vec3(abs(b.x),b.y,b.z);
      p.xz+=span*uv.x*b.w;
      float rise=uv.y*4.8;
      p.y+=rise;
      // Tilt the near architecture out towards the two framing corners.
      float lean=i==4?.24:i==5?.225:.11+.15*cos(seed);
      p.x-=rise*lean;
      p.y+=uv.x*b.w*(wall-.5)*.83;
      // Both roof planes share one off-centre apex in world space.
      // Continue the glass ribs up the sloping planes toward this point.
      if(crown>0.){
        p=vec3(1.36,-1.46,14.31);
        uv=vec2(.0,-.177);
      }
      p.x*=side*ar;
      vec3 eye=space(p);
      float drift=max(0.,t-15.);
      eye.xy-=cue.y*(pan*vec2(.30*ar,.19)+vec2(.035*ar*sin(drift*.39),.029*sin(drift*.32)));
      depth=eye.z;
      features=vec3(wall,seed,float(i));
      vec2 axis=roof?vec2(side,.27*(wall-.5)):vec2(-side*lean*ar,1.);
      gl_Position=launch(lens(eye),510.+float(gl_InstanceID),axis,roof?uv.x-.5:0.);
    }`,`
    in vec2 uv;
    in float depth;
    in float crown;
    flat in vec3 features;
    out vec4 color;
    void main(){
      float wall=features.x,seed=features.y;
      vec2 screen=gl_FragCoord.xy/size*vec2(1.,-1.)+vec2(0.,1.);
      vec2 offset=uv+vec2(seed*.54,seed*.18);
      float wet=noiseAt(offset*vec2(7.,15.))*.56+
                noiseAt(offset*vec2(22.,58.))*.31+noiseAt(offset*209.)*.13;
      float rough=noiseAt(offset*vec2(180.,460.))-.5;
      float u=uv.x+.015*(wet-.5)+.004*rough;
      float v=uv.y+.011*(wet-.5)+.003*rough;
      // Sparse dry mullions, a pair of ledges and patches of window light.
      float n=7.+mod(features.z,4.)*2.;
      vec2 grid=vec2(u*n,v*49.);
      vec2 line=abs(fract(grid+.5)-.5);
      vec2 aa=min(vec2(.45),fwidth(grid));
      vec2 slat=1.-smoothstep(vec2(.035)-aa,vec2(.083)+aa,line);
      float streak=noiseAt(vec2(u*102.+seed,v*3.5));
      float windowLight=textureLod(fibre,(floor(grid)+floor(seed)+.5)/256.,0.).r;
      float glass=smoothstep(.48,.94,windowLight)*smoothstep(.15,.66,wet)*(1.-crown);
      float ledge=1.-smoothstep(.001,.005,min(abs(v-.024),abs(v-.038)));
      vec2 st=vec2(.025+.87*abs(v),.18+u*.52);
      vec3 dry=texture(brush,st).rgb;
      float pigment=.49+.60*wet+.31*(streak-.5)-.36*dry.r;
      pigment+=.17*slat.x+.15*slat.y*(1.-crown)+.25*ledge-.23*glass;
      pigment+=.23*(1.-smoothstep(.0,.032,abs(u)));
      float ink=mix(.86,.45,wall)*pigment;
      if(crown>0.){
        float seam=smoothstep(.38,.42,u/max(.01,1.-crown));
        ink*=mix(.93,1.46,seam);
        ink+=.12*smoothstep(.48,1.,crown);
      }
      float distanceFade=1.-smoothstep(1.,8.1,depth);
      float roof=features.z==4.?1.:smoothstep(.0,.009+rough*.006,v-.014*(1.-streak));
      float feather=roof*(1.-smoothstep(.91,1.,u+crown*.88+.057*(wet-.4)));
      float haze=smoothstep(.055,.405,abs(screen.x-.5));
      float alpha=smoothstep(.26,1.66,t)*distanceFade*feather*haze;
      alpha*=1.-.47*cue.y;
      alpha*=1.-.97*mast(screen);
      float fog=clearing(screen-.5+vec2(.0,(wet-.5)*.07));
      alpha*=1.-.94*cue.z*fog;
      alpha*=1.-smoothstep(.39,.87,v+(wet-.5)*.24);
      vec3 dye=mix(vec3(.025,.065,.116),vec3(.27,.364,.475),wall*.58+wet*.29);
      vec3 surface=mix(mist,dye,clamp(ink,.0,1.))+paper(gl_FragCoord.xy)+rough*.027;
      float rail=abs(fract(uv.x*10.)-.5);
      float bristle=1.-smoothstep(.18,.51,rail+.32*(wet-.5)+.12*rough);
      if(uv.y<.045)bristle=1.-smoothstep(.016,.024,abs(v-.023)+.003*rough);
      float lift=smoothstep(.04,.26,away);
      color=vec4(surface,alpha*mix(1.,bristle*.7,lift)*(1.-smoothstep(.36,.74,away)));
    }`)
  return state=>{
    facade(state)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,6,state.away?264:24)
  }
}
