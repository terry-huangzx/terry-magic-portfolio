// Three planes from one sheet. The arch and the tree are close to the
// viewer, while the quad recedes behind both. Each departing strip keeps
// the corresponding windows, leaves and masonry from its source plane.
export function college(gl,program){
  const draw=program(`
    out vec2 uv;
    flat out int layer;
    uniform float distanceIn;
    void main(){
      layer=gl_InstanceID/36;
      float u=float(gl_VertexID&1), v=float(gl_VertexID>>1);
      uv=vec2((float(gl_InstanceID%36)+u)/36.,v);
      bool narrow=ar<1.;
      float z=layer==0?5.8:layer==1?2.05:1.42;
      float height=layer==0?min(.47,max(.33,.273*ar)):layer==1?.55:.64;
      float ratio=layer==0?3.02:layer==1?1.41:1.17;
      float w=height*ratio/ar;
      float x=layer==0?((narrow?.675:.82)-.34*w):layer==1?min(-.055,.30-.5*w):1.+.5*w-(narrow?.11*w+.065:min(.16,.36*w));
      float y=layer==0?1.018-height*.5:1.09-height*.5;
      vec2 p=vec2(x,y)-.5+(uv-.5)*vec2(w,height);
      float push=.32*distanceIn;
      vec2 shift=pan*vec2(.088,.04);
      p=(p*z-shift)/(z+push);
      float key=2161.+float(gl_InstanceID);
      gl_Position=launch(vec4(p*vec2(2.,-2.),0.,1.),key,vec2(dice(key)*1.45-.7,1.),v-.5);
    }`,`
    uniform sampler2D collegeArt;
    in vec2 uv;
    flat in int layer;
    out vec4 color;
    void main(){
      vec2 sheet=layer==0?uv*vec2(1.,.495):
        layer==1?vec2(0.,.535)+uv*vec2(.43,.457):
        vec2(.624,.535)+uv*vec2(.376,.457);
      vec3 paint=texture(collegeArt,sheet).rgb;
      float amount=sat((.992-paint.r)*1.07);
      float fray=abs(fract(uv.x*36.)-.5)+.18*(noiseAt(sheet*227.)-.5);
      float split=1.-smoothstep(.22,.54,fray)*smoothstep(.01,.27,away);
      float strength=layer==0?.69:layer==1?.86:.89;
      float edge=smoothstep(.0,.032,uv.y)*smoothstep(.0,.03,1.-uv.y);
      float side=layer==0?.098:.032;
      edge*=smoothstep(0.,side,uv.x)*smoothstep(0.,side,1.-uv.x);
      vec3 tone=mix(vec3(.04,.084,.136),vec3(.045,.27,.58),sat((paint.b-paint.r)*3.));
      color=vec4(tone+paper(gl_FragCoord.xy),amount*strength*split*edge);
    }`)
  const distance=gl.getUniformLocation(draw.program,'distanceIn')
  return (state,push)=>{
    draw(state)
    gl.uniform1f(distance,push)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,108)
  }
}
