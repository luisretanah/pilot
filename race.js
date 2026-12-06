'use strict';
// Das Rennen: every right answer is a boost, a wrong one slows the car (it never crashes).
// Circuits are levels; a podium place unlocks the next one. Missed words come back in the
// Boxenstopp right after the race and again in later races.
(() => {
const { $, $$, esc, shuffle, go, store, speak, toast, mine, artClass, carArt, view } = window.WF;

const CIRCUITS = [
  { id: 'guatemala', name: 'Guatemala', flag: '🇬🇹', what: 'der, die oder das?', kinds: ['art'], lv: [1], diff: 1,
    pts: [[.14, .5], [.2, .2], [.5, .12], [.8, .2], [.86, .5], [.8, .8], [.5, .88], [.2, .8]] },
  { id: 'mexiko', name: 'Mexiko', flag: '🇲🇽', what: 'Wie heißt die Mehrzahl?', kinds: ['pl'], lv: [1, 2], diff: 1,
    pts: [[.12, .55], [.18, .2], [.45, .15], [.6, .36], [.85, .2], [.9, .6], [.7, .88], [.35, .85]] },
  { id: 'monaco', name: 'Monaco', flag: '🇲🇨', what: 'Groß oder klein?', kinds: ['gk'], lv: [1, 2], diff: 1.01,
    pts: [[.1, .7], [.14, .25], [.35, .14], [.46, .4], [.6, .15], [.88, .25], [.85, .55], [.65, .6], [.76, .86], [.35, .88]] },
  { id: 'monza', name: 'Monza', flag: '🇮🇹', what: 'Alles gemischt', kinds: ['art', 'pl', 'gk'], lv: [2], diff: 1.02,
    pts: [[.08, .5], [.12, .2], [.5, .12], [.88, .18], [.92, .45], [.8, .6], [.9, .82], [.5, .88], [.15, .82]] },
  { id: 'silverstone', name: 'Silverstone', flag: '🇬🇧', what: 'Wörter aus Mathe und Sachunterricht', kinds: ['art', 'pl', 'gk'], lv: [2], topics: ['mathe', 'sache', 'aufgabe'], diff: 1.03,
    pts: [[.1, .6], [.2, .25], [.4, .3], [.5, .12], [.8, .15], [.9, .4], [.7, .5], [.86, .8], [.45, .86], [.3, .7]] },
  { id: 'suzuka', name: 'Suzuka', flag: '🇯🇵', what: 'Die schwersten Wörter', kinds: ['art', 'pl', 'gk'], lv: [2, 3], diff: 1.04,
    pts: [[.1, .4], [.25, .15], [.5, .25], [.7, .12], [.92, .3], [.8, .55], [.9, .8], [.6, .88], [.45, .65], [.25, .86], [.08, .7]] },
];
const COLORS = ['#E0483D', '#2C6BE0', '#F2A93B', '#2E9B5A', '#8E5BD9', '#111827'];
// Rivals by slot: the first is the fastest. Names only (no photos, no team logos): a family fan game.
const SLOT = [{ col: '#FF8000', f: 1.06 }, { col: '#2742A8', f: .98 }, { col: '#0F9D58', f: .90 }];
const DRIVERS = {
  guatemala: ['Alonso', 'Hülkenberg', 'Albon'], mexiko: ['Leclerc', 'Russell', 'Gasly'], monaco: ['Hamilton', 'Piastri', 'Sainz'],
  monza: ['Verstappen', 'Leclerc', 'Antonelli'], silverstone: ['Norris', 'Hamilton', 'Russell'], suzuka: ['Verstappen', 'Norris', 'Piastri'],
};
const Q = 12, RIGHT = 1.12, WRONG = .72;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- questions ----------
const D = () => window.WF.dict();
const uml = w => { const m = w.match(/^(.*?)(au|a|o|u)([^aeiouäöü]*)$/i); return m ? m[1] + ({ au: 'äu', a: 'ä', o: 'ö', u: 'ü', Au: 'Äu', A: 'Ä', O: 'Ö', U: 'Ü' }[m[2]]) + m[3] : w; };
function plOptions(e) {
  const w = e.w;
  const c = w.endsWith('e') ? [w + 'n', w + 's', w, w + 'r']
    : /(el|er|en)$/.test(w) ? [w, w + 'n', w + 's', uml(w), w + 'e']
    : [w + 'e', w + 'en', w + 'er', w + 's', uml(w) + 'e', uml(w) + 'er', w];
  return [e.pl, ...shuffle([...new Set(c)].filter(x => x !== e.pl)).slice(0, 2)];
}
const ENDINGS = [[/(chen|lein)$/, 'das', 'Wörter mit -chen und -lein sind immer das.'], [/(ung|heit|keit|schaft|ion|tät)$/, 'die', 'Wörter mit -ung, -heit, -keit, -schaft sind immer die.'], [/(ling|ismus)$/, 'der', 'Wörter mit -ling sind immer der.']];
function gkSentence(e) {
  const m = (e.x || '').match(/^(.*?)⟦(.+?)⟧(.*)$/);
  if (!m || !m[1].trim() || /[.!?:]\s*$/.test(m[1])) return null;
  return m;
}
function fits(e, c, kind) {
  if (!c.lv.includes(e.l) && !(c.topics && (e.t || []).some(t => c.topics.includes(t)))) return false;
  if (c.topics && !(e.t || []).some(t => c.topics.includes(t)) && Math.random() < .6) return false;
  if (kind === 'art') return e.p === 'n' && /^(der|die|das)$/.test(e.a) && e.w.length > 2;
  if (kind === 'pl') return e.p === 'n' && e.pl && e.pl !== '—' && !/\s/.test(e.pl) && e.a;
  if (kind === 'gk') return ['n', 'v', 'a'].includes(e.p) && gkSentence(e);
  return false;
}
function makeItem(e, kind) {
  if (kind === 'art') return { e, kind, prompt: 'der, die oder das?', big: e.w, opts: ['der', 'die', 'das'], ok: e.a };
  if (kind === 'pl') { const o = plOptions(e); return { e, kind, prompt: 'Wie heißt die Mehrzahl?', big: `${e.a} ${e.w}`, opts: shuffle(o.map(x => 'die ' + x)), ok: 'die ' + e.pl }; }
  const m = gkSentence(e);
  return { e, kind, prompt: 'Groß oder klein?', sentence: m, opts: ['groß', 'klein'], ok: /^[A-ZÄÖÜ]/.test(m[2]) ? 'groß' : 'klein' };
}
function buildRace(c) {
  const miss = store.get('miss', {}), my = new Set(mine());
  const items = [], used = new Set();
  for (let i = 0; i < Q; i++) {
    const kind = c.kinds[i % c.kinds.length];
    const pool = D().filter(e => !used.has(e.w) && fits(e, c, kind));
    // about a third from his own words and earlier mistakes, the rest new
    // the first circuits lean on words with a picture, so meaning comes with the word
    const pri = pool.filter(e => my.has(e.w) || miss[e.w + '|' + kind] || (c.lv[0] === 1 && window.WF.pic(e.w)));
    const pick = (pri.length && Math.random() < .35 ? pri : pool)[Math.floor(Math.random() * (pri.length && Math.random() < .35 ? pri : pool).length)];
    const e = pick || pool[0]; if (!e) continue;
    used.add(e.w); items.push(makeItem(e, kind));
  }
  return shuffle(items);
}

// ---------- track geometry ----------
function catmull(pts, steps = 40) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(k => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  return out;
}
function trackPath(pts) { const p = catmull(pts, 10); return 'M' + p.map(q => (q[0] * 100).toFixed(1) + ' ' + (q[1] * 70).toFixed(1)).join('L') + 'Z'; }

// ---------- sound (generated in the browser) ----------
let AC = null, engine = null;
const muted = () => !store.get('sound', false);
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(freq, dur, type = 'sine', vol = .12, when = 0, slide) {
  const a = ac(); if (!a || muted()) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when;
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
function whoosh() {
  const a = ac(); if (!a || muted()) return;
  const len = a.sampleRate * .5, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
  f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3000, t + .4);
  g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .5);
  s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start();
  tone(520, .18, 'triangle', .08, .05, 880);
}
const bonk = () => tone(220, .25, 'square', .05, 0, 120);
const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, 'triangle', .1, i * .14));
const beep = hi => tone(hi ? 880 : 440, hi ? .5 : .18, 'square', .06);
function engineOn() {
  const a = ac(); if (!a || muted() || engine) return;
  const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain();
  o.type = 'sawtooth'; o.frequency.value = 62; o2.type = 'square'; o2.frequency.value = 31;
  f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = .035;
  o.connect(f); o2.connect(f); f.connect(g).connect(a.destination); o.start(); o2.start();
  engine = { o, o2, g };
}
function engineRev(up) { if (!engine || !AC) return; const t = AC.currentTime; const f = up ? 120 : 48; engine.o.frequency.cancelScheduledValues(t); engine.o.frequency.setTargetAtTime(f, t, .08); engine.o.frequency.setTargetAtTime(66, t + .6, .4); }
function engineOff() { if (!engine) return; try { engine.g.gain.setTargetAtTime(0, AC.currentTime, .1); engine.o.stop(AC.currentTime + .5); engine.o2.stop(AC.currentTime + .5); } catch (e) {} engine = null; }

