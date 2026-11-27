# School words for grade 3 at a German school abroad (curriculum based on Baden-Württemberg):
# maths terms, Sachunterricht topics, worksheet instructions, classroom things, and the learner's interests
# (racing, flying, tennis). Topic keys feed the dictionary's topic lists and the games.
TOPICS = {
    'mathe': """Zahl Ziffer Zahlenstrahl Nachbarzahl Vorgänger Nachfolger Einer Zehner Hunderter Tausender Stellenwert Stellenwerttafel
plus minus mal geteilt rechnen addieren subtrahieren multiplizieren dividieren Aufgabe Ergebnis Summe Differenz Produkt Rest
Rechenweg Überschlag überschlagen schätzen verdoppeln halbieren Hälfte Viertel Drittel gerade ungerade Einmaleins Reihe
Malaufgabe Plusaufgabe Minusaufgabe Umkehraufgabe Tauschaufgabe Platzhalter vergleichen groß kleiner gleich ungefähr runden
Zehnerübergang Zahlenmauer Rechendreieck Rechenkette Tabelle Diagramm Strichliste Muster Würfel Quader Kugel Zylinder Kegel Pyramide
Fläche Kreis Dreieck Viereck Quadrat Rechteck Ecke Kante Seite Linie Gerade Strecke Punkt Lineal Geodreieck Zirkel spiegeln
Spiegelachse symmetrisch Umfang messen Meter Zentimeter Millimeter Kilometer Gramm Kilogramm Liter Euro Cent Uhrzeit Stunde Minute
Sekunde Kalender Datum Sachaufgabe Frage Antwort Lösung Probe Wahrscheinlichkeit wahrscheinlich unmöglich sicher""",
    'sache': """Körper Herz Lunge Magen Skelett Knochen Muskel Gehirn Zahn Gebiss Sinn Ohr Auge Nase Haut Zunge gesund Ernährung Vitamin
Pflanze Wurzel Stängel Blatt Blüte Samen Frucht keimen wachsen Baum Laubbaum Nadelbaum Wald Wiese Hecke Teich Insekt Biene Ameise
Schmetterling Raupe Puppe Käfer Spinne Säugetier Vogel Feder Nest Igel Eichhörnchen Fuchs Reh Fisch Kieme Frosch Kaulquappe
Lebensraum Nahrungskette Tier Haustier Wetter Temperatur Thermometer Grad Wolke Regen Schnee Gewitter Blitz Donner Wind Sturm
Jahreszeit Frühling Sommer Herbst Winter Sonne Mond Erde Planet Stern Weltall Tag Nacht Wasser Wasserkreislauf verdunsten
Dampf Eis schmelzen gefrieren flüssig fest Luft Feuer brennen Strom Stromkreis Batterie Kabel Schalter Lampe Magnet anziehen
abstoßen Experiment Versuch Vermutung Beobachtung beobachten Ergebnis Karte Landkarte Kompass Norden Süden Osten Westen Himmelsrichtung
Weg Plan Verkehr Ampel Fahrrad Helm Zebrastreifen Vulkan Berg Fluss Meer Insel Land Stadt Dorf Hauptstadt Familie Gemeinde Regel
Müll Recycling Umwelt Energie Zeit früher heute Steinzeit Ritter Burg""",
    'aufgabe': """kreisen einkreisen unterstreichen markieren verbinden ergänzen einsetzen ankreuzen ausmalen anmalen abschreiben aufschreiben
ordnen zuordnen sortieren nummerieren vergleichen erklären begründen beschreiben beschriften zeichnen malen ausschneiden aufkleben
falten lesen vorlesen nachlesen nachschlagen überprüfen kontrollieren korrigieren besprechen erzählen notieren berechnen lösen finden
suchen übertragen fortsetzen Arbeitsblatt Heft Mappe Buch Seite Zeile Spalte Lücke Satz Wort Silbe Buchstabe Vokal Konsonant
Nomen Verb Adjektiv Artikel Einzahl Mehrzahl Satzzeichen Punkt Komma Fragezeichen Ausrufezeichen Wörterbuch Partner Partnerin
Gruppe Tafel Pause Hausaufgabe Federmappe Radiergummi Spitzer Bleistift Füller Schere Kleber Ranzen Klasse Lehrer Lehrerin""",
    'rennen': """Rennwagen Rennen Rennstrecke Kurve Gerade Runde Start Ziel Zielflagge Boxenstopp Box Reifen Motor Lenkrad Helm Fahrer Fahrerin
Team Pokal Sieger Siegerin Podest überholen bremsen beschleunigen Geschwindigkeit schnell langsam Tank Benzin Flügel Startaufstellung""",
    'flug': """Flugzeug Flughafen Pilot Pilotin Cockpit Kapitän Tower Startbahn Landebahn starten landen fliegen Flügel Triebwerk Rad Fahrwerk
Höhe Höhenmesser Wolke Gepäck Koffer Ticket Pass Abflug Ankunft Passagier Sicherheitsgurt anschnallen Turbulenz Himmel Kurs""",
    'tennis': """Tennis Schläger Ball Netz Platz Linie Aufschlag Punkt Satz Spiel Match Turnier Finale Gegner Gegnerin Trainer Trainerin
Vorhand Rückhand Volley gewinnen verlieren zurückspielen Schiedsrichter Schiedsrichterin""",
}

# compounds German Wiktionary lacks: article given by hand
MANUAL = {'Nachbarzahl': 'die', 'Stellenwerttafel': 'die', 'Rechenweg': 'der', 'Malaufgabe': 'die', 'Plusaufgabe': 'die',
          'Minusaufgabe': 'die', 'Umkehraufgabe': 'die', 'Tauschaufgabe': 'die', 'Zehnerübergang': 'der', 'Zahlenmauer': 'die',
          'Rechendreieck': 'das', 'Rechenkette': 'die', 'Spiegelachse': 'die', 'Zielflagge': 'die', 'Startaufstellung': 'die'}
