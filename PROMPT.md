# Prompt: "Circuitus Insulae Danubiae"

Build a browser game that reproduces roughly the current state of this project. Work step by step, test in a headless or real browser after each step, and commit in small pieces.

## 1. Concept

A 3D cycling race over the real **Donauinsel in Vienna** (21.5 km, north to south), in a Roman look. The player rides a bike that is controlled by a **Bluetooth ergometer** (Web Bluetooth, FTMS and Cycling Power). Without a device, the game runs in a simulated mode with a power slider. Five AI riders race against the player.

UI language and code comments are **German**. German text is the i18n key.

## 2. Technical constraints

- Plain **three.js** (r14x, loaded from a CDN), **no build step, no framework, no bundler**. Served by `python3 -m http.server 8123` (`start.sh`). Avoid port 5000.
- A single large inline script in `index.html` holds the core game. Extra classic `<script>` files share its globals:
  `vienna_models.js`, `night_sky.js`, `shows.js`, `ship.js`, `music.js`, `panels.js`, `i18n.js`, `aura.js`, `fuchs_figur.js`, `bikelights.js`.
- Cache-busting by `?v=N` on every script tag. PWA with `manifest.webmanifest` (`orientation: "any"`) and `sw.js`.
- Debug URL parameters: `?auto`, `&z=0.3`, `&w=` (power), `&free`, `&stage=`, `&place=Name&pv=azimuth,tilt,distance`, `&lang=de|en|it|ru|ua|la|grc|ja|zh|sa`, `&night`, `&day`, `&view`.
- Write `README.md` (controls, features, parameters) and `CLAUDE.md` (architecture notes for future agents). Keep both in sync with the code.

## 3. Data pipeline (offline, in `data/`)

The game only loads `scene.json` (metadata, grid, manifest) and `scene.bin` (heights, classes, buildings, roads, bridges, track) at runtime.

- `fetch_osm.py`: fetch OSM data from Overpass in tile bounding boxes into `tiles_osm/`. It is restartable and only fetches missing tiles.
- `process.py` (numpy, scipy, Pillow):
  - Work in a rotated coordinate system with the island along +Z (main axis via SVD), 8 m cells, a 480 m band around the island, class 255 = outside.
  - Rasterise land classes from OSM polygons. Take terrain and water level from Terrarium DEM tiles.
  - Route the track with Dijkstra over island paths, excluding bridges and closing gaps with virtual links. Burn the track into the terrain, always at least 0.8 m above the water level. Build road and bridge chains.
  - The outer 12 m of the island counts as land.
- Geo conversion (duplicated in `process.py`, `vienna_models.js`, `night_sky.js`): `LAT0,LON0=48.226,16.43`, `KX=111320·cos(LAT0)`, `KY=110574`, then rotated by `SC.center` and `SC.axis`. Y is the height relative to the water level.

## 4. Core game (`index.html`)

- Renderer, fog, sky, procedural canvas textures (`TEX`), terrain, water with a mask, track, roads, OSM buildings, trees, bridges, Roman buildings, place labels.
- **Rider physics:** 80 kg, CdA 0.32, power in W to speed, rolling resistance and slope. Track position via `tf(s)` (point, tangent, grade; spacing 3 m) and `nearTrack`.
- **AI riders** with factors `AI_PF` (+10 %, +4 %, about 0 %, −4 %, −10 %, ±5 % fluctuation), same physics. Following the set power gives rank 3–4.
- **Ergometer rules:**
  - When connected, only real values count. Without data for more than 3 s, power is 0 W. The start needs at least 15 W.
  - `simPower` is the target power (slider, arrow keys), logged as `vorgabe_w`.
  - Resistance is sent as an FTMS target resistance level (`0x04`, level×10), not as a slope simulation, because the FITSHOW device only supports target resistance or target power (levels 1–24).
  - The setpoint is the **reported** level `ergo.res`: flat 11, +6 % gives 14, −3 % gives 8, linear in between. Sent value = setpoint + learned offset (`ergo.off`). Range `RES_MIN`/`RES_MAX` (default 8–14, localStorage `donauinsel.res`), at most 1 level per 1.5 s.
  - Cadence control `easeG` (below 60 rpm lower the resistance until 65, above 95 raise it until 90, at most +8 %) acts only on the resistance, not on the game physics.
- **HUD:** speed, power, heart rate, cadence, time, distance, kcal, resistance level. Panel "Rang" lists all six riders by track position with power, FTP and time and distance gap to the player. Gap times come from traces `e.tr`.
- **Cameras:** chase camera with 5 zoom levels (key V), free camera with OrbitControls, click on the world flies there. The free camera has far=14000 and sky.scale=8.
- **Training log:** one sample per second, CSV download with columns
  `uhrzeit, zeit_s, puls_bpm, geschwindigkeit_kmh, leistung_w, hoehe_m_ue_a, breite_lat, laenge_lon, szene_x_m, szene_z_m, strecke_m, arbeit_kj, energie_kcal, trittfrequenz_upm, steigung_prozent, widerstand_gesendet_stufe, widerstand_geraet_stufe, vorgabe_w`.