// ---------- circuit map ----------
const best = () => store.get('race', {});
function unlocked(i) { return i === 0 || (best()[CIRCUITS[i - 1].id] || 9) <= 3; }
const cup = p => p === 1 ? '🥇' : p === 2 ? '🥈' : p === 3 ? '🥉' : '';
function mapPage() {
  const b = best(), podiums = CIRCUITS.filter(c => (b[c.id] || 9) <= 3).length;
  const open = Math.min(COLORS.length, 1 + podiums), car = store.get('car', COLORS[0]);
  view.innerHTML = `
    <a class="back" href="#/">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>'}Spielen</a>
    <h1>Das Rennen</h1>
    <div class="card garage">
      <svg viewBox="0 0 300 130" class="garage-car" aria-hidden="true">${carArt(car)}</svg>
      <div><div class="lbl" style="margin:0 0 8px">Dein Auto</div>
      <div class="paints">${COLORS.map((c, i) => i < open
        ? `<button class="paint ${c === car ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Farbe ${i + 1}"></button>`
        : `<span class="paint locked" title="Hol dir einen Pokal">🔒</span>`).join('')}</div>
      <p class="hint">Jeder Pokal schenkt dir eine neue Farbe.</p></div>
    </div>
    <div class="lbl">Strecken</div>
    <div class="circuits">${CIRCUITS.map((c, i) => {
      const ok = unlocked(i);
      return `<a class="circuit ${ok ? '' : 'locked'}" ${ok ? `href="#/rennen/${c.id}"` : 'aria-disabled="true"'}>
        <svg viewBox="-4 -4 108 78" aria-hidden="true"><path d="${trackPath(c.pts)}" class="mini-track"/></svg>
        <div><b>${c.flag} ${c.name}</b><small>${ok ? `${c.what} · gegen ${DRIVERS[c.id].join(', ')}` : 'Erst einen Pokal auf der Strecke davor holen'}</small></div>
        <span class="cup">${ok ? cup(b[c.id]) : '🔒'}</span></a>`;
    }).join('')}</div>`;
  $$('.paint[data-c]').forEach(p => p.onclick = () => { store.set('car', p.dataset.c); mapPage(); });
}

