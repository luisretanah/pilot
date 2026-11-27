// Pictures for concrete words (system emoji: Apple's drawings on his iPhone and iPad).
// Used as a visual aid in the dictionary, the race, the landing and the picture questions in tennis.
window.PICS = {
  // animals
  Hund: '🐕', Katze: '🐈', Maus: '🐭', Hase: '🐇', Kaninchen: '🐰', Pferd: '🐎', Kuh: '🐄', Schwein: '🐖', Schaf: '🐑', Ziege: '🐐',
  Huhn: '🐔', Hahn: '🐓', Ente: '🦆', Gans: '🪿', Vogel: '🐦', Eule: '🦉', Adler: '🦅', Taube: '🕊️', Papagei: '🦜', Pinguin: '🐧',
  Fisch: '🐟', Hai: '🦈', Wal: '🐋', Delfin: '🐬', Krake: '🐙', Frosch: '🐸', Schildkröte: '🐢', Schlange: '🐍', Krokodil: '🐊',
  Biene: '🐝', Ameise: '🐜', Käfer: '🪲', Marienkäfer: '🐞', Schmetterling: '🦋', Raupe: '🐛', Spinne: '🕷️', Schnecke: '🐌', Fliege: '🪰', Mücke: '🦟',
  Bär: '🐻', Löwe: '🦁', Tiger: '🐯', Elefant: '🐘', Affe: '🐒', Giraffe: '🦒', Zebra: '🦓', Fuchs: '🦊', Wolf: '🐺', Igel: '🦔',
  Eichhörnchen: '🐿️', Hirsch: '🦌', Kamel: '🐫', Känguru: '🦘', Koala: '🐨', Panda: '🐼', Nashorn: '🦏', Dinosaurier: '🦕', Drache: '🐉', Einhorn: '🦄',
  // food
  Apfel: '🍎', Birne: '🍐', Banane: '🍌', Erdbeere: '🍓', Kirsche: '🍒', Zitrone: '🍋', Orange: '🍊', Traube: '🍇', Melone: '🍉', Ananas: '🍍',
  Pfirsich: '🍑', Kokosnuss: '🥥', Tomate: '🍅', Karotte: '🥕', Möhre: '🥕', Kartoffel: '🥔', Gurke: '🥒', Paprika: '🫑', Mais: '🌽', Pilz: '🍄',
  Zwiebel: '🧅', Knoblauch: '🧄', Brokkoli: '🥦', Salat: '🥗', Brot: '🍞', Brötchen: '🥖', Brezel: '🥨', Käse: '🧀', Ei: '🥚', Butter: '🧈',
  Milch: '🥛', Honig: '🍯', Nuss: '🥜', Kuchen: '🍰', Torte: '🎂', Keks: '🍪', Schokolade: '🍫', Bonbon: '🍬', Eis: '🍦', Pizza: '🍕',
  Nudel: '🍝', Suppe: '🍲', Wurst: '🌭', Reis: '🍚', Pommes: '🍟', Burger: '🍔', Saft: '🧃', Tee: '🍵', Kaffee: '☕', Wasser: '💧',
  // home and things
  Haus: '🏠', Tür: '🚪', Fenster: '🪟', Bett: '🛏️', Stuhl: '🪑', Sofa: '🛋️', Lampe: '💡', Kerze: '🕯️', Schlüssel: '🔑', Uhr: '⏰',
  Telefon: '☎️', Handy: '📱', Computer: '💻', Fernseher: '📺', Kamera: '📷', Radio: '📻', Buch: '📖', Brief: '✉️', Paket: '📦', Geschenk: '🎁',
  Ballon: '🎈', Teddy: '🧸', Puppe: '🪆', Würfel: '🎲', Ball: '⚽', Drachen: '🪁', Spiegel: '🪞', Besen: '🧹', Seife: '🧼', Zahnbürste: '🪥',
  Tasse: '☕', Glas: '🥛', Teller: '🍽️', Löffel: '🥄', Gabel: '🍴', Messer: '🔪', Pfanne: '🍳', Korb: '🧺',
  Hammer: '🔨', Säge: '🪚', Schraube: '🔩', Kette: '⛓️', Magnet: '🧲', Batterie: '🔋', Schere: '✂️', Regenschirm: '☂️', Koffer: '🧳',
  Geld: '💰', Münze: '🪙', Krone: '👑', Ring: '💍', Brille: '👓', Glocke: '🔔', Herz: '❤️', Stern: '⭐', Fahne: '🚩', Zelt: '⛺',
  // school
  Schule: '🏫', Heft: '📓', Bleistift: '✏️', Stift: '🖊️', Füller: '🖋️', Lineal: '📏', Ranzen: '🎒', Rucksack: '🎒',
  Kalender: '📅', Zahl: '🔢', Kreis: '⭕', Dreieck: '🔺', Quadrat: '🟥', Globus: '🌍', Lupe: '🔍',
  // clothes
  Hose: '👖', Hemd: '👔', Kleid: '👗', Jacke: '🧥', Mantel: '🧥', Socke: '🧦', Schuh: '👟', Stiefel: '🥾', Mütze: '🧢',
  Hut: '🎩', Schal: '🧣', Handschuh: '🧤',   // vehicles and places
  Auto: '🚗', Bus: '🚌', Zug: '🚆', Straßenbahn: '🚋', Fahrrad: '🚲', Motorrad: '🏍️', Lastwagen: '🚚', Traktor: '🚜', Flugzeug: '✈️', Hubschrauber: '🚁',
  Rakete: '🚀', Schiff: '🚢', Boot: '⛵', Rennwagen: '🏎️', Polizei: '🚓', Feuerwehr: '🚒', Krankenwagen: '🚑', Taxi: '🚕', Ampel: '🚦', Brücke: '🌉',
  Burg: '🏰', Kirche: '⛪', Krankenhaus: '🏥', Stadt: '🏙️', Berg: '⛰️', Vulkan: '🌋', Insel: '🏝️', Strand: '🏖️', Wüste: '🏜️',
  // nature and weather
  Sonne: '☀️', Mond: '🌙', Wolke: '☁️', Regen: '🌧️', Schnee: '❄️', Gewitter: '⛈️', Blitz: '⚡', Regenbogen: '🌈', Wind: '💨', Nebel: '🌫️',
  Feuer: '🔥', Baum: '🌳', Tanne: '🌲', Blume: '🌸', Rose: '🌹', Tulpe: '🌷', Sonnenblume: '🌻', Blatt: '🍃', Kaktus: '🌵', Erde: '🌍',
  Meer: '🌊', Welle: '🌊', Stein: '🪨', Holz: '🪵', Schneemann: '⛄', Planet: '🪐',
  // body and people
  Kopf: '🙂', Auge: '👁️', Ohr: '👂', Nase: '👃', Mund: '👄', Zahn: '🦷', Zunge: '👅', Hand: '✋', Fuß: '🦶', Bein: '🦵',
  Arm: '💪', Finger: '☝️', Gehirn: '🧠', Knochen: '🦴', Baby: '👶', Kind: '🧒', Junge: '👦', Mädchen: '👧', Mann: '👨', Frau: '👩',
  Oma: '👵', Opa: '👴', Familie: '👨‍👩‍👧', Koch: '🧑‍🍳', Pilot: '🧑‍✈️', Polizist: '👮', Arzt: '🧑‍⚕️', Lehrer: '🧑‍🏫', Bauer: '🧑‍🌾', König: '🤴',
  // sport, music, fun
  Fußball: '⚽', Tennis: '🎾', Basketball: '🏀', Pokal: '🏆', Medaille: '🏅', Gitarre: '🎸', Klavier: '🎹', Trommel: '🥁', Geige: '🎻',
  Trompete: '🎺', Flöte: '🪈', Musik: '🎵', Zirkus: '🎪', Clown: '🤡', Gespenst: '👻', Roboter: '🤖', Schatz: '💎', Piratenschiff: '🏴‍☠️',
  // a few verbs and adjectives that pictures show well
  schwimmen: '🏊', laufen: '🏃', schlafen: '😴', lachen: '😂', weinen: '😢', lesen: '📖', schreiben: '✍️', singen: '🎤', tanzen: '💃', kochen: '🍳',
  malen: '🎨', fliegen: '🛫', telefonieren: '📞', müde: '😴', traurig: '😢', fröhlich: '😄', krank: '🤒', heiß: '🥵', kalt: '🥶', wütend: '😠',
};
