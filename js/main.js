// Martínez & Llorens · sello de la portada y calculadora orientativa de plazos para recurrir.
(() => {
  const K = window.KIT;
  const { $, T, now, dayNum, isoAdd, wdOf, isHoliday, fmtDate, cap, DAYS, lang } = K;
  const html = document.documentElement;
  const hero = $('.hero');

  // ---------- plazos ----------
  const pad = (n) => String(n).padStart(2, '0');
  const dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(); // m 1..12
  // art. 30.4 Ley 39/2015: de fecha a fecha; si no hay día equivalente, último día del mes
  function addMonths(iso, n) {
    let [y, m, d] = iso.split('-').map(Number);
    m += n; while (m > 12) { m -= 12; y++; }
    return `${y}-${pad(m)}-${pad(Math.min(d, dim(y, m)))}`;
  }
  const weekend = (iso) => { const w = wdOf(iso); return w === 0 || w === 6; };
  // vía administrativa: sábados, domingos y festivos son inhábiles
  const habilAdm = (iso) => !weekend(iso) && !isHoliday(iso);
  // vía judicial: además agosto y los días 24 y 31 de diciembre (art. 182 LOPJ)
  const habilJud = (iso) => habilAdm(iso) && iso.slice(5, 7) !== '08' && !['12-24', '12-31'].includes(iso.slice(5));
  const nextHabil = (iso, ok) => { while (!ok(iso)) iso = isoAdd(iso, 1); return iso; };

  function calc(notif) {
    const rep = nextHabil(addMonths(notif, 1), habilAdm);
    let base = notif, inAug = notif.slice(5, 7) === '08';
    if (inAug) base = `${notif.slice(0, 4)}-08-31`;
    let con = addMonths(base, 2);
    if (!inAug) {
      // si el plazo atraviesa agosto, agosto no cuenta: se añade un mes
      for (let d = isoAdd(notif, 1); dayNum(d) <= dayNum(con); d = isoAdd(d, 1)) { if (d.slice(5, 7) === '08') { con = addMonths(con, 1); break; } }
    }
    con = nextHabil(con, habilJud);
    return { rep, con, inAug };
  }
  const input = $('#c-date');
  function show(card, iso) {
    const today = now().iso, n = dayNum(iso) - dayNum(today);
    const lg = lang();
    $('[data-c="date"]', card).textContent = `${cap((DAYS[lg] || DAYS.es)[wdOf(iso)])}, ${fmtDate(iso)}`;
    $('[data-c="left"]', card).textContent = n < 0 ? T('past') : n === 0 ? T('left0') : n === 1 ? T('left1') : T('leftN', { n });
    card.classList.toggle('is-past', n < 0);
    card.classList.toggle('is-soon', n >= 0 && n <= 7);
  }
  function render() {
    const v = input.value;
    const cards = [$('#dl-rep'), $('#dl-con')];
    if (!v) { cards.forEach((c) => { $('[data-c="date"]', c).textContent = '—'; $('[data-c="left"]', c).textContent = T('pick'); c.classList.remove('is-past', 'is-soon'); }); return; }
    if (dayNum(v) > dayNum(now().iso)) { cards.forEach((c) => { $('[data-c="date"]', c).textContent = '—'; $('[data-c="left"]', c).textContent = T('future'); }); return; }
    const r = calc(v);
    show(cards[0], r.rep); show(cards[1], r.con);
    if (r.inAug) $('[data-c="left"]', cards[1]).textContent += ' · ' + T('aug');
  }
  if (input) {
    input.max = now().iso;
    input.addEventListener('input', render);
    input.addEventListener('change', render);
  }

  // ---------- entrada ----------
  let went = false, first = true;
  const go = () => { if (!went && hero) { went = true; hero.classList.add('go'); } };
  document.addEventListener('langchange', () => {
    render();
    if (first) { first = false; const f = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(); Promise.race([f, new Promise((r) => setTimeout(r, 1000))]).then(go); }
  });
  if (!html.classList.contains('anim')) go();
  window.MLL = { calc };
})();
