# words_raw.json -> batches/bNN.json (250 words each) for words not yet written in out/
import json, os, glob
SIMPLE = json.load(open(os.path.expanduser('~/Developer/wortschatz/simple.json')))  # the adult app's B1 explanations, as a starting point
HERE = os.path.dirname(os.path.abspath(__file__))
done = set()
for f in glob.glob(os.path.join(HERE, 'out', 'b*.json')):
    done |= {x['w'] for x in json.load(open(f))}
todo = [dict({'w': o['w'], 'pos': o['pos'], 'art': o['art'], 'pl': o['pl'], 'wiktionary': o['wiktionary'][:2]}, **({'adult_simple': SIMPLE[o['w']][0][:2]} if o['w'] in SIMPLE else {}))
        for o in json.load(open(os.path.join(HERE, 'words_raw.json'))) if o['w'] not in done]
have = [int(os.path.basename(f)[1:3]) for f in glob.glob(os.path.join(HERE, 'batches', 'b*.json'))]
n = max(have, default=0)
for i in range(0, len(todo), 250):
    n += 1
    json.dump(todo[i:i + 250], open(os.path.join(HERE, 'batches', f'b{n:02d}.json'), 'w'), ensure_ascii=False, indent=0)
    print(f'b{n:02d}', len(todo[i:i + 250]))
