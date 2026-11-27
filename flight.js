'use strict';
// Der Flug: he chooses where to fly. Take-off: the tower gives an order in German and he carries it
// out on the instrument panel (reading exact instructions, like worksheet tasks). Landing: one right
// spelling per step down the glide path (Verlängern, Ableiten, ie or i, double consonants: the
// grade 3 spelling strategies). Difficulty follows his pilot rank, not the city. Every new city is a
// passport stamp, opens two more destinations and its "Wusstest du?" article from Klexikon.
(() => {
const { $, $$, esc, shuffle, go, store, speak, toast, view } = window.WF;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- cities (all with a Klexikon article) ----------
const CITIES = [
  ['gua', 'Guatemala-Stadt', '🇬🇹', 'Guatemala', 14.6, -90.5], ['mex', 'Mexiko-Stadt', '🇲🇽', 'Mexiko-Stadt', 19.4, -99.1],
  ['pan', 'Panama', '🇵🇦', 'Panama', 9.0, -79.5], ['hav', 'Havanna', '🇨🇺', 'Havanna', 23.1, -82.4], ['mia', 'Miami', '🇺🇸', 'Miami', 25.8, -80.2],
  ['bog', 'Bogotá', '🇨🇴', 'Bogotá', 4.7, -74.1], ['lax', 'Los Angeles', '🇺🇸', 'Los Angeles', 34.1, -118.2], ['nyc', 'New York', '🇺🇸', 'New York', 40.7, -74.0],
  ['yyz', 'Toronto', '🇨🇦', 'Toronto', 43.7, -79.4], ['sfo', 'San Francisco', '🇺🇸', 'San Francisco', 37.8, -122.4], ['rio', 'Rio de Janeiro', '🇧🇷', 'Rio de Janeiro', -22.9, -43.2],
  ['bue', 'Buenos Aires', '🇦🇷', 'Buenos Aires', -34.6, -58.4], ['mad', 'Madrid', '🇪🇸', 'Madrid', 40.4, -3.7], ['lis', 'Lissabon', '🇵🇹', 'Lissabon', 38.7, -9.1],
  ['bcn', 'Barcelona', '🇪🇸', 'Barcelona', 41.4, 2.2], ['lon', 'London', '🇬🇧', 'London', 51.5, -0.1], ['par', 'Paris', '🇫🇷', 'Paris', 48.9, 2.35],
  ['ams', 'Amsterdam', '🇳🇱', 'Amsterdam', 52.4, 4.9], ['ber', 'Berlin', '🇩🇪', 'Berlin', 52.5, 13.4], ['ham', 'Hamburg', '🇩🇪', 'Hamburg', 53.6, 10.0],
  ['muc', 'München', '🇩🇪', 'München', 48.1, 11.6], ['zrh', 'Zürich', '🇨🇭', 'Zürich (Stadt)', 47.4, 8.5], ['vie', 'Wien', '🇦🇹', 'Wien', 48.2, 16.4],
  ['rom', 'Rom', '🇮🇹', 'Rom', 41.9, 12.5], ['cph', 'Kopenhagen', '🇩🇰', 'Kopenhagen', 55.7, 12.6], ['ath', 'Athen', '🇬🇷', 'Athen', 38.0, 23.7],
  ['cai', 'Kairo', '🇪🇬', 'Kairo', 30.0, 31.2], ['cpt', 'Kapstadt', '🇿🇦', 'Kapstadt', -33.9, 18.4], ['dxb', 'Dubai', '🇦🇪', 'Dubai', 25.2, 55.3],
  ['del', 'Delhi', '🇮🇳', 'Delhi', 28.6, 77.2], ['sin', 'Singapur', '🇸🇬', 'Singapur', 1.35, 103.8], ['pek', 'Peking', '🇨🇳', 'Peking', 39.9, 116.4],
  ['tyo', 'Tokio', '🇯🇵', 'Tokio', 35.7, 139.7], ['syd', 'Sydney', '🇦🇺', 'Sydney', -33.9, 151.2],
  ['vlc', 'Valencia', '🇪🇸', 'Valencia', 39.5, -0.4], ['buh', 'Bukarest', '🇷🇴', 'Bukarest', 44.4, 26.1],
  ['fdh', 'Friedrichshafen', '🇩🇪', 'Bodensee', 47.65, 9.48], ['kon', 'Konstanz', '🇩🇪', 'Konstanz', 47.66, 9.18],
  ['vce', 'Venedig', '🇮🇹', 'Venedig', 45.44, 12.33], ['ist', 'Istanbul', '🇹🇷', 'Istanbul', 41.0, 28.98],
  ['prg', 'Prag', '🇨🇿', 'Prag', 50.08, 14.44], ['hkg', 'Hongkong', '🇭🇰', 'Hongkong', 22.3, 114.17],
].map(([id, name, flag, klex, lat, lon]) => ({ id, name, flag, klex, lat, lon }));
const CITY = Object.fromEntries(CITIES.map(c => [c.id, c]));
const km = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const BY_DIST = CITIES.filter(c => c.id !== 'gua').sort((a, b) => km(CITY.gua, a) - km(CITY.gua, b)).map(c => c.id);

// open from the very first flight, besides the nearest three (Luis's choice, 2026-11-27)
const START = ['bue', 'mia', 'ber', 'vlc', 'buh', 'nyc', 'fdh', 'kon'];
const S = () => { const s = store.get('fl', { at: 'gua', visited: ['gua'], flights: 0, open: BY_DIST.slice(0, 3) }); START.forEach(id => s.open.includes(id) || s.open.push(id)); return s; };
const save = s => store.set('fl', s);
const RANKS = [[0, 'Flugschüler'], [2, 'Copilot'], [4, 'Pilot'], [7, 'Kapitän'], [11, 'Chefpilot']];
const tierOf = n => RANKS.filter(r => n >= r[0]).length - 1;
const rankName = n => RANKS[tierOf(n)][1];

// ---------- tower orders ----------
// a task: text + steps (each step: requirements that may be done in any order) + optional phase
const T = (text, steps, phase) => ({ text, steps: steps.map(s => s.split(' ')), phase });
const pick = a => a[Math.floor(Math.random() * a.length)];
function takeoff(tier) {
  const LR = Math.random() < .5;
  const sets = [
    () => [pick([T('Schalte die Lichter ein.', ['lights:1']), T('Schalte das Anschnallzeichen ein.', ['belt:1'])]),
      T('Starte den linken Motor.', ['engL:1']), T('Starte den rechten Motor.', ['engR:1']),
      T('Schiebe den Schub auf Voll.', ['thrust:2'], 'roll'), T('Fahre das Fahrwerk ein.', ['gear:up'], 'air')],
    () => [T('Schalte zuerst die Lichter ein, dann das Anschnallzeichen.', ['lights:1', 'belt:1']),
      T('Starte den linken Motor und dann den rechten.', ['engL:1', 'engR:1']),
      T('Stelle die Klappen auf 1.', ['flaps:1']), T('Schub auf Voll!', ['thrust:2'], 'roll'),
      T('Fahre das Fahrwerk ein und stelle die Klappen auf 0.', ['gear:up', 'flaps:0'], 'air')],
    () => [T('Schalte das Anschnallzeichen ein, aber noch nicht die Lichter.', ['belt:1']),
      LR ? T('Starte zuerst den rechten Motor, dann den linken.', ['engR:1', 'engL:1']) : T('Starte zuerst den linken Motor, dann den rechten.', ['engL:1', 'engR:1']),
      T('Jetzt die Lichter an und die Klappen auf 1.', ['lights:1 flaps:1']), T('Schub auf Voll!', ['thrust:2'], 'roll'),
      T('Fahre das Fahrwerk ein.', ['gear:up'], 'air')],
    () => [T('Bevor du die Motoren startest, schalte das Anschnallzeichen ein.', ['belt:1', 'engL:1 engR:1']),
      T('Stelle die Klappen auf 1, nachdem du die Lichter eingeschaltet hast.', ['lights:1', 'flaps:1']),
      T('Schub auf Voll!', ['thrust:2'], 'roll'),
      T('Fahre das Fahrwerk ein, bevor du die Klappen auf 0 stellst.', ['gear:up', 'flaps:0'], 'air')],
    () => [T('Zuerst das Anschnallzeichen, dann die Lichter, zum Schluss die Klappen auf 2.', ['belt:1', 'lights:1', 'flaps:2']),
      LR ? T('Starte nur den rechten Motor.', ['engR:1']) : T('Starte nur den linken Motor.', ['engL:1']),
      LR ? T('Und jetzt den anderen Motor, also den linken.', ['engL:1']) : T('Und jetzt den anderen Motor, also den rechten.', ['engR:1']),
      T('Nachdem du die Klappen auf 1 gestellt hast, gib vollen Schub.', ['flaps:1', 'thrust:2'], 'roll'),
      T('Fahre das Fahrwerk ein und mach die Klappen ganz zu.', ['gear:up flaps:0'], 'air')],
  ];
  return sets[Math.min(tier, sets.length - 1)]();
}
function approach(tier) {
  return [[T('Schub auf Halb. Wir sinken.', ['thrust:1'])],
    [T('Schub auf Halb, dann das Fahrwerk ausfahren.', ['thrust:1', 'gear:down'])],
    [T('Fahre das Fahrwerk aus und stelle die Klappen auf 2.', ['gear:down flaps:2']), T('Schub auf Halb.', ['thrust:1'])],
    [T('Bevor du das Fahrwerk ausfährst, stell den Schub auf Halb.', ['thrust:1', 'gear:down']), T('Klappen auf 2.', ['flaps:2'])],
    [T('Zuerst Schub auf Halb, dann Klappen auf 2, zum Schluss das Fahrwerk aus.', ['thrust:1', 'flaps:2', 'gear:down'])],
  ][Math.min(tier, 4)].concat(tier === 0 ? [T('Fahre das Fahrwerk aus.', ['gear:down'])] : []);
}

// ---------- spelling questions for the landing ----------
const V = 'aeiouäöüy';
const D = () => window.WF.dict();
const norm = s => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');
const PAIR = { d: 't', t: 'd', b: 'p', p: 'b', g: 'k', k: 'g' };
function itemAus(e) { // Verlängern: Hund -> Hunde
  const w = e.w, last = w.slice(-1), prev = w.slice(-2, -1);
  if (!PAIR[last] || e.l > 2 || w.length < 3 || /\s|-/.test(w)) return null;
  if (!(V.includes(prev) || 'rln'.includes(prev))) return null;
  if ('gk'.includes(last) && prev === 'n') return null;
  let longer;
  if (e.p === 'n' && e.pl && norm(e.pl).startsWith(norm(w)) && e.pl.length > w.length) longer = `die ${e.pl}`;
  else if (e.p === 'a') longer = w + 'e';
  else return null;
  return { w, show: w.slice(0, -1), gap: last, opts: shuffle([last, PAIR[last]]), why: `Verlängern: ${longer}. Jetzt hörst du das ${last}.`, art: e.p === 'n' ? e.a : '' };
}
function itemAe(e) { // Ableiten: Baum -> Bäume
  if (e.p !== 'n' || !e.pl || e.l > 2) return null;
  const m = e.pl.match(/äu|ä/); if (!m || /ä/.test(e.w) || norm(e.pl).slice(0, m.index) !== norm(e.w).slice(0, m.index)) return null;
  const right = m[0], wrong = right === 'äu' ? 'eu' : 'e';
  return { w: 'die ' + e.pl, show: 'die ' + e.pl.slice(0, m.index), rest: e.pl.slice(m.index + right.length), gap: right, opts: shuffle([right, wrong]), why: `Ableiten: ${e.a} ${e.w}, also die ${e.pl}.` };
}
function itemIe(e) {
  const w = e.w; if (e.l > 2 || /\s|-/.test(w) || !['n', 'v', 'a'].includes(e.p)) return null;
  const i = w.toLowerCase().indexOf('ie');
  if (i >= 0 && !(e.s || '').includes('i-e')) return { w, show: w.slice(0, i), rest: w.slice(i + 2), gap: 'ie', opts: shuffle(['ie', 'i']), why: `Das i klingt lang. Darum schreibt man ie: ${w}.` };
  const m = w.toLowerCase().match(/^([^aeiouäöü]*)i([^aeiouäöüy]{2})/);
  if (m && !/ie|ei|ai/.test(w.toLowerCase().slice(0, m[0].length + 1)) && m[2] !== 'ch') {
    const k = m[1].length;
    return { w, show: w.slice(0, k), rest: w.slice(k + 1), gap: w[k] === 'I' ? 'I' : 'i', opts: shuffle(['i', 'ie']).map(o => w[k] === 'I' ? o[0].toUpperCase() + o.slice(1) : o), why: `Das i klingt kurz. Darum nur i: ${w}.` };
  }
  return null;
}
function itemDk(e) { // double consonant after a short vowel, single after a long one
  const w = e.w; if (e.l > 2 || /\s|-/.test(w) || !['n', 'v', 'a'].includes(e.p)) return null;
  const m = w.match(/^(.*?[aeiouäöü])(ll|mm|nn|pp|tt|ss|ff|rr)/);
  if (m && !/(au|ei|eu|ie|ai)$/.test(m[1].toLowerCase()) && m[1].length >= 1) {
    const vowel = m[1].slice(-1).toLowerCase(), cons = m[2];
    return { w, show: m[1], rest: w.slice(m[0].length), gap: cons, opts: shuffle([cons, cons[0]]), why: `Das ${vowel} ist kurz. Darum kommt danach ${cons}.` };
  }
  const sil = (e.s || '').split('-');
  if (sil.length >= 2 && /[aeiouäöü]$/.test(sil[0]) && !/(au|ei|eu|ie|ai|ah|eh|oh|uh)$/i.test(sil[0]) && /^[lmnptfr][aeiouäöü]/.test(sil[1])) {
    const vowel = sil[0].slice(-1).toLowerCase(), c = sil[1][0];
    return { w, show: sil[0], rest: sil.slice(1).join('').slice(1), gap: c, opts: shuffle([c, c + c]), why: `Das ${vowel} ist lang. Darum nur ein ${c}.` };
  }
  return null;
}
const MAKERS = [[itemAus], [itemAus, itemAe], [itemAus, itemAe, itemIe], [itemAus, itemAe, itemIe, itemDk], [itemAus, itemAe, itemIe, itemDk]];
function landingItems(tier, n) {
  const makers = MAKERS[Math.min(tier, 4)];
  const pools = makers.map(f => D().map(f).filter(Boolean));
  const miss = store.get('flmiss', {}), out = [], used = new Set();
  for (let i = 0; out.length < n && i < n * 6; i++) {
    const pool = pools[i % pools.length]; if (!pool.length) continue;
    const pri = pool.filter(x => miss[x.w]);
    const it = pick(pri.length && Math.random() < .35 ? pri : pool);
    if (used.has(it.w)) continue; used.add(it.w); out.push(it);
  }
  return out;
}

// ---------- sound ----------
let AC = null, jet = null;
const muted = () => store.get('mute', false);
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type = 'sine', v = .1, w = 0, slide) {
  const a = ac(); if (!a || muted()) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + w;
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05);
}
const ding = () => { tone(880, .25, 'sine', .08); tone(660, .35, 'sine', .08, .18); };
const click = () => tone(1400, .05, 'square', .04);
const nope = () => tone(220, .25, 'square', .05, 0, 140);
function jetLevel(level) { // 0 off, 1 idle, 2 half, 3 full
  const a = ac(); if (!a) return;
  if (muted() || !level) { if (jet) { jet.g.gain.setTargetAtTime(0, a.currentTime, .3); const j = jet; setTimeout(() => { try { j.src.stop(); } catch (e) {} }, 1500); jet = null; } return; }
  if (!jet) {
    const len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    src.buffer = buf; src.loop = true; f.type = 'lowpass'; f.frequency.value = 300; g.gain.value = 0;
    src.connect(f).connect(g).connect(a.destination); src.start(); jet = { src, f, g };
  }
  const t = a.currentTime;
  jet.f.frequency.setTargetAtTime([0, 350, 700, 1400][level], t, .6);
  jet.g.gain.setTargetAtTime([0, .05, .07, .1][level], t, .6);
}

