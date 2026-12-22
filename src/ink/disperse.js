// Displace the original vertices in projected space. A stroke keeps its
// texture coordinates and pen pressure all the way past the viewport edge.
// 'away' runs backwards for the destination, with a different set of seeds.
export const disperse=`
  uniform float away;
  float dice(float key){
    return fract(sin(mod(key,4093.)*13.273+37.8)*7854.61);
  }
  vec4 launch(vec4 point,float key,vec2 axis,float along){
    if(away<=0.)return point;
    float start=.23*dice(key+36.);
    float phase=sat((away-start)/(.48+.18*dice(key+53.)));
    if(phase>=1.)return vec4(3.,3.,0.,1.);
    vec2 tangent=normalize(axis+vec2(.000001));
    float signDir=dice(key+8.)<.5?-1.:1.;
    float bend=(dice(key+71.)-.5)*.90;
    vec2 heading=turn(bend*(.38+phase))*tangent;
    float span=1./max(abs(heading.x)/ar,abs(heading.y));
    float travel=phase*phase*(1.42-.42*phase);
    vec2 delta=heading*signDir*span*1.52*travel;
    // Bristles pull apart lengthwise while in flight, never at rest.
    float pull=phase*phase*(1.-phase)*6.;
    vec2 stretch=turn(bend*1.45)*tangent;
    delta+=stretch*along*pull*(.24+.52*dice(key+23.))*min(ar,1.);
    point.xy+=delta*vec2(2./ar,-2.)*point.w;
    return point;
  }

  // Each rail is its own strip. Keep both crossed ends on the long strokes.
  // The other pieces are the two corner indices and the ink inside the frame.
  vec2 railUV(vec2 q,int part){
    if(part==0)return q;
    if(part<=2)return vec2(q.x,q.y*.062+(part==1?0.:.938));
    if(part<=4)return vec2(q.x*.079+(part==3?0.:.921),.062+q.y*.876);
    return vec2(.079,.062)+q*vec2(.842,.876);
  }
  float slope(float seed){return (dice(seed+53.)-.5)*.84;}
  bool ownsInk(vec2 q,int part,float seed){
    if(part<=4)return true;
    if(q.x<.218&&q.y<.229)return part==5;
    if(q.x>.782&&q.y>.771)return part==6;
    // Break painted interiors along irregular, dry diagonal brush passes.
    float v=q.y+slope(seed)*(q.x-.5)+.043*sin(q.x*8.+q.y*3.+seed);
    v+=.042*(noiseAt(q*142.)-.5);
    return part==7+int(clamp(floor((v-.24)*8.),0.,4.));
  }
  vec4 looseCard(vec4 point,int part,float seed,vec2 q,vec2 horizontal,vec2 vertical){
    if(part==0)return point;
    bool upright=part==3||part==4;
    vec2 direction=upright?vertical:horizontal;
    if(part>=7)direction-=vertical*slope(seed);
    float s=(upright?q.y:q.x)-.5;
    if(part==5||part==6)s*=.25;
    return launch(point,seed*17.+float(part),direction,s);
  }
`
