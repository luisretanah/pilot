'use strict';
// Pilot: German-German dictionary with games for a third-grader at a German school abroad.
// Static app: dict.json (entries), alias.json (inflected form -> headword), state in localStorage.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const go = h => { if (location.hash === h) route(); else location.hash = h; };

const store = {
  get(k, d) { try { const v = localStorage.getItem('wf.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('wf.' + k, JSON.stringify(v)); } catch (e) { toast('Speicher ist voll'); } },
};

const ICON = {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  speak: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>',
};

// ---------- data ----------
let DICT = [], BY = new Map(), ALIAS = {}, READY;
const lc = s => s.toLowerCase();
READY = Promise.all([fetch('dict.json').then(r => r.json()), fetch('alias.json').then(r => r.json())]).then(([d, a]) => {
  DICT = d; ALIAS = a;
  for (const e of d) { BY.set(e.w, e); if (!BY.has(lc(e.w))) BY.set(lc(e.w), e); e.k = cologne(e.w); e.n = norm(e.w); }
});

// Kölner Phonetik: words that sound alike get the same code ("Fogel" and "Vogel" -> 354)
function cologne(word) {
  const s = lc(word).replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 's').replace(/ph/g, 'f').replace(/[^a-z]/g, '');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], p = s[i - 1] || '', n = s[i + 1] || '';
    let d = '';
    if ('aeijouy'.includes(c)) d = '0';
    else if (c === 'h') d = '';
    else if (c === 'b') d = '1';
    else if (c === 'p') d = n === 'h' ? '3' : '1';
    else if (c === 'd' || c === 't') d = 'csz'.includes(n) ? '8' : '2';
    else if ('fvw'.includes(c)) d = '3';
    else if ('gkq'.includes(c)) d = '4';
    else if (c === 'c') d = i === 0 ? ('ahkloqrux'.includes(n) ? '4' : '8') : ('sz'.includes(p) ? '8' : ('ahkoqux'.includes(n) ? '4' : '8'));
    else if (c === 'x') d = 'ckq'.includes(p) ? '8' : '48';
    else if (c === 'l') d = '5';
    else if (c === 'm' || c === 'n') d = '6';
    else if (c === 'r') d = '7';
    else if (c === 's' || c === 'z') d = '8';
    out += d;
  }
  out = out.replace(/(.)\1+/g, '$1');
  return out[0] + out.slice(1).replace(/0/g, '');
}
const norm = s => lc(s).replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
// exact word, then inflected form (ging -> gehen), then sound-alike and small typos
function lookup(q) {
  q = q.trim();
  if (!q) return null;
  return BY.get(q) || BY.get(lc(q)) || (ALIAS[lc(q)] && BY.get(ALIAS[lc(q)])) || null;
}
function suggest(q, n = 6) {
  q = q.trim(); if (!q) return [];
  const qn = norm(q), qk = cologne(q), out = new Map();
  const hit = lookup(q); if (hit) out.set(hit.w, 0);
  for (const e of DICT) if (e.n.startsWith(qn)) out.set(e.w, Math.min(out.get(e.w) ?? 9, 1 + (e.n.length - qn.length) / 40));
  if (out.size < n && qn.length >= 3) {
    const max = qn.length <= 4 ? 1 : 2;
    for (const e of DICT) {
      if (out.has(e.w)) continue;
      if (e.k === qk && Math.abs(e.n.length - qn.length) <= 2) { out.set(e.w, 2 + lev(qn, e.n, 4) / 10); continue; }
      const d = lev(qn, e.n, max); if (d <= max) out.set(e.w, 2 + d);
    }
  }
  return [...out.entries()].sort((a, b) => a[1] - b[1] || BY.get(a[0]).l - BY.get(b[0]).l).slice(0, n).map(([w]) => BY.get(w));
}

// ---------- speech & sound ----------
let deVoice = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices().filter(v => /^de(-|_|$)/i.test(v.lang));
  deVoice = vs.find(v => /premium|enhanced|erweitert/i.test(v.name)) || vs.find(v => /Anna|Helena|Petra|Markus/i.test(v.name)) || vs[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text) {
  if (!('speechSynthesis' in window)) return toast('Vorlesen geht hier nicht');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE'; u.rate = 0.9;
  if (deVoice) u.voice = deVoice;
  speechSynthesis.speak(u);
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); }

// ---------- my words ----------
const mine = () => store.get('mine', []);
const isMine = w => mine().includes(w);
function toggleMine(w) {
  const m = mine(); const i = m.indexOf(w);
  if (i >= 0) m.splice(i, 1); else m.unshift(w);
  store.set('mine', m); return i < 0;
}

