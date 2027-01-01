/* The jukebox page. Looks are in jukebox-skin.js and jukebox-trip.js, sound is in music.js. */
(function () {
  if (parent === window) return;   // this copy is the player around the page, not the page itself

  /* ---------- where everything goes: [x, y, width, height] ---------- */
  // Computers: measured off swag's ref, which is 2518 x 1281. It scales to fit any window.
  const PC = {
    size: [2518, 1281], bar: 25, row: 28.15, text: 21,
    main: [91, 104], list: [91, 513, 973, 667], cover: [1080, 120, 367, 368], scope: [1080, 488, 367, 692],
    dancers: [[1522, 616, 196, 444], [1713, 741, 196, 444], [1912, 616, 196, 444]],
    big: [1080, 104, 1347, 1076],
    prop: { jukebox: [2214, 632, 249, 451], tree: [2158, 621, 332, 527], 'tree-presents': [2109, 621, 385, 581], pumpkin: [2183, 906, 273, 274], firework: [2263, 610, 172, 614] }
  };
  // Phones: one column. h is however tall the phone is.
  const PHONE = h => ({
    size: [1010, h], bar: 44, row: 62, text: 38,
    main: [18, 20], cover: [18, 440, 330, 330], scope: [348, 440, 643, 330], list: [18, 786, 973, Math.max(300, h - 786 - 500)],
    dancers: [[30, h - 460, 150, 340], [220, h - 440, 150, 340], [410, h - 460, 150, 340]],
    big: [18, 440, 973, Math.min(h - 560, 1100)],
    prop: { jukebox: [735, h - 480, 215, 390], tree: [690, h - 480, 260, 400], 'tree-presents': [680, h - 480, 280, 400], pumpkin: [700, h - 360, 270, 270], firework: [790, h - 480, 112, 400] }
  });

  /* ---------- the dancers ----------
   * swag's animations go here. Each is a strip of frames side by side, first frame on the beat.
   *   src: the strip    frames: how many    beats: how many beats one loop lasts
   * No src yet = nobody stands there. */
  const DANCERS = [
    { name: 'white', src: '', frames: 0, beats: 4 },
    { name: 'red', src: '', frames: 0, beats: 4 },
    { name: 'yellow', src: '', frames: 0, beats: 4 }
  ];
  // The dance all three can do once they're all there. They stop their own, do this, then go back.
  //   src: one strip with all three in it, or three strips: ['white.png', 'red.png', 'yellow.png']
  //   One strip fills the box around their three spots (586 x 569 on a computer, feet at the bottom).
  //   loops: how many times they do it before going back
  const TOGETHER = { src: '', frames: 0, beats: 4, loops: 2 };
  const TOGETHER_CHANCE = 0.3;  // the chance they do it, each time below, while all three are there
  const BAR = 4;                // it starts on a multiple of this many beats
  const FIRST_LOOK = [2, 6];    // seconds into a song before anyone might show up
  const LOOK_EVERY = 15;        // then another chance this often
  const CHANCE = 0.25;          // each dancer's chance, each time

  const GREEN = [56, 224, 32];  // the scope's colour when a song has no picture, straight from the ref

  const $ = id => document.getElementById(id);
  const ask = new URLSearchParams(location.search);   // for testing: ?dance=all or together, ?trip=any number, ?date=12-25
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = $('stage'), SONGS = window.SONGS || [];
  const tell = msg => parent.postMessage(Object.assign({ sleepyz: 'press' }, msg), '*');
  // the special dance as dancers of its own: spot 0-2 is one figure's place, -1 is the box around all three
  const trio = [].concat(TOGETHER.src || []).map((src, i, a) => ({ src, frames: TOGETHER.frames, beats: TOGETHER.beats, spot: a.length > 1 ? i : -1 }));
  DANCERS.forEach((d, i) => { d.spot = i; });
  let look = PC, scale = 1, bigAt = null;
  let p = { time: 0, duration: 0, paused: true, sound: { wave: [], bass: 0, mid: 0, high: 0 } };

  /* ---------- fit the window ---------- */
  const place = (el, b) => { el.style.left = b[0] + 'px'; el.style.top = b[1] + 'px'; if (b[2]) { el.style.width = b[2] + 'px'; el.style.height = b[3] + 'px'; } };
  function stand(d) {   // feet on the ref's spot, as tall as the ref, however wide the frames are
    if (!d.el) return;
    const all = look.dancers, left = all[0][0], top = Math.min(...all.map(s => s[1]));
    const [x, y, w, h] = d.spot < 0
      ? [left, top, all[2][0] + all[2][2] - left, Math.max(...all.map(s => s[1] + s[3])) - top] : all[d.spot];
    const wide = d.strip ? h * d.strip.naturalWidth / d.frames / d.strip.naturalHeight : w;
    place(d.el, [x + (w - wide) / 2, y, wide, h]);
  }
  function sharp(canvas, w, h) {   // as many real pixels as it covers on screen
    const d = scale * Math.min(window.devicePixelRatio || 1, 3);
    const cw = Math.max(1, Math.round(w * d)), ch = Math.max(1, Math.round(h * d));
    if (canvas.width !== cw) canvas.width = cw;
    if (canvas.height !== ch) canvas.height = ch;
    const g = canvas.getContext('2d');
    g.setTransform(cw / w, 0, 0, ch / h, 0, 0);
    return g;
  }
  function fit() {
    const vw = innerWidth, vh = innerHeight, phone = vw < vh;
    look = phone ? PHONE(Math.max(1500, vh / (vw / 1010))) : PC;
    scale = phone ? vw / 1010 : Math.min(vw / look.size[0], vh / look.size[1]);
    document.body.classList.toggle('jb-phone', phone);
    stage.style.width = look.size[0] + 'px';
    stage.style.height = look.size[1] + 'px';
    stage.style.transform = 'translate(' + (vw - look.size[0] * scale) / 2 + 'px,' + (phone ? 0 : (vh - look.size[1] * scale) / 2) + 'px) scale(' + scale + ')';
    stage.style.setProperty('--row', look.row + 'px');
    stage.style.setProperty('--text', look.text + 'px');
    stage.style.setProperty('--bar', look.bar + 'px');
    place($('wa-main'), [look.main[0], look.main[1], Skin.W, Skin.H]);
    place($('wa-list'), look.list);
    place($('cover'), look.cover);
    place($('scope'), look.scope);
    [...DANCERS, ...trio].forEach(stand);
    Skin.win(sharp($('wa-list-skin'), look.list[2], look.list[3]), look.list[2], look.list[3], look.bar, 'WINAMP PLAYLIST');
    bigAt = null;
    fitBig();
    skinKey = '';
    showProp();
    if (p.title) showTitle();
    reveal();
  }

  /* ---------- the big window for the visuals ---------- */
  // The one canvas moves between the little screen and the window, so the picture carries on. While it's
  // away, the little screen shows a copy.
  const screen_ = $('wa-screen'), big = $('wa-big'), view = $('wa-view'), film = $('wa-trip');
  const copy = document.createElement('canvas');
  copy.width = 325; copy.height = 145;
  function fitBig() {
    if (!bigAt) bigAt = look.big.slice();
    place(big, bigAt);
    if (!big.hidden && !document.fullscreenElement) Skin.win(sharp($('wa-big-skin'), bigAt[2], bigAt[3]), bigAt[2], bigAt[3], look.bar, 'TRIP');
    const seen = film.parentNode.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, big.hidden ? 2 : 1.5);
    const w = Math.max(2, Math.round(seen.width * dpr)), h = Math.max(2, Math.round(seen.height * dpr));
    if (film.width !== w) film.width = w;
    if (film.height !== h) film.height = h;
  }
  function showCopy() {   // the middle of the big picture, cut to fit
    const k = Math.min(film.width / 325, film.height / 145), w = 325 * k, h = 145 * k;
    copy.getContext('2d').drawImage(film, (film.width - w) / 2, (film.height - h) / 2, w, h, 0, 0, 325, 145);
  }
  function showBig(open) {
    if (open !== big.hidden) return;
    if (!open && document.fullscreenElement) document.exitFullscreen();
    big.hidden = !open;
    if (open) { screen_.replaceChildren(copy); view.appendChild(film); } else { screen_.replaceChildren(film); }
    screen_.title = open ? 'put it back' : 'make it bigger';
    fitBig();
    (open ? view : screen_).focus({ preventScroll: true });
  }
  screen_.addEventListener('click', () => { if (trip) showBig(big.hidden); });
  $('wa-away').addEventListener('click', () => showBig(false));
  view.addEventListener('click', () => { if (trip) trip.next(); });
  $('wa-full').addEventListener('click', () => { if (big.requestFullscreen) big.requestFullscreen().catch(() => {}); });
  if (!document.fullscreenEnabled) $('wa-full').style.display = 'none';   // iPhones can't
  $('wa-grab').addEventListener('dblclick', () => $('wa-full').click());
  document.addEventListener('fullscreenchange', fitBig);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !big.hidden && !document.fullscreenElement && finder.hidden) showBig(false); });
  let idle = 0;
  big.addEventListener('pointermove', () => { big.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => big.classList.add('idle'), 2500); });
  function drag(el, move) {   // move gets how far it went, in the stage's own pixels
    el.addEventListener('pointerdown', e => {
      const from = [e.clientX, e.clientY], was = bigAt.slice();
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
      const go = m => { move(was, (m.clientX - from[0]) / scale, (m.clientY - from[1]) / scale); fitBig(); };
      const stop = () => { el.removeEventListener('pointermove', go); ['pointerup', 'pointercancel'].forEach(n => el.removeEventListener(n, stop)); };
      el.addEventListener('pointermove', go);
      ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, stop));
    });
  }
  const between = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  drag($('wa-grab'), (was, x, y) => { bigAt[0] = between(was[0] + x, 120 - was[2], look.size[0] - 120); bigAt[1] = between(was[1] + y, 0, look.size[1] - look.bar * 2); });
  drag($('wa-corner'), (was, x, y) => { bigAt[2] = between(was[2] + x, 420, look.size[0]); bigAt[3] = between(was[3] + y, 280, look.size[1]); });

  /* ---------- the player ---------- */
  let skinKey = '', down = '', dragging = false;
  const pad = n => String(n).padStart(2, '0');
  const clock = s => { s = Math.max(0, Math.floor(s || 0)); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); };
  function showPlayer() {
    const seek = $('wa-seek');
    if (!dragging) seek.value = p.duration ? Math.round(p.time / p.duration * 1000) : 0;
    const at = dragging ? seek.value / 1000 * p.duration : p.time;
    const state = { clock: clock(at) + '|' + clock(p.duration), seek: seek.value / 1000, down: down, shuffle: p.shuffle, repeat: p.repeat };
    const key = JSON.stringify(state) + scale;
    if (key === skinKey) return;   // only redraw when something changed
    skinKey = key;
    Skin.player(sharp($('wa-skin'), Skin.W, Skin.H), state);
  }
  Object.keys(Skin.BUTTONS).forEach(name => {
    const [x, y, w, h, says] = Skin.BUTTONS[name], b = document.createElement('button');
    b.type = 'button';
    b.dataset.press = name;
    b.setAttribute('aria-label', says);
    b.title = says;
    place(b, [x, y, w, h]);
    let up = 0;
    const press = () => { clearTimeout(up); down = name; showPlayer(); };
    const release = () => { clearTimeout(up); up = setTimeout(() => { if (down === name) { down = ''; showPlayer(); } }, 120); };   // so a quick tap still shows
    b.addEventListener('pointerdown', press);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => b.addEventListener(e, release));
    b.addEventListener('click', e => {
      if (!e.detail) { press(); release(); }   // pressed from the keyboard
      if (name === 'eject') find();
      else if (name === 'close') document.querySelector('.corner a').click();
      else if (name === 'fold' || name === 'unfold') $('wa-list').hidden = !$('wa-list').hidden;
      else tell({ button: name });
    });
    $('wa-main').appendChild(b);
  });
  $('wa-seek').addEventListener('input', () => { dragging = true; showPlayer(); });
  $('wa-seek').addEventListener('change', e => { dragging = false; tell({ button: 'seek', to: e.target.value / 1000 }); });

  // the song's name; the wheel over the player turns the volume, and it says so here for a second
  let slide = null, notice = 0;
  function showTitle(text) {
    const box = $('wa-title'), span = box.firstChild;
    const n = SONGS.findIndex(s => s.file === p.file) + 1;
    if (slide) { slide.cancel(); slide = null; }
    span.textContent = text || (n ? n + ': ' : '') + (p.title || '').toLowerCase();
    const wide = span.offsetWidth;
    if (text || wide <= box.clientWidth) return;
    // too long: goes round and round, like the real thing
    const gap = '   ***   ';
    span.textContent += gap;
    const step = span.offsetWidth;
    span.textContent += span.textContent;
    slide = span.animate([{ transform: 'none' }, { transform: 'translateX(' + -step + 'px)' }], { duration: step * (calm ? 40 : 16), iterations: Infinity });
  }
  $('wa-main').addEventListener('wheel', e => {
    e.preventDefault();
    const by = e.deltaY < 0 ? 5 : -5;
    tell({ button: 'volume', by: by });
    showTitle('volume: ' + Math.min(100, Math.max(0, Math.round(p.volume) + by)) + '%');
    clearTimeout(notice);
    notice = setTimeout(() => showTitle(), 1200);
  }, { passive: false });

  /* ---------- the playlist ---------- */
  const list = $('wa-songs');
  const short = s => s ? Math.floor(s / 60) + ':' + pad(Math.round(s) % 60) : '';
  SONGS.forEach((s, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button';
    [i + 1 + '. ' + s.title, short(s.length)].forEach(t => { const x = document.createElement('span'); x.textContent = t; b.appendChild(x); });
    b.addEventListener('click', () => { tell({ button: 'song', file: s.file }); find(false); });
    li.appendChild(b);
    list.appendChild(li);
  });
  function reveal() {   // bring the playing song to the middle, unless someone's browsing
    const li = list.querySelector('.on');
    if (li && !list.matches(':hover') && $('wa-find').hidden) list.scrollTop = Math.round((li.offsetTop - (list.clientHeight - li.offsetHeight) / 2) / look.row) * look.row;
  }
  const shut = document.createElement('button');   // the little x on the playlist; the player's own buttons bring it back
  shut.type = 'button';
  shut.id = 'wa-shut';
  shut.setAttribute('aria-label', 'hide the playlist');
  shut.addEventListener('click', () => { $('wa-list').hidden = true; });
  $('wa-list').appendChild(shut);
  // eject opens a search box where the name was
  const finder = $('wa-find');
  function find(open) {
    if (open === undefined) open = finder.hidden;
    if (open === !finder.hidden) return;
    finder.hidden = !open;
    $('wa-title').style.visibility = open ? 'hidden' : '';
    finder.value = '';
    filter();
    if (open) { $('wa-list').hidden = false; finder.focus(); } else reveal();
  }
  function filter() {
    const words = finder.value.toLowerCase().split(/\s+/).filter(Boolean);
    [...list.children].forEach((li, i) => { li.hidden = !words.every(w => SONGS[i].title.toLowerCase().includes(w)); });
  }
  finder.addEventListener('input', filter);
  finder.addEventListener('keydown', e => {
    if (e.key === 'Escape') find(false);
    if (e.key === 'Enter') { const first = list.querySelector('li:not([hidden]) button'); if (first) first.click(); }
  });

  /* ---------- the song's picture, and its most used colour ---------- */
  let color = GREEN;
  function mostUsed(img) {
    const N = 64, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    c.width = c.height = N;
    g.drawImage(img, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data, bins = Array.from({ length: 24 }, () => [0, 0, 0, 0]);
    let grey = 0, light = 0;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gr = d[i + 1], b = d[i + 2], max = Math.max(r, gr, b), min = Math.min(r, gr, b), diff = max - min;
      if (max < 40) continue;                                 // black isn't a colour you can glow in
      light++;
      if (diff < 28 || diff / max < 0.18) { grey++; continue; }
      const hue = (max === r ? (gr - b) / diff + 6 : max === gr ? (b - r) / diff + 2 : (r - gr) / diff + 4) % 6;
      const bin = bins[Math.floor(hue * 4) % 24];
      bin[0]++; bin[1] += r; bin[2] += gr; bin[3] += b;
    }
    if (!light) return [225, 225, 225];
    // neighbours count together, so one colour split over two bins still wins
    let best = 0, top = -1;
    bins.forEach((b, i) => { const n = b[0] + 0.6 * (bins[(i + 1) % 24][0] + bins[(i + 23) % 24][0]); if (n > top) { top = n; best = i; } });
    const b = bins[best];
    if (!b[0] || grey > light * 0.93) return [225, 225, 225];   // black and white pictures glow white
    // same colour, turned up until it glows
    const c3 = [b[1] / b[0], b[2] / b[0], b[3] / b[0]], hi = Math.max(...c3), lo = Math.min(...c3) * 0.6;
    return c3.map(v => Math.round(Math.max(0, (v - lo) / (hi - lo)) * 215 + 32));
  }
  // for the visuals: the cover's main colours as they are, biggest first, three at most and clearly different
  function mainOnes(img) {
    const N = 48, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), bins = {};
    c.width = c.height = N;
    g.drawImage(img, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data;
    for (let i = 0; i < d.length; i += 4) {
      const max = Math.max(d[i], d[i + 1], d[i + 2]), sat = max && (max - Math.min(d[i], d[i + 1], d[i + 2])) / max;
      if (max < 40) continue;                                 // black has no colour to give
      const b = bins[[0, 1, 2].map(k => Math.floor(d[i + k] / max * 4.99)).join()] ||= [0, 0, 0, 0], n = 0.25 + sat;   // colour counts for more than grey
      b[0] += n; for (let k = 0; k < 3; k++) b[k + 1] += d[i + k] / max * n;
    }
    // the biggest first, then whatever is both big and unlike the ones already picked
    const all = Object.values(bins).map(b => [b[0], [b[1] / b[0], b[2] / b[0], b[3] / b[0]]]), most = Math.max(0, ...all.map(b => b[0])), out = [];
    while (out.length < 3) {
      let best = null, top = 0;
      all.forEach(([n, v]) => {
        const far = Math.min(1, ...out.map(o => Math.hypot(...o.map((x, k) => x - v[k])))), score = far > 0.3 && n > most * 0.06 ? Math.sqrt(n) * far : 0;
        if (score > top) { top = score; best = v; }
      });
      if (!best) break;
      out.push(best);
    }
    return out.map(v => v.map(x => Math.round(x * 255)));
  }
  function showCover(song) {
    const box = $('cover');
    const none = () => { if (song.file !== p.file) return; box.textContent = ''; box.className = 'none'; color = GREEN; if (trip) trip.cover(null); };
    if (!song.cover) { none(); return; }
    const img = new Image();
    img.alt = 'cover of ' + song.title;
    img.onload = () => {
      if (song.file !== p.file) return;                       // skipped ahead already
      box.className = '';
      box.replaceChildren(img);
      try { color = mostUsed(img); if (trip) trip.cover(mainOnes(img)); } catch (e) { color = GREEN; }
    };
    img.onerror = none;
    img.src = 'covers/' + encodeURIComponent(song.cover);
  }

  /* ---------- the scope: a glowing line over a grid that drifts wherever it feels like ---------- */
  let ink = GREEN.slice(), drift = [Math.random() * 220, Math.random() * 220], heading = Math.random() * 6.28, aim = heading, turnAt = 0;
  const wave = new Array(192).fill(0);
  function showScope(dt, now) {
    const w = look.scope[2], h = look.scope[3], g = sharp($('scope'), w, h);
    ink = ink.map((v, i) => v + (color[i] - v) * Math.min(1, dt * 2.5));   // fades to the next song's colour
    const c = a => 'rgba(' + ink.map(Math.round).join(',') + ',' + a + ')';
    if (now > turnAt) { aim = heading + (Math.random() - 0.5) * 4; turnAt = now + 8000 + Math.random() * 10000; }
    heading += (aim - heading) * Math.min(1, dt * 0.4);
    const speed = calm ? 3 : 14;
    drift[0] = (drift[0] + Math.cos(heading) * speed * dt + 220) % 220;
    drift[1] = (drift[1] + Math.sin(heading) * speed * dt + 220) % 220;
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    const grid = (gap, a) => {
      g.strokeStyle = c(a);
      g.lineWidth = 1.2;
      g.beginPath();
      for (let x = drift[0] % gap; x < w; x += gap) { g.moveTo(x, 0); g.lineTo(x, h); }
      for (let y = drift[1] % gap; y < h; y += gap) { g.moveTo(0, y); g.lineTo(w, y); }
      g.stroke();
    };
    grid(44, 0.09);
    grid(220, 0.16);
    const from = p.sound.wave;
    for (let i = 0; i < wave.length; i++) wave[i] += ((from[i] || 0) - wave[i]) * Math.min(1, dt * 28);
    const mid = h / 2, tall = Math.min(h * 0.42, 170);
    g.beginPath();
    wave.forEach((v, i) => {
      const x = i / (wave.length - 1) * w, y = mid - Math.max(-1, Math.min(1, Math.tanh(v * 1.5))) * tall;
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    });
    const fade = g.createLinearGradient(0, 0, w, 0);
    fade.addColorStop(0, c(0.55)); fade.addColorStop(0.35, c(1)); fade.addColorStop(1, c(1));
    g.lineJoin = 'round';
    g.strokeStyle = c(0.10); g.lineWidth = 17; g.stroke();
    g.strokeStyle = c(0.20); g.lineWidth = 10; g.stroke();
    g.strokeStyle = fade; g.lineWidth = 3.6; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; g.stroke();
  }

  /* ---------- the thing on the right ---------- */
  // The firework goes off at midnight on new years. Miss it and it waits here through January 2nd, then goes off
  // once when you come by. ?holiday=newyears&date=1-1 shows that part as often as you like.
  let launched = false, waited = 0, wasHere = false;
  const year = String(new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0));
  function sawLaunch() {
    if (launched || calm) return true;
    try { return !ask.has('date') && localStorage.getItem('firework-seen') === year; } catch (e) { return false; }
  }
  function propName() {
    const holiday = document.documentElement.getAttribute('data-holiday'), now = new Date();
    const date = (ask.get('date') || now.getMonth() + 1 + '-' + now.getDate()).split('-').map(Number);
    if (holiday === 'christmas') return date[0] === 12 && date[1] === 25 ? 'tree-presents' : 'tree';
    if (holiday === 'halloween') return 'pumpkin';
    if (holiday === 'newyears') return date[0] === 1 && sawLaunch() ? '' : 'firework';
    return 'jukebox';
  }
  let prop = null;
  function showProp() {
    const name = propName(), img = $('prop');
    if (name !== prop) {
      prop = name;
      img.hidden = !name;
      if (name) img.src = 'images/jukebox/' + name + '.png';
    }
    if (name) place(img, look.prop[name]);
  }
  function launch() {
    launched = true;
    prop = '';
    if (!ask.has('date')) try { localStorage.setItem('firework-seen', year); } catch (e) { /* private window: it just goes off again next time */ }
    const img = $('prop');
    img.animate([{ transform: 'none' }, { transform: 'translateY(12px)', offset: 0.25 }, { transform: 'translateY(-2200px)' }], { duration: 2200, easing: 'ease-in' })
      .onfinish = () => { img.hidden = true; };
  }
  function splash() { try { return !!parent.document.getElementById('mp-splash'); } catch (e) { return false; } }
  setInterval(() => {
    if (propName() !== prop) showProp();
    if (prop !== 'firework') return;
    if ((ask.get('date') || new Date().getMonth() + 1 + '-').split('-')[0] !== '1') { wasHere = true; return; }   // not midnight yet
    if (document.hidden || splash()) return;                  // nobody's looking, so it keeps waiting
    if (wasHere || ++waited > 2) launch();                    // here at midnight: right away. Late: after a look at it
  }, 1000);

  /* ---------- which beat are we on ---------- */
  // Uses the measured beats when there are any, otherwise counts from the song's bpm.
  // If the bpm in songs.js is set to about half or double the measured one, they go half or double time.
  // Set it to anything else and it's trusted over the measured beats.
  function beatCounter(song) {
    const m = (window.BEATS || {})[song.file], bpm = +song.bpm || 0;
    if (!m || m.at.length < 2) return t => t * (bpm || 100) / 60;
    const at = m.at, last = at.length - 1;
    const gaps = at.slice(1).map((t, i) => t - at[i]).sort((a, b) => a - b);
    const measured = 60 * m.every / gaps[gaps.length >> 1];
    let speed = 1;
    if (bpm) {
      speed = [0.5, 1, 2].find(s => Math.abs(bpm / measured / s - 1) < 0.04);
      if (!speed) return t => (t - at[0]) * bpm / 60;
    }
    return t => {
      let lo = 0, hi = last - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (at[mid] <= t) lo = mid; else hi = mid - 1; }
      return (lo + (t - at[lo]) / (at[lo + 1] - at[lo])) * m.every * speed;
    };
  }

  /* ---------- dancing ---------- */
  const together = ask.get('dance') === 'together', everybody = together || ask.get('dance') === 'all';
  let beat = null, canDance = false, next = 0, heard = 0;
  let special = null;   // the beat the special dance starts on, when they're doing it or about to
  [...DANCERS, ...trio].forEach(d => {
    if (!d.src) return;
    d.el = document.createElement('div');
    d.el.className = trio.includes(d) ? 'dancer trio' : 'dancer';
    d.el.setAttribute('aria-hidden', 'true');
    const strip = new Image();
    strip.alt = '';
    strip.onload = () => { d.el.appendChild(strip); d.strip = strip; stand(d); };
    strip.style.width = d.frames * 100 + '%';
    strip.src = d.src;
    stage.appendChild(d.el);
  });
  const trioReady = () => trio.length > 0 && trio.every(d => d.strip) && DANCERS.every(d => d.on && d.strip);
  function step(d, b) {   // b = beats since its loop began
    if (!d.strip) return;
    const loop = ((b / d.beats) % 1 + 1) % 1, frame = Math.floor(loop * d.frames + 0.001) % d.frames;
    if (frame !== d.frame) { d.frame = frame; d.strip.style.transform = 'translateX(' + -frame / d.frames * 100 + '%)'; }
  }
  function dance(dt) {
    const now = beat(p.time), length = TOGETHER.beats * TOGETHER.loops;
    if (canDance && !p.paused) {
      heard += dt;
      if (heard >= next) {
        next = heard + (together ? 1 : LOOK_EVERY);
        DANCERS.forEach(d => { if (everybody || Math.random() < CHANCE) d.on = true; });
        if (special === null && trioReady() && (together || Math.random() < TOGETHER_CHANCE)) special = (Math.floor(now / BAR) + 1) * BAR;
      }
    }
    // done, or somebody skipped to another part of the song
    if (special !== null && (now >= special + length || now < special - BAR - 0.01)) special = null;
    const all = special !== null && now >= special;
    DANCERS.forEach(d => {
      if (!d.el) return;
      d.el.classList.toggle('on', !!d.on);
      d.el.style.visibility = all ? 'hidden' : '';
      if (d.on) step(d, now);
    });
    trio.forEach(d => {
      d.el.classList.toggle('on', all);
      if (all) step(d, now - special);
    });
  }

  /* ---------- a new song ---------- */
  function newSong() {
    const i = SONGS.findIndex(s => s.file === p.file), song = SONGS[i] || { file: p.file, title: p.title };
    [...list.children].forEach((li, k) => li.classList.toggle('on', k === i));
    reveal();
    if (!notice || !$('wa-title').textContent.startsWith('volume')) showTitle();
    showCover(song);
    beat = beatCounter(song);
    canDance = !!song.dance && !calm;
    DANCERS.forEach(d => { d.on = false; });
    special = null;
    heard = 0;
    next = everybody ? 0 : FIRST_LOOK[0] + Math.random() * (FIRST_LOOK[1] - FIRST_LOOK[0]);
  }

  /* ---------- go: music.js sends what's playing every frame ---------- */
  const trip = window.startTrip($('wa-trip'), calm);
  if (!trip) screen_.className = 'plain';   // no WebGL: a plain sliding rainbow
  let before = performance.now(), file = null;
  window.addEventListener('message', e => {
    if (e.source !== parent || !e.data || e.data.sleepyz !== 'playing') return;
    p = e.data;
    const now = performance.now(), dt = Math.min(0.1, (now - before) / 1000);
    before = now;
    if (p.file !== file) { file = p.file; newSong(); }
    showPlayer();
    showScope(dt, now);
    if (trip) { const b = beat(p.time); trip(p.sound, p.paused ? null : b - Math.floor(b), dt, !p.paused); if (!big.hidden) showCopy(); }
    dance(dt);
  });
  window.addEventListener('resize', fit);
  fit();
})();
