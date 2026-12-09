/* Detaillierte Wahrzeichen: Donauturm, UNO-City (Vienna International Centre), Franz-von-Assisi-Kirche ("Mexikokirche").
   Prozedurale three.js-Modelle, an echten Geo-Koordinaten platziert. Benötigt aus index.html: SC, hAt, add, TEX-unabhängig. */
const VIENNA = [];
(function () {
  const KXv = 111320 * Math.cos(48.226 * Math.PI / 180), KYv = 110574;
  function geo(lat, lon) {                       // wie data/process.py: (lat,lon) -> Szenenkoordinaten
    const [LA0, LO0] = SC.origin, C = SC.center, D = SC.axis;
    const x = (lon - LO0) * KXv - C[0], z = -(lat - LA0) * KYv - C[1];
    return [x * D[1] - z * D[0], x * D[0] + z * D[1]];
  }
  const frameRot = () => Math.atan2(-SC.axis[0], SC.axis[1]);   // lokal: X=Ost, Z=Süd
  const tex = (w, h, fn, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    t.anisotropy = 4; if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; return t;
  };
  const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const v = 128 + (Math.random() - .5) * 90; g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5) } };
  const M = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .85, metalness: 0 }, o));

  /* ------------------------------------------------------------------ Texturen */
  function concreteTex(rx, ry) {
    return tex(128, 256, (g, w, h) => {
      g.fillStyle = '#cfcac0'; g.fillRect(0, 0, w, h); noise(g, w, h, 5000, .35);
      for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(80,76,70,${.05 + Math.random() * .06})`; g.fillRect(Math.random() * w, 0, 2 + Math.random() * 4, h) }
      g.fillStyle = 'rgba(70,66,60,.35)'; g.fillRect(0, h - 3, w, 3);
    }, rx, ry);
  }
  function glassBandTex(rx, ry, warm) {
    return tex(256, 64, (g, w, h) => {
      g.fillStyle = warm ? '#3b4650' : '#2c3945'; g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(160,200,230,.45)'); gr.addColorStop(1, 'rgba(20,30,45,.2)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#b9bcbf'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 3, h);
      g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4);
    }, rx, ry);
  }
  function officeFacadeTex(wm, hm) {                  // Kachel 8 m x 7,2 m: 2 Fensterachsen x 2 Geschosse
    return tex(256, 256, (g, w, h) => {
      g.fillStyle = '#d9dadb'; g.fillRect(0, 0, w, h); noise(g, w, h, 2500, .12);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
        const x = c * 128 + 10, y = r * 128 + 26, ww = 108, hh = 62;
        g.fillStyle = '#46576a'; g.fillRect(x, y, ww, hh);
        const gr = g.createLinearGradient(x, y, x, y + hh); gr.addColorStop(0, 'rgba(170,205,235,.5)'); gr.addColorStop(1, 'rgba(10,20,35,.25)'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
        g.fillStyle = '#e8e8e6'; g.fillRect(x + ww / 2 - 1.5, y, 3, hh);
      }
      g.fillStyle = 'rgba(40,45,50,.25)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 128, w, 3);
    }, 1 / wm, 1 / hm);
  }
  function brickTex(rx, ry, win) {                    // Backstein; win = {n,ww,wh,y,arch} Fenster je Kachel
    return tex(256, 256, (g, w, h) => {
      g.fillStyle = '#b4623f'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 32; r++) for (let c = 0; c < 8; c++) {
        const off = (r % 2) * 16, v = 150 + Math.random() * 40;
        g.fillStyle = `rgb(${v + 30},${v - 35},${v - 75})`; g.fillRect(c * 32 + off + 1, r * 8 + 1, 30, 6);
      }
      if (win) for (let i = 0; i < win.n; i++) {
        const cx = (i + .5) * w / win.n, x = cx - win.ww / 2, y = win.y, hh = win.wh;
        g.fillStyle = '#d8cdb0'; g.fillRect(x - 5, y - 5, win.ww + 10, hh + 5);
        g.fillStyle = '#1e2733'; g.fillRect(x, y, win.ww, hh);
        if (win.arch) { g.fillStyle = '#d8cdb0'; g.beginPath(); g.arc(cx, y, win.ww / 2 + 5, Math.PI, 0); g.fill(); g.fillStyle = '#1e2733'; g.beginPath(); g.arc(cx, y, win.ww / 2, Math.PI, 0); g.fill() }
        g.fillStyle = '#7f8c9a'; g.fillRect(cx - 1, y - (win.arch ? win.ww / 2 : 0), 2, hh + (win.arch ? win.ww / 2 : 0));
      }
      g.fillStyle = 'rgba(215,200,170,.9)'; g.fillRect(0, h - 10, w, 10); g.fillRect(0, 0, w, 6);
    }, rx, ry);
  }
  function roofTilesTex(rx, ry) {
    return tex(128, 128, (g, w, h) => {
      g.fillStyle = '#9b3a2a'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) {
        const v = Math.random() * 25; g.fillStyle = `rgb(${155 + v},${58 + v * .4},${40 + v * .3})`; g.fillRect(c * 16 + (r % 2) * 8, r * 8, 15, 7);
      }
      g.fillStyle = 'rgba(0,0,0,.25)'; for (let r = 0; r < 16; r++) g.fillRect(0, r * 8 + 7, w, 1);
    }, rx, ry);
  }
  const roseTex = () => tex(256, 256, (g, w, h) => {
    g.fillStyle = '#d8cdb0'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2);
    g.fillStyle = '#2a3a63'; g.beginPath(); g.arc(0, 0, 112, 0, 7); g.fill();
    const cols = ['#b02a2a', '#d9a21f', '#2f7bbf', '#3d8a52'];
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * 6.283); g.fillStyle = cols[i % 4]; g.beginPath(); g.ellipse(0, -70, 20, 34, 0, 0, 7); g.fill(); g.restore() }
    g.strokeStyle = '#d8cdb0'; g.lineWidth = 6; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * 6.283); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -112); g.stroke(); g.restore() }
    g.beginPath(); g.arc(0, 0, 30, 0, 7); g.stroke(); g.fillStyle = '#d9a21f'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill();
  });

  /* ------------------------------------------------------------------ Hilfen */
  function ground(grp, R, y, color = 0x78926a) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(R, 64), M({ color, roughness: 1 })); d.rotation.x = -Math.PI / 2; d.position.y = y; d.receiveShadow = true; grp.add(d);
    const e = new THREE.Mesh(new THREE.RingGeometry(R, R + 60, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .0 })); // reserviert
    return d;
  }
  function cyl(grp, rt, rb, h, y, mat, seg = 48, open = false) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat); m.position.y = y + h / 2; grp.add(m); return m;
  }
  function sampleGround(x, z, r) {
    let s = hAt(x, z), n = 1; for (let a = 0; a < 6; a++) { s += hAt(x + Math.cos(a) * r, z + Math.sin(a) * r); n++ } return s / n;
  }
  function site(name, lat, lon, radius, build, view, height) {
    const [x, z] = geo(lat, lon), y = sampleGround(x, z, radius * .6);
    const root = new THREE.Group(); root.position.set(x, y, z); root.rotation.y = frameRot();
    const rim = [0, 1, 2, 3, 4, 5, 6, 7].some(i => clsAt(x + Math.cos(i * .785) * radius * .7, z + Math.sin(i * .785) * radius * .7) === 255);
    if (rim) ground(root, radius, -1.2);                                    // Boden unter dem Gelände: sichtbar nur, wo die OSM-Daten fehlen
    else if (name.startsWith('UNO')) ground(root, 135, 0.05, 0xa9a49a);   // gepflasterter Vorplatz
    build(root); add(root);
    VIENNA.push({ name, x, y, z, h: height, v: view });
  }

  /* ------------------------------------------------------------------ Donauturm (252 m) */
  function buildDonauturm(g) {
    const conc = M({ map: concreteTex(8, 22), color: 0xd8d4ca }), concB = M({ map: concreteTex(8, 3), color: 0xcfcac0 });
    const rim = M({ color: 0xbdb8ac }), steel = M({ color: 0xb8bcc0, metalness: .6, roughness: .4 });
    // Sockel / Eingangsrotunde
    const pav = new THREE.Mesh(new THREE.CircleGeometry(48, 56), M({ color: 0xa9a49a, roughness: 1 })); pav.rotation.x = -Math.PI / 2; pav.position.y = .12; g.add(pav);
    cyl(g, 15, 15.6, 5, 0, M({ map: glassBandTex(10, 1), color: 0xffffff }));
    cyl(g, 16.5, 16.5, 1.2, 5, rim); cyl(g, 14, 15, .6, 6.2, M({ color: 0x555a60 }));
    // Eingangsportal: Stufen, Vordach, Säulenkranz um die Rotunde
    for (let k = 0; k < 3; k++) cyl(g, 21 - k * 1.2, 21.6 - k * 1.2, .4, k * .4, M({ color: 0xb7b2a6, roughness: 1 }), 56);
    const post = new THREE.CylinderGeometry(.35, .35, 5, 6), pm = new THREE.InstancedMesh(post, steel, 28), o = new THREE.Object3D();
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; o.position.set(Math.sin(a) * 17.2, 2.5, Math.cos(a) * 17.2); o.updateMatrix(); pm.setMatrixAt(i, o.matrix) } g.add(pm);
    cyl(g, 19, 19, .5, 5, rim, 56);
    // Schaft
    cyl(g, 7.4, 10.6, 12, 0, concB);                  // Anlauf
    cyl(g, 5.3, 7.4, 134, 12, conc);                  // Schaft
    for (let y = 24; y < 140; y += 11) cyl(g, 5.36 - (y - 12) * .0156, 5.36 - (y - 12) * .0156, .35, y, M({ color: 0xaaa69b, roughness: 1 }), 24);   // Arbeitsfugen
    for (let y = 60; y < 140; y += 40) { const wnd = M({ color: 0x1f2a33, roughness: .2, metalness: .5 }); for (let k = 0; k < 3; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(.9, 2.4, .5), wnd); const a = k * 2.094 + y; w.position.set(Math.sin(a) * 5.05, y + 1.2, Math.cos(a) * 5.05); w.rotation.y = a; g.add(w) } }   // Fensterschlitze (Aufzugsschacht)
    // Turmkorb
    const cone = cyl(g, 14.6, 5.4, 6, 146, concB);                         // unterer Konus
    const deckRim = cyl(g, 17.6, 17.6, 1.4, 151.6, rim);                   // Aussichtsplattform (150 m)
    const glass1 = M({ map: glassBandTex(12, 1, true), color: 0xffffff, roughness: .25, metalness: .3, emissive: 0xffd9a0, emissiveIntensity: .18, emissiveMap: glassBandTex(12, 1, true) });
    cyl(g, 15.8, 15.8, 6, 153, glass1);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(17.4, .12, 6, 64), steel); rail.rotation.x = Math.PI / 2; rail.position.y = 153.1; g.add(rail);
    cyl(g, 16.8, 16.8, 1.4, 159, rim);                                     // Zwischengeschoss
    cyl(g, 15.6, 15.6, 5.6, 160.4, glass1);                                // Restaurant (160 m)
    cyl(g, 16.4, 16.4, 1.2, 166, rim);
    cyl(g, 15.0, 15.0, 5.6, 167.2, glass1);                                // Restaurant (170 m)
    cyl(g, 15.6, 15.6, 1.0, 172.8, rim);
    cyl(g, 4.6, 15.2, 5, 173.8, concB);                                    // Dachkonus
    cyl(g, 4.5, 5.2, 14, 178.8, conc);                                     // oberer Betonschaft
    cyl(g, 5.8, 5.8, 1.4, 191, rim);                                       // Technikplattform
    const rail2 = new THREE.Mesh(new THREE.TorusGeometry(5.7, .09, 5, 32), steel); rail2.rotation.x = Math.PI / 2; rail2.position.y = 192.6; g.add(rail2);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; const st2 = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 12, 4), steel); st2.position.set(Math.sin(a) * 3.2, 197, Math.cos(a) * 3.2); st2.rotation.set(Math.cos(a) * .2, 0, -Math.sin(a) * .2); g.add(st2) }   // Abspannstreben
    const wl = M({ color: 0xff3b2f, emissive: 0xff2a1a, emissiveIntensity: .9 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, l = new THREE.Mesh(new THREE.SphereGeometry(.28, 6, 4), wl); l.position.set(Math.sin(a) * 17.7, 152.4, Math.cos(a) * 17.7); g.add(l) }   // Hindernisfeuer am Korb
    // Antennenmast, rot/weiß
    let y = 192.4, r = 2.5;
    for (let i = 0; i < 6; i++) { const h = 10, r2 = r * .74; cyl(g, r2, r, h, y, M({ color: i % 2 ? 0xf2f2f0 : 0xc8261f, roughness: .6 }), 16); y += h; r = r2 }
    cyl(g, .12, .3, 8, y, steel, 8);
    const ant = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), M({ color: 0xff3b2f, emissive: 0xff2a1a, emissiveIntensity: .8 })); ant.position.y = y + 8.4; g.add(ant);
    // Parabolantennen / Technik am Korb
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; const d = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 6, 0, 6.283, 0, 1.2), M({ color: 0xe9e9e6, side: THREE.DoubleSide })); d.position.set(Math.cos(a) * 5.4, 195, Math.sin(a) * 5.4); d.rotation.set(Math.PI / 2 - .3, -a, 0); g.add(d) }
  }

  /* ------------------------------------------------------------------ UNO-City / Vienna International Centre */
  function buildUNO(g) {
    const R0 = 52, R1 = 80, N = 6, span = 48 * Math.PI / 180;
    const fac = officeFacadeTex(8, 7.2), roof = M({ color: 0x9fa3a6, roughness: .9 });
    const wall = M({ map: fac, roughness: .55, metalness: .1, side: THREE.DoubleSide });
    const hts = [120, 104, 92, 80, 98, 66];
    const sector = (a0, a1, r0, r1, h, y) => {
      const sh = new THREE.Shape(), k = 14;
      for (let i = 0; i <= k; i++) { const a = a0 + (a1 - a0) * i / k; const px = Math.cos(a) * r1, pz = Math.sin(a) * r1; if (i === 0) sh.moveTo(px, -pz); else sh.lineTo(px, -pz) }
      for (let i = k; i >= 0; i--) { const a = a0 + (a1 - a0) * i / k; sh.lineTo(Math.cos(a) * r0, -Math.sin(a) * r0) }
      const ge = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 1 }); ge.rotateX(-Math.PI / 2); ge.translate(0, y, 0);
      return new THREE.Mesh(ge, [roof, wall]);
    };
    for (let i = 0; i < N; i++) {
      const c = i / N * Math.PI * 2 + .35, a0 = c - span / 2, a1 = c + span / 2, H = hts[i];
      g.add(sector(a0, a1, R0, R1, H * .62, 0));
      g.add(sector(a0 + span * .1, a1 - span * .1, R0 + 3, R1 - 1, H * .38, H * .62));
      const cap = sector(a0 + span * .1, a1 - span * .1, R0 + 5, R1 - 3, 2.2, H); cap.material = [roof, roof]; g.add(cap);   // Technikaufbau
    }
    // Sockel zwischen den Flügeln, Dachaufbauten, Fahnenmasten der Mitgliedstaaten
    const bs = new THREE.Shape(), k0 = 90; for (let i = 0; i <= k0; i++) { const a = i / k0 * 6.283; i ? bs.lineTo(Math.cos(a) * (R1 - 4), Math.sin(a) * (R1 - 4)) : bs.moveTo(Math.cos(a) * (R1 - 4), Math.sin(a) * (R1 - 4)) }
    const bh = new THREE.Path(); for (let i = 0; i <= k0; i++) { const a = i / k0 * 6.283; i ? bh.lineTo(Math.cos(a) * (R0 + 2), Math.sin(a) * (R0 + 2)) : bh.moveTo(Math.cos(a) * (R0 + 2), Math.sin(a) * (R0 + 2)) } bs.holes.push(bh);
    const bg = new THREE.ExtrudeGeometry(bs, { depth: 7, bevelEnabled: false }); bg.rotateX(-Math.PI / 2); const base = new THREE.Mesh(bg, M({ map: fac, roughness: .6 })); base.position.y = .05; g.add(base);
    const unit = new THREE.BoxGeometry(5, 3.2, 5), um = new THREE.InstancedMesh(unit, roof, 54), oo = new THREE.Object3D();
    for (let i = 0; i < 54; i++) { const sec = i % N, c = sec / N * Math.PI * 2 + .35, a = c + (Math.random() - .5) * span * .6, r = R0 + 8 + Math.random() * (R1 - R0 - 16); oo.position.set(Math.cos(a) * r, hts[sec] + 3.7, Math.sin(a) * r); oo.rotation.y = Math.random() * 3; oo.scale.set(.7 + Math.random() * 1.2, .6 + Math.random(), .7 + Math.random() * 1.2); oo.updateMatrix(); um.setMatrixAt(i, oo.matrix) } g.add(um);
    const poleG = new THREE.CylinderGeometry(.09, .09, 12, 4); poleG.translate(0, 6, 0); const flagG = new THREE.PlaneGeometry(2.6, 1.6, 1, 1); flagG.translate(1.4, 10.8, 0);
    const fm = new THREE.InstancedMesh(flagG, M({ color: 0xffffff, side: THREE.DoubleSide, roughness: .8 }), 60), pl = new THREE.InstancedMesh(poleG, M({ color: 0xcfd2d6, metalness: .6, roughness: .4 }), 60), fc = new THREE.Color();
    const fcols = [0x0d5eaf, 0xd52b1e, 0xffffff, 0x009246, 0xffd700, 0x000000, 0xce1126, 0x1a8a3c];
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, r = 100; oo.position.set(Math.sin(a) * r, .1, Math.cos(a) * r); oo.rotation.set(0, a + 1.57 + (Math.random() - .5) * .4, 0); oo.scale.set(1, 1, 1); oo.updateMatrix(); pl.setMatrixAt(i, oo.matrix); fm.setMatrixAt(i, oo.matrix); fm.setColorAt(i, fc.setHex(fcols[i % fcols.length])) }
    g.add(pl); g.add(fm);
    // Konferenzgebäude (Rundbau)
    const cg = new THREE.Group(); cg.position.set(-8, 0, 6); g.add(cg);
    cyl(cg, 36, 36, 24, 0, M({ map: glassBandTex(22, 1), color: 0xffffff, roughness: .3 }), 64);
    cyl(cg, 42, 42, 2.4, 24, M({ color: 0xcfd0d2 }), 64);
    cyl(cg, 38, 38, .6, 26.4, roof, 64);
    cyl(cg, 20, 20, 3, 27, M({ color: 0x9aa3ab, metalness: .4, roughness: .5 }), 48);            // Dachaufbau
    cyl(cg, 0.01, 20, 3, 30, M({ color: 0x9aa3ab, metalness: .4, roughness: .5 }), 48);         // flaches Kuppeldach
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; const col = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 24, 8), M({ color: 0xe6e6e4 })); col.position.set(Math.sin(a) * 36.5, 12, Math.cos(a) * 36.5); cg.add(col) }   // Stützenkranz
    // Vorplatz + Podium
    const plaza = new THREE.Mesh(new THREE.RingGeometry(86, 128, 64), M({ color: 0xb4b0a6, roughness: 1 })); plaza.rotation.x = -Math.PI / 2; plaza.position.y = .1; g.add(plaza);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(86, 90, 1.6, 64), M({ color: 0xa8a59c, roughness: 1 })); pod.position.y = .8; g.add(pod);
  }

  /* ------------------------------------------------------------------ Franz-von-Assisi-Kirche (Mexikokirche) */
  function buildKirche(g) {
    const ch = new THREE.Group(); ch.rotation.y = 40 * Math.PI / 180; g.add(ch);        // Langachse (Fassade SW -> Chor NO)
    const roofM = M({ map: roofTilesTex(8, 6), roughness: .8, side: THREE.DoubleSide });
    const wood = M({ color: 0x6a4a2c, roughness: .9 });
    const brickT = (rx, ry, win) => M({ map: brickTex(rx, ry, win), roughness: .95 });
    const box = (w, h, d, x, y, z, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); ch.add(m); return m };
    const gable = (len, w, y, rise, x0, z0, alongX, mat) => {                       // Satteldach als Dreiecksprisma
      const s = new THREE.Shape(); s.moveTo(-w / 2 - .8, 0); s.lineTo(w / 2 + .8, 0); s.lineTo(0, rise); s.closePath();
      const ge = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
      const m = new THREE.Mesh(ge, mat);
      if (alongX) { m.rotation.y = -Math.PI / 2; m.position.set(x0 - 0, y, z0 + 0) ; m.position.set(x0 + len, y, z0) } else { m.position.set(x0, y, z0) }
      ch.add(m); return m;
    };
    const rt = (m, a, b) => { m.material.map.repeat.set(a, b); return m };
    // Mittelschiff (Länge 50, Breite 14, Traufe 22)
    const naveMat = brickT(1, 1, null);
    const bays = 4, bayL = 12.5;
    function wallPanel(len, h, mat, x, y, z, ww, wh, wy, arch) {                     // Wand mit Fensterachsen
      const mm = M({ map: brickTex(len / bayL, h / 22, { n: 1, ww, wh, y: wy, arch }), roughness: .95 });
      const m = box(len, h, 14, x, y, z, mm); return m;
    }
    // Mittelschiff-Körper mit Obergadenfenstern (Textur pro Joch)
    const naveBody = box(50, 22, 14, -13, 0, 0, M({ map: brickTex(4, 1, { n: 1, ww: 30, wh: 96, y: 62, arch: true }), roughness: .95 }));
    // Seitenschiffe (Breite 9, Traufe 11)
    for (const s of [-1, 1]) {
      box(50, 11, 9, -13, 0, s * 11.5, M({ map: brickTex(4, .5, { n: 1, ww: 30, wh: 70, y: 40, arch: true }), roughness: .95 }));
      const lean = new THREE.Mesh(new THREE.BoxGeometry(50.6, .5, Math.hypot(9.5, 6)), roofM); lean.position.set(-13, 14, s * 10.7);
      lean.rotation.x = s * Math.atan2(6, 9.5); ch.add(lean);
    }
    // Hauptdach (Traufe 22, First 31)
    gable(50.6, 14, 22, 9, -38.3, 0, true, roofM);
    // Westfassade: Rosette + Portal + Holzvordächer
    const rose = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), new THREE.MeshBasicMaterial({ map: roseTex() })); rose.position.set(-38.05, 17.5, 0); rose.rotation.y = -Math.PI / 2; ch.add(rose);
    const portal = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 8), new THREE.MeshBasicMaterial({ color: 0x2a1d14 })); portal.position.set(-38.06, 4.2, 0); portal.rotation.y = -Math.PI / 2; ch.add(portal);
    for (const z of [-11.5, 0, 11.5]) {
      const w = z === 0 ? 7 : 6;
      const cn = new THREE.Mesh(new THREE.BoxGeometry(5, .35, w), wood); cn.position.set(-40.2, 8.2, z); cn.rotation.z = .3; ch.add(cn);
      for (const sz of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.4, 7.6, .4), wood); p.position.set(-42.2, 3.9, z + sz * w / 2); ch.add(p) }
    }
    // Westtürme (73 m)
    const towerMat = (h) => M({ map: brickTex(1, h / 22, { n: 2, ww: 26, wh: 70, y: 150, arch: true }), roughness: .95 });
    function tower(x, z, shaft, w, helm) {
      const m = box(w, shaft, w, x, 0, z, towerMat(shaft)); void m;
      box(w + .8, 2, w + .8, x, shaft - 6, z, M({ color: 0xd8cdb0 }));                   // Gesims
      const lv = box(w - 1.2, 9, w - 1.2, x, shaft - 4.5, z, M({ color: 0x4a3a2e, roughness: 1 })); void lv;   // Schallarkaden
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(w * .78, helm, 4, 1), roofM); pyr.rotation.y = Math.PI / 4; pyr.position.set(x, shaft + helm / 2, z); ch.add(pyr);
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {                     // Ecktürmchen
        const t = new THREE.Mesh(new THREE.ConeGeometry(1.5, 6, 4), roofM); t.rotation.y = Math.PI / 4; t.position.set(x + sx * (w / 2 - .4), shaft + 2.6, z + sz * (w / 2 - .4)); ch.add(t) }
      const cr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 4, 6), M({ color: 0xd9a21f, metalness: .6, roughness: .3 })); cr.position.set(x, shaft + helm + 2, z); ch.add(cr);
    }
    tower(-32.5, -11.5, 47, 11, 26); tower(-32.5, 11.5, 47, 11, 26);
    // Querhaus + Vierungsturm
    box(12, 20, 35, 18, 0, 0, M({ map: brickTex(1, 1, { n: 2, ww: 26, wh: 80, y: 80, arch: true }), roughness: .95 }));
    gable(35.6, 12, 20, 6, 18, -17.8, false, roofM);
    const tz = box(12, 36, 12, 18, 18, 0, towerMat(36)); void tz;
    const cp = new THREE.Mesh(new THREE.ConeGeometry(9.2, 24, 8), roofM); cp.position.set(18, 54 + 12, 0); cp.rotation.y = Math.PI / 8; ch.add(cp);
    // Chor + Apsis
    box(10, 18, 14, 29, 0, 0, M({ map: brickTex(1, 1, { n: 1, ww: 30, wh: 90, y: 60, arch: true }), roughness: .95 }));
    gable(10.6, 14, 18, 8, 24, 0, true, roofM);
    const apse = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 18, 20, 1, false, -Math.PI / 2, Math.PI), M({ map: brickTex(3, 1, { n: 1, ww: 26, wh: 80, y: 60, arch: true }), roughness: .95, side: THREE.DoubleSide }));
    apse.position.set(34, 9, 0); apse.rotation.y = Math.PI / 2; ch.add(apse);
    const ac = new THREE.Mesh(new THREE.ConeGeometry(8, 9, 20, 1, false, -Math.PI / 2, Math.PI), roofM); ac.position.set(34, 22.5, 0); ac.rotation.y = Math.PI / 2; ch.add(ac);
    // Strebepfeiler + Fialen an den Seitenschiffen, Stufen am Portal
    const stoneL = M({ color: 0xd8cdb0, roughness: .9 });
    for (const sz of [-1, 1]) for (let i = 0; i < 5; i++) {
      const bx = -33 + i * 11.5;
      box(1.6, 12.5, 2.2, bx, 0, sz * 16.4, stoneL);
      const fi = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.4, 4), roofM); fi.rotation.y = Math.PI / 4; fi.position.set(bx, 14.2, sz * 16.4); ch.add(fi);
      const wb = new THREE.Mesh(new THREE.BoxGeometry(.5, 6, .5), stoneL); wb.position.set(bx, 17, sz * 14); wb.rotation.x = -sz * .55; ch.add(wb);   // Schwibbogen zum Obergaden
    }
    for (let k = 0; k < 4; k++) box(2 + k * 1.6, .35, 13, -38.6 - k * 1.1, k * .3, 0, M({ color: 0xb9b4a8, roughness: 1 }));
    const rcap = new THREE.Mesh(new THREE.BoxGeometry(50.8, .4, .5), M({ color: 0x7a2a1c, roughness: .8 })); rcap.position.set(-13, 31.2, 0); ch.add(rcap);   // Firstziegel
    // Vorplatz
    const sq = new THREE.Mesh(new THREE.PlaneGeometry(40, 60), M({ color: 0xb9b4a8, roughness: 1 })); sq.rotation.x = -Math.PI / 2; sq.position.set(-62, .12, 0); ch.add(sq);
  }

  const ZONES = [['Donauturm', 48.24024, 16.41005, 45], ['UNO', 48.2339, 16.4148, 135], ['Kirche', 48.22450, 16.40556, 55]];
  window.viennaZones = () => ZONES.map(([n, la, lo, r]) => { const [x, z] = geo(la, lo); return { x, z, r } });   // OSM-Klötze dort ausblenden
  window.buildVienna = function () {
    VIENNA.length = 0;
    site('Donauturm', 48.24024, 16.41005, 110, buildDonauturm, [200, 82, 560], 150);
    site('UNO-City (VIC)', 48.2339, 16.4148, 190, buildUNO, [215, 62, 520], 50);
    site('Mexikokirche (Franz von Assisi)', 48.22450, 16.40556, 120, buildKirche, [230, 68, 240], 30);
  };
})();
