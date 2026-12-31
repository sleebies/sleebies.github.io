/* The player's looks, all drawn here in code: no pictures.
 * Everything is measured in the ref's own pixels; whoever calls this scales the canvas. */
window.Skin = (function () {
  const GOLD = { k: '#141008', a: '#8c7448', b: '#c8bc98', c: '#5a4c30' };

  // little pixel pictures: one letter per square, dots are see-through
  const ICONS = {
    prev: ['ddd....ddw', 'dfw...dffw', 'dfw..dfffw', 'dfw.dffffw', 'dfwdfffffw', 'dfwwfffffw', 'dfw.wffffw', 'dfw..wfffw', 'dfw...wffw', 'www....www'],
    play: ['dd........', 'dfdd......', 'dfffdd....', 'dfffffdd..', 'dfffffffdd', 'dfffffffww', 'dfffffww..', 'dfffww....', 'dfww......', 'ww........'],
    pause: ['ddfw...ddfw', 'dffw...dffw', 'dffw...dffw', 'dffw...dffw', 'dffw...dffw', 'dffw...dffw', 'dffw...dffw', 'dffw...dffw', 'dffw...dffw', 'dwww...dwww'],
    stop: ['dddddddddd', 'dffffffffw', 'dffffffffw', 'dffffffffw', 'dffffffffw', 'dffffffffw', 'dffffffffw', 'dffffffffw', 'dffffffffw', 'dwwwwwwwww'],
    next: ['dd.....ddd', 'dfd....dfw', 'dffd...dfw', 'dfffd..dfw', 'dffffd.dfw', 'dffffw.dfw', 'dfffw..dfw', 'dffw...dfw', 'dfw....dfw', 'ww.....www'],
    eject: ['.....d.....', '....dfd....', '...dfffd...', '..dfffffd..', '.dfffffffd.', 'wwwwwwwwwww', '...........', 'ddddddddddd', 'dfffffffffw', 'wwwwwwwwwww'],
    repeat: ['.dddddddd.', 'dd.......d', 'dddd.....d', 'ddd......d', 'dd.dddddd.'],
    led: ['ddddd', 'dllll', 'dllll', 'dllll'],
    wave: ['..y......', '.yby.....', 'yb.b....y', 'b..b.ybbb', '...bb.b..', '...bb.b..', '....b....'],
    bolt: ['........kkk......', '.......kgggk.kk..', '......kggggkkyok.', '.....kggggkkyyok.', '....kgggkkkyyook.', '...kgggkkyyyookk.', '..kgggkyyyyoobggk',
      '.kgggkyyyyyoobkggk', 'kgggkyyyyyooobkggk', 'kggkyyyyyoooobkgk.', '.kgkyyyyoooobkgk..', '..kyyyyoooobkggk..', '..kyyyookkkkggk...', '.kyyookkkggggk....', '.kyook.kggggk.....', '.kokk..kgggk......', '..k.....kkk.......'],
    down: ['..kkkkk..', '.kcccccck', '.kccaaack', '.kaaaaaak', '.kabbbaak', '..kaaakk.', '.sssssss.', '.sssssss.', '..sssss..'],
    up: ['..sssss..', '.sssssss.', 'ssssssssk', '.ccccccck', '.ccccccck', '.ccccccck', 'kccccccck', 'kkccccckk', '..kkkkk..'],
    close: ['ka.kk.ak', 'aak..kaa', '.kaakak.', 'k.kaak.k', 'k.kaak.k', '.kakaak.', 'aak..kaa', 'ka.kk.ak'],
    x: ['b...b', '.b.b.', '..b..', '.b.b.', 'b...b']
  };
  const INK = { d: '#3a4753', f: '#94a4b6', w: '#f2ffff', k: '#14100c', g: '#bdbac2', o: '#c88a28', y: '#e2ad4c', b: '#a8873f', a: '#7d5f34', c: '#473a16', s: '#a3a6bd' };
  const LETTERS = {
    S: ['1111', '1...', '1111', '...1', '1111'], H: ['1..1', '1..1', '1111', '1..1', '1..1'], U: ['1..1', '1..1', '1..1', '1..1', '1111'],
    F: ['1111', '1...', '111.', '1...', '1...'], L: ['1...', '1...', '1...', '1...', '1111'], E: ['1111', '1...', '111.', '1...', '1111']
  };
  const LOGO = {
    W: ['11..1..11', '11..1..11', '11.111.11', '11.111.11', '.1111111.', '.111.111.', '.11...11.'], I: ['11', '11', '11', '11', '11', '11', '11'],
    N: ['111...11', '1111..11', '11111.11', '11.11111', '11..1111', '11...111', '11....11'], A: ['...111...', '..11111..', '..11.11..', '.11...11.', '.1111111.', '11.....11', '11.....11'],
    M: ['111...111', '1111.1111', '111111111', '11.111.11', '11..1..11', '11.....11', '11.....11'], P: ['1111111.', '11....11', '11....11', '1111111.', '11......', '11......', '11......']
  };
  // clock digits, 5 dots wide and 7 tall, zeros slashed
  const DOTS = {
    0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], 1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
    2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], 3: ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.'],
    4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], 5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
    6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'], 7: ['#####', '....#', '...#.', '..#..', '..#..', '.#...', '.#...'],
    8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], 9: ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
    ':': ['.....', '..#..', '..#..', '.....', '..#..', '..#..', '.....'], '|': ['..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'], '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....']
  };

  function squares(g, rows, x, y, cell, ink) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = ink[row[i]];
        if (!c) continue;
        g.fillStyle = c;
        g.fillRect(x + i * cell, y + j * cell, cell + 0.35, cell + 0.35);   // a hair over, so no seams
      }
    });
  }
  function box(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
  function sink(g, x, y, w, h, t, dark, light) {   // a dent: dark on top and left, light below and right
    box(g, x - t, y - t, w + 2 * t, t, dark); box(g, x - t, y - t, t, h + 2 * t, dark);
    box(g, x, y + h, w + t, t, light); box(g, x + w, y, t, h + t, light);
  }
  function metal(g, w, h) {   // brushed dark blue, brighter in the middle
    const v = g.createLinearGradient(0, 0, w, h * 0.25);
    [[0, '#17151f'], [0.18, '#262536'], [0.55, '#3a3a5e'], [0.8, '#30304c'], [1, '#1f1e2c']].forEach(s => v.addColorStop(s[0], s[1]));
    box(g, 0, 0, w, h, v);
    const d = g.createLinearGradient(0, 0, 0, h);
    [[0, 'rgba(10,8,18,.5)'], [0.25, 'rgba(10,8,18,0)'], [0.8, 'rgba(70,72,120,.18)'], [1, 'rgba(10,8,18,.45)']].forEach(s => d.addColorStop(s[0], s[1]));
    box(g, 0, 0, w, h, d);
  }
  function stripes(g, x, y, w, h, top, line, low) {   // the gold bars beside a window's name
    box(g, x - 2, y - 2, w + 4, h + 4, '#0e0c14');
    const half = h * 0.42;
    box(g, x, y, w, half, top); box(g, x, y + half * 0.55, w, half * 0.45, line);
    box(g, x, y + h - half, w, half, low); box(g, x, y + h - half, w, half * 0.35, GOLD.c);
  }

  /* ---------- the player window: 973 x 408 ---------- */
  const W = 973, H = 408;
  const BUTTONS = {   // x, y, w, h, and what it says to a screen reader
    prev: [55, 311, 78, 60, 'previous song'], play: [137, 311, 78, 60, 'play'], pause: [218, 311, 79, 60, 'pause'], stop: [300, 311, 78, 60, 'stop'], next: [382, 311, 78, 60, 'next song'],
    eject: [481, 314, 78, 54, 'find a song'], shuffle: [584, 318, 160, 46, 'shuffle'], repeat: [747, 318, 96, 46, 'repeat this song'],
    fold: [868, 13, 27, 27, 'hide or show the playlist'], unfold: [902, 13, 27, 27, 'hide or show the playlist'], close: [938, 13, 27, 27, 'close, back to the home page']
  };
  function button(g, name, down, lit) {
    const [x, y, w, h] = BUTTONS[name], c = 3.6;
    box(g, x, y, w, h, '#aeb2c6');
    box(g, x + c, y + c, w - c, h - c, '#4d5767');
    box(g, x + c, y + c, w - 2 * c, h - 2 * c, '#7d8a9b');
    box(g, x + c, y + c, w - 3 * c, h - 3 * c, down ? '#0c1218' : '#f2ffff');
    const face = g.createLinearGradient(x, y, x + w, y + h);
    face.addColorStop(0, down ? '#26313c' : '#c9d8e2'); face.addColorStop(1, down ? '#36434f' : '#b3c2cf');
    box(g, x + 2 * c, y + 2 * c, w - 4 * c, h - 4 * c, face);
    // held down, the colours flip
    const ink = down ? Object.assign({}, INK, { d: '#e4f2f8', f: '#7c8c9e', w: '#10171d' }) : INK;
    const s = 3.55;
    if (name === 'shuffle' || name === 'repeat') {
      squares(g, ICONS.led, x + 14, y + 11, s, { d: ink.d, l: lit ? '#16c916' : '#17500f' });
      if (name === 'repeat') squares(g, ICONS.repeat, x + 39, y + 14, s, ink);
      else 'SHUFFLE'.split('').forEach((ch, i) => squares(g, LETTERS[ch], x + 39 + i * 15.6, y + 15, 3.1, { 1: ink.d }));
    } else {
      const art = ICONS[name];
      squares(g, art, x + (w - art[0].length * s) / 2 - 1, y + (h - art.length * s) / 2 - 1, s, ink);
    }
  }
  function player(g, state) {
    metal(g, W, H);
    // the two frames
    box(g, 0, 0, W, 3, '#1b1a26'); box(g, 0, 0, 3, H, '#1b1a26'); box(g, W - 5, 0, 5, H, '#1a1926'); box(g, 0, H - 4, W, 4, '#15141e');
    box(g, 3, 3, W - 8, 3.5, '#75748f'); box(g, 3, 3, 3.5, H - 3, '#63626f');
    box(g, 21, 50, 940, 3.5, '#77759a'); box(g, 21, 50, 3, 346, '#5d5c72'); box(g, 960, 50, 3.5, 349, '#8886a0'); box(g, 21, 396, 942, 3, '#8a88a4');
    // the name bar
    squares(g, ICONS.wave, 19, 14, 3.5, INK);
    stripes(g, 69, 15, 331, 19, GOLD.a, GOLD.b, '#877447');
    stripes(g, 573, 15, 286, 19, GOLD.a, GOLD.b, '#877447');
    let x = 417;
    'WINAMP'.split('').forEach(ch => {
      squares(g, LOGO[ch], x + 1.5, 18.5, 2.75, { 1: '#3d3c52' });
      squares(g, LOGO[ch], x, 17, 2.75, { 1: '#b4b3c8' });
      x += LOGO[ch][0].length * 2.75 + 3.6;
    });
    [['fold', ICONS.down], ['unfold', ICONS.up], ['close', ICONS.close]].forEach(([name, art]) => {
      const b = BUTTONS[name];
      if (state.down === name) box(g, b[0] - 1, b[1], b[2], b[3], '#c8bc98');
      squares(g, art, b[0], b[1] + 1, 3, INK);
    });
    // dents for the screen, the song's name and the seek bar
    sink(g, 39, 79, 325, 145, 3, '#0c0b12', '#8c8aa6');
    box(g, 39, 79, 325, 145, '#000');
    sink(g, 383, 82, 560, 47, 3, '#0f0e16', '#a3a1b8');
    box(g, 383, 82, 560, 47, '#000');
    const track = g.createLinearGradient(0, 253, 0, 288);
    track.addColorStop(0, '#191823'); track.addColorStop(0.35, '#2a2940'); track.addColorStop(1, '#24233a');
    sink(g, 57, 256, 879, 30, 3, '#121119', '#8b89a6');
    box(g, 57, 256, 879, 30, track);
    // the gold handle
    const tx = 58 + state.seek * 778;
    box(g, tx, 254, 99, 34, '#5a4218'); box(g, tx, 254, 96, 31, '#e9d9a4'); box(g, tx + 3.5, 257.5, 92, 27, '#a98a4c');
    box(g, tx + 7, 261, 85, 20, '#f3e7bd'); box(g, tx + 7, 261, 3.5, 20, '#7c602a'); box(g, tx + 7, 261, 85, 3, '#7c602a');
    box(g, tx + 14, 268, 71, 6.5, '#7c602a'); box(g, tx + 14, 271, 71, 3.5, '#fff8dc');
    // the clock
    g.fillStyle = '#fff';
    const text = state.clock, step = 560 / text.length;
    for (let i = 0; i < text.length; i++) (DOTS[text[i]] || []).forEach((row, j) => {
      for (let k = 0; k < 5; k++) if (row[k] === '#') { g.beginPath(); g.arc(388 + i * step + k * 5.4, 167 + j * 5.9, 2.9, 0, 6.3); g.fill(); }
    });
    ['prev', 'play', 'pause', 'stop', 'next', 'eject', 'shuffle', 'repeat'].forEach(n => button(g, n, state.down === n, state[n]));
    squares(g, ICONS.bolt, 883, 315, 3.65, INK);
  }

  /* ---------- a plain window with a name, any size: the playlist and the big visuals ---------- */
  function win(g, w, h, bar, name) {
    const k = bar / 24;   // phones get a taller bar
    const v = g.createLinearGradient(0, 0, w, 0);
    [[0, '#2a293c'], [0.5, '#3c3b59'], [1, '#2a293c']].forEach(s => v.addColorStop(s[0], s[1]));
    box(g, 0, 0, w, h, v);
    box(g, 0, 0, w, 2, '#6d6b8c'); box(g, 0, 0, 2, h, '#6d6b8c'); box(g, w - 2, 0, 2, h, '#45435c'); box(g, 0, h - 2, w, 2, '#45435c');
    g.font = '900 ' + 14.5 * k + 'px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const half = g.measureText(name).width / 2 + 8 * k, mid = w * 0.501;
    stripes(g, 11, 8 * k, mid - half - 11, 9 * k, '#fff6d2', '#e9dca9', '#d9c48a');
    stripes(g, mid + half, 8 * k, w - 42 * k - mid - half, 9 * k, '#fff6d2', '#e9dca9', '#d9c48a');
    g.fillStyle = '#fff'; g.fillText(name, mid, 13 * k);
    box(g, w - 33 * k, 8 * k, 11 * k, 9 * k, '#6b5c3c'); box(g, w - 33 * k, 8 * k, 11 * k, 2.5 * k, '#e6e4f2');
    squares(g, ICONS.x, w - 17 * k, 7 * k, 2.2 * k, { b: '#dcc88f' });
    sink(g, 9, bar, w - 18, h - bar - 9, 2, '#15141d', '#8583a0');
    box(g, 9, bar, w - 18, h - bar - 9, '#000');
  }
  return { player, win, BUTTONS, W, H };
})();
