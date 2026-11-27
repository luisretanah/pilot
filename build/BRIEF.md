# Writing dictionary entries for an 8-year-old

Reader: a boy, 8, starting grade 3 at a German school abroad. His home language is Spanish, but he
has had most lessons in German since grade 1, and he reads and writes German. He looks a word up on a
phone or tablet when he meets it in class, in a worksheet or in a library book. German only, always.
Write the way a kind teacher explains a word to a third-grader: short, concrete, from his world
(school, family, friends, playing, animals, sport, food, the weather).

## Input
A JSON list. Each item: `w` (the word), `pos` (n noun, v verb, a adjective, d adverb, p preposition,
k conjunction, r pronoun/article, t particle, z number), `art` (der/die/das), `pl` (plural),
`wiktionary` (definitions written for adults: the facts to rely on, may be empty), and sometimes
`adult_simple` (a plain explanation written for an adult learner: a good starting point, but rewrite it
for a child; never copy it when it uses words a third-grader does not know).

## Output
A JSON list, same order and count, one object per input word:

```json
{"w": "Hund", "m": ["ein Tier mit vier Beinen, das bellt"], "x": "Unser ⟦Hund⟧ wartet jeden Tag an der Tür.", "sil": "Hund", "fam": ["Hündin", "Hundehütte"], "tip": "Am Ende ein d, denn man hört es in: die Hunde."}
```

- `w`: the word exactly as given.
- `m`: one meaning, at most two if the word has two everyday meanings a child knows (Bank: zum
  Sitzen / für Geld). The most common meaning first.
- `x`: one example sentence, 5 to 12 words, from a child's day. The word (any form) in ⟦ ⟧.
- `sil`: the word split into spoken syllables with `-`, the way German primary schools draw
  Silbenbögen: `Fens-ter`, `O-ma`, `Schmet-ter-ling`, `ge-hen`, `Zehn-er-ü-ber-gang` is wrong,
  `Zeh-ner-ü-ber-gang` is right. Joined without `-` it must equal `w` exactly. One-syllable words
  stay whole: `Hund`.
- `fam`: 0 to 4 words of the same word family that a child knows (Hund: Hündin, Hundehütte;
  fahren: Fahrrad, Fahrer, Fahrt). Real, common words only, never invented compounds. Leave out
  plain inflections (not "Hunde", not "ging").
- `tip`: only when spelling needs a reason a third-grader learns: a word ending in b/d/g that sounds
  like p/t/k (Verlängern: "Am Ende ein d, denn man hört es in: die Hunde."), ä or äu from a/au
  (Ableiten: "Mit ä, denn es kommt von kalt."), or a common Merkwort (Vogel with V: "Vogel schreibt
  man mit V. Das muss man sich merken."). One short sentence. Otherwise leave `tip` out.
- `pl`: only for a noun whose input `pl` is empty: give the plural (or "" if there is none).
- `skip: true` instead of everything else when the item is not for a children's dictionary: rude
  or vulgar words, sexual words, drugs, graphic violence, names, English words, typos, fragments.

## How to write a meaning
- At most 10 words. No full stop at the end.
- Only words an 8-year-old knows. If you need a harder word, say it another way.
- Do not use the word itself or a word from its family in the meaning.
- Nouns: say what it is or what you do with it ("ein Tier mit vier Beinen, das bellt", "damit
  schneidet man Papier"). No article at the start.
- Verbs: start like "etwas ...", "jemandem ...", or a plain action ("schnell laufen").
- Adjectives: a simple paraphrase or the opposite ("nicht leicht", "so wie ein Kreis").
- School and maths words: the meaning the class uses ("Summe: das Ergebnis einer Plusaufgabe";
  "Nachbarzahl: die Zahl direkt davor oder danach").
- Small words (aber, doch, weil): say what they do ("sagt den Grund", "zeigt einen Gegensatz").
- If the adult definitions miss the everyday meaning (alle given only as "leer"), write the
  everyday meaning ("jeder, niemand fehlt").
- Stay true to the facts. No medical, legal or political opinions.

## Examples
- Schere → m: ["damit schneidet man Papier"], x: "Ich schneide das Bild mit der ⟦Schere⟧ aus.", sil: "Sche-re", fam: ["schneiden"]
- vergleichen → m: ["schauen, was gleich und was anders ist"], x: "⟦Vergleiche⟧ deine Lösung mit deinem Partner.", sil: "ver-glei-chen", fam: ["Vergleich", "gleich"]
- Summe → m: ["das Ergebnis einer Plusaufgabe"], x: "Die ⟦Summe⟧ von 3 und 4 ist 7.", sil: "Sum-me", fam: []
- kalt → m: ["nicht warm"], x: "Im Winter ist das Wasser ⟦kalt⟧.", sil: "kalt", fam: ["Kälte", "erkälten"], tip: "Am Ende ein t, denn man hört es in: kälter."
- weil → m: ["sagt den Grund"], x: "Ich bleibe zu Hause, ⟦weil⟧ ich krank bin.", sil: "weil", fam: []
- Bank → m: ["darauf sitzen mehrere Leute", "dort bringt man Geld hin"], x: "Wir sitzen auf der ⟦Bank⟧ im Schulhof.", sil: "Bank", fam: []
