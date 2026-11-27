# Baden-Württemberg Grundwortschatz (2020), student lists pp. 99-134 -> bw_raw.json {word: 1 (Kl. 1/2) | 2 (Kl. 3/4)}
import re, json
s = open('build/bw_grundwortschatz.txt').read()
pages = re.split(r'\n=====PAGE (\d+)\n', s)
d = {}
SKIP = {'der', 'die', 'das', 'Meine', 'Notizen', 'Wörterlisten', 'KlaSSen', 'Schülerinnen', 'Schüler', 'und', 'für'}
for i in range(1, len(pages), 2):
    n = int(pages[i]); t = pages[i + 1]
    if not 99 <= n <= 134: continue
    if 'KlaSSen' in t: t = t[t.rindex('KlaSSen') + 20:]
    lvl = 1 if n <= 116 else 2
    for tok in re.findall(r"[A-Za-zÄÖÜäöüß()\-]+", t):
        w = tok.replace('(-)', '').strip('()-')
        if w in SKIP or len(w) < 2 or re.fullmatch(r'\d+', w): continue
        d.setdefault(w, lvl)
for w in ('und', 'für', 'der', 'die', 'das'): d.setdefault(w, 1)
json.dump(d, open('build/bw_raw.json', 'w'), ensure_ascii=False)
print(len(d), sum(1 for v in d.values() if v == 2))
