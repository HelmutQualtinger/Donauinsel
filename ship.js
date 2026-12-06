/* Mississippi-Raddampfer („Danube Queen“, Modell 30 m × K=3 = 90 m) in der östlichen Fahrrinne (Donau) nördlich der Nordbrücke bis zur Jedleseer Brücke.
   Fährt als Rennbahn-Schleife (Hinfahrt rechts, Rückfahrt rechts, Wendebögen an den Enden) entlang der aus dem Wasserraster ermittelten Flussmitte.
   Tags weiß/rot, nachts beleuchtet: leuchtende Fenster, Lichterketten, Laternen, Positionslichter, Suchscheinwerfer, Lichtteppich auf dem Wasser.
   Eigene Animationsschleife; wartet, bis die Welt gebaut ist. Lokales Schiffssystem: +Z = Bug, +X = Steuerbord, y = 0 Wasserlinie. */
(function () {
  const AMB = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false };
  const K = 3, S0 = 150, S1 = 1050, R = 50, SPEED = 8.33;                // 30 km/h, gleiche Richtung wie die Radfahrer (Nord → Süd)         // Strecke von s=S0 bis S1 (m ab Nordbrücke), Wenderadius, Tempo
  let built = false, last = 0, ship = null, CL = null, wlLast = 0, U = (S1 - S0) + Math.PI * R;     // Start am Nordende, Fahrt nach Süden

  /* ---------- Texturen ---------- */
  function cv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t }
  const glowTex = () => cv(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) });
  const puffTex = () => cv(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.5, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64) });
  function woodTex() {
    const t = cv(128, 128, (g) => { g.fillStyle = '#8b6a45'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${40 + i * 7},${28 + i * 4},15,.22)`; g.fillRect(i * 16, 0, 15, 128); g.fillStyle = 'rgba(30,18,8,.55)'; g.fillRect(i * 16, 0, 1.5, 128) } for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(40,25,10,.12)'; g.fillRect(Math.random() * 128, Math.random() * 128, 1, 10 + Math.random() * 20) } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.4, .4); return t;
  }
  function signTex() {
    return cv(1024, 256, (g, w, h) => {
      g.fillStyle = '#5e0f0c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e2b94f'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
      g.font = 'bold 100px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 8; g.strokeStyle = '#2a0604'; g.strokeText('DANUBE QUEEN', w / 2, h / 2 + 6); g.fillStyle = '#f0cd68'; g.fillText('DANUBE QUEEN', w / 2, h / 2 + 6);
      g.fillStyle = '#e2b94f'; for (const x of [130, w - 130]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 11 : 26; g.lineTo(x + Math.cos(a) * r, h / 2 + Math.sin(a) * r) } g.closePath(); g.fill() }
    });
  }
  function plateTex() {                                // Radkasten-Seitenwand (obere Kreishälfte, UV wie CircleGeometry)
    return cv(512, 512, (g) => {
      g.fillStyle = '#f1ede2'; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = '#a81f1a'; g.lineWidth = 22; g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 4; g.strokeStyle = '#c79b3b'; g.beginPath(); g.arc(256, 256, 204, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(256, 256, 60, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; g.beginPath(); g.moveTo(256 + Math.cos(a) * 62, 256 + Math.sin(a) * 62); g.lineTo(256 + Math.cos(a) * 202, 256 + Math.sin(a) * 202); g.strokeStyle = i % 2 ? 'rgba(168,31,26,.35)' : 'rgba(199,155,59,.5)'; g.lineWidth = 3; g.stroke() }
      g.font = 'bold 50px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#a81f1a'; g.fillText('DANUBE QUEEN', 256, 140);
    });
  }
  function flagTex() {
    return cv(190, 100, (g, w, h) => {
      for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f4f4f4' : '#b22234'; g.fillRect(0, i * h / 13, w, h / 13 + 1) }
      g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, 80, h * 7 / 13); g.fillStyle = '#fff';
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) g.fillRect(8 + c * 12 + (r % 2) * 6 - 1, 7 + r * 13, 3, 3);
    });
  }
  function wakeTex() {                                  // v=0 (unten im Canvas) = am Heck, oben = weit hinten
    return cv(256, 1024, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) {
        const y = h - Math.pow(Math.random(), 1.7) * h, k = 1 - y / h, spread = (.04 + k * .42) * w;
        const side = Math.random() < .55 ? (Math.random() < .5 ? -1 : 1) * spread * (.75 + Math.random() * .25) : (Math.random() - .5) * spread * 1.4 * (1 - k * .5);
        g.fillStyle = `rgba(255,255,255,${(.5 * (1 - k) * (.3 + Math.random() * .7)).toFixed(3)})`;
        g.beginPath(); g.ellipse(w / 2 + side, y, 3 + Math.random() * 9 * (1 - k * .5), 6 + Math.random() * 16, 0, 0, 6.3); g.fill();
      }
      const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(.12, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.globalAlpha = .25; g.fillRect(w * .3, 0, w * .4, h);
    });
  }
  function bowTex() {
    return cv(256, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { g.strokeStyle = `rgba(255,255,255,${.55 - i * .12})`; g.lineWidth = 6 - i; g.beginPath(); g.moveTo(w / 2, 14 + i * 4); g.quadraticCurveTo(w / 2 - 40 - i * 10, 40 + i * 12, w / 2 - 105 - i * 6, h - 6); g.moveTo(w / 2, 14 + i * 4); g.quadraticCurveTo(w / 2 + 40 + i * 10, 40 + i * 12, w / 2 + 105 + i * 6, h - 6); g.stroke() }
    });
  }
  function poolTex() { return cv(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.35, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }) }

  /* ---------- Geometrie-Sammler (nach Material zusammengefasst) ---------- */
  const UPV = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1);
  function Builder() {
    const parts = new Map(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3();
    const add = (mat, g) => { let a = parts.get(mat); if (!a) parts.set(mat, a = []); a.push(g) };
    const put = (mat, g, x, y, z, rx = 0, ry = 0, rz = 0) => { _e.set(rx, ry, rz); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, ONE); g.applyMatrix4(_m); add(mat, g) };
    return {
      add,
      box: (mat, w, h, d, x, y, z, ry = 0) => put(mat, new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, 0, ry, 0),    // y = Unterkante
      cyl: (mat, r1, r2, h, x, y, z, seg = 14) => put(mat, new THREE.CylinderGeometry(r2, r1, h, seg), x, y + h / 2, z),
      put,
      rod(mat, a, b, r = .03, seg = 5) {
        const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); if (l < 1e-4) return;
        const g = new THREE.CylinderGeometry(r, r, l, seg), q = new THREE.Quaternion().setFromUnitVectors(UPV, d.normalize());
        g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, ONE)); add(mat, g);
      },
      flush(group) { for (const [m, a] of parts) { const mesh = new THREE.Mesh(mergeGeo(a), m); mesh.frustumCulled = false; group.add(mesh) } parts.clear() }
    };
  }
  function plan(hw, z0, zs, zb) {                       // Grundriss mit gerundetem Bug; Shape-y = -z
    const s = new THREE.Shape(), k = zs + (zb - zs) * .7;
    s.moveTo(-hw, -z0); s.lineTo(hw, -z0); s.lineTo(hw, -zs); s.bezierCurveTo(hw, -k, hw * .5, -zb, 0, -zb); s.bezierCurveTo(-hw * .5, -zb, -hw, -k, -hw, -zs); s.closePath(); return s;
  }
  const slab = (B, mat, hw, z0, zs, zb, y0, th) => { const g = new THREE.ExtrudeGeometry(plan(hw, z0, zs, zb), { depth: th, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); B.add(mat, g) };
  const flat = (B, mat, hw, z0, zs, zb, y) => { const g = new THREE.ShapeGeometry(plan(hw, z0, zs, zb), 10); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); B.add(mat, g) };
  function railing(B, mat, pts, y, closed, h = .95, step = 1.5) {
    const n = pts.length, m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(len / step));
      for (let j = 0; j <= k; j++) { if (j === k && i < m - 1) continue; const x = a[0] + (b[0] - a[0]) * j / k, z = a[1] + (b[1] - a[1]) * j / k; B.box(mat, .06, h, .06, x, y, z) }
      B.rod(mat, [a[0], y + h, a[1]], [b[0], y + h, b[1]], .04, 6); B.rod(mat, [a[0], y + h * .55, a[1]], [b[0], y + h * .55, b[1]], .022); B.rod(mat, [a[0], y + h * .2, a[1]], [b[0], y + h * .2, b[1]], .018);
    }
  }

  /* ---------- Spiegelung: gespiegelte Geometrie, per Kamerastrahl auf die Wasserfläche projiziert, nur über Wassermaske (wie in shows.js) ---------- */
  let maskTex = null;
  function getMask() {
    if (maskTex) return maskTex; const d = new Uint8Array(NX * NZ); for (let k = 0; k < d.length; k++) d[k] = (CLS[k] !== 255 && Hf[k] < -.3) ? 255 : 0;
    const t = new THREE.DataTexture(d, NX, NZ, THREE.RedFormat, THREE.UnsignedByteType); t.unpackAlignment = 1; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return maskTex = t;
  }
  const RU = () => ({ uWL: { value: 0 }, uT: { value: 0 }, uOp: { value: 0 }, uW: { value: 1 }, uLit: { value: 1 }, uMask: { value: getMask() }, uG: { value: new THREE.Vector4(GX0, GZ0, STEP, 0) }, uN: { value: new THREE.Vector2(NX, NZ) }, uScale: { value: 300 } });
  const GLSL_R = 'varying vec2 vM; varying float vA; uniform vec4 uG; uniform vec2 uN; uniform float uT, uWL, uW;'
    + ' vec3 refl(vec3 P){ vec3 C=cameraPosition; vA=P.y>uWL?exp(-(P.y-uWL)/' + (20 * K).toFixed(1) + '):0.; P.y=min(2.*uWL-P.y,uWL-.02); float s=(C.y-uWL)/(C.y-P.y); vec3 Q=C+(P-C)*s; Q.y=uWL+.06;'
    + ' float w=(.5+.012*length(Q-C))*uW; Q.x+=w*sin(Q.z*.5+uT*2.)*.8; Q.z+=w*cos(Q.x*.45+uT*1.6)*.8; vM=(vec2(Q.x-uG.x,Q.z-uG.y)/uG.z+.5)/uN; return Q; }';
  const FR_MASK = 'float wm=smoothstep(.55,.9,texture2D(uMask,vM).r); if(vM.x<0.||vM.y<0.||vM.x>1.||vM.y>1.||wm<.02||vA<.01) discard;';
  function reflMeshMat(ru, color) {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide, transparent: true, depthWrite: true, depthFunc: THREE.LessDepth, fog: false,
      uniforms: Object.assign({ uC: { value: new THREE.Color(color) }, uE: { value: new THREE.Color(0) } }, ru),
      vertexShader: GLSL_R + ' void main(){ vec3 P=(modelMatrix*vec4(position,1.)).xyz; if(cameraPosition.y<uWL+1.){ gl_Position=vec4(2.,2.,2.,1.); vM=vec2(-1.); vA=0.; return; } gl_Position=projectionMatrix*viewMatrix*vec4(refl(P),1.); }',
      fragmentShader: 'varying vec2 vM; varying float vA; uniform vec3 uC,uE; uniform float uOp,uLit; uniform sampler2D uMask; void main(){ ' + FR_MASK + ' gl_FragColor=vec4(uC*uLit+uE,uOp*vA*wm); }'
    });
  }
  function reflPtsMat(ru, size) {
    return new THREE.ShaderMaterial(Object.assign({
      vertexColors: true, fog: false, uniforms: Object.assign({ uSize: { value: size * K }, uPo: { value: 1 } }, ru),
      vertexShader: GLSL_R + ' varying vec3 vC; uniform float uSize, uScale; void main(){ vC=color; vec3 P=(modelMatrix*vec4(position,1.)).xyz; if(cameraPosition.y<uWL+1.){ gl_Position=vec4(2.,2.,2.,1.); vM=vec2(-1.); vA=0.; return; } vec4 mv=viewMatrix*vec4(refl(P),1.); gl_PointSize=max(1.5,uSize*uScale/-mv.z); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec3 vC; varying vec2 vM; varying float vA; uniform float uPo; uniform sampler2D uMask; void main(){ ' + FR_MASK + ' float r=length(gl_PointCoord-.5)*2.; float a=1.-smoothstep(0.,1.,r); gl_FragColor=vec4(vC*a*a*uPo*vA*wm,1.); }'
    }, AMB));
  }

  /* ---------- Schiff ---------- */
  function buildShip() {
    const std = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .78, metalness: 0, side: THREE.DoubleSide }, o));
    const mWhite = std(0xf1ede2), mRed = std(0xa81f1a), mDRed = std(0x5a1511), mHull = std(0x1c2126, { roughness: .6 }), mBlack = std(0x141416, { roughness: .6 }),
      mGold = std(0xc79b3b, { roughness: .35, metalness: .6 }), mDark = std(0x2b2622), mCrate = std(0x9a7448), mBarrel = std(0x6b4a2c), mRope = std(0xb8a27a),
      mWood = std(0xffffff, { map: woodTex(), roughness: .9 }),
      mWinA = std(0x1b2a33, { roughness: .2, metalness: .2, emissive: 0xffc46a, emissiveIntensity: 0 }), mWinB = std(0x1b2a33, { roughness: .2, metalness: .2, emissive: 0xff9d4a, emissiveIntensity: 0 });
    const winMats = [mWinA, mWinB], G = new THREE.Group(); G.rotation.order = 'YXZ';
    const hull = new THREE.Group(); G.add(hull);
    const B = Builder(); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, win = () => rnd() < .7 ? mWinA : mWinB;

    /* Rumpf, Hauptdeck */
    slab(B, mHull, 3.8, -10, 9.5, 14.6, -.7, 1.9);                         // Rumpf (-0.7 … 1.2)
    slab(B, mRed, 4.4, -10.5, 9.5, 14.9, 1.2, .2);                         // Decksrand/Fender
    flat(B, mWood, 4.3, -10.4, 9.5, 14.8, 1.41);
    for (const sx of [-1, 1]) { B.box(mRed, .09, .22, 22, sx * 4.42, .95, 1.5); B.box(mBlack, .05, .3, 20, sx * 3.82, -.15, 1.5) }   // Scheuerleiste, Wasserlinienband
    B.box(mWhite, 6.4, 2.3, 16.6, 0, 1.41, -.1);                           // Frachtkabine (Hauptdeck)
    B.box(mDRed, 6.46, .5, 16.66, 0, 1.41, -.1);
    for (const sx of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -6.4 + i * 2.2; B.box(win() === mWinA ? mWinA : mWinB, .05, .55, .55, sx * 3.22, 2.55, z); B.box(mDark, .04, .7, .7, sx * 3.205, 2.48, z) }
    for (const sx of [-1, 1]) { B.box(mDark, .06, 1.8, 1.1, sx * 3.21, 1.41, -.1) }                          // Ladetüren
    B.box(mBlack, 3.4, 1.9, .06, 0, 1.41, 8.2); B.box(mDark, 3.6, .12, .12, 0, 3.3, 8.2);                    // Ladeluke vorn
    B.box(mDark, 1.4, 1.9, .06, 0, 1.41, -8.42);
    /* Kessel-/Passagierdeck */
    slab(B, mWhite, 4.0, -9.4, 10.2, 13.3, 3.7, .2); flat(B, mWood, 3.95, -9.3, 10.2, 13.2, 3.905);
    slab(B, mRed, 4.04, -9.45, 10.2, 13.35, 3.62, .1);
    for (let z = -8; z <= 11; z += 3) for (const sx of [-1, 1]) {
      const x = sx * 3.86; B.box(mWhite, .14, 2.3, .14, x, 1.41, z); B.rod(mWhite, [x, 3.15, z], [x, 3.7, z - .75], .035); B.rod(mWhite, [x, 3.15, z], [x, 3.7, z + .75], .035);
      B.cyl(mGold, .05, .05, .18, x, 3.6, z, 8);
    }
    railing(B, mWhite, [[-3.92, -9.2], [3.92, -9.2], [3.92, 10], [2.4, 12.55], [0, 13.05], [-2.4, 12.55], [-3.92, 10]], 3.91, true);
    railing(B, mWhite, [[-4.3, 8.4], [-4.3, 10.6], [-3.0, 13.4], [0, 14.4], [3.0, 13.4], [4.3, 10.6], [4.3, 8.4]], 1.41, false, .9);
    B.box(mWhite, 4.8, 2.25, 16.6, 0, 3.9, .3); B.box(mRed, 4.86, .12, 16.66, 0, 3.9, .3);                          // Passagierkabine
    for (const sx of [-1, 1]) for (let i = 0; i < 11; i++) {
      const z = -7.2 + i * 1.5; B.box(win(), .05, 1.0, .8, sx * 2.43, 4.5, z);
      B.box(mRed, .07, 1.1, .12, sx * 2.435, 4.45, z - .55); B.box(mRed, .07, 1.1, .12, sx * 2.435, 4.45, z + .55); B.box(mWhite, .12, .06, 1.0, sx * 2.45, 4.42, z);
    }
    for (const [z, d] of [[8.62, 1], [-7.72, -1]]) {
      B.box(mDark, 1.0, 1.9, .06, 0, 3.9, z + d * 0); for (const sx of [-1, 1]) { B.box(win(), .8, 1.0, .05, sx * 1.55, 4.5, z); B.box(mRed, .1, 1.1, .07, sx * 1.55 - .5, 4.45, z); B.box(mRed, .1, 1.1, .07, sx * 1.55 + .5, 4.45, z) }
    }
    /* Hurricane-Deck + Texas */
    slab(B, mWhite, 2.62, -8.6, 8.4, 9.4, 6.15, .15); slab(B, mRed, 2.66, -8.65, 8.4, 9.45, 6.1, .06); flat(B, mWood, 2.55, -8.5, 8.4, 9.3, 6.305);
    railing(B, mWhite, [[-2.5, -8.4], [2.5, -8.4], [2.5, 8.2], [1.4, 9.0], [0, 9.2], [-1.4, 9.0], [-2.5, 8.2]], 6.3, true, .9);
    B.box(mWhite, 3.8, 2.05, 10.2, 0, 6.3, .5);                                                                     // Texas-Kabine
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -3.7 + i * 1.65; B.box(win(), .05, .9, .75, sx * 1.93, 6.95, z); B.box(mDRed, .06, 1.0, .1, sx * 1.935, 6.9, z - .5); B.box(mDRed, .06, 1.0, .1, sx * 1.935, 6.9, z + .5) }
    B.box(mDark, 1.0, 1.7, .06, 0, 6.3, -4.62);
    slab(B, mRed, 2.3, -5.1, 5.7, 6.1, 8.35, .14); B.box(mWhite, 4.7, .08, 11.2, 0, 8.49, .5);
    /* Steuerhaus */
    B.box(mWhite, 3.0, 2.0, 3.2, 0, 8.5, 4.2);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) B.box(mWinA, .05, 1.2, .72, sx * 1.52, 8.95, 3.2 + i * 1.0);
    for (let i = 0; i < 3; i++) B.box(mWinA, .9, 1.2, .05, -1.0 + i * 1.0, 8.95, 5.82);
    B.box(mWinA, 1.0, 1.2, .05, 0, 8.95, 2.58); for (const sx of [-1, 1]) B.box(mWhite, .1, 1.3, .1, sx * 1.52, 8.9, 5.82);
    slab(B, mRed, 1.9, 2.2, 6.0, 6.3, 10.5, .14); B.box(mWhite, 3.2, .08, 3.6, 0, 10.4, 4.2);
    B.cyl(mGold, .12, 0, .5, 0, 10.64, 4.2, 6); B.cyl(mGold, .16, .16, .1, 0, 10.62, 4.2, 8);                         // Wetterfahne
    B.box(mGold, .02, .02, .35, 0, 11.0, 4.3);
    /* Glocke */
    for (const sx of [-1, 1]) B.box(mDark, .08, 1.9, .08, sx * .5, 6.3, 7.6); B.box(mDark, 1.1, .07, .07, 0, 8.1, 7.6); B.cyl(mGold, .26, .05, .4, 0, 7.7, 7.6, 10);
    /* Schornsteine + Schild */
    for (const sx of [-1, 1]) {
      const x = sx * 3.15, z = 4.6;
      B.cyl(mBlack, .52, .46, 10.2, x, 3.9, z, 16); B.cyl(mBlack, .46, .78, 1.3, x, 14.1, z, 16);
      for (const y of [6.2, 9.6, 13.7]) B.cyl(mGold, .56, .56, .16, x, y, z, 16);
      B.cyl(mGold, .8, .8, .1, x, 14.1, z, 16);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; B.put(mBlack, new THREE.BoxGeometry(.06, .55, .22), x + Math.cos(a) * .78, 15.7, z + Math.sin(a) * .78, 0, -a, 0) }
      B.cyl(mBlack, .12, .1, 7.5, x, 3.9, z + 1.7, 8); B.cyl(mGold, .14, .14, .12, x, 11.4, z + 1.7, 8);              // Dampfrohr
      B.rod(mDark, [x, 8.5, z + .45], [x, 8.5, z + 1.7], .03);
    }
    B.rod(mDark, [-2.7, 11.6, 4.6], [2.7, 11.6, 4.6], .04); B.rod(mDark, [-2.7, 13.7, 4.6], [2.7, 13.7, 4.6], .04);
    const sg = new THREE.PlaneGeometry(5.3, 1.9), sm = std(0xffffff, { map: signTex(), emissive: 0xffffff, emissiveIntensity: 0, roughness: .7 });
    sm.emissiveMap = sm.map; const s1 = new THREE.Mesh(sg, sm); s1.position.set(0, 12.65, 4.62); G.add(s1);
    const s2 = new THREE.Mesh(sg, sm); s2.position.set(0, 12.65, 4.58); s2.rotation.y = Math.PI; G.add(s2);
    /* Hog-Chains */
    for (const sx of [-1, 1]) {
      const x = sx * 4.22, zs = [-6.5, -2.5, 1.5, 5.5], top = 8.2;
      for (const z of zs) { B.box(mDark, .14, top - 1.4, .14, x, 1.4, z); B.cyl(mGold, .1, .1, .1, x, top, z, 8) }
      for (let i = 0; i < zs.length - 1; i++) { B.rod(mDark, [x, top, zs[i]], [x, top, zs[i + 1]], .05); B.rod(mDark, [x, top, zs[i]], [x, 4.6, zs[i + 1]], .022); B.rod(mDark, [x, 4.6, zs[i]], [x, top, zs[i + 1]], .022) }
      B.rod(mDark, [x, top, zs[0]], [sx * 3.4, 1.55, -9.9], .035); B.rod(mDark, [x, top, zs[3]], [sx * 2.4, 1.55, 13.9], .035);
      B.rod(mDark, [x, top - .6, zs[0]], [sx * 3.4, 1.7, -9.9], .02); B.rod(mDark, [x, top - .6, zs[3]], [sx * 2.4, 1.7, 13.9], .02);
    }
    /* Bug: Jackstaff, Derrick, Landungsbrücke */
    B.cyl(mWhite, .05, .035, 4.8, 0, 3.9, 12.9, 6); B.cyl(mGold, .09, .09, .12, 0, 8.65, 12.9, 8);
    for (const sx of [-1, 1]) { B.rod(mDark, [sx * 1.1, 3.9, 11.6], [sx * .3, 8.3, 14.8], .07, 6); B.box(mDark, .5, .1, .1, sx * 1.1, 3.9, 11.6) }
    B.rod(mDark, [-.3, 8.3, 14.8], [.3, 8.3, 14.8], .05);
    B.rod(mDark, [0, 8.3, 14.8], [0, 4.9, 16.0], .018); B.rod(mDark, [0, 8.3, 14.8], [0, 4.3, 14.7], .018);
    B.put(mWood, new THREE.BoxGeometry(1.5, .1, 3.0), 0, 4.3, 14.7, Math.atan2(1.2, 2.6), 0, 0);
    for (const sx of [-1, 1]) B.rod(mRope, [sx * .75, 3.65, 13.5], [sx * .75, 4.9, 16.0], .025);
    /* Heck: Radkasten, Fahnenstange */
    for (const sx of [-1, 1]) {
      B.box(mDark, .2, .3, 3.2, sx * 2.9, 1.1, -11.2); B.box(mDark, .16, 2.4, .16, sx * 2.9, 1.1, -12.5);
      B.cyl(mGold, .26, .26, .3, sx * 2.95, 1.75, -12.5, 10);
    }
    B.box(mHull, 7.6, 1.5, 1.3, 0, -.4, -10.6); B.box(mWood, 7.4, .03, 1.3, 0, 1.1, -10.6);
    B.cyl(mWhite, .05, .035, 3.6, 0, 8.5, -4.6, 6); B.cyl(mGold, .08, .08, .1, 0, 12.1, -4.6, 8);
    /* Poller, Fässer, Kisten, Kapstan, Tau */
    for (const [x, z, w, h, d, ry] of [[-2.4, 9.5, 1.0, .9, 1.0, .2], [-2.5, 9.6, .7, .6, .7, -.3], [-1.4, 10.6, 1.1, .8, .9, .1], [2.1, 10.0, 1.2, 1.0, 1.0, -.1], [2.3, 10.1, .8, .7, .8, .4], [1.2, 11.4, .9, .7, .9, 0], [-3.2, 11.4, 1.0, .8, 1.0, .6]]) {
      B.box(mCrate, w, h, d, x, 1.41, z, ry); B.box(mDark, w + .02, .06, d + .02, x, 1.41 + h * .5, z, ry);
    }
    for (const [x, z] of [[-3.3, 9.3], [-3.0, 9.9], [3.2, 9.4], [2.8, 11.2], [3.2, 12.0], [-.4, 9.2]]) { B.cyl(mBarrel, .3, .3, .85, x, 1.41, z, 10); for (const y of [1.6, 2.1]) B.cyl(mDark, .32, .32, .05, x, y, z, 10) }
    B.cyl(mDark, .3, .26, .9, 0, 1.41, 12.4, 10); B.cyl(mGold, .32, .32, .08, 0, 2.3, 12.4, 10);
    B.put(mRope, new THREE.TorusGeometry(.42, .12, 6, 14), -1.0, 1.55, 12.2, Math.PI / 2, 0, 0);
    for (const sx of [-1, 1]) for (const z of [-8.8, 12.2]) B.cyl(mDark, .12, .09, .35, sx * 4.0, 1.41, z, 8);
    B.put(mRed, new THREE.TorusGeometry(.32, .08, 6, 14), 3.97, 4.55, 2.5, 0, Math.PI / 2, 0); B.put(mRed, new THREE.TorusGeometry(.32, .08, 6, 14), -3.97, 4.55, -3, 0, Math.PI / 2, 0);   // Rettungsringe
    B.put(mWhite, new THREE.TorusGeometry(.32, .085, 6, 14), 3.97, 4.55, -3, 0, Math.PI / 2, 0); B.put(mWhite, new THREE.TorusGeometry(.32, .085, 6, 14), -3.97, 4.55, 2.5, 0, Math.PI / 2, 0);
    /* Suchscheinwerfer-Sockel */
    B.box(mDark, .4, .3, .4, 0, 10.64, 5.5); B.cyl(mDark, .3, .3, .3, 0, 10.94, 5.5, 10);
    B.flush(hull);

    /* Radkasten-Seitenwände (obere Kreishälfte), Streben */
    const pm = std(0xffffff, { map: plateTex(), roughness: .8 }), pg = new THREE.CircleGeometry(3.0, 40, 0, Math.PI);
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(pg, pm); m.position.set(sx * 3.05, 1.9, -12.5); m.rotation.y = sx * Math.PI / 2; G.add(m) }
    const B2 = Builder();
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI, y = 1.9 + Math.sin(a) * 3.0, z = -12.5 + Math.cos(a) * 3.0; B2.rod(mWhite, [-3.05, y, z], [3.05, y, z], .05, 6) }
    B2.rod(mDark, [-3.05, 1.9, -12.5], [3.05, 1.9, -12.5], .05); B2.flush(G);
    /* Schaufelrad */
    const wheel = new THREE.Group(); wheel.position.set(0, 1.9, -12.5); G.add(wheel);
    const W = Builder();
    W.put(mBlack, new THREE.CylinderGeometry(.16, .16, 6.0, 12), 0, 0, 0, 0, 0, Math.PI / 2);
    for (const sx of [-1, 1]) {
      W.put(mWhite, new THREE.TorusGeometry(2.62, .06, 5, 40), sx * 2.5, 0, 0, 0, Math.PI / 2, 0); W.put(mWhite, new THREE.TorusGeometry(1.2, .045, 5, 28), sx * 2.5, 0, 0, 0, Math.PI / 2, 0);
      W.put(mGold, new THREE.CylinderGeometry(.3, .3, .2, 12), sx * 2.5, 0, 0, 0, 0, Math.PI / 2);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; W.rod(mWhite, [sx * 2.5, 0, 0], [sx * 2.5, Math.cos(a) * 2.6, Math.sin(a) * 2.6], .04) }
    }
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; W.put(i % 2 ? mRed : mWhite, new THREE.BoxGeometry(5.0, 1.0, .07), 0, Math.cos(a) * 2.15, Math.sin(a) * 2.15, a, 0, 0) }
    W.flush(wheel);

    /* Fahnen (Wellen per Vertex) */
    const mkFlag = (w, h, tex, x, y, z) => { const g = new THREE.PlaneGeometry(w, h, 10, 5); g.translate(w / 2, 0, 0); g.userData.base = g.attributes.position.array.slice(); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = Math.PI / 2; m.frustumCulled = false; G.add(m); return { m, g, w } };
    const flags = [mkFlag(1.9, 1.0, flagTex(), 0, 11.5, -4.6), mkFlag(1.0, .42, cv(8, 8, (g) => { g.fillStyle = '#a81f1a'; g.fillRect(0, 0, 8, 8) }), 0, 8.25, 12.9)];

    /* Lichter: Lichterketten, Laternen, Positionslichter (Points, gemeinsame Geometrie) */
    const bulbs = [], cols = [], lamps = [], lcols = [], WARM = [1, .86, .55];
    const bulb = (x, y, z, c = WARM) => { bulbs.push(x, y, z); cols.push(...c) }, lamp = (x, y, z, c = WARM) => { lamps.push(x, y, z); lcols.push(...c) };
    const festoon = (a, b, n, sag) => { for (let i = 0; i <= n; i++) { const t = i / n; bulb(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t) } };
    for (const sx of [-1, 1]) {
      for (let z = -8; z <= 8.4; z += 1.1) bulb(sx * 2.64, 6.0, z);                         // Traufe Hurricane-Deck
      for (let z = -8.8; z <= 9.8; z += 1.3) bulb(sx * 3.98, 3.55, z);                      // Traufe Kesseldeck
      for (let a = 0; a <= 18; a++) { const t = a / 18 * Math.PI; bulb(sx * 3.07, 1.9 + Math.sin(t) * 3.0, -12.5 + Math.cos(t) * 3.0) }   // Radkasten-Bogen
      for (let z = -3; z <= 5; z += 1.6) bulb(sx * 2.3, 8.3, z);                            // Texas-Dach
      festoon([sx * 3.15, 14.2, 4.6], [0, 8.6, 12.9], 12, .9); festoon([sx * 3.15, 14.2, 4.6], [0, 12.1, -4.6], 12, .8);
      festoon([sx * 3.15, 12.6, 4.6], [sx * 2.0, 10.6, 5.6], 4, .1);
      lamp(sx * 3.86, 3.35, 0); lamp(sx * 3.86, 3.35, -6); lamp(sx * 3.86, 3.35, 6); lamp(sx * 3.86, 3.35, 9.5); lamp(sx * 3.86, 3.35, -8.6);
    }
    for (let i = 0; i <= 14; i++) { bulb(-2.65 + i * 5.3 / 14, 13.55, 4.66); bulb(-2.65 + i * 5.3 / 14, 11.75, 4.66) }
    for (let i = 0; i <= 8; i++) bulb(-1.9 + i * .475, 10.35, 6.15);
    lamp(0, 8.4, 12.9); lamp(0, 3.35, 13.0); lamp(0, 3.35, -9.0); lamp(0, 11.9, -4.6); lamp(0, 7.4, 7.7); lamp(0, 2.9, 8.9); lamp(0, 2.9, -8.6); lamp(0, 5.2, 8.9);
    const redL = [1, .12, .08], grnL = [.1, 1, .25], whtL = [1, 1, .92];
    lamp(-3.95, 4.7, 9.6, redL); lamp(3.95, 4.7, 9.6, grnL); lamp(0, 8.75, 12.9, whtL); lamp(0, 12.35, -4.6, whtL); lamp(0, 11.0, 4.25, [1, .3, .2]);
    const mkPts = (arr, col, size, op) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return new THREE.Points(g, new THREE.PointsMaterial(Object.assign({ map: glowTex(), size: size * K, sizeAttenuation: true, vertexColors: true, opacity: op, fog: false }, AMB))) };
    const lights = new THREE.Group(); lights.visible = false; G.add(lights);
    const bh = mkPts(bulbs, cols, 1.5, .5), bc = mkPts(bulbs, cols.map(() => 1), .34, 1), lh = mkPts(lamps, lcols, 4.4, .55), lc = mkPts(lamps, lcols.map(() => 1), .7, 1);
    for (const p of [bh, bc, lh, lc]) { p.frustumCulled = false; p.renderOrder = 6; lights.add(p) }

    /* Animierte LED-Konturbeleuchtung wie auf chinesischen Flussschiffen: Decks, Kanten, Schornsteinringe, Radkasten, Schild */
    const nP = [], nPh = [], nG = []; let gid = 0;
    const addPath = (pts, closed, step = .3) => {
      let ph = 0; const n = pts.length, m = closed ? n : n - 1;
      for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), k = Math.max(1, Math.round(len / step)); for (let j = 0; j < k; j++) { const t = j / k; nP.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); nPh.push(ph + len * t); nG.push(gid) } ph += len }
      gid++;
    };
    const poly = (arr, y) => arr.map(p => [p[0], y, p[1]]);
    addPath(poly([[-4.47, -10.5], [4.47, -10.5], [4.47, 9.5], [3, 13.9], [0, 14.9], [-3, 13.9], [-4.47, 9.5]], 1.3), true);
    addPath(poly([[-4.07, -9.47], [4.07, -9.47], [4.07, 10.2], [2.5, 12.9], [0, 13.4], [-2.5, 12.9], [-4.07, 10.2]], 3.72), true);
    addPath(poly([[-2.68, -8.67], [2.68, -8.67], [2.68, 8.4], [1.4, 9.4], [-1.4, 9.4], [-2.68, 8.4]], 6.12), true);
    addPath(poly([[-2.32, -5.12], [2.32, -5.12], [2.32, 5.72], [-2.32, 5.72]], 8.33), true);
    addPath(poly([[-1.92, 2.18], [1.92, 2.18], [1.92, 6.02], [-1.92, 6.02]], 10.48), true);
    for (const sx of [-1, 1]) {
      for (const y of [6.2, 9.6, 13.7, 14.15]) { const r = y > 14 ? .82 : .6, pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; pts.push([sx * 3.15 + Math.cos(a) * r, y, 4.6 + Math.sin(a) * r]) } addPath(pts, true, .4) }
      const arc = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI; arc.push([sx * 3.1, 1.9 + Math.sin(a) * 3.05, -12.5 + Math.cos(a) * 3.05]) } addPath(arc, false, .5);
      for (const z of [-8.0, 8.6]) addPath([[sx * 2.46, 3.9, z], [sx * 2.46, 6.1, z]], false, .45);
      for (const z of [-4.6, 5.6]) addPath([[sx * 1.95, 6.3, z], [sx * 1.95, 8.3, z]], false, .45);
    }
    addPath([[-2.68, 11.6, 4.7], [2.68, 11.6, 4.7], [2.68, 13.8, 4.7], [-2.68, 13.8, 4.7]], true, .3);
    /* zusätzliche Konturen: Wasserlinie, Radkasten-Ringe mit Speichen, Schornstein-Kanten, Bug- und Heckkante, Fensterbänder */
    addPath(poly([[-4.55, -10.7], [4.55, -10.7], [4.55, 9.6], [3.05, 14.1], [0, 15.1], [-3.05, 14.1], [-4.55, 9.6]], .55), true);
    addPath(poly([[-4.3, -10.0], [4.3, -10.0], [4.3, 9.9], [2.8, 13.5], [0, 14.3], [-2.8, 13.5], [-4.3, 9.9]], 2.55), true);
    for (const sx of [-1, 1]) {
      const ring = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; ring.push([sx * 3.25, 1.9 + Math.sin(a) * 3.2, -12.5 + Math.cos(a) * 3.2]) } addPath(ring, true, .3);
      const ring2 = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; ring2.push([sx * 3.25, 1.9 + Math.sin(a) * 1.5, -12.5 + Math.cos(a) * 1.5]) } addPath(ring2, true, .3);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; addPath([[sx * 3.25, 1.9 + Math.sin(a) * 1.5, -12.5 + Math.cos(a) * 1.5], [sx * 3.25, 1.9 + Math.sin(a) * 3.2, -12.5 + Math.cos(a) * 3.2]], false, .3) }
      for (const [dx, dz] of [[.6, 0], [-.6, 0], [0, .6], [0, -.6]]) addPath([[sx * 3.15 + dx, 6.2, 4.6 + dz], [sx * 3.15 + dx, 14.15, 4.6 + dz]], false, .35);
      addPath([[sx * 2.7, 7.0, -4.9], [sx * 2.7, 7.0, 5.9]], false, .3); addPath([[sx * 2.7, 4.9, -9.2], [sx * 2.7, 4.9, 9.8]], false, .3);
    }
    const nTot = nP.length, nCol = new Array(nTot * 3).fill(0);
    const neonH = mkPts(nP, nCol, 1.5, .45), neonC = new THREE.Points(neonH.geometry, neonH.material.clone()); neonC.material.size = .6 * K; neonC.material.opacity = 1;
    const neonB = new THREE.Points(neonH.geometry, neonH.material.clone()); neonB.material.size = 3.5 * K; neonB.material.opacity = .06;   // weiter Lichtschein um die Konturen
    for (const p of [neonB, neonH, neonC]) { p.frustumCulled = false; p.renderOrder = 6; lights.add(p) }
    const neon = { g: neonH.geometry, ph: nPh, gid: nG, N: nTot };

    /* Suchscheinwerfer */
    const L = 110, bg = new THREE.CylinderGeometry(8, .15, L, 24, 1, true); bg.translate(0, L / 2, 0); bg.rotateX(Math.PI / 2);
    const beamMat = new THREE.ShaderMaterial(Object.assign({
      uniforms: { uK: { value: 1 } }, side: THREE.DoubleSide, fog: false,
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vT; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vT=clamp(position.z/' + L.toFixed(1) + ',0.,1.); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec3 vN; varying vec3 vV; varying float vT; uniform float uK; void main(){ float d=abs(dot(normalize(vN),normalize(vV))); float e=smoothstep(0.,.5,d); float a=e*pow(1.-vT,1.6)*smoothstep(0.,.03,vT)*.22*uK; gl_FragColor=vec4(vec3(1.,.96,.82)*a,a); }'
    }, AMB));
    const spot = new THREE.Group(); spot.position.set(0, 11.1, 5.5); const beam = new THREE.Mesh(bg, beamMat); beam.rotation.x = .07; beam.frustumCulled = false; beam.renderOrder = 5; spot.add(beam); spot.visible = false; G.add(spot);

    /* Wasser: Kielwasser, Bugwelle, Lichtteppich */
    const wmat = (tex, op) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: op, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(34, 110), wmat(wakeTex(), .6)); wake.rotation.x = -Math.PI / 2; wake.position.set(0, .16, -14.5 - 55); wake.renderOrder = 2; G.add(wake);
    const bow = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.5), wmat(bowTex(), .65)); bow.rotation.x = -Math.PI / 2; bow.position.set(0, .17, 14.4 - 3.0); bow.renderOrder = 2; G.add(bow);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(58, 36), Object.assign(new THREE.MeshBasicMaterial({ map: poolTex(), color: 0xffb468, fog: false, side: THREE.DoubleSide }), AMB, { opacity: 0 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .22, 0); pool.renderOrder = 3; G.add(pool);
    /* Spiegelung: je Teilmesh ein gespiegeltes Gegenstück (Farbe + Eigenleuchten des Originals) */
    const ru = RU(), refls = [];
    for (const grp of [hull, wheel]) for (const m of grp.children.slice()) { if (!m.isMesh || !m.material.color) continue; const rm = new THREE.Mesh(m.geometry, reflMeshMat(ru, m.material.color)); rm.frustumCulled = false; rm.renderOrder = 3; grp.add(rm); refls.push({ src: m.material, mat: rm.material }) }
    for (const m of G.children.slice()) if (m.isMesh && m.material === pm) { const rm = new THREE.Mesh(m.geometry, reflMeshMat(ru, 0xe8e2d4)); rm.position.copy(m.position); rm.rotation.copy(m.rotation); rm.frustumCulled = false; rm.renderOrder = 3; G.add(rm); refls.push({ src: null, mat: rm.material }) }
    const rb = new THREE.Points(bc.geometry, reflPtsMat(ru, .9)), rl = new THREE.Points(lc.geometry, reflPtsMat(ru, 2.4)), rn = new THREE.Points(neon.g, reflPtsMat(ru, 1.0));
    for (const p of [rb, rl, rn]) { p.frustumCulled = false; p.renderOrder = 6; lights.add(p) }
    G.scale.setScalar(K);
    return { G, winMats, sm, lights, spot, beamMat, wheel, flags, pool, wake, bow, ru, refls, rpts: [rb, rl, rn], neon, neonB };
  }

  /* ---------- Fahrrinne: Mittellinie des Neue-Donau-Beckens aus dem Wasserraster ---------- */
  function centerline() {
    const water = (i, j) => { const k = j * NX + i; return CLS[k] !== 255 && Hf[k] < -.3 };
    let cx = 200; const pts = [];
    for (let z = -4950; z >= -6180; z -= 24) {
      const j = Math.round((z - GZ0) / STEP); let best = null, st = -1;
      for (let i = 0; i <= NX; i++) {
        const w = i < NX && water(i, j);
        if (w && st < 0) st = i;
        if (!w && st >= 0) { const x0 = GX0 + st * STEP, x1 = GX0 + i * STEP; if (x1 - x0 >= 64) { const c = (x0 + x1) / 2; if (!best || Math.abs(c - cx) < Math.abs(best - cx)) best = c } st = -1 }
      }
      if (best !== null && Math.abs(best - cx) < 90) cx = best; pts.push([cx, z]);
    }
    for (let p = 0; p < 4; p++) for (let i = 1; i < pts.length - 1; i++) pts[i][0] = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4;
    let s = 0; return pts.map((p, i) => { if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return { x: p[0], z: p[1], s } });
  }
  function cAt(s) {
    const n = CL.length; s = Math.max(0, Math.min(CL[n - 1].s - 1e-3, s)); let i = 0; while (i < n - 2 && CL[i + 1].s <= s) i++;
    const a = CL[i], b = CL[i + 1], t = (s - a.s) / (b.s - a.s); return [a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t];
  }
  function posAt(u) {                                   // Position auf der Schleife (Rennbahn), u in m
    const Lg = S1 - S0, A = Math.PI * R, P = 2 * Lg + 2 * A; u = ((u % P) + P) % P; let s, off;
    if (u < Lg) { s = S0 + u; off = R } else if (u < Lg + A) { const f = (u - Lg) / R; s = S1 + R * Math.sin(f); off = R * Math.cos(f) }
    else if (u < 2 * Lg + A) { s = S1 - (u - Lg - A); off = -R } else { const f = (u - 2 * Lg - A) / R; s = S0 - R * Math.sin(f); off = -R * Math.cos(f) }
    const c = cAt(s), a = cAt(s - 10), b = cAt(s + 10); let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    return [c[0] - tz * off, c[1] + tx * off];            // rechts von Norden-Fahrtrichtung = (-tz, tx)
  }
  function wlAt(x, z) {
    const i = Math.round((x - GX0) / STEP), j = Math.round((z - GZ0) / STEP);
    if (i >= 0 && j >= 0 && i < NX && j < NZ) { const k = j * NX + i; if (CLS[k] !== 255 && Hf[k] < -.3) wlLast = WLf[k] }
    return wlLast;
  }

  /* ---------- Rauch ---------- */
  function buildSmoke() {
    const tex = puffTex(), puffs = [];
    for (let s = 0; s < 2; s++) for (let i = 0; i < 24; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, color: 0x777777 })); sp.visible = false; sp.renderOrder = 7; scene.add(sp);
      puffs.push({ sp, age: i / 24 * 6, life: 6, side: s ? 1 : -1, vx: 0, vz: 0, jx: Math.random() - .5, jz: Math.random() - .5, spin: 0, fresh: true });
    }
    return puffs;
  }

  function tryBuild() {
    if (typeof scene === 'undefined' || typeof world === 'undefined' || !world || !CLS || !Hf || typeof mergeGeo !== 'function') return;
    CL = centerline(); if (CL.length < 20) { built = true; return }
    const o = buildShip(); ship = o; ship.smoke = buildSmoke(); scene.add(o.G);
    const p = posAt(0); wlLast = 0; wlAt(p[0], p[1]); o.G.position.set(p[0], wlLast, p[1]);
    built = true;
  }

  const _w = new THREE.Vector3(), _c = new THREE.Color();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now; if (!built) { tryBuild(); return }
    if (!ship) return;
    const t = now / 1000, S = ship, G = S.G, night = typeof nightOn === 'function' && nightOn();
    U += SPEED * dt;
    const p = posAt(U), q = posAt(U + 1.5), wl = wlAt(p[0], p[1]);
    G.position.set(p[0], wl + Math.sin(t * .8) * .035, p[1]);
    const yaw = Math.atan2(q[0] - p[0], q[1] - p[1]); let dy = yaw - G.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); G.rotation.y += dy * Math.min(1, dt * 4);
    G.rotation.x = Math.sin(t * .55 + 1) * .005; G.rotation.z = Math.sin(t * .7) * .008 - dy * .6;
    const cp = camera.position, d = Math.hypot(cp.x - p[0], cp.z - p[1]);
    const vis = d < 4500; G.visible = vis; for (const pf of S.smoke) if (!vis) pf.sp.visible = false;
    if (!vis) return;
    S.wheel.rotation.x += dt * 2.1;   // Unterseite läuft nach hinten (−Z), Bug = +Z
    const el = Math.atan2(cp.y - wl, Math.max(d, 1)), ef = Math.max(0, Math.min(1, 1.25 - el / .9)), RUu = S.ru;
    RUu.uWL.value = wl; RUu.uT.value = t; RUu.uScale.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y / 2; RUu.uLit.value = night ? .1 : 1;
    RUu.uOp.value = (night ? .6 : .05) * ef; RUu.uW.value = night ? 1 : 3.5;
    for (const r of S.refls) if (r.src && r.src.emissiveIntensity !== undefined) r.mat.uniforms.uE.value.copy(r.src.emissive).multiplyScalar(r.src.emissiveIntensity * .8);
    for (const p of S.rpts) p.material.uniforms.uPo.value = ef;
    for (const f of S.flags) { const a = f.g.attributes.position, b = f.g.userData.base; for (let i = 0; i < a.count; i++) { const x = b[3 * i], k = x / f.w; a.setZ(i, Math.sin(x * 3.2 - t * 6.5 + b[3 * i + 1]) * .13 * k) } a.needsUpdate = true }
    const wn = night ? 1 : 0;
    S.winMats[0].emissiveIntensity = wn * 1.7; S.winMats[1].emissiveIntensity = wn * 1.0; S.sm.emissiveIntensity = wn * .9;
    S.lights.visible = night; S.spot.visible = night; if (!night) S.pool.material.opacity = 0;
    S.wake.material.opacity = night ? .22 : .55; S.bow.material.opacity = night ? .25 : .6;
    S.wake.material.color.setHex(night ? 0x8e9cb2 : 0xffffff); S.bow.material.color.setHex(night ? 0x8e9cb2 : 0xffffff);
    if (night) { S.spot.rotation.y = Math.sin(t * .33) * .95 + Math.sin(t * .11) * .25; S.beamMat.uniforms.uK.value = .9 + .1 * Math.sin(t * 9) }
    if (night) {                                          // LED-Animation: 6 Programme im Wechsel (je 8 s), kräftige Farben, Blitze, Funkeln
      const N = S.neon, a = N.g.attributes.color.array, mode = Math.floor(t / 8) % 6, c = _c, beat = (t * 2) % 1, pulse = .55 + .45 * Math.max(0, Math.sin(t * 6.283 * 1.6));
      const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) };
      let hp = 0;
      for (let i = 0; i < N.N; i++) {
        const ph = N.ph[i], g = N.gid[i]; let h, l = .5, v = 1;
        if (mode === 0) h = ph * .03 - t * .35 + g * .08;                                                   // Regenbogen läuft um das Schiff
        else if (mode === 1) { const u = (((ph * 1.1 - t * 9) % 12) + 12) % 12; h = .55 + Math.floor((ph * 1.1 - t * 9) / 12) * .17; v = u < 5 ? 1 : .05 }   // Lauflicht
        else if (mode === 2) { h = g * .12 + t * .12; v = .25 + .75 * Math.sin(t * 3 + g * .9) ** 2 }          // Decks pulsieren in versetzten Farben
        else if (mode === 3) { const k = Math.floor(ph * .9 - t * 5); h = [0, .1, .33, .5, .8][((k % 5) + 5) % 5]; v = .12 + .88 * (((k % 2) + 2) % 2) }   // Wechselblinken
        else if (mode === 4) { const k = Math.floor(t * 9); const r = hash(i * .37 + k * 3.1); h = hash(i + k) ; v = r > .78 ? 1 : .1; if (r > .96) l = .85 }   // Funkeln: zufällige Lichtpunkte, einzelne weiß
        else { h = g * .17 + t * .25; v = (beat < .22 ? 1 : .22) * (.6 + .4 * Math.sin(ph * 2 - t * 8) ** 2) }   // Disco: Schlag im Takt, Welle darüber
        c.setHSL(((h % 1) + 1) % 1, 1, l); a[3 * i] = c.r * v; a[3 * i + 1] = c.g * v; a[3 * i + 2] = c.b * v;
        if (i === 0) hp = h;
      }
      N.g.attributes.color.needsUpdate = true;
      S.pool.material.color.setHSL(((hp % 1) + 1) % 1, .95, .55); S.pool.material.opacity = .3 * pulse + .12;   // Lichtteppich im Wasser nimmt die LED-Farbe an
      S.neonB.material.opacity = .04 + .04 * pulse;
    }
    /* Rauch: Weltkoordinaten, Wind aus Südwest */
    G.updateMatrixWorld();
    for (const pf of S.smoke) {
      pf.age += dt;
      if (pf.age > pf.life) { pf.age = 0; _w.set(pf.side * 3.15, 15.9, 4.6).applyMatrix4(G.matrixWorld); pf.sp.position.copy(_w); pf.vx = (1.1 + pf.jx * .8) * K; pf.vz = (-.5 + pf.jz * .8) * K; pf.fresh = false; pf.life = 5 + Math.random() * 2 }
      const k = pf.age / pf.life; if (pf.fresh) { pf.sp.visible = false; continue }
      pf.sp.visible = true; pf.sp.position.x += pf.vx * dt; pf.sp.position.z += pf.vz * dt; pf.sp.position.y += (2.6 - 1.4 * k) * K * dt;
      pf.sp.scale.setScalar((1.2 + 5.5 * k) * K); pf.sp.material.opacity = .55 * Math.min(1, k * 8) * (1 - k) * (1 - k * .3);
      pf.sp.material.color.setHex(night ? 0x2c2a2c : 0x8a8a88);
    }
  }
  requestAnimationFrame(loop);
})();
