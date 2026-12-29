/* sleepyz2002 holidays
 *
 * Dresses the whole site up on holidays, going by the visitor's own clock.
 * music.js loads this on every page, so new pages get it for free.
 * The colours are in style.css (look for "holidays").
 *
 * See one early: add ?holiday=christmas, ?holiday=halloween, ?holiday=newyears
 * or ?holiday=pride to any address. It sticks for that tab until you use ?holiday=off.
 */
(function () {
  // [month, day] of the first and last day. A range can cross into January.
  var DATES = {
    christmas: { from: [12, 24], to: [12, 25] },
    halloween: { from: [10, 31], to: [10, 31] },
    newyears:  { from: [12, 31], to: [1, 1] },
    pride:     { from: [6, 1], to: [6, 30] }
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
  // Inside the player's frame, wear whatever the player around it wears, so the two never disagree.
  function around() {
    try { return parent === window ? '' : parent.document.documentElement.getAttribute('data-holiday'); }
    catch (e) { return ''; }
  }
  var holiday = around() || preview() || today();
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
    var a = document.createElement('a');   // goes to the big year that rolls over at midnight
    a.href = 'newyear.html';
    a.textContent = 'happy new year';
    p.appendChild(a);
    h.insertAdjacentElement('afterend', p);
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

  /* ---------- pride ---------- */
  // The text is in style.css. These are the bits CSS can't reach.
  var RAINBOW = ['#ff4040', '#ff9a2e', '#ffe135', '#3ddc5b', '#4d9bff', '#c06bff'];

  // The triangle logo's outline.
  function rainbowLogo() {
    var svg = document.querySelector('.logo svg'), NS = 'http://www.w3.org/2000/svg';
    if (!svg) return;
    var fill = document.createElementNS(NS, 'linearGradient');
    fill.id = 'hd-rainbow';
    RAINBOW.forEach(function (color, i) {
      var stop = document.createElementNS(NS, 'stop');
      stop.setAttribute('offset', i / (RAINBOW.length - 1));
      stop.setAttribute('stop-color', color);
      fill.appendChild(stop);
    });
    svg.insertBefore(fill, svg.firstChild);
    svg.querySelectorAll('.spin, polygon').forEach(function (el) { el.style.stroke = 'url(#hd-rainbow)'; });
  }

  // Pictures and videos: swag's paint.net recipe, a top to bottom gradient laid over
  // the picture in Overlay mode. Black stays black and white stays white.
  // The colours were measured off swag's own edit. [how far down, colour]
  var TINT = [[0, '#080512'], [.07, '#3b1233'], [.14, '#801730'], [.21, '#ba2429'], [.28, '#d44020'],
    [.35, '#cc800d'], [.42, '#a3c705'], [.49, '#7af214'], [.56, '#4ffa47'], [.63, '#2ef096'], [.7, '#2bdec9'],
    [.77, '#52d6e0'], [.84, '#91cfeb'], [.91, '#d6d1f2'], [1, '#fff0fc']];
  function rainbowPictures() {
    // Draw the gradient. Each pixel picks its colour from a little above or below
    // where it sits, which gives the same grain the paint.net one has.
    var SIZE = 480, GRAIN = 0.09;
    var c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = c.height = SIZE;
    var fill = g.createLinearGradient(0, 0, 0, SIZE);
    TINT.forEach(function (t) { fill.addColorStop(t[0], t[1]); });
    g.fillStyle = fill;
    g.fillRect(0, 0, 1, SIZE);
    var column = g.getImageData(0, 0, 1, SIZE).data, out = g.createImageData(SIZE, SIZE), px = out.data;
    for (var i = 0; i < SIZE * SIZE; i++) {
      var y = Math.floor(i / SIZE) + Math.round((Math.random() * 2 - 1) * GRAIN * SIZE);
      y = Math.max(0, Math.min(SIZE - 1, y));
      for (var k = 0; k < 4; k++) px[i * 4 + k] = column[y * 4 + k];
    }
    g.putImageData(out, 0, 0);
    var box = document.createElement('div');
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    box.innerHTML = '<svg width="0" height="0"><filter id="hd-tint" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">' +
      '<feImage preserveAspectRatio="none" result="strip" href="' + c.toDataURL() + '"/>' +
      '<feBlend mode="overlay" in="strip" in2="SourceGraphic"/>' +
      '<feComposite operator="in" in2="SourceGraphic"/></filter></svg>';   // see-through parts stay see-through
    document.body.appendChild(box);

    // Slideshow pictures sit in a box with empty space around them. Shrink each one to
    // its real shape, so it gets the whole gradient and not just the middle.
    var show = document.getElementById('slideshow');
    if (!show) return;
    function fit() {
      var W = show.clientWidth, H = show.clientHeight;
      show.querySelectorAll('img').forEach(function (img) {
        if (!img.naturalWidth) return;
        var k = Math.min(W / img.naturalWidth, H / img.naturalHeight);
        var w = img.naturalWidth * k, h = img.naturalHeight * k;
        img.style.width = w + 'px';
        img.style.height = h + 'px';
        img.style.left = (W - w) / 2 + 'px';
        img.style.top = (H - h) / 2 + 'px';
      });
    }
    show.addEventListener('load', fit, true);
    window.addEventListener('resize', fit);
    fit();
  }

  // The tab icon: the black parts turn rainbow and the white stays white.
  function rainbowIcon() {
    document.querySelectorAll('link[rel~="icon"]').forEach(function (link) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'), g = c.getContext('2d');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        g.drawImage(img, 0, 0);
        var fill = g.createLinearGradient(0, 0, 0, c.height);
        RAINBOW.forEach(function (color, i) { fill.addColorStop(i / (RAINBOW.length - 1), color); });
        g.globalCompositeOperation = 'screen';
        g.fillStyle = fill;
        g.fillRect(0, 0, c.width, c.height);
        g.globalCompositeOperation = 'destination-in';   // keep the icon's own shape
        g.drawImage(img, 0, 0);
        try { link.href = c.toDataURL(); } catch (e) {}
      };
      img.src = link.href;
    });
  }

  /* ---------- go ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    if (shell) {
      if (holiday === 'christmas') snow();
      if (holiday === 'halloween') { lightning(); ghost(); skeleton(); }
      if (holiday === 'pride') rainbowIcon();
    } else {
      if (holiday === 'christmas') candyHeading();
      if (holiday === 'pride') { rainbowLogo(); rainbowPictures(); }
      if (holiday === 'newyears') { greeting(); if (!watching() && !isPage('newyear')) fireworks(); }
    }
  });
})();
