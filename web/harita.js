const $ = (id) => document.getElementById(id), S = 'http://www.w3.org/2000/svg';
const el = (ad, oz = {}, ust) => { const e = document.createElementNS(S, ad); for (const k in oz) e.setAttribute(k, oz[k]); ust?.append(e); return e; };
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

// each measure wears the colour of a Turkish banknote: 200, 100, 10, 20 and 50 lira
const OLCU = { kart: [322, .13], borc: [250, .13], takip: [25, .15], birikim: [150, .11], altin: [62, .12] };
const ACIK = [.93, .84, .74, .63, .51, .38];
const ton = (k, i) => `oklch(${ACIK[i]} ${(OLCU[k][1] * [.28, .55, .85, 1, 1, .9][i]).toFixed(3)} ${OLCU[k][0]})`;

const YAZI = {
  tr: {
    baslik: '81 ilin borcu', alt: 'Türkiye’de kişi başına düşen kart borcu, kredi, birikim ve altın hesabı. Bütün tutarlar bugünün parasıyla.', sec: 'İl', turkiye: 'Türkiye', dil: 'English',
    kod: 'Kod ve yöntem', csv: 'Verinin tamamı (CSV)', oynat: 'Oynat', durdur: 'Durdur', indir: 'Resim olarak indir', yas: '15 yaşından küçükleri sayma', yok: 'veri yok', kaydir: 'Dönem',
    ad: { kart: 'Kart borcu', borc: 'Toplam bireysel borç', takip: 'Ödenmeyen kredi', birikim: 'Birikim', altin: 'Altın hesabı' },
    acik: { kart: 'kişi başına kredi kartı borcu', borc: 'kişi başına kredi, ek hesap ve kart borcu', takip: 'ihtiyaç kredisi ve ek hesap borcunun yasal takibe düşen payı', birikim: 'kişi başına bankadaki birikim', altin: 'kişi başına bankadaki altın hesabı' }, buyukler: (m) => m.replace('kişi başına', '15 yaş ve üstünde kişi başına'),
    sira: (n, y) => `81 il içinde ${n}. sırada (en yüksekten). Türkiye: ${y}.`, tek: 'Haritadan ya da listeden bir il seç.', zaman: (a, k) => `${k}, ${a}`, bugun: (d) => `${d} fiyatlarıyla`,
    liste: (d) => `Bütün iller, ${d}`, il: 'İl', kaynak: (d) => `Kaynak: BDDK FinTürk (${d}); fiyatlar TÜİK’in tüketici fiyat endeksiyle (OECD üzerinden) bugüne taşındı. İl, kredinin veya hesabın bulunduğu şubenin ilidir. Kişi sayısı, kutu işaretli değilse çocuklar dahil bütün nüfustur; yaşlar Eurostat’tan. Yasal takipteki kart borcu bu veride yok.`,
    ay: ['Oca', 'Şub', 'Mart', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eylül', 'Eki', 'Kas', 'Aralık'], dosya: 'borc-haritasi',
  },
  en: {
    baslik: 'What 81 provinces owe', alt: 'Card debt, loans, savings and gold accounts per person in Türkiye. All amounts are in today’s money.', sec: 'Province', turkiye: 'Türkiye', dil: 'Türkçe',
    kod: 'Code and method', csv: 'All the data (CSV)', oynat: 'Play', durdur: 'Pause', indir: 'Download as a picture', yas: 'Leave out children under 15', yok: 'no data', kaydir: 'Quarter',
    ad: { kart: 'Card debt', borc: 'All personal debt', takip: 'Unpaid loans', birikim: 'Savings', altin: 'Gold accounts' },
    acik: { kart: 'credit card debt per person', borc: 'loans, overdrafts and card debt per person', takip: 'of personal loans and overdrafts are in legal follow-up', birikim: 'bank savings per person', altin: 'in bank gold accounts per person' }, buyukler: (m) => m.replace('per person', 'per person aged 15 and over'),
    sira: (n, y) => `Number ${n} of 81 provinces (highest first). Türkiye: ${y}.`, tek: 'Choose a province on the map or in the list.', zaman: (a, k) => `${k}, ${a}`, bugun: (d) => `in ${d} prices`,
    liste: (d) => `All provinces, ${d}`, il: 'Province', kaynak: (d) => `Source: BDDK FinTürk (${d}); amounts were brought to today’s prices with TurkStat’s consumer price index (through the OECD). The province is that of the bank branch. Per person means the whole population, children included, unless the box is ticked; ages are from Eurostat. Card debt in legal follow-up is not in this data.`,
    ay: ['Jan', 'Feb', 'March', 'Apr', 'May', 'June', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'], dosya: 'debt-map',
  },
};

const [V, M] = await Promise.all(['veri.json', 'iller.json'].map((u) => fetch(u).then((r) => r.json())));
const N = V.donem.length, ist = new URLSearchParams(location.search);
const d = { dil: ist.get('dil') === 'en' ? 'en' : 'tr', olcu: OLCU[ist.get('olcu')] ? ist.get('olcu') : 'kart', il: Math.max(0, V.il.indexOf(ist.get('il')) + 1), t: V.donem.includes(ist.get('donem')) ? V.donem.indexOf(ist.get('donem')) : N - 1, sirala: 'olcu', ters: 1, yas: ist.has('yas') };
const y = () => YAZI[d.dil], yer = () => (d.dil === 'tr' ? 'tr-TR' : 'en-GB');
const ad = (i) => (i ? V.il[i - 1] : y().turkiye);
const deger = (k, i, t = d.t) => { const v = V.olcu[k][t][i]; return v == null || k === 'takip' || !d.yas ? v : v / V.yetiskin[V.donem[t].slice(0, 4)][i]; };
const acik = (k) => (d.yas && k !== 'takip' ? y().buyukler(y().acik[k]) : y().acik[k]);
const para = (v, k = d.olcu) => (v == null ? y().yok : k === 'takip' ? (d.dil === 'tr' ? '%' : '') + v.toLocaleString(yer(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + (d.dil === 'tr' ? '' : '%') : (d.dil === 'tr' ? '' : '₺') + Math.round(v).toLocaleString(yer()) + (d.dil === 'tr' ? ' TL' : ''));
const kisa = (v, k = d.olcu) => (k === 'takip' ? para(v, k).replace(/[,.]0(?=%|$)/, '') : v >= 1e3 ? (d.dil === 'tr' ? `${(v / 1e3).toLocaleString('tr-TR')} bin` : `${(v / 1e3).toLocaleString('en-GB')}k`) : String(v));
const donem = (t) => { const [a, b] = V.donem[t].split('-'); return `${y().ay[b - 1]} ${a}`; };

// class limits come from the newest quarter and stay fixed, so a colour means the same thing in 2010 and today
const iller = (k, t) => V.il.map((_, i) => deger(k, i + 1, t));
const sinirlar = () => Object.fromEntries(Object.keys(OLCU).map((k) => {
  const h = iller(k, N - 1).sort((a, b) => a - b);
  const yuvar = (v) => { const b = 10 ** (Math.floor(Math.log10(v)) - 1); return +(Math.round(v / b) * b).toPrecision(2); };
  return [k, [1, 2, 3, 4, 5].map((i) => yuvar(h[Math.floor(h.length * i / 6)]))];
}));
let SINIR = sinirlar();
const sinif = (k, v) => SINIR[k].filter((s) => v >= s).length;
const sira = (k, i, t = d.t) => { const v = deger(k, i, t); return 1 + iller(k, t).filter((x) => x > v).length; };

// ---- map
const H = $('harita'); H.setAttribute('viewBox', `0 0 ${M.w} ${M.h}`);
const yol = M.il.map(([p], i) => {
  const e = el('path', { d: p, tabindex: -1, role: 'button' }, H);
  e.onclick = () => sec(i + 1); e.onpointermove = (o) => ipucu(o.clientX, o.clientY, i + 1); e.onpointerleave = () => { $('ipucu').hidden = true; };
  return e;
});
const hale = el('path', { class: 'hale', 'aria-hidden': true }, H);
function ipucu(x, yy, i, metin) {
  const k = $('ipucu'); k.hidden = false; k.replaceChildren();
  const b = document.createElement('b'); b.textContent = metin ? metin[0] : ad(i); k.append(b, metin ? metin[1] : `${para(deger(d.olcu, i))}`);
  k.style.left = Math.min(x + 14, innerWidth - k.offsetWidth - 8) + 'px'; k.style.top = (yy + k.offsetHeight + 24 > innerHeight ? yy - k.offsetHeight - 12 : yy + 16) + 'px';
}

// ---- line chart: chosen province against the country
const G = $('grafik');
let olcek;
function grafik() {
  const w = G.clientWidth || 340, h = 210, a = { l: 4, r: 18 + 7.2 * Math.max(7, d.il ? ad(d.il).length : 0), u: 14, b: 24 }, k = d.olcu;
  G.setAttribute('viewBox', `0 0 ${w} ${h}`); G.replaceChildren();
  const seri = d.il ? [0, d.il] : [0], hep = seri.flatMap((i) => V.donem.map((_, t) => deger(k, i, t))).filter((v) => v != null);
  const ust = Math.max(...hep) * 1.06, X = (t) => a.l + (w - a.l - a.r) * t / (N - 1), Y = (v) => h - a.b - (h - a.u - a.b) * v / ust;
  olcek = { X, w, a, seri };
  const adim = [1, 2, 2.5, 5, 10].map((m) => m * 10 ** Math.floor(Math.log10(ust / 3))).find((s) => ust / s <= 3.6);
  for (let v = 0; v <= ust; v += adim) { el('line', { x1: a.l, x2: w - a.r, y1: Y(v), y2: Y(v), stroke: 'var(--cizgi)' }, G); if (v) el('text', { x: a.l, y: Y(v) - 4 }, G).textContent = kisa(v); }
  V.donem.forEach((q, t) => { if (/^20(10|15|20|25)-03/.test(q)) el('text', { x: X(t), y: h - 6, 'text-anchor': 'middle' }, G).textContent = q.slice(0, 4); });
  const son = seri.map((i) => Y(deger(k, i, N - 1))); if (son[1] != null && Math.abs(son[0] - son[1]) < 15) { const f = son[1] <= son[0] ? -1 : 1, o = (son[0] + son[1]) / 2; son[1] = o + f * 7.5; son[0] = o - f * 7.5; }
  seri.forEach((i, n) => {
    let p = '', bos = true; V.donem.forEach((_, t) => { const v = deger(k, i, t); if (v == null) { bos = true; return; } p += (bos ? 'M' : 'L') + X(t).toFixed(1) + ' ' + Y(v).toFixed(1); bos = false; });
    const one = n === seri.length - 1;
    el('path', { d: p, fill: 'none', stroke: one ? 'var(--koyu)' : 'oklch(.68 .01 var(--ton))', 'stroke-width': one ? 2.5 : 2, 'stroke-linejoin': 'round' }, G);
    const t = el('text', { x: w - a.r + 6, y: son[n] + 4, class: one ? 'ad' : '' }, G); t.textContent = ad(i);
    const v = deger(k, i); if (v != null) el('circle', { cx: X(d.t), cy: Y(v), r: 4.5, fill: one ? 'var(--koyu)' : 'oklch(.68 .01 var(--ton))', stroke: 'var(--kagit)', 'stroke-width': 2 }, G);
  });
  G.append(...G.querySelectorAll('text'));   // labels stay above the lines
  olcek.cizgi = el('line', { y1: a.u, y2: h - a.b, stroke: 'var(--soluk)', visibility: 'hidden' }, G);
  G.setAttribute('aria-label', `${y().ad[k]}: ${seri.map((i) => `${ad(i)} ${para(deger(k, i, 0))} → ${para(deger(k, i, N - 1))}`).join('; ')}`);
}
G.onpointermove = (o) => {
  const r = G.getBoundingClientRect(), { X, w, a, seri, cizgi } = olcek, t = Math.max(0, Math.min(N - 1, Math.round((o.clientX - r.left - a.l) / (w - a.l - a.r) * (N - 1))));
  cizgi.setAttribute('x1', X(t)); cizgi.setAttribute('x2', X(t)); cizgi.setAttribute('visibility', 'visible');
  ipucu(o.clientX, o.clientY, 0, [donem(t), [...seri].reverse().map((i) => `${ad(i)}: ${para(deger(d.olcu, i, t))}`).join(' · ')]);
};
G.onpointerleave = () => { $('ipucu').hidden = true; olcek.cizgi.setAttribute('visibility', 'hidden'); };

// ---- drawing the state
function renk() {
  yol.forEach((e, i) => {
    const v = deger(d.olcu, i + 1); e.classList.toggle('yok', v == null); e.style.fill = v == null ? '' : ton(d.olcu, sinif(d.olcu, v));
    e.setAttribute('aria-label', `${ad(i + 1)}: ${para(v)}`); e.classList.toggle('secili', d.il === i + 1);
  });
  hale.setAttribute('d', d.il ? M.il[d.il - 1][0] : ''); H.append(hale); if (d.il) H.append(yol[d.il - 1]);
}
function kart() {
  const k = d.olcu, v = deger(k, d.il);
  $('il').value = d.il; $('buyuk').textContent = para(v); $('aciklama').textContent = y().zaman(donem(d.t), acik(k));
  $('sira').textContent = d.il && v != null ? y().sira(sira(k, d.il), para(deger(k, 0))) : d.il ? '' : y().tek;
  $('grafik-ad').textContent = `${y().ad[k]}${k === 'takip' ? '' : `, ${y().bugun(donem(N - 1))}`}`;
  grafik();
}
function liste() {
  const T = document.querySelector('thead tr'), B = document.querySelector('tbody'), kol = ['il', ...Object.keys(OLCU)], s = d.sirala === 'olcu' ? d.olcu : d.sirala;
  $('liste-ad').textContent = y().liste(donem(d.t));
  T.replaceChildren(...kol.map((k) => { const h = document.createElement('th'), b = document.createElement('button'); h.scope = 'col'; b.textContent = k === 'il' ? y().il : y().ad[k]; if (k === s) h.setAttribute('aria-sort', d.ters > 0 && k !== 'il' ? 'descending' : 'ascending'); b.onclick = () => { d.ters = k === s ? -d.ters : 1; d.sirala = k; liste(); }; h.append(b); return h; }));
  const no = V.il.map((_, i) => i + 1).sort((a, b) => d.ters * (s === 'il' ? ad(a).localeCompare(ad(b), 'tr') : (deger(s, b) ?? -1) - (deger(s, a) ?? -1)));
  B.replaceChildren(...no.map((i) => {
    const r = document.createElement('tr'); r.className = i === d.il ? 'secili' : ''; r.onclick = () => sec(i, true);
    kol.forEach((k) => { const c = document.createElement('td'); if (k === 'il') { const b = document.createElement('button'); b.textContent = ad(i); c.append(b); } else c.textContent = para(deger(k, i), k); r.append(c); }); return r;
  }));
}
function adres() { const q = new URLSearchParams(); if (d.dil === 'en') q.set('dil', 'en'); if (d.olcu !== 'kart') q.set('olcu', d.olcu); if (d.il) q.set('il', V.il[d.il - 1]); if (d.yas) q.set('yas', '15'); if (d.t !== N - 1) q.set('donem', V.donem[d.t]); history.replaceState(null, '', q.size ? `?${q}` : location.pathname); }
function hepsi() {
  const kok = document.documentElement; kok.lang = d.dil; kok.style.setProperty('--ton', OLCU[d.olcu][0]); kok.style.setProperty('--doy', OLCU[d.olcu][1]); document.title = y().baslik;
  document.querySelectorAll('[data-t]').forEach((e) => { const m = y()[e.dataset.t]; e.textContent = typeof m === 'function' ? m(donem(N - 1)) : m; });
  $('yas').classList.toggle('bos', d.olcu === 'takip'); $('yas').firstElementChild.checked = d.yas; $('dil').textContent = y().dil; $('indir').textContent = y().indir; $('oynat').textContent = sayac ? y().durdur : y().oynat;
  $('olculer').replaceChildren(...Object.keys(OLCU).map((k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = y().ad[k]; b.style.setProperty('--h', OLCU[k][0]); b.style.setProperty('--d', OLCU[k][1]); b.setAttribute('aria-pressed', k === d.olcu); b.onclick = () => { d.olcu = k; d.sirala = 'olcu'; d.ters = 1; hepsi(); $('olculer').querySelector('[aria-pressed=true]').focus(); }; return b; }));
  $('il').replaceChildren(...[0, ...V.il.map((_, i) => i + 1).sort((a, b) => ad(a).localeCompare(ad(b), 'tr'))].map((i) => new Option(ad(i), i)));
  $('gosterge').replaceChildren(...ACIK.map((_, i) => { const s = document.createElement('span'), r = document.createElement('i'), b = document.createElement('b'); r.style.background = ton(d.olcu, i); b.textContent = i ? kisa(SINIR[d.olcu][i - 1]) : ''; s.append(r, b); return s; }));
  $('kaydir').max = N - 1; $('kaydir').setAttribute('aria-label', y().kaydir); zaman(); adres();
}
function zaman(hizli) { $('kaydir').value = d.t; $('donem').textContent = donem(d.t); $('kaydir').setAttribute('aria-valuetext', donem(d.t)); renk(); kart(); if (!hizli) liste(); }
function sec(i, yukari) { d.il = d.il === i && !yukari ? 0 : i; renk(); kart(); liste(); adres(); if (yukari) $('kart').scrollIntoView({ behavior: azHareket ? 'auto' : 'smooth', block: 'nearest' }); }

let sayac = 0;
function dur() { clearInterval(sayac); sayac = 0; $('oynat').textContent = y().oynat; liste(); adres(); }
$('oynat').onclick = () => { if (sayac) return dur(); if (d.t === N - 1) d.t = 0; $('oynat').textContent = y().durdur; sayac = setInterval(() => { if (d.t >= N - 1) return dur(); d.t++; zaman(true); }, 180); zaman(true); };
$('kaydir').oninput = () => { if (sayac) dur(); d.t = +$('kaydir').value; zaman(); adres(); };
$('il').onchange = () => { d.il = +$('il').value; renk(); kart(); liste(); adres(); };
$('dil').onclick = () => { d.dil = d.dil === 'tr' ? 'en' : 'tr'; hepsi(); };
$('yas').onchange = (o) => { d.yas = o.target.checked; SINIR = sinirlar(); hepsi(); };
addEventListener('resize', grafik);

// ---- square picture for sharing
$('indir').onclick = async () => {
  await Promise.all(['800 90px Hanken', '500 34px Hanken'].map((f) => document.fonts.load(f, 'ĞğİıŞş₺')));
  const c = document.createElement('canvas'), W = 1080, k = d.olcu, x = c.getContext('2d'), [ton0, doy] = OLCU[k]; c.width = c.height = W;
  const koyu = `oklch(.40 ${doy} ${ton0})`, kagit = `oklch(.985 .004 ${ton0})`, yazi = `oklch(.24 .03 ${ton0})`, soluk = `oklch(.47 .025 ${ton0})`;
  x.fillStyle = kagit; x.fillRect(0, 0, W, W); x.fillStyle = koyu; x.fillRect(0, 0, W, 24); x.save(); x.translate(60, 520); x.scale(.96, .96); x.lineJoin = 'round';
  M.il.forEach(([p], i) => { const v = deger(k, i + 1), q = new Path2D(p); x.fillStyle = v == null ? '#ddd' : ton(k, sinif(k, v)); x.fill(q); x.lineWidth = 1.2; x.strokeStyle = kagit; x.stroke(q); });
  if (d.il) { const q = new Path2D(M.il[d.il - 1][0]); [[11, '#fff'], [5, yazi]].forEach(([n, r]) => { x.lineWidth = n; x.strokeStyle = r; x.stroke(q); }); x.fillStyle = ton(k, sinif(k, deger(k, d.il) ?? 0)); x.fill(q); } x.restore();
  const yaz = (m, px, py, boy, kal, r) => { x.fillStyle = r; do { x.font = `${kal} ${boy}px Hanken`; } while (x.measureText(m).width > W - 120 && (boy -= 2)); x.fillText(m, px, py); };
  yaz(ad(d.il), 60, 140, 76, 800, yazi); yaz(para(deger(k, d.il)), 60, 288, 138, 800, koyu); yaz(acik(k), 60, 350, 38, 500, yazi);
  yaz(d.il && deger(k, d.il) != null ? y().sira(sira(k, d.il), para(deger(k, 0))) : donem(d.t), 60, 402, 32, 500, soluk);
  yaz(`${donem(d.t)} · BDDK FinTürk · axelabc00.github.io/borc-haritasi`, 60, 1020, 28, 500, soluk);
  $('indir').resim = c;
  const b = await new Promise((r) => c.toBlob(r, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${y().dosya}-${ad(d.il)}-${V.donem[d.t]}.png`.toLocaleLowerCase('tr'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};

hepsi(); document.body.dataset.ready = 1;
