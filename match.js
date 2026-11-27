'use strict';
// Das Match: a rally, turn by turn, no clock. Every ball that comes over the net carries a word and
// he returns the matching one: a rhyme, the opposite, the group it belongs to, a word of its family.
// Real tennis scoring (15, 30, 40, Einstand, Vorteil), umpire calls in German, first to two games wins.
// Tournaments are levels against named players (names only, no photos or logos).
(() => {
const { $, $$, esc, shuffle, go, store, speak, view } = window.WF;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];

const CUPS = [
  { id: 'acapulco', city: 'Acapulco', flag: '🇲🇽', vs: 'Zverev', kinds: ['reim'], what: 'Was reimt sich?', court: '#3B6FB6', rally: [1], klex: 'Tennis' },
  { id: 'miami', city: 'Miami', flag: '🇺🇸', vs: 'Medvedev', kinds: ['gegen'], what: 'Was ist das Gegenteil?', court: '#3E8E7E', rally: [1, 1, 2], klex: 'Tennis' },
  { id: 'madrid', city: 'Madrid', flag: '🇪🇸', vs: 'Nadal', kinds: ['gruppe'], what: 'Was gehört zusammen?', court: '#C8693D', rally: [1, 2], klex: 'Rafael Nadal' },
  { id: 'paris', city: 'Paris', flag: '🇫🇷', vs: 'Djokovic', kinds: ['familie'], what: 'Welche Wörter sind eine Familie?', court: '#C8693D', rally: [1, 2], klex: 'Novak Djokovic' },
  { id: 'london', city: 'London', flag: '🇬🇧', vs: 'Sinner', kinds: ['reim', 'gegen', 'gruppe', 'familie'], what: 'Alles gemischt', court: '#4E9A4A', rally: [1, 2, 2], klex: 'Tennis' },
  { id: 'newyork', city: 'New York', flag: '🇺🇸', vs: 'Alcaraz', kinds: ['gegen', 'gruppe', 'familie', 'reim'], what: 'Alles gemischt, längere Ballwechsel', court: '#2F5DA8', rally: [2], klex: 'Tennis' },
  { id: 'basel', city: 'Basel', flag: '🇨🇭', vs: 'Federer', kinds: ['familie', 'gegen', 'gruppe', 'reim'], what: 'Das Finale gegen die Legende', court: '#5B4B8A', rally: [2, 2, 3], klex: 'Roger Federer' },
];
const RACKETS = ['#E0483D', '#2C6BE0', '#F2A93B', '#2E9B5A', '#8E5BD9', '#111827', '#EC4899', '#0EA5E9'];

// ---------- questions ----------
let M = null;
const loadM = () => M ? Promise.resolve(M) : fetch('match.json').then(r => r.json()).then(j => (M = j));
const D = () => window.WF.dict(), BY = () => window.WF.by();
const norm = w => w.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');
const stem = w => norm(w).slice(0, 4);
function q(kind) {
  if (kind === 'reim') {
    const g = pick(M.rhyme), [a, b] = shuffle(g);
    const others = shuffle(M.rhyme.filter(x => x !== g).flat()).slice(0, 2);
    return { key: 'r|' + a, ball: a, prompt: `Was reimt sich auf ${a}?`, opts: shuffle([b, ...others]), ok: b, why: `${a} und ${b} reimen sich.` };
  }
  if (kind === 'gegen') {
    const p = pick(M.opp), [a, b] = Math.random() < .5 ? p : [p[1], p[0]];
    const pos = (BY().get(b) || {}).p;
    const pool = M.opp.flat().filter(x => x !== a && x !== b && (BY().get(x) || {}).p === pos && !M.opp.some(o => o.includes(a) && o.includes(x)));
    return { key: 'g|' + a, ball: a, prompt: `Was ist das Gegenteil von ${a}?`, opts: shuffle([b, ...shuffle([...new Set(pool)]).slice(0, 2)]), ok: b, why: `Das Gegenteil von ${a} ist ${b}.` };
  }
  if (kind === 'gruppe') {
    const names = Object.keys(M.cat), k = pick(names), other = shuffle(names.filter(n => n !== k)).slice(0, 2);
    if (Math.random() < .5) {
      const w = pick(M.cat[k]);
      return { key: 'k|' + w, ball: k, prompt: `Was gehört zu ${k}?`, opts: shuffle([w, ...other.map(o => pick(M.cat[o]))]), ok: w, why: `${w} gehört zu ${k}.` };
    }
    const three = shuffle(M.cat[k]).slice(0, 3);
    return { key: 'k|' + k, ball: three.join(', '), prompt: `${three.join(', ')}: Wie heißt die Gruppe?`, opts: shuffle([k, ...other]), ok: k, why: `${three.slice(0, 2).join(', ')} und ${three[2]} sind ${k}.` };
  }
  // only family words that visibly share the stem (Blüte, blühen), so the link is one a child can see
  const kin = (a, b) => { const x = norm(a), y = norm(b); return x.includes(y.slice(0, 3)) || y.includes(x.slice(0, 3)); };
  const es = D().filter(e => e.l <= 2 && (e.f || []).some(f => !/\s/.test(f) && kin(e.w, f)));
  const e = pick(es), right = pick(e.f.filter(f => !/\s/.test(f) && kin(e.w, f))), fam = new Set([e.w, ...e.f].map(stem));
  const pos = (BY().get(right) || {}).p;
  const pool = D().filter(x => x.l <= 2 && ['n', 'v', 'a'].includes(x.p) && !fam.has(stem(x.w)) && (!pos || x.p === pos) && !(x.f || []).some(f => fam.has(stem(f))));
  const opts = [right, ...shuffle(pool).slice(0, 2).map(x => x.w)];
  return { key: 'f|' + e.w, ball: e.w, prompt: `Welches Wort gehört zur Familie von ${e.w}?`, opts: shuffle(opts), ok: right, why: `${e.w} und ${right} gehören zu einer Wortfamilie.` };
}
function nextQ(c, n) {
  const miss = store.get('mmiss', {});
  for (let t = 0; t < 8; t++) {
    const it = q(c.kinds[n % c.kinds.length]);
    if (Math.random() < .3 && !miss[it.key] && Object.keys(miss).length) continue;
    return it;
  }
  return q(c.kinds[n % c.kinds.length]);
}

// ---------- sound ----------
let AC = null;
const muted = () => store.get('mute', false);
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function noise(dur, freq, vol, q = 1) {
  const a = ac(); if (!a || muted()) return;
  const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start();
}
const pock = () => noise(.06, 1800, .5, 3);
const applause = () => { for (let i = 0; i < 6; i++) setTimeout(() => noise(.35, 1200 + Math.random() * 1500, .12, .7), i * 90); };
const groan = () => { const a = ac(); if (!a || muted()) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(150, t + .4); g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); o.connect(g).connect(a.destination); o.start(); o.stop(t + .5); };
const call = t => { if (!muted()) speak(t); };

