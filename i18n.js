/* Mehrsprachigkeit (de / en / it / ru / la / grc = Koine-Griechisch). Schlüssel = deutscher Originaltext; Deutsch ist die Quelle, en/it stehen in D.
   - statische Texte: Textknoten/Attribute (title, label) werden per Textvergleich ersetzt (Original wird gemerkt),
   - Blöcke mit Markup: Elemente mit data-i="#name" (innerHTML),
   - dynamische Texte: t('Schlüssel {0}', wert). Sprache: localStorage 'donauinsel.lang', sonst Browsersprache. */
(() => {
  const D = {
    en: {
      'U/min': 'rpm', 'Hilfe (H)': 'Help (H)', 'Verfolger': 'Chase', 'Steigung': 'Grade', 'Stufe': 'Level', 'Puls': 'Pulse', 'Platz': 'Rank', 'Zeit': 'Time',
      'Strecke · Höhe': 'Distance · Altitude', 'Abstand': 'Gap', 'Ergometer': 'Ergometer', 'Ergometer verbinden': 'Connect ergometer',
      'nicht verbunden – Simulation': 'not connected – simulation', 'Simulierte Leistung': 'Simulated power',
      'echte Steigung aus Höhenmodell': 'real grade from elevation model', 'Widerstandsstufe am Gerät': 'Resistance level on device', 'bis': 'to',
      'Gewicht Fahrer + Rad': 'Rider + bike weight', 'Zusatzwiderstand': 'Extra resistance', 'Ansicht': 'View',
      'Frei (Zoom 3–5000 m)': 'Free (zoom 3–5000 m)', 'Beschriftung': 'Labels', 'Nacht': 'Night', 'Route gelb': 'Yellow route', '♪ Walzer': '♪ Waltz',
      'Donauwalzer (Taste M)': 'Danube Waltz (key M)', 'Log als CSV (': 'Log as CSV (',
      'Sekündliches Trainingslog als CSV herunterladen': 'Download per-second training log as CSV',
      'Orte …': 'Places …', 'Übersicht (Google-Earth-Ansicht)': 'Overview (Google Earth view)', 'Nah': 'Close', 'Draufsicht': 'Top view',
      'Wahrzeichen Wien': 'Vienna landmarks', 'Orte entlang der Strecke': 'Places along the route',
      'Fahrer folgen (freie Ansicht)': 'Follow rider (free view)', 'Kamera schwenkt': 'Camera pans', 'Auto-Qualität': 'Auto quality',
      'Show (F, nur Nacht)': 'Show (F, night only)', 'Sternbilder': 'Constellations', 'Vollmond (statt realer Phase)': 'Full moon (instead of real phase)',
      'DONAUINSEL · VON NORD NACH SÜD · ROMA': 'DANUBE ISLAND · FROM NORTH TO SOUTH · ROMA', 'Etappe:': 'Stage:',
      'Ganze Donauinsel Nord → Süd': 'Whole Danube Island north → south', 'Nordabschnitt (1. Drittel)': 'North section (1st third)',
      'Mittelabschnitt (2. Drittel)': 'Middle section (2nd third)', 'Südabschnitt (3. Drittel)': 'South section (3rd third)',
      'Sprint 5 km ab Nordspitze': 'Sprint 5 km from the north tip', 'Lade Karten- und Höhendaten …': 'Loading map and elevation data …',
      'Ergometer verbinden & starten': 'Connect ergometer & start', 'App installieren': 'Install app',
      'Finis · Ziel erreicht': 'Finis · Finish reached', 'Nochmal': 'Again', 'Log als CSV': 'Log as CSV', 'Fahrer': 'Rider',
      'NORD': 'NORTH', 'SÜD': 'SOUTH', 'Tacho': 'Speedo', 'Rang': 'Rank', 'Verlauf': 'Profile',
      'Ziehen zum Verschieben · Doppelklick: zurücksetzen': 'Drag to move · double-click: reset', 'Minimieren / Wiederherstellen': 'Minimize / restore',
      'Web Bluetooth fehlt – Chrome/Edge über http://localhost nutzen': 'Web Bluetooth missing – use Chrome/Edge via http://localhost',
      'Verbindung getrennt – Simulation': 'Disconnected – simulation', 'verbinde …': 'connecting …',
      '✔ {0} (Widerstand Stufe {1}–{2})': '✔ {0} (resistance level {1}–{2})', '✔ {0}': '✔ {0}', 'Fehler: {0}': 'Error: {0}',
      'Trete an, um zu starten …': 'Start pedalling to begin …',
      'Noch keine Daten – Log füllt sich ab dem Start im Sekundentakt': 'No data yet – the log fills every second from the start',
      'Platz {0} von {1}': 'Rank {0} of {1}', 'Verfolger {0}/{1}': 'Chase {0}/{1}', 'Kamera {0}/{1} · {2}': 'Camera {0}/{1} · {2}',
      'bodennah': 'ground level', '{0} m hoch': '{0} m up', ' · −{0} % Entlastung': ' · −{0} % relief', ' · +{0} % mehr': ' · +{0} % more',
      'Widerstandsstufe vom Gerät gemeldet; in Klammern: gesendeter Sollwert (Bereich {0}–{1})': 'Resistance level reported by the device; in brackets: target sent (range {0}–{1})',
      '{0} m ü. A.': '{0} m a.s.l.', '{0} Uhr · Mond {1} % · {2}': '{0} · Moon {1} % · {2}', '{0}° hoch': '{0}° high', 'unter dem Horizont': 'below the horizon',
      'Brücke {0}': 'Bridge {0}', 'Lade scene.json …': 'Loading scene.json …', 'Lade scene.bin (Gelände, Gebäude, Straßen) …': 'Loading scene.bin (terrain, buildings, streets) …',
      'Daten geladen': 'Data loaded', 'Baue Gelände, Gebäude, Brücken …': 'Building terrain, buildings, bridges …',
      'Bereit – Strecke {0} km, {1} Gebäude, {2} Brücken': 'Ready – route {0} km, {1} buildings, {2} bridges',
      'Fehler beim Laden: {0} – bitte data/process.py ausführen und per http://localhost starten.': 'Loading error: {0} – please run data/process.py and start via http://localhost.',
      '#intro': 'The real Danube Island from OpenStreetMap data with an elevation model (Terrarium/DGM): the Danube on one side, the New Danube on the other, the real bridges as Roman arch bridges – all in the style of the Eternal City: stone pines, triumphal arches, SPQR banners, Colosseum and Pantheon.',
      '#li1': '<b>Ergometer:</b> Bluetooth (FTMS / Cycling Power) – your watts drive the rider, the resistance level is sent to the device; the race starts as soon as you pedal. Without a device: <kbd>↑</kbd>/<kbd>↓</kbd> or slider.',
      '#li2': '<b>View:</b> <kbd>V</kbd> cycles through 5 zoom levels (up to 500 m altitude); the free view offers zoom from 3 m to 5000 m, a places list and labels. <kbd>N</kbd> night with fireworks and laser show, training log as CSV.',
      '#keys': '<kbd>←</kbd><kbd>→</kbd> steer · <kbd>↑</kbd><kbd>↓</kbd> watts · <kbd>V</kbd> view · <kbd>P</kbd> pause · <kbd>R</kbd> restart<br>Free view: <b>click</b> on terrain = fly there · drag = rotate · <kbd>N</kbd> night',
      '#help': "<h1>Help</h1>\n<h3>Goal</h3><p>Ride the whole Danube Island (21.5 km, north → south) against five rivals. Your position is shown in the “Rank” panel.</p>\n<h3>With an ergometer</h3><p>“Connect ergometer” (Chrome/Edge, Bluetooth FTMS). The race starts as soon as you pedal. When connected only real values count; the simulated power is just a reference for the rivals. Resistance is sent to the device as a level (shown as “Level” in the speedo); set your weight and the level range in the Ergometer panel.</p>\n<h3>Without an ergometer</h3><p><kbd>↑</kbd>/<kbd>↓</kbd> (with Shift ±25) or the slider for power, <kbd>←</kbd>/<kbd>→</kbd> to steer.</p>\n<h3>Keys</h3><p><kbd>V</kbd> view (5 zoom levels) · <kbd>P</kbd> pause · <kbd>R</kbd> restart · <kbd>N</kbd> night · <kbd>F</kbd> show (at night) · <kbd>M</kbd> music · <kbd>H</kbd> or <kbd>?</kbd> this help · <kbd>Esc</kbd> close</p>\n<h3>Free view</h3><p>Click on the terrain = fly there · drag = rotate · mouse wheel = zoom · places list in the “View” panel.</p>\n<h3>Panels &amp; log</h3><p>Drag panels by the grip <kbd>⠿</kbd>, minimize with <kbd>–</kbd>. “Log as CSV” downloads your per-second training log. Choose the language with the flag at the top right. The game keeps running while this help is open.</p>",
      '#attr': 'Map data © OpenStreetMap contributors (ODbL) · Elevation: Terrarium/AWS Terrain Tiles · Music: J. Strauss II, recording U.S. Marine Band (public domain, Wikimedia Commons)'
    },
    it: {
      'U/min': 'giri/min', 'Hilfe (H)': 'Guida (H)', 'Verfolger': 'Inseguimento', 'Steigung': 'Pendenza', 'Stufe': 'Livello', 'Puls': 'Polso', 'Platz': 'Posto', 'Zeit': 'Tempo',
      'Strecke · Höhe': 'Distanza · Quota', 'Abstand': 'Distacco', 'Ergometer': 'Ergometro', 'Ergometer verbinden': 'Collega ergometro',
      'nicht verbunden – Simulation': 'non collegato – simulazione', 'Simulierte Leistung': 'Potenza simulata',
      'echte Steigung aus Höhenmodell': 'pendenza reale dal modello altimetrico', 'Widerstandsstufe am Gerät': 'Livello di resistenza sul dispositivo', 'bis': 'a',
      'Gewicht Fahrer + Rad': 'Peso ciclista + bici', 'Zusatzwiderstand': 'Resistenza extra', 'Ansicht': 'Vista',
      'Frei (Zoom 3–5000 m)': 'Libera (zoom 3–5000 m)', 'Beschriftung': 'Etichette', 'Nacht': 'Notte', 'Route gelb': 'Percorso giallo', '♪ Walzer': '♪ Valzer',
      'Donauwalzer (Taste M)': 'Valzer del Danubio (tasto M)', 'Log als CSV (': 'Log come CSV (',
      'Sekündliches Trainingslog als CSV herunterladen': 'Scarica il log di allenamento al secondo come CSV',
      'Orte …': 'Luoghi …', 'Übersicht (Google-Earth-Ansicht)': 'Panoramica (vista Google Earth)', 'Nah': 'Vicino', 'Draufsicht': 'Vista dall’alto',
      'Wahrzeichen Wien': 'Monumenti di Vienna', 'Orte entlang der Strecke': 'Luoghi lungo il percorso',
      'Fahrer folgen (freie Ansicht)': 'Segui il ciclista (vista libera)', 'Kamera schwenkt': 'La camera ruota', 'Auto-Qualität': 'Qualità automatica',
      'Show (F, nur Nacht)': 'Spettacolo (F, solo di notte)', 'Sternbilder': 'Costellazioni', 'Vollmond (statt realer Phase)': 'Luna piena (invece della fase reale)',
      'DONAUINSEL · VON NORD NACH SÜD · ROMA': 'ISOLA DEL DANUBIO · DA NORD A SUD · ROMA', 'Etappe:': 'Tappa:',
      'Ganze Donauinsel Nord → Süd': 'Intera isola del Danubio nord → sud', 'Nordabschnitt (1. Drittel)': 'Tratto nord (1° terzo)',
      'Mittelabschnitt (2. Drittel)': 'Tratto centrale (2° terzo)', 'Südabschnitt (3. Drittel)': 'Tratto sud (3° terzo)',
      'Sprint 5 km ab Nordspitze': 'Sprint 5 km dalla punta nord', 'Lade Karten- und Höhendaten …': 'Caricamento dati di mappa e altitudine …',
      'Ergometer verbinden & starten': 'Collega ergometro e avvia', 'App installieren': 'Installa l’app',
      'Finis · Ziel erreicht': 'Finis · Traguardo raggiunto', 'Nochmal': 'Ancora', 'Log als CSV': 'Log come CSV', 'Fahrer': 'Ciclista',
      'NORD': 'NORD', 'SÜD': 'SUD', 'Tacho': 'Tachimetro', 'Rang': 'Classifica', 'Verlauf': 'Profilo',
      'Ziehen zum Verschieben · Doppelklick: zurücksetzen': 'Trascina per spostare · doppio clic: ripristina', 'Minimieren / Wiederherstellen': 'Riduci / ripristina',
      'Web Bluetooth fehlt – Chrome/Edge über http://localhost nutzen': 'Web Bluetooth mancante – usa Chrome/Edge tramite http://localhost',
      'Verbindung getrennt – Simulation': 'Disconnesso – simulazione', 'verbinde …': 'connessione …',
      '✔ {0} (Widerstand Stufe {1}–{2})': '✔ {0} (livello di resistenza {1}–{2})', '✔ {0}': '✔ {0}', 'Fehler: {0}': 'Errore: {0}',
      'Trete an, um zu starten …': 'Inizia a pedalare per partire …',
      'Noch keine Daten – Log füllt sich ab dem Start im Sekundentakt': 'Ancora nessun dato – il log si riempie ogni secondo dalla partenza',
      'Platz {0} von {1}': 'Posto {0} di {1}', 'Verfolger {0}/{1}': 'Inseguimento {0}/{1}', 'Kamera {0}/{1} · {2}': 'Camera {0}/{1} · {2}',
      'bodennah': 'a livello del suolo', '{0} m hoch': '{0} m in alto', ' · −{0} % Entlastung': ' · −{0} % di sollievo', ' · +{0} % mehr': ' · +{0} % in più',
      'Widerstandsstufe vom Gerät gemeldet; in Klammern: gesendeter Sollwert (Bereich {0}–{1})': 'Livello di resistenza riportato dal dispositivo; tra parentesi: valore inviato (intervallo {0}–{1})',
      '{0} m ü. A.': '{0} m s.l.m.', '{0} Uhr · Mond {1} % · {2}': '{0} · Luna {1} % · {2}', '{0}° hoch': '{0}° alta', 'unter dem Horizont': 'sotto l’orizzonte',
      'Brücke {0}': 'Ponte {0}', 'Lade scene.json …': 'Caricamento scene.json …', 'Lade scene.bin (Gelände, Gebäude, Straßen) …': 'Caricamento scene.bin (terreno, edifici, strade) …',
      'Daten geladen': 'Dati caricati', 'Baue Gelände, Gebäude, Brücken …': 'Costruzione di terreno, edifici, ponti …',
      'Bereit – Strecke {0} km, {1} Gebäude, {2} Brücken': 'Pronto – percorso {0} km, {1} edifici, {2} ponti',
      'Fehler beim Laden: {0} – bitte data/process.py ausführen und per http://localhost starten.': 'Errore di caricamento: {0} – esegui data/process.py e avvia tramite http://localhost.',
      '#intro': 'La vera isola del Danubio da dati OpenStreetMap con modello altimetrico (Terrarium/DGM): il Danubio da un lato, il Nuovo Danubio dall’altro, i ponti reali come ponti romani ad arco – tutto nello stile della Città Eterna: pini, archi di trionfo, stendardi SPQR, Colosseo e Pantheon.',
      '#li1': '<b>Ergometro:</b> Bluetooth (FTMS / Cycling Power) – i tuoi watt muovono il ciclista, il livello di resistenza viene inviato al dispositivo; la gara parte appena inizi a pedalare. Senza dispositivo: <kbd>↑</kbd>/<kbd>↓</kbd> o cursore.',
      '#li2': '<b>Vista:</b> <kbd>V</kbd> scorre tra 5 livelli di zoom (fino a 500 m di altezza); la vista libera offre zoom da 3 m a 5000 m, elenco dei luoghi ed etichette. <kbd>N</kbd> notte con fuochi d’artificio e spettacolo laser, log di allenamento in CSV.',
      '#keys': '<kbd>←</kbd><kbd>→</kbd> sterza · <kbd>↑</kbd><kbd>↓</kbd> watt · <kbd>V</kbd> vista · <kbd>P</kbd> pausa · <kbd>R</kbd> riavvia<br>Vista libera: <b>clic</b> sul terreno = vola lì · trascina = ruota · <kbd>N</kbd> notte',
      '#help': "<h1>Guida</h1>\n<h3>Obiettivo</h3><p>Percorri tutta l’isola del Danubio (21,5 km, da nord a sud) contro cinque avversari. La tua posizione è nel pannello «Classifica».</p>\n<h3>Con ergometro</h3><p>«Collega ergometro» (Chrome/Edge, Bluetooth FTMS). La gara parte appena inizi a pedalare. Quando è collegato contano solo i valori reali; la potenza simulata serve solo da riferimento per gli avversari. La resistenza viene inviata al dispositivo come livello (mostrato come «Livello» nel tachimetro); peso e intervallo dei livelli si impostano nel pannello Ergometro.</p>\n<h3>Senza ergometro</h3><p><kbd>↑</kbd>/<kbd>↓</kbd> (con Maiusc ±25) o il cursore per la potenza, <kbd>←</kbd>/<kbd>→</kbd> per sterzare.</p>\n<h3>Tasti</h3><p><kbd>V</kbd> vista (5 livelli di zoom) · <kbd>P</kbd> pausa · <kbd>R</kbd> riavvia · <kbd>N</kbd> notte · <kbd>F</kbd> spettacolo (di notte) · <kbd>M</kbd> musica · <kbd>H</kbd> o <kbd>?</kbd> questa guida · <kbd>Esc</kbd> chiudi</p>\n<h3>Vista libera</h3><p>Clic sul terreno = vola lì · trascina = ruota · rotella = zoom · elenco dei luoghi nel pannello «Vista».</p>\n<h3>Pannelli e log</h3><p>Sposta i pannelli con la maniglia <kbd>⠿</kbd>, riducili con <kbd>–</kbd>. «Log come CSV» scarica il log di allenamento al secondo. La lingua si sceglie con la bandiera in alto a destra. Il gioco continua mentre questa guida è aperta.</p>",
      '#attr': 'Dati cartografici © collaboratori di OpenStreetMap (ODbL) · Altitudini: Terrarium/AWS Terrain Tiles · Musica: J. Strauss II, registrazione U.S. Marine Band (pubblico dominio, Wikimedia Commons)'
    }
  };
  D.ru = {
    'U/min': 'об/мин', 'Hilfe (H)': 'Справка (H)', 'Verfolger': 'Погоня', 'Steigung': 'Уклон', 'Stufe': 'Уровень', 'Puls': 'Пульс', 'Platz': 'Место', 'Zeit': 'Время',
    'Strecke · Höhe': 'Дистанция · Высота', 'Abstand': 'Отрыв', 'Ergometer': 'Велоэргометр', 'Ergometer verbinden': 'Подключить эргометр',
    'nicht verbunden – Simulation': 'не подключён – симуляция', 'Simulierte Leistung': 'Имитируемая мощность',
    'echte Steigung aus Höhenmodell': 'реальный уклон по модели высот', 'Widerstandsstufe am Gerät': 'Уровень сопротивления на устройстве', 'bis': 'до',
    'Gewicht Fahrer + Rad': 'Вес велосипедиста + велосипеда', 'Zusatzwiderstand': 'Доп. сопротивление', 'Ansicht': 'Вид',
    'Frei (Zoom 3–5000 m)': 'Свободный (зум 3–5000 м)', 'Beschriftung': 'Подписи', 'Nacht': 'Ночь', 'Route gelb': 'Жёлтый маршрут', '♪ Walzer': '♪ Вальс',
    'Donauwalzer (Taste M)': 'Дунайский вальс (клавиша M)', 'Log als CSV (': 'Лог в CSV (',
    'Sekündliches Trainingslog als CSV herunterladen': 'Скачать посекундный лог тренировки в CSV',
    'Orte …': 'Места …', 'Übersicht (Google-Earth-Ansicht)': 'Обзор (вид как в Google Earth)', 'Nah': 'Близко', 'Draufsicht': 'Вид сверху',
    'Wahrzeichen Wien': 'Достопримечательности Вены', 'Orte entlang der Strecke': 'Места вдоль маршрута',
    'Fahrer folgen (freie Ansicht)': 'Следовать за гонщиком (свободный вид)', 'Kamera schwenkt': 'Камера поворачивается', 'Auto-Qualität': 'Авто-качество',
    'Show (F, nur Nacht)': 'Шоу (F, только ночью)', 'Sternbilder': 'Созвездия', 'Vollmond (statt realer Phase)': 'Полнолуние (вместо реальной фазы)',
    'DONAUINSEL · VON NORD NACH SÜD · ROMA': 'ОСТРОВ ДУНАЙ · С СЕВЕРА НА ЮГ · ROMA', 'Etappe:': 'Этап:',
    'Ganze Donauinsel Nord → Süd': 'Весь остров с севера на юг', 'Nordabschnitt (1. Drittel)': 'Северный участок (1-я треть)',
    'Mittelabschnitt (2. Drittel)': 'Средний участок (2-я треть)', 'Südabschnitt (3. Drittel)': 'Южный участок (3-я треть)',
    'Sprint 5 km ab Nordspitze': 'Спринт 5 км от северной оконечности', 'Lade Karten- und Höhendaten …': 'Загрузка карт и данных о высотах …',
    'Ergometer verbinden & starten': 'Подключить эргометр и начать', 'App installieren': 'Установить приложение',
    'Finis · Ziel erreicht': 'Finis · Финиш достигнут', 'Nochmal': 'Ещё раз', 'Log als CSV': 'Лог в CSV', 'Fahrer': 'Гонщик',
    'NORD': 'СЕВЕР', 'SÜD': 'ЮГ', 'Tacho': 'Спидометр', 'Rang': 'Рейтинг', 'Verlauf': 'Профиль',
    'Ziehen zum Verschieben · Doppelklick: zurücksetzen': 'Перетащить · двойной щелчок: сбросить', 'Minimieren / Wiederherstellen': 'Свернуть / развернуть',
    'Web Bluetooth fehlt – Chrome/Edge über http://localhost nutzen': 'Нет Web Bluetooth – используйте Chrome/Edge через http://localhost',
    'Verbindung getrennt – Simulation': 'Соединение разорвано – симуляция', 'verbinde …': 'подключение …',
    '✔ {0} (Widerstand Stufe {1}–{2})': '✔ {0} (уровень сопротивления {1}–{2})', '✔ {0}': '✔ {0}', 'Fehler: {0}': 'Ошибка: {0}',
    'Trete an, um zu starten …': 'Начните крутить педали, чтобы стартовать …',
    'Noch keine Daten – Log füllt sich ab dem Start im Sekundentakt': 'Данных пока нет – лог заполняется каждую секунду после старта',
    'Platz {0} von {1}': 'Место {0} из {1}', 'Verfolger {0}/{1}': 'Погоня {0}/{1}', 'Kamera {0}/{1} · {2}': 'Камера {0}/{1} · {2}',
    'bodennah': 'у земли', '{0} m hoch': 'высота {0} м', ' · −{0} % Entlastung': ' · −{0} % облегчение', ' · +{0} % mehr': ' · +{0} % больше',
    'Widerstandsstufe vom Gerät gemeldet; in Klammern: gesendeter Sollwert (Bereich {0}–{1})': 'Уровень сопротивления, сообщённый устройством; в скобках: отправленное заданное значение (диапазон {0}–{1})',
    '{0} m ü. A.': '{0} м н.у.м.', '{0} Uhr · Mond {1} % · {2}': '{0} · Луна {1} % · {2}', '{0}° hoch': '{0}° над горизонтом', 'unter dem Horizont': 'под горизонтом',
    'Brücke {0}': 'Мост {0}', 'Lade scene.json …': 'Загрузка scene.json …', 'Lade scene.bin (Gelände, Gebäude, Straßen) …': 'Загрузка scene.bin (рельеф, здания, улицы) …',
    'Daten geladen': 'Данные загружены', 'Baue Gelände, Gebäude, Brücken …': 'Построение рельефа, зданий, мостов …',
    'Bereit – Strecke {0} km, {1} Gebäude, {2} Brücken': 'Готово – маршрут {0} км, {1} зданий, {2} мостов',
    'Fehler beim Laden: {0} – bitte data/process.py ausführen und per http://localhost starten.': 'Ошибка загрузки: {0} – запустите data/process.py и откройте через http://localhost.',
    '#intro': 'Настоящий остров Дунай по данным OpenStreetMap с моделью высот (Terrarium/DGM): Дунай с одной стороны, Новый Дунай с другой, реальные мосты как римские арочные мосты – всё в стиле Вечного города: пинии, триумфальные арки, знамёна SPQR, Колизей и Пантеон.',
    '#li1': '<b>Эргометр:</b> Bluetooth (FTMS / Cycling Power) – ваши ватты движут гонщика, уровень сопротивления отправляется на устройство; гонка начинается, как только вы начнёте крутить педали. Без устройства: <kbd>↑</kbd>/<kbd>↓</kbd> или ползунок.',
    '#li2': '<b>Вид:</b> <kbd>V</kbd> переключает 5 уровней зума (до 500 м высоты); свободный вид даёт зум от 3 до 5000 м, список мест и подписи. <kbd>N</kbd> ночь с фейерверком и лазерным шоу, лог тренировки в CSV.',
    '#keys': '<kbd>←</kbd><kbd>→</kbd> руление · <kbd>↑</kbd><kbd>↓</kbd> ватты · <kbd>V</kbd> вид · <kbd>P</kbd> пауза · <kbd>R</kbd> заново<br>Свободный вид: <b>щелчок</b> по местности = лететь туда · перетаскивание = вращение · <kbd>N</kbd> ночь',
    '#help': "<h1>Справка</h1>\n<h3>Цель</h3><p>Проедьте весь остров Дунай (21,5 км, с севера на юг) против пяти соперников. Ваше место видно на панели «Рейтинг».</p>\n<h3>С эргометром</h3><p>«Подключить эргометр» (Chrome/Edge, Bluetooth FTMS). Гонка начинается, как только вы начнёте крутить педали. При подключении учитываются только реальные значения; имитируемая мощность служит лишь ориентиром для соперников. Сопротивление отправляется на устройство как уровень (на спидометре – «Уровень»); вес и диапазон уровней задаются на панели «Велоэргометр».</p>\n<h3>Без эргометра</h3><p><kbd>↑</kbd>/<kbd>↓</kbd> (с Shift ±25) или ползунок – мощность, <kbd>←</kbd>/<kbd>→</kbd> – руление.</p>\n<h3>Клавиши</h3><p><kbd>V</kbd> вид (5 уровней зума) · <kbd>P</kbd> пауза · <kbd>R</kbd> заново · <kbd>N</kbd> ночь · <kbd>F</kbd> шоу (ночью) · <kbd>M</kbd> музыка · <kbd>H</kbd> или <kbd>?</kbd> эта справка · <kbd>Esc</kbd> закрыть</p>\n<h3>Свободный вид</h3><p>Щелчок по местности = лететь туда · перетаскивание = вращение · колесо мыши = зум · список мест на панели «Вид».</p>\n<h3>Панели и лог</h3><p>Перетаскивайте панели за ручку <kbd>⠿</kbd>, сворачивайте кнопкой <kbd>–</kbd>. «Лог в CSV» скачивает посекундный лог тренировки. Язык выбирается флагом вверху справа. Игра продолжается, пока справка открыта.</p>",
      '#attr': 'Картографические данные © участники OpenStreetMap (ODbL) · Высоты: Terrarium/AWS Terrain Tiles · Музыка: И. Штраус (сын), запись U.S. Marine Band (общественное достояние, Wikimedia Commons)'
  };
  D.la = {
    'U/min': 'gyri/min', 'Hilfe (H)': 'Instructio (H)', 'Verfolger': 'Insecutor', 'Steigung': 'Clivus', 'Stufe': 'Gradus', 'Puls': 'Pulsus', 'Platz': 'Locus', 'Zeit': 'Tempus',
    'Strecke · Höhe': 'Via · Altitudo', 'Abstand': 'Intervallum', 'Ergometer': 'Ergometrum', 'Ergometer verbinden': 'Ergometrum coniunge',
    'nicht verbunden – Simulation': 'non coniunctum – simulatio', 'Simulierte Leistung': 'Vis simulata',
    'echte Steigung aus Höhenmodell': 'clivus verus ex exemplari altitudinum', 'Widerstandsstufe am Gerät': 'Gradus resistentiae in instrumento', 'bis': 'ad',
    'Gewicht Fahrer + Rad': 'Pondus ciclistae et birotae', 'Zusatzwiderstand': 'Resistentia addita', 'Ansicht': 'Prospectus',
    'Frei (Zoom 3–5000 m)': 'Liber (zoom 3–5000 m)', 'Beschriftung': 'Tituli', 'Nacht': 'Nox', 'Route gelb': 'Via flava', '♪ Walzer': '♪ Saltatio',
    'Donauwalzer (Taste M)': 'Saltatio Danuvii (clavis M)', 'Log als CSV (': 'Commentarius CSV (',
    'Sekündliches Trainingslog als CSV herunterladen': 'Commentarium exercitationis per singula secunda in CSV depone',
    'Orte …': 'Loca …', 'Übersicht (Google-Earth-Ansicht)': 'Conspectus (prospectus Google Earth)', 'Nah': 'Prope', 'Draufsicht': 'Prospectus desuper',
    'Wahrzeichen Wien': 'Monumenta Vindobonae', 'Orte entlang der Strecke': 'Loca secundum viam',
    'Fahrer folgen (freie Ansicht)': 'Ciclistam sequere (prospectus liber)', 'Kamera schwenkt': 'Camera vertitur', 'Auto-Qualität': 'Qualitas automatica',
    'Show (F, nur Nacht)': 'Spectaculum (F, nocte tantum)', 'Sternbilder': 'Sidera', 'Vollmond (statt realer Phase)': 'Luna plena (pro phase vera)',
    'DONAUINSEL · VON NORD NACH SÜD · ROMA': 'INSULA DANUVII · A SEPTENTRIONE AD MERIDIEM · ROMA', 'Etappe:': 'Stadium:',
    'Ganze Donauinsel Nord → Süd': 'Tota insula a septentrione ad meridiem', 'Nordabschnitt (1. Drittel)': 'Pars septentrionalis (tertia prima)',
    'Mittelabschnitt (2. Drittel)': 'Pars media (tertia secunda)', 'Südabschnitt (3. Drittel)': 'Pars meridionalis (tertia tertia)',
    'Sprint 5 km ab Nordspitze': 'Cursus velox 5 km ab extremo septentrionali', 'Lade Karten- und Höhendaten …': 'Tabulae et altitudines onerantur …',
    'Ergometer verbinden & starten': 'Ergometrum coniunge et incipe', 'App installieren': 'Applicationem installa',
    'Finis · Ziel erreicht': 'Finis · Meta attingitur', 'Nochmal': 'Iterum', 'Log als CSV': 'Commentarius CSV', 'Fahrer': 'Ciclista',
    'NORD': 'SEPTENTRIO', 'SÜD': 'MERIDIES', 'Tacho': 'Celerimetrum', 'Rang': 'Ordo', 'Verlauf': 'Tractus',
    'Ziehen zum Verschieben · Doppelklick: zurücksetzen': 'Trahe ut moveas · bis preme: restitue', 'Minimieren / Wiederherstellen': 'Minue / restitue',
    'Web Bluetooth fehlt – Chrome/Edge über http://localhost nutzen': 'Web Bluetooth deest – Chrome/Edge per http://localhost utere',
    'Verbindung getrennt – Simulation': 'Nexus solutus – simulatio', 'verbinde …': 'coniungitur …',
    '✔ {0} (Widerstand Stufe {1}–{2})': '✔ {0} (gradus resistentiae {1}–{2})', '✔ {0}': '✔ {0}', 'Fehler: {0}': 'Error: {0}',
    'Trete an, um zu starten …': 'Pedes move ut incipias …',
    'Noch keine Daten – Log füllt sich ab dem Start im Sekundentakt': 'Nondum data – commentarius a principio singulis secundis impletur',
    'Platz {0} von {1}': 'Locus {0} ex {1}', 'Verfolger {0}/{1}': 'Insecutor {0}/{1}', 'Kamera {0}/{1} · {2}': 'Camera {0}/{1} · {2}',
    'bodennah': 'humi', '{0} m hoch': '{0} m alte', ' · −{0} % Entlastung': ' · −{0} % levamen', ' · +{0} % mehr': ' · +{0} % amplius',
    'Widerstandsstufe vom Gerät gemeldet; in Klammern: gesendeter Sollwert (Bereich {0}–{1})': 'Gradus resistentiae ab instrumento relatus; in uncis: valor missus (spatium {0}–{1})',
    '{0} m ü. A.': '{0} m s.m.', '{0} Uhr · Mond {1} % · {2}': '{0} · Luna {1} % · {2}', '{0}° hoch': '{0}° alta', 'unter dem Horizont': 'sub horizonte',
    'Brücke {0}': 'Pons {0}', 'Lade scene.json …': 'scene.json oneratur …', 'Lade scene.bin (Gelände, Gebäude, Straßen) …': 'scene.bin oneratur (terra, aedificia, viae) …',
    'Daten geladen': 'Data onerata', 'Baue Gelände, Gebäude, Brücken …': 'Terra, aedificia, pontes exstruuntur …',
    'Bereit – Strecke {0} km, {1} Gebäude, {2} Brücken': 'Paratum – via {0} km, {1} aedificia, {2} pontes',
    'Fehler beim Laden: {0} – bitte data/process.py ausführen und per http://localhost starten.': 'Error oneris: {0} – data/process.py exsequere et per http://localhost incipe.',
    '#intro': 'Vera insula Danuvii ex datis OpenStreetMap cum exemplari altitudinum (Terrarium/DGM): Danuvius ex una parte, Danuvius Novus ex altera, pontes veri ut pontes Romani arcuati – omnia in stilo Urbis Aeternae: pini, arcus triumphales, vexilla SPQR, Colosseum et Pantheon.',
    '#li1': '<b>Ergometrum:</b> Bluetooth (FTMS / Cycling Power) – tui watti ciclistam movent, gradus resistentiae ad instrumentum mittitur; certamen incipit simulac pedes moves. Sine instrumento: <kbd>↑</kbd>/<kbd>↓</kbd> aut index.',
    '#li2': '<b>Prospectus:</b> <kbd>V</kbd> quinque gradus zoom permutat (usque ad 500 m altitudinis); prospectus liber zoom a 3 m ad 5000 m, indicem locorum et titulos praebet. <kbd>N</kbd> nox cum ignibus artificialibus et spectaculo laser, commentarius exercitationis in CSV.',
    '#keys': '<kbd>←</kbd><kbd>→</kbd> guberna · <kbd>↑</kbd><kbd>↓</kbd> watti · <kbd>V</kbd> prospectus · <kbd>P</kbd> mora · <kbd>R</kbd> de integro<br>Prospectus liber: <b>preme</b> in terram = illuc vola · trahe = verte · <kbd>N</kbd> nox',
    '#help': "<h1>Instructio</h1>\n<h3>Propositum</h3><p>Tota insula Danuvii (21,5 km, a septentrione ad meridiem) contra quinque aemulos percurre. Locus tuus in tabula «Ordo» videtur.</p>\n<h3>Cum ergometro</h3><p>«Ergometrum coniunge» (Chrome/Edge, Bluetooth FTMS). Certamen incipit simulac pedes moves. Coniuncto solum valores veri numerantur; vis simulata aemulis tantum norma est. Resistentia ut gradus ad instrumentum mittitur (in celerimetro «Gradus» ostenditur); pondus et spatium graduum in tabula Ergometri statuuntur.</p>\n<h3>Sine ergometro</h3><p><kbd>↑</kbd>/<kbd>↓</kbd> (cum Shift ±25) aut index pro vi, <kbd>←</kbd>/<kbd>→</kbd> ad gubernandum.</p>\n<h3>Claves</h3><p><kbd>V</kbd> prospectus (5 gradus zoom) · <kbd>P</kbd> mora · <kbd>R</kbd> de integro · <kbd>N</kbd> nox · <kbd>F</kbd> spectaculum (nocte) · <kbd>M</kbd> musica · <kbd>H</kbd> aut <kbd>?</kbd> haec instructio · <kbd>Esc</kbd> claude</p>\n<h3>Prospectus liber</h3><p>Preme in terram = illuc vola · trahe = verte · rota muris = zoom · index locorum in tabula «Prospectus».</p>\n<h3>Tabulae et commentarius</h3><p>Tabulas ansa <kbd>⠿</kbd> move, per <kbd>–</kbd> minue. «Commentarius CSV» commentarium exercitationis per singula secunda deponit. Linguam vexillo supra dextram eligis. Ludus pergit dum haec instructio aperta est.</p>",
      '#attr': 'Data cartographica © conlaboratores OpenStreetMap (ODbL) · Altitudines: Terrarium/AWS Terrain Tiles · Musica: I. Strauss filius, exemplar U.S. Marine Band (publici iuris, Wikimedia Commons)'
  };
  D.grc = {                                           // Altgriechisch (Koine, polytonisch); Donau = Ἴστρος, Wien = Οὐινδοβόνα
    'U/min': 'στρ./λ.', 'Hilfe (H)': 'Βοήθεια (H)', 'Verfolger': 'Διώκτης', 'Steigung': 'Ἀνάβασις', 'Stufe': 'Βαθμός', 'Puls': 'Σφυγμός', 'Platz': 'Τάξις', 'Zeit': 'Χρόνος',
    'Strecke · Höhe': 'Ὁδός · Ὕψος', 'Abstand': 'Διάστημα', 'Ergometer': 'Ἐργόμετρον', 'Ergometer verbinden': 'Σύναψον τὸ ἐργόμετρον',
    'nicht verbunden – Simulation': 'οὐ συνῆπται – μίμησις', 'Simulierte Leistung': 'Μιμητὴ δύναμις',
    'echte Steigung aus Höhenmodell': 'ἀληθὴς ἀνάβασις ἐκ τοῦ προτύπου τῶν ὑψῶν', 'Widerstandsstufe am Gerät': 'Βαθμὸς ἀντιστάσεως ἐν τῷ ὀργάνῳ', 'bis': 'ἕως',
    'Gewicht Fahrer + Rad': 'Βάρος ἀναβάτου + ὀχήματος', 'Zusatzwiderstand': 'Προσθήκη ἀντιστάσεως', 'Ansicht': 'Θέα',
    'Frei (Zoom 3–5000 m)': 'Ἐλευθέρα (ζουμ 3–5000 m)', 'Beschriftung': 'Ἐπιγραφαί', 'Nacht': 'Νύξ', 'Route gelb': 'Ὁδὸς ξανθή', '♪ Walzer': '♪ Χορός',
    'Donauwalzer (Taste M)': 'Ὁ τοῦ Ἴστρου χορός (πλῆκτρον M)', 'Log als CSV (': 'Ὑπομνήματα ὡς CSV (',
    'Sekündliches Trainingslog als CSV herunterladen': 'Λάβε τὰ καθ᾽ ἕκαστον δευτερόλεπτον ὑπομνήματα τῆς ἀσκήσεως ὡς CSV',
    'Orte …': 'Τόποι …', 'Übersicht (Google-Earth-Ansicht)': 'Σύνοψις (θέα Google Earth)', 'Nah': 'Ἐγγύς', 'Draufsicht': 'Ἄνωθεν θέα',
    'Wahrzeichen Wien': 'Ἐπίσημα τῆς Οὐινδοβόνης', 'Orte entlang der Strecke': 'Τόποι παρὰ τὴν ὁδόν',
    'Fahrer folgen (freie Ansicht)': 'Ἀκολούθει τῷ ἀναβάτῃ (ἐλευθέρα θέα)', 'Kamera schwenkt': 'Ἡ θέα περιφέρεται', 'Auto-Qualität': 'Αὐτομάτη ποιότης',
    'Show (F, nur Nacht)': 'Θέαμα (F, μόνον νυκτός)', 'Sternbilder': 'Ἀστερισμοί', 'Vollmond (statt realer Phase)': 'Πανσέληνος (ἀντὶ τῆς ἀληθοῦς φάσεως)',
    'DONAUINSEL · VON NORD NACH SÜD · ROMA': 'ΝΗΣΟΣ ΤΟΥ ΙΣΤΡΟΥ · ΑΠΟ ΒΟΡΡΑ ΕΙΣ ΝΟΤΟΝ · ΡΩΜΗ', 'Etappe:': 'Στάδιον:',
    'Ganze Donauinsel Nord → Süd': 'Ὅλη ἡ νῆσος τοῦ Ἴστρου, βορρᾶς → νότος', 'Nordabschnitt (1. Drittel)': 'Βόρειον μέρος (α′ τρίτον)',
    'Mittelabschnitt (2. Drittel)': 'Μέσον μέρος (β′ τρίτον)', 'Südabschnitt (3. Drittel)': 'Νότιον μέρος (γ′ τρίτον)',
    'Sprint 5 km ab Nordspitze': 'Δρόμος 5 km ἀπὸ τοῦ βορείου ἄκρου', 'Lade Karten- und Höhendaten …': 'Φορτοῦνται χάρται καὶ ὕψη …',
    'Ergometer verbinden & starten': 'Σύναψον τὸ ἐργόμετρον καὶ ἄρξαι', 'App installieren': 'Ἐγκατάστησον τὴν ἐφαρμογήν',
    'Finis · Ziel erreicht': 'Finis · Τὸ τέρμα ἔφθασας', 'Nochmal': 'Πάλιν', 'Log als CSV': 'Ὑπομνήματα ὡς CSV', 'Fahrer': 'Ἀναβάτης',
    'NORD': 'ΒΟΡΡΑΣ', 'SÜD': 'ΝΟΤΟΣ', 'Tacho': 'Ταχύμετρον', 'Rang': 'Τάξις', 'Verlauf': 'Πορεία',
    'Ziehen zum Verschieben · Doppelklick: zurücksetzen': 'Ἕλκε πρὸς μετάθεσιν · δὶς πάταξον: ἀποκατάστασις', 'Minimieren / Wiederherstellen': 'Σμίκρυνον / ἀποκατάστησον',
    'Web Bluetooth fehlt – Chrome/Edge über http://localhost nutzen': 'Web Bluetooth ἄπεστιν – χρῶ Chrome/Edge διὰ http://localhost',
    'Verbindung getrennt – Simulation': 'Ἡ συναφὴ διελύθη – μίμησις', 'verbinde …': 'συνάπτεται …',
    '✔ {0} (Widerstand Stufe {1}–{2})': '✔ {0} (ἀντίστασις, βαθμὸς {1}–{2})', '✔ {0}': '✔ {0}', 'Fehler: {0}': 'Σφάλμα: {0}',
    'Trete an, um zu starten …': 'Κίνει τοὺς πόδας ἵνα ἄρξηται ὁ ἀγών …',
    'Noch keine Daten – Log füllt sich ab dem Start im Sekundentakt': 'Οὔπω ὑπομνήματα – πληροῦνται καθ᾽ ἕκαστον δευτερόλεπτον ἀπὸ τῆς ἀρχῆς',
    'Platz {0} von {1}': 'Τάξις {0} ἐκ {1}', 'Verfolger {0}/{1}': 'Διώκτης {0}/{1}', 'Kamera {0}/{1} · {2}': 'Θέα {0}/{1} · {2}',
    'bodennah': 'πρὸς τῇ γῇ', '{0} m hoch': '{0} m ὕψος', ' · −{0} % Entlastung': ' · −{0} % ἐλάφρυνσις', ' · +{0} % mehr': ' · +{0} % πλέον',
    'Widerstandsstufe vom Gerät gemeldet; in Klammern: gesendeter Sollwert (Bereich {0}–{1})': 'Βαθμὸς ἀντιστάσεως ὃν τὸ ὄργανον ἀγγέλλει· ἐν ἀγκύλαις ὁ πεμφθεὶς σκοπός (ὅροι {0}–{1})',
    '{0} m ü. A.': '{0} m ὑπὲρ θάλασσαν', '{0} Uhr · Mond {1} % · {2}': '{0} · Σελήνη {1} % · {2}', '{0}° hoch': '{0}° ὕψος', 'unter dem Horizont': 'ὑπὸ τὸν ὁρίζοντα',
    'Brücke {0}': 'Γέφυρα {0}', 'Lade scene.json …': 'Φορτοῦται scene.json …', 'Lade scene.bin (Gelände, Gebäude, Straßen) …': 'Φορτοῦται scene.bin (γῆ, οἰκοδομαί, ὁδοί) …',
    'Daten geladen': 'Τὰ δεδομένα ἐφορτώθη', 'Baue Gelände, Gebäude, Brücken …': 'Οἰκοδομοῦνται γῆ, οἰκοδομαί, γέφυραι …',
    'Bereit – Strecke {0} km, {1} Gebäude, {2} Brücken': 'Ἕτοιμα – ὁδὸς {0} km, {1} οἰκοδομαί, {2} γέφυραι',
    'Fehler beim Laden: {0} – bitte data/process.py ausführen und per http://localhost starten.': 'Σφάλμα φορτώσεως: {0} – ἐκτέλεσον data/process.py καὶ ἄρξαι διὰ http://localhost.',
    '#intro': 'Ἡ ἀληθὴς νῆσος τοῦ Ἴστρου ἐκ τῶν δεδομένων τοῦ OpenStreetMap μετὰ προτύπου τῶν ὑψῶν (Terrarium/DGM): ἔνθεν ὁ Ἴστρος, ἔνθεν ὁ Νέος Ἴστρος, αἱ ἀληθεῖς γέφυραι ὡς Ῥωμαϊκαὶ τοξωταὶ γέφυραι – πάντα κατὰ τὸν τρόπον τῆς Αἰωνίου Πόλεως: πίτυες, ἁψῖδες θριαμβικαί, σημαῖαι SPQR, τὸ Κολοσσαῖον καὶ τὸ Πάνθειον.',
    '#li1': '<b>Ἐργόμετρον:</b> Bluetooth (FTMS / Cycling Power) – τὰ σὰ watt κινοῦσι τὸν ἀναβάτην, ὁ βαθμὸς τῆς ἀντιστάσεως πέμπεται τῷ ὀργάνῳ· ὁ ἀγὼν ἄρχεται εὐθὺς ὅταν κινῇς τοὺς πόδας. Ἄνευ ὀργάνου: <kbd>↑</kbd>/<kbd>↓</kbd> ἢ ὁ κανών.',
    '#li2': '<b>Θέα:</b> <kbd>V</kbd> ἀμείβει πέντε βαθμοὺς ζουμ (ἕως 500 m ὕψους)· ἡ ἐλευθέρα θέα παρέχει ζουμ ἀπὸ 3 m ἕως 5000 m, κατάλογον τόπων καὶ ἐπιγραφάς. <kbd>N</kbd> νὺξ μετὰ πυροτεχνημάτων καὶ θεάματος laser, ὑπομνήματα τῆς ἀσκήσεως ὡς CSV.',
    '#keys': '<kbd>←</kbd><kbd>→</kbd> κυβέρνα · <kbd>↑</kbd><kbd>↓</kbd> watt · <kbd>V</kbd> θέα · <kbd>P</kbd> παῦλα · <kbd>R</kbd> ἐξ ἀρχῆς<br>Ἐλευθέρα θέα: <b>πάταξον</b> τὴν γῆν = πέτου ἐκεῖ · ἕλκε = στρέφε · <kbd>N</kbd> νύξ',
    '#help': "<h1>Ὁδηγία</h1>\n<h3>Σκοπός</h3><p>Διάδραμε ὅλην τὴν νῆσον τοῦ Ἴστρου (21,5 km, ἀπὸ βορρᾶ εἰς νότον) πρὸς πέντε ἀνταγωνιστάς. Ἡ τάξις σου φαίνεται ἐν τῷ πίνακι «Τάξις».</p>\n<h3>Μετὰ ἐργομέτρου</h3><p>«Σύναψον τὸ ἐργόμετρον» (Chrome/Edge, Bluetooth FTMS). Ὁ ἀγὼν ἄρχεται εὐθὺς ὅταν κινῇς τοὺς πόδας. Συνημμένου τοῦ ὀργάνου μόνον αἱ ἀληθεῖς τιμαὶ λογίζονται· ἡ μιμητὴ δύναμις μόνον κανών ἐστι τοῖς ἀνταγωνισταῖς. Ἡ ἀντίστασις πέμπεται τῷ ὀργάνῳ ὡς βαθμός (ἐν τῷ ταχυμέτρῳ «Βαθμός»)· τὸ βάρος καὶ τοὺς ὅρους τῶν βαθμῶν ὁρίζεις ἐν τῷ πίνακι τοῦ ἐργομέτρου.</p>\n<h3>Ἄνευ ἐργομέτρου</h3><p><kbd>↑</kbd>/<kbd>↓</kbd> (μετὰ Shift ±25) ἢ ὁ κανὼν τῆς δυνάμεως, <kbd>←</kbd>/<kbd>→</kbd> πρὸς τὸ κυβερνᾶν.</p>\n<h3>Πλῆκτρα</h3><p><kbd>V</kbd> θέα (5 βαθμοὶ ζουμ) · <kbd>P</kbd> παῦλα · <kbd>R</kbd> ἐξ ἀρχῆς · <kbd>N</kbd> νύξ · <kbd>F</kbd> θέαμα (νυκτός) · <kbd>M</kbd> μουσική · <kbd>H</kbd> ἢ <kbd>?</kbd> αὕτη ἡ ὁδηγία · <kbd>Esc</kbd> κλεῖσον</p>\n<h3>Ἐλευθέρα θέα</h3><p>Πάταξον τὴν γῆν = πέτου ἐκεῖ · ἕλκε = στρέφε · τροχὸς τοῦ μυός = ζουμ · κατάλογος τόπων ἐν τῷ πίνακι «Θέα».</p>\n<h3>Πίνακες καὶ ὑπομνήματα</h3><p>Τοὺς πίνακας μετάθες τῇ λαβῇ <kbd>⠿</kbd>, σμίκρυνον διὰ <kbd>–</kbd>. «Ὑπομνήματα ὡς CSV» δίδωσι τὰ καθ᾽ ἕκαστον δευτερόλεπτον ὑπομνήματα τῆς ἀσκήσεως. Τὴν γλῶσσαν αἱρῇ τῇ σημαίᾳ ἄνω δεξιά. Τὸ παίγνιον προβαίνει ἕως ἀνέῳκται ἥδε ἡ ὁδηγία.</p>",
    '#attr': 'Δεδομένα χαρτῶν © οἱ συνεργοὶ τοῦ OpenStreetMap (ODbL) · Ὕψη: Terrarium/AWS Terrain Tiles · Μουσική: Ἰ. Στράους ὁ νεώτερος, ἐγγραφὴ U.S. Marine Band (κοινὸν κτῆμα, Wikimedia Commons)'
  };
  const LANGS = ['de', 'en', 'it', 'ru', 'la', 'grc'];
  let lang = 'de';
  try { lang = localStorage.getItem('donauinsel.lang') } catch (e) { }
  let urlFlag = null;
  try {                                               // ?lang=de|en|it|ru|ua|la|grc überschreibt die gespeicherte Sprache (ua = ukrainische Flagge, russische Oberfläche)
    const q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
    if (q === 'ua' || q === 'uk') { lang = 'ru'; urlFlag = 'ua' } else if (LANGS.includes(q)) { lang = q; urlFlag = q }
  } catch (e) { }
  if (!LANGS.includes(lang)) { const n0 = (navigator.language || 'de').slice(0, 2).toLowerCase(), n = n0 === 'uk' ? 'ru' : n0; lang = LANGS.includes(n) ? n : 'en' }

  const orig = new WeakMap(), hooks = [];
  const tr = k => (D[lang] && D[lang][k]) || k;
  const fill = (s, a) => { a.forEach((v, i) => { s = s.split('{' + i + '}').join(v) }); return s };
  window.t = (k, ...a) => fill(tr(k), a);
  window.DEC = () => lang === 'en' ? '.' : ',';
  const BR = /^Brücke (\d+)$/;
  const known = k => (k in D.en) || BR.test(k);
  const trText = k => { const m = BR.exec(k); return m ? fill(tr('Brücke {0}'), [m[1]]) : tr(k) };

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i]').forEach(el => {
      if (!orig.has(el)) orig.set(el, el.innerHTML);
      el.innerHTML = (D[lang] && D[lang][el.dataset.i]) || orig.get(el);
    });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => { const p = n.parentElement; return p && n.nodeValue.trim() && !p.closest('script,style,[data-i]') ? 1 : 2 }
    });
    const ns = []; while (w.nextNode()) ns.push(w.currentNode);
    for (const n of ns) {
      let o = orig.get(n);
      if (o === undefined) { if (!known(n.nodeValue.trim())) continue; o = n.nodeValue; orig.set(n, o) }
      const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(o);
      const v = m[1] + trText(m[2]) + m[3];
      if (n.nodeValue !== v) n.nodeValue = v;
    }
    for (const at of ['title', 'label']) document.querySelectorAll('[' + at + ']').forEach(el => {
      const key = 'o' + at; if (el.dataset[key] === undefined) { if (!(el.getAttribute(at) in D.en)) return; el.dataset[key] = el.getAttribute(at) }
      el.setAttribute(at, tr(el.dataset[key]));
    });
    const bs = [...document.querySelectorAll('#langMenu button')];
    let fl = urlFlag; try { if (!fl) fl = localStorage.getItem('donauinsel.flag') } catch (e) { }
    const cur = bs.find(b => b.dataset.f === fl && b.dataset.l === lang) || bs.find(b => b.dataset.l === lang);
    bs.forEach(b => { b.style.display = b === cur ? 'none' : '' });
    if (cur) document.getElementById('langCur').innerHTML = cur.innerHTML;
    hooks.forEach(f => { try { f() } catch (e) { console.error(e) } });
  }
  window.I18N = { apply, hooks, get lang() { return lang }, set(l) { if (!LANGS.includes(l)) return; lang = l; try { localStorage.setItem('donauinsel.lang', l) } catch (e) { } apply() } };
  document.addEventListener('DOMContentLoaded', () => {
    const box = document.getElementById('lang');
    document.getElementById('langCur').addEventListener('click', e => { e.stopPropagation(); box.classList.toggle('open') });
    document.querySelectorAll('#langMenu button').forEach(b => b.addEventListener('click', () => {
      urlFlag = null; try { localStorage.setItem('donauinsel.flag', b.dataset.f) } catch (e) { }
      box.classList.remove('open'); I18N.set(b.dataset.l);
    }));
    document.addEventListener('click', e => { if (!box.contains(e.target)) box.classList.remove('open') });
    const help = document.getElementById('help'), tog = v => { help.classList.toggle('hidden', v === undefined ? !help.classList.contains('hidden') : !v) };
    document.getElementById('helpBtn').addEventListener('click', e => { e.stopPropagation(); tog() });
    document.getElementById('helpClose').addEventListener('click', () => tog(false));
    help.addEventListener('click', e => { if (e.target === help) tog(false) });
    addEventListener('keydown', e => {
      if (/INPUT|SELECT|TEXTAREA/.test((e.target.tagName || '')) || e.metaKey || e.ctrlKey) return;
      if (e.key === '?' || e.key === 'h' || e.key === 'H') tog(); else if (e.key === 'Escape') tog(false);
    });
    apply();
  });
})();
