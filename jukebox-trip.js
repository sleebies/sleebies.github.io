/* The trip in the player's little screen.
 *
 * Built from what people say they see, in the order they tend to see it:
 *   1. form constants   Tunnels, spirals, honeycombs and cobwebs. They come from how the eye is wired
 *                       to the brain: plain stripes and honeycombs on the visual cortex look like these
 *                       from the inside (Kluver; Bressloff, Cowan et al. 2002). The brain's map is close to
 *                       a logarithm, so the shader draws the pattern in (log distance, angle).
 *   2. the flower       "Fractals, shapes, patterns" and vivid colours were the most common visuals in a
 *                       study of 3,778 DMT trip reports (Lawrence et al. 2022).
 *   3. the snakes       Winding line mazes, like Shipibo cloth and Pablo Amaringo's ayahuasca paintings.
 *   4. the room         15% of those reports had rooms, some of them "the waiting room"; 10% had a tunnel.
 *   5. the visitor      45% met somebody. Painters keep drawing the same two things: a face made of geometry
 *                       that fills the frame, and wings spread behind it (Alex Grey, Luke Brown, Robert Venosa).
 *                       It comes last because in the lab, too, presences only turn up once the space has gone 3D
 *                       (Sanders et al. 2026).
 *
 * It breathes with the bass and turns with the beat. Nothing flashes. */
