/* Schifffahrtsrinne entlang der ganzen Donauinsel (östlicher Wasserlauf neben der Strecke) und Kreuzungen mit Brücken.
   Wird vor dem Hauptskript geladen; greift erst zur Laufzeit auf CLS, Hf, tf usw. zu.
   shipChannel() → Punkte {x,z,s} im Abstand von 24 m in z (Nord → Süd), s = Bogenlänge.
   shipCross(px,pz,cum) → erste Kreuzung einer Brücken-Polylinie mit der Rinne: {d, x, z, s, cosb} (d = Länge ab Brückenanfang, cosb = |cos| des Winkels zwischen Brücke und Rinne). */
(function () {
  const DZ = 24;
  let CL = null;
  window.shipChannel = function () {
    if (CL) return CL;
    const water = (i, j) => { const k = j * NX + i; return CLS[k] !== 255 && Hf[k] < -.3 };
    const f0 = tf(0), zEnd = tf(Math.max(0, TLEN - 700)).z;
    let cx = f0.x + 100; const pts = [];
    for (let z = f0.z; z <= zEnd; z += DZ) {
      const j = Math.round((z - GZ0) / STEP); if (j < 0 || j >= NZ) break;
      let run = null, rd = 1e9, st = -1;                 // Wasserlauf (≥ 64 m breit), in dem cx liegt bzw. der cx am nächsten ist
      for (let i = 0; i <= NX; i++) {
        const w = i < NX && water(i, j);
        if (w && st < 0) st = i;
        if (!w && st >= 0) { const x0 = GX0 + st * STEP, x1 = GX0 + i * STEP; if (x1 - x0 >= 64) { const d = cx < x0 ? x0 - cx : cx > x1 ? cx - x1 : 0; if (d < rd) { rd = d; run = [x0, x1] } } st = -1 }
      }
      if (run && rd < 120) {                              // bleibt immer im Wasser: zur Mitte des Laufs, höchstens 14 m je Zeile, ≥ 32 m vom Ufer
        let tg = (run[0] + run[1]) / 2; if (run[1] - run[0] > 420) tg = cx;   // zusammengelaufene Breitstelle: nicht neu zentrieren
        tg = Math.max(run[0] + 40, Math.min(run[1] - 40, tg));
        cx += Math.max(-14, Math.min(14, tg - cx)); cx = Math.max(run[0] + 32, Math.min(run[1] - 32, cx));
      }
      pts.push([cx, z]);
    }
    for (let p = 0; p < 6; p++) for (let i = 1; i < pts.length - 1; i++) pts[i][0] = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4;
    let s = 0; CL = pts.map((p, i) => { if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return { x: p[0], z: p[1], s } });
    return CL;
  };
  window.shipCAt = function (s) {                       // Punkt auf der Rinne bei Bogenlänge s
    const C = shipChannel(), n = C.length; s = Math.max(0, Math.min(C[n - 1].s - 1e-3, s)); let i = 0; while (i < n - 2 && C[i + 1].s <= s) i++;
    const a = C[i], b = C[i + 1], t = (s - a.s) / (b.s - a.s); return [a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t];
  };
  window.shipSAtZ = function (z) {                      // Bogenlänge der Rinne auf Höhe z (z wächst nach Süden)
    const C = shipChannel(), n = C.length, f = Math.max(0, Math.min(n - 1.001, (z - C[0].z) / DZ)), i = Math.floor(f), t = f - i;
    return C[i].s + (C[i + 1].s - C[i].s) * t;
  };
  window.shipCross = function (px, pz, cum) {
    const C = shipChannel(); if (!C || C.length < 3) return null;
    for (let i = 0; i < px.length - 1; i++) {
      const ax = px[i], az = pz[i], rx = px[i + 1] - ax, rz = pz[i + 1] - az, rl = Math.hypot(rx, rz) || 1;
      const zlo = Math.min(az, az + rz) - DZ, zhi = Math.max(az, az + rz) + DZ;
      const k0 = Math.max(0, Math.floor((zlo - C[0].z) / DZ) - 1), k1 = Math.min(C.length - 2, Math.ceil((zhi - C[0].z) / DZ) + 1);
      for (let k = k0; k <= k1; k++) {
        const cx = C[k].x, cz = C[k].z, sx = C[k + 1].x - cx, sz = C[k + 1].z - cz, den = rx * sz - rz * sx; if (Math.abs(den) < 1e-9) continue;
        const qx = cx - ax, qz = cz - az, t = (qx * sz - qz * sx) / den, u = (qx * rz - qz * rx) / den;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
          const sl = Math.hypot(sx, sz) || 1;
          return { d: cum[i] + t * rl, x: ax + rx * t, z: az + rz * t, s: C[k].s + u * (C[k + 1].s - C[k].s), cosb: Math.abs((rx * sx + rz * sz) / (rl * sl)) };
        }
      }
    }
    return null;
  };
  window.bridgeLeaves = [];                             // Klappen der aufgehenden Brücken (von buildBridges gefüllt, von ship.js bewegt)
})();
