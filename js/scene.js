// The hero picture. Awake: a pencil city. Asleep: a machine generates the same view again, block by block, and it comes out as Carcosa.
const Scene = (() => {
  const cv = document.getElementById('gen'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const pic = new Image(), small = document.createElement('canvas'), s = small.getContext('2d');
  const BOXES = [[1355, 113, 340, 340, 'OCVLVS 0.98'], [325, 610, 465, 235, 'SOLES II 0.87', true], [975, 236, 1000, 545, 'CARCOSA 0.99']];
  let timer = 0;
  addEventListener('load', () => { pic.src = 'img/carcosa.webp'; });          // fetched after the page is ready

  function step(px, noise) {
    const w = Math.ceil(W / px), h = Math.ceil(H / px);
    small.width = w; small.height = h; s.drawImage(pic, 0, 0, w, h);
    if (noise) {
      const d = s.getImageData(0, 0, w, h), a = d.data;
      for (let i = 0; i < a.length; i++) if (i % 4 < 3) a[i] += (Math.random() - .5) * noise;
      s.putImageData(d, 0, 0);
    }
    g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, w, h, 0, 0, w * px, h * px);
  }
  function boxes() {                                                         // what the machine believes it is looking at
    g.font = '500 24px "IBM Plex Mono", monospace'; g.textBaseline = 'middle'; g.lineWidth = 3;
    for (const [x, y, w, h, t, low] of BOXES) {
      g.strokeStyle = g.fillStyle = '#fff6c9'; g.strokeRect(x, y, w, h);
      const top = low ? y + h : y - 36;                                      // under the box where the words would cover it
      g.fillRect(x - 1.5, top, g.measureText(t).width + 22, 36); g.fillStyle = '#1b1405'; g.fillText(t, x + 10, top + 19);
    }
  }
  async function generate() {
    clearTimeout(timer);
    if (!pic.src) pic.src = 'img/carcosa.webp';
    try { await pic.decode(); } catch { return; }
    const run = still.matches ? [] : [[100, 190], [100, 150], [50, 130], [50, 100], [25, 80], [20, 60], [10, 40], [5, 20]];
    let i = 0;
    const next = () => {
      if (i < run.length) { step(...run[i++]); timer = setTimeout(next, i === 1 ? 950 : 190); }   // the first frame waits for the eyes to open
      else { g.drawImage(pic, 0, 0, W, H); boxes(); }
    };
    next();
  }
  return {flip(on) { if (on) generate(); }};
})();
