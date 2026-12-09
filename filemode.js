/* Start per file://-URL: Browser verbieten dort fetch() und WebGL-Texturen aus lokalen Dateien.
   Darum liegen die Daten zusätzlich als Skripte in local/ (erzeugt von data/bundle_local.py).
   assetURL(pfad) liefert über http(s) den Pfad selbst, bei file:// eine data:-URL. */
window.LOCAL = {};
function assetURL(path) {
  if (location.protocol !== 'file:') return Promise.resolve(path);
  const key = path.split('?')[0];
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'local/' + key.replace(/\//g, '_') + '.js';
    s.onload = () => { const u = LOCAL[key]; delete LOCAL[key]; s.remove(); ok(u) };
    s.onerror = () => fail(new Error(s.getAttribute('src') + ' fehlt (python3 data/bundle_local.py)'));
    document.head.appendChild(s);
  });
}
