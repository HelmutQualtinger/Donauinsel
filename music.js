/* Musik: synthetisierter "Donauwalzer" (An der schönen blauen Donau, J. Strauss II, 1867 – Komposition gemeinfrei).
   Notentext nach der Klavier-Bearbeitung "The Blue Danube Waltz (main theme)" von N. Kouremenos (Mutopia Project, CC BY-SA 4.0:
   https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=519). Klang: WebAudio-Synthese – Violine spielt die Melodie, Klavier die Begleitung (Bass + Akkord-Nachschläge), Saal-Hall.
   Spielt, solange gefahren wird (nicht im Menü, nicht in der Pause). Taste M oder Knopf „Walzer“ schaltet um. */
(function () {
  // [Beginn in Vierteln, MIDI-Note, Dauer in Vierteln, Hand 0=rechts 1=links]
  const NOTES = [[0.0,60,1.0,0],[1.0,60,1.0,0],[2.0,64,1.0,0],[3.0,67,1.0,0],[4.0,48,1.0,1],[4.0,67,2.0,0],[5.0,52,1.0,1],[5.0,55,1.0,1],[6.0,52,1.0,1],[6.0,55,1.0,1],[6.0,76,1.0,0],[6.0,79,1.0,0],[7.0,48,1.0,1],[7.0,76,2.0,0],[7.0,79,2.0,0],[8.0,52,1.0,1],[8.0,55,1.0,1],[9.0,52,1.0,1],[9.0,55,1.0,1],[9.0,72,1.0,0],[9.0,76,1.0,0],[10.0,48,1.0,1],[10.0,72,2.0,0],[10.0,76,2.0,0],[11.0,52,1.0,1],[11.0,55,1.0,1],[12.0,52,1.0,1],[12.0,55,1.0,1],[12.0,60,1.0,0],[13.0,48,1.0,1],[13.0,60,1.0,0],[14.0,52,1.0,1],[14.0,55,1.0,1],[14.0,64,1.0,0],[15.0,52,1.0,1],[15.0,55,1.0,1],[15.0,67,1.0,0],[16.0,50,1.0,1],[16.0,67,2.0,0],[17.0,53,1.0,1],[17.0,55,1.0,1],[18.0,53,1.0,1],[18.0,55,1.0,1],[18.0,77,1.0,0],[18.0,79,1.0,0],[19.0,50,1.0,1],[19.0,77,2.0,0],[19.0,79,2.0,0],[20.0,53,1.0,1],[20.0,55,1.0,1],[21.0,53,1.0,1],[21.0,55,1.0,1],[21.0,71,1.0,0],[21.0,77,1.0,0],[22.0,50,1.0,1],[22.0,71,2.0,0],[22.0,77,2.0,0],[23.0,53,1.0,1],[23.0,55,1.0,1],[24.0,53,1.0,1],[24.0,55,1.0,1],[24.0,59,1.0,0],[25.0,50,1.0,1],[25.0,59,1.0,0],[26.0,53,1.0,1],[26.0,55,1.0,1],[26.0,62,1.0,0],[27.0,53,1.0,1],[27.0,55,1.0,1],[27.0,69,1.0,0],[28.0,50,1.0,1],[28.0,69,2.0,0],[29.0,53,1.0,1],[29.0,55,1.0,1],[30.0,53,1.0,1],[30.0,55,1.0,1],[30.0,77,1.0,0],[30.0,81,1.0,0],[31.0,50,1.0,1],[31.0,77,2.0,0],[31.0,81,2.0,0],[32.0,53,1.0,1],[32.0,55,1.0,1],[33.0,53,1.0,1],[33.0,55,1.0,1],[33.0,71,1.0,0],[33.0,77,1.0,0],[34.0,50,1.0,1],[34.0,71,2.0,0],[34.0,77,2.0,0],[35.0,53,1.0,1],[35.0,55,1.0,1],[36.0,53,1.0,1],[36.0,55,1.0,1],[36.0,59,1.0,0],[37.0,50,1.0,1],[37.0,59,1.0,0],[38.0,53,1.0,1],[38.0,55,1.0,1],[38.0,62,1.0,0],[39.0,53,1.0,1],[39.0,55,1.0,1],[39.0,69,1.0,0],[40.0,48,1.0,1],[40.0,69,2.0,0],[41.0,52,1.0,1],[41.0,55,1.0,1],[42.0,52,1.0,1],[42.0,55,1.0,1],[42.0,76,1.0,0],[42.0,81,1.0,0],[43.0,48,1.0,1],[43.0,76,2.0,0],[43.0,81,2.0,0],[44.0,52,1.0,1],[44.0,55,1.0,1],[45.0,52,1.0,1],[45.0,55,1.0,1],[45.0,72,1.0,0],[45.0,76,1.0,0],[46.0,48,1.0,1],[46.0,72,2.0,0],[46.0,76,2.0,0],[47.0,52,1.0,1],[47.0,55,1.0,1],[48.0,52,1.0,1],[48.0,55,1.0,1],[48.0,60,1.0,0],[49.0,48,1.0,1],[49.0,60,1.0,0],[50.0,52,1.0,1],[50.0,55,1.0,1],[50.0,64,1.0,0],[51.0,52,1.0,1],[51.0,55,1.0,1],[51.0,67,1.0,0],[52.0,52,1.0,1],[52.0,72,2.0,0],[53.0,55,1.0,1],[53.0,60,1.0,1],[54.0,55,1.0,1],[54.0,60,1.0,1],[54.0,79,1.0,0],[54.0,84,1.0,0],[55.0,52,1.0,1],[55.0,79,2.0,0],[55.0,84,2.0,0],[56.0,55,1.0,1],[56.0,60,1.0,1],[57.0,55,1.0,1],[57.0,60,1.0,1],[57.0,76,1.0,0],[57.0,79,1.0,0],[58.0,52,1.0,1],[58.0,76,2.0,0],[58.0,79,2.0,0],[59.0,55,1.0,1],[59.0,60,1.0,1],[60.0,55,1.0,1],[60.0,60,1.0,0],[60.0,60,1.0,1],[61.0,52,1.0,1],[61.0,60,1.0,0],[62.0,55,1.0,1],[62.0,60,1.0,1],[62.0,64,1.0,0],[63.0,55,1.0,1],[63.0,60,1.0,1],[63.0,67,1.0,0],[64.0,53,1.0,1],[64.0,72,2.0,0],[65.0,57,1.0,1],[65.0,62,1.0,1],[66.0,57,1.0,1],[66.0,62,1.0,1],[66.0,81,1.0,0],[66.0,84,1.0,0],[67.0,53,1.0,1],[67.0,81,2.0,0],[67.0,84,2.0,0],[68.0,57,1.0,1],[68.0,62,1.0,1],[69.0,57,1.0,1],[69.0,62,1.0,1],[69.0,77,1.0,0],[69.0,81,1.0,0],[70.0,53,3.0,1],[70.0,57,3.0,1],[70.0,62,3.0,1],[70.0,77,2.0,0],[70.0,81,2.0,0],[72.0,62,1.0,0],[73.0,57,1.0,1],[73.0,62,1.0,0],[74.0,53,1.0,1],[74.0,65,1.0,0],[75.0,50,1.0,1],[75.0,69,1.0,0],[76.0,50,1.0,1],[76.0,69,4.0,0],[77.0,53,1.0,1],[77.0,55,1.0,1],[78.0,53,1.0,1],[78.0,55,1.0,1],[79.0,47,1.0,1],[80.0,53,1.0,1],[80.0,55,1.0,1],[80.0,66,1.0,0],[81.0,53,1.0,1],[81.0,55,1.0,1],[81.0,67,1.0,0],[82.0,48,1.0,1],[82.0,76,4.0,0],[83.0,52,1.0,1],[83.0,55,1.0,1],[84.0,52,1.0,1],[84.0,55,1.0,1],[85.0,52,1.0,1],[86.0,55,1.0,1],[86.0,60,1.0,1],[86.0,72,1.0,0],[87.0,55,1.0,1],[87.0,60,1.0,1],[87.0,64,1.0,0],[88.0,53,3.0,1],[88.0,57,3.0,1],[88.0,60,3.0,1],[88.0,64,2.0,0],[90.0,62,1.0,0],[91.0,50,3.0,1],[91.0,55,3.0,1],[91.0,59,3.0,1],[91.0,69,2.0,0],[93.0,67,1.0,0],[94.0,48,2.0,1],[94.0,52,2.0,1],[94.0,55,2.0,1],[94.0,60,1.5,0],[95.5,72,0.5,0],[96.0,48,1.0,1],[96.0,52,1.0,1],[96.0,55,1.0,1],[96.0,72,1.0,0],[97.0,48,1.0,1],[97.0,52,1.0,1],[97.0,55,1.0,1],[97.0,72,1.0,0]];
  const BEAT = 0.4, LEN = 98;                     // 150 Schläge/min, 98 Viertel (32 Takte im 3/4-Takt), Wiederholung
  const $ = (id) => document.getElementById(id);
  let ctx = null, master = null, wet = null, idx = 0, loopT0 = 0, timer = null, enabled = true;
  try { enabled = localStorage.getItem('donauinsel.music') !== 'off' } catch (e) { }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function impulse(c, sec, decay) {                // künstlicher Konzertsaal-Hall (abklingendes Rauschen)
    const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay) }
    return b;
  }
  let noiseBuf = null, pianoWave = null, dry = null;
  function setup(c) {
    ctx = c; master = c.createGain(); master.gain.value = .55;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; master.connect(comp); comp.connect(c.destination);
    const conv = c.createConvolver(); conv.buffer = impulse(c, 1.7, 2.4); wet = c.createGain(); wet.gain.value = .3;
    master.connect(conv); conv.connect(wet); wet.connect(comp);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseBuf = nb;
    const H = [1, .62, .42, .3, .2, .13, .09, .06, .04, .025], re = new Float32Array(H.length + 1), im = new Float32Array(H.length + 1);
    H.forEach((a, i) => { im[i + 1] = a }); pianoWave = c.createPeriodicWave(re, im);
  }
  function init() { setup(new (window.AudioContext || window.webkitAudioContext)()) }
  function noiseBurst(t, dur, freq, q, gain, dest) {   // kurzes gefiltertes Rauschen (Hammer / Bogenansatz)
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    n.connect(f); f.connect(g); g.connect(dest); n.start(t); n.stop(t + dur + .02);
  }
  function piano(m, t, dur, vel) {                 // Flügel: Obertonreihe mit Schwebung (2 Saiten), Filter-Hüllkurve, Hammergeräusch, Pedal-Nachklang
    const f = hz(m), T = Math.max(1.1, Math.min(3.6, 3.8 - (m - 36) * .042)), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.setValueAtTime(Math.min(9000, 2200 + vel * 5200 + f), t); lp.frequency.exponentialRampToValueAtTime(Math.max(700, f * 2.2), t + .9);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * .3, t + .004); g.gain.setTargetAtTime(vel * .13, t + .006, .06); g.gain.setTargetAtTime(0, t + .2, T * .32);
    for (const det of [-2.2, 2.2]) {
      const o = ctx.createOscillator(); o.setPeriodicWave(pianoWave); o.frequency.value = f; o.detune.value = det; o.connect(lp); o.start(t); o.stop(t + T + .3);
    }
    lp.connect(g); g.connect(master);
    noiseBurst(t, .05, Math.min(5000, 900 + f * 3), .8, vel * .045, master);
  }
  function violin(m, t, dur, vel) {                // Violine: EIN Sägezahn (keine Verstimmung = kein Akkordeon-Chor), Bogenstrich, Vibrato, Korpus-Formanten
    const f = hz(m), g = ctx.createGain(), end = t + Math.max(.2, dur) * 1.02, o = ctx.createOscillator(), o2 = ctx.createOscillator(), mix = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'sine'; o2.frequency.value = f * 2; const g2 = ctx.createGain(); g2.gain.value = .12; o2.connect(g2); g2.connect(mix);
    o.frequency.setValueAtTime(f * Math.pow(2, -.35 / 12), t); o.frequency.exponentialRampToValueAtTime(f, t + .06);   // kurzes Anstreichen von unten
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.8 + Math.random() * .4; lfo.connect(lg); lg.connect(o.detune); lg.connect(o2.detune);
    lg.gain.setValueAtTime(4, t); lg.gain.linearRampToValueAtTime(24, t + .35);                                           // deutliches Vibrato
    o.connect(mix);
    let chain = mix;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180; chain.connect(hp); chain = hp;
    for (const [fr, q, gn] of [[290, 4, 6], [550, 3, 4], [2400, 1.6, 5], [3600, 2, 3]]) { const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = fr; pk.Q.value = q; pk.gain.value = gn; chain.connect(pk); chain = pk }
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.setValueAtTime(1500, t); lp.frequency.linearRampToValueAtTime(4200 + vel * 1500, t + .2); chain.connect(lp);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel * .2, t + .09); g.gain.setTargetAtTime(vel * .15, t + .12, .25); g.gain.setTargetAtTime(0, end, .09);
    lp.connect(g); g.connect(master);
    o.start(t); o2.start(t); lfo.start(t); o.stop(end + .6); o2.stop(end + .6); lfo.stop(end + .6);
    noiseBurst(t, .09, Math.min(5000, f * 3), 1.4, vel * .018, master);          // Bogenkratzen
  }
  // Besetzung: Violine = einstimmige Melodie (rechte Hand, Einzeltöne); Klavier = Akkord-Nachschläge (rechte Hand) + Bass/Begleitung (linke Hand)
  const ROLE = NOTES.map((n, i) => n[3] === 1 ? 'p' : (NOTES.some((o, j) => j !== i && o[3] === 0 && o[0] === n[0]) ? 'p' : 'v'));
  function playNote(i, t) {
    const [b, m, d] = NOTES[i], beatInBar = ((b % 3) + 3) % 3;
    if (ROLE[i] === 'v') violin(m, t, d * BEAT, 1);
    else piano(m, t, d * BEAT, NOTES[i][3] === 1 ? (beatInBar < .5 ? .95 : .65) : .7);
  }
  function tick() {
    if (!ctx) return;
    const want = enabled && typeof state !== 'undefined' && state !== 'menu' && !paused;
    if (want && ctx.state === 'suspended') ctx.resume(); else if (!want && ctx.state === 'running') ctx.suspend();
    if (!want) return;
    const now = ctx.currentTime;
    while (loopT0 + NOTES[idx][0] * BEAT < now + .5) {
      playNote(idx, Math.max(loopT0 + NOTES[idx][0] * BEAT, now));
      if (++idx >= NOTES.length) { idx = 0; loopT0 += LEN * BEAT }
    }
  }
  // Testrender (Entwicklung): rendert Sekunden offline und liefert Pegel
  window.musicTest = async function (sec = 20) {
    const oc = new OfflineAudioContext(2, 44100 * sec, 44100), saveCtx = ctx, saveM = master, saveW = wet;
    setup(oc); for (let i = 0; i < NOTES.length && NOTES[i][0] * BEAT < sec; i++) playNote(i, NOTES[i][0] * BEAT + .05);
    const buf = await oc.startRendering(); ctx = saveCtx; master = saveM; wet = saveW;
    const d = buf.getChannelData(0); let pk = 0, ss = 0; for (let i = 0; i < d.length; i++) { pk = Math.max(pk, Math.abs(d[i])); ss += d[i] * d[i] }
    const seg = []; for (let k = 0; k < sec; k += 5) { let r = 0, n = 0; for (let i = k * 44100; i < Math.min(d.length, (k + 5) * 44100); i++) { r += d[i] * d[i]; n++ } seg.push(+Math.sqrt(r / n).toFixed(4)) }
    return { peak: +pk.toFixed(3), rms: +Math.sqrt(ss / d.length).toFixed(4), rms5s: seg };
  };
  function sync() { const b = $('bMusic'); if (b) b.classList.toggle('on', enabled) }
  window.musicStart = function () {                // aus launch() (Klick = Nutzergeste, damit der Browser Ton erlaubt)
    if (!ctx) init();
    idx = 0; loopT0 = ctx.currentTime + .15; if (ctx.state === 'suspended') ctx.resume();
    if (!timer) timer = setInterval(tick, 80); sync();
  };
  window.musicToggle = function () {
    enabled = !enabled; try { localStorage.setItem('donauinsel.music', enabled ? 'on' : 'off') } catch (e) { }
    if (enabled && !ctx) { init(); idx = 0; loopT0 = ctx.currentTime + .15; if (!timer) timer = setInterval(tick, 80) }
    else if (enabled && ctx) { idx = 0; loopT0 = ctx.currentTime + .15 }
    sync();
  };
  window.addEventListener('keydown', (e) => { if ((e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey) musicToggle() });
  document.addEventListener('DOMContentLoaded', sync); sync();
  const b = $('bMusic'); if (b) b.addEventListener('click', musicToggle);
})();