// ---------- the race ----------
let raf = 0, alive = false;
window.stopRace = () => { alive = false; cancelAnimationFrame(raf); engineOff(); };
function racePage(id) {
  if (!id) return mapPage();
  const ci = CIRCUITS.findIndex(c => c.id === id);
  if (ci < 0 || !unlocked(ci)) return go('#/rennen');
  const c = CIRCUITS[ci];
  const items = buildRace(c);
  document.body.classList.add('racing'); view.classList.add('wide');
  view.innerHTML = `
    <div class="race">
      <div class="track-box">
        <canvas id="cv" aria-label="Rennstrecke ${esc(c.name)}"></canvas>
        <div class="hud">
          <button class="round hud-btn" id="quit" aria-label="Rennen beenden"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
          <div class="hud-pill" id="lap">Runde 1/2</div><div class="hud-pill" id="pos">Start</div>
          <button class="round hud-btn" id="mute" aria-label="Ton an oder aus">${muted() ? '🔇' : '🔊'}</button>
        </div>
        <div class="lights" id="lights" hidden><i></i><i></i><i></i></div>
      </div>
      <div class="qbox" id="qbox"></div>
    </div>`;
  $('#quit').onclick = () => go('#/rennen');
  $('#mute').onclick = ev => { store.set('sound', muted()); ev.currentTarget.textContent = muted() ? '🔇' : '🔊'; if (muted()) engineOff(); else if (alive) engineOn(); };

  // geometry
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const line = catmull(c.pts, 40);
  let W = 0, H = 0, P = [], L = 0, bg = null;
  function layout() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pad = Math.max(26, Math.min(W, H) * .07);
    P = line.map(([x, y]) => [pad + x * (W - 2 * pad), pad + y * (H - 2 * pad)]);
    const seg = []; L = 0;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push(L); L += d; }
    P.seg = seg;
    bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
    const g = bg.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dark = matchMedia('(prefers-color-scheme: dark)').matches;
    g.fillStyle = dark ? '#1E3B2A' : '#5FAE6E'; g.fillRect(0, 0, W, H);
    g.fillStyle = dark ? '#234430' : '#6BBA7A';
    for (let y = 0; y < H; y += 28) g.fillRect(0, y, W, 14);
    const tw = Math.max(20, Math.min(W, H) * .075);
    const path = () => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
    g.lineJoin = 'round'; g.lineCap = 'round';
    path(); g.strokeStyle = '#fff'; g.lineWidth = tw + 8; g.stroke();
    path(); g.setLineDash([10, 10]); g.strokeStyle = '#E0483D'; g.lineWidth = tw + 8; g.stroke(); g.setLineDash([]);
    path(); g.strokeStyle = dark ? '#2B303A' : '#3A3F4A'; g.lineWidth = tw; g.stroke();
    path(); g.setLineDash([8, 12]); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke(); g.setLineDash([]);
    // scenery: trees and bushes away from the track, a grandstand along the start straight
    const near = (x, y, d) => P.some(([px, py]) => Math.hypot(px - x, py - y) < d);
    let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W, y = rnd() * H, r = (6 + rnd() * 7) * Math.max(.7, tw / 30);
      if (near(x, y, tw * .9 + r)) continue;
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(x + r * .25, y + r * .3, r, 0, 7); g.fill();
      g.fillStyle = dark ? '#1F4A2B' : '#2F7D45'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = dark ? '#2A5C37' : '#43A05C'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .55, 0, 7); g.fill();
    }
    {
      // grandstand beside the start straight, on the outside of the track
      const cx = P.reduce((t, q) => t + q[0], 0) / P.length, cy = P.reduce((t, q) => t + q[1], 0) / P.length;
      // follow the start straight until the track starts to bend
      const a = P[2], a0 = Math.atan2(P[6][1] - a[1], P[6][0] - a[0]); let j = 8;
      while (j < P.length / 3 && Math.abs(((Math.atan2(P[j][1] - P[j - 4][1], P[j][0] - P[j - 4][0]) - a0 + 9.42) % 6.28) - 3.14) < .2) j++;
      const b = P[j - 2], ang2 = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const nx = -Math.sin(ang2), ny = Math.cos(ang2), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const side = Math.hypot(mx + nx * 10 - cx, my + ny * 10 - cy) > Math.hypot(mx - nx * 10 - cx, my - ny * 10 - cy) ? 1 : -1;
      const len = Math.min(tw * 7, Math.hypot(b[0] - a[0], b[1] - a[1]) * .92), dep = tw * .62, off = tw * .5 + 6 + dep / 2;
      g.save(); g.translate(mx + nx * side * off, my + ny * side * off); g.rotate(ang2);
      g.fillStyle = '#C9CFD8'; g.fillRect(-len / 2, -dep / 2, len, dep);
      const cols = ['#E0483D', '#2C6BE0', '#F2A93B', '#fff', '#2E9B5A', '#1C2230'];
      for (let x = -len / 2 + 3; x < len / 2 - 2; x += 4) for (let y = -dep / 2 + 3; y < dep / 2 - 2; y += 4) { g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.fillRect(x, y, 2.4, 2.4); }
      g.fillStyle = '#8C939E'; g.fillRect(-len / 2, side > 0 ? dep / 2 - 2 : -dep / 2, len, 2);
      g.restore();
    }
    // checkered start line
    const [x0, y0] = P[0], [x1, y1] = P[2], ang = Math.atan2(y1 - y0, x1 - x0);
    g.save(); g.translate(x0, y0); g.rotate(ang);
    const sq = tw / 6;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; g.fillRect(j * sq - sq, -tw / 2 + i * sq, sq, sq); }
    g.restore();
    T.tw = tw;
  }
  const T = { tw: 24 };
  function at(d) {
    d = ((d % L) + L) % L;
    let lo = 0, hi = P.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P.seg[m] <= d) lo = m; else hi = m - 1; }
    const a = P[lo], b = P[(lo + 1) % P.length], segLen = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = (d - P.seg[lo]) / segLen;
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  function drawCar(x, y, ang, col, me) {
    // F1 car from above, nose forward: wide front wing, narrow nose, open wheels, sidepods, halo, rear wing
    const s = T.tw / 26;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(-13, -6, 28, 13);
    ctx.fillStyle = '#14171D';
    [[6, -7.5, 5, 3], [6, 4.5, 5, 3], [-9, -8.5, 6, 3.6], [-9, 4.9, 6, 3.6]].forEach(([a, b, w, h]) => ctx.fillRect(a, b, w, h));
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(15, -1); ctx.lineTo(15, 1); ctx.lineTo(4, 2); ctx.lineTo(1, 4.5); ctx.lineTo(-7, 4.5); ctx.lineTo(-11, 2); ctx.lineTo(-11, -2); ctx.lineTo(-7, -4.5); ctx.lineTo(1, -4.5); ctx.lineTo(4, -2); ctx.closePath(); ctx.fill();
    ctx.fillRect(12, -6.5, 2.5, 13);   // front wing
    ctx.fillStyle = '#14171D'; ctx.fillRect(-13.5, -5.5, 2.5, 11);   // rear wing
    ctx.fillStyle = '#F2F4F7'; ctx.beginPath(); ctx.arc(-1, 0, 1.9, 0, 7); ctx.fill();   // helmet
    ctx.strokeStyle = '#14171D'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(-1, 0, 3.2, -1.2, 1.2); ctx.stroke();   // halo
    if (me) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(15, -1); ctx.lineTo(4, -2); ctx.lineTo(1, -4.5); ctx.lineTo(-7, -4.5); ctx.lineTo(-11, -2); ctx.lineTo(-11, 2); ctx.lineTo(-7, 4.5); ctx.lineTo(1, 4.5); ctx.lineTo(4, 2); ctx.lineTo(15, 1); ctx.closePath(); ctx.stroke(); }
    ctx.restore();
  }


  // race state: progress in "steps"; the player's perfect race is RIGHT*Q steps = 2 laps
  const myCol = store.get('car', COLORS[0]);
  const cars = [{ me: true, col: myCol, name: 'Du', target: 0, shown: 0, lane: 0 },
    ...SLOT.map((r, i) => ({ col: r.col, name: DRIVERS[c.id][i], f: r.f * c.diff, target: -.18 * (i + 1), shown: -.18 * (i + 1), lane: i + 1 }))];
  const steps = RIGHT * Q;
  let drift = 0, last = 0, qi = 0, finished = false;
  const misses = [];
  const rank = () => [...cars].sort((a, b) => b.target - a.target).findIndex(x => x.me) + 1;
  function frame(t) {
    if (!alive) return;
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (!finished && !reduce && started) drift += dt * L * .012;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 3.2);
    cars.forEach(car => car.shown += (car.target - car.shown) * k);
    ctx.clearRect(0, 0, W, H); ctx.drawImage(bg, 0, 0, W, H);
    const unit = 2 * L / steps;
    [...cars].sort((a, b) => a.me - b.me).forEach(car => {
      const p = at(car.shown * unit + drift), off = (car.lane - 1.5) * T.tw * .22;
      drawCar(p.x - Math.sin(p.ang) * off, p.y + Math.cos(p.ang) * off, p.ang, car.col, car.me);
    });
    const me = cars[0]; $('#lap').textContent = `Runde ${Math.min(2, 1 + Math.floor(me.shown / (steps / 2)))}/2`;
    raf = requestAnimationFrame(frame);
  }
  let started = false;
  const ro = new ResizeObserver(() => layout()); ro.observe(cv);
  layout(); alive = true; raf = requestAnimationFrame(frame);

  // start lights, then the first question
  function startScreen() {
    $('#qbox').innerHTML = `<div class="card qcard start">
      <div class="eyebrow">${c.flag} ${esc(c.name)}</div>
      <h2>${esc(c.what)}</h2>
      <p class="hint">Heute fährst du gegen ${DRIVERS[c.id].join(', ')}. Jede richtige Antwort macht dich schneller.</p>
      <button class="btn-go" id="go">Start</button></div>`;
    $('#go').onclick = () => {
      ac(); $('#go').disabled = true;
      const lights = $('#lights'); lights.hidden = false;
      const ls = $$('#lights i');
      ls.forEach((l, i) => setTimeout(() => { l.classList.add('on'); beep(false); }, 350 + i * 550));
      setTimeout(() => { ls.forEach(l => l.classList.add('go')); beep(true); started = true; engineOn(); ask(); }, 350 + 3 * 550 + 400);
      setTimeout(() => { lights.hidden = true; }, 350 + 3 * 550 + 1200);
    };
  }
  function ask() {
    const it = items[qi];
    if (!it) return finish();
    const q = it.kind === 'gk'
      ? `<p class="gk">${esc(it.sentence[1])}<b>${esc(it.sentence[2].toLowerCase())}</b>${esc(it.sentence[3])}</p>`
      : `${window.WF.pic(it.e.w) ? `<div class="qpic" aria-hidden="true">${window.WF.pic(it.e.w)}</div>` : ''}<div class="big ${it.kind === 'pl' ? artClass(it.e.a) : ''}">${esc(it.big)}</div>`;
    $('#qbox').innerHTML = `<div class="card qcard">
      <div class="eyebrow">${esc(it.prompt)}</div>${q}
      <div class="opts ${it.kind === 'art' ? 'arts' : ''}">${it.opts.map((o, i) => `<button class="opt ${it.kind === 'art' ? 'o-' + o : ''}" data-i="${i}">${esc(o)}</button>`).join('')}</div>
      <div id="fb" aria-live="polite"></div></div>`;
    $$('.opt').forEach(b => b.onclick = () => answer(it, it.opts[+b.dataset.i], b));
  }
  function explain(it) {
    const e = it.e;
    if (it.kind === 'art') { const r = ENDINGS.find(([re, a]) => re.test(e.w) && a === e.a); return `<b>${e.a} ${esc(e.w)}</b>${r ? `<br><span>${r[2]}</span>` : ''}`; }
    if (it.kind === 'pl') return `<b>${e.a} ${esc(e.w)}</b> → <b>die ${esc(e.pl)}</b>`;
    const m = it.sentence;
    return `${esc(m[1])}<b>${esc(m[2])}</b>${esc(m[3])}<br><span>${it.ok === 'groß' ? 'Das ist ein Nomen. Nomen schreibt man groß.' : 'Das ist kein Nomen. Darum schreibt man es klein.'}</span>`;
  }
  function answer(it, choice, btn) {
    $$('.opt').forEach(b => { b.disabled = true; if (it.opts[+b.dataset.i] === it.ok) b.classList.add('right'); });
    const ok = choice === it.ok;
    const missKey = it.e.w + '|' + it.kind, miss = store.get('miss', {});
    if (ok) { delete miss[missKey]; whoosh(); engineRev(true); }
    else { btn.classList.add('wrong'); miss[missKey] = 1; misses.push(it); bonk(); engineRev(false); }
    store.set('miss', miss);
    cars.forEach(car => car.target += car.me ? (ok ? RIGHT : WRONG) : car.f);
    const p = rank(); $('#pos').textContent = `Platz ${p}`;
    $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><div>${ok ? '<span class="fb-t">Richtig! Turbo!</span>' : '<span class="fb-t">Fast. So ist es richtig:</span>'}<p>${explain(it)}</p></div>
      <button class="btn-next" id="next">${qi + 1 < items.length ? 'Weiter' : 'Ins Ziel'}</button></div>`;
    $('#next').onclick = () => { qi++; ask(); };
    $('#next').focus({ preventScroll: true });
  }
  function finish() {
    finished = true;
    const place = rank();
    setTimeout(engineOff, 1200);
    $('#qbox').innerHTML = `<div class="card qcard flag"><div class="checker"></div><h2>Ziel!</h2></div>`;
    setTimeout(() => misses.length ? pitStop(place) : podium(place), 1600);
  }
  function pitStop(place) {
    let i = 0;
    const next = () => {
      const it = misses[i];
      if (!it) return podium(place);
      $('#qbox').innerHTML = `<div class="card qcard pit">
        <div class="eyebrow">🔧 Boxenstopp</div><p class="hint" style="margin-top:0">Repariere, was eben nicht geklappt hat.</p>
        ${it.kind === 'gk' ? `<p class="gk">${esc(it.sentence[1])}<b>${esc(it.sentence[2].toLowerCase())}</b>${esc(it.sentence[3])}</p>` : `<div class="big">${esc(it.big)}</div>`}
        <div class="opts ${it.kind === 'art' ? 'arts' : ''}">${it.opts.map((o, j) => `<button class="opt ${it.kind === 'art' ? 'o-' + o : ''}" data-i="${j}">${esc(o)}</button>`).join('')}</div>
        <div id="fb" aria-live="polite"></div></div>`;
      $$('.opt').forEach(b => b.onclick = () => {
        const ok = it.opts[+b.dataset.i] === it.ok;
        $$('.opt').forEach(x => { x.disabled = true; if (it.opts[+x.dataset.i] === it.ok) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong'); ok ? tone(660, .2, 'triangle', .08) : bonk();
        $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><div><span class="fb-t">${ok ? 'Repariert!' : 'Merk es dir so:'}</span><p>${explain(it)}</p></div><button class="btn-next" id="next">Weiter</button></div>`;
        $('#next').onclick = () => { i++; next(); };
      });
    };
    next();
  }
  function podium(place) {
    const b = best(), before = b[c.id] || 9, newBest = place < before;
    if (newBest) { b[c.id] = place; store.set('race', b); }
    const nextC = CIRCUITS[ci + 1], opened = place <= 3 && before > 3 && nextC;
    const order = [...cars].sort((a, b2) => b2.target - a.target);
    if (place <= 3) fanfare();
    $('#qbox').innerHTML = `<div class="card qcard result">
      <div class="trophy">${place <= 3 ? cup(place) : '🏁'}</div>
      <h2>${place === 1 ? `Du hast gewonnen, vor ${esc(order[1].name)}!` : place <= 3 ? `Platz ${place}! Ein Pokal für dich!` : `Platz ${place}`}</h2>
      <ol class="standings">${order.map(x => `<li class="${x.me ? 'me' : ''}"><i style="background:${x.col}"></i>${x.me ? 'Du' : x.name}</li>`).join('')}</ol>
      ${opened ? `<p class="unlock">Neue Strecke frei: ${nextC.flag} ${nextC.name}</p>` : place > 3 ? '<p class="hint">Mit einem Platz auf dem Podest geht es zur nächsten Strecke.</p>' : ''}
      <div class="res-btns">
        ${place <= 3 && nextC ? `<a class="btn-go" href="#/rennen/${nextC.id}">Nächste Strecke</a>` : `<button class="btn-go" id="again">Nochmal fahren</button>`}
        ${place <= 3 && nextC ? `<button class="btn-ghost" id="again">Nochmal fahren</button>` : ''}
        <a class="btn-ghost" href="#/rennen">Zu den Strecken</a>
      </div></div>`;
    $('#again').onclick = () => racePage(c.id);
  }
  startScreen();
}
window.racePage = racePage;
})();
