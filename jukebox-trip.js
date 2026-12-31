/* The trip: in the player's little screen, or in its own window when you click it.
 *
 * Every picture is put together at random from the parts in jukebox-visuals.js, turned into a shader on the
 * spot, and melts into the next one. The parts used lately are remembered in this browser, so the next visit
 * gets different ones. It leans with the music: every picture picks for itself what the bass, the middle, the
 * treble and the beat push on. All of it is eased, so nothing flashes.
 *
 * Now and then it goes bad: a few dark pictures in a row (BAD in jukebox-visuals.js) that seep in slowly while
 * the edges close in. Nothing flashes there either. Asking for the next picture gets you out of it.
 *
 * To look at one picture: ?trip=1234 (any number) holds the one that number makes. ?trip=tesseract, or any
 * other place's name, holds a random one of those. ?trip=bad is one bad trip after another,
 * and ?trip=hide and ?trip=skulls are the ones after swag's own pictures. */
window.startTrip = function (canvas, calm) {
  const V = window.Visuals;
  const gl = V && canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const STAY = 20, MELT = 6;     // seconds a picture stays, and how long it melts into the next
  const PLACE_CHANCE = 0.38;     // how often it's a 3D or 4D place instead of a flat picture
  const BAD_CHANCE = 0.04, BAD_REST = 300, BAD_RUN = [2, 4];   // chance per picture, seconds between two bad trips, how many pictures one lasts
  const BAD_STAY = 22, BAD_MELT = 15;
  const REMEMBER = { badScenes: 1, badPatterns: 6, badPlaces: 6, badColours: 4, patterns: 16, places: 11, warps: 8, colours: 7 };   // parts sit out this many turns
  const DEEP = ['cortex', 'spiral', 'power', 'curved', 'room', 'floor_', 'inside', 'mobius', 'honey'];   // these run off to infinity: one per picture, or it turns to mush
  const asked = new URLSearchParams(location.search).get('trip'), allBad = asked === 'bad', hold = allBad ? null : asked;
  const PATTERNS = Object.assign({}, V.PATTERNS, V.BAD.PATTERNS), PLACES = Object.assign({}, V.PLACES, V.BAD.PLACES), COLOURS = V.COLOURS.concat(V.BAD.COLOURS);

  /* ---------- picking the parts ---------- */
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem('trip-seen')) || {}; } catch (e) { /* private window: no memory */ }
  function remember(kind, name) {
    seen[kind] = [name].concat((seen[kind] || []).filter(n => n !== name)).slice(0, REMEMBER[kind]);
  }
  function dice(seed) {   // the same number always gives the same picture
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function pick(seed, fresh, dark) {
    const R = dice(seed), one = a => a[Math.floor(R() * a.length)], chance = c => R() < c;
    const from = (kind, names) => {
      const old = fresh ? seen[kind] || [] : [], left = names.filter(n => !old.includes(n));
      return one(left.length ? left : names);
    };
    if (dark) {
      const P = Object.keys(V.BAD.PATTERNS), names = V.BAD.COLOURS.map(c => c[0]), four = () => [R(), R(), R(), R()];
      const look = { seed, bad: true, place: '' };
      const scene = ['hide', 'skulls'].includes(hold) ? hold : V.BAD.PLACES[hold] ? 'other' : from('badScenes', ['skulls', 'hide', 'other', 'another']);
      look.skulls = scene === 'skulls';
      look.hide = scene === 'hide';   // the whole scene from swag's picture, never laid out the same
      if (!look.hide && !look.skulls && chance(0.6)) look.place = from('badPlaces', Object.keys(V.BAD.PLACES));
      if (V.BAD.PLACES[hold]) look.place = hold;
      look.a = from('badPatterns', P);
      look.b = chance(0.4) ? from('badPatterns', P.filter(n => n !== look.a)) : '';
      look.warps = V.BAD.PLAIN.includes(look.a) ? [] : chance(0.75) ? [one(V.BAD.WARPS)] : [];
      look.share = chance(0.5);
      look.warpB = one(V.BAD.WARPS);
      look.mix = one(['paint', 'mask', 'bend', 'light']);
      look.finish = one(['flat', 'satin', 'satin', 'glass', 'glass', 'ink']);
      look.echo = one(['none', 'none', 'in', 'smear']);
      look.fold = 0;
      look.skin = chance(0.75);
      const c1 = from('badColours', names);
      look.colours = [c1, chance(0.6) ? c1 : one(names)];
      look.shift = [R() - 0.5, R() - 0.5];
      look.r = Array.from({ length: 7 }, four);
      look.size = 0.8 + R() * 0.5;
      look.speed = 0.55 + R() * 0.35;
      look.spin = (R() - 0.5) * 0.15;
      look.feel = [0.05 + R() * 0.08, R() * 0.06, 0.2 + R() * 0.4, 0.2 + R() * 0.5];
      look.tint = one(V.BAD.TINTS);
      look.keep = 0.1 + R() * 0.6;             // how much of its own colour survives
      look.seams = look.hide ? 2 + Math.floor(R() * 5) : chance(0.45) ? 1 + Math.floor(R() * 2) : 0;
      look.ink = one(V.BAD.INKS);
      look.pixels = look.skulls ? 84 + Math.floor(R() * 50) : 0;   // how many rows of fat pixels
      if (look.hide || look.skulls) look.echo = 'none';
      // deal the things in the scene out to different corners
      const spots = [[-1.05, 0.5], [0, 0.45], [1.05, 0.5], [-1.05, -0.5], [0, -0.45], [1.05, -0.5]].sort(() => R() - 0.5);
      const put = (odds, small, large) => { const [x, y] = spots.pop(), on = chance(odds); return [x + (R() - 0.5) * 0.4, y + (R() - 0.5) * 0.25, on ? small + R() * (large - small) : 0, R()]; };
      look.things = { PIT: put(0.8, 0.16, 0.34), SPIRES: put(0.6, 0.4, 0.75), HOLLOW: put(0.5, 0.35, 0.55), PANEL: put(0.3, 0.28, 0.45), SEED: four() };
      look.things.SPIRES[1] = -Math.abs(look.things.SPIRES[1]) * 0.7;
      return look;
    }
    const W = Object.keys(V.WARPS), P = Object.keys(V.PATTERNS), four = () => [R(), R(), R(), R()];
    const look = { seed, place: chance(PLACE_CHANCE) ? from('places', Object.keys(V.PLACES)) : '' };
    if (V.PLACES[hold]) look.place = hold;
    look.a = from('patterns', P);
    look.b = chance(0.62) ? from('patterns', P.filter(n => n !== look.a)) : '';
    const w = [];
    for (let i = 0, n = 1 + Math.floor(R() * 2.6); i < n; i++) w.push(from('warps', W.filter(x => !w.includes(x) && !(DEEP.includes(x) && w.some(y => DEEP.includes(y))))));
    look.warps = w;
    look.share = chance(0.5);                       // do both patterns bend together?
    look.warpB = from('warps', W);
    look.mix = one(['paint', 'mask', 'bend', 'lines', 'light']);
    look.finish = one(['flat', 'glass', 'glass', 'neon', 'ink', 'satin']);
    look.echo = one(['none', 'none', 'in', 'out', 'spin', 'smear']);
    look.fold = chance(0.35) && look.place && !V.WHOLE.includes(look.place) ? 3 + Math.floor(R() * 6) : 0;
    look.skin = chance(0.65);                       // does the pattern cover the walls of the place?
    const names = V.COLOURS.map(c => c[0]), c1 = from('colours', names), c2 = chance(0.55) ? c1 : one(names);
    look.colours = [c1, c2];
    look.shift = [R() - 0.5, R() - 0.5];
    look.r = Array.from({ length: 7 }, four);       // each part's own numbers
    look.size = 0.75 + R() * 0.7;
    look.speed = 0.7 + R() * 0.6;
    look.spin = (R() - 0.5) * 0.5;
    look.feel = [0.03 + R() * 0.09, R() * 0.2, 0.3 + R() * 0.9, 0.1 + R() * 0.5];   // zoom, colour, lines, bend
    return look;
  }

  /* ---------- turning the parts into a shader ---------- */
  const f = x => { const s = String(+x.toFixed(4)); return /[.e]/.test(s) ? s : s + '.'; };
  const v3 = a => 'vec3(' + a.map(f).join(',') + ')', v4 = a => 'vec4(' + a.map(f).join(',') + ')';
  function shader(look) {
    const used = {}, code = [];
    const warp = n => { if (!used['w' + n]) { used['w' + n] = 1; code.push('vec2 w_' + n + '(vec2 p,vec4 r){ ' + V.WARPS[n] + ' }'); } return 'w_' + n; };
    const pattern = n => { if (!used['p' + n]) { used['p' + n] = 1; code.push('vec4 p_' + n + '(vec2 p,vec4 r){ ' + PATTERNS[n] + ' }'); } return 'p_' + n; };
    const bend = look.warps.map((n, i) => 'p=' + warp(n) + '(p,' + v4(look.r[i]) + ');').join(' ');
    const A = q => pattern(look.a) + '(' + q + ',' + v4(look.r[3]) + ')';
    const B = q => pattern(look.b) + '(' + q + ',' + v4(look.r[4]) + ')';
    const pal = (name, i) => {
      const c = COLOURS.find(x => x[0] === names(look)[i]), turn = look.shift[i] * c[5];
      return 'vec3 ' + name + '(float x){ return ' + v3(c[1]) + '+' + v3(c[2]) + '*cos(TAU*(' + v3(c[3]) + '*x+' + v3(c[4].map(d => d + turn)) + ')); }';
    };
    // look.a in the bent space, with look.b on top: colour position, light, lines, tile number, and b's lines
    const field = ['float two; vec4 field(vec2 p){ vec2 o=p; ' + bend + ' two=0.; vec4 a;'];
    if (look.b) {
      const q = look.share ? 'p' : warp(look.warpB) + '(o*' + f(look.size) + ',' + v4(look.r[5]) + ')';
      field.push('vec4 b=' + B(q) + ';', {
        paint: 'a=' + A('p') + '; a.x+=b.x*.7; a.y*=.55+.55*b.y;',
        mask: 'a=' + A('p') + '; float m=smoothstep(.35,.65,b.y); a=mix(a,vec4(b.x+.5,b.y*.55+.1,b.z,b.w),m); two=line(b.y-.5,.06);',
        bend: 'a=' + A('p+(b.y-.5)*(.25+.35*M.w*bass)*vec2(cos(b.x*6.),sin(b.x*6.))') + ';',
        lines: 'a=' + A('p') + '; two=b.z; a.y*=1.-.4*b.z;',
        light: 'a=' + A('p') + '; a.y=mix(a.y,a.y*b.y*1.7,.8); a.w+=b.w*.5;'
      }[look.mix]);
    } else field.push('a=' + A('p') + ';');
    code.push(field.join(' ') + ' return a; }');
    const paint = {
      flat: 'c=palA(x)*(.16+.95*s)+palB(x+.45)*e*.55*L;',
      satin: 'c=mix(palB(x+.3)*.35,palA(x),smoothstep(.05,.95,s)); c+=palA(x+.12)*pow(s,4.)*.35+palB(x+.5)*e*.4*L;',
      neon: 'c=palA(x)*s*s*.42; c+=palB(x+.3)*e*1.25*L;',
      ink: 'c=palA(x)*(.3+.8*s); c*=1.-.92*smoothstep(.1,.8,e); c+=palB(x+.5)*.12*L*s;',
      glass: 'c=palA(x)*(.2+.8*s);'
    };
    const flat = `
vec3 flat_(vec2 p){
  vec4 a=field(p); float x=a.x+a.w+mid*M.y+T*.025, s=clamp(a.y,0.,1.2), e=clamp(a.z,0.,1.), tt=two, L=.75+high*M.z; vec3 c;
  // where it gets finer than the screen can show, settle down instead of sparkling
  float busy=smoothstep(.35,1.3,fwidth(a.x)*1.4+fwidth(a.y)); s=mix(s,.45,busy); e*=1.-busy;
  ${paint[look.finish]}
  c+=palB(x+.2)*tt*.6*L;
  ${look.finish === 'glass' ? `
  float h=a.y+a.z*.35; vec2 k=vec2(.006,0.);
  vec4 ax=field(p+k.xy), ay=field(p+k.yx);
  vec3 n=normalize(vec3(-(ax.y+ax.z*.35-h),-(ay.y+ay.z*.35-h),.055)); n=mix(n,vec3(0.,0.,1.),busy*.8);
  vec3 l=normalize(vec3(sin(T*.23)*.7,.6,.75)); float d=max(dot(n,l),0.), sp=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),26.);
  c=c*(.35+.85*d)+palB(x+n.x*.3+.5)*sp*.75*L+palA(x+n.y*.5)*pow(1.-n.z,2.)*.4;` : ''}
  return c; }`;
    let body = '';
    if (look.place) {
      const [map, path] = PLACES[look.place], orbit = path === 'ORBIT';
      code.push('vec3 path(float z){ return ' + (orbit ? 'vec3(0.,0.,z)' : path) + '; }');
      code.push('float glow; float map(vec3 p){ ' + map + ' }');
      body = `
vec3 place(vec2 p){
  ${look.fold ? 'float fa=atan(p.y,p.x)+T*.03, fs=TAU/' + f(look.fold) + '; fa=abs(mod(fa,fs)-fs*.5); p=vec2(cos(fa),sin(fa))*length(p);' : ''}
  float go=T*.55; vec3 ro,f;
  ${orbit ? 'float an=T*.13; ro=normalize(vec3(sin(an),sin(T*.09)*.6,cos(an)))*(2.85-.25*bass); f=normalize(-ro);'
      : 'ro=path(go); f=normalize(path(go+.7)-ro);'}
  vec3 r=normalize(cross(vec3(sin(T*.05)*.5,1.,0.),f)), u=cross(f,r);
  vec3 rd=normalize(f*(1.25-.3*M.w*bass*.5)+p.x*r+p.y*u);
  float d=0.,h=0.; int n=0; bool hit=false; vec3 halo=vec3(0.);
  for(int i=0;i<76;i++){ n=i; vec3 q=ro+rd*d; h=map(q); if(h<.0012+.0012*d){ hit=true; break; } halo+=palB(glow*.3+T*.03)*.0045/(.03+abs(h)); d+=h; if(d>15.) break; }
  vec3 back=${orbit ? 'flat_(p*1.1)*.38' : look.bad ? 'palA(T*.02)*.03' : 'palA(T*.03+length(p)*.25)*.3'}, c=back;
  if(hit){
    vec3 q=ro+rd*d; vec2 e=vec2(.0015+.0008*d,0.);
    map(q); float g=glow;
    vec3 nn=normalize(vec3(map(q+e.xyy)-map(q-e.xyy),map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx))+1e-6);
    vec3 l=normalize(vec3(sin(T*.2),.8,-.4)-rd*.7);
    float di=.5+.5*dot(nn,l), sp=pow(max(dot(reflect(rd,nn),l),0.),22.), fr=pow(1.-max(dot(-rd,nn),0.),3.), ao=1.-float(n)/76.;
    float x=g*.32+d*.05+T*.03+mid*M.y; float s=1.,ed=0.;
    ${look.skin ? `vec3 an3=abs(nn); vec2 uv=an3.x>an3.y&&an3.x>an3.z?q.yz:an3.y>an3.z?q.xz:q.xy;
    vec4 t4=${A('uv*' + f(orbit ? 2.2 : 1.1))}; float far=smoothstep(9.,2.,d); s=mix(.7,.35+.8*clamp(t4.y,0.,1.),far); ed=t4.z*far; x+=t4.x*.35+t4.w*.4;` : ''}
    c=palA(x)*(.12+.95*di*di)*s*(.35+.65*ao)+palB(x+.4)*(sp*.7+ed*.5)*(.8+high*M.z*.6)+palB(x+.15)*fr*.55;
    ${look.bad && !orbit ? 'c*=1.25*exp(-d*d*.045);   // one weak light, and it\'s with you' : ''}
    c=mix(c,back,smoothstep(3.,15.,d));
  }
  return c+halo*(.22+.3*high*M.z)*${look.bad ? '.25' : '1.'}; }`;
    }
    return `#version 300 es
precision highp float; precision highp int;
uniform vec2 res; uniform float T, bass, mid, high, turn; uniform vec4 M; out vec4 o;
#define R0 ${v4(look.r[6])}
${V.HELP}
${look.bad ? Object.keys(look.things).map(k => `#define ${k} ${v4(look.things[k])}`).join('\n') + `
#define SEAMS ${look.seams}
#define KEEP ${f(look.keep)}
#define TINT ${v3(look.tint)}` + V.BAD.ETCH + (look.hide ? V.BAD.HIDE : '') + (look.skulls ? '\n#define INK ' + v3(look.ink) + V.BAD.SKULLS : '') : ''}
${pal('palA', 0)}
${pal('palB', 1)}
${code.join('\n')}
${flat}
${body}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*res)/res.y*2.;
  p*=(1.+.015*sin(T*.7+length(p)*3.))*(1.-M.x*bass);          // everything breathes
  p=rot(turn*${f(look.spin)})*p;
  vec3 c=${look.skulls ? 'skulls(p)' : look.hide ? 'hide(p)' : look.place ? 'place(p)' : 'flat_(p*' + f(look.size) + ')'};
  if(any(isnan(c))||any(isinf(c))) c=vec3(0.);
  ${look.bad && !look.hide && !look.skulls ? 'c=etch(c*1.35,p);' : ''}
  o=vec4(clamp(c,0.,1.6)/1.6,1.);
}`;
  }
  const names = look => look.colours;

  /* ---------- WebGL chores ---------- */
  const later = gl.getExtension('KHR_parallel_shader_compile');   // lets the browser build the next one without a hitch
  const VERT = '#version 300 es\nin vec2 v; void main(){ gl_Position=vec4(v,0.,1.); }';
  function build(frag) {
    const prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].forEach(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); gl.deleteShader(s);
      if (type === gl.FRAGMENT_SHADER) prog.frag = s;
    });
    gl.bindAttribLocation(prog, 0, 'v');
    gl.linkProgram(prog);
    return prog;
  }
  function finish(prog) {
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { prog.why = gl.getProgramInfoLog(prog); return false; }
    prog.u = {};
    for (let i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(prog, i).name; prog.u[a] = gl.getUniformLocation(prog, a); }
    return true;
  }
  // the melt, the echo and the last touch-up
  const MIX = build(`#version 300 es
