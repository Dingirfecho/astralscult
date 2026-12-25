{
  // The only place to set the course bot (Telegram username, without @). While it is empty, the site hides every contact.
  const BOT = 'xenosexbot';
  const $ = id => document.getElementById(id), root = document.documentElement;
  const store = {get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} }};
  let lang = store.get('asc-lang');
  if (!I18N[lang]) lang = (navigator.languages || [navigator.language]).map(l => l.slice(0, 2)).find(l => I18N[l]) || 'en';
  let turn = 0;                       // 0 = awake; 1..n = which dream sign is showing

  function hero() {
    const t = I18N[lang], on = turn > 0;
    $('h1').textContent = on ? t.h1b : t.h1;
    $('lead').textContent = on ? t.leadb : t.lead;
    $('sign').textContent = on ? t.signs[(turn - 1) % t.signs.length] : t.sign;
    $('blink').textContent = on ? t.again : t.blink;
  }
  function render() {
    root.lang = lang;
    for (const e of document.querySelectorAll('[data-i]')) e.textContent = I18N[lang][e.dataset.i];
    $('figt').textContent = I18N[lang].fig;
    // The bot opens in the language chosen here.
    for (const e of document.querySelectorAll('.bot')) if (BOT) e.href = `https://t.me/${BOT}?start=${lang}`;
    hero();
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

  // Look away from the tab and its title changes too.
  const title = document.title;
  document.addEventListener('visibilitychange', () => { document.title = document.hidden ? I18N[lang].h1 : title; });
  for (const e of document.querySelectorAll('.bot,.needs-bot')) e.hidden = !BOT;
  render();
}
