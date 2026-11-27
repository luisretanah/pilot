# out/b*.json + words_raw.json -> ../dict.json (entries) and ../alias.json (inflected form -> headword)
import json, glob, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
raw = {o['w']: o for o in json.load(open(os.path.join(HERE, 'words_raw.json')))}
written = {}
for f in sorted(glob.glob(os.path.join(HERE, 'out', 'b*.json'))):
    for it in json.load(open(f)): written[it['w']] = it
dict_, alias = [], {}
for w, o in raw.items():
    it = written.get(w)
    if not it or it.get('skip') or not it.get('m'): continue
    e = {'w': w, 'p': o['pos'], 'l': o['lv'], 'm': it['m'], 'x': it.get('x', '')}
    if o['art']: e['a'] = o['art']
    pl = o['pl'] or it.get('pl', '')
    if pl and pl != '—': e['pl'] = pl
    if o['t']: e['t'] = o['t']
    sil = it.get('sil', '')
    if sil.replace('-', '') == w and '-' in sil: e['s'] = sil
    if it.get('fam'): e['f'] = [x for x in it['fam'] if x != w][:4]
    if it.get('tip'): e['tip'] = it['tip']
    dict_.append(e)
heads = {e['w'] for e in dict_}
for e in dict_:
    for f in raw[e['w']]['forms']:
        k = f.lower()
        if re.fullmatch(r"[a-zäöüß]+", k) and k != e['w'].lower() and k not in alias and k not in {h.lower() for h in [e['w']]}:
            alias[k] = e['w']
for h in heads: alias.pop(h.lower(), None)
json.dump(dict_, open(os.path.join(ROOT, 'dict.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(alias, open(os.path.join(ROOT, 'alias.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(dict_), 'entries,', len(alias), 'aliases')