precision highp float; uniform sampler2D A,B,old; uniform vec2 res; uniform float blend,T,dt,bass; uniform vec4 E; out vec4 o;
void main(){
  vec2 uv=gl_FragCoord.xy/res; vec3 c=texture(A,uv).rgb;
  if(blend>.001){                                              // the new one pushes through in patches
    vec2 p=(uv-.5)*vec2(res.x/res.y,1.)*2.; float n=.5+.25*sin(p.x*3.1+T*.6+sin(p.y*4.))+.25*sin(p.y*3.7-T*.5+sin(p.x*3.));
    float k=smoothstep(n*.7,n*.7+.3,blend); vec2 push=vec2(cos(n*9.),sin(n*9.))*.05*k*(1.-k);
    c=mix(texture(A,uv+push).rgb,texture(B,uv-push).rgb,k);
  }
  if(E.x>0.){                                                  // what was there a moment ago, drifting off
    vec2 q=(uv-.5)*vec2(res.x/res.y,1.); float a=E.z*dt, z=1.+E.y*dt*(1.+bass); q=mat2(cos(a),-sin(a),sin(a),cos(a))*q*z;
    q+=E.w*dt*vec2(sin(q.y*9.+T),cos(q.x*9.-T)); vec3 was=texture(old,q/vec2(res.x/res.y,1.)+.5).rgb;
    float a2=.8*dt; was=mix(was,was.gbr,min(a2,.2));
    c=max(c,mix(c,was,E.x)*exp(-dt*1.6)-.004);
  }
  o=vec4(c,1.);
}`);
  // how bright the whole picture is (a), and how bright it's been lately (b). SHOW evens out any jump between the two.
  const METER = build(`#version 300 es
