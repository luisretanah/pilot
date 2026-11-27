# Build the word list for the kids' dictionary:
#   1. Baden-Württemberg Grundwortschatz (bw_raw.json, level 1 = Kl. 1/2, 2 = Kl. 3/4)
#   2. school and interest words (fach.py TOPICS)
#   3. the most common German base words (Wortschatz's top_words.json, subtitle frequency) up to N total
# Grammar facts (part of speech, article, plural, inflected forms for search) come from the German
# Wiktionary extract shared with Wortschatz. Output: words.json (app data skeleton) + batches for writing.
# python3 -I build/make_list.py [N=3000]
import json, sys, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
WS = os.path.expanduser('~/Developer/wortschatz/build')
sys.path.insert(0, HERE)
from fach import TOPICS, MANUAL
N = int(sys.argv[1]) if len(sys.argv) > 1 else 3000

wik = json.load(open(os.path.join(WS, 'gpt_wiktionary.json')))
POSMAP = {'noun': 'n', 'verb': 'v', 'adj': 'a', 'adv': 'd', 'prep': 'p', 'conj': 'k', 'pron': 'r', 'num': 'z', 'intj': 'i', 'particle': 't', 'article': 'r', 'det': 'r'}
by = {}
for e in wik:
    w = e['word']
    if e.get('pos') in ('name', 'abbrev', 'character', 'suffix', 'prefix', 'phrase', 'proverb', 'symbol'): continue
    by.setdefault(w, []).append(e)

def best(w):
    es = by.get(w) or by.get(w[0].upper() + w[1:]) or by.get(w.lower())
    if not es: return None
    # prefer noun if capitalised, else verb/adj
    order = ['noun'] if w[0].isupper() else ['verb', 'adj', 'conj', 'prep', 'pron', 'num', 'adv', 'particle', 'intj', 'noun']
    es = sorted(es, key=lambda e: (order.index(e['pos']) if e['pos'] in order else 99, -len(e.get('senses', []))))
    return es[0]

def facts(e):
    pos = POSMAP.get(e['pos'], 't')
    art = pl = ''
    forms = set()
    for c in e.get('core', []):
        t = c.get('t', [])
        f = c.get('f', '')
        if f and ' ' not in f and f != '—': forms.add(f)
        if pos == 'n' and 'nominative' in t and 'singular' in t and c.get('a') and not art: art = c['a']
        if pos == 'n' and 'nominative' in t and 'plural' in t and not pl and f != '—': pl = f
    if pos == 'n' and not art:
        tg = e.get('tags', [])
        art = 'der' if 'masculine' in tg else 'die' if 'feminine' in tg else 'das' if 'neuter' in tg else ''
    for k in (e.get('aliasKey') or '').strip('|').split('|'):
        if k and ' ' not in k: forms.add(k)
    senses = [s['d'] for s in e.get('senses', [])[:3] if s.get('d')]
    return pos, art, pl, forms, senses

out, seen = [], set()
def add(w, src, lvl=2, topic=None):
    if w in seen:
        if topic:
            for o in out:
                if o['w'] == w and topic not in o['t']: o['t'].append(topic)
        return
    e = best(w)
    if not e: print('no wiktionary:', w, file=sys.stderr); return
    w2 = e['word']
    if w2 in seen: return
    pos, art, pl, forms, senses = facts(e)
    seen.add(w2)
    out.append({'w': w2, 'pos': pos, 'art': art, 'pl': pl, 'lv': lvl, 'src': src, 't': [topic] if topic else [],
                'forms': sorted(f for f in forms if f.lower() != w2.lower())[:40], 'wiktionary': senses})

for w, l in json.load(open(os.path.join(HERE, 'bw_raw.json'))).items(): add(w, 'bw', l)
for w, art in MANUAL.items():
    if w not in seen:
        seen.add(w); t = [k for k, v in TOPICS.items() if w in v.split()]
        out.append({'w': w, 'pos': 'n', 'art': art, 'pl': '', 'lv': 2, 'src': 'fach', 't': t, 'forms': [], 'wiktionary': []})
for topic, words in TOPICS.items():
    for w in words.split(): add(w, 'fach', 2, topic)
SMALL = {'am': 'p', 'im': 'p', 'ins': 'p', 'vom': 'p', 'zum': 'p', 'zur': 'p', 'beim': 'p', 'alles': 'r', 'jede': 'r', 'nächste': 'a', 'das': 'r', 'den': 'r', 'dem': 'r'}
for w, pos in SMALL.items():
    if w not in seen:
        seen.add(w); out.append({'w': w, 'pos': pos, 'art': '', 'pl': '', 'lv': 1, 'src': 'bw', 't': [], 'forms': [], 'wiktionary': []})
for t in json.load(open(os.path.join(WS, 'top_words.json'))):
    if len(out) >= N: break
    if t.get('family'): continue
    if t['pos'] in ('name', 'pron', 'article', 'intj'): continue
    add(t['word'], 'freq', 3)
# then every remaining word of the adult app (Wortschatz simple.json, incl. its word-family pass), rewritten for a child later
if N > len(out):
    for w in json.load(open(os.path.expanduser('~/Developer/wortschatz/simple.json'))):
        if len(out) >= N: break
        if w not in seen: add(w, 'adult', 3)
json.dump(out, open(os.path.join(HERE, 'words_raw.json'), 'w'), ensure_ascii=False)
open(os.path.join(HERE, 'known_words.txt'), 'w').write('\n'.join(sorted(by)))
from collections import Counter
print(len(out), Counter(o['src'] for o in out), Counter(o['pos'] for o in out))