// ---------- shared bits ----------
const artClass = a => ({ der: 'der', die: 'die', das: 'das' }[a] || '');
const exHtml = x => esc(x).replace(/⟦(.*?)⟧/g, '<b>$1</b>');
const exPlain = x => String(x || '').replace(/[⟦⟧]/g, '');
const TOPICS = [
  ['mathe', 'Mathe', '➗', 'var(--der-soft)'], ['sache', 'Sachunterricht', '🌱', 'var(--das-soft)'],
  ['aufgabe', 'In der Schule', '✏️', 'var(--accent-soft)'], ['rennen', 'Rennen', '🏎️', 'var(--die-soft)'],
  ['flug', 'Fliegen', '✈️', 'var(--der-soft)'], ['tennis', 'Tennis', '🎾', 'var(--das-soft)'],
];
function wordRow(e) {
  return `<a href="#/wort/${encodeURIComponent(e.w)}">${e.a ? `<span class="a ${artClass(e.a)}">${e.a}</span>` : ''}<span>${esc(e.w)}</span><small>${esc((e.m || [''])[0])}</small></a>`;
}
function setTab(t) { $$('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === t)); }
function searchBox(val = '') {
  return `<div class="search">${ICON.search}<input id="q" type="search" placeholder="Wort suchen" value="${esc(val)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Wort suchen"></div><div id="sugg"></div>`;
}
function bindSearch() {
  const q = $('#q'), box = $('#sugg');
  const show = () => {
    const v = q.value; if (!v.trim()) { box.innerHTML = ''; return; }
    const s = suggest(v);
    const exact = s[0] && (norm(s[0].w) === norm(v) || lookup(v) === s[0]);
    box.innerHTML = s.length ? `${exact ? '' : '<div class="maybe">Meinst du …</div>'}<div class="sugg">${s.map(e => `<a href="#/wort/${encodeURIComponent(e.w)}">${e.a ? `<span class="a ${artClass(e.a)}">${e.a}</span>` : ''}${esc(e.w)}</a>`).join('')}</div>`
      : `<div class="empty">Dieses Wort finde ich nicht.<br><a href="#/wort/${encodeURIComponent(v.trim())}">Trotzdem nachsehen</a></div>`;
  };
  q.addEventListener('input', show);
  q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const s = suggest(q.value); if (s[0]) go('#/wort/' + encodeURIComponent(s[0].w)); } });
  if (q.value) show();
}

