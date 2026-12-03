# Circuitus Insulae Danubiae

Rennstrecke über die gesamte Donauinsel (Nord → Süd) im Rom-Look, per Ergometer steuerbar.

## Screenshots
![Verfolgerkamera am Tag: Zypressenallee, Neue Donau, Donauturm am Horizont](docs/verfolger.jpg)
*Verfolgerkamera tagsüber mit KI-Gegnern und gelber Route*

![Nachtmodus mit Vollmond, Sternen und Feuerwerk](docs/nacht.jpg)
*Nachtmodus (Taste N) mit Mond, Sternen, Fahrradlicht und Feuerwerk*

## Starten
`./start.sh` → http://localhost:8123 (Chrome/Edge; Web Bluetooth braucht localhost/https).

## Ergometer
- Bluetooth FTMS (Indoor Bike Data) oder Cycling Power; Watt treiben den Fahrer (Physikmodell: 80 kg, CdA 0,32).
- Cadence und Puls werden angezeigt, falls vom Gerät geliefert.
- Der Regler „Widerstand (Steigung)" wirkt im Spiel und wird per FTMS-Simulationsparameter ans Gerät gesendet.
- Ohne Gerät: ↑/↓ (Shift = ±25 W) oder Regler.

## Steuerung
←/→ bzw. A/D lenken · P Pause · C Kamera · R Neustart

## Welt
- Streifen von 770 m Breite: Neue Donau (West), Insel, Donau (Ost), Ufermauern mit Arkaden – kein Quadrat.
- Maßstab 1:4 (5,25 km), 1:2 oder 1:1 (21 km).
- Rom-Elemente: Pinien, Zypressenallee, Triumphbögen (Start/Checkpoints/Ziel), römische Bogenbrücken, Kolosseum, Pantheon, Castel Sant'Angelo, Vittoriano, Aquädukte, Trajanssäulen, Obelisken, SPQR-Banner.
- Debug: `?auto&z=0.3` startet direkt bei 30 % der Strecke.
