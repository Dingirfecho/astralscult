// The hero picture: a waking city below, a dream city hanging from the sky, and rain.
const Scene = (() => {
  const SIGNS = ['DREAM', 'SUEÑO', 'ΟΝΕΙΡΟ', 'स्वप्न', 'RÊVE', 'SONHO', '夢', '55%', 'REM'];
  const COLD = {layers: ['#12525b', '#0b3940', '#04161a'], win: ['#8af3ea', '#ffd9a0', '#2f9aa0'], sign: ['#ff4d67', '#e6ff3f', '#6ff0e6']};
  const HOT = {layers: ['#c23a4c', '#7a1735', '#2a0713'], win: ['#ffd0a8', '#ff8d96', '#e6ff3f'], sign: ['#e6ff3f', '#ffd0a8', '#8af3ea']};
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let up = false, visible = true;

  function city(canvas, w, h, pal, seed) {
    let s = seed;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const d = Math.min(devicePixelRatio || 1, 2), g = canvas.getContext('2d');
    canvas.width = w * d; canvas.height = h * d; canvas.style.height = h + 'px';
    g.scale(d, d);
    let n = Math.floor(r() * SIGNS.length);
    pal.layers.forEach((col, L) => {
      const signs = [];                                        // drawn after the layer, so no neighbour covers them
      const top = [1, .74, .46][L] * h, bw = [38, 56, 84][L];
      for (let x = -20; x < w;) {
        const mid = Math.abs(x / w - .5) * 2;               // lower in the middle, like a valley
        const bh = top * (.42 + .3 * r() + .28 * mid), b = bw * (.7 + r() * .8), y = h - bh;
        g.fillStyle = col; g.fillRect(x, y, b, bh);
        if (r() > .5) g.fillRect(x + b * .2, y - 10 - r() * 10, b * .5, 24);
        if (r() > .6) g.fillRect(x + b * .45, y - 34, 2, 36);
        g.fillStyle = '#ffffff14'; g.fillRect(x, y, 3, bh);
        const step = [7, 9, 13][L];
        for (let wy = y + 8; wy < h; wy += step) for (let wx = x + 6; wx < x + b - 6; wx += step)
          if (r() > .72) { g.globalAlpha = .25 + r() * .6; g.fillStyle = pal.win[Math.floor(r() * 3)]; g.fillRect(wx, wy, step * .5, step * .34); }
        g.globalAlpha = 1;
        if (L && r() > .42) {                                 // vertical neon sign
          const word = [...new Intl.Segmenter().segment(SIGNS[n++ % SIGNS.length])].map(q => q.segment);
          const c = pal.sign[Math.floor(r() * 3)], f = L === 2 ? 19 : 14, sw = f * 1.7, sh = word.length * f * 1.15 + 12, sy = y + 14;
          signs.push(() => {
          g.fillStyle = '#080406'; g.fillRect(x + b - sw / 2, sy, sw, sh);
          g.shadowColor = c; g.shadowBlur = 14; g.strokeStyle = g.fillStyle = c; g.lineWidth = 1.6;
          g.strokeRect(x + b - sw / 2, sy, sw, sh);
          g.font = `800 ${f}px Tektur, Rajdhani, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
          word.forEach((q, i) => g.fillText(q, x + b, sy + 6 + f * 1.15 * (i + .5)));
          g.shadowBlur = 0;
          });
        }
        x += b + r() * 6;
      }
      signs.forEach(f => f());
    });
  }

  const rain = document.getElementById('rain'), rg = rain.getContext('2d');
  let W = 0, H = 0, drops = [];
  function draw() {
    const box = rain.parentElement.getBoundingClientRect();
    W = Math.round(box.width); H = Math.round(box.height);
    rain.width = W; rain.height = H;
    const ch = Math.round(Math.min(H * .34, 330));
    city(document.getElementById('cityA'), W, ch, COLD, 4711);
    city(document.getElementById('cityB'), W, Math.round(ch * .8), HOT, 9029);
    drops = Array.from({length: Math.min(110, W / 9)}, () => ({x: Math.random() * W, y: Math.random() * H, v: 5 + Math.random() * 7}));
    paint();
  }
  function paint() {
    rg.clearRect(0, 0, W, H);
    rg.strokeStyle = up ? '#ffd0a866' : '#8af3ea55'; rg.beginPath();
    for (const p of drops) { rg.moveTo(p.x, p.y); rg.lineTo(p.x, p.y + p.v * 2.4); }
    rg.stroke();
  }
  function tick() {
    if (visible && !still.matches) {
      for (const p of drops) { p.y += up ? -p.v : p.v; if (p.y > H) p.y = -30; if (p.y < -30) p.y = H; }
      paint();
    }
    requestAnimationFrame(tick);
  }
  const seen = new IntersectionObserver(e => { visible = e[0].isIntersecting; });
  seen.observe(rain);
  let lastW = 0, lastH = 0;
  const size = new ResizeObserver(() => {
    const e = rain.parentElement;
    if (e.clientWidth !== lastW || Math.abs(e.clientHeight - lastH) > 2) { lastW = e.clientWidth; lastH = e.clientHeight; draw(); }
  });
  size.observe(rain.parentElement);
  Promise.all(['800 19px Tektur', '700 19px Rajdhani'].map((f, i) => document.fonts.load(f, i ? 'स्वप्न' : 'DΟ'))).then(draw).catch(() => {});
  tick();
  return {flip(on) { up = on; paint(); }};
})();
