# Pilot

German-German dictionary with games for a third-grader at a German school abroad (curriculum based
on Baden-Württemberg). Static web app, no server, no account, German only. Install on iPhone or
iPad: open in Safari, Share, "Zum Home-Bildschirm".

- Wörterbuch: forgiving search (sound-alike "Fogel" finds Vogel, inflected "ging" finds gehen),
  child-level explanation and example, der/die/das in colour, plural, syllables with Silbenbögen,
  word family, spelling tip (Verlängern/Ableiten), read aloud, "Mehr wissen" from Klexikon.
- Das Rennen: six circuits as levels (der/die/das, Mehrzahl, groß oder klein, then mixed and school
  words); a podium place unlocks the next circuit and a new car colour; missed words come back in the
  Boxenstopp and in later races.
- Meine Wörter: starred words, which come up more often in the games.

Data: `dict.json` and `alias.json`, built in `build/` from the Baden-Württemberg Grundwortschatz
(2020), school and interest words (`build/fach.py`), common German words (FrequencyWords, CC BY-SA 4.0)
and German Wiktionary grammar (CC BY-SA 4.0). Explanations written against `build/BRIEF.md`, checked
with `build/check.py`, merged with `build/merge.py` (CC BY-SA 4.0). Klexikon texts CC BY-SA.

Checks: serve with `python3 -m http.server 8766 --bind 127.0.0.1`, then `python3 tools/e2e.py <outdir>`
(phone, tablet and dark mode; must end "ERRORS: none").