// ---------- tournaments ----------
const best = () => store.get('cups', {});
const unlocked = i => i === 0 || !!best()[CUPS[i - 1].id];
function cupsPage() {
  const b = best(), won = CUPS.filter(c => b[c.id]).length, open = Math.min(RACKETS.length, 1 + won), rk = store.get('racket', RACKETS[0]);
  view.innerHTML = `
    <a class="back" href="#/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>Spielen</a>
    <h1>Das Match</h1>
    <div class="card garage">
      <svg viewBox="0 0 120 120" class="racket-art" aria-hidden="true">${racketArt(rk)}</svg>
      <div><div class="lbl" style="margin:0 0 8px">Dein Schläger</div>
      <div class="paints">${RACKETS.map((c, i) => i < open
        ? `<button class="paint ${c === rk ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="Farbe ${i + 1}"></button>`
        : '<span class="paint locked">🔒</span>').join('')}</div>
      <p class="hint">Jedes gewonnene Turnier schenkt dir eine neue Farbe.</p></div>
    </div>
    <div class="lbl">Turniere</div>
    <div class="circuits">${CUPS.map((c, i) => {
      const ok = unlocked(i);
      return `<a class="circuit ${ok ? '' : 'locked'}" ${ok ? `href="#/match/${c.id}"` : 'aria-disabled="true"'}>
        <span class="court-chip" style="background:${c.court}"><i></i></span>
        <div><b>${c.flag} ${c.city}</b><small>${ok ? `gegen ${c.vs} · ${c.what}` : 'Erst das Turnier davor gewinnen'}</small></div>
        <span class="cup">${ok ? (b[c.id] ? '🏆' : '') : '🔒'}</span></a>`;
    }).join('')}</div>`;
  $$('.paint[data-c]').forEach(p => p.onclick = () => { store.set('racket', p.dataset.c); cupsPage(); });
}
function racketArt(col) {
  return `<g transform="rotate(-35 60 60)"><ellipse cx="60" cy="42" rx="26" ry="32" fill="none" stroke="${col}" stroke-width="7"/>
    ${[-16, -8, 0, 8, 16].map(x => `<line x1="${60 + x}" y1="14" x2="${60 + x}" y2="70" stroke="#C9CED8" stroke-width="1.5"/>`).join('')}
    ${[24, 34, 44, 54, 64].map(y => `<line x1="36" y1="${y}" x2="84" y2="${y}" stroke="#C9CED8" stroke-width="1.5"/>`).join('')}
    <rect x="56" y="72" width="8" height="40" rx="4" fill="#1C2230"/></g><circle cx="96" cy="92" r="9" fill="#D7F04A"/>`;
}

// ---------- the match ----------
let raf = 0, alive = false;
window.stopMatch = () => { alive = false; cancelAnimationFrame(raf); };
const PTS = ['0', '15', '30', '40'];
const WORD = { 0: 'null', 1: 'fünfzehn', 2: 'dreißig', 3: 'vierzig' };
async function matchPage(id) {
  if (!id) return cupsPage();
  const ci = CUPS.findIndex(c => c.id === id);
  if (ci < 0 || !unlocked(ci)) return go('#/match');
  await loadM();
  const c = CUPS[ci];
  document.body.classList.add('racing'); view.classList.add('wide');
  view.innerHTML = `
    <div class="race">
      <div class="track-box court-box">
        <canvas id="cv" aria-label="Tennisplatz"></canvas>
        <div class="hud">
          <button class="round hud-btn" id="quit" aria-label="Match beenden"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
          <div class="board" id="board"></div>
          <button class="round hud-btn" id="mute" aria-label="Ton an oder aus">${muted() ? '🔇' : '🔊'}</button>
        </div>
        <div class="umpire" id="ump" hidden></div>
      </div>
      <div class="qbox" id="qbox"></div>
    </div>`;
  $('#quit').onclick = () => go('#/match');
  $('#mute').onclick = ev => { store.set('mute', !muted()); ev.currentTarget.textContent = muted() ? '🔇' : '🔊'; };

  // court drawing: seen from behind his baseline, opponent at the top
  const cv = $('#cv'), ctx = cv.getContext('2d'); let W = 0, H = 0;
  const layout = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  new ResizeObserver(layout).observe(cv); layout();
  const rk = store.get('racket', RACKETS[0]);
  // positions in court units: x -1..1 (sideline to sideline), y 0 (his baseline) .. 1 (opponent baseline)
  const S = { me: { x: 0 }, op: { x: 0 }, ball: null, label: '' };
  const proj = (x, y) => { const top = H * .3, bot = H * .9, yy = bot - (bot - top) * y, half = (W * .44) * (1 - .45 * y); return [W / 2 + x * half, yy, 1 - .45 * y]; };
  function draw() {
    ctx.fillStyle = shade(c.court, -18); ctx.fillRect(0, 0, W, H);
    const P = (x, y) => proj(x, y).slice(0, 2);
    ctx.fillStyle = c.court; ctx.beginPath(); [[-1.08, -.04], [1.08, -.04], [1.08, 1.04], [-1.08, 1.04]].forEach(([x, y], i) => { const [a, b] = P(x, y); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2;
    const line = (x1, y1, x2, y2) => { const [a, b] = P(x1, y1), [d, e] = P(x2, y2); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(d, e); ctx.stroke(); };
    line(-1, 0, 1, 0); line(-1, 1, 1, 1); line(-1, 0, -1, 1); line(1, 0, 1, 1); line(-.78, 0, -.78, 1); line(.78, 0, .78, 1);
    line(-.78, .25, .78, .25); line(-.78, .75, .78, .75); line(0, .25, 0, .75);
    // net
    const [nl, ny] = P(-1.1, .5), [nr] = P(1.1, .5);
    ctx.fillStyle = 'rgba(20,24,32,.55)'; ctx.fillRect(nl, ny - H * .05, nr - nl, H * .05);
    ctx.fillStyle = '#fff'; ctx.fillRect(nl, ny - H * .05, nr - nl, 3);
    player(S.op.x, 1.02, '#1C2230', '#C9CED8', true);
    player(S.me.x, -.06, rk, rk, false);
    if (S.ball) {
      const [bx, by, sc] = proj(S.ball.x, S.ball.y), h = S.ball.h * H * .18 * sc;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(bx, by, 7 * sc, 3 * sc, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#D7F04A'; ctx.beginPath(); ctx.arc(bx, by - h, 7 * sc + 1, 0, 7); ctx.fill();
      if (S.label) {
        ctx.font = `800 ${Math.round(15 + 4 * sc)}px ui-rounded, system-ui, sans-serif`;
        const tw = ctx.measureText(S.label).width, px = Math.min(W - tw / 2 - 14, Math.max(tw / 2 + 14, bx)), py = Math.max(30, Math.min(H - 70, by - h - 34));
        ctx.fillStyle = 'rgba(255,255,255,.95)'; roundRect(px - tw / 2 - 10, py - 18, tw + 20, 30, 15); ctx.fill();
        ctx.fillStyle = '#1C2230'; ctx.textAlign = 'center'; ctx.fillText(S.label, px, py + 3);
      }
    }
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function player(x, y, shirt, racket, far) {
    const [px, py, sc] = proj(x, y), s = (far ? 15 : 22) * sc + 4;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(px, py, s * .9, s * .3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = shirt; ctx.beginPath(); ctx.ellipse(px, py - s * 1.1, s * .55, s * .8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#E8C4A0'; ctx.beginPath(); ctx.arc(px, py - s * 2.1, s * .38, 0, 7); ctx.fill();
    ctx.strokeStyle = racket; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px + s * .9, py - s * 1.5, s * .32, s * .42, .4, 0, 7); ctx.stroke();
  }
  function shade(hex, p) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, v + p)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }
  let anim = null;
  function frame(t) {
    if (!alive) return;
    if (anim) {
      const k = Math.min(1, (t - anim.t0) / anim.dur);
      S.ball = { x: anim.x0 + (anim.x1 - anim.x0) * k, y: anim.y0 + (anim.y1 - anim.y0) * k, h: Math.sin(Math.PI * Math.min(1, k * 1.15)) * anim.arc + (k > .87 ? Math.sin(Math.PI * (k - .87) / .13) * .25 : 0) };
      const tgt = anim.y1 < .5 ? S.me : S.op; tgt.x += (anim.x1 - tgt.x) * .08;
      if (k >= 1) { const done = anim.done; anim = null; done && done(); }
    }
    ctx.clearRect(0, 0, W, H); draw(); raf = requestAnimationFrame(frame);
  }
  const fly = (toMe, label, done, out) => {
    const x0 = S.ball ? S.ball.x : (toMe ? S.op.x : S.me.x), x1 = out ? (Math.random() < .5 ? -1.25 : 1.25) : (Math.random() * 1.1 - .55);
    S.label = label; pock();
    anim = { t0: performance.now(), dur: reduce ? 200 : 1100, x0, x1, y0: toMe ? .98 : .03, y1: toMe ? (out ? -.15 : .03) : (out ? 1.15 : .98), arc: .9, done };
  };
  alive = true; raf = requestAnimationFrame(frame);

  // score
  const sc = { me: 0, op: 0, gMe: 0, gOp: 0, serveMe: true };
  let n = 0, wrongs = 0;
  const pointText = (a, b) => (a >= 3 && b >= 3) ? (a === b ? ['40', '40'] : a > b ? ['Vorteil', ''] : ['', 'Vorteil']) : [PTS[a], PTS[b]];
  function board() {
    const [pm, po] = pointText(sc.me, sc.op);
    $('#board').innerHTML = `<div class="brow ${sc.serveMe ? 'srv' : ''}"><span>Du</span><b>${sc.gMe}</b><em>${pm}</em></div><div class="brow ${sc.serveMe ? '' : 'srv'}"><span>${esc(c.vs)}</span><b>${sc.gOp}</b><em>${po}</em></div>`;
  }
  function umpire(text) { const u = $('#ump'); u.textContent = text; u.hidden = false; clearTimeout(u._t); u._t = setTimeout(() => (u.hidden = true), 2200); call(text); }
  function callScore() {
    const s = sc.serveMe ? [sc.me, sc.op] : [sc.op, sc.me], name = who => who ? 'für dich' : c.vs;
    if (s[0] >= 3 && s[1] >= 3) return sc.me === sc.op ? 'Einstand' : `Vorteil ${name(sc.me > sc.op)}`;
    return s[0] === s[1] ? `${WORD[s[0]][0].toUpperCase() + WORD[s[0]].slice(1)} beide` : `${WORD[s[0]][0].toUpperCase() + WORD[s[0]].slice(1)} ${WORD[s[1]]}`;
  }
  function point(meWon) {
    if (meWon) { sc.me++; applause(); } else { sc.op++; groan(); }
    const lead = sc.me - sc.op;
    if ((sc.me >= 4 || sc.op >= 4) && Math.abs(lead) >= 2) {
      if (lead > 0) sc.gMe++; else sc.gOp++;
      const meGame = lead > 0; sc.me = sc.op = 0; sc.serveMe = !sc.serveMe; board();
      if (sc.gMe === 2 || sc.gOp === 2) { umpire(sc.gMe === 2 ? 'Spiel, Satz und Sieg für dich!' : `Spiel, Satz und Sieg ${c.vs}`); return setTimeout(() => result(sc.gMe === 2), 1800); }
      umpire(meGame ? 'Spiel für dich' : `Spiel ${c.vs}`);
    } else { board(); umpire(callScore()); }
    setTimeout(rally, reduce ? 400 : 1500);
  }
  function rally() {
    S.ball = null; S.label = '';
    let left = pick(c.rally);
    const start = () => fly(true, '', ask);
    const ask = () => {
      const it = nextQ(c, n++);
      fly(true, it.ball, () => showQ(it));
      $('#qbox').innerHTML = '<div class="card qcard wait"><div class="eyebrow">Der Ball kommt …</div></div>';
    };
    const showQ = it => {
      window.MTcur = it; // for tests
      $('#qbox').innerHTML = `<div class="card qcard">
        <div class="eyebrow">${esc(c.vs)} spielt dir zu</div><p class="mq">${esc(it.prompt)}</p>
        <div class="opts">${it.opts.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div><div id="fb" aria-live="polite"></div></div>`;
      $$('.opt').forEach(b => b.onclick = () => {
        const ok = it.opts[+b.dataset.j] === it.ok, miss = store.get('mmiss', {});
        $$('.opt').forEach(x => { x.disabled = true; if (it.opts[+x.dataset.j] === it.ok) x.classList.add('right'); });
        if (ok) delete miss[it.key]; else { miss[it.key] = 1; b.classList.add('wrong'); wrongs++; }
        store.set('mmiss', miss);
        if (ok) {
          left--;
          const winner = left <= 0;
          $('#fb').innerHTML = `<div class="fb ok"><div><span class="fb-t">${winner ? 'Gewinnschlag!' : 'Gut zurückgespielt!'}</span><p>${esc(it.why)}</p></div></div>`;
          fly(false, it.ok, () => winner ? setTimeout(() => point(true), 300) : setTimeout(ask, 500), winner);
        } else {
          S.ball = { x: 0, y: .03, h: 0 }; fly(true, '', null, true);
          $('#fb').innerHTML = `<div class="fb no"><div><span class="fb-t">Daneben! So ist es richtig:</span><p>${esc(it.why)}</p></div><button class="btn-next" id="next">Weiter</button></div>`;
          $('#next').onclick = () => point(false);
        }
      });
    };
    sc.serveMe ? (S.ball = { x: S.me.x, y: .03, h: 0 }, fly(false, '', () => ask())) : start();
  }
  function result(won) {
    const b = best(), first = won && !b[c.id];
    if (won) { b[c.id] = 1; store.set('cups', b); applause(); setTimeout(applause, 500); }
    const nextC = CUPS[ci + 1];
    $('#qbox').innerHTML = `<div class="card qcard result">
      <div class="trophy">${won ? '🏆' : '🎾'}</div>
      <h2>${won ? `Du hast ${esc(c.vs)} besiegt!` : `${esc(c.vs)} hat diesmal gewonnen.`}</h2>
      <p class="hint">${won ? `Turniersieg in ${esc(c.city)}!` : 'Beim nächsten Mal schaffst du es. Jeder Ballwechsel macht dich besser.'}</p>
      ${first && nextC ? `<p class="unlock">Neues Turnier frei: ${nextC.flag} ${nextC.city} gegen ${nextC.vs}</p>` : ''}
      ${first ? '<p class="hint">Und eine neue Schlägerfarbe!</p>' : ''}
      <div id="wd"></div>
      <div class="res-btns">
        ${won && nextC ? `<a class="btn-go" href="#/match/${nextC.id}">Nächstes Turnier</a>` : `<button class="btn-go" id="again">Nochmal spielen</button>`}
        ${won && nextC ? '<button class="btn-ghost" id="again">Nochmal spielen</button>' : ''}
        <a class="btn-ghost" href="#/match">Zu den Turnieren</a>
      </div></div>`;
    $('#again').onclick = () => matchPage(c.id);
    if (won) wusstest(c);
  }
  async function wusstest(cup) {
    try {
      const u = 'https://klexikon.zum.de/api.php?action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&format=json&origin=*&titles=' + encodeURIComponent(cup.klex);
      const p = Object.values((await (await fetch(u)).json()).query?.pages || {})[0];
      if (!p || !p.extract || !$('#wd')) return;
      const paras = p.extract.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 3);
      $('#wd').innerHTML = `<button class="more-btn" id="wdb">Wusstest du? Etwas über ${esc(p.title)}</button>`;
      $('#wdb').onclick = () => {
        $('#wd').innerHTML = `<div class="klex wd">${paras.map(x => `<p>${esc(x)}</p>`).join('')}<button class="round" id="wds" aria-label="Vorlesen">🔊</button><small>Text aus dem Klexikon, dem Lexikon für Kinder (CC BY-SA)</small></div>`;
        $('#wds').onclick = () => speak(paras.join(' '));
      };
    } catch (e) { /* offline */ }
  }

  board();
  $('#qbox').innerHTML = `<div class="card qcard start">
    <div class="eyebrow">${c.flag} ${esc(c.city)}</div><h2>Du gegen ${esc(c.vs)}</h2>
    <p class="hint">${esc(c.what)} Jeder Ball bringt ein Wort. Spiel das passende Wort zurück. Wer zuerst zwei Spiele gewinnt, gewinnt das Match.</p>
    <button class="btn-go" id="go">Aufschlag</button></div>`;
  $('#go').onclick = () => { ac(); rally(); };
}
window.matchPage = matchPage;
window.MTgen = { q: k => q(k), load: loadM }; // for tests
})();