- **Menu, finish card and PWA:**
  - The overlay scrolls as a whole and the card is centred with `margin:auto`. On narrow or low screens (≤600 px wide or ≤520 px high) the card is compact.
  - In the menu, render only the surroundings (about 2.6 km) and pause rendering while the user scrolls. Otherwise touch scrolling stutters on phones.
  - Install button, help `?` with the instructions.
- **Panels** (`panels.js`): movable and minimisable, saved in localStorage `donauinsel.panel.*`. Positions outside the screen are discarded and moved panels are clamped back into view.

## 5. 3D detail (procedural, no external models)

Use merged non-indexed geometry (`mergeGeo` with position, normal, uv and vertex colour), jittered icosahedron "blobs" for crowns, and instanced meshes in chunks with distance culling.

- **Trees:** stone pines (slanted forked trunk, umbrella crown), holm oaks (clumpy crown), cypresses (pointed columns), bushes. Colour gradients. Keep the triangle count low.
- **Bridges:** projecting arch rings, cornice bands, parapet coping, lamps alternating left and right.
- **Roman buildings:** triumphal arches (round arch, keystone, relief panels, capitals, quadriga), Colosseum (cornices, stepped seating tiers, arena), Pantheon (dome rings, oculus, inscription), Castel Sant'Angelo (merlons, gate), Vittoriano (quadrigas, equestrian statue), ruins (capitals, broken columns).
- **Vienna landmarks** (`vienna_models.js`, real coordinates, own ground discs because they lie outside the 480 m band):
  - Donauturm: portal, joint rings, window slits, antenna struts, obstruction lights, emissive restaurant glass.
  - UNO-City: base ring, roof units, 60 coloured flagpoles.
  - Mexikokirche: buttresses, pinnacles, flying buttresses, portal steps.
  - `viennaZones()` hides overlapping OSM buildings.
- **Fuchs figure** "Königin Esther" (`fuchs_figur.js`) at the south end of the cypress avenue. **Red aura** with a ring above the player's head (`aura.js`). **Bike lights** (`bikelights.js`).

## 6. Night mode (`night_sky.js`, key N)

Star catalogue, NASA star map, galaxies, moon with ephemeris. It hangs as a child of `sky`, changes sun, hemisphere light and fog. The button text must stay translated (call `I18N.apply()` after setting it).

## 7. Night shows (`shows.js`, only at night and within 5 km)

- **Fireworks** at the Donauturm (particle system, 16000 points). Saturated pure colours. Burst shapes with random spatial tilt: sphere 28 %, ring 15 %, disk of four concentric rings 20 %, Saturn 17 %, spiral galaxy 20 %. Launch on every detected beat with a probability of 45–100 % depending on the volume of the whole band. A fallback timer (about 0.35–1.6 s) prevents long pauses. Flight time is a whole number of beats.
- **Lasers** at the Nordbrücke, with a water reflection via the water mask. Reflections weak (centre beam ×0.35, halo ×0.12). They pulse, widen and change hue on the beat and move faster with strong bass. Saturated colour with a core only 12 % towards white.

## 8. Ship (`ship.js`)

Mississippi paddle steamer "Danube Queen" (30 m × K=3) on a loop on the centre line of the eastern channel (Danube) between the Nordbrücke and the Jedleseer Brücke. Mirror image by projection onto the water with the water mask. At night: windows, string lights, searchlight, and LED contours (waterline, paddle wheels with spokes, chimney edges) with 6 LED programmes of 8 s each (rainbow, running light, pulse, alternating flash, sparkle, disco on the beat). Keep the glow subtle (small halo, faint light pool on the water).

## 9. Music (`music.js`)

Recording of the Blue Danube waltz (`assets/blaue_donau.mp3`) with a synthesiser fallback. An `AnalyserNode` (fftSize 1024) after the compressor feeds `window.musicLevel()` with `{on, vol, bass, mid, high, beat, n, period}`. Volume and onsets come from the whole band: `e=.35·bass+.4·mid+.25·high`, onset if `e > running average·1.2+.02` with a 230 ms minimum gap, beat period from the median of the intervals in (0.28, 1.2) s.

## 10. Languages (`i18n.js`)

de (keys), en, it, ru, ua (flag only, Russian texts), la (Latin), grc (Koine Greek, polytonic), ja, zh (simplified), sa (Sanskrit, Devanagari). Flag buttons in a popup menu (Greek flag for grc; Japan, China and India flags for ja, zh and sa). Static text via text-node matching in `apply()`, blocks with markup via `data-i="#name"`, dynamic text via `t('Text {0}', value)`, decimal separator `DEC()` (a point for en, ja, zh, sa). Every new UI text goes into all dictionaries (about 95 keys each). Text set via `textContent` must be followed by `I18N.apply()`. Never name a local variable `t`, because it shadows the translation function.

## 11. Testing and delivery

- Test with headless Chrome and the DevTools protocol. Check the console for errors, emulate a phone (390×560) and a connected ergometer (fake `ergo.connected`, `ergo.cp`, resistance level, heart rate), and check that the "Rang" table shows 6 rows.
- Software rendering is slow, so run long screenshot jobs in the background.
- Deploy via GitHub Pages from `main`. Commit only when asked, and push only on request.
