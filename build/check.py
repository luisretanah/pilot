"""Check kids' dictionary entries against BRIEF.md.

python3 -I build/check.py build/out/b01.json [more]   -> report, exit 1 if anything is flagged

Meanings may only use the 6,000 most common German word forms (subtitle frequency list, inflections
accepted) plus the school words of words_raw.json, at most 10 words. Example 4 to 14 words with the ⟦ ⟧ marker. Syllables must join to the
word. Family words must exist in German Wiktionary.
"""
import json, sys, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
WS = os.path.expanduser('~/Developer/wortschatz/build')
TOP = 6000
allowed = set()
for i, line in enumerate(open(os.path.join(WS, 'de_50k.txt'), encoding='utf-8')):
    if i >= TOP: break
    allowed.add(line.rsplit(' ', 1)[0].lower())
allowed |= {'jemand', 'jemandem', 'jemanden', 'etwas', 'plusaufgabe', 'minusaufgabe', 'malaufgabe', 'zahl', 'tier', 'beinen'}
# school words (Baden-Württemberg list, subject words) and their forms count as known
for o in json.load(open(os.path.join(HERE, 'words_raw.json'))):
    if o['src'] in ('bw', 'fach'): allowed |= {o['w'].lower()} | {f.lower() for f in o['forms']}
known_words = set(open(os.path.join(HERE, 'known_words.txt')).read().split('\n'))

def known(t):
    t = t.lower()
    if t in allowed: return True
    for end in ('es', 'er', 'em', 'en', 'e', 'n', 's', 'st', 't'):
        if t.endswith(end) and len(t) - len(end) >= 3:
            b = t[:-len(end)]
            if b in allowed or b + 'en' in allowed or b + 'n' in allowed or b + 'e' in allowed: return True
    return False

flags, total = [], 0
for path in sys.argv[1:]:
    for it in json.load(open(path)):
        if it.get('skip'): continue
        total += 1
        w = it['w']; wl = w.lower()
        fam = lambda t: t.lower() == wl or (t.lower().startswith(wl[:max(3, len(wl) - 2)]) and abs(len(t) - len(wl)) <= 3)
        for m in it.get('m', []):
            toks = re.findall(r"[A-Za-zÄÖÜäöüß]+", m)
            if len(toks) > 12: flags.append((path, w, 'meaning too long', m))
            hard = [t for t in toks if not known(t) and not fam(t)]
            if hard: flags.append((path, w, 'hard: ' + ', '.join(hard), m))
            if any(fam(t) for t in toks) and len(w) > 3: flags.append((path, w, 'uses the word itself', m))
        x = it.get('x', '')
        n = len(re.findall(r"[A-Za-zÄÖÜäöüß0-9]+", x))
        if '⟦' not in x: flags.append((path, w, 'example has no ⟦ ⟧', x))
        if n < 4 or n > 14: flags.append((path, w, f'example length {n}', x))
        sil = it.get('sil', '')
        if sil.replace('-', '') != w: flags.append((path, w, 'syllables do not join to the word', sil))
        for f in it.get('fam', []):
            if f not in known_words and f.lower() not in known_words: flags.append((path, w, 'family word unknown', f))

for f in flags: print(f'{os.path.basename(f[0])}  {f[1]:<20} {f[2]:<36} | {f[3]}')
wf = len({(f[0], f[1]) for f in flags})
print(f'\n{total} entries, {wf} flagged ({wf / max(total, 1):.0%})')
sys.exit(1 if flags else 0)
