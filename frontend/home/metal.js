// The lighting is calculated in view space so the highlights follow the silhouette.
export const sculptureVert = /* glsl */ `
  varying vec3 N;
  varying vec3 P;
  void main() {
    N = normalMatrix * normal;
    P = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
  }
`;

export const sculptureFrag = /* glsl */ `
  varying vec3 N;
  varying vec3 P;
  uniform float time;
  float band(float d,float width,float falloff){
    return 1. - smoothstep(width, width+falloff, abs(d));
  }
  void main() {
    vec3 n = normalize(N);
    vec3 r = reflect(vec3(0.,0.,-1.),n);
    float flicker = .08*sin(time*.66+P.y*1.8);
    float h = r.y+r.x*.24+.11*r.z+flicker;
    float edge = 1.-max(n.z,0.);
    // The bronze reflects a dark studio, two strips of light and a bright window.
    vec3 amber = vec3(1.,.385,.054);
    vec3 gold = vec3(1.,.729,.21);
    vec3 fire = vec3(1.,.21,.009);
    vec3 color = vec3(.056,.012,.009);
    color += vec3(.65,.132,.008) * smoothstep(.06,.76,h);
    color += amber * (.12+.58*band(h+.64,.13,.42));
    color += gold * .67*band(h-.66,.09,.22);
    color += vec3(1.,.9,.55)*.84*band(h-.59,.027,.065);
    color *= .23 + .77*smoothstep(-.31,.12, -r.x+.18*r.z+.38);
    color += fire * band(r.x-.72-.12*r.y,.015,.21);
    color += gold * band(r.x-.79-.12*r.y,.01,.042);
    color += gold * (.8*band(r.x+.85,.015,.22)+.45*band(h+.54,.05,.19));
    color += vec3(.91,.53,.16)*pow(edge,2.) + vec3(.98,.64,.43)*pow(edge,5.);
    // Backlight on the profile and a warmer shadow behind the jaw.
    color += vec3(.8,.43,.07)*pow(max(0., -n.x*.93+n.y*.32), 3.);
    color *= .62 + .38*smoothstep(-1.26,-.28,P.y);
    float shoulder = smoothstep(1.02,1.62,-P.y+abs(P.x)*.23+P.z*.09);
    vec3 whiteMetal = vec3(.15,.047,.01)+vec3(1.18,1.,.78)*(
      .25+.72*smoothstep(-.78,.09,-n.x)+.26*band(h,.34,.3));
    color = mix(color, whiteMetal+color*.17,shoulder);
    gl_FragColor = vec4(color,1.);
  }
`;

export const screenVert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }
`;

// Stretch a changing slice of each column downwards. A finer set of columns
// catches the highlights, like thin filaments of molten metal.
export const screenFrag = /* glsl */ `
  uniform sampler2D metal;
  uniform float time;
  uniform float dissolve;
  varying vec2 vUv;
  float hash(float x){
    vec3 q=fract(x*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float grain(vec2 c){
    vec3 p=fract(vec3(c.xyx)*.1031);
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  void main(){
    vec2 p=vUv;
    float col=floor(p.x*176.);
    float a=hash(col);
    float b=hash(col+312.);
    float c=hash(col+610.);
    float fine=hash(floor(p.x*651.)+17.);
    float wave=sin(time*1.23+col*1.66)*.5+.5;
    float t=time*.42;
    float right=smoothstep(.439,.652, p.x);
    float back=max(right, .56*smoothstep(.3,.4,abs(p.y-.56)));
    float extra=1.-smoothstep(.065,.23,p.y);
    float strength = .091+.83*back+extra*.38;
    float drift = .035*sin(t+p.x*16.)+.014*cos(2.*t+p.x*110.);
    float pull=pow(a,2.5)*(.12+.2*wave) + pow(fine,12.)*.107;
    float cut=.28+.48*b+drift;
    float line=clamp(cut-p.y,0.,pull*strength);
    float shift=(c-.5)*(.03+.06*wave)*strength;
    shift+=pow(fine,6.)*.026*strength;
    // Preserve the bridge of the nose, lips and chin between the longer streaks.
    float face=1.-smoothstep(.399,.463,p.x);
    float mask=face*smoothstep(.267,.384,p.y)*(1.-smoothstep(.59,.74,p.y));
    float dip=sin(2.1*t+p.x*9.)*.5+.5;
    float glitch=shift+line;
    glitch+=clamp(.412+drift-p.y,0.,.152*pow(b,4.)*dip);
    glitch+=clamp(.738+drift-p.y,0.,.34*pow(c,5.)*dip)*(.26+right*.8);
    glitch+=extra*(.053*(c-.5)+.08*pow(b,2.));
    glitch+=dissolve*(.4*a-.6*b+.2*sin(45.*p.x+t));
    p.y+=glitch*(1.-.953*mask);
    p.x+=floor(glitch*300.)*.000073;
    vec4 src=texture2D(metal,p);
    float shoulder=smoothstep(.14,.27,.337-vUv.y+abs(vUv.x-.5)*.43);
    vec2 q=vec2(vUv.x,vUv.y-.019+shift*.32+.056*pow(fine,3.5)+.061*pow(a,4.)-.03*b);
    vec4 collar=texture2D(metal,q);
    src=mix(src,collar,shoulder*collar.a);
    float stretch = smoothstep(.017,.12,abs(glitch));
    vec3 lit=src.rgb * (1.+(b-.47)*(.21+stretch*.38)*strength);
    lit+=vec3(1.,.48,.04)*(stretch*.43+max(fine-.9,0.)*2.)*strength;
    lit+=vec3(.092,.08,.06)*(grain(gl_FragCoord.xy)-.5);
    float end=smoothstep(.0,.102,vUv.y+.115*b+.09*a+.14*dissolve-.032);
    gl_FragColor=vec4(lit,src.a*(1.-smoothstep(.69,.843,vUv.x-.076*b+.013*fine))*end*(1.-smoothstep(.05,.86,dissolve)));
  }
`;
