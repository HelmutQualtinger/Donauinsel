# Circuitus Insulae Danubiae

Rennstrecke über die gesamte Donauinsel (Nord → Süd) im Rom-Look, per Ergometer steuerbar.

## Screenshots
![Verfolgerkamera am Tag: Zypressenallee, Neue Donau, Donauturm am Horizont](docs/verfolger.jpg)
*Verfolgerkamera tagsüber mit KI-Gegnern und gelber Route*

![Nachtmodus mit Vollmond, Sternen und Feuerwerk](docs/nacht.jpg)
*Nachtmodus (Taste N) mit Mond, Sternen, Fahrradlicht und Feuerwerk*

## Starten
`./start.sh` startet den lokalen Server (Port 8123), wartet bis er antwortet und öffnet dann den Browser → http://localhost:8123 (Chrome/Edge; Web Bluetooth braucht localhost/https). Beenden mit Strg+C.

Ohne Server geht es auch: `index.html` direkt öffnen (`file://`). Die Daten kommen dann aus `local/`, erzeugt mit `python3 data/bundle_local.py` (läuft am Ende von `process.py` automatisch).
Live-Version: https://helmutqualtinger.github.io/Donauinsel/

## Ergometer
- Bluetooth FTMS (Indoor Bike Data) oder Cycling Power; die gemessenen Watt treiben den Fahrer (Physik: Fahrer + Rad 80 kg einstellbar, CdA 0,32). Trittfrequenz und Puls werden angezeigt, falls vom Gerät geliefert.
- **Ist ein Ergometer verbunden, zählen nur seine Werte.** Kommen keine Daten (nicht treten), sind es 0 W und der Fahrer rollt aus. Das Rennen startet erst, wenn du trittst (ab 15 W), ohne Countdown.
- Der Regler „Simulierte Leistung" gibt dann nur das Tempo der Mitfahrer vor (180 W = Grundtempo). Ohne Gerät treibt er deinen Fahrer: ↑/↓ (Shift = ±25 W) oder Regler, Start mit Countdown.
- **Steigung/Widerstand:** echte Steigung aus dem Höhenmodell plus „Zusatzwiderstand“ (0–10 %) werden im Spiel berechnet. Ans Gerät geht eine **Zielwiderstandsstufe** (FTMS `0x04`). Maßgeblich ist die vom Gerät **gemeldete** Stufe (sie liegt beim FITSHOW eine Stufe unter der gesendeten, das Spiel lernt den Versatz selbst): in der Ebene Stufe 11, ab +6 % Steigung 14, ab −3 % Gefälle 8, dazwischen linear; Änderung höchstens 1 Stufe je 1,5 s; Begrenzung im Feld „Widerstandsstufe am Gerät“ (Standard 8 bis 14). Im Log: `widerstand_gesendet_stufe`, `widerstand_geraet_stufe` und `vorgabe_w` (Vorgabeleistung am Regler).
- **Automatische Widerstandsregelung nach Trittfrequenz:** unter 60 U/min wird der Widerstand gesenkt, bis sie wieder ≥ 65 liegt; über 95 U/min wird er erhöht (bis +8 %), bis sie wieder ≤ 90 liegt. Im Normalbereich kehrt er langsam zum Sollwert zurück. Angezeigt im Ergometer-Panel („· −x % Entlastung" bzw. „· +x % mehr").
- **Gewicht** (Fahrer + Rad, 40–200 kg) im Ergometer-Panel; gilt für alle Fahrer gleich und wird gespeichert.
- **Schiff und Klappbrücken:** der Raddampfer „Danube Queen“ begleitet dich auf dem Wasser über die ganze Insel von Nord nach Süd. Wo er eine Brücke kreuzt, klappt die Fahrbahn auf, sobald er sich nähert, und schließt wieder, wenn er durch ist.
- Anzeigen: Tacho mit Watt, U/min, Steigung, **kumulierten kcal** (Arbeit / (4,184 · 24 % Wirkungsgrad)) und Puls; Rangliste mit Watt, FTP und Zeit-/Streckenabstand.

