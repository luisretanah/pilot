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
// Apple's joke voices (Grandpa, Bubbles ...) are German too; never pick them
const NOVELTY = /Eddy|Flo\b|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Bahh|Bells|Boing|Bubbles|Cellos|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Albert|News/i;
function pickVoice() {
  const all = speechSynthesis.getVoices().filter(v => /^de(-|_|$)/i.test(v.lang) && !NOVELTY.test(v.name));
  const local = all.filter(v => v.localService !== false);       // voices on the device work offline and never stall
  const pool = local.length ? local : all;
  const de = pool.filter(v => /^de[-_]DE/i.test(v.lang));
  const vs = de.length ? de : pool;
  deVoice = vs.find(v => /premium|enhanced|erweitert/i.test(v.name)) || vs.find(v => /Anna|Helena|Petra|Markus|Yannick|Martin/i.test(v.name)) || vs[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', pickVoice) : (speechSynthesis.onvoiceschanged = pickVoice); }
let audioReady = false;
// iPhone: route sound like a media app, so it plays through the speaker (Safari 17+ Audio Session API),
// and play a moment of silence once from the tap to open the audio channel
function iphoneAudio() {
  if (audioReady) return; audioReady = true;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { const a = new Audio('data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'); a.setAttribute('playsinline', ''); a.play().catch(() => {}); } catch (e) {}
}
let talking = [];  // keep the sentences referenced, or phones drop them mid-sentence
function speak(text) {
  const S = window.speechSynthesis;
  if (!S || !window.SpeechSynthesisUtterance) return toast('Vorlesen geht hier nicht');
  iphoneAudio();
  if (!deVoice) pickVoice();
  const parts = (String(text).match(/[^.!?]+[.!?]*/g) || [String(text)]).map(t => t.trim()).filter(Boolean);
  let warned = false;
  talking = parts.map(t => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = deVoice ? deVoice.lang.replace('_', '-') : 'de-DE'; u.rate = 0.9;
    if (deVoice) u.voice = deVoice;
    u.onerror = e => { if (!warned && !/interrupted|canceled/.test(e.error)) { warned = true; toast('Vorlesen geht gerade nicht'); } };
    return u;
  });
  // the iPhone only speaks from inside a tap, so speak right away; stop first only if something is playing
  const busy = S.speaking || S.pending, mine = talking;
  if (busy) S.cancel();
  if (S.paused) S.resume();
  mine.forEach(u => S.speak(u));
  // some phones swallow the sentence right after a stop: try once more if nothing started
  if (busy) setTimeout(() => { if (talking === mine && !S.speaking && !S.pending) mine.forEach(u => S.speak(u)); }, 300);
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
  // modern F1 car seen from the side, nose to the right: open wheels, front and rear wing, halo, airbox
  const dark = '#1C2230';
  return `<g transform="translate(6 18)">
    <ellipse cx="150" cy="112" rx="132" ry="6" fill="#000" opacity=".18"/>
    <path d="M22 44 h40 v8 h-34 z" fill="${dark}"/><rect x="24" y="44" width="6" height="46" rx="2" fill="${dark}"/>
    <path d="M30 60 h26 v5 h-26 z" fill="${col}"/>
    <path d="M40 92 L58 70 Q70 62 96 62 L112 60 L122 44 Q126 38 134 40 L142 58 L150 60 Q156 50 168 50 Q178 50 184 60 L262 80 Q286 86 290 92 L290 96 L40 98 Z" fill="${col}"/>
    <path d="M96 70 Q120 66 150 68 L182 70 L182 92 L96 94 Z" fill="${dark}" opacity=".22"/>
    <path d="M150 60 Q154 46 168 46 Q182 46 186 60" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
    <line x1="168" y1="46" x2="174" y2="62" stroke="${dark}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="164" cy="58" r="7" fill="#F2F4F7"/><path d="M158 57 h11" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>
    <path d="M118 58 Q124 44 132 46" fill="none" stroke="${dark}" stroke-width="3" opacity=".5"/>
    <path d="M246 100 h46 v-4 l-6 -10 h-6 l4 10 h-38 z" fill="${dark}"/>
    <text x="118" y="88" font-family="ui-rounded, system-ui, sans-serif" font-weight="800" font-size="17" fill="#fff">8</text>
    <circle cx="70" cy="90" r="22" fill="${dark}"/><circle cx="70" cy="90" r="11" fill="#9AA3B2"/><circle cx="70" cy="90" r="16" fill="none" stroke="${col}" stroke-width="2"/>
    <circle cx="226" cy="92" r="19" fill="${dark}"/><circle cx="226" cy="92" r="9.5" fill="#9AA3B2"/><circle cx="226" cy="92" r="14" fill="none" stroke="${col}" stroke-width="2"/>
  </g>`;
}
function ballArt() {
  // a tennis racket (head, open throat, grip) and a ball with its seam
  return `<g transform="translate(150 80) rotate(-32)">
    <defs><clipPath id="rh"><ellipse cx="0" cy="-22" rx="38" ry="48"/></clipPath></defs>
    <g clip-path="url(#rh)" stroke="rgba(255,255,255,.6)" stroke-width="1.6">
      ${[-30, -20, -10, 0, 10, 20, 30].map(x => `<line x1="${x}" y1="-72" x2="${x}" y2="28"/>`).join('')}
      ${[-60, -48, -36, -24, -12, 0, 12].map(y => `<line x1="-40" y1="${y}" x2="40" y2="${y}"/>`).join('')}</g>
    <ellipse cx="0" cy="-22" rx="38" ry="48" fill="none" stroke="#fff" stroke-width="7"/>
    <path d="M-18 21 L-6 46 L6 46 L18 21" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="-7" y="42" width="14" height="58" rx="6" fill="#1C2230"/>
    ${[52, 62, 72, 82].map(y => `<line x1="-7" y1="${y}" x2="7" y2="${y + 6}" stroke="#3A4252" stroke-width="2"/>`).join('')}
  </g>
  <g transform="translate(232 108)"><circle r="17" fill="#D7F04A"/><path d="M-15 -8 Q0 -2 -3 15 M15 8 Q0 2 3 -15" stroke="#fff" stroke-width="2.6" fill="none"/></g>`;
}
function planeArt() {
  // airliner from the side, nose to the right: wings and tail swept back toward the tail
  return `<g transform="translate(14 22)">
    <path d="M44 56 L22 10 Q20 4 28 4 L40 4 Q46 4 50 10 L84 56 Z" fill="#F2A93B"/>
    <path d="M30 70 L6 82 Q2 85 8 86 L24 86 L60 72 Z" fill="#D5DBE5"/>
    <path d="M30 54 Q30 52 40 52 L230 52 Q262 52 276 62 Q282 68 276 74 Q262 82 230 82 L40 82 Q24 82 22 70 Q22 60 30 54 Z" fill="#F4F6FA"/>
    <path d="M30 74 L276 74 Q264 82 230 82 L40 82 Q26 82 23 74 Z" fill="#DDE3EC"/>
    <path d="M250 58 Q262 58 270 64 L252 64 Z" fill="#1C2230" opacity=".85"/>
    ${[70, 86, 102, 118, 134, 150, 166, 182, 198, 214, 230].map(x => `<rect x="${x}" y="61" width="7" height="8" rx="2.5" fill="#2A4E8C"/>`).join('')}
    <path d="M178 78 L150 78 L96 120 Q92 124 98 124 L114 124 Z" fill="#C9D1DD"/>
    <rect x="140" y="90" width="40" height="15" rx="7.5" fill="#9AA5B5"/><rect x="174" y="92" width="7" height="11" rx="2" fill="#5E6878"/>
  </g>`;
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
        ${pic(e.w) ? `<span class="epic" aria-hidden="true">${pic(e.w)}</span>` : ''}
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
const pic = w => (window.PICS || {})[w] || '';
window.WF = { pic, $, $$, esc, shuffle, go, store, speak, toast, mine, artClass, exPlain, carArt, ready: () => READY, dict: () => DICT, by: () => BY, view };
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
document.addEventListener('DOMContentLoaded', route);
if (document.readyState !== 'loading') route();
