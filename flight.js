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

// every city is earned: the nearest three to start, two more with each new city (Luis, 2026-11-27)
const S = () => {
  const s = store.get('fl', { at: 'gua', visited: ['gua'], flights: 0, open: BY_DIST.slice(0, 3), v: 2 });
  if (s.v !== 2) { s.open = BY_DIST.slice(0, 3 + 2 * (s.visited.length - 1)); s.v = 2; store.set('fl', s); }
  return s;
};
const save = s => store.set('fl', s);
const RANKS = [[0, 'Flugschüler'], [2, 'Copilot'], [4, 'Pilot'], [7, 'Kapitän'], [11, 'Chefpilot']];
const tierOf = n => RANKS.filter(r => n >= r[0]).length - 1;
const rankName = n => RANKS[tierOf(n)][1];
const nextRank = n => RANKS.find(r => r[0] > n);

// ---------- instruments: new ones arrive with each rank ----------
const INSTR = [
  { k: 'lights', type: 'switch', label: 'Lichter', tier: 0 },
  { k: 'belt', type: 'switch', label: 'Anschnallen', tier: 0 },
  { k: 'brake', type: 'switch', label: 'Parkbremse', tier: 1 },
  { k: 'wipers', type: 'switch', label: 'Wischer', tier: 2 },
  { k: 'deice', type: 'switch', label: 'Enteisung', tier: 3 },
  { k: 'doors', type: 'button', label: 'Türen zu', tier: 1 },
  { k: 'engL', type: 'button', label: 'Motor links', tier: 0 },
  { k: 'engR', type: 'button', label: 'Motor rechts', tier: 0 },
  { k: 'ap', type: 'button', label: 'Autopilot', tier: 2 },
  { k: 'pa', type: 'button', label: 'Durchsage', tier: 4 },
  { k: 'hdg', type: 'knob', label: 'Kurs', tier: 3 },
  { k: 'flaps', type: 'lever', label: 'Klappen', tier: 1, stops: [['2', '2'], ['1', '1'], ['0', '0']] },
  { k: 'thrust', type: 'lever', label: 'Schub', tier: 0, stops: [['2', 'Voll'], ['1', 'Halb'], ['0', 'Leerlauf']], big: true },
  { k: 'gear', type: 'gear', label: 'Fahrwerk', tier: 0 },
];
const NAMES = { lights: 'Lichter', belt: 'Anschnallzeichen', brake: 'Parkbremse', wipers: 'Scheibenwischer', deice: 'Enteisung', doors: 'Türen', ap: 'Autopilot', pa: 'Durchsage', hdg: 'Kursknopf', flaps: 'Klappen' };
const instrFor = tier => INSTR.filter(i => i.tier <= tier);

