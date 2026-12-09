# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projekt

„Circuitus Insulae Danubiae": 3D-Rennspiel (three.js, kein Build-Schritt, kein Framework) über die reale Donauinsel in Wien (21,5 km, Nord → Süd) im Rom-Look, per Bluetooth-Ergometer (FTMS / Cycling Power) steuerbar. Sprache der UI und Kommentare: Deutsch. Siehe `README.md` für Steuerung und Spielinhalte.

## Starten

- `./start.sh` startet `python3 -m http.server 8123` und öffnet http://localhost:8123 (Chrome/Edge; Web Bluetooth braucht localhost/https). Port 5000 meiden (macOS AirPlay).
- Es gibt keine Tests, keinen Linter, keinen Bundler. Änderungen an `*.js`/`index.html` einfach neu laden (Cmd+Shift+R). Der Python-Server cached aggressiv: Bei Änderungen an einem Skript die Version im `<script src="x.js?v=N">` in `index.html` erhöhen.
- Debug-URL: `?auto` startet direkt ohne Menü; `&z=0.3` bei 30 % der Strecke; `&free` freie Kamera; `&stage=…` Etappe.

## Datenpipeline (einmalig, offline → `scene.json` + `scene.bin`)

Das Spiel lädt zur Laufzeit nur `scene.json` (Metadaten, Raster, Manifest) und `scene.bin` (Rohdaten: Höhen, Klassen, Gebäude, Straßen, Brücken, Strecke). Fehlen sie, bleibt der Start-Knopf deaktiviert („Fehler beim Laden …").

```
cd data
python3 fetch_osm.py   # OSM von Overpass in Kachel-BBoxen -> tiles_osm/t*.json, osm_water.json (langsam, Kacheln scheitern oft; erneut starten holt nur fehlende nach)
python3 process.py     # -> ../scene.json, ../scene.bin (braucht numpy, scipy, Pillow; liest tiles/ = Terrarium-Höhenkacheln, island.json)
```

`process.py` arbeitet in einem gedrehten Koordinatensystem (Insel entlang +Z, Hauptachse per SVD, 8-m-Zellen, 480 m Band um die Insel plus das Gebiet bis zur Alten Donau mit Donaupark und UNO-City aus `extent.py`, Klasse 255 = außerhalb). Wichtige Schritte: Landklassen aus OSM-Polygonen rastern → Gelände/Wasserspiegel aus DEM → Strecke per Dijkstra über Inselwege (Brücken ausgeschlossen, Lücken per „virtuelle Links") → Strecke ins Gelände einbrennen, immer ≥ 0,8 m über dem Wasserspiegel → Straßen/Brückenketten. Der Rand der Insel (äußere 12 m) gilt immer als Land (Raster-Schlupf).

Geo-Umrechnung (in `process.py`, `vienna_models.js`, `night_sky.js` jeweils dupliziert): `LAT0,LON0=48.226,16.43`, `KX=111320·cos(LAT0)`, `KY=110574`, dann um `SC.center`/`SC.axis` ins Szenensystem rotiert. Szenen-Norden = `(axis[0],0,-axis[1])`, Osten = `(axis[1],0,axis[0])`. Y = Höhe relativ zum Wasserspiegel (`SC.waterLevel`).

## Laufzeit-Architektur

- `index.html` (~1500 Zeilen, ein großes Inline-Script) enthält alles Kernspiel: Renderer/Szene, prozedurale Canvas-Texturen (`TEX`), `loadData`/`buildWorld` (Terrain, Strecke, Straßen, Gebäude, Brücken, Bäume, römische Bauten, Orte), Fahrer-Physik (80 kg, CdA 0,32; Watt → Geschwindigkeit), KI-Gegner, HUD, Kamera-Modi (0/1 Verfolger, 2 frei per OrbitControls) und Ergometer-Bluetooth. Globale Zustände (`SC`, `DT`, `world`, `camMode`, `fly`, `follow`, `state`) werden von den Zusatzskripten genutzt.
- Zusatzskripte (klassische `<script>` mit Zugriff auf die globalen const/let aus `index.html`):
  - `vienna_models.js`: Donauturm, UNO-City, Mexikokirche als prozedurale Modelle an echten Koordinaten (eigene Bodenscheibe nur, wo die OSM-Daten fehlen: Mexikokirche am Rand; Vorplatz bei der UNO-City). `buildVienna()` wird in `buildWorld()` aufgerufen; `viennaZones()` blendet überlagernde OSM-Gebäude in `buildBuildings()` aus; `VIENNA` füttert die Orte-Liste.
  - `night_sky.js`: Nachtmodus (`setNight`, Taste N). Sternkatalog, NASA-Sternkarte, Galaxien, Mond mit Ephemeride; hängt als Kind an `sky`, ändert `sun`/`SUN`, Hemisphärenlicht und Nebel. Daten in `assets/`.
  - `panels.js`: Panels verschiebbar/minimierbar (localStorage-Schlüssel `donauinsel.panel.*`).
- Lade-Reihenfolge in `index.html`: three → OrbitControls → `vienna_models.js` → Hauptscript → `night_sky.js` → `panels.js` (die beiden letzten greifen auf DOM-Elemente zu, müssen also nach dem HTML stehen).
- Wichtige Konventionen im Hauptscript: Höhe über `hAt(x,z)`, Streckenposition über `tf(s)` (Punkt + Tangente + Steigung, Abstand `TS=3 m`), nächste Streckenstelle über `nearTrack`/`distTrack` (Hash `TH`). Brückendecks werden in `buildBridges` so angehoben, dass sie die Strecke mit ≥ 6,5 m Abstand überqueren. Freie Kamera: `updateCamera` hält die Kamera ≥ 2,5 m über Boden/Wasser; Klick (ohne Ziehen) auf die Welt fliegt dorthin (`fly`).
- Fernsicht: In der freien Kamera ist `camera.far=14000` und `sky.scale=8`, sonst `far=1800`; Himmelsobjekte (Sterne, Mond) liegen deshalb als Kinder von `sky`.

- **Rangliste:** `orderUpdate()` (aus dem HUD-Takt, Tabelle `#vOrder` im Panel „Rang“) listet alle sechs Fahrer nach Strecke: Leistung (du: gemessen; KI: aus Tempo und Steigung mit `pOf()` geschätzt, geglättet), FTP (du: Vorgabeleistung `simPower`; KI: Leistung ihres Grundtempos `base·AISC` in der Ebene) sowie Zeit- und Streckenabstand zu dir (+ = vor dir). Die Zeit kommt aus den Spuren `e.tr` = `[Rennzeit, Strecke]` je Fahrer (alle 0,5 s).
- **Ergometer-Regeln** (`getPower`, `update`): verbunden = nur echte Werte (ohne Daten > 3 s: 0 W), Start erst ab 15 W; `simPower` ist die Vorgabeleistung: die Mitfahrer fahren mit `simPower·e.pf` (`AI_PF`: +10 %, +4 %, ≈0 %, −4 %, −10 %, ±5 % Schwankung, gleiche Physik/Rollwiderstand wie du) → bei Einhaltung der Vorgabe Platz 3–4. Trittfrequenz-Regelung: `easeG` (< 60 U/min senken bis ≥ 65, > 95 erhöhen bis ≤ 90, max. +8 %). Gewicht `MASS` gilt für alle; 
- **Culling:** Instanzierte Meshes liegen in Abschnitten (`instChunk`, `CHROWS`=96 Zeilen ≈ 770 m) in `chunksVis`; `instChunk` berechnet je Abschnitt eine Hüllkugel (three r14x kennt keine für `InstancedMesh`, daher `frustumCulled=false`). Die Schleife blendet Abschnitte außerhalb des Abstands (`reach`) oder des Kamera-Frustums aus und lässt nur Abschnitte nahe der Schattenbox (`shadowNear`, ±90 m um `sun.target`) Schatten werfen. Bäume liegen in Zellen von 384 × 384 m und haben ab `LOD_D`=160 m vereinfachte Geometrien (`lo` in `instChunk`; `null` = fern ausblenden); hinter `scene.fog.far` wird nichts gezeichnet. Brückenfahrbahn und -mauerwerk sind je Abschnitt eigene Meshes. Stämme enden ab `TRUNK_D`=600 m; `tinyCull()` schaltet kleine Einzel-Meshes (Radius < 6 m) ab ≈ 400 × Radius über `layers` ab (Fahrer ausgenommen).
- **Kamera:** `ZOOM`-Tabelle (5 Verfolgerstufen, Taste V), `zoomLv`/`setZoom`; die freie Ansicht ist getrennt (`camMode===2`).
- **Zusatzskripte:** `shows.js` (Feuerwerk Donauturm, Laser Nordbrücke inkl. Wasserspiegelung über Wassermaske; nur nachts, < 5 km), `bikelights.js` (Fahrradlichter), `aura.js` (rote Aura mit Ring über dem Kopf des eigenen Fahrers `me`), `fuchs_figur.js` (Figur „Königin Esther“ von Ernst Fuchs, prozedural, aus FuchsVilla kopiert; Südende der Zypressenallee neben der Strecke), `kanal.js` (Schifffahrtsrinne: Mittellinie des östlichen Wasserlaufs über die ganze Insel aus dem Wasserraster, `shipChannel/shipCAt/shipSAtZ`, `shipCross` = Kreuzung Brücke/Rinne; lädt vor dem Hauptskript, `bridgeLeaves` = Klappen), `ship.js` (Mississippi-Raddampfer „Danube Queen“, 30 m × `K`=3, **folgt dem Fahrer** auf der Rinne von Nord nach Süd, immer 30 m südlich (voraus) des Fahrers, max. 40 m/s; hält 75 m vor einer noch geschlossenen Brücke an; Brückenklappen öffnen 220 m vorher und schließen 85 m nach dem Schiff; Spiegelung per Projektion auf die Wasserfläche mit Wassermaske; nachts beleuchtet mit Fenstern, Lichterketten, Suchscheinwerfer, LED-Konturen), **Klappbrücken:** `buildBridges` schneidet dort, wo die Rinne eine Brücke kreuzt (Winkel ≥ 65°), ±22 m Fahrbahn und ein Joch heraus und setzt zwei Klappen (`bridgeLeaves`, Drehung um `rotation.z`); `buildWorld` läuft zweimal, deshalb wird `bridgeLeaves` dort geleert), `music.js` (Donauwalzer-Aufnahme `assets/blaue_donau.mp3`, Synth-Fallback). Trainingslog: `LOG`/`logSample`/`downloadLog` in `index.html`.
- **Strecke/Brücken:** Radweg-Bänder liegen auf gemeinsamer Höhe (`LIFT`, `f.yr`), Fahrer fahren auf `yr`; `buildBridges` lässt Joche weg, die die Strecke blockieren (`routeCheck()` prüft in der Konsole).
- Service Worker: bei Änderungen `CACHE` in `sw.js` hochzählen (das Handy braucht danach zwei Neuladevorgänge).
- **Widerstand am Gerät:** `resTarget`/`sendLevel` (FTMS 0x04, Stufe×10) statt Steigungs-Simulation (das FITSHOW-Gerät kann nur Zielwiderstand/Zielleistung, Stufen 1–24). Sollwert ist die **gemeldete** Stufe (`ergo.res`): eben 11, +6 % → 14, −3 % → 8; gesendet wird Soll + gelernter Versatz (`ergo.off`, Gerät meldet 1 weniger); Bereich `RES_MIN`/`RES_MAX` (Standard 8–14, localStorage `donauinsel.res`), max. 1 Stufe je 1,5 s. Die Trittfrequenzregelung (`easeG`) wirkt nur auf diesen Widerstand, nicht auf die Spielphysik.
- **Mehrsprachigkeit:** `i18n.js` (de/en/it/ru/la/grc/ja/zh/sa/gsw): Schlüssel = deutscher Text. Statische Texte per Textknoten-Abgleich (`apply()`), Blöcke mit Markup über `data-i="#name"`, dynamische Texte über `t('Text {0}', wert)`, Dezimaltrenner `DEC()`. Neue UI-Texte immer in `D.en`/`D.it`/`D.ru`/`D.la`/`D.grc`/`D.ja`/`D.zh`/`D.sa`/`D.gsw` eintragen; per JS gesetzte UI-Texte (`textContent=…`) danach mit `I18N.apply()` übersetzen lassen; `I18N.hooks` für Neuaufbau nach Sprachwechsel. Flaggen = `#lang`.
