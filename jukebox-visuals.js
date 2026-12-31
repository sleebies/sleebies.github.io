/* What the trip is made of.
 *
 * jukebox-trip.js grabs a random handful of these and builds a new picture out of them every time:
 *   WARPS     bend the space            PATTERNS   get drawn in the bent space
 *   PLACES    3D and 4D spaces          COLOURS    what it's painted with
 * To add one, copy a line and change it. T is time, r is four random numbers (0 to 1) picked per picture.
 *
 * Where they come from:
 *   - Form constants: tunnels, spirals, honeycombs, cobwebs. The brain's map of the eye is close to a
 *     logarithm, so plain stripes bent by "cortex" look like these (Kluver; Bressloff, Cowan et al. 2002).
 *   - Fractals, shapes and patterns were the most common visuals in 3,778 DMT trip reports, then rooms and
 *     tunnels (Lawrence et al. 2022).
 *   - Shipibo cloth and Pablo Amaringo's ayahuasca paintings for the mazes and snakes, Islamic star tiles,
 *     Alex Grey style lattices, and alien writing, which people keep bringing up.
 *   - BAD is for the bad trips. Its own notes and sources are down there with it.
 * No faces. swag's rule. Skulls are fine in the bad ones, they sent one. */
window.Visuals = {
  HELP: `
#define PI 3.14159265
#define TAU 6.2831853
mat2 rot(float x){ float c=cos(x), s=sin(x); return mat2(c,-s,s,c); }
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=rot(.6)*p*2.03+7.1; a*=.5; } return s; }
float tri(float x){ return abs(fract(x)-.5)*2.; }
float line(float v,float w){ return smoothstep(w,0.,abs(v)); }
vec2 cmul(vec2 a,vec2 b){ return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x); }
vec2 cdiv(vec2 a,vec2 b){ return vec2(a.x*b.x+a.y*b.y,a.y*b.x-a.x*b.y)/max(dot(b,b),1e-4); }
// 4D: turn a point through the fourth dimension, and lift 3D space onto the skin of a 4D ball and back
vec4 turn4(vec4 q,float a,float b){ q.xw*=rot(a); q.yz*=rot(b); q.zw*=rot(a*.61+.4); q.xy*=rot(b*.37); return q; }
vec4 lift(vec3 p){ float d=dot(p,p); return vec4(2.*p,d-1.)/(d+1.); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
vec4 hexes(vec2 p){ vec2 s=vec2(1.,1.7320508); vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5; vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s); return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy):vec4(h.zw,c.zw+.5); }
`,

  /* vec2 in, bent vec2 out. Anything that goes round mirrors, so there's never a seam. */
  WARPS: {
    cortex: `float l=log(length(p)+1e-3), a=atan(p.y,p.x)/TAU, n=2.+floor(r.x*5.); return vec2(l*(1.+r.y)-T*(.12+.2*r.z), tri(a*n)*1.3);`,
    spiral: `float l=log(length(p)+1e-3), a=atan(p.y,p.x)/TAU, n=1.+floor(r.x*4.); return vec2(l*1.4-T*.16, tri(a*n+l*(.25+r.y*.9)*(r.z>.5?1.:-1.)+T*.02)*1.5);`,
    kaleido: `float n=3.+floor(r.x*8.), l=length(p), a=atan(p.y,p.x)+T*.05*(r.y-.5); a=abs(mod(a,TAU/n)-PI/n); p=vec2(cos(a),sin(a))*l; return rot(T*.06*(r.z-.5)+r.w*6.)*(p-vec2(.35+.25*sin(T*.11+r.w*6.),.1));`,
    mirrors: `p=rot(r.x*3.+T*.03)*p*(.8+r.y*.8)+T*.05*vec2(r.z-.5,r.w-.5); return abs(mod(p,2.)-1.)*1.2-.3;`,
    mobius: `vec2 a=.75*vec2(cos(T*.13+r.x*6.),sin(T*.11+r.y*6.)); return cdiv(p-a,vec2(1.,0.)-cmul(vec2(a.x,-a.y),p))*(.7+r.z*.6);`,
    twist: `float l=length(p); return rot((2.2*r.x+1.)*exp(-l*l*(.4+r.y))*sin(T*.17+r.z*6.)*2.)*p;`,
    ripple: `float l=length(p); return p*(1.+(.06+.12*r.x)*sin(l*(6.+r.y*8.)-T*.9));`,
    liquid: `for(int i=1;i<5;i++){ float f=float(i); p+=vec2(sin(p.y*1.4*f+T*.23+r.x*6.*f),cos(p.x*1.5*f-T*.19+r.y*6.*f))*(.2+.3*r.z)/f; } return p;`,
    smoke: `vec2 q=vec2(fbm(p*1.6+T*.07+r.x*9.),fbm(p*1.6-T*.06+r.y*9.+5.)); return p+(q-.47)*(1.+r.z*1.6);`,
    inside: `float l=dot(p,p); return p/(l+.12+.1*sin(T*.2+r.x*6.))*(.45+r.y*.4)+T*.03*vec2(r.z-.5,r.w-.5);`,
    power: `float n=2.+floor(r.x*2.), l=length(p), a=atan(p.y,p.x); return pow(l,n*.7)*vec2(cos(a*n+T*.09),sin(a*n+T*.09))+.3*vec2(sin(T*.13),cos(T*.1));`,
    sines: `vec2 z=p*(1.+r.x*.6)+vec2(T*.07*(r.y>.5?1.:-1.),0.); return vec2(sin(z.x)*cosh(z.y),cos(z.x)*sinh(z.y))*(.6+r.z*.4);`,
    room: `p=rot(.2*sin(T*.1+r.x*6.))*p+.14*vec2(sin(T*.17),cos(T*.13)); vec2 h=vec2(.8+r.y*.6,.5+r.z*.4); float a=h.x/max(abs(p.x),1e-3),b=h.y/max(abs(p.y),1e-3),z=min(a,b); return vec2(z+T*.35,(a<b?p.y:p.x)*z*1.2);`,
    floor_: `float y=abs(p.y)+.12+.05*sin(T*.1); return vec2(p.x/y,1./y*(.8+r.x*.5)+T*.3)*(.4+r.y*.3);`,
    ball: `float l=length(p)/(1.02+.1*r.x); if(l<1.){ float z=sqrt(1.-l*l); vec3 q=vec3(p,z); q.xz=rot(T*.12+r.y*6.)*q.xz; q.yz=rot(T*.08)*q.yz; q=abs(q); return q.xy/(q.z+.35)*1.2; } return p*(1.2+.5*r.z)/(l*l)+T*.04;`,
    curved: `p*=.92/max(1.,length(p)*.75); for(int i=0;i<6;i++){ p=abs(p); vec2 c=vec2(1.35+.12*sin(T*.1+r.x*6.),.55+r.y*.4); float R=dot(c,c)-1., d=dot(p-c,p-c); if(d<R) p=c+(p-c)*R/d; p=rot(.4+r.z*.8)*p; } return p*2.2;`,
    folds: `for(int i=0;i<3;i++){ p=abs(p)-vec2(.35+.15*sin(T*.09+r.x*6.),.22+.2*r.y); p=rot(.5+r.z*1.2+.1*sin(T*.07))*p*1.18; } return p;`,
    honey: `vec4 h=hexes(p*(1.+r.x)+T*.04); return h.xy*rot(TAU*floor(h21(h.zw)*6.)/6.+T*.1*(h21(h.zw+3.)-.5))*(1.6+r.y);`,
    bulges: `vec2 q=p*(.8+r.x*.8)+T*.05,i=floor(q),f=fract(q)-.5; float d=length(f); return p+f*smoothstep(.5,0.,d)*(-.55+.35*sin(T*.4+h21(i)*6.));`,
    whirls: `for(int i=0;i<4;i++){ float f=float(i); vec2 c=vec2(sin(T*.09+f*2.1+r.x*6.),cos(T*.07+f*1.3+r.y*6.))*vec2(1.1,.7),d=p-c; p=c+rot(2.6*exp(-dot(d,d)*4.)*(mod(f,2.)<.5?1.:-1.))*d; } return p;`,
    shear: `p.x+=.35*sin(p.y*(2.+r.x*3.)+T*.21); p.y+=.35*sin(p.x*(2.+r.y*3.)-T*.18); return rot(r.z*6.+T*.03)*p;`,
    tube: `float x=p.x/(1.15+.2*r.x); x=abs(x)<1.?asin(clamp(x,-1.,1.)):sign(x)*(1.5708+log(abs(x))*2.); return rot(r.y*.8-.4)*vec2(x*1.3+T*.1,p.y*(1.+.25*x*x)+T*.12);`
  },

  /* Each gives back vec4(colour position, how lit it is 0-1, line 0-1, a random number per tile). */
  PATTERNS: {
    crystal: `float n=3.+floor(r.x*5.),s=0.; for(float i=0.;i<8.;i++){ if(i>=n) break; float a=PI*i/n; s+=cos(dot(p,vec2(cos(a),sin(a)))*(7.+r.y*7.)+T*.35*(i-1.)); } s/=n; return vec4(s*.9,smoothstep(-.6,.7,s),line(s-.25,.07),0.);`,
    tiles: `p*=1.6+r.x*1.4; vec2 g=fract(p)-.5,i=floor(p); float d=mix(abs(g.x)+abs(g.y),length(g),r.y),c=cos(d*(18.+r.z*14.)-T*.9+mod(i.x+i.y,2.)*PI); return vec4(d*.8,.5+.5*c,line(max(abs(g.x),abs(g.y))-.48,.03),h21(i)*.4);`,
    honeycomb: `p*=2.+r.x*2.; vec4 h=hexes(p); vec2 q=abs(h.xy); float d=max(dot(q,vec2(.5,.8660254)),q.x),k=h21(h.zw); return vec4(d+k*.2,.5+.5*cos(d*(20.+r.y*20.)-T*(.5+k)),line(d-.48,.035),k*.5);`,
    cells: `p*=2.+r.x*2.5; vec2 i=floor(p),f=fract(p); float a=8.,b=8.,k=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=h22(i+g); o=.5+.42*sin(T*.45+TAU*o); float d=length(g+o-f); if(d<a){b=a;a=d;k=h21(i+g);} else if(d<b) b=d; } return vec4(a*.6+k*.3,1.-smoothstep(0.,.9,a),line(b-a,.07),k);`,
    loops: `p*=2.+r.x*2.; vec2 i=floor(p),f=fract(p)-.5; if(h21(i+floor(r.y*50.))>.5) f.x=-f.x; float a=abs(length(f-.5)-.5),b=abs(length(f+.5)-.5),d=min(a,b); return vec4(d*1.6,.5+.5*cos(d*(24.+r.z*22.)-T*.8),line(d,.05),0.);`,
    maze: `p*=1.6+r.x; vec2 q=p; for(int i=1;i<5;i++){ float f=float(i); q+=vec2(sin(q.y*f*1.1+T*.22+f+r.y*6.),cos(q.x*f*1.2-T*.2+f*2.))*(.4/f); } float a=sin(q.x*7.+q.y*3.+T*.35),b=sin(q.y*8.-q.x*2.5-T*.3),m=max(a,b); return vec4(q.x*.14+a*.15,smoothstep(-.1,.6,m)*(.72+.28*sin(q.x*44.)*sin(q.y*44.)),max(line(m-.1,.12),line(m-.75,.05)),0.);`,
    scales: `p*=vec2(3.,3.6)*(.8+r.x*.8); p.y+=T*.12; float b=9.,k=0.; vec2 o=vec2(0.); for(int j=0;j<3;j++){ float y=floor(p.y)+float(j),s=mod(y,2.)*.5; vec2 c=vec2(floor(p.x-s)+.5+s,y); float d=length((p-c)*vec2(1.,.62)); if(d<.72){ b=d; k=h21(c); break; } } return vec4(b*.7+k*.12,.25+.75*smoothstep(.75,.1,b)*(.7+.3*cos(b*(26.+r.y*20.)-T)),line(b-.68,.05),k*.4);`,
    plumes: `p*=1.3+r.x; vec4 h=hexes(p); vec2 q=h.xy; float l=length(q*vec2(1.15,1.)),a=atan(q.x,q.y); float barbs=.5+.5*cos(a*(30.+floor(r.y*20.))+l*22.-T*.5); float ring=l*2.4; return vec4(ring*.7-T*.02,mix(barbs,1.,smoothstep(.3,.16,l))*smoothstep(.62,.3,l)+.12,line(l-.2,.02)+line(l-.12,.014),h21(h.zw)*.2);`,
    julia: `vec2 z=p*(.75+r.z*.4),c=vec2(-.4,.6)+vec2(-.38*step(.5,r.x),-.44*step(.5,r.x))+.035*vec2(cos(T*.14+r.y*6.),sin(T*.12)); float n=0.,m=9.; for(int i=0;i<56;i++){ z=cmul(z,z)+c; m=min(m,abs(z.x*z.y)); if(dot(z,z)>40.) break; n++; } float s=n<56.?n-log2(max(log2(dot(z,z)),1e-3)):0.; return vec4(s*.045+sqrt(m)*.5,n<56.?.35+.65*tri(s*.12):.25+1.6*sqrt(m),line(m,.012),0.);`,
    cathedral: `vec2 z=p*(.4+r.z*.25)+vec2(.2+.1*sin(T*.07),.6+.1*cos(T*.05)); vec2 c=vec2(.62+.22*r.x,.5+.2*r.y); float m=9.,s=0.,w=1.; for(int i=0;i<6;i++){ z=abs(z)/clamp(dot(z,z),.3,1.4)-c; w*=.72; m=min(m,abs(z.x+.1*sin(T*.1))/w); s+=w*exp(-2.*abs(length(z)-.5)); } return vec4(s*.5,smoothstep(.5,1.7,s),line(m,.05),0.);`,
    gasket: `p=p*(.7+r.x*.4)+.1*vec2(sin(T*.09),cos(T*.08)); float s=1.,k=1.05+.18*r.y+.06*sin(T*.11),m=9.; for(int i=0;i<8;i++){ p=-1.+2.*fract(.5*p+.5); float q=k/max(dot(p,p),.05); p*=q; s*=q; m=min(m,abs(length(p)-.6)); } float d=abs(p.y)/s; return vec4(log(s)*.11+m*.3,clamp(d*32.,0.,1.),line(d,.004),0.);`,
    lace: `vec2 z=p*(.6+r.z*.3); float s=1.,g=0.,m=9.; for(int i=0;i<6;i++){ float f=float(i); z=abs(z)-vec2(.42+.08*sin(T*.2+f),.2+.06*cos(T*.17+f*1.7)); z=rot(.4+r.x*.7+.15*sin(T*.1+f*.5))*z*1.36; s*=1.36; float d=abs(length(z)-.5)/s; m=min(m,d); g+=.006/(d+.006); } return vec4(g*.14+length(p)*.25,clamp(g*.4,0.,1.),line(m,.007),0.);`,
    marble: `vec2 q=vec2(fbm(p*1.4+T*.05),fbm(p*1.4+vec2(5.2,1.3)-T*.04)),k=vec2(fbm(p*1.4+3.*q+r.x*9.),fbm(p*1.4+3.*q+8.3)); float v=fbm(p*1.4+(2.5+r.y*2.)*k); return vec4(v*1.5+q.x*.4,smoothstep(.2,.75,v+k.x*.35-.1),line(tri(v*(6.+r.z*6.)),.14),0.);`,
    stars: `p*=1.3+r.x; float n=mix(4.,6.,step(.5,r.y)); vec2 q,i; if(n<5.){ i=floor(p); q=fract(p)-.5; } else { vec4 h=hexes(p); q=h.xy; i=h.zw; } float a=atan(q.y,q.x),s=TAU/(n*2.); float b=abs(mod(a,s*2.)-s); vec2 e=vec2(cos(b),sin(b))*length(q); float w=.62+.1*sin(T*.2); float d=abs(dot(e-vec2(.5,0.),vec2(cos(w),sin(w)))); float d2=abs(dot(e-vec2(.28,0.),vec2(cos(w*1.6),sin(w*1.6)))); float m=min(d,d2); return vec4(length(q)*.7+m*.9,.35+.65*smoothstep(0.,.12,m)*(.7+.3*cos(m*60.-T)),line(m,.022),h21(i)*.1);`,
    temple: `p*=.9+r.x*.7; vec2 i=vec2(0.); float s=1.,m=9.,k=0.; for(int j=0;j<4;j++){ vec2 g=floor(p),f=fract(p); k=h21(g+float(j)*7.+floor(r.y*90.)); vec2 e=min(f,1.-f); m=min(m,min(e.x,e.y)/s); if(k<.33) break; p=f*2.; s*=2.; } vec2 f=fract(p),e=min(f,1.-f); float d=min(e.x,e.y); return vec4(k*.8+d*.4+T*.02,.4+.6*step(.5,fract(d*(6.+floor(r.z*4.))-T*.12)),line(m,.012),k);`,
    weave: `p*=3.+r.x*3.; vec2 g=fract(p)-.5,i=floor(p); float o=mod(i.x+i.y,2.); vec2 q=o<.5?g:g.yx; float w=smoothstep(.42,.36,abs(q.x)); float h=w*(.55+.45*cos(q.y*PI))*(.7+.3*cos(q.x*(22.+r.y*16.))); return vec4((o<.5?i.x:i.y+.5)*.11+T*.03,h+.05,line(abs(q.x)-.4,.04),o*.35);`,
    roses: `float l=length(p),a=atan(p.y,p.x),n=3.+floor(r.x*6.),s=0.,e=0.; for(int i=0;i<6;i++){ float f=float(i); float R=(.2+.27*f)*(1.+.3*cos(a*n+T*.2*(mod(f,2.)*2.-1.)+f)); float d=l-R; s+=smoothstep(.12,-.12,d); e=max(e,line(d,.03)); } return vec4(s*.17-l*.1+T*.03,.35+.65*fract(s*.999),e,0.);`,
    triangles: `p*=.7+r.x*.5; p.y+=.2; float s=1.,m=9.; for(int i=0;i<7;i++){ p.x=abs(p.x); p-=vec2(.5,.29)*.9; vec2 n=normalize(vec2(-.5,.866)); p-=2.*max(0.,dot(p,n))*n; p=rot(.12*sin(T*.1+r.y*6.))*p; p=p*1.55+vec2(.1,.25); s*=1.55; m=min(m,abs(length(p)-.7)/s*3.); } float d=length(p)/s; return vec4(m*3.+d,.3+.7*smoothstep(0.,.1,m),line(m,.012),0.);`,
    moire: `vec2 c=.35*vec2(sin(T*.13+r.x*6.),cos(T*.11)); float f=22.+r.y*16.,a=sin(length(p-c)*f),b=sin(length(p+c)*f*(1.+.08*r.z)),v=a*b; return vec4(length(p)*.4+v*.18,.5+.5*v,line(v,.12)*.5,0.);`,
    veins: `float s=0.,a=.6; vec2 q=p*(1.3+r.x); for(int i=0;i<5;i++){ s+=a*(1.-abs(noise(q+T*.12*(float(i)*.4+.4))*2.-1.)); q=rot(.9)*q*1.95; a*=.5; } float v=pow(clamp(s*.9,0.,1.),4.); return vec4(s*2.4+q.x*.004,.2+v*1.2,smoothstep(.5,.85,v),0.);`,
    bubbles: `float h=0.,k=0.,e=0.; for(int j=0;j<3;j++){ float f=float(j); vec2 q=p*(1.4+f*1.1+r.x)+vec2(f*3.7,T*(.1+.06*f)),i=floor(q),c=fract(q)-.5; float z=h21(i+f*17.),R=.25+.22*z,d=length(c+.12*vec2(sin(T*.5+z*9.),0.)); if(d<R&&h<=0.){ h=sqrt(1.-d*d/(R*R)); k=z; e=line(d-R*.93,.03); } } return vec4(h*.55+k*.5,h>0.?.25+.7*pow(1.-h,1.5)+.6*smoothstep(.9,1.,h):.05,e,k);`,
    shards: `p*=1.4+r.x; float m=9.,k=0.,h=0.; for(int j=0;j<5;j++){ float f=float(j),a=h11(f+floor(r.y*40.))*TAU; float d=dot(p,vec2(cos(a),sin(a)))*(1.+h11(f+9.))+T*.06*(h11(f+5.)-.5)+h11(f+2.); k+=floor(d)*(f+1.)*.37; h+=fract(d)*.2; m=min(m,abs(fract(d+.5)-.5)); } k=fract(sin(k*12.9)*437.5); return vec4(h+k*.35,.3+.7*h+.25*k-.1,line(m,.018),k);`,
    glyphs: `p*=2.4+r.x*2.; p.y+=T*.1*(r.y>.5?1.:-1.); vec2 i=floor(p),f=(fract(p)-.5)*2.4; float d=9.; float z=h21(i+floor(r.z*60.)); f.x=z>.4?abs(f.x):f.x; for(float j=0.;j<4.;j++){ vec2 a=floor(h22(i+j*3.1)*3.)-1.,b=floor(h22(i+j*5.7+2.)*3.)-1.; a*=.65;b*=.65; vec2 q=f-a,w=b-a; float s=length(q-w*clamp(dot(q,w)/max(dot(w,w),.01),0.,1.)); if(h21(i+j)>.7) s=abs(length(f-a*.5)-.45); d=min(d,s); } float on=.5+.5*sin(T*.5+z*20.); return vec4(z*.6+d*.2,.08+.9*smoothstep(.2,.06,d)*(.35+.65*on),line(d,.09),z*.5);`,
    seeds: `float l=length(p)+.02,m=9.,k=0.; float n=l*l*(90.+r.x*80.); for(float j=-14.;j<=14.;j++){ float i=floor(n)+j; if(i<0.) continue; float R=sqrt(i/(90.+r.x*80.)),a=i*2.3999632+T*.05; float d=length(p-R*vec2(cos(a),sin(a))); if(d<m){m=d;k=i;} } float s=m*(9.+r.x*4.); return vec4(k*.0021*(1.+r.y*8.)+s*.2-T*.04,smoothstep(.62,.12,s),line(s-.5,.08),0.);`,
    gears: `p*=1.2+r.x*.7; vec2 i=floor(p),q=fract(p)-.5; float o=mod(i.x+i.y,2.)*2.-1.,l=length(q),a=atan(q.y,q.x)+T*.25*o+(o>0.?0.:PI/12.); float R=.44+.045*smoothstep(-.3,.3,cos(a*12.)); float s=.5+.5*cos(a*(4.+floor(r.y*4.))); float in_=smoothstep(R,R-.015,l); return vec4(l*1.3+s*.12,in_*(.45+.5*cos(l*(40.+r.z*20.)))*mix(1.,s,smoothstep(.12,.16,l)*smoothstep(.34,.3,l))+.06,line(l-R,.014)+line(l-.1,.012),h21(i)*.3);`,
    snow: `float a=atan(p.y,p.x),l=length(p); a=abs(mod(a+T*.03,PI/3.)-PI/6.); p=vec2(cos(a),sin(a))*l*(1.1+r.x*.5); float s=1.,m=9.; for(int i=0;i<5;i++){ p.x-=.62; p.y=abs(p.y); vec2 n=vec2(.5,.866); p-=2.*min(0.,dot(p,n))*n*step(.5,r.y); p=rot(-PI/6.+.1*sin(T*.13))*p; p*=1.7; s*=1.7; m=min(m,min(abs(p.y),abs(length(p)-.3))/s); } return vec4(m*5.+l*.3-T*.04,.18+.82*smoothstep(.045,0.,m),line(m,.008),0.);`,
    oil: `vec2 q=p*(1.+r.x); float v=0.; for(int i=0;i<5;i++){ float f=float(i); q+=.55*vec2(cos(q.y*1.9+T*.17+f*r.y*3.),sin(q.x*1.7-T*.15+f)); v+=sin(q.x+q.y)*.25; } return vec4(v+q.x*.12,.55+.4*sin(v*5.+q.y),line(tri(v*(1.5+r.z*2.)),.1),0.);`,
    blobs: `float s=0.,k=0.; for(int i=0;i<9;i++){ float f=float(i); vec2 c=vec2(sin(T*(.13+.02*f)+f*1.9+r.x*6.)*1.5,cos(T*(.11+.017*f)+f*2.7)*.9); float g=(.05+.04*h11(f+r.y*9.))/(dot(p-c,p-c)+.012); s+=g; k+=g*f; } k/=s; return vec4(log(s)*.35+k*.03,.5+.5*cos(log(s)*(7.+r.z*8.)-T*.5),line(s-1.,.12),0.);`,
    prisms: `p*=2.+r.x*1.5; vec4 h=hexes(p); float a=atan(h.y,h.x)+PI/6.,s=floor(mod(a/(TAU/3.)+3.,3.)); vec2 q=h.xy; float d=max(dot(abs(q),vec2(.5,.8660254)),abs(q.x)); float z=.5+.5*sin(T*.4+h21(h.zw)*TAU); return vec4(s*.12+z*.3+d*.3,(.28+.32*s)*(.8+.3*cos(d*(26.+r.y*16.))),max(line(d-.48,.03),line(fract(a/(TAU/3.)+.5)-.5,.02)*.6),z*.2);`,
    ferns: `p*=.8+r.x*.4; float a=atan(p.y,p.x),n=3.+floor(r.z*4.); a=abs(mod(a+T*.02,TAU/n)-PI/n); p=vec2(sin(a),cos(a))*length(p); float m=9.,s=1.,k=0.; for(int i=0;i<8;i++){ float d=length(vec2(p.x,p.y-clamp(p.y,0.,.5)))/s; if(d<m){m=d;k=float(i);} p.y-=.5; p.x=abs(p.x); p=rot(-(.45+r.y*.5+.09*sin(T*.4+float(i))))*p; p*=1.38; s*=1.38; } return vec4(k*.11+m*1.6-T*.03,.1+.9*smoothstep(.07,0.,m)+.12*cos(m*60.-T),line(m,.014),0.);`,
    static_: `p*=1.5+r.x; float v=0.; for(int i=0;i<3;i++){ float f=float(i); vec2 q=rot(f*1.05+r.y)*p; v+=abs(fract(q.x*(1.+f*.5)+.3*sin(q.y*2.+T*.2+f))-.5); } return vec4(v*.7,smoothstep(.3,1.1,v),line(v-.75,.05),0.);`,
    onion: `vec2 q=p; float v=0.; for(int i=0;i<4;i++){ q=abs(q)-.4-.1*sin(T*.12+float(i)+r.x*6.); q=rot(.785+.3*(r.y-.5))*q; v+=length(q)*.5; } return vec4(v*.8-T*.04,.5+.5*cos(v*(16.+r.z*16.)-T*.8),line(tri(v*2.),.08),0.);`
  },

  /* 3D. map() gives the distance to the nearest surface and sets glow for the colour. path() is the flight. */
  PLACES: {
    gyroid: ['float s=3.2+R0.x*2.; vec3 q=p*s; float g=dot(sin(q),cos(q.yzx)); glow=g+p.z*.1; return max((abs(g)-.12-.25*R0.y)/s*.55,.4-length(p.xy-path(p.z).xy));', 'vec3(sin(z*.23)*.9,cos(z*.19)*.8,z)'],
    bones: ['vec3 q=p*2.6; float g=cos(q.x)+cos(q.y)+cos(q.z); glow=g*.5+p.z*.1; return max((abs(g)-.2-.15*R0.x)/2.6*.55,.42-length(p.xy-path(p.z).xy));', 'vec3(sin(z*.2)*.9,cos(z*.17)*.8,z)'],
    halls: ['vec3 q=p; float d=length(p.xy-path(p.z).xy)*-1.+1.05; float s=1.; vec3 w=mod(p,2.)-1.; float b=-9.; for(int i=0;i<4;i++){ vec3 a=mod(p*s,2.)-1.; s*=3.; vec3 r=abs(1.-3.*abs(a)); float da=max(r.x,r.y),db=max(r.y,r.z),dc=max(r.z,r.x); float c=(min(da,min(db,dc))-1.)/s; if(c>b+1e-4){b=c;glow=float(i)*.25+.2*a.x;} } return max(b,.12-length(p.xy-path(p.z).xy));', 'vec3(1.+.12*sin(z*.4),1.+.12*cos(z*.33),z)'],
    palace: ['p.xy-=path(p.z).xy; float way=.42-length(p.xy); p.z=mod(p.z,3.)-1.5; float s=1.; glow=0.; for(int i=0;i<6;i++){ p=abs(p)-vec3(.62+.2*R0.x,.75,.5+.3*R0.y); p.xy*=rot(.35+R0.z*.5); p.xz*=rot(.25+.4*R0.w); p*=1.3; s*=1.3; glow+=exp(-3.*abs(p.x)); } vec3 q=abs(p)-vec3(.5,.9,.25); return max((length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.04)/s*.8,way);', 'vec3(sin(z*.15)*.3,cos(z*.13)*.3,z)'],
    bulb: ['vec3 z=p; float d=1.,r=0.; glow=9.; float P=5.+floor(R0.x*4.)+.4*sin(T*.1); for(int i=0;i<6;i++){ r=length(z); if(r>2.) break; float a=acos(clamp(z.z/r,-1.,1.))*P+T*.1,b=atan(z.y,z.x)*P; d=pow(r,P-1.)*P*d+1.; z=pow(r,P)*vec3(sin(a)*cos(b),sin(b)*sin(a),cos(a))+p; glow=min(glow,length(z)); } return .4*log(max(r,1e-3))*r/d;', 'ORBIT'],
    jewels: ['vec3 c=floor(p/2.2+.5); float k=h21(c.xy+c.z*7.3); p=mod(p+1.1,2.2)-1.1; p.xy*=rot(T*.3*(k-.5)+k*6.); p.yz*=rot(T*.25*(k-.3)+k*9.); p=abs(p); glow=k*3.+p.x; float o=(p.x+p.y+p.z-.62-.2*k)*.577; float e=max(max(p.x,p.y),p.z)-.42; return max(o,e)*.8;', 'vec3(1.1+.3*sin(z*.3),1.1+.3*cos(z*.27),z)'],
    ribbed: ['vec2 c=path(p.z).xy; vec2 q=p.xy-c; float a=atan(q.y,q.x),l=length(q); float n=4.+floor(R0.x*7.); float f=.18*sin(a*n+p.z*(1.+2.*R0.y))+.1*sin(p.z*(3.+3.*R0.z)+T*.3)+.03*sin(a*n*4.)*sin(p.z*14.); glow=f*5.+p.z*.12; return (1.35+f-l)*.55;', 'vec3(sin(z*.21)*1.1,cos(z*.16)*.9,z)'],
    pipes: ['vec3 q=p*.8; vec3 i=floor(q),f=fract(q)-.5; float d=min(length(f.xy),min(length(f.yz),length(f.xz)))-.13-.05*sin(p.z*2.+T*.5); float b=length(f)-.25; glow=h21(i.xy+i.z)*1.5+d; return max(smin(d,b,.12)*.75,.3-length(p.xy-path(p.z).xy));', 'vec3(1.+.25*sin(z*.3),1.+.25*cos(z*.23),z)'],
    tendrils: ['vec2 c=path(p.z).xy; p.xy-=c; float a=atan(p.y,p.x),l=length(p.xy),n=6.+floor(R0.x*6.); float k=floor(a/TAU*n+.5); a=(mod(a+PI/n,TAU/n)-PI/n); vec2 q=vec2(l-1.15-.3*sin(p.z*.9+T*.35+k*2.),a*l+.22*sin(p.z*1.4-T*.3+k)); float s=.17+.06*sin(p.z*9.-T*1.2); glow=k*.3+p.z*.15; float w=2.1-l+.12*sin(p.z*3.+k); return min(length(q)-s,w)*.55;', 'vec3(sin(z*.18)*.8,cos(z*.15)*.7,z)'],
    crystals: ['vec3 q=p; float m=9.; glow=0.; for(int i=0;i<5;i++){ q=abs(q)-vec3(.42,.36,.5)*(.8+.4*R0.x); q.xy*=rot(.6+R0.y); q.yz*=rot(.5+R0.z+.06*sin(T*.2)); float d=max(max(abs(q.x)*.9+abs(q.y)*.45,abs(q.y)),abs(q.z)*.32)-.13; if(d<m){m=d;glow=float(i)*.4+q.z*.2;} } return max(m*.6,length(p)-1.55);', 'ORBIT'],
    liquid: ['float m=9.; glow=0.; for(int i=0;i<7;i++){ float f=float(i); vec3 c=vec3(sin(T*(.2+f*.03)+f*2.1),cos(T*(.17+f*.02)+f*1.3),sin(T*(.15+f*.025)+f*3.7))*(.9+.3*R0.x); float d=length(p-c)-.35-.2*h11(f+R0.y*9.); m=smin(m,d,.55); glow+=exp(-3.*max(d,0.))*f*.3; } return (m+.02*sin(p.x*9.+T)*sin(p.y*9.)*sin(p.z*9.))*.7;', 'ORBIT'],
    towers: ['vec2 i=floor(p.xz),f=fract(p.xz)-.5; float k=h21(i+floor(R0.x*30.)); float y=abs(p.y)-2.1+1.1*k+.25*sin(T*.5+k*20.); vec2 q=abs(f)-.34+.08*step(.5,fract(p.y*3.)); float d=max(max(q.x,q.y),-y); glow=k*2.+floor(p.y*3.)*.12; return min(d*.6,2.3-abs(p.y))*.6;', 'vec3(0.,.15*sin(z*.3),z)'],
    rings: ['vec2 c=path(p.z).xy; p.xy-=c; float i=floor(p.z*1.4); float z=(fract(p.z*1.4)-.5)/1.4; p.xy*=rot(i*.35*R0.x+T*.2*(mod(i,2.)*2.-1.)); float a=atan(p.y,p.x),n=5.+floor(R0.y*8.),l=length(p.xy); vec2 q=vec2(l-1.2-.14*cos(a*n),z); float d=length(q)-.1; float b=mod(a+PI/n,TAU/n)-PI/n; float s=length(vec3(l-1.2,b*l,z))-.2; glow=i*.13+l*.2; return min(min(d,s),2.6-l)*.6;', 'vec3(sin(z*.17)*.9,cos(z*.14)*.8,z)'],
    caves: ['vec2 c=path(p.z).xy; float l=length(p.xy-c); float n=0.,a=.5; vec3 q=p*1.1; for(int i=0;i<4;i++){ n+=a*abs(dot(sin(q),cos(q.zxy))); q=q.yzx*1.9+1.7; q.xy*=rot(.5); a*=.5; } glow=n*1.6; return (1.5-l-n*(.8+.5*R0.x))*.5;', 'vec3(sin(z*.2)*1.,cos(z*.23)*.7,z)'],

    // 4D. These are real four-dimensional shapes. You see their shadow, or the slice that passes through our
    // space, while they turn in directions we don't have. That's why they seem to go inside out.
    tesseract: ['vec4 q=abs(turn4(lift(p*.95),T*.32+R0.x*6.,T*.17+R0.y*6.)); float m=9.; for(int i=0;i<4;i++){ float s=q.y+q.z+q.w; float t=clamp(3.*q.x/max(s,1e-3),0.,1.); float d=length(q-vec4(t,1.,1.,1.)/sqrt(3.+t*t)); if(d<m){m=d;glow=float(i)*.45+t*.35;} q=q.yzwx; } m=min(m-.055,length(q-.5)-.12); return max(m*(1.+.9*dot(p,p))*.5*.75,length(p)-2.1);', 'ORBIT'],
    twentyfour: ['vec4 q=abs(turn4(lift(p*.95),T*.27+R0.x*6.,T*.2+R0.y*6.)); if(q.x<q.y)q.xy=q.yx; if(q.z<q.w)q.zw=q.wz; if(q.x<q.z)q.xz=q.zx; if(q.y<q.w)q.yw=q.wy; if(q.y<q.z)q.yz=q.zy; vec4 v=vec4(1.,1.,0.,0.)*.70711; vec4 e=vec4(0.,-1.,1.,0.)*.70711; float t=clamp(dot(q-v,e),0.,.5); vec4 c=normalize(v+e*t); float d=min(length(q-c)-.04,length(q-v)-.095); glow=t*1.4+q.x*.8; return max(d*(1.+.9*dot(p,p))*.5*.75,length(p)-2.1);', 'ORBIT'],
    hopf: ['vec4 q=turn4(lift(p*.9),T*.21+R0.x*6.,T*.13+R0.y*6.); float r=length(q.xy),e=asin(clamp(r,0.,1.)),a=atan(q.y,q.x),b=atan(q.w,q.z),n=5.+floor(R0.z*7.); float m=9.; for(int i=0;i<3;i++){ float k=.42+.37*float(i); float u=(a-b)*n/TAU+T*.12*(mod(float(i),2.)*2.-1.); float w=(fract(u)-.5)*TAU/n*sin(k)*cos(k); float d=length(vec2(e-k,w))-.055; if(d<m){m=d;glow=float(i)*.3+floor(u)/n+.3*sin(a+b);} } return max(m*(1.+.81*dot(p,p))*.55*.6,length(p)-2.2);', 'ORBIT'],
    clifford: ['vec4 q=turn4(lift(p*.9),T*.3+R0.x*6.,T*.1+R0.y*6.); float e=asin(clamp(length(q.xy),0.,1.)),a=atan(q.y,q.x),b=atan(q.w,q.z); float n=3.+floor(R0.z*4.); float holes=.5+.5*cos(a*n*2.)*cos(b*n*2.); glow=.5*sin(a*n)+.5*cos(b*n)+holes*.4; float d=max(abs(e-.7854)-.035,(holes-.68)*.14); return max(d*(1.+.81*dot(p,p))*.55*.7,length(p)-2.2);', 'ORBIT'],
    hyperjulia: ['vec4 z=vec4(p*1.05,.35*sin(T*.21+R0.x*6.)),c=vec4(-.45+.25*sin(T*.11+R0.y*6.),.45*cos(T*.13),.4*sin(T*.09+R0.z*6.),.15); z.xw*=rot(T*.15); float dr=1.,r=dot(z,z); glow=9.; for(int i=0;i<9;i++){ dr*=2.*sqrt(r); z=vec4(z.x*z.x-dot(z.yzw,z.yzw),2.*z.x*z.yzw)+c; r=dot(z,z); glow=min(glow,abs(z.y)+.3*abs(z.w)); if(r>16.) break; } r=sqrt(r); return max(.42*r*log(max(r,1e-3))/max(dr,1e-3),length(p)-1.75);', 'ORBIT'],
    hypergrid: ['vec4 q=vec4(p,1.+.8*sin(T*.17)); q.xw*=rot(.35+.3*sin(T*.11+R0.x*6.)); q.yw*=rot(.5+T*.05); q.zw*=rot(.3+.3*R0.y); q=q*.95+vec4(0.,0.,0.,T*.25); vec4 e=1.-abs(mod(q,2.)-1.); float m=9.; m=min(length(e.xy),min(length(e.xz),length(e.xw))); m=min(m,min(length(e.yz),min(length(e.yw),length(e.zw)))); glow=dot(floor(q*.5),vec4(.21,.37,.13,.55))+e.x*.3; return max((m-.13-.04*R0.z)*.8,.4-length(p.xy-path(p.z).xy));', 'vec3(sin(z*.21)*.7,cos(z*.17)*.6,z)'],
    hyperfoam: ['vec4 q=vec4(p,T*.35); q.xw*=rot(.6+R0.x); q.yw*=rot(.5+.25*sin(T*.1)); q.zw*=rot(.4+R0.y); q*=2.7+R0.z; float g=dot(sin(q),cos(q.yzwx)); glow=g*.7+q.w*.09; return max((abs(g)-.32)/(2.7+R0.z)*.42,.42-length(p.xy-path(p.z).xy));', 'vec3(sin(z*.19)*.9,cos(z*.23)*.7,z)']
  },

  WHOLE: ['tesseract', 'twentyfour', 'hopf', 'clifford'],   // never cut into a kaleidoscope, so you can tell what they are

  /* a + b*cos(2pi(c*x+d)), one row per channel set. swing = how far round the wheel they may turn at random. */
  COLOURS: [
    ['rainbow', [.5, .5, .5], [.5, .5, .5], [1, 1, 1], [0, .33, .67], 1],
    ['acid', [.5, .55, .35], [.5, .45, .4], [1, 1, 2], [.1, .3, .6], 1],
    ['jewels', [.42, .3, .5], [.45, .35, .45], [1, 2, 1], [.85, .4, .55], .6],
    ['gold and turquoise', [.5, .5, .42], [.5, .3, .42], [1, 1, 1], [.02, .1, .52], .08],
    ['lava', [.62, .28, .16], [.45, .32, .2], [1, 1, 1], [.0, .08, .2], .08],
    ['ice', [.25, .48, .66], [.28, .4, .36], [1, 1, 1], [.55, .45, .35], .12],
    ['candy', [.68, .45, .62], [.34, .42, .36], [1, 1, 1], [.0, .45, .3], 1],
    ['blacklight', [.4, .22, .55], [.55, .5, .48], [1, 2, 1], [.9, .3, .65], .5],
    ['jungle', [.35, .5, .25], [.4, .42, .3], [1, 1, 2], [.25, .05, .4], .12],
    ['crimson', [.55, .1, .12], [.5, .16, .2], [1, 2, 1], [.0, .25, .1], .05],
    ['oil slick', [.45, .42, .5], [.42, .4, .42], [2, 1, 3], [.2, .5, .8], 1],
    ['sunset', [.6, .4, .45], [.42, .32, .4], [1, 1, .5], [.0, .15, .55], .15],
    ['deep sea', [.14, .38, .5], [.2, .42, .42], [1, 1, 2], [.6, .4, .3], .15],
    ['ultraviolet', [.4, .2, .62], [.4, .3, .38], [1, 1, 1], [.8, .55, .25], .15],
    ['cloth', [.58, .4, .28], [.4, .34, .3], [1, 1, 2], [.05, .12, .3], .06],
    ['neon', [.5, .5, .5], [.65, .65, .65], [1, 1, 1], [.3, .8, .55], 1],
    ['bone and ink', [.55, .5, .44], [.45, .43, .4], [1, 1, 1], [.0, .02, .05], .03],
    ['toxic', [.42, .55, .15], [.42, .45, .3], [2, 1, 1], [.1, .3, .75], .1]
  ],

  /* Bad trips. Same kind of parts, only ever mixed with each other. Every one is something people wrote down:
   *   cracks      the floor splitting open              erowid.org/exp/exp.php?ID=58707
   *   rot, meat   skin going black and rotting          erowid.org/experiences/exp.php?ID=109402
   *               flesh gone reptile                    boards.straightdope.com/t/what-is-a-bad-acid-trip/240590
   *   crawl       specks running at the edge of sight   same thread
   *   deadwood    trees turning to bones                same thread
   *   thorns, briar   sharp tendrils, swaying           erowid.org/experiences/exp.php?ID=115137
   *   dots        a white plane of black dots, closing in     erowid.org/experiences/exp.php?ID=108109
   *   mass, writhe, curtains   blinds curling round you, turning into a writhing mass of dark     erowid.org/experiences/exp.php?ID=111417
   *   redrings, watchers       red and black rings, people as misty shadows                       erowid.org/experiences/exp.php?ID=34086
   *   doorways    the same few seconds over and over    erowid.org/experiences/exp.php?ID=8828
   *   reach       grass like an ocean of arms           boards.straightdope.com/t/lsd-what-is-the-nature-of-a-bad-trip/705222
   * webs, shrink, throat, pit and ribs are my own, on the same dread: closed in, swallowed, falling, bones.
   * The watchers are blank on purpose. Still no faces. */
  BAD: {
    /* The look is from swag's reference: grey embossed skin full of holes, a black pit in rippling rings, black
     * spires, somebody small and alone in a hollow, and thin rainbow seams as nearly the only colour.
     * HIDE draws that whole scene. ETCH puts the same grain and seams on every other bad picture.
     * PIT, SPIRES, HOLLOW, PANEL (xy where, z size, w random) and SEED get filled in per picture. size 0 = not there. */
    ETCH: `
float grainy(){ return min(260.,res.y*.3); }                          // ripples never finer than the screen can show
float ripple(vec2 p,float phase,float s){ return sin(phase*grainy()+3.4*noise(p*12.+s)+3.4*noise(p*31.-s)+2.*noise(p*64.+s)); }
float speck(vec2 p){ return h21(floor(p*min(300.,res.y*.45))); }
vec3 seams(vec2 p){                                                    // where the picture comes apart and the colour leaks out
  vec3 c=vec3(0.); float sp=speck(p);
  for(int i=0;i<SEAMS;i++){ float f=float(i)+SEED.x*20.; vec2 q=rot(h11(f)*6.3)*(p-vec2(2.8,1.7)*vec2(h11(f+3.)-.5,h11(f+7.)-.5));
    float d=q.y-.13*sin(q.x*2.6+f+T*.07)-.05*sin(q.x*7.+f*2.)-.02*noise(vec2(q.x*16.,f)), len=smoothstep(.75,.35,abs(q.x));
    float a=smoothstep(.026,.004,abs(d))*step(.22,sp)+smoothstep(.12,.0,abs(d))*step(.9,sp)*.8;
    c+=mix(vec3(1.,.52,.16),.55+.5*cos(TAU*(q.x*1.7+d*7.+sp*.8+T*.03+vec3(0.,.33,.67))),.35+.6*smoothstep(.4,.9,noise(q*5.+f)))*a*len*1.15; }
  return c*(.75+.35*high); }
vec3 etch(vec3 c,vec2 p){
  float g=dot(c,vec3(.3,.6,.1)), w=fbm(p*1.7+SEED.y*9.+T*.015);
  float up=ripple(p,p.y+.45*w+g*.55,SEED.z*9.);
  float lit=pow(clamp(g*1.35,0.,1.),.85), k=lit*(.86+.24*up)+.16*lit*(speck(p)-.5);
  return mix(vec3(k)*TINT,c*(.95+.25*up),KEEP)+seams(p)*(.3+.7*smoothstep(0.,.25,lit)); }`,
    HIDE: `
vec2 pit(vec2 p){ vec2 q=(p-PIT.xy)*rot(PIT.w*6.); q.y*=1.2; return vec2(length(q)/max(PIT.z*(1.+.12*bass+.05*sin(T*.4)),1e-3),atan(q.y,q.x)); }
float height(vec2 p,out float hole,out float calm){
  vec2 b=vec2(fbm(p*1.1+SEED.xy*20.+T*.02),fbm(p*1.1+SEED.zw*20.-T*.017));
  vec2 P=PIT.z>0.?pit(p):vec2(9.,0.); float in_=smoothstep(2.7,1.5,P.x);
  float ph=p.y*.75+.8*b.x+.2*sin(p.x*1.3+b.y*4.), ph2=P.x*PIT.z*1.1+.03*sin(P.y*3.+P.x*5.)-T*.006;
  calm=smoothstep(.56,.68,noise(p*1.25+SEED.wx*30.+T*.02))*(1.-in_);                    // patches where it goes smooth and bruised
  vec2 q=rot(.5*(SEED.x-.5)+1.5*(b.x-.5))*(p+.3*b)*vec2(5.5,9.)*(.75+.7*SEED.y)*(1.+.5*sin(p.x*1.1+SEED.z*9.)*sin(p.y*1.4+SEED.w*9.)); q.y+=T*.02; vec2 i=floor(q),f=fract(q); float d=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=h22(i+g)*.7+.15; o+=.06*sin(T*.3+o.yx*40.); d=min(d,length(g+o-f)/(.45+.85*h21(i+g+9.))); }
  float open=smoothstep(.36,.62,noise(p*1.5+SEED.yz*30.-T*.03)+.12*calm)*(1.-smoothstep(1.9,1.3,P.x));                 // how far the holes have opened here
  float R=.52*open; hole=smoothstep(R,R-.13,d)*step(.02,open);
  float rim=exp(-pow((d-R-.09)*8.,2.))*open*(.6+.4*noise(p*20.));
  float r1=mix(in_<1.?ripple(p,ph,SEED.z*9.):0.,in_>0.?ripple(p,ph2,SEED.z*9.):0.,in_);
  return r1*.62/grainy()*(1.-.8*calm)*(1.-.4*hole)+rim*.011-hole*.012+.02*b.y; }
vec3 hide(vec2 p){
  p+=.05*vec2(sin(T*.06),cos(T*.05)); p*=1.-.03*sin(T*.08);
  vec2 p0=p; float frame=0.; bool boxed=false;
  if(PANEL.z>0.){ vec2 q=abs(p-PANEL.xy)-PANEL.z*vec2(1.,.42); float e=max(q.x,q.y); frame=line(e,.007); if(e<0.){ boxed=true; p=(p-PANEL.xy)*.62+PANEL.w*7.+vec2(0.,T*.01); } }
  float hole,calm,x0,x1; float k=1.6/max(res.y,120.); float h=height(p,hole,calm);
  vec2 g=vec2(height(p+vec2(k,0.),x0,x1)-h,height(p+vec2(0.,k),x0,x1)-h)/k;
  float em=dot(g,normalize(vec2(-.55,.83))), tone=.2+.24*fbm(p*2.+SEED.xw*9.);
  float v=tone+clamp(em*.62,-.36,.75); v*=1.-.86*hole; v+=.05*(speck(p)-.5);
  vec3 c=max(v,0.)*mix(TINT,TINT*vec3(.7,.78,1.35),calm*.85);
  if(boxed) c=vec3(dot(c,vec3(.34)))*vec3(1.05,1.,.86)*1.15; else {
    float sp=speck(p);
    if(PIT.z>0.){ vec2 P=pit(p); c*=smoothstep(.3,1.25,P.x+.25*(sp-.5)); }
    if(SPIRES.z>0.){ vec2 q=(p-SPIRES.xy)/SPIRES.z; if(SPIRES.w>.85) q.y=-q.y; float top=-9.;                         // the black thing on the horizon
      for(int i=0;i<7;i++){ float f=float(i),o=h11(f+SPIRES.w*50.),x=(f-3.)*.13+.06*(o-.5); float H=(1.-.23*abs(f-3.))*(.55+.6*o); float w=abs(q.x-x); top=max(top,min(1.35*H-w*(8.+5.*o),H*.85-max(0.,w-.07)*18.)); }
      top=max(top,.12-abs(q.x)*.3-max(0.,abs(q.x)-.45)*3.); top+=.05*noise(vec2(q.x*40.,3.)); float dst=max(q.y-top,-q.y-.3+.5*q.x*q.x); float near=length(q*vec2(1.1,1.)-vec2(0.,.15));
      c*=1.-smoothstep(.16,-.02,dst*.55+.3*(sp-.35)*smoothstep(-.02,.2,dst)); c*=1.-.6*smoothstep(1.1,.3,near)*step(sp,.7); }
    if(HOLLOW.z>0.){ vec2 q=(p-HOLLOW.xy)/HOLLOW.z; float l=length(q*vec2(.62,1.)); float in2=smoothstep(1.,.75,l);                // a hollow with arches, and somebody in it
      float x=q.x*(2.2+2.*HOLLOW.w)+.25*sin(q.x*3.+HOLLOW.w*9.),a=abs(fract(x)-.5),up=.72-1.1*a*a-.32*q.x*q.x-.12*h11(floor(x)); float arch=smoothstep(.0,.1,up-q.y)*smoothstep(-.18+.5*a,.05+.5*a,q.y)*smoothstep(.49,.38,a);
      float fl=smoothstep(.05,-.5,q.y); c=mix(c,c*(.55+.9*fl),in2); c*=1.-.93*arch*in2; c*=1.-.35*smoothstep(.12,.0,abs(l-.95));
      vec2 m=q-vec2(.42*sin(HOLLOW.w*40.),-.38); m.x+=.012*sin(T*.5); float who=min(length(vec2(m.x,m.y-clamp(m.y,-.12,.1)))-.062+.12*max(0.,m.y),length(m-vec2(0.,.155))-.042); c*=smoothstep(-.005,.025,who); }
    c+=seams(p0)*(.35+.65*smoothstep(.02,.2,v)); }
  c=mix(c,vec3(.62,.62,.58),frame*.8);
  return c*1.15; }`,
    // swag's other one: a wall of piled skulls, pure red on black, in fat pixels. Real ones, modelled bone by bone.
    // Drawn small on purpose, so the pixels are real too.
    SKULLS: `
float egg(vec3 p,vec3 r){ return (length(p/r)-1.)*min(r.x,min(r.y,r.z)); }
float carve(float a,float b,float k){ return -smin(-a,b,k); }
float skull(vec3 p,float k){                                           // looks along +z
  vec3 q=vec3(abs(p.x),p.yz);
  float d=egg(p-vec3(0.,.2,-.14),vec3(.47,.46,.6));                    // braincase
  d=smin(d,egg(q-vec3(.13,.12,.27),vec3(.24,.24,.22)),.12);            // forehead
  d=smin(d,egg(p-vec3(0.,-.2,.2),vec3(.29,.32,.27)),.14);              // face
  d=smin(d,egg(q-vec3(.17,.035,.42),vec3(.18,.05,.09)),.06);           // brow
  d=smin(d,egg(q-vec3(.32,-.18,.27),vec3(.1,.065,.17)),.07);           // cheekbone
  d=smin(d,egg(q-vec3(.41,-.16,.02),vec3(.04,.035,.24)),.04);          // the arch back to the ear
  d=smin(d,egg(p-vec3(0.,-.43,.3),vec3(.2,.13,.18)),.07);              // upper jaw
  d=carve(d,egg(q-vec3(.52,-.03,.16),vec3(.14,.2,.2)),.08);            // temple
  d=carve(d,egg(q-vec3(.31,-.42,.3),vec3(.11,.14,.2)),.06);            // under the cheek
  vec3 e=q-vec3(.175,-.09,.47); e.xy*=rot(-.22);
  d=carve(d,egg(e,vec3(.125,.108,.27)),.035);                          // socket
  vec3 n=p-vec3(0.,-.275,.5); n.x=abs(n.x);
  d=carve(d,max(max(n.x*.88+n.y*.42-.048,-n.y-.085),abs(n.z)-.2),.025);   // nose
  float bite=smoothstep(-.4,-.46,p.y)*smoothstep(.12,.25,p.z);
  d+=bite*.016*pow(abs(sin(p.x*38.)),6.);                        // teeth
  if(k>.45){ float o=.05+.16*k; vec3 j=p-vec3(0.,-.6-o*.35,.2); j.yz*=rot(o);                // some still have a jaw, hanging open
    float m=max(egg(j,vec3(.27,.13,.27)),-egg(j-vec3(0.,.06,-.1),vec3(.19,.2,.24))); m+=.014*pow(abs(sin(p.x*38.)),6.)*step(0.,j.y);
    d=min(d,min(m,egg(vec3(abs(j.x)-.27,j.y-.13,j.z+.13),vec3(.045,.2,.09)))); }
  return d; }
#define TILT .22
float pile(vec3 p){                                         // xy along the wall, z out of it
  float m=p.z+.75;
  for(int i=0;i<3;i++){ float f=float(i); vec2 u=p.xy/vec2(1.02,.92)+vec2(.5*f+.1,.37*f)+SEED.xy*20.; u.x+=.5*mod(floor(u.y),2.); vec2 c=floor(u),g=(fract(u)-.5)*vec2(1.02,.92);
    float k=h21(c+f*13.7),k2=h21(c.yx+f*7.1+3.); vec3 q=vec3(g-vec2(k-.5,k2-.5)*.16,p.z+.1+.27*f);
    float b=length(q)-.66; if(b>.14){ m=min(m,b); continue; }
    q.xy*=rot((k2-.5)*1.1); q.yz*=rot(TILT+(k-.5)*.8); q.xz*=rot((h11(k*77.)-.5)*2.3+.22*sin(T*.16+k*40.));   // they turn, slowly
    m=min(m,skull(q/.82,h11(k2*91.))*.82); }
  return m; }
float mapS(vec3 p){ return pile(vec3(p.xy,-p.z)); }
vec3 skulls(vec2 p){
  vec3 ro=vec3(T*.05*(SEED.z>.5?1.:-1.),T*.035,-2.7+.45*sin(T*.05)-.08*bass), rd=normalize(vec3(p.x*(.55+.35*SEED.w),p.y*(.55+.35*SEED.w),1.)); rd.xy*=rot(.15*sin(T*.04+SEED.x*6.)); rd.yz*=rot(.25*(SEED.y-.5));
  float d=0.; bool hit=false; int n=0; for(int i=0;i<70;i++){ n=i; float h=mapS(ro+rd*d); if(h<.004){ hit=true; break; } d+=h*.75; if(d>9.) break; }
  if(!hit) return vec3(0.);
  vec3 q=ro+rd*d; vec2 e=vec2(.008,0.); float h=mapS(q);
  vec3 N=normalize(vec3(mapS(q+e.xyy)-h,mapS(q+e.yxy)-h,mapS(q+e.yyx)-h)+1e-6);
  vec3 L=normalize(vec3(.5*(SEED.x-.5),.85,-.8));
  float ao=clamp(mapS(q+N*.12)/.12,0.,1.)*clamp(.25+mapS(q+N*.35)/.35,0.,1.), li=max(dot(N,L),0.), sh=1.;
  float t=.05; for(int i=0;i<14;i++){ float s=mapS(q+L*t); sh=min(sh,7.*s/t); t+=clamp(s,.03,.15); if(sh<.02||t>1.4) break; } sh=clamp(sh,0.,1.);
  float v=(li*(.15+.85*sh)*1.25+.1*max(-N.z,0.))*(.15+.85*ao); v*=1.+.12*bass;
  v+=(h21(gl_FragCoord.xy)-.5)*.07*smoothstep(0.,.2,v); v=clamp(floor(v*9.+.5)/9.,0.,1.);                       // a handful of shades, like an old game
  return v*INK*1.5; }`,
    INKS: [[1, .02, .015], [1, .02, .015], [1, .02, .015], [1, .02, .015], [.62, .66, .7]],
    TINTS: [[.93, .97, 1.12], [.93, .97, 1.12], [.96, .98, 1.06], [1, 1, 1], [1.08, 1, .9], [.92, 1.02, .96], [1.12, .92, .92]],
    WARPS: ['liquid', 'smoke', 'twist', 'bulges', 'cortex', 'tube', 'whirls', 'shear', 'ripple', 'spiral'],
    PLAIN: ['deadwood', 'webs', 'dots', 'crawl'],   // these have to stay straight or you can't tell what they are
    PATTERNS: {
      cracks: `p*=1.5+r.x; p+=.35*vec2(fbm(p*1.7+r.y*9.),fbm(p*1.7+4.)); vec2 i=floor(p),f=fract(p); float a=8.,b=8.,k=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=h22(i+g)*.8+.1; float d=length(g+o-f); if(d<a){b=a;a=d;k=h21(i+g);} else if(d<b) b=d; } float n=fbm(p*3.),w=.03+.16*smoothstep(.3,.8,noise(p*.6+T*.09)),e=b-a+(n-.5)*.09; return vec4(n*.5+k*.15,(.2+.8*n)*smoothstep(w*.4,w+.1,e),smoothstep(w,0.,e)*.35+line(e-w*1.3,.03)*.5,k*.15);`,
      rot: `p*=1.1+r.x; float n=fbm(p*1.6+r.y*9.),m=fbm(p*4.+n*3.),e=n+.35*m-.55-.12*sin(T*.13+r.z*6.); float spots=smoothstep(.32,.1,length(fract(p*3.+m)-.5)*(1.4-n)); float bad=smoothstep(-.05,.12,e); return vec4(n*.6+bad*.45+m*.2,mix(.35+.7*m,.08+.35*m*spots,bad),line(e,.035)*.7+line(e-.09,.02)*.4,0.);`,
      meat: `vec2 q=p*(1.+r.x*.7)+vec2(0.,T*.03); q+=.5*vec2(fbm(q*1.3+T*.05),fbm(q*1.3+5.-T*.04)); float a=1.-abs(noise(q*vec2(2.2,5.))*2.-1.),b=1.-abs(noise(q*vec2(4.,11.)+3.)*2.-1.),v=pow(1.-abs(fbm(q*1.6+r.y*9.)*2.2-1.),9.); float s=a*.6+b*.4,beat=.85+.15*sin(T*1.1+q.y*2.); return vec4(s*.35+fbm(q*3.)*.3,(.12+.95*s*s)*beat,v*.7,0.);`,
      crawl: `float s=fbm(p*2.+r.y*9.)*.95-.05,k=0.,e=0.; for(int j=0;j<3;j++){ float f=float(j); vec2 q=p*(1.6+f*.9+r.x*.9)+f*5.3; q.y+=T*(.12+.08*f)*(mod(f,2.)*2.-1.); vec2 i=floor(q),c=fract(q)-.5; float z=h21(i+f*31.); if(z<.35) continue; float w=T*(.5+z)+z*40.; c-=.2*vec2(sin(w),cos(w*.83)); c=rot(z*6.3+.8*sin(w*.7))*c; float body=min(length(c*vec2(1.9,1.))-.1,length((c-vec2(0.,.12))*vec2(1.3,1.))-.05); float x=abs(c.x),leg=abs(mod(c.y+.9*x+.02*sin(T*7.+z*30.+sign(c.x)*1.5),.075)-.0375)-.007; leg=max(leg,max(x-.2,abs(c.y)-.12)); float d=min(body,leg); s=mix(s,.015,smoothstep(.012,0.,d)); e=max(e,line(body-.012,.012)*.6); k+=z*.3*step(d,0.); } return vec4(s*.8+k,s*1.3,e,0.);`,
      thorns: `p*=1.1+r.x*.7; float m=9.,k=0.; for(int i=0;i<5;i++){ float f=float(i); vec2 q=rot(f*1.257+r.y*6.+.12*sin(T*.21+f))*p; q.y+=.35*sin(q.x*1.3+T*.17+f*2.)+.3*(h11(f+r.z*7.)-.5); float u=fract(q.x*2.6+f*.3)-.5,sgn=mod(floor(q.x*2.6+f*.3),2.)*2.-1.; float th=.2*max(0.,1.-abs(u+.25*q.y*sgn*4.)*7.)*step(0.,q.y*sgn); float d=abs(q.y)-.035-.02*sin(q.x*3.+f)-th; if(d<m){m=d;k=f;} } float n=fbm(p*2.+T*.03); return vec4(n*.5+k*.07,mix(.02,.18+.75*n,smoothstep(0.,.05,m))+.25*exp(-9.*max(m,0.)),line(m,.018),0.);`,
      deadwood: `p*=.75+r.x*.3; p.y+=.9; vec2 o=p; p.x+=.12*sin(p.y*2.+r.y*6.); float m=9.,s=1.; for(int i=0;i<9;i++){ float f=float(i); float d=(length(vec2(p.x,p.y-clamp(p.y,0.,.62)))-.045+.02*p.y)/s; m=min(m,d); p.y-=.58; float g=p.x>0.?1.:-1.; p.x=abs(p.x); p=rot(-(.38+.22*sin(f*2.3+r.z*9.)*g+.05*sin(T*.3+f)))*p; p*=1.3; s*=1.3; } float n=fbm(o*1.5+vec2(T*.05,0.)); return vec4(n*.6+o.y*.15,smoothstep(0.,.02,m)*(.12+.85*n*exp(-.5*dot(o-vec2(0.,.9),o-vec2(0.,.9)))),line(m,.01)*.5,0.);`,
      dots: `float z=1.+.35*sin(T*.11+r.x*6.); p*=(4.+r.y*4.)*z; p+=.25*vec2(noise(p*.3+T*.1),noise(p*.3+7.)); vec2 g=fract(p)-.5,i=floor(p); float R=.12+.33*smoothstep(.25,.8,noise(i*.21+T*.12+r.z*9.)),d=length(g)-R; return vec4(.1+.15*noise(p*.2),mix(.03,.62+.25*noise(p*.5),smoothstep(-.03,.03,d)),line(d-.05,.03)*.25,0.);`,
      mass: `vec2 q=p*(1.2+r.x*.6); float v=0.,h=0.; for(int i=0;i<5;i++){ float f=float(i); q+=.42*vec2(sin(q.y*2.1+T*.31+f*1.7+r.y*6.),cos(q.x*1.9-T*.27+f*2.3)); float w=abs(sin(q.x*3.+q.y*1.3+f)); h=max(h,pow(w,5.)*(1.-f*.13)); v+=w; } return vec4(v*.12+h*.2,.03+.8*h*h*(.7+.3*sin(q.y*30.)),pow(h,24.)*.5,0.);`,
      redrings: `p+=.16*vec2(noise(p*2.+T*.15),noise(p*2.-T*.13+9.))-.08; p.x*=1.+.2*sin(T*.13+r.x*6.); float l=length(p),a=atan(p.y,p.x); float w=l*(9.+r.y*7.)-T*.8+.5*sin(a*(2.+floor(r.z*4.))+T*.2); float s=smoothstep(-.35,.35,cos(w)); return vec4(.04*w+.15*s,(.03+.8*s)*smoothstep(.05,.5,l)*(.65+.35*fbm(p*6.)),line(cos(w),.12)*.35,0.);`,
      webs: `p=p*(.9+r.x*.4)+.2*vec2(sin(r.y*6.),cos(r.y*6.)); float l=length(p),a=atan(p.y,p.x)/TAU+.5,n=8.+floor(r.z*4.); float k=a*n+.12*sin(l*5.+T*.2),c=fract(k)-.5,b=floor(mod(k,n)); float sag=l*(1.+.22*(.25-c*c)*4.)+.05*h11(b+3.); float j=sag*4.5; float d=min((.5-abs(c))*l*TAU/n,(.5-abs(fract(j+h11(b)*.25)-.5))/4.5); float torn=smoothstep(.62,.5,noise(vec2(b*1.7,floor(j))+T*.03)); float w=line(d,.014+.012*l)*mix(.12,1.,torn); float g=fbm(p*1.7+T*.04); return vec4(g*.5,.05+.4*g*g+.5*w,w,0.);`
    },
    PLACES: {
      shrink: ['p.xy*=rot(.22*sin(p.z*.31+T*.09)); float w=.68+.26*sin(T*.21+p.z*.35+R0.x*6.),h=.9+.16*sin(T*.17+p.z*.5); vec2 q=abs(p.xy); float r=min(w-q.x,h-q.y); float f=abs(mod(p.z,1.6)-.8)-.07; float door=max(f,min(w-.13-q.x,h-.13-q.y)); glow=p.z*.06+(q.x>w-.02?.0:.3)+.2*noise(p.zy*3.); return min(r,door)*.55;', 'vec3(0.,0.,z)'],
      doorways: ['float i=floor(p.z/.95),z=mod(p.z,.95)-.475; p.xy*=rot(.09*sin(T*.13+i*.35)); vec2 q=abs(p.xy)-vec2(.5+.06*sin(T*.2+i),.95); float d=max(q.x,q.y); glow=i*.02+.2*noise(p.xy*4.+i); return min(max(abs(d)-.075,abs(z)-.06),2.2-length(p.xy))*.65;', 'vec3(0.,-.05+.03*sin(z*2.),z)'],
      throat: ['vec2 c=path(p.z).xy,q=p.xy-c; float a=atan(q.y,q.x),l=length(q); float f=.17*sin(p.z*4.6-T*.9+.6*sin(a*2.))+.09*sin(a*3.+p.z*1.3+R0.x*6.)+.03*sin(a*11.+p.z*3.)+.05*noise(vec2(a*3.,p.z*3.)); glow=f*1.6+.25*noise(p.xz*2.); return (.98+f-l)*.45;', 'vec3(sin(z*.27)*.8,cos(z*.21)*.6,z)'],
      reach: ['float y=1.15-abs(p.y); vec2 u=p.xz*1.7+R0.xy*9.; u.x+=.5*mod(floor(u.y),2.); vec2 i=floor(u),f=fract(u)-.5; float k=h21(i+(p.y>0.?40.:0.)),h=.5+.38*k; f-=vec2(sin(T*.45+k*20.+y*2.),cos(T*.38+k*30.+y*1.6))*.2*y; float hand=smoothstep(h*.7,h*.8,y); f.x=mix(f.x,abs(abs(f.x)-.075)-.035,hand); float d=(length(f)-mix(.1,.035,hand)+.02*sin(y*9.))/1.7; d=max(d,y-h); glow=k*.25+y*.2; return min(d*.55,y*.7);', 'vec3(sin(z*.2)*.5,0.,z)'],
      curtains: ['float m=mod(p.z+R0.x*4.,4.4)-2.2; float who=.34*exp(-m*m*5.-pow(p.y+.1,2.)*1.6)*(.5+.5*sin(T*.33+floor((p.z+R0.x*4.)/4.4)*2.4+(p.x>0.?2.:0.))); float w=.88+.09*sin(p.z*7.+.7*sin(p.y*1.7+T*.35))+.035*sin(p.z*19.+p.y); glow=.25*sin(p.z*3.5)+p.y*.12; return min(w-who-abs(p.x),1.35-abs(p.y))*.42;', 'vec3(.06*sin(z*.5),0.,z)'],
      pit: ['p.xy*=rot(p.z*.3+.4*sin(T*.07)); vec2 q=abs(p.xy); float d=max(q.x,q.y); float s=fract(p.z*1.1); float ledge=.3*smoothstep(.0,.12,s)*smoothstep(.62,.5,s); float win=.1*smoothstep(.1,.05,abs(min(q.x,q.y)-.35)); glow=floor(p.z*1.1)*.05+.2*noise(p.xy*5.); return (1.15-ledge+win-d)*.42;', 'vec3(.12*sin(z*.4),.12*cos(z*.33),z)'],
      ribs: ['p.xy-=path(p.z).xy; float a=atan(p.x,p.y),l=length(p.xy),z=mod(p.z+.22*abs(a),.62)-.31; float R=1.02+.12*cos(a)+.05*sin(T*.5); float rib=length(vec2(l-R,z))-.075+.03*abs(a)/PI; rib=max(rib,abs(a)-2.55); float sp=length(vec2(p.x,p.y-R-.06))-.13-.05*cos(p.z*TAU/.62); float wall=1.5-l+.08*sin(a*5.+p.z*2.)+.05*noise(vec2(a*4.,p.z*4.)); glow=wall<min(rib,sp)?.5+.2*noise(p.xz*3.):.05*sin(p.z*5.); return min(min(rib,sp)*.75,wall*.6);', 'vec3(sin(z*.2)*.6,cos(z*.17)*.4,z)'],
      writhe: ['float l=length(p); p.xy*=rot(1.6*sin(p.z*.9+T*.23)); p.yz*=rot(1.4*sin(p.x*1.1-T*.19)); float s=5.8+R0.x*2.4; vec3 q=p*s+vec3(0.,T*.3,0.); float g=dot(sin(q),cos(q.yzx)); glow=g*.15+l*.3; return max((abs(g)-.42)/s*.38,l-1.35-.12*sin(p.x*3.+T*.4));', 'ORBIT'],
      briar: ['vec2 c=path(p.z).xy; p.xy-=c; float l=length(p.xy),a=atan(p.y,p.x)+p.z*.25,n=5.+floor(R0.x*3.),k=floor(a/TAU*n+.5); a=mod(a+PI/n,TAU/n)-PI/n; vec2 q=vec2(l-1.05-.18*sin(p.z*1.1+T*.25+k*2.),a*l+.2*sin(p.z*1.7+k)); float b=atan(q.y,q.x),u=abs(fract(p.z*2.2+k*.4)-.5); float th=.34*pow(max(0.,1.-u*4.),2.)*pow(.5+.5*cos(b*2.+k),6.); glow=k*.06+th*1.5; return min((length(q)-.07-th)*.42,(2.1-l+.1*sin(p.z*2.))*.6);', 'vec3(sin(z*.19)*.7,cos(z*.16)*.6,z)'],
      watchers: ['vec2 u=p.xz/vec2(1.9,2.3); vec2 i=floor(u+.5); float k=h21(i+R0.x*30.); vec3 q=vec3(p.x-(i.x+.24*(k-.5))*1.9,p.y,p.z-(i.y+.24*(h11(k*90.)-.5))*2.3); q.x-=.05*sin(T*.25+k*20.)*(q.y+1.); float h=.35+.5*k; float t=clamp((q.y+1.2)/(h+1.2),0.,1.); float body=length(q.xz*vec2(1.,1.5))-mix(.16,.2,t)+.13*smoothstep(.86,1.,t); body=max(body,q.y-h); float head=length((q-vec3(0.,h+.15,0.))*vec3(1.,.72,1.))-.1; float arm=length(vec2(abs(q.x)-.24+.05*q.y,q.z))-.035; arm=max(arm,max(q.y-h+.04,-q.y-.75)); glow=.1*k+.1*q.y; float d=smin(smin(body,head,.08),arm,.06); return min(d*.55,p.y+1.2);', 'vec3(.95+.12*sin(z*.4),0.,z)']
    },
    COLOURS: [
      ['dried blood', [.3, .05, .04], [.3, .06, .05], [1, 1, 1], [.0, .05, .1], .02],
      ['bruise', [.21, .15, .25], [.16, .14, .18], [1, 1, 1], [.05, .45, .2], .05],
      ['mould', [.23, .27, .15], [.22, .23, .14], [1, 1, 1], [.05, .0, .2], .04],
      ['ash', [.34, .33, .31], [.33, .32, .3], [1, 1, 1], [.0, .01, .03], .02],
      ['bile', [.4, .36, .08], [.33, .28, .09], [1, 1, 1], [.0, .04, .3], .03],
      ['old meat', [.38, .19, .17], [.3, .2, .16], [1, 1, 1], [.0, .1, .08], .03],
      ['cellar', [.1, .17, .19], [.13, .18, .19], [1, 1, 1], [.5, .45, .42], .04],
      ['red room', [.42, .03, .03], [.42, .04, .05], [1, 1, 1], [.0, .02, .05], .01],
      ['jaundice', [.42, .33, .2], [.32, .27, .18], [1, 1, 1], [.0, .06, .1], .02]
    ]
  }
};