// ---------- tower orders: built fresh for every flight ----------
// Each action: requirement(s), several ways to say it (so the words change from flight to flight),
// a "du ..." clause for bevor, a perfect clause for nachdem, and a short form for "zuerst ..., dann ...".
const pick = a => a[Math.floor(Math.random() * a.length)];
const A = (req, imp, sub, perf, short) => ({ req, imp, sub, perf, short });
const ACT = {
  lights1: A('lights:1', ['Schalte die Lichter ein', 'Mach die Lichter an', 'Mach das Licht an'], 'die Lichter einschaltest', 'die Lichter eingeschaltet hast', 'die Lichter an'),
  lights0: A('lights:0', ['Mach die Lichter aus', 'Schalte das Licht aus'], 'die Lichter ausschaltest', 'die Lichter ausgeschaltet hast', 'die Lichter aus'),
  belt1: A('belt:1', ['Schalte das Anschnallzeichen ein', 'Mach das Anschnallzeichen an'], 'das Anschnallzeichen einschaltest', 'das Anschnallzeichen eingeschaltet hast', 'das Anschnallzeichen an'),
  belt0: A('belt:0', ['Mach das Anschnallzeichen aus', 'Schalte das Anschnallzeichen aus'], 'das Anschnallzeichen ausschaltest', 'das Anschnallzeichen ausgeschaltet hast', 'das Anschnallzeichen aus'),
  doors: A('doors:1', ['Schließ die Türen', 'Mach die Türen zu'], 'die Türen schließt', 'die Türen geschlossen hast', 'die Türen zu'),
  engL: A('engL:1', ['Starte den linken Motor', 'Lass den linken Motor an'], 'den linken Motor startest', 'den linken Motor gestartet hast', 'den linken Motor an'),
  engR: A('engR:1', ['Starte den rechten Motor', 'Lass den rechten Motor an'], 'den rechten Motor startest', 'den rechten Motor gestartet hast', 'den rechten Motor an'),
  engBoth: A('engL:1 engR:1', ['Starte beide Motoren', 'Lass beide Motoren an'], 'die Motoren startest', 'beide Motoren gestartet hast', 'beide Motoren an'),
  brake0: A('brake:0', ['Löse die Parkbremse', 'Mach die Parkbremse los'], 'die Parkbremse löst', 'die Parkbremse gelöst hast', 'die Parkbremse los'),
  flaps1: A('flaps:1', ['Stell die Klappen auf 1', 'Schieb den Klappenhebel auf 1'], 'die Klappen auf 1 stellst', 'die Klappen auf 1 gestellt hast', 'die Klappen auf 1'),
  flaps2: A('flaps:2', ['Stell die Klappen auf 2', 'Schieb den Klappenhebel auf 2'], 'die Klappen auf 2 stellst', 'die Klappen auf 2 gestellt hast', 'die Klappen auf 2'),
  flaps0: A('flaps:0', ['Stell die Klappen auf 0', 'Fahr die Klappen ganz ein'], 'die Klappen auf 0 stellst', 'die Klappen auf 0 gestellt hast', 'die Klappen auf 0'),
  thrust2: A('thrust:2', ['Schieb den Schubhebel ganz nach vorne', 'Gib vollen Schub', 'Stell den Schub auf Voll'], 'vollen Schub gibst', 'vollen Schub gegeben hast', 'vollen Schub'),
  thrust1: A('thrust:1', ['Zieh den Schubhebel auf Halb', 'Stell den Schub auf Halb'], 'den Schub auf Halb stellst', 'den Schub auf Halb gestellt hast', 'den Schub auf Halb'),
  gearUp: A('gear:up', ['Fahr das Fahrwerk ein', 'Hol das Fahrwerk ein'], 'das Fahrwerk einfährst', 'das Fahrwerk eingefahren hast', 'das Fahrwerk ein'),
  gearDown: A('gear:down', ['Fahr das Fahrwerk aus', 'Lass das Fahrwerk herunter'], 'das Fahrwerk ausfährst', 'das Fahrwerk ausgefahren hast', 'das Fahrwerk aus'),
  wipers1: A('wipers:1', ['Schalte die Scheibenwischer ein', 'Mach die Scheibenwischer an'], 'die Scheibenwischer einschaltest', 'die Scheibenwischer eingeschaltet hast', 'die Scheibenwischer an'),
  deice1: A('deice:1', ['Schalte die Enteisung ein', 'Mach die Enteisung an'], 'die Enteisung einschaltest', 'die Enteisung eingeschaltet hast', 'die Enteisung an'),
  ap1: A('ap:1', ['Schalte den Autopiloten ein', 'Drück auf Autopilot'], 'den Autopiloten einschaltest', 'den Autopiloten eingeschaltet hast', 'den Autopiloten an'),
  ap0: A('ap:0', ['Schalte den Autopiloten aus', 'Mach den Autopiloten aus'], 'den Autopiloten ausschaltest', 'den Autopiloten ausgeschaltet hast', 'den Autopiloten aus'),
  pa: A('pa:1', ['Mach eine Durchsage für die Gäste', 'Drück auf Durchsage'], 'die Durchsage machst', 'die Durchsage gemacht hast', 'die Durchsage'),
};
const TIMES = { 1: 'einmal', 2: 'zweimal', 3: 'dreimal' };
const hdgAct = (to, n, dir) => A('hdg:' + to, [`Dreh den Kurs ${TIMES[n]} nach ${dir}`, `Dreh den Kursknopf ${TIMES[n]} nach ${dir}`], `den Kurs ${TIMES[n]} nach ${dir} drehst`, `den Kurs ${TIMES[n]} nach ${dir} gedreht hast`, `den Kurs ${TIMES[n]} nach ${dir}`);
const low = s => s[0].toLowerCase() + s.slice(1);
const steps = list => list.map(a => a.req.split(' '));
// group actions into sentences that get harder with the rank
function sentences(list, tier, phase) {
  const out = []; let i = 0;
  while (i < list.length) {
    const a = list[i], b = list[i + 1], c = list[i + 2];
    const r = Math.random();
    if (tier >= 4 && b && c && r < .5) { out.push({ text: `Zuerst ${a.short}, dann ${b.short}, zum Schluss ${c.short}.`, steps: steps([a, b, c]), phase }); i += 3; continue; }
    if (tier >= 3 && b && r < .8) {
      out.push(Math.random() < .5
        ? { text: `Bevor du ${b.sub}, ${low(pick(a.imp))}.`, steps: steps([a, b]), phase }
        : { text: `Nachdem du ${a.perf}, ${low(pick(b.imp))}.`, steps: steps([a, b]), phase });
      i += 2; continue;
    }
    if (tier === 2 && b && r < .4) { out.push({ text: `Zuerst ${a.short}, dann ${b.short}.`, steps: steps([a, b]), phase }); i += 2; continue; }
    if (tier >= 1 && b && r < .85) { out.push({ text: `${pick(a.imp)}, dann ${low(pick(b.imp))}.`, steps: steps([a, b]), phase }); i += 2; continue; }
    out.push({ text: pick(a.imp) + '.', steps: steps([a]), phase }); i++;
  }
  return out;
}
// the whole flight plan: who says what, in which order, depending on rank and weather
function flightPlan(tier, wx, to) {
  const plan = { ground: [], climb: [], cruise: [], approach: [] };
  // on the ground
  const first = shuffle([ACT.belt1, ACT.lights1].concat(tier >= 1 ? [ACT.doors] : []));
  const eng = tier >= 1 && Math.random() < .5 ? [ACT.engBoth] : shuffle([ACT.engL, ACT.engR]);
  const ready = tier >= 1 ? shuffle([ACT.brake0, pick([ACT.flaps1, ACT.flaps2])]) : [];
  plan.ground = sentences([...first, ...eng, ...ready], tier);
  plan.ground.push({ text: pick(ACT.thrust2.imp) + '!', steps: steps([ACT.thrust2]), phase: 'roll' });
  // after take-off
  plan.climb = sentences([ACT.gearUp].concat(tier >= 1 ? [ACT.flaps0] : []), tier);
  // in the air: changes from flight to flight
  const cruise = []; let hdg = 0, ap = false, lights = true;
  if (tier >= 2) { cruise.push(ACT.ap1); ap = true; }
  if (tier >= 1 && Math.random() < .5) { cruise.push(ACT.lights0); lights = false; }
  if (tier >= 3) { const n = 1 + Math.floor(Math.random() * 3), dir = Math.random() < .5 ? 'rechts' : 'links'; hdg = dir === 'rechts' ? n : -n; cruise.push(hdgAct(hdg, n, dir)); }
  if (tier >= 4) cruise.push(ACT.pa);
  plan.cruise = sentences(cruise, tier, 'cruise');
  if (tier >= 2 && Math.random() < .6) plan.cruise.push({ pre: 'Achtung, es wackelt!', text: pick(['Schalte das Anschnallzeichen wieder ein.', 'Mach das Anschnallzeichen wieder an.']), steps: [['belt:1']], phase: 'cruise', turb: true, before: 'belt:0' });
  // the approach: weather at the destination decides part of it
  const appr = [];
  if (ap) appr.push(ACT.ap0);
  appr.push(ACT.thrust1);
  if (!lights) appr.push(ACT.lights1);
  if (wx.rain && tier >= 2) appr.push(ACT.wipers1);
  if (wx.cold && tier >= 3) appr.push(ACT.deice1);
  appr.push(ACT.gearDown);
  if (tier >= 1) appr.push(ACT.flaps2.req === 'flaps:2' ? ACT.flaps2 : ACT.flaps2);
  plan.approach = sentences(appr, tier, 'approach');
  const say = [];
  if (wx.rain) say.push(`In ${to.name} regnet es.`);
  if (wx.cold) say.push(`In ${to.name} ist es eiskalt.`);
  if (wx.night) say.push(`In ${to.name} ist es schon dunkel.`);
  if (plan.approach[0] && say.length) plan.approach[0].pre = say.join(' ');
  return plan;
}
// weather at the destination: cold far north or south, rain and night by chance
function weather(c) { return { rain: Math.random() < .4, cold: Math.abs(c.lat) > 47 && Math.random() < .7, night: Math.random() < .3 }; }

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
  return { w: 'die ' + e.pl, base: e.w, show: 'die ' + e.pl.slice(0, m.index), rest: e.pl.slice(m.index + right.length), gap: right, opts: shuffle([right, wrong]), why: `Ableiten: ${e.a} ${e.w}, also die ${e.pl}.` };
}
function itemIe(e) {
  const w = e.w; if (e.l > 2 || /\s|-/.test(w) || !['n', 'v', 'a'].includes(e.p)) return null;
  const i = w.toLowerCase().indexOf('ie');
  if (i >= 0 && !(e.s || '').includes('i-e')) return { w, show: w.slice(0, i), rest: w.slice(i + 2), gap: 'ie', opts: shuffle(['ie', 'i']), why: `Das i klingt lang. Darum schreibt man ie: ${w}.` };
  const m = w.toLowerCase().match(/^([^aeiouäöü]*)i([^aeiouäöüy]{2})/);
  if (m && m[1].length > 0 && !/ie|ei|ai/.test(w.toLowerCase().slice(0, m[0].length + 1)) && m[2] !== 'ch') {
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
// letters that sound alike or look alike: the gap can sit anywhere in the word
const LIKE = { b: 'pd', p: 'bt', d: 'tb', t: 'dk', g: 'kb', k: 'gt', f: 'vw', v: 'fw', w: 'vf', s: 'zß', z: 'sc', m: 'nl', n: 'ml', l: 'nr', r: 'ln', e: 'äi', ä: 'ea', a: 'äo', o: 'uö', u: 'oü', i: 'eü', ü: 'ui', ö: 'oe' };
const DIGRAPH = /(sch|ch|ck|tz|ie|ei|ai|au|äu|eu|ng|qu|ph|th|pf|sp|st)/gi;
function itemRand(e) {
  const w = e.w; if (e.l > 2 || /\s|-/.test(w) || w.length < 4 || !['n', 'v', 'a'].includes(e.p)) return null;
  const blocked = new Set(); let m; DIGRAPH.lastIndex = 0;
  while ((m = DIGRAPH.exec(w))) for (let i = m.index; i < m.index + m[0].length; i++) blocked.add(i);
  // not in a weak ending like -en, -er, -el (weinen, Lehrer): too easy and not what spelling practice is about
  const end = /(en|er|el|em)$/.test(w) ? w.length - 2 : w.length - 1;
  const spots = []; for (let i = 1; i < end; i++) if (!blocked.has(i) && LIKE[w[i]] && w[i] !== w[i - 1] && w[i] !== w[i + 1]) spots.push(i);
  if (!spots.length) return null;
  const i = pick(spots), c = w[i];
  const alts = [...LIKE[c]].filter(x => !window.WF.by().get(w.slice(0, i) + x + w.slice(i + 1)));
  if (alts.length < 1) return null;
  return { w, show: w.slice(0, i), rest: w.slice(i + 1), gap: c, opts: shuffle([c, ...shuffle(alts).slice(0, 2)]), why: `So schreibt man es: ${w}.` };
}
function itemCk(e) { // ck or k, tz or z: after a short vowel ck and tz
  const w = e.w; if (e.l > 2 || /\s|-/.test(w) || !['n', 'v', 'a'].includes(e.p)) return null;
  const m = w.match(/^(.*?[aeiouäöü])(ck|tz)/i);
  if (!m || /(au|ei|eu|ie|ai)$/i.test(m[1])) return null;
  const g = m[2], alt = g === 'ck' ? 'k' : 'z', v = m[1].slice(-1).toLowerCase();
  return { w, show: m[1], rest: w.slice(m[0].length), gap: g, opts: shuffle([g, alt]), why: `Das ${v} ist kurz. Darum ${g}: ${w}.` };
}
// gaps at the end (Verlängern) and anywhere in the word from the first flight on; one more strategy per rank
const MAKERS = [[itemAus, itemRand], [itemAus, itemRand, itemAe], [itemAus, itemRand, itemAe, itemIe, itemCk], [itemAus, itemRand, itemAe, itemIe, itemCk, itemDk], [itemAus, itemRand, itemAe, itemIe, itemCk, itemDk]];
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
const muted = () => !store.get('sound', false);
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
  const s = S(), here = CITY[s.at], tier = tierOf(s.flights), nr = nextRank(s.flights);
  const dests = [...new Set([...s.open, ...s.visited])].filter(id => id !== s.at).map(id => CITY[id]).sort((a, b) => km(here, a) - km(here, b));
  const locked = BY_DIST.filter(id => !s.open.includes(id) && !s.visited.includes(id)).map(id => CITY[id]);
  const prev = RANKS[tier][0], pct = nr ? Math.round(100 * (s.flights - prev) / (nr[0] - prev)) : 100;
  const comingTier = INSTR.filter(i => i.tier === tier + 1);
  view.innerHTML = `
    <a class="back" href="#/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>Spielen</a>
    <h1>Der Flug</h1>
    <div class="card pass">
      <div class="pass-top"><div><div class="eyebrow">Dein Pilotenausweis</div><div class="rank">${rankName(s.flights)}</div>
        <p class="hint" style="margin-top:4px">Du bist in ${here.flag} ${esc(here.name)}.</p></div>
        <div class="wings" aria-hidden="true">${wingsArt(tier)}</div></div>
      ${nr ? `<div class="rankbar" aria-label="Weg zum nächsten Rang"><i style="width:${pct}%"></i></div><p class="hint">Nächster Rang: <b>${nr[1]}</b>${comingTier.length ? `, dann bekommst du: ${comingTier.map(i => NAMES[i.k] || i.label).join(', ')}` : ''}</p>` : '<p class="hint">Du hast den höchsten Rang!</p>'}
      <div class="stamps" aria-label="Stempel">${s.visited.map(id => `<span title="${esc(CITY[id].name)}">${CITY[id].flag}</span>`).join('')}</div>
    </div>
    <div class="lbl">Wohin fliegst du?</div>
    <div class="dests">${dests.map(c => `<a class="dest" href="#/flug/${c.id}"><span class="dflag">${c.flag}</span><b>${esc(c.name)}</b>${s.visited.includes(c.id) ? '<small>schon da gewesen</small>' : '<small class="new">neu</small>'}</a>`).join('')}</div>
    ${locked.length ? `<div class="lbl">Noch gesperrt</div><p class="hint" style="margin:-2px 4px 10px">Jede neue Stadt öffnet zwei weitere.</p>
    <div class="dests locked">${locked.map(c => `<div class="dest off"><span class="dflag">${c.flag}</span><b>${esc(c.name)}</b><small>🔒</small></div>`).join('')}</div>` : ''}`;
}
function wingsArt(tier) {
  const c = ['#B8C0CC', '#9DB4D8', '#F2A93B', '#E0B43B', '#F5D06B'][Math.min(4, tier)];
  return `<svg viewBox="0 0 120 50"><path d="M60 18 C48 10 26 8 4 12 C20 16 30 20 40 26 C30 26 20 28 12 32 C28 34 44 32 56 28 Z" fill="${c}"/><path d="M60 18 C72 10 94 8 116 12 C100 16 90 20 80 26 C90 26 100 28 108 32 C92 34 76 32 64 28 Z" fill="${c}"/><circle cx="60" cy="24" r="10" fill="${c}" stroke="#1C2230" stroke-width="2"/><path d="M60 17 l2 5 h5 l-4 3 l2 5 l-5 -3 l-5 3 l2 -5 l-4 -3 h5 z" fill="#1C2230"/></svg>`;
}

// ---------- cockpit controls ----------
function ctlHtml(i) {
  const lbl = `<span class="cl">${esc(i.label)}</span>`;
  if (i.type === 'switch') return `<button class="ctl-sw" data-k="${i.k}" aria-label="${esc(NAMES[i.k] || i.label)}"><span class="sw"><i></i></span><span class="led"></span>${lbl}</button>`;
  if (i.type === 'button') return `<button class="ctl-pb" data-k="${i.k}" aria-label="${esc(i.label)}"><span class="pb"></span>${lbl}</button>`;
  if (i.type === 'knob') return `<div class="ctl-knob" data-k="hdg"><div class="knob-row"><button class="kb" data-d="-1" aria-label="Kurs nach links">◀</button><div class="dial"><i></i></div><button class="kb" data-d="1" aria-label="Kurs nach rechts">▶</button></div><b class="hdg">090</b>${lbl}</div>`;
  if (i.type === 'lever') return `<div class="ctl-lever ${i.big ? 'big' : ''}" data-k="${i.k}">${lbl}<div class="track">${i.stops.map(([v, l]) => `<button class="stop" data-v="${v}" aria-label="${esc(i.label)} ${esc(l)}"><span>${esc(l)}</span></button>`).join('')}<span class="handle"></span></div></div>`;
  return `<button class="ctl-gear" data-k="gear" aria-label="Fahrwerkshebel"><span class="slot"><span class="gh"></span></span><span class="gl"><span>ein</span><span>aus</span></span>${lbl}</button>`;
}

// ---------- the flight ----------
let raf = 0, alive = false;
window.stopFlight = () => { alive = false; cancelAnimationFrame(raf); jetLevel(0); };
const PANEL0 = { lights: 0, belt: 0, brake: 1, wipers: 0, deice: 0, doors: 0, engL: 0, engR: 0, ap: 0, pa: 0, hdg: 0, flaps: 0, thrust: 0, gear: 'down' };
function flightPage(dest) {
  if (!dest) return mapPage();
  const s = S(); const to = CITY[dest], from = CITY[s.at];
  if (!to || dest === s.at || !(s.open.includes(dest) || s.visited.includes(dest))) return go('#/flug');
  const tier = tierOf(s.flights), wx = weather(to), plan = flightPlan(tier, wx, to);
  const STEPS = 8; const items = landingItems(tier, STEPS + 3);
  const inst = instrFor(tier);
  const group = t => inst.filter(i => t.includes(i.type)).map(ctlHtml).join('');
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
          <div class="gauges" aria-hidden="true">
            <div class="gauge"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" class="gface"/>${[...Array(9)].map((_, i) => `<line x1="30" y1="6" x2="30" y2="11" transform="rotate(${-120 + i * 30} 30 30)" class="gtick"/>`).join('')}<line id="spd" x1="30" y1="30" x2="30" y2="10" class="gneedle" transform="rotate(-120 30 30)"/><circle cx="30" cy="30" r="3" fill="#F2A93B"/></svg><small>Tempo</small></div>
            <div class="gauge"><svg viewBox="0 0 60 60"><defs><clipPath id="hc"><circle cx="30" cy="30" r="26"/></clipPath></defs><g clip-path="url(#hc)"><g id="hor"><rect x="-20" y="-30" width="100" height="60" fill="#3E86D8"/><rect x="-20" y="30" width="100" height="60" fill="#8A5A2B"/><line x1="-20" y1="30" x2="80" y2="30" stroke="#fff" stroke-width="1.5"/></g></g><circle cx="30" cy="30" r="27" fill="none" stroke="#3A4252" stroke-width="3"/><path d="M16 31 h9 l5 4 l5 -4 h9" fill="none" stroke="#F2A93B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><small>Horizont</small></div>
            <div class="gauge"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" class="gface"/>${[...Array(10)].map((_, i) => `<line x1="30" y1="6" x2="30" y2="10" transform="rotate(${i * 36} 30 30)" class="gtick"/>`).join('')}<line id="alg" x1="30" y1="30" x2="30" y2="9" class="gneedle"/><circle cx="30" cy="30" r="3" fill="#F2A93B"/></svg><small>Höhe</small></div>
          </div>
          <div class="prow sws">${group(['switch'])}</div>
          <div class="prow pbs">${group(['button', 'knob'])}</div>
          <div class="prow pedestal">${group(['lever', 'gear'])}</div>
        </div>
      </div>
    </div>`;
  $('#quit').onclick = () => go('#/flug');
  $('#mute').onclick = ev => { store.set('sound', muted()); ev.currentTarget.textContent = muted() ? '🔇' : '🔊'; jetLevel(muted() ? 0 : P.thrust ? P.thrust + 1 : (P.engL || P.engR ? 1 : 0)); };

  // ----- the view through the windshield -----
  const cv = $('#cv'), ctx = cv.getContext('2d');
  let W = 0, H = 0;
  const layout = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  new ResizeObserver(layout).observe(cv); layout();
  const V2 = { phase: 'ground', speed: 0, hy: .6, hyT: .6, rwy: 1, rwyT: 1, off: 0, t: 0, atDest: false,
    clouds: Array.from({ length: 9 }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() })),
    drops: Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), l: .5 + Math.random() })),
    stars: Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random() * .5, r: Math.random() * 1.2 + .3 })) };
  const darkUI = matchMedia('(prefers-color-scheme: dark)').matches;
  function draw(dt) {
    V2.t += dt;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 1.6);
    V2.hy += (V2.hyT - V2.hy) * k; V2.rwy += (V2.rwyT - V2.rwy) * k;
    const hy = H * V2.hy, night = V2.atDest && wx.night, rain = V2.atDest && wx.rain, snow = V2.atDest && wx.cold;
    const sky = ctx.createLinearGradient(0, 0, 0, hy);
    if (night) { sky.addColorStop(0, '#060B1A'); sky.addColorStop(1, '#22304F'); }
    else if (rain) { sky.addColorStop(0, '#5D6A7D'); sky.addColorStop(1, '#AEB8C4'); }
    else { sky.addColorStop(0, darkUI ? '#1B3A66' : '#3E86D8'); sky.addColorStop(1, darkUI ? '#5C7FAE' : '#C6DEF4'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hy + 1);
    if (night) { ctx.fillStyle = '#fff'; V2.stars.forEach(s => { ctx.globalAlpha = .5 + .5 * Math.sin(V2.t * 2 + s.x * 9); ctx.beginPath(); ctx.arc(s.x * W, s.y * hy, s.r, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1; }
    const air = V2.phase === 'cruise' || V2.phase === 'climb';
    const grd = ctx.createLinearGradient(0, hy, 0, H);
    const g1 = night ? '#121B14' : snow ? '#DDE6EE' : air ? '#7FA7A0' : '#7DB36B', g2 = night ? '#0B110D' : snow ? '#B9C6D2' : air ? '#5E8F6A' : '#4E8A43';
    grd.addColorStop(0, g1); grd.addColorStop(1, g2); ctx.fillStyle = grd; ctx.fillRect(0, hy, W, H - hy);
    // city lights or skyline on the horizon near the destination
    if (V2.atDest && V2.phase !== 'cruise') {
      ctx.fillStyle = night ? 'rgba(255,214,120,.9)' : 'rgba(60,70,90,.35)';
      for (let i = 0; i < 26; i++) { const x = W * (.08 + i * .034), h = 4 + ((i * 37) % 11) * 1.6; night ? ctx.fillRect(x, hy - 2, 2, 2) : ctx.fillRect(x, hy - h, W * .024, h); }
    }
    if (V2.rwy > .01) {
      const yNear = hy + (H - hy) * V2.rwy * 1.05, wAt = y => (y - hy) * 1.15;
      ctx.fillStyle = night ? '#1D2026' : '#4A4E57';
      ctx.beginPath(); ctx.moveTo(W / 2 - wAt(hy + 2) / 2, hy + 2); ctx.lineTo(W / 2 + wAt(hy + 2) / 2, hy + 2); ctx.lineTo(W / 2 + wAt(yNear) / 2, yNear); ctx.lineTo(W / 2 - wAt(yNear) / 2, yNear); ctx.fill();
      V2.off = (V2.off + dt * V2.speed) % 1;
      for (let i = 0; i < 12; i++) {
        const sa = (i + V2.off) / 12, sb = Math.min(1, (i + .45 + V2.off) / 12);
        const ya = hy + (yNear - hy) * sa ** 2.2, yb = hy + (yNear - hy) * sb ** 2.2, wa = wAt(ya) * .025, wb = wAt(yb) * .025;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(W / 2 - wa, ya); ctx.lineTo(W / 2 + wa, ya); ctx.lineTo(W / 2 + wb, yb); ctx.lineTo(W / 2 - wb, yb); ctx.fill();
        if (night) { ctx.fillStyle = '#FFE08A'; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.arc(W / 2 + sd * wAt(ya) / 2, ya, Math.max(1, wAt(ya) * .02), 0, 7); ctx.fill(); }); }
      }
    }
    if (air || V2.phase === 'approach') {
      ctx.fillStyle = night ? 'rgba(120,135,160,.35)' : rain ? 'rgba(210,216,224,.9)' : 'rgba(255,255,255,.88)';
      V2.clouds.forEach(c => {
        c.y += dt * (V2.phase === 'cruise' ? .08 : .05) * c.r; if (c.y > 1.1) { c.y = -.1; c.x = Math.random(); }
        const x = c.x * W, y = c.y * H, r = 26 * c.r * (.6 + c.y);
        ctx.beginPath(); ctx.ellipse(x, y, r * 1.8, r * .7, 0, 0, 7); ctx.ellipse(x + r * .8, y - r * .3, r, r * .6, 0, 0, 7); ctx.fill();
      });
    }
    if (rain || snow) {
      ctx.strokeStyle = snow ? 'rgba(255,255,255,.9)' : 'rgba(220,230,245,.7)'; ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.4;
      V2.drops.forEach(d => {
        d.y += dt * (snow ? .12 : .9) * d.l; d.x += dt * (snow ? .03 * Math.sin(V2.t + d.l * 6) : -.05); if (d.y > 1) { d.y = 0; d.x = Math.random(); }
        const x = d.x * W, y = d.y * H;
        if (snow) { ctx.beginPath(); ctx.arc(x, y, 1.6 * d.l + .6, 0, 7); ctx.fill(); }
        else if (!P.wipers || Math.random() < .25) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12 * d.l); ctx.stroke(); }
      });
    }
    // cockpit frame, centre post and the wipers
    ctx.fillStyle = '#1B1F27';
    const f = Math.max(10, W * .025);
    ctx.fillRect(0, 0, W, f); ctx.fillRect(0, H - f * 1.6, W, f * 1.6); ctx.fillRect(0, 0, f, H); ctx.fillRect(W - f, 0, f, H);
    ctx.beginPath(); ctx.moveTo(W / 2 - f * .6, 0); ctx.lineTo(W / 2 + f * .6, 0); ctx.lineTo(W / 2 + f * .9, H); ctx.lineTo(W / 2 - f * .9, H); ctx.fill();
    if (P.wipers) {
      const a = Math.sin(V2.t * 4) * .9 - 1.57;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      [[W * .27, H - f * 1.6], [W * .73, H - f * 1.6]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * H * .6, y + Math.sin(a) * H * .6); ctx.stroke(); });
    }
  }
  let last = 0;
  // the gauges follow the flight: speed, nose up or down, height
  const G = { spd: 0, alt: 0, pitch: 0 };
  function gauges(dt) {
    const ph = V2.phase, tgt = { spd: ph === 'roll' ? V2.speed / 6 * .7 : ph === 'climb' ? .85 : ph === 'cruise' ? .95 : ph === 'approach' ? .6 : 0, alt: ph === 'climb' ? .7 : ph === 'cruise' ? 1 : ph === 'approach' ? Math.max(.05, 1 - V2.rwy) * .6 : 0, pitch: ph === 'climb' ? 9 : ph === 'approach' ? -4 : 0 };
    const k = reduce ? 1 : 1 - Math.exp(-dt * 1.2);
    for (const n in G) G[n] += (tgt[n] - G[n]) * k;
    const wob = $('#cv').classList.contains('wobble') ? Math.sin(V2.t * 9) * 6 : 0;
    const sp = $('#spd'), hr = $('#hor'), al = $('#alg'); if (!sp) return;
    sp.setAttribute('transform', `rotate(${-120 + G.spd * 240} 30 30)`);
    hr.setAttribute('transform', `rotate(${wob} 30 30) translate(0 ${G.pitch})`);
    al.setAttribute('transform', `rotate(${G.alt * 330} 30 30)`);
  }
  function frame(t) { if (!alive) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; ctx.clearRect(0, 0, W, H); draw(dt); gauges(dt); raf = requestAnimationFrame(frame); }
  alive = true; raf = requestAnimationFrame(frame);

  // ----- the panel -----
  const P = { ...PANEL0 };
  let task = null, stepI = 0, done = new Set(), mistakes = 0, panelOn = false, onTaskDone = null;
  function paint() {
    $$('.ctl-sw').forEach(b => { const on = !!P[b.dataset.k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('.ctl-pb').forEach(b => { const on = !!P[b.dataset.k]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('.ctl-lever').forEach(g => { const i = INSTR.find(x => x.k === g.dataset.k); const idx = i.stops.findIndex(s => s[0] === String(P[g.dataset.k])); g.style.setProperty('--pos', idx); $$('.stop', g).forEach(b => b.classList.toggle('on', b.dataset.v === String(P[g.dataset.k]))); });
    $$('.ctl-gear').forEach(b => { b.classList.toggle('up', P.gear === 'up'); b.setAttribute('aria-pressed', P.gear === 'up'); });
    $$('.ctl-knob').forEach(g => { $('.dial i', g).style.transform = `rotate(${P.hdg * 30}deg)`; $('.hdg', g).textContent = String((90 + P.hdg * 10 + 360) % 360).padStart(3, '0'); });
    $('#panel').classList.toggle('off', !panelOn);
  }
  function need() { return task && panelOn && task.steps[stepI] ? task.steps[stepI].filter(r => !done.has(r)) : []; }
  window.FL = { need, state: () => ({ ...P }), phase: () => V2.phase };
  function warn(msg) {
    mistakes++; nope();
    const w = $('#twarn'); if (w) { w.textContent = msg; w.hidden = false; }
    $('#tower').classList.remove('shake'); void $('#tower').offsetWidth; $('#tower').classList.add('shake');
  }
  function accept(k, val, req) {
    P[k] = val; click(); paint();
    if (k.startsWith('eng')) jetLevel(1);
    if (k === 'thrust') jetLevel(val + 1);
    if (k === 'pa') { tone(660, .3, 'sine', .06); tone(880, .4, 'sine', .06, .25); setTimeout(() => { P.pa = 0; paint(); }, 1200); }
    if (req) done.add(req);
    if (!need().length) { stepI++; done = new Set(); if (stepI >= task.steps.length) onTaskDone && onTaskDone(); }
  }
  function act(k, raw) {
    if (!panelOn || !task) return;
    const ins = INSTR.find(i => i.k === k); let val;
    if (ins.type === 'switch') val = P[k] ? 0 : 1;
    else if (ins.type === 'button') { if ((k.startsWith('eng') || k === 'doors') && P[k]) return; val = k === 'ap' ? (P.ap ? 0 : 1) : 1; }
    else if (ins.type === 'knob') val = P.hdg + raw;
    else if (ins.type === 'lever') val = +raw;
    else val = P.gear === 'up' ? 'down' : 'up';
    if (P[k] === val) return;
    if (k === 'hdg') {
      const r = need().find(x => x.startsWith('hdg:')), t = r ? +r.slice(4) : null;
      if (t !== null && Math.abs(val - t) < Math.abs(P.hdg - t)) return accept('hdg', val, val === t ? r : null);
      return warn('Halt! Andersherum drehen. Lies noch einmal genau.');
    }
    const req = `${k}:${val}`;
    if (need().includes(req)) return accept(k, val, req);
    const later = task.steps.slice(stepI + 1).some(st => st.includes(req));
    warn(k === 'gear' && val === 'up' && V2.phase === 'ground' ? 'Halt! Am Boden bleibt das Fahrwerk draußen.' : later ? 'Halt! Das kommt später. Was sollst du zuerst machen?' : 'Halt! Lies noch einmal genau.');
  }
  $$('.ctl-sw, .ctl-pb, .ctl-gear').forEach(b => b.onclick = () => act(b.dataset.k));
  $$('.ctl-knob .kb').forEach(b => b.onclick = () => act('hdg', +b.dataset.d));
  $$('.ctl-lever').forEach(g => {
    const k = g.dataset.k, tr = $('.track', g);
    $$('.stop', g).forEach(b => b.onclick = () => act(k, b.dataset.v));
    // push or pull the handle: dragging stops at the nearest notch
    let drag = false;
    tr.addEventListener('pointerdown', e => { if (e.target.closest('.handle')) { drag = true; tr.setPointerCapture(e.pointerId); } });
    tr.addEventListener('pointerup', e => {
      if (!drag) return; drag = false;
      const r = tr.getBoundingClientRect(), st = $$('.stop', g), idx = Math.max(0, Math.min(st.length - 1, Math.floor((e.clientY - r.top) / (r.height / st.length))));
      act(k, st[idx].dataset.v);
    });
  });
  function say(t, pre) {
    $('#tower').innerHTML = `<div class="tower-head"><span class="eyebrow">🎧 Tower</span><button class="round small" id="tsay" aria-label="Vorlesen">🔊</button></div>${pre ? `<p class="pre">${esc(pre)}</p>` : ''}<p class="order">${esc(t)}</p><p class="twarn" id="twarn" hidden></p>`;
    $('#tsay').onclick = () => speak((pre ? pre + ' ' : '') + t);
  }
  function runTasks(list, then) {
    let i = 0;
    const next = () => {
      if (i >= list.length) { panelOn = false; paint(); return then(); }
      task = list[i++]; stepI = 0; done = new Set();
      if (task.before) { const [bk, bv] = task.before.split(':'); P[bk] = +bv; }
      panelOn = true; paint(); ding(); say(task.text, task.pre);
      if (task.turb) $('#cv').classList.add('wobble');
      onTaskDone = () => {
        $('#cv').classList.remove('wobble');
        $('#tower').insertAdjacentHTML('beforeend', '<p class="ack">✓ Verstanden!</p>');
        panelOn = false; paint();
        if (task.phase === 'roll') return roll(next);
        setTimeout(next, 900);
      };
    };
    next();
  }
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
    say(`Reiseflug nach ${to.name}.`);
    setTimeout(() => runTasks(plan.cruise, () => {
      say('Gleich beginnt der Landeanflug.');
      setTimeout(() => { V2.phase = 'approach'; V2.atDest = true; V2.hyT = .58; V2.rwyT = .08; then(); }, reduce ? 300 : 1800);
    }), reduce ? 300 : 2200);
  }

  // ----- landing on the glide path -----
  function land() {
    let step = 0, extra = 0, i = 0;
    $('#panel').hidden = true; $('#alt').hidden = false; $('#glide').hidden = false;
    const setAlt = high => { $('#alt').textContent = `Höhe ${Math.max(0, (STEPS - step) * 100)} m`; V2.rwyT = .08 + .92 * (step / STEPS); $('#gdot').style.top = high ? '22%' : '50%'; };
    setAlt(false);
    const ask = () => {
      if (step >= STEPS) return touchdown();
      const it = items[i++] || items[0], pic = window.WF.pic && window.WF.pic(it.base || it.w);
      $('#tower').innerHTML = `<div class="tower-head"><span class="eyebrow">🛬 Landeanflug: Welche Buchstaben fehlen?</span></div>
        ${pic ? `<div class="qpic" aria-hidden="true">${pic}</div>` : ''}
        <p class="spell">${esc(it.show)}<span class="gapbox">?</span>${esc(it.rest || '')}</p>
        <div class="opts ${it.opts.length === 3 ? 'three' : 'two'}">${it.opts.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`;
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
    const newTier = tierOf(st.flights), rankUp = newTier > tierOf(st.flights - 1);
    save(st);
    const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1, gained = INSTR.filter(x => x.tier === newTier);
    [523, 659, 784].forEach((f, j) => tone(f, .3, 'triangle', .08, j * .12));
    $('#panel').hidden = true;
    $('#tower').innerHTML = `<div class="arrive">
      <div class="stamp ${first ? 'new' : ''}"><span>${to.flag}</span><b>${esc(to.name)}</b></div>
      <div class="stars" aria-label="${stars} von 3 Sternen">${'★'.repeat(stars)}<span>${'★'.repeat(3 - stars)}</span></div>
      <h2>${first ? 'Neuer Stempel im Pass!' : 'Sicher gelandet!'}</h2>
      ${rankUp ? `<p class="unlock">Du bist jetzt ${rankName(st.flights)}!</p>${gained.length ? `<p class="hint">Neu im Cockpit: <b>${gained.map(x => NAMES[x.k] || x.label).join(', ')}</b></p>` : ''}` : ''}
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
  const wxLine = [wx.rain && '🌧️ Regen', wx.cold && '❄️ Kälte', wx.night && '🌙 Nacht'].filter(Boolean).join(' · ');
  $('#tower').innerHTML = `<div class="eyebrow">${from.flag} ${esc(from.name)} → ${to.flag} ${esc(to.name)}</div>
    <h2 style="margin-top:6px">Bereit, ${rankName(s.flights)}?</h2>
    <p class="hint">Hör gut auf den Tower und mach genau, was er sagt. Bei der Landung brauchst du die richtigen Buchstaben.</p>
    ${wxLine ? `<p class="hint">Wetter in ${esc(to.name)}: <b>${wxLine}</b></p>` : ''}
    <button class="btn-go" id="go">Ins Cockpit</button>`;
  $('#go').onclick = () => { ac(); runTasks(plan.ground, () => runTasks(plan.climb, () => cruise(() => runTasks(plan.approach, land)))); };
}
window.flightPage = flightPage;
window.FLgen = { landingItems, flightPlan, tierOf, weather, CITY }; // for tests
})();