// ---------- pages ----------
function home() {
  setTab('spielen');
  const best = store.get('race', {}); const cups = Object.values(best).filter(p => p <= 3).length;
  const flown = (store.get('fl', {}).flights || 0) > 0;
  view.innerHTML = `
    <h1>Hallo!</h1>
    ${searchBox()}
    <div class="lbl">Spielen</div>
    <a class="game" href="#/rennen">
      <h2>Das Rennen</h2><p>Richtige Antworten machen dein Auto schneller.</p>
      <span class="go">${cups ? 'Weiterfahren' : 'Losfahren'}</span>
      <svg class="art" viewBox="0 0 300 150" aria-hidden="true">${carArt('#E0483D')}</svg>
    </a>
    <a class="game flight-card" href="#/flug">
      <h2>Der Flug</h2><p>Hör auf den Tower und lande sicher. Du suchst dir aus, wohin.</p>
      <span class="go">${flown ? 'Weiterfliegen' : 'Abheben'}</span>
      <svg class="art" viewBox="0 0 300 150" aria-hidden="true">${planeArt()}</svg>
    </a>
    <a class="game match-card" href="#/match">
      <h2>Das Match</h2><p>Jeder Ball bringt ein Wort. Schlag das passende zurück.</p>
      <span class="go">${Object.keys(store.get('cups', {})).length ? 'Weiterspielen' : 'Aufschlag'}</span>
      <svg class="art" viewBox="0 0 300 150" aria-hidden="true">${ballArt()}</svg>
    </a>`;
  bindSearch();
}
function carArt(col) {
  return `<g transform="translate(20 30)">
    <rect x="10" y="62" width="250" height="10" rx="5" fill="#000" opacity=".18"/>
    <path d="M40 60 L70 30 Q78 22 92 22 L150 22 Q166 22 176 32 L196 48 L240 52 Q258 54 258 64 L258 70 L30 70 Q24 70 26 64 Z" fill="${col}"/>
    <path d="M98 30 L140 30 Q150 30 156 38 L166 48 L92 48 Z" fill="#1C2230" opacity=".85"/>
    <rect x="200" y="40" width="48" height="8" rx="3" fill="${col}"/><rect x="236" y="30" width="10" height="20" rx="3" fill="#1C2230"/>
    <circle cx="70" cy="70" r="20" fill="#1C2230"/><circle cx="70" cy="70" r="8" fill="#B8BDC7"/>
    <circle cx="210" cy="70" r="20" fill="#1C2230"/><circle cx="210" cy="70" r="8" fill="#B8BDC7"/>
    <text x="120" y="64" font-family="ui-rounded, system-ui" font-weight="800" font-size="16" fill="#fff">8</text></g>`;
}
function ballArt() {
  return `<g transform="translate(150 78)"><g transform="rotate(-30)"><ellipse cx="0" cy="-10" rx="44" ry="56" fill="none" stroke="#fff" stroke-width="9"/>
    ${[-24, -12, 0, 12, 24].map(x => `<line x1="${x}" y1="-62" x2="${x}" y2="42" stroke="rgba(255,255,255,.55)" stroke-width="2"/>`).join('')}
    ${[-40, -24, -8, 8, 24].map(y => `<line x1="-40" y1="${y}" x2="40" y2="${y}" stroke="rgba(255,255,255,.55)" stroke-width="2"/>`).join('')}
    <rect x="-7" y="44" width="14" height="60" rx="7" fill="#1C2230"/></g>
    <circle cx="78" cy="30" r="20" fill="#D7F04A"/><path d="M62 20 Q78 32 94 22 M62 42 Q78 30 96 40" stroke="#fff" stroke-width="3" fill="none"/></g>`;
}
function planeArt() {
  return `<g transform="translate(30 20)">
    <path d="M10 70 Q10 58 30 56 L190 50 Q235 50 250 62 Q235 74 190 74 L30 78 Q10 80 10 70 Z" fill="#F4F6FA"/>
    <path d="M200 54 Q228 54 242 62 L212 62 Z" fill="#1C2230" opacity=".8"/>
    <path d="M95 60 L150 10 L170 10 L135 62 Z" fill="#DDE3EC"/><path d="M95 72 L140 112 L160 112 L130 72 Z" fill="#C9D1DD"/>
    <path d="M14 60 L4 24 L22 24 L44 58 Z" fill="#F2A93B"/>
    <rect x="120" y="76" width="40" height="14" rx="7" fill="#9AA5B5"/>
    ${[60, 80, 100, 120, 140, 160, 180].map(x => `<circle cx="${x}" cy="62" r="3.2" fill="#2A4E8C"/>`).join('')}</g>`;
}
function searchPage() {
  setTab('suchen');
  view.innerHTML = `<h1>Wörterbuch</h1>${searchBox()}
    <div class="lbl">Wörter aus der Schule</div>
    <div class="grid">${TOPICS.map(([k, name, ic, bg]) => `<a class="chipbtn" href="#/thema/${k}"><span class="dot" style="background:${bg}">${ic}</span>${name}</a>`).join('')}</div>`;
  bindSearch();
  setTimeout(() => $('#q') && matchMedia('(hover: hover)').matches && $('#q').focus(), 50);
}
function topicPage(k) {
  setTab('suchen');
  const t = TOPICS.find(x => x[0] === k); if (!t) return go('#/suchen');
  const words = DICT.filter(e => (e.t || []).includes(k)).sort((a, b) => a.w.localeCompare(b.w, 'de'));
  view.innerHTML = `<a class="back" href="#/suchen">${ICON.back}Wörterbuch</a><h1>${t[2]} ${t[1]}</h1><div class="list">${words.map(wordRow).join('')}</div>`;
}
function myPage() {
  setTab('meine');
  const ws = mine().map(w => BY.get(w)).filter(Boolean);
  view.innerHTML = `<h1>Meine Wörter</h1>
    ${ws.length ? `<p class="sub">Diese Wörter kommen in den Spielen öfter dran.</p><div class="list">${ws.map(wordRow).join('')}</div>`
      : `<div class="empty">Hier ist noch nichts.<br>Tippe bei einem Wort auf den Stern, dann landet es hier.</div>`}`;
}
function entryPage(word) {
  setTab('suchen');
  const e = lookup(word);
  if (!e) return unknownPage(word);
  if (e.w !== word) { history.replaceState(null, '', '#/wort/' + encodeURIComponent(e.w)); }
  const ac = artClass(e.a);
  const sil = (e.s || e.w).split('-');
  const spokenText = (e.a ? e.a + ' ' : '') + e.w;
  view.innerHTML = `
    <a class="back" href="#/suchen">${ICON.back}Wörterbuch</a>
    <div class="card">
      <div class="entry-head">
        ${e.a ? `<span class="art ${ac}">${e.a}</span>` : ''}
        <span class="word ${ac}">${esc(e.w)}</span>
        <div class="tools">
          <button class="round" id="say" aria-label="Vorlesen">${ICON.speak}</button>
          <button class="round ${isMine(e.w) ? 'on' : ''}" id="keep" aria-label="Zu Meine Wörter">${ICON.star}</button>
        </div>
      </div>
      ${sil.length > 1 ? `<div class="sil" aria-label="Silben">${sil.map(s => `<span>${esc(s)}</span>`).join('')}</div>` : ''}
    </div>
    <div class="card">
      ${(e.m || []).map(m => `<p class="mean">${esc(m)}</p>`).join('')}
      ${e.x ? `<p class="ex">${exHtml(e.x)}</p>` : ''}
    </div>
    ${e.pl || e.p === 'n' ? `<div class="card"><dl class="facts">
      <dt>Einzahl</dt><dd>${e.a ? `<span class="a ${ac}">${e.a}</span> ` : ''}${esc(e.w)}</dd>
      <dt>Mehrzahl</dt><dd>${e.pl ? `<span class="a die">die</span> ${esc(e.pl)}` : 'gibt es nicht'}</dd></dl></div>` : ''}
    ${e.tip ? `<div class="card tip"><span class="ic">✍️</span><span>${esc(e.tip)}</span></div>` : ''}
    ${(e.f || []).length ? `<div class="lbl">Wortfamilie</div><div class="chips">${e.f.map(f => `<a class="chip" href="#/wort/${encodeURIComponent(f)}">${esc(f)}</a>`).join('')}</div>` : ''}
    <div id="klex"></div>`;
  $('#say').onclick = () => speak(spokenText + '. ' + exPlain(e.x));
  $('#keep').onclick = ev => { const on = toggleMine(e.w); ev.currentTarget.classList.toggle('on', on); toast(on ? 'In Meine Wörter' : 'Entfernt'); };
  if (e.p === 'n' || (e.t || []).length) klexikon(e.w);
}
function unknownPage(word) {
  const s = suggest(word, 5);
  view.innerHTML = `<a class="back" href="#/suchen">${ICON.back}Wörterbuch</a>
    <div class="card"><span class="word">${esc(word)}</span>
    <p class="sub" style="margin:10px 0 0">Dieses Wort ist noch nicht in meinem Wörterbuch.</p></div>
    ${s.length ? `<div class="lbl">Meinst du …</div><div class="list">${s.map(wordRow).join('')}</div>` : ''}
    <div id="klex"></div>`;
  klexikon(word);
}
// "Mehr wissen": the Klexikon article (children's encyclopedia, ages 6 to 12, CC BY-SA)
async function klexikon(title) {
  const box = $('#klex'); if (!box) return;
  try {
    const u = 'https://klexikon.zum.de/api.php?action=query&prop=extracts|pageimages&exintro=1&explaintext=1&redirects=1&piprop=thumbnail&pithumbsize=640&format=json&origin=*&titles=' + encodeURIComponent(title);
    const j = await (await fetch(u)).json();
    const p = Object.values(j.query?.pages || {})[0];
    if (!p || p.missing !== undefined || !p.extract || !$('#klex')) return;
    const paras = p.extract.split('\n').map(s => s.trim()).filter(Boolean);
    box.innerHTML = `<button class="more-btn" id="more">Mehr wissen über ${esc(p.title)}</button>`;
    $('#more').onclick = () => {
      box.innerHTML = `<div class="lbl">Mehr wissen</div><div class="card klex">
        ${p.thumbnail ? `<img src="${esc(p.thumbnail.source)}" alt="" loading="lazy">` : ''}
        ${paras.map(t => `<p>${esc(t)}</p>`).join('')}
        <button class="round" id="sayk" aria-label="Vorlesen">${ICON.speak}</button>
        <small>Text aus dem Klexikon, dem Lexikon für Kinder (CC BY-SA)</small></div>`;
      $('#sayk').onclick = () => speak(paras.join(' '));
    };
  } catch (err) { /* offline: no extra knowledge, the entry still works */ }
}

// ---------- router ----------
async function route() {
  await READY;
  document.body.classList.remove('racing'); view.classList.remove('wide');
  if (window.stopRace) window.stopRace();
  if (window.stopFlight) window.stopFlight();
  if (window.stopMatch) window.stopMatch();
  const [, page, arg] = decodeURIComponent(location.hash.slice(1)).split('/');
  if (!page) home();
  else if (page === 'suchen') searchPage();
  else if (page === 'wort') entryPage(arg || '');
  else if (page === 'thema') topicPage(arg);
  else if (page === 'meine') myPage();
  else if (page === 'rennen' && window.racePage) window.racePage(arg);
  else if (page === 'flug' && window.flightPage) window.flightPage(arg);
  else if (page === 'match' && window.matchPage) window.matchPage(arg);
  else home();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
window.WF = { $, $$, esc, shuffle, go, store, speak, toast, mine, artClass, exPlain, carArt, ready: () => READY, dict: () => DICT, by: () => BY, view };
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
document.addEventListener('DOMContentLoaded', route);
if (document.readyState !== 'loading') route();
