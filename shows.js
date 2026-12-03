/* Shows: Feuerwerk am Donauturm und Lasershow auf der Nordbrücke.
   Eigene Animationsschleife; wartet, bis die Welt gebaut ist (VIENNA, bridgeInfo). Beides lässt sich per Häkchen „Show“ ausschalten (Taste F).
   Nur im Nachtmodus (Taste N) sichtbar. Läuft nur, wenn die Kamera weniger als 5 km entfernt ist. */
(function () {
  let built = false, FW = null, LS = null, on = true, last = 0;
  const UP = new THREE.Vector3(0, 1, 0), AMB = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const palettes = [[1, .25, .2], [1, .75, .2], [.3, 1, .4], [.3, .7, 1], [.9, .3, 1], [1, 1, .85], [1, .5, .15], [.2, 1, .9]];

  function buildFireworks(tw) {
    const N = 16000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), g = new THREE.BufferGeometry();
    pos.fill(-1e5); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,1)'); gr.addColorStop(.42, 'rgba(255,255,255,.35)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const mat = new THREE.PointsMaterial(Object.assign({ size: 15, map: new THREE.CanvasTexture(c), vertexColors: true, sizeAttenuation: true }, AMB));
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
    const vel = new Float32Array(N * 3), life = new Float32Array(N), max = new Float32Array(N), base = new Float32Array(N * 3), drag = new Float32Array(N), grav = new Float32Array(N), kind = new Uint8Array(N);
    return { N, pos, col, g, pts, vel, life, max, base, drag, grav, kind, head: 0, rockets: [], next: 1, finale: 0, tw };
  }
  function emit(F, x, y, z, vx, vy, vz, c, life, drag, grav, kind) {
    const i = F.head; F.head = (F.head + 1) % F.N; const k = i * 3;
    F.pos[k] = x; F.pos[k + 1] = y; F.pos[k + 2] = z; F.vel[k] = vx; F.vel[k + 1] = vy; F.vel[k + 2] = vz;
    F.base[k] = c[0]; F.base[k + 1] = c[1]; F.base[k + 2] = c[2]; F.life[i] = life; F.max[i] = life; F.drag[i] = drag; F.grav[i] = grav; F.kind[i] = kind || 0;
  }
  function burst(F, x, y, z) {
    const c = palettes[Math.floor(Math.random() * palettes.length)], c2 = Math.random() < .4 ? palettes[Math.floor(Math.random() * palettes.length)] : c;
    const kind = Math.random(), n = 380, sp = rnd(190, 270);
    for (let i = 0; i < n; i++) {
      let dx, dy, dz;
      if (kind < .25) { const a = i / n * 6.2832, r = Math.random() < .5 ? 1 : .55; dx = Math.cos(a) * r; dy = Math.sin(a) * r * .9; dz = 0.0; const t = Math.random() * 6.28, ca = Math.cos(t), sa = Math.sin(t); const nx = dx * ca - dz * sa; dz = dx * sa + dz * ca; dx = nx }   // Ring
      else { const u = Math.random() * 2 - 1, t = Math.random() * 6.2832, s = Math.sqrt(1 - u * u); dx = s * Math.cos(t); dy = u; dz = s * Math.sin(t) }                    // Kugel
      const v = sp * (kind < .25 ? 1 : (.55 + .45 * Math.random()));
      emit(F, x, y, z, dx * v, dy * v, dz * v, i % 2 ? c : c2, rnd(2.6, 3.8), 1.4, 22, 1);
    }
    for (let i = 0; i < 26; i++) emit(F, x, y, z, rnd(-40, 40), rnd(-40, 40), rnd(-40, 40), [1, .9, .6], rnd(1.4, 2.8), .6, 14);   // Glitzern
  }
  function stepFireworks(F, dt, t, tower, night) {
    F.next -= dt; if (F.next <= 0) {
      if (F.finale > 0) { F.finale--; F.next = .18 } else { F.next = rnd(.5, 1.6); if (Math.random() < .08) F.finale = 7 }
      F.rockets.push({ x: tower.x + rnd(-45, 45), z: tower.z + rnd(-45, 45), y: tower.y + 5, t: 0, T: rnd(1.3, 1.9), H: rnd(320, 480), dx: rnd(-35, 35), dz: rnd(-35, 35) });
    }
    for (let i = F.rockets.length - 1; i >= 0; i--) {
      const r = F.rockets[i]; r.t += dt; const u = Math.min(1, r.t / r.T), e = 1 - (1 - u) * (1 - u), y = r.y + r.H * e, x = r.x + r.dx * u, z = r.z + r.dz * u;
      emit(F, x, y, z, rnd(-3, 3), rnd(-8, 0), rnd(-3, 3), [1, .8, .45], .55, 1.2, 4); emit(F, x, y, z, rnd(-3, 3), rnd(-8, 0), rnd(-3, 3), [1, .55, .2], .4, 1.2, 4);
      if (u >= 1) { burst(F, x, y, z); F.rockets.splice(i, 1) }
    }
    const P = F.pos, V = F.vel, C = F.col, B = F.base, boost = night ? 1 : .8;
    for (let i = 0; i < F.N; i++) {
      const k = i * 3; if (F.life[i] <= 0) { if (P[k + 1] > -9e4) { P[k + 1] = -1e5; C[k] = C[k + 1] = C[k + 2] = 0 } continue }
      F.life[i] -= dt; const d = Math.exp(-F.drag[i] * dt), px = P[k], py = P[k + 1], pz = P[k + 2];
      if (F.kind[i] === 1 && F.life[i] > .35 && Math.random() < .3) {         // Schweif: Spurpunkt hinter dem Funken
        const u = Math.random(); emit(F, px - V[k] * dt * u, py - V[k + 1] * dt * u, pz - V[k + 2] * dt * u, V[k] * .05, V[k + 1] * .05, V[k + 2] * .05, [B[k], B[k + 1], B[k + 2]], .55, 2.5, 6, 2)
      }
      V[k] *= d; V[k + 1] = V[k + 1] * d - F.grav[i] * dt; V[k + 2] *= d;
      P[k] += V[k] * dt; P[k + 1] += V[k + 1] * dt; P[k + 2] += V[k + 2] * dt;
      const q = Math.max(0, F.life[i] / F.max[i]), f = Math.min(1, q * 3) * (.8 + .2 * Math.random()) * boost, w = Math.max(0, q * 2.2 - 1.2);   // w: weißglühend zu Beginn
      C[k] = (B[k] + (1 - B[k]) * w) * f; C[k + 1] = (B[k + 1] + (1 - B[k + 1]) * w) * f; C[k + 2] = (B[k + 2] + (1 - B[k + 2]) * w) * f;
    }
    F.g.attributes.position.needsUpdate = true; F.g.attributes.color.needsUpdate = true;
  }

  function buildLasers(br) {
    const grp = new THREE.Group(), geo = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); geo.translate(0, .5, 0);
    const beams = [], NB = 14, span = 330;
    for (let i = 0; i < NB; i++) {
      const u = i / (NB - 1) * 2 - 1, o = new THREE.Group(), mk = (r, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial(Object.assign({ color: 0x44ff88, opacity: op, side: THREE.DoubleSide }, AMB))); m.scale.set(r, 1, r); m.frustumCulled = false; m.renderOrder = 4; o.add(m); return m };
      o.position.set(br.x + br.dx * u * span, br.y + 1.2, br.z + br.dz * u * span);
      const core = mk(.3, .9), halo = mk(1.3, .3); grp.add(o); beams.push({ o, core, halo, i, u });
    }
    scene.add(grp); return { grp, beams, br };
  }
  function stepLasers(L, t, night) {
    const m = Math.floor(t / 14) % 4, ph = (t % 14) / 14, fade = Math.min(1, Math.min(ph, 1 - ph) * 8), d = new THREE.Vector3(L.br.dx, 0, L.br.dz), n = new THREE.Vector3(-L.br.dz, 0, L.br.dx), dir = new THREE.Vector3();
    const LEN = 1100, col = new THREE.Color(), boost = (night ? 1 : .55) * fade;
    for (const b of L.beams) {
      const i = b.i;
      if (m === 0) { const a = Math.sin(t * .9 + i * .38) * 1.15; dir.copy(n).multiplyScalar(Math.sin(a)).addScaledVector(UP, Math.cos(a)) }                       // Fächer quer zur Brücke
      else if (m === 1) { const f = t * 1.1 + i * .45, al = .5 + .18 * Math.sin(t * .7); dir.set(Math.cos(f) * Math.sin(al), Math.cos(al), Math.sin(f) * Math.sin(al)) }   // rotierende Kegel
      else if (m === 2) { const a = Math.sin(t * .8 + i * .5) * 1.1 * (i % 2 ? 1 : -1); dir.copy(d).multiplyScalar(Math.sin(a)).addScaledVector(UP, Math.cos(a)) }      // Schere entlang der Brücke
      else { const a = (i % 2 ? 1 : -1) * (.25 + .5 * (.5 + .5 * Math.sin(t * 1.6 + b.u * 3))); dir.copy(n).multiplyScalar(Math.sin(a)).addScaledVector(UP, Math.cos(a)) }  // Wellen
      dir.normalize(); b.o.quaternion.setFromUnitVectors(UP, dir);
      col.setHSL(((i * .06 + t * .04 + (m === 3 ? .5 : 0)) % 1 + 1) % 1, 1, .55);
      for (const [mesh, k] of [[b.core, 1], [b.halo, .25]]) { mesh.scale.y = LEN; mesh.material.color.copy(col); if (k === 1) mesh.material.color.lerp(new THREE.Color(1, 1, 1), .5); mesh.material.opacity = (k === 1 ? .95 : .35) * boost }
    }
  }

  function tryBuild() {
    if (typeof scene === 'undefined' || typeof world === 'undefined' || !world || !VIENNA.length || typeof bridgeInfo === 'undefined' || !bridgeInfo.length) return;
    const tw = VIENNA.find(v => /Donauturm/.test(v.name)), nb = bridgeInfo.filter(b => b.name === 'Nordbrücke').sort((a, b) => b.L - a.L);
    if (!tw || !nb.length) return;
    // Brückenachse aus den äußersten Teilstücken; Mitte = längste Teilstücke
    let a = nb[0], b2 = nb.slice(1).sort((p, q) => Math.hypot(q.x - a.x, q.z - a.z) - Math.hypot(p.x - a.x, p.z - a.z))[0] || nb[0];
    let dx = b2.x - a.x, dz = b2.z - a.z, l = Math.hypot(dx, dz); if (l < 50) { dx = 1; dz = 0; l = 1 }
    const cx = nb.reduce((s, q) => s + q.x, 0) / nb.length, cz = nb.reduce((s, q) => s + q.z, 0) / nb.length;
    const nearest = nb.reduce((p, q) => Math.hypot(q.x - cx, q.z - cz) < Math.hypot(p.x - cx, p.z - cz) ? q : p);
    FW = buildFireworks(tw); FW.tower = tw;
    LS = buildLasers({ x: nearest.x, z: nearest.z, y: nearest.y, dx: dx / l, dz: dz / l });
    built = true;
  }
  function setOn(v) { on = v; try { localStorage.setItem('donauinsel.show', v ? '1' : '0') } catch (e) { } const c = document.getElementById('cShow'); if (c) c.checked = v; if (!v) { if (FW) FW.pts.visible = false; if (LS) LS.grp.visible = false } }
  try { on = localStorage.getItem('donauinsel.show') !== '0' } catch (e) { }
  const cb = document.getElementById('cShow'); if (cb) { cb.checked = on; cb.addEventListener('change', e => setOn(e.target.checked)) }
  addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) setOn(!on) });

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!built) { tryBuild(); if (!built) return; setOn(on) }
    const night = typeof nightOn === 'function' && nightOn();
    if (!on || !night) { FW.pts.visible = false; LS.grp.visible = false; return }       // Lichteffekte nur bei Nacht
    const cp = camera.position, t = now / 1000;
    const dT = Math.hypot(cp.x - FW.tower.x, cp.z - FW.tower.z), dB = Math.hypot(cp.x - LS.br.x, cp.z - LS.br.z);
    FW.pts.visible = dT < 5000; LS.grp.visible = dB < 5000;
    if (FW.pts.visible) stepFireworks(FW, dt, t, FW.tower, night);
    if (LS.grp.visible) stepLasers(LS, t, night);
  }
  requestAnimationFrame(loop);
})();
