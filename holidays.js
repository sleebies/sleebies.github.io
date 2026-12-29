/* sleepyz2002 holidays
 *
 * Dresses the whole site up on holidays, going by the visitor's own clock.
 * music.js loads this on every page, so new pages get it for free.
 * The colours are in style.css (look for "holidays").
 *
 * See one early: add ?holiday=christmas, ?holiday=halloween or ?holiday=newyears
 * to any address. It sticks for that tab until you use ?holiday=off.
 */
(function () {
  // [month, day] of the first and last day. A range can cross into January.
  var DATES = {
    christmas: { from: [12, 24], to: [12, 25] },
    halloween: { from: [10, 31], to: [10, 31] },
    newyears:  { from: [12, 31], to: [1, 1] }
  };

  // Halloween visitors, in images/halloween. A missing file is just skipped.
  var SKELETON = 'skeleton.webp';   // runs across the screen, green screen already cut out
  var SKELETON_FACES = 'left';     // which way it runs in the file
  var SKELETON_EVERY = [30, 90];    // seconds
  var GHOST = 'ghost.webp';         // fades in and out somewhere random
  var GHOST_EVERY = [20, 60];       // seconds

  // Lightning. Sounds are in the repo's sounds/halloween folder and come from
  // GitHub, because free Neocities can't host mp3s.
  var LIGHTNING_EVERY = [25, 80];   // seconds
  var SOUND_BASE = 'https://sleebies.github.io/sounds/halloween/';
  var SOUNDS = ['thunder-1.mp3', 'thunder-2.mp3', 'thunder-3.mp3'];

  var FIREWORKS_EVERY = [4, 14];    // seconds between volleys on new years

  // The year on the home page rolls over like a zombies round, with its sound.
  // YEAR_HIT is the second of the sound that lands on midnight.
  // See it early: ?holiday=newyears&midnight=30 pretends midnight is 30 seconds away.
  var YEAR_SOUND = 'https://sleebies.github.io/sounds/newyear/next-round.mp3';
  var YEAR_HIT = 15.983;

  /* ---------- which holiday is it ---------- */
  function today() {
    var now = new Date(), n = (now.getMonth() + 1) * 100 + now.getDate();
    for (var name in DATES) {
      var a = DATES[name].from[0] * 100 + DATES[name].from[1];
      var b = DATES[name].to[0] * 100 + DATES[name].to[1];
      if (a <= b ? (n >= a && n <= b) : (n >= a || n <= b)) return name;
    }
    return '';
  }
  function preview() {
    var asked = new URLSearchParams(location.search).get('holiday');
    try {
      if (asked === 'off') sessionStorage.removeItem('holiday');
      else if (DATES[asked]) sessionStorage.setItem('holiday', asked);
      return sessionStorage.getItem('holiday');
    } catch (e) { return DATES[asked] ? asked : ''; }
  }
  var holiday = preview() || today();
  if (!DATES[holiday]) return;
  document.documentElement.setAttribute('data-holiday', holiday);

  var SITE_ROOT = new URL('.', document.currentScript.src);
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The top window is the player's shell and never reloads, so snow, ghosts and
  // lightning live there. The page itself is in a frame inside it.
  var shell = window.top === window;

  function between(range) { return range[0] + Math.random() * (range[1] - range[0]); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function isPage(name) { return location.pathname.split('/').pop().replace(/\.html$/, '') === name; }
  function watching() { return isPage('watch'); }   // leave people alone during a video

  // A see-through canvas over (or behind) everything that never blocks clicks.
  function layer(id) {
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.id = id;
    c.setAttribute('aria-hidden', 'true');
    function fit() {
      var d = Math.min(window.devicePixelRatio || 1, 2);
      c.width = innerWidth * d;
      c.height = innerHeight * d;
      g.setTransform(d, 0, 0, d, 0, 0);
    }
    fit();
    window.addEventListener('resize', fit);
    document.body.appendChild(c);
    return { el: c, g: g };
  }

  /* ---------- christmas ---------- */
  // The heading goes red, green, red, green, one letter at a time.
  function candyHeading() {
    document.querySelectorAll('h1').forEach(function (h) {
      var text = h.textContent, n = 0;
      h.setAttribute('aria-label', text);
      h.textContent = '';
      Array.from(text).forEach(function (ch) {
        if (!ch.trim()) { h.appendChild(document.createTextNode(ch)); return; }
        var s = document.createElement('span');
        s.setAttribute('aria-hidden', 'true');
        s.className = n++ % 2 ? 'xmas-green' : 'xmas-red';
        s.textContent = ch;
        h.appendChild(s);
      });
    });
  }

  // ASCII snow: mostly *, with a few . and + far off.
  function snow() {
    var l = layer('hd-snow'), g = l.g, flakes = [], last = 0;
    function count() { return Math.min(180, Math.round(innerWidth * innerHeight / (calm ? 24000 : 9000))); }
    function flake() {
      var near = Math.random();   // 0 = far away, 1 = close up
      return { x: Math.random() * innerWidth, y: Math.random() * innerHeight,
               ch: near > 0.35 ? '*' : pick(['*', '.', '+']), size: Math.round(10 + near * 16), fall: 18 + near * 42, sway: 6 + Math.random() * 14,
               t: Math.random() * 6.3, a: 0.35 + near * 0.55 };
    }
    (function draw(now) {
      requestAnimationFrame(draw);
      var dt = Math.min(0.05, (now - last) / 1000 || 0), W = innerWidth, H = innerHeight;
      last = now;
      while (flakes.length < count()) flakes.push(flake());
      flakes.length = count();
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#fff';
      var dim = watching() ? 0.3 : 1;
      flakes.forEach(function (f) {
        f.t += dt;
        f.y += f.fall * dt * (calm ? 0.4 : 1);
        f.x += Math.sin(f.t) * f.sway * dt;
        if (f.y > H + 20) { f.y = -4; f.x = Math.random() * W; }
        if (f.x > W + 4) f.x = -4;
        if (f.x < -4) f.x = W + 4;
        g.globalAlpha = f.a * dim;
        g.font = f.size + 'px "Courier New", monospace';
        g.fillText(f.ch, f.x, f.y);
      });
    })(0);
  }

  /* ---------- halloween ---------- */
  // Shows a picture every so often, once it has loaded. `move` animates it and returns the animation.
  function visitor(file, className, every, move) {
    var src = new URL('images/halloween/' + file, SITE_ROOT).href, loader = new Image();
    loader.onload = function wait() {
      setTimeout(function () {
        if (!document.hidden && !watching()) {
          var img = document.createElement('img');
          img.className = className;
          img.alt = '';
          img.src = src;
          document.body.appendChild(img);
          move(img, loader.naturalWidth / loader.naturalHeight).onfinish = function () { img.remove(); };
        }
        wait();
      }, between(every) * 1000);
    };
    loader.src = src;
  }

  function skeleton() {
    visitor(SKELETON, 'hd-skeleton', SKELETON_EVERY, function (img, shape) {
      var toRight = Math.random() < 0.5;
      var w = img.offsetHeight * shape, there = innerWidth + 20, here = -w - 20;
      var flip = toRight === (SKELETON_FACES === 'right') ? '' : ' scaleX(-1)';
      var from = 'translateX(' + (toRight ? here : there) + 'px)' + flip;
      var to = 'translateX(' + (toRight ? there : here) + 'px)' + flip;
      // about one and a half of his own heights a second, but never a blink-and-miss-it on a phone
      return img.animate({ transform: [from, to] }, { duration: Math.max(2800, (there - here) / (img.offsetHeight * 1.5) * 1000), fill: 'both' });
    });
  }

  function ghost() {
    visitor(GHOST, 'hd-ghost', GHOST_EVERY, function (img, shape) {
      var h = img.offsetHeight, w = h * shape;
      img.style.left = Math.random() * Math.max(0, innerWidth - w) + 'px';
      img.style.top = Math.random() * Math.max(0, innerHeight - h) + 'px';
      return img.animate({ opacity: [0, 0.85, 0.85, 0] }, { duration: 7000, fill: 'both' });
    });
  }

  function lightning() {
    var l = layer('hd-storm'), g = l.g, bag = [];
    function thunder() {
      var music = window.sleepyzAudio, slider = document.getElementById('mp-volume');
      // Nothing before the splash click (browsers block it), and mute means mute.
      if (document.getElementById('mp-splash') || (music && music.muted)) return;
      if (!bag.length) bag = SOUNDS.slice().sort(function () { return Math.random() - 0.5; });
      var a = new Audio(SOUND_BASE + bag.pop());
      a.volume = slider ? slider.value / 100 : 0.7;
      a.play().catch(function () {});
    }
    function bolt(x, y, end, width) {
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(x, y);
      while (y < end) {
        y += 12 + Math.random() * 26;
        x += (Math.random() - 0.5) * 60;
        g.lineTo(x, y);
        if (width > 1.5 && Math.random() < 0.18) {
          g.stroke();
          bolt(x, y, Math.min(end, y + 60 + Math.random() * 140), width * 0.45);
          g.lineWidth = width;
          g.beginPath();
          g.moveTo(x, y);
        }
      }
      g.stroke();
    }
    function strike() {
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.strokeStyle = '#fff';
      g.shadowColor = '#b9a4ff';
      g.shadowBlur = 18;
      bolt(innerWidth * (0.1 + Math.random() * 0.8), -10, innerHeight * (0.55 + Math.random() * 0.35), 3);
      // Two blinks and a fade. Kept to two so it stays under the seizure-safe limit of 3 a second.
      if (calm) l.el.animate({ opacity: [0, 0.6, 0] }, { duration: 1500 });
      else {
        l.el.animate([
          { opacity: 1, backgroundColor: 'rgba(214,205,255,0.5)' },
          { opacity: 0.1, backgroundColor: 'rgba(214,205,255,0)', offset: 0.2 },
          { opacity: 1, backgroundColor: 'rgba(214,205,255,0.3)', offset: 0.45 },
          { opacity: 0, backgroundColor: 'rgba(214,205,255,0)' }
        ], { duration: 900 });
      }
      setTimeout(thunder, 200 + Math.random() * 1500);
    }
    (function wait() {
      setTimeout(function () {
        if (!document.hidden && !watching() && !document.fullscreenElement) strike();
        wait();
      }, between(LIGHTNING_EVERY) * 1000);
    })();
  }

  /* ---------- new years ---------- */
  function greeting() {
    var h = document.querySelector('h1');
    if (!h || !document.getElementById('slideshow')) return;   // home page only
    var p = document.createElement('p');
    p.className = 'hd-greeting';
    p.textContent = 'happy new year';
    h.insertAdjacentElement('afterend', p);
  }

  // The colours are copied from the video, second by second:
  //   1.5 - 4     red turns white
  //   4 - 11.5    blinks out and back once a second, last seen at 11.5
  //   12.5 - 14   the new year blinks in
  //   14.25 - 16.5  white turns red
  function year() {
    var stage = document.querySelector('.stage');
    if (!stage || !document.getElementById('slideshow')) return;   // home page only
    var pretend = parseFloat(new URLSearchParams(location.search).get('midnight'));
    var now = new Date(), midnight, next;
    if (!isNaN(pretend)) {
      midnight = Date.now() + pretend * 1000;
      next = now.getFullYear() + 1;
    } else {
      next = now.getFullYear() + (now.getMonth() === 0 ? 0 : 1);   // in January it already happened
      midnight = new Date(next, 0, 1).getTime();
    }
    var LENGTH = 24.6, p = document.createElement('p');
    p.className = 'hd-year';
    stage.appendChild(p);

    // seconds into the video, going by the visitor's clock (below 0 = not yet)
    function at() { return (Date.now() - midnight) / 1000 + YEAR_HIT; }
    function clamp(n) { return Math.max(0, Math.min(1, n)); }

    function look(t) {
      var white = t < 9 ? clamp((t - 1.5) / 2.5) : 1 - clamp((t - 14.25) / 2.2);
      var show = 1;
      if (t > 4 && t < 14) show = t > 11.48 && t < 12.48 ? 0 : Math.abs((t + 0.5) % 1 - 0.5) * -2 + 1;
      var c = Math.round(white * 255), text = String(t < 12 ? next - 1 : next);
      if (p.textContent !== text) p.textContent = text;
      p.style.color = 'rgb(255,' + c + ',' + c + ')';
      p.style.opacity = show;
    }
    (function draw() {
      var t = at();
      look(t);
      if (t < LENGTH) requestAnimationFrame(draw);
    })();

    /* the sound */
    var ctx = null, vol = null, sound = null, loading = false, playing = false, ducked = false;
    function volume() {   // follows the player's own volume and mute
      try {
        var slider = parent.document.getElementById('mp-volume'), music = parent.sleepyzAudio;
        return music && music.muted ? 0 : slider ? slider.value / 100 : 0.7;
      } catch (e) { return 0.7; }
    }
    function duck(on) {
      if (ducked === on) return;
      ducked = on;
      parent.postMessage({ sleepyz: 'duck', on: on }, '*');
    }
    var timer = setInterval(function () {
      var t = at();
      if (t >= LENGTH) { duck(false); clearInterval(timer); return; }
      if (t < -240) return;
      if (!sound && !loading) {
        loading = true;
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC || !window.fetch) { clearInterval(timer); return; }
        ctx = ctx || new AC();
        fetch(YEAR_SOUND).then(function (r) { if (!r.ok) throw r.status; return r.arrayBuffer(); })
          .then(function (b) { return new Promise(function (ok, no) { ctx.decodeAudioData(b, ok, no); }); })
          .then(function (b) { sound = b; })
          .catch(function () { setTimeout(function () { loading = false; }, 3000); });   // try again
      }
      if (!sound) return;
      // no sound until they've clicked "click to enter"; it picks up wherever the clock is by then
      if (ctx.state !== 'running') { ctx.resume().catch(function () {}); return; }
      if (!playing && t > -60) {
        playing = true;
        vol = ctx.createGain();
        vol.connect(ctx.destination);
        var s = ctx.createBufferSource();
        s.buffer = sound;
        s.connect(vol);
        t = at();
        s.start(ctx.currentTime + Math.max(0, -t), Math.max(0, t));
      }
      if (vol) vol.gain.value = volume();
      if (playing && t > 2.4) duck(true);   // the first 4 seconds are silent, so the music fades out under them
    }, 100);
  }

  function fireworks() {
    var l = layer('hd-fireworks'), g = l.g, CW = 10, CH = 16;   // size of one character
    var COLORS = ['#ff4d4d', '#ffd24d', '#5dff8f', '#5dc8ff', '#d98cff', '#ffffff'];
    var FADE = ['@', '#', '*', '+', ':', '.'];                  // what a spark looks like as it dies
    var rockets = [], sparks = [], last = 0;

    function launch() {
      rockets.push({ x: innerWidth * (0.08 + Math.random() * 0.84), y: innerHeight,
                     top: innerHeight * (0.12 + Math.random() * 0.4), v: innerHeight * 0.55, color: pick(COLORS) });
    }
    function burst(r) {
      var n = 26 + Math.floor(Math.random() * 22), speed = 90 + Math.random() * 90, ring = Math.random() < 0.35;
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2, s = speed * (ring ? 1 : 0.25 + Math.random() * 0.75);
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
                      age: 0, life: 1.3 + Math.random() * 0.9, color: r.color });
      }
    }
    // everything snaps to a character grid, so it moves like text and not like dots
    function put(ch, x, y, color) {
      g.fillStyle = color;
      g.fillText(ch, Math.round(x / CW) * CW, Math.round(y / CH) * CH);
    }
    (function draw(now) {
      requestAnimationFrame(draw);
      if (now - last < 50) return;             // 20 frames a second, a bit choppy on purpose
      var dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.font = 'bold 16px "Courier New", monospace';
      g.textAlign = 'center';
      rockets = rockets.filter(function (r) {
        r.y -= r.v * dt;
        if (r.y <= r.top) { burst(r); return false; }
        put('^', r.x, r.y, r.color);
        put('|', r.x, r.y + CH, r.color);
        put(Math.random() < 0.5 ? ':' : '.', r.x, r.y + CH * 2, '#888');
        return true;
      });
      sparks = sparks.filter(function (s) {
        s.age += dt;
        if (s.age >= s.life) return false;
        s.vx *= 1 - 1.1 * dt;
        s.vy = s.vy * (1 - 1.1 * dt) + 55 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        put(FADE[Math.floor(s.age / s.life * FADE.length)], s.x, s.y, s.color);
        return true;
      });
    })(0);
    (function volley(first) {
      setTimeout(function () {
        if (!document.hidden) {
          for (var i = 0, n = calm ? 1 : 1 + Math.floor(Math.random() * 4); i < n; i++) setTimeout(launch, i * 350);
        }
        volley();
      }, first ? 800 : between(FIREWORKS_EVERY) * 1000);
    })(true);
  }

  /* ---------- go ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    if (shell) {
      if (holiday === 'christmas') snow();
      if (holiday === 'halloween') { lightning(); ghost(); skeleton(); }
    } else {
      if (holiday === 'christmas') candyHeading();
      if (holiday === 'newyears') { greeting(); year(); if (!watching()) fireworks(); }
    }
  });
})();