// ---------- destination map ----------
function mapPage() {
  const s = S(), here = CITY[s.at];
  const dests = [...new Set([...s.open, ...s.visited])].filter(id => id !== s.at).map(id => CITY[id]).sort((a, b) => km(here, a) - km(here, b));
  view.innerHTML = `
    <a class="back" href="#/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>Spielen</a>
    <h1>Der Flug</h1>
    <div class="card pass">
      <div><div class="eyebrow">Dein Pilotenausweis</div><div class="rank">${rankName(s.flights)}</div>
      <p class="hint" style="margin-top:4px">Du bist in ${here.flag} ${esc(here.name)}.</p></div>
      <div class="stamps" aria-label="Stempel">${s.visited.map(id => `<span title="${esc(CITY[id].name)}">${CITY[id].flag}</span>`).join('')}</div>
    </div>
    <div class="lbl">Wohin fliegst du?</div>
    <div class="dests">${dests.map(c => `<a class="dest" href="#/flug/${c.id}"><span class="dflag">${c.flag}</span><b>${esc(c.name)}</b>${s.visited.includes(c.id) ? '<small>schon da gewesen</small>' : '<small class="new">neu</small>'}</a>`).join('')}</div>
    <p class="hint">Jede neue Stadt bringt dir einen Stempel und zwei neue Ziele.</p>`;
}