## Mitfahrer
Fünf KI-Fahrer, deren Leistung sich an deiner **Vorgabeleistung** (Regler „Simulierte Leistung") orientiert: zwei sind stärker (etwa +10 % und +4 %), einer ungefähr gleich stark (−1 % bis +2 %), zwei schwächer (−4 % und −10 %), mit leichter Schwankung (±5 %) und zufälliger Zuordnung zu den Namen. Hältst du die Vorgabe, liegst du auf Platz 3 oder 4 von 6. Sie fahren nach derselben Physik wie du (gleiches Gewicht, gleicher Rollwiderstand): Beschleunigung aus dem Stand, Berge bremsen, Gefälle beschleunigt. In der Rangliste zeigt „Watt" ihre tatsächliche Leistung, „FTP" ihre Grundleistung, bei dir die Vorgabe.

## Trainingslog
Ab dem Start wird jede Sekunde ein Datensatz geschrieben: Uhrzeit, Zeit, Puls, Geschwindigkeit, Watt, Höhe, Koordinaten (lat/lon und Szene), gefahrene Strecke, Arbeit (kJ), kcal, Trittfrequenz, Steigung. Download als CSV über „Log als CSV" (Ansicht-Panel und Zielzusammenfassung); ein Neustart löscht das Log.

## Steuerung und Ansicht
- ←/→ bzw. A/D lenken · P Pause · R Neustart · N Nacht · M Musik · F Show
- **V** schaltet durch 5 Zoomstufen der Verfolgerkamera (von bodennah bis 500 m Höhe, 30° hinter dem Fahrer); „Frei" (Zoom 3–5000 m) im Ansicht-Panel, Klick auf Gelände fliegt dorthin.
- Panels sind verschiebbar und minimierbar. Die Kamera schwenkt leicht hin und her (abschaltbar), FPS-Anzeige und Auto-Qualität (adaptive Auflösung) im Ansicht-Panel.
- URL-Parameter: `?auto` startet ohne Menü · `&z=0.3` bei 30 % der Strecke · `&w=250` Simulationsleistung · `&free` freie Kamera · `&night` Nachtmodus (`&night=0` oder `&day` = Tag) · `&view=1`…`5` Verfolger-Zoomstufe, `&view=free` freie Kamera · `&lang=de|en|it|ru|ua|la|grc|ja|zh|sa` Sprache · `&stage=…` Etappe · `&place=Kolosseum` (Teil des Ortsnamens) setzt die freie Kamera direkt an einen Ort, optional `&pv=Azimut,Neigung,Abstand`.

## Nacht und Shows
Nachtmodus mit Sternkatalog, Mond (Ephemeride), Fahrradlichtern (Scheinwerfer, Rücklicht) und dunklem Fluss. Nur nachts und nur in der Nähe (< 5 km): Feuerwerk am Donauturm und Lasershow an der Nordbrücke, beide spiegeln sich im Wasser. Musik: Donauwalzer (U.S. Marine Band, gemeinfrei).

## Welt
- Reale Donauinsel (21,5 km, Nord → Süd) aus OpenStreetMap und Höhenmodell, ohne Begrenzungsmauer; die Durchfahrten unter den Brücken sind mindestens 3,5 m hoch.
- Rom-Elemente: Pinien, Zypressenallee, Triumphbögen (Start/Checkpoints/Ziel), römische Bogenbrücken, Kolosseum, Pantheon, Castel Sant'Angelo, Vittoriano, Aquädukte, Trajanssäulen, Obelisken, SPQR-Banner.
- Wiener Wahrzeichen: Donauturm, UNO-City, Mexikokirche.

- **Sprache:** Deutsch, Englisch, Italienisch, Russisch (auch über die ukrainische Flagge), Latein, Altgriechisch (Koine), Japanisch, Chinesisch und Sanskrit, umschaltbar über die Flaggen oben rechts (gespeichert in localStorage `donauinsel.lang`, sonst Browsersprache). Texte und Übersetzungen stehen in `i18n.js`. Das CSV-Log bleibt deutsch.
