{
  // The only place to change the contact number (digits only, with country code).
  const PHONE = '5491130342252';
  const $ = id => document.getElementById(id), root = document.documentElement;
  const store = {get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} }};
  const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  let lang = store.get('asc-lang');
  if (!I18N[lang]) lang = (navigator.languages || [navigator.language]).map(l => l.slice(0, 2)).find(l => I18N[l]) || 'en';
  let turn = 0;                       // 0 = awake; 1..n = which dream sign is showing
  let picks = {};
  try { picks = JSON.parse(store.get('asc-picks')) || {}; } catch {}

  function hero() {
    const t = I18N[lang], on = turn > 0;
    $('h1').textContent = on ? t.h1b : t.h1;
    $('lead').textContent = on ? t.leadb : t.lead;
    $('sign').textContent = on ? t.signs[(turn - 1) % t.signs.length] : t.sign;
    $('blink').textContent = on ? t.again : t.blink;
    $('heroWa').href = wa(t.hello);
  }
  function message() {
    const t = I18N[lang];
    const lines = t.ask.flatMap((q, i) => q.a[picks[i]] ? [`${q.q} ${q.a[picks[i]]}.`] : []);
    const text = [t.hello, ...lines].join('\n');
    $('bubble').textContent = text; $('joinWa').href = wa(text);
  }
  function form() {
    $('form').replaceChildren(...I18N[lang].ask.map((q, i) => {
      const f = document.createElement('fieldset'), l = document.createElement('legend');
      l.textContent = q.q; f.append(l);
      q.a.forEach((a, j) => {
        const lab = document.createElement('label'), inp = document.createElement('input'), sp = document.createElement('span');
        Object.assign(inp, {type: 'radio', name: 'q' + i, id: `q${i}-${j}`, checked: picks[i] === j});
        inp.addEventListener('change', () => { picks[i] = j; store.set('asc-picks', JSON.stringify(picks)); message(); });
        sp.textContent = a; lab.append(inp, sp); f.append(lab);
      });
      return f;
    }));
  }
  function render() {
    root.lang = lang;
    for (const e of document.querySelectorAll('[data-i]')) e.textContent = I18N[lang][e.dataset.i];
    $('figt').textContent = I18N[lang].fig;
    hero(); form(); message();
  }

  $('lang').append(...Object.entries(I18N).map(([k, t]) => new Option(t.name, k)));
  $('lang').value = lang;
  $('lang').addEventListener('change', e => { lang = e.target.value; store.set('asc-lang', lang); render(); });

  let busy = false;
  $('blink').addEventListener('click', () => {
    if (busy) return;
    busy = true; root.classList.add('shut');
    setTimeout(() => {                // everything changes while the eyes are closed
      turn++; root.classList.add('dream'); Scene.flip(true); hero();
      document.querySelector('.hero').scrollIntoView({behavior: 'instant', block: 'start'});
    }, 900);
    setTimeout(() => { root.classList.remove('shut'); busy = false; }, 1900);
  });
  $('form').addEventListener('submit', e => e.preventDefault());

  // Look away from the tab and its title changes too.
  const title = document.title;
  document.addEventListener('visibilitychange', () => { document.title = document.hidden ? I18N[lang].h1 : title; });
  render();
}