precision highp float; uniform sampler2D A,old; uniform float dt; out vec4 o;
void main(){ float m=0.; for(int y=0;y<12;y++)for(int x=0;x<16;x++) m+=dot(texture(A,(vec2(x,y)+.5)/vec2(16.,12.)).rgb,vec3(.3,.6,.1)); m/=192.;
  vec4 q=texture(old,vec2(.5)); float was=q.b+q.a/255.; was=was<=0.?m:mix(was,m,min(1.,dt*.7));
  float k=floor(was*255.)/255.; float j=floor(m*255.)/255.; o=vec4(j,(m-j)*255.,k,(was-k)*255.); }`);
  const SHOW = build(`#version 300 es
precision highp float; uniform sampler2D A,lit; uniform vec2 res; uniform float bass,dread,T; out vec4 o;
void main(){ vec2 uv=gl_FragCoord.xy/res; vec4 L=texture(lit,vec2(.5)); float even=clamp((L.b+L.a/255.+.02)/(L.r+L.g/255.+.02),.35,1.8);
  vec3 c=texture(A,uv).rgb*1.6*even; vec2 q=uv-.5;
  c=c*(1.-dot(q,q)*.45)*(.95+.1*bass); c=c/(1.+max(c-.75,0.)*.8); float g=dot(c,vec3(.3,.6,.1)); 
  c=mix(vec3(g),c,1.18-.3*dread);                              // a bad one drains the colour and closes in from the edges
  float edge=length(q*vec2(1.05,1.15))+.035*sin(atan(q.y,q.x)*3.+T*.23)+.02*sin(atan(q.y,q.x)*7.-T*.31);
  c*=1.-dread*smoothstep(.32-.03*sin(T*.35),.85,edge)*.85; o=vec4(c,1.); }`);
  if (!finish(MIX) || !finish(SHOW) || !finish(METER)) { console.warn('the trip needs WebGL 2:', MIX.why || SHOW.why || METER.why); return null; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  function target() {
    const t = { tex: gl.createTexture(), fbo: gl.createFramebuffer(), w: 0, h: 0 };
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    return t;
  }
  function size(t, w, h) {
    if (t.w === w && t.h === h) return;
    t.w = w; t.h = h;
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  }
  const sceneA = target(), sceneB = target(), tiny = target();
  let now = target(), old = target(), lit = target(), wasLit = target();
  size(lit, 1, 1); size(wasLit, 1, 1);
  const set = (prog, vals) => { for (const k in vals) { const at = prog.u[k], v = vals[k]; if (at) v.length ? gl['uniform' + v.length + 'fv'](at, v) : gl.uniform1f(at, v); } };
  function draw(prog, to, w, h, vals, textures) {
    gl.useProgram(prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fbo : null);
    gl.viewport(0, 0, w, h);
    set(prog, Object.assign({ res: [w, h] }, vals));
    (textures || []).forEach(([name, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(prog.u[name], i); });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- the next picture gets built while this one plays ---------- */
  const random = () => crypto.getRandomValues(new Uint32Array(1))[0];
  let cur = null, next = null, tries = 0;
  let badLeft = 0, rested = BAD_REST - 90, leaving = false;   // never in the first minute and a half
  function begin() {
    if (hold === null && !badLeft && !leaving && !next && (allBad || (cur && !cur.look.bad && !calm && rested > BAD_REST && Math.random() < BAD_CHANCE && !tries)))
      badLeft = BAD_RUN[0] + Math.floor(Math.random() * (BAD_RUN[1] - BAD_RUN[0] + 1));
    const seed = hold !== null && !PLACES[hold] && !['hide', 'skulls'].includes(hold) ? parseInt(hold, 10) || 0 : random(), look = pick(seed, hold === null, hold === null ? badLeft > 0 : ['hide', 'skulls'].includes(hold) || !!V.BAD.PLACES[hold]);
    next = { look, prog: build(shader(look)), born: performance.now(), ready: false, time: 20 + dice(seed + 1)() * 300, turn: 0 };
  }
  const feed = (s, extra) => Object.assign({ T: s.time, turn: s.turn, M: s.look.feel, bass: 0.3, mid: 0.3, high: 0.3 }, extra);
  function good(s) {   // a tiny copy first: too dark, too bright or nothing going on means try another
    size(tiny, 64, 36);
    const px = new Uint8Array(64 * 36 * 4);
    for (const at of [0, 9]) {
      draw(s.prog, tiny, 64, 36, feed(Object.assign({}, s, { time: s.time + at })));
      gl.readPixels(0, 0, 64, 36, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let sum = 0, sq = 0, rough = 0;
      const n = 64 * 36, lum = i => (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.6 + px[i * 4 + 2] * 0.1) / 160;
      for (let i = 0; i < n; i++) { const l = lum(i); sum += l; sq += l * l; if (i % 64) rough += Math.abs(l - lum(i - 1)); }
      const mean = sum / n, dev = Math.sqrt(Math.max(0, sq / n - mean * mean));
      s.look.stats = [mean, dev, rough / n].map(v => +v.toFixed(3));
      if (s.look.bad) { if (mean < 0.035 || mean > 0.7 || dev < 0.035 || rough / n < 0.006 || rough / n > dev) return false; continue; }
      if (mean < 0.1 || mean > 0.86 || dev < 0.062 || rough / n < (s.look.place ? 0.009 : 0.014) || rough / n > dev) return false;   // the last one is TV snow
    }
    return true;
  }
  function check() {
    if (!next) { begin(); return; }
    if (next.ready || next.born === Infinity) return;
    if (later ? !gl.getProgramParameter(next.prog, later.COMPLETION_STATUS_KHR) : cur && performance.now() - next.born < 1500) return;
    const ok = finish(next.prog);
    if (!ok) console.warn('a visual didn\'t build:', gl.getShaderInfoLog(next.prog.frag) || next.prog.why, JSON.stringify(next.look));
    if (ok && ((next.look.fine = good(next)) || hold !== null || ++tries > 8)) { next.ready = true; tries = 0; return; }
    gl.deleteProgram(next.prog);
    next = null;
    if (!ok && hold !== null) next = { ready: false, born: Infinity, prog: MIX, look: {} };
  }
  function arrive() {   // the next one is all the way in
    if (cur) gl.deleteProgram(cur.prog);
    cur = next; next = null; age = 0; melt = 0;
    const l = cur.look;
    if (l.bad) { badLeft = Math.max(0, badLeft - 1); rested = 0; } else leaving = false;
    rush = leaving;
    if (hold === null && l.bad) {
      if (l.place) remember('badPlaces', l.place);
      remember('badScenes', l.skulls ? 'skulls' : l.hide ? 'hide' : 'other');
      if (!l.hide && !l.skulls && (!l.place || l.skin)) remember('badPatterns', l.a);
      if (!l.hide && !l.skulls && !l.place && l.b) remember('badPatterns', l.b);
      remember('badColours', l.colours[0]);
    } else if (hold === null) {
      if (l.place) remember('places', l.place);
      if (!l.place || l.skin) remember('patterns', l.a);
      if (!l.place && l.b) remember('patterns', l.b);
      if (!l.place) l.warps.forEach(w => remember('warps', w));
      remember('colours', l.colours[0]);
    }
    if (hold === null) {
      try { localStorage.setItem('trip-seen', JSON.stringify(seen)); } catch (e) { /* fine */ }
    }
    canvas.dataset.now = JSON.stringify(l);   // what you're looking at, for the curious
  }

  const ECHO = { none: [0, 0, 0, 0], in: [0.82, -0.45, 0, 0], out: [0.82, 0.45, 0.1, 0], spin: [0.8, -0.12, 0.7, 0], smear: [0.86, -0.1, 0, 0.12] };
  function paint(s, to, w, h) {
    const rows = s.look.pixels;
    if (rows && rows < h) { w = Math.max(2, Math.round(w * rows / h)); h = rows; }
    size(to, w, h);
    if (to.fat !== !!rows) {   // fat pixels stay sharp
      to.fat = !!rows;
      gl.bindTexture(gl.TEXTURE_2D, to.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, rows ? gl.NEAREST : gl.LINEAR);
    }
    draw(s.prog, to, w, h, feed(s, soft));
  }
  let age = 0, melt = 0, rush = false, quality = 1, dread = 0, slow = 0, frames = 0, spent = 0, echo = [0, 0, 0, 0];
  const soft = { bass: 0, mid: 0, high: 0 };
  function frame(sound, beat, dt, playing) {
    if (gl.isContextLost()) return;
    // paused, it doesn't stop, it just gets sleepy
    const ease = calm ? 0.3 : 1, pace = (playing ? 1 : 0.25) * ease;
    for (const k in soft) soft[k] += ((sound[k] || 0) * ease - soft[k]) * Math.min(1, dt * 5);
    const step = dt * pace * (0.75 + soft.bass * 0.6), push = dt * pace * (beat === null ? 0.4 : Math.pow(1 - beat, 2) * 1.3);   // a nudge on every beat that fades
    check();
    if (!cur) { if (next && next.ready) arrive(); else return; }
    if (hold === null) {
      age += dt * (playing ? 1 : 0.4);
      if (!cur.look.bad) rested += dt;
      if ((age > (cur.look.bad ? BAD_STAY : STAY) || rush) && next && next.ready) {
        melt += dt / (rush ? 1.6 : next.look.bad ? BAD_MELT : MELT);
        if (melt >= 1) arrive();
      }
    }
    [cur, next].forEach(s => { if (s && s.look.speed) { s.time += step * s.look.speed; s.turn += push; } });

    // big windows on slow machines: draw it smaller and stretch it, so it stays smooth
    spent += dt; frames++;
    if (spent > 1) {
      const fps = frames / spent;
      if (fps < 40 && quality > 0.3) quality = Math.max(0.3, quality * 0.8); else if (fps > 56 && quality < 1 && ++slow > 6) { quality = Math.min(1, quality * 1.12); slow = 0; }
      spent = frames = 0;
    }
    const dark = (cur.look.bad ? 1 - melt : 0) + (melt > 0 && next.look.bad ? melt : 0);
    dread += (dark - dread) * Math.min(1, dt * (leaving ? 1.5 : 0.25));
    const w = Math.max(2, Math.round(canvas.width * quality)), h = Math.max(2, Math.round(canvas.height * quality));
    [now, old].forEach(t => size(t, w, h));
    paint(cur, sceneA, w, h);
    if (melt > 0) paint(next, sceneB, w, h);
    const want = ECHO[(melt > 0.5 ? next : cur).look.echo];
    echo = echo.map((v, i) => v + (want[i] - v) * Math.min(1, dt * 0.8));
    draw(MIX, now, w, h, { blend: melt, T: cur.time, dt: Math.min(dt, 0.05) * ease, bass: soft.bass, E: echo[0] > 0.02 && !calm ? echo : [0, 0, 0, 0] }, [['A', sceneA], ['B', sceneB], ['old', old]]);
    draw(METER, lit, 1, 1, { dt: Math.min(dt, 0.1) }, [['A', now], ['old', wasLit]]);
    draw(SHOW, null, canvas.width, canvas.height, { bass: soft.bass, dread: dread, T: cur.time }, [['A', now], ['lit', lit]]);
    [lit, wasLit] = [wasLit, lit];
    [now, old] = [old, now];
  }
  frame.next = () => {   // had enough of this one
    rush = true;
    if (allBad || !(cur && cur.look.bad || next && next.look.bad)) return;
    leaving = true; badLeft = 0;                   // changing something is how people get out of a bad one
    if (next && next.look.bad && !melt) { gl.deleteProgram(next.prog); next = null; tries = 0; }
  };
  return frame;
};