window.startTrip = function (canvas, calm) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return null;
  const SCENE = 16, FADE = 5;   // seconds each one lasts, and how long they melt into the next
  const frag = `
precision highp float;
uniform vec2 res; uniform float t, bass, mid, high, turn; uniform float a, b, blend;
#define PI 3.14159265
#define TAU 6.2831853
mat2 rot(float x){ float c=cos(x), s=sin(x); return mat2(c,-s,s,c); }
vec3 pal(float x){ vec3 c = .5+.5*cos(TAU*(x+vec3(0.,.33,.67))); return pow(c, vec3(.75))*1.08; }
float line(float v, float w){ return smoothstep(w, 0., abs(v)); }

// 1. stripes and honeycombs on the cortex, seen from inside
vec3 forms(vec2 p){
  float r = length(p)+1e-4, th = atan(p.y,p.x), l = log(r)*2.2 - t*.55 - turn*.35;
  float n = 6.;
  float hex = cos(n*1.1547*l) + cos(n*.57735*l + n*th) + cos(n*.57735*l - n*th);
  float tun = 1.6*cos(n*l);
  float spi = 1.6*cos(n*.8*l + 4.*th);
  float web = 1.5*max(cos(n*l), cos(12.*th));
  float k = mod(t*.11, 4.);
  float v = mix(hex, spi, smoothstep(.6,1.,k)); v = mix(v, web, smoothstep(1.6,2.,k));
  v = mix(v, tun, smoothstep(2.6,3.,k)); v = mix(v, hex, smoothstep(3.6,4.,k));
  vec3 c = pal(v*.22 + l*.12 + th/TAU + t*.05);
  c *= .35 + .75*smoothstep(-.9,.9,v + bass*.6);
  c += pal(l*.2+.5)*line(v-.35,.16)*.6;
  return c*smoothstep(0.,.22,r);
}
// 2. a kaleidoscope that keeps folding into itself
vec3 flower(vec2 p){
  float r = length(p), th = atan(p.y,p.x) + t*.07 + turn*.12, seg = TAU/10.;
  th = abs(mod(th,seg)-seg*.5);
  vec2 z = vec2(cos(th),sin(th))*r*(.62-.1*bass);
  vec3 c = vec3(0.); float s = 1.;
  for (int i=0;i<6;i++){
    float f = float(i);
    z = abs(z)-vec2(.42+.08*sin(t*.23+f), .2+.06*cos(t*.19+f*1.7));
    z = rot(.62+.18*sin(t*.11+f*.5))*z*1.38; s *= 1.38;
    float d = abs(length(z)-.5)/s;
    c += pal(f*.13 + length(p)*.6 - t*.09)*(.0052+.0035*mid)/(d+.004);
  }
  c = 1.-exp(-c*.8); float g = dot(c,vec3(.33));
  return max(vec3(0.), mix(vec3(g), c, 1.9)*1.1-.06);
}
// 3. winding mazes, two sets of coils sliding through each other
vec3 snakes(vec2 p){
  p *= 1.9; p.x = abs(p.x);
  vec2 q = p;
  for (int i=0;i<4;i++){ float f=float(i)+1.; q += vec2(sin(q.y*1.7*f*.6+t*.31+f), cos(q.x*1.9*f*.6-t*.27+f*2.))*(.36/f); }
  float body = sin(q.x*7.+q.y*3. + t*.5 + turn*.5), coil = sin(q.y*8.-q.x*2.5 - t*.4);
  float m = max(body, coil);
  float scales = .5+.5*sin(q.x*46.)*sin(q.y*46.);
  vec3 c = pal(.5*body*.3 + q.x*.16 + t*.06)*smoothstep(.1,.5,m)*(.55+.45*scales);
  c += pal(q.y*.2+.4-t*.05)*line(m-.12,.13)*(.9+.4*high);
  c += vec3(1.,.75,.25)*line(m-.72,.05)*.7;
  return c + pal(q.y*.12+.7)*.1;
}
// 4. a room with no end, every wall covered
vec3 room(vec2 p){
  p = rot(.18*sin(t*.13))*p; p += .12*vec2(sin(t*.21),cos(t*.17));
  vec2 h = vec2(1.15,.72)*(1.+.05*bass);
  float tx = h.x/max(abs(p.x),1e-3), ty = h.y/max(abs(p.y),1e-3), z = min(tx,ty);
  bool side = tx<ty;
  vec2 uv = side ? vec2(z, p.y*z) : vec2(z, p.x*z);
  uv.x += t*.7 + turn*.4;
  vec2 g = fract(uv*1.6)-.5, id = floor(uv*1.6);
  float d = abs(g.x)+abs(g.y), e = length(g);
  float rings = .5+.5*cos(d*26. - t*1.3 + mod(id.x+id.y,2.)*PI);
  vec3 c = pal(id.x*.09 + id.y*.17 + d*.7 + t*.04 + (side?.35:0.));
  c *= .3+.8*rings;
  c = mix(c, vec3(1.,.9,.6), smoothstep(.13,.1,e)*.8);
  c = mix(c, vec3(.05,0.,.1), smoothstep(.075,.05,e));
  c += vec3(.9,.7,.3)*line(max(abs(g.x),abs(g.y))-.48,.03);
  float fog = exp(-z*.13);
  vec3 end = pal(t*.05+length(p)*2.)*1.1;
  return mix(end, c, fog);
}
// 5. somebody's here
float eye(vec2 p, float open){ p.y /= open; return length(vec2(p.x, p.y*(1.+p.x*p.x*6.)+sign(p.y)*p.x*p.x*1.1)); }
vec3 visitor(vec2 p){
  p *= .8-.05*bass; p.y += .02*sin(t*.7);
  vec2 q = vec2(abs(p.x), p.y);
  // wings, feather on feather
  vec2 w = q-vec2(.18,-.12); float wr = length(w), wa = atan(w.y,w.x);
  float feather = sin(wr*24. - t*1.1 - turn*.6 + 3.*sin(wa*9.)), vein = cos(wa*22.+sin(wr*8.-t*.4)*.8);
  vec3 c = pal(wr*.75 - t*.07 + wa*.14)*(.25+.55*smoothstep(-.2,.9,feather))*(.65+.35*vein);
  c += pal(wa*.3+.2)*line(feather,.22)*.25;
  // the face, built of little tiles
  float face = length(q*vec2(1.45,1.)+vec2(0.,-.02)) + .1*smoothstep(0.,-.7,p.y)*q.x*4.;
  float in_ = smoothstep(.66,.62,face);
  vec2 tile = fract(rot(.785)*q*15.)-.5;
  float contour = sin(face*34. - t*.8);
  vec3 skin = pal(face*.8 + q.y*.35 + t*.05 + .55)*(.32+.4*smoothstep(-.5,.7,contour));
  skin += pal(face+.1-t*.03)*smoothstep(.24,.1,length(tile))*(.28+.4*mid);
  c = mix(c, skin, in_);
  c += vec3(1.,.8,.35)*line(face-.64,.022);
  // two eyes and a third one
  float blink = .55*(1.-.93*smoothstep(.985,1.,sin(t*.61)))+.05*bass;
  for (int i=0;i<2;i++){
    vec2 e = i==0 ? q-vec2(.2,.06) : (p-vec2(0.,.34)).yx*1.35;
    float d = eye(e, i==0?blink:blink*.9), r = length(e - .018*vec2(i==0?sin(t*.5)*sign(p.x):0.,cos(t*.4)));
    float lid = smoothstep(.155,.145,d);
    vec3 ball = mix(vec3(.96,.97,.9), pal(r*7. - t*.22), smoothstep(.1,.09,r));
    ball *= .75+.35*cos(atan(e.y,e.x)*18.)*smoothstep(.1,.04,r);
    ball *= smoothstep(.026+.012*bass,.036+.012*bass,r);
    c = mix(c, ball, lid);
    c += vec3(1.,.75,.3)*line(d-.16,.014)*1.1 + pal(d*3.-t*.1)*line(d-.2,.012)*.7;
  }
  // nose and a jester's grin
  c += vec3(1.,.8,.4)*line(q.x-.035-.05*smoothstep(.02,-.14,p.y),.012)*smoothstep(-.17,-.15,p.y)*smoothstep(.08,.0,p.y);
  float grin = p.y+.33-q.x*q.x*1.7, wide = smoothstep(.27,.25,q.x);
  float lips = line(grin,.045)*wide;
  c = mix(c, vec3(.1,0.,.12), lips); c += vec3(1.,.95,.85)*lips*smoothstep(.2,.5,abs(sin(p.x*48.)))*smoothstep(.04,.01,abs(grin));
  c += vec3(1.,.3,.45)*line(abs(grin)-.045,.012)*wide;
  return c;
}
vec3 scene(float n, vec2 p){
  if (n<.5) return forms(p); if (n<1.5) return flower(p); if (n<2.5) return snakes(p);
  if (n<3.5) return room(p); return visitor(p);
}
void main(){
  vec2 p = (gl_FragCoord.xy-.5*res)/res.y*2.;
  p *= 1.+.02*sin(t*.9+length(p)*3.);                       // everything breathes
  vec3 c = scene(a,p);
  if (blend>.001) {                                        // melt: the new one pushes through in patches
    vec3 d = scene(b,p);
    float n = .5+.25*sin(p.x*3.1+t*.6+sin(p.y*4.))+.25*sin(p.y*3.7-t*.5+sin(p.x*3.));
    c = mix(c,d,smoothstep(n*.7,n*.7+.3,blend));
  }
  c *= .92+.12*bass;
  gl_FragColor = vec4(c,1.);
}`;
  const make = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec2 v; void main(){ gl_Position = vec4(v,0.,1.); }'));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn('the trip needs WebGL:', e.message); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, 'v');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'v'), 2, gl.FLOAT, false, 0, 0);
  const u = {};
  ['res', 't', 'bass', 'mid', 'high', 'turn', 'a', 'b', 'blend'].forEach(n => { u[n] = gl.getUniformLocation(prog, n); });

  // ?trip=1 to ?trip=5 in the address holds one scene still, for looking at
  const hold = parseInt(new URLSearchParams(location.search).get('trip'), 10);
  let time = Math.random() * 200, clock = 0, turn = 0;
  const soft = { bass: 0, mid: 0, high: 0 };
  return function draw(sound, beat, dt, playing) {
    // paused, it doesn't stop, it just gets sleepy
    const pace = (playing ? 1 : 0.25) * (calm ? 0.3 : 1);
    for (const k in soft) soft[k] += (sound[k] * (calm ? 0.3 : 1) - soft[k]) * Math.min(1, dt * 7);   // eased, so nothing jolts
    time += dt * pace * (0.8 + soft.bass * 0.7);
    clock += dt * (playing ? 1 : 0.25);
    turn += dt * pace * (beat === null ? 0.5 : Math.pow(1 - beat, 2) * 1.6);   // a push on every beat that fades
    const n = Math.floor(clock / SCENE), into = clock / SCENE % 1 * SCENE;
    const one = hold >= 1 && hold <= 5;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.t, time); gl.uniform1f(u.turn, turn);
    gl.uniform1f(u.bass, soft.bass); gl.uniform1f(u.mid, soft.mid); gl.uniform1f(u.high, soft.high);
    gl.uniform1f(u.a, one ? hold - 1 : n % 5); gl.uniform1f(u.b, (n + 1) % 5);
    gl.uniform1f(u.blend, one ? 0 : Math.max(0, (into - (SCENE - FADE)) / FADE));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
};