// ---------- the flight ----------
let raf = 0, alive = false;
window.stopFlight = () => { alive = false; cancelAnimationFrame(raf); jetLevel(0); };
const PANEL0 = { lights: 0, belt: 0, engL: 0, engR: 0, flaps: 0, thrust: 0, gear: 'down' };
function flightPage(dest) {
  if (!dest) return mapPage();
  const s = S(); const to = CITY[dest], from = CITY[s.at];
  if (!to || dest === s.at || !(s.open.includes(dest) || s.visited.includes(dest))) return go('#/flug');
  const tier = tierOf(s.flights);
  const tasks = takeoff(tier), appr = approach(tier);
  const STEPS = 8; const items = landingItems(tier, STEPS + 3);
  document.body.classList.add('racing'); view.classList.add('wide');
  view.innerHTML = `
    <div class="flight">
      <div class="track-box sky-box">
        <canvas id="cv" aria-label="Blick aus dem Cockpit"></canvas>
        <div class="hud">
          <button class="round hud-btn" id="quit" aria-label="Flug beenden"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
          <div class="hud-pill">${from.flag} → ${to.flag}</div><div class="hud-pill" id="alt" hidden></div>
          <button class="round hud-btn" id="mute" aria-label="Ton an oder aus">${muted() ? '🔇' : '🔊'}</button>
        </div>
        <div class="glide" id="glide" hidden><i id="gdot"></i></div>
      </div>
      <div class="cockpit">
        <div class="card tower" id="tower"></div>
        <div class="panel" id="panel">
          <button class="ctl" data-k="lights" data-v="1"><span class="lamp"></span>Lichter</button>
          <button class="ctl" data-k="belt" data-v="1"><span class="lamp"></span>Anschnallzeichen</button>
          <button class="ctl" data-k="engL" data-v="1"><span class="lamp"></span>Motor links</button>
          <button class="ctl" data-k="engR" data-v="1"><span class="lamp"></span>Motor rechts</button>
          <div class="seg-ctl" data-k="flaps"><span>Klappen</span><div><button data-v="0">0</button><button data-v="1">1</button><button data-v="2">2</button></div></div>
          <div class="seg-ctl" data-k="gear"><span>Fahrwerk</span><div><button data-v="up" aria-label="Fahrwerk einfahren">ein</button><button data-v="down" aria-label="Fahrwerk ausfahren">aus</button></div></div>
          <div class="seg-ctl wide-ctl" data-k="thrust"><span>Schub</span><div><button data-v="0">Leerlauf</button><button data-v="1">Halb</button><button data-v="2">Voll</button></div></div>
        </div>
      </div>
    </div>`;
  $('#quit').onclick = () => go('#/flug');
  $('#mute').onclick = ev => { store.set('mute', !muted()); ev.currentTarget.textContent = muted() ? '🔇' : '🔊'; jetLevel(muted() ? 0 : P.thrust ? P.thrust + 1 : (P.engL || P.engR ? 1 : 0)); };

  // ----- view -----
  const cv = $('#cv'), ctx = cv.getContext('2d');
  let W = 0, H = 0;
  const layout = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const ro = new ResizeObserver(layout); ro.observe(cv); layout();
  const V2 = { phase: 'ground', speed: 0, dist: 0, hy: .6, hyT: .6, rwy: 0, rwyT: 0, clouds: Array.from({ length: 9 }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() })), off: 0 };
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  function draw(dt) {
    const k = reduce ? 1 : 1 - Math.exp(-dt * 1.6);
    V2.hy += (V2.hyT - V2.hy) * k; V2.rwy += (V2.rwyT - V2.rwy) * k;
    const hy = H * V2.hy;
    const sky = ctx.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, dark ? '#0E2445' : '#4F8FDB'); sky.addColorStop(1, dark ? '#4B6A93' : '#BFD9F2');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hy + 1);
    const air = V2.phase === 'cruise' || V2.phase === 'climb';
    const grd = ctx.createLinearGradient(0, hy, 0, H);
    grd.addColorStop(0, air ? (dark ? '#2B4C5E' : '#7FA7A0') : (dark ? '#2C4A2F' : '#7DB36B')); grd.addColorStop(1, air ? (dark ? '#22403A' : '#5E8F6A') : (dark ? '#22381F' : '#4E8A43'));
    ctx.fillStyle = grd; ctx.fillRect(0, hy, W, H - hy);
    // runway: width grows with distance below the horizon, near end at rwy (1 = bottom of screen)
    if (V2.rwy > .01) {
      const yNear = hy + (H - hy) * V2.rwy * 1.05, wAt = y => (y - hy) * 1.15;
      ctx.fillStyle = dark ? '#35383F' : '#4A4E57';
      ctx.beginPath(); ctx.moveTo(W / 2 - wAt(hy + 2) / 2, hy + 2); ctx.lineTo(W / 2 + wAt(hy + 2) / 2, hy + 2); ctx.lineTo(W / 2 + wAt(yNear) / 2, yNear); ctx.lineTo(W / 2 - wAt(yNear) / 2, yNear); ctx.fill();
      V2.off = (V2.off + dt * V2.speed) % 1;
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 12; i++) {
        const sa = ((i + V2.off) / 12), sb = ((i + .45 + V2.off) / 12);
        const ya = hy + (yNear - hy) * sa ** 2.2, yb = hy + (yNear - hy) * Math.min(1, sb) ** 2.2;
        const wa = wAt(ya) * .025, wb = wAt(yb) * .025;
        ctx.beginPath(); ctx.moveTo(W / 2 - wa, ya); ctx.lineTo(W / 2 + wa, ya); ctx.lineTo(W / 2 + wb, yb); ctx.lineTo(W / 2 - wb, yb); ctx.fill();
      }
    }
    // clouds in the air
    if (air || V2.phase === 'approach') {
      ctx.fillStyle = dark ? 'rgba(220,230,245,.55)' : 'rgba(255,255,255,.85)';
      V2.clouds.forEach(c => {
        c.y += dt * (V2.phase === 'cruise' ? .08 : .05) * c.r; if (c.y > 1.1) { c.y = -.1; c.x = Math.random(); }
        const x = c.x * W, y = c.y * H, r = 26 * c.r * (.6 + c.y);
        ctx.beginPath(); ctx.ellipse(x, y, r * 1.8, r * .7, 0, 0, 7); ctx.ellipse(x + r * .8, y - r * .3, r, r * .6, 0, 0, 7); ctx.fill();
      });
    }
    // cockpit frame
    ctx.fillStyle = '#1B1F27';
    const f = Math.max(10, W * .025);
    ctx.fillRect(0, 0, W, f); ctx.fillRect(0, H - f * 1.6, W, f * 1.6); ctx.fillRect(0, 0, f, H); ctx.fillRect(W - f, 0, f, H);
    ctx.beginPath(); ctx.moveTo(W / 2 - f * .6, 0); ctx.lineTo(W / 2 + f * .6, 0); ctx.lineTo(W / 2 + f * .9, H); ctx.lineTo(W / 2 - f * .9, H); ctx.fill();
  }
  let last = 0;
  function frame(t) { if (!alive) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; ctx.clearRect(0, 0, W, H); draw(dt); raf = requestAnimationFrame(frame); }
  alive = true; V2.rwy = V2.rwyT = 1; raf = requestAnimationFrame(frame);

  // ----- panel -----
  const P = { ...PANEL0 };
  let task = null, stepI = 0, done = new Set(), mistakes = 0, panelOn = false, onTaskDone = null;
  function paint() {
    $$('.ctl').forEach(b => { const on = !!P[b.dataset.k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('.seg-ctl').forEach(g => $$('button', g).forEach(b => b.classList.toggle('on', String(P[g.dataset.k]) === b.dataset.v)));
    $('#panel').classList.toggle('off', !panelOn);
  }
  function need() { return task && panelOn && task.steps[stepI] ? task.steps[stepI].filter(r => !done.has(r)) : []; }
  window.FL = { need, state: () => ({ ...P }), phase: () => V2.phase };
  function act(k, v) {
    if (!panelOn || !task) return;
    const val = k === 'gear' ? v : (k === 'flaps' || k === 'thrust' ? +v : (P[k] ? 0 : 1));
    if ((k === 'engL' || k === 'engR') && P[k]) return; // a running engine stays on
    if (P[k] === val) return;
    const req = `${k}:${val}`;
    if (need().includes(req)) {
      P[k] = val; done.add(req); click(); paint();
      if (k.startsWith('eng')) jetLevel(1);
      if (k === 'thrust') jetLevel(val + 1);
      if (!need().length) { stepI++; done = new Set(); if (stepI >= task.steps.length) finishTask(); }
    } else {
      mistakes++; nope();
      const later = task.steps.slice(stepI + 1).some(st => st.includes(req));
      const msg = k === 'gear' && val === 'up' && V2.phase === 'ground' ? 'Halt! Am Boden bleibt das Fahrwerk draußen.' : later ? 'Halt! Das kommt später. Was sollst du zuerst machen?' : 'Halt! Lies noch einmal genau.';
      $('#twarn').textContent = msg; $('#twarn').hidden = false;
      $('#tower').classList.remove('shake'); void $('#tower').offsetWidth; $('#tower').classList.add('shake');
    }
  }
  $$('.ctl').forEach(b => b.onclick = () => act(b.dataset.k, b.dataset.v));
  $$('.seg-ctl button').forEach(b => b.onclick = () => act(b.closest('.seg-ctl').dataset.k, b.dataset.v));
  function say(t) { $('#tower').innerHTML = `<div class="tower-head"><span class="eyebrow">🎧 Tower</span><button class="round small" id="tsay" aria-label="Vorlesen">🔊</button></div><p class="order">${esc(t)}</p><p class="twarn" id="twarn" hidden></p>`; $('#tsay').onclick = () => speak(t); }
  function runTasks(list, then) {
    let i = 0;
    const next = () => {
      if (i >= list.length) { panelOn = false; paint(); return then(); }
      task = list[i++]; stepI = 0; done = new Set(); panelOn = true; paint(); ding(); say(task.text);
      onTaskDone = () => {
        const ph = task.phase;
        $('#tower').insertAdjacentHTML('beforeend', '<p class="ack">✓ Verstanden!</p>');
        panelOn = false; paint();
        if (ph === 'roll') return roll(next);
        setTimeout(next, 900);
      };
    };
    next();
  }
  function finishTask() { onTaskDone && onTaskDone(); }
  function roll(next) {
    V2.phase = 'roll'; say('Wir rollen! Gleich heben wir ab …');
    let sp = 0; const t0 = performance.now();
    const acc = setInterval(() => {
      if (!alive) return clearInterval(acc);
      sp = Math.min(6, sp + .25); V2.speed = sp;
      if (performance.now() - t0 > (reduce ? 300 : 2600)) {
        clearInterval(acc); V2.phase = 'climb'; V2.hyT = .88; V2.rwyT = 0; V2.speed = 0;
        say('Abgehoben! Du fliegst.'); tone(520, .6, 'triangle', .08, 0, 780);
        setTimeout(next, reduce ? 300 : 1800);
      }
    }, 100);
  }
  function cruise(then) {
    V2.phase = 'cruise'; V2.hyT = .7;
    say(`Reiseflug nach ${to.name}. Gleich beginnt der Landeanflug.`);
    setTimeout(() => { V2.phase = 'approach'; V2.hyT = .58; V2.rwyT = .08; then(); }, reduce ? 400 : 3200);
  }

  // ----- landing on the glide path -----
  function land() {
    let step = 0, extra = 0, i = 0;
    $('#panel').hidden = true; $('#alt').hidden = false; $('#glide').hidden = false;
    const setAlt = high => {
      $('#alt').textContent = `Höhe ${Math.max(0, (STEPS - step) * 100)} m`;
      V2.rwyT = .08 + .92 * (step / STEPS);
      $('#gdot').style.top = high ? '22%' : '50%';
    };
    setAlt(false);
    const ask = () => {
      if (step >= STEPS) return touchdown();
      const it = items[i++] || items[0];
      $('#tower').innerHTML = `<div class="tower-head"><span class="eyebrow">🛬 Landeanflug: Welche Buchstaben fehlen?</span></div>
        <p class="spell">${esc(it.show)}<span class="gapbox">?</span>${esc(it.rest || '')}</p>
        <div class="opts two">${it.opts.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
      $$('#tower .opt').forEach(b => b.onclick = () => {
        const ok = it.opts[+b.dataset.j] === it.gap, miss = store.get('flmiss', {});
        $$('#tower .opt').forEach(x => { x.disabled = true; if (it.opts[+x.dataset.j] === it.gap) x.classList.add('right'); });
        $('.gapbox').textContent = it.gap; $('.gapbox').classList.add('filled');
        if (ok) { delete miss[it.w]; step++; tone(700, .15, 'triangle', .07); setAlt(false); }
        else { b.classList.add('wrong'); miss[it.w] = 1; mistakes++; nope(); if (extra < 3) extra++; else step++; setAlt(true); }
        store.set('flmiss', miss);
        $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><div><span class="fb-t">${ok ? 'Richtig! Wir sinken.' : 'Zu hoch! So ist es richtig:'}</span><p>${esc(it.why)}</p></div><button class="btn-next" id="next">Weiter</button></div>`;
        $('#next').onclick = ask;
      });
    };
    ask();
  }
  function touchdown() {
    $('#glide').hidden = true; V2.rwyT = 1; V2.hyT = .6; V2.phase = 'ground'; V2.speed = 3;
    tone(90, .4, 'sine', .25); jetLevel(1);
    $('#tower').innerHTML = `<p class="order">Aufgesetzt! Willkommen in ${esc(to.name)}.</p>`;
    setTimeout(() => { V2.speed = 0; jetLevel(0); arrive(); }, reduce ? 300 : 1800);
  }
  function arrive() {
    const st = S(), first = !st.visited.includes(dest);
    st.flights++; st.at = dest;
    let opened = [];
    if (first) { st.visited.push(dest); opened = BY_DIST.filter(id => !st.open.includes(id)).slice(0, 2); st.open.push(...opened); }
    const rankUp = tierOf(st.flights) > tierOf(st.flights - 1);
    save(st);
    const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
    [523, 659, 784].forEach((f, j) => tone(f, .3, 'triangle', .08, j * .12));
    $('#panel').hidden = true;
    $('#tower').innerHTML = `<div class="arrive">
      <div class="stamp ${first ? 'new' : ''}"><span>${to.flag}</span><b>${esc(to.name)}</b></div>
      <div class="stars" aria-label="${stars} von 3 Sternen">${'★'.repeat(stars)}<span>${'★'.repeat(3 - stars)}</span></div>
      <h2>${first ? 'Neuer Stempel im Pass!' : 'Sicher gelandet!'}</h2>
      ${rankUp ? `<p class="unlock">Du bist jetzt ${rankName(st.flights)}!</p>` : ''}
      ${opened.length ? `<p class="hint">Neue Ziele: ${opened.map(id => CITY[id].flag + ' ' + esc(CITY[id].name)).join(', ')}</p>` : ''}
      <div id="wd"></div>
      <a class="btn-go" href="#/flug">Nächster Flug</a></div>`;
    wusstest(to);
  }
  async function wusstest(c) {
    try {
      const u = 'https://klexikon.zum.de/api.php?action=query&prop=extracts|pageimages&exintro=1&explaintext=1&redirects=1&piprop=thumbnail&pithumbsize=640&format=json&origin=*&titles=' + encodeURIComponent(c.klex);
      const p = Object.values((await (await fetch(u)).json()).query?.pages || {})[0];
      if (!p || !p.extract || !$('#wd')) return;
      const paras = p.extract.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 3);
      $('#wd').innerHTML = `<button class="more-btn" id="wdb">Wusstest du? Etwas über ${esc(c.name)}</button>`;
      $('#wdb').onclick = () => {
        $('#wd').innerHTML = `<div class="klex wd">${p.thumbnail ? `<img src="${esc(p.thumbnail.source)}" alt="" loading="lazy">` : ''}${paras.map(x => `<p>${esc(x)}</p>`).join('')}
          <button class="round" id="wds" aria-label="Vorlesen">🔊</button><small>Text aus dem Klexikon, dem Lexikon für Kinder (CC BY-SA)</small></div>`;
        $('#wds').onclick = () => speak(paras.join(' '));
      };
    } catch (e) { /* offline: no article */ }
  }

  // ----- start -----
  panelOn = false; paint();
  $('#tower').innerHTML = `<div class="eyebrow">${from.flag} ${esc(from.name)} → ${to.flag} ${esc(to.name)}</div>
    <h2 style="margin-top:6px">Bereit, ${rankName(s.flights)}?</h2>
    <p class="hint">Hör gut auf den Tower und mach genau, was er sagt. Bei der Landung brauchst du die richtigen Buchstaben.</p>
    <button class="btn-go" id="go">Ins Cockpit</button>`;
  $('#go').onclick = () => { ac(); runTasks(tasks, () => cruise(() => runTasks(appr, land))); };
}
window.flightPage = flightPage;
window.FLgen = { landingItems, takeoff, approach, tierOf }; // for tests
})();
