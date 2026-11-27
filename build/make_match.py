# Word material for Das Match: opposites and word groups written by hand for a third-grader,
# rhyme groups computed from the dictionary's syllables. Only words that are in dict.json are kept.
# python3 -I build/make_match.py  -> ../match.json
import json, os, re
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
D = {e['w']: e for e in json.load(open(os.path.join(ROOT, 'dict.json')))}

OPP = """groß-klein alt-jung alt-neu laut-leise hell-dunkel schnell-langsam warm-kalt heiß-kalt oben-unten links-rechts
vorne-hinten innen-außen Tag-Nacht kommen-gehen lachen-weinen öffnen-schließen gewinnen-verlieren fragen-antworten
Frage-Antwort Anfang-Ende Start-Ziel viel-wenig voll-leer nass-trocken hart-weich schwer-leicht dick-dünn lang-kurz
hoch-tief früh-spät richtig-falsch gut-schlecht reich-arm stark-schwach sauber-schmutzig krank-gesund traurig-fröhlich
mutig-ängstlich süß-sauer nah-fern breit-schmal schön-hässlich Sommer-Winter Freund-Feind kaufen-verkaufen geben-nehmen
ziehen-drücken stehen-sitzen einschalten-ausschalten plus-minus addieren-subtrahieren gerade-ungerade Einzahl-Mehrzahl
starten-landen Abflug-Ankunft Vorhand-Rückhand bremsen-beschleunigen Sieger-Verlierer immer-nie alles-nichts mit-ohne
vor-nach hier-dort oft-selten einfach-schwierig wild-zahm gefährlich-sicher ruhig-laut Norden-Süden Osten-Westen
Junge-Mädchen Frage-Antwort verstecken-suchen werfen-fangen kaufen-verkaufen lieben-hassen erlauben-verbieten
schieben-ziehen bauen-zerstören leben-sterben morgens-abends Morgen-Abend Himmel-Erde Fehler-Lösung zuerst-zuletzt
gesund-ungesund glücklich-unglücklich möglich-unmöglich wahr-falsch eng-weit kurz-lang billig-teuer fleißig-faul
satt-hungrig wach-müde Ebbe-Flut Lehrer-Schüler geschlossen-offen""".split()
CATS = {
    'Obst': 'Apfel Birne Kirsche Banane Erdbeere Pflaume Traube Orange Zitrone Ananas Melone',
    'Gemüse': 'Karotte Möhre Kartoffel Gurke Tomate Salat Zwiebel Paprika Erbse Bohne Kohl Kürbis',
    'Haustiere': 'Hund Katze Hamster Hase Meerschweinchen Wellensittich Kaninchen Goldfisch',
    'Vögel': 'Amsel Spatz Taube Eule Adler Rabe Meise Storch Papagei Specht',
    'Insekten': 'Biene Ameise Käfer Fliege Mücke Schmetterling Wespe Marienkäfer Heuschrecke',
    'Möbel': 'Tisch Stuhl Schrank Bett Sofa Regal Kommode Sessel',
    'Kleidung': 'Hose Jacke Hemd Pullover Rock Mütze Schal Kleid Socke Mantel',
    'Fahrzeuge': 'Auto Bus Zug Fahrrad Flugzeug Schiff Boot Rennwagen Lastwagen Motorrad Hubschrauber',
    'Farben': 'rot blau grün gelb schwarz weiß braun lila rosa grau',
    'Wochentage': 'Montag Dienstag Mittwoch Donnerstag Freitag Samstag Sonntag',
    'Monate': 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember',
    'Jahreszeiten': 'Frühling Sommer Herbst Winter',
    'Körperteile': 'Kopf Arm Bein Hand Fuß Bauch Rücken Nase Ohr Auge Mund Knie Finger Zeh',
    'Schulsachen': 'Heft Bleistift Radiergummi Lineal Spitzer Schere Kleber Füller Federmappe Ranzen',
    'Getränke': 'Wasser Saft Milch Tee Kakao Limonade Kaffee',
    'Musikinstrumente': 'Gitarre Klavier Flöte Trommel Geige Trompete',
    'Sportarten': 'Fußball Tennis Schwimmen Turnen Basketball Handball Volleyball Reiten Judo Golf',
    'Wetter': 'Regen Schnee Wind Gewitter Nebel Hagel Sturm Sonnenschein',
    'Berufe': 'Arzt Lehrer Bäcker Polizist Pilot Koch Friseur Bauer Ärztin Lehrerin Pilotin',
    'Formen': 'Kreis Dreieck Quadrat Rechteck Viereck',
    'Familie': 'Mutter Vater Bruder Schwester Oma Opa Tante Onkel Eltern Kind',
    'Blumen': 'Rose Tulpe Sonnenblume Gänseblümchen Löwenzahn Lilie',
    'Bäume': 'Eiche Buche Tanne Linde Ahorn Birke Fichte Kastanie',
    'Werkzeug': 'Hammer Säge Zange Schraubenzieher Bohrer Nagel Schraube',
    'Zimmer': 'Küche Bad Schlafzimmer Wohnzimmer Flur Keller Kinderzimmer',
    'Planeten': 'Erde Mars Venus Jupiter Saturn Merkur Uranus Neptun',
}
opp, seen = [], set()
for p in OPP:
    a, b = p.split('-')
    if a in D and b in D and (a, b) not in seen: opp.append([a, b]); seen.add((a, b))
cats = {}
for k, ws in CATS.items():
    have = [w for w in ws.split() if w in D]
    if len(have) >= 4: cats[k] = have

# rhymes: from the stressed vowel of the word's main syllable to the end (Haus/Maus, Katze/Tatze)
VOW = re.compile(r'(au|äu|eu|ei|ie|ai|[aeiouäöü])', re.I)
def rkey(e):
    sil = (e.get('s') or e['w']).lower().split('-')
    if len(sil) >= 2 and re.fullmatch(r'[^aeiouäöü]*e[^aeiouäöü]*', sil[-1]): core = sil[-2] + sil[-1]
    elif len(sil) == 1: core = sil[0]
    else: return None
    m = VOW.search(core)
    return core[m.start():] if m else None
groups = defaultdict(list)
for e in D.values():
    if e['l'] > 2 or e['p'] not in ('n', 'v', 'a') or len(e['w']) < 3 or '-' in e['w']: continue
    if e.get('s') is None and len(re.findall(r'[aeiouäöü]+', e['w'].lower())) > 1: continue
    sil = (e.get('s') or e['w']).lower().split('-')
    # long words only with an unstressed prefix, so the stress sits where the rhyme is (arbeiten is not a rhyme for streiten)
    if len(sil) >= 3 and sil[0] not in ('be', 'ge', 'ver', 'er', 'zer', 'ent'): continue
    k = rkey(e)
    if k and len(k) >= 3: groups[k].append(e['w'])
rhyme = []
for k, ws in groups.items():
    ws = sorted(set(ws), key=len)
    # drop words that only rhyme because one contains the other (Haus / Rathaus)
    clean = [w for w in ws if not any(o != w and w.lower().endswith(o.lower()) for o in ws)]
    if len(clean) >= 2: rhyme.append(clean[:8])
json.dump({'opp': opp, 'cat': cats, 'rhyme': rhyme}, open(os.path.join(ROOT, 'match.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(opp), 'opposites;', len(cats), 'groups;', len(rhyme), 'rhyme groups')
print('missing opposites:', [p for p in OPP if not all(x in D for x in p.split('-'))][:40])
print('rhymes sample:', rhyme[:25])
