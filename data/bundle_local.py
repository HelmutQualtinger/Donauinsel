"""Verpackt die zur Laufzeit geladenen Dateien als Skripte nach ../local/, damit index.html auch per file:// läuft.
Nach Änderungen an scene.json/scene.bin oder an diesen Assets neu ausführen (process.py tut das selbst)."""
import base64, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FILES = {
    'scene.json': 'application/json', 'scene.bin': 'application/octet-stream',
    'assets/stars6.json': 'application/json', 'assets/constellations.lines.json': 'application/json',
    'assets/starmap_smooth.jpg': 'image/jpeg', 'assets/m31.jpg': 'image/jpeg', 'assets/m33.jpg': 'image/jpeg',
    'assets/m51.jpg': 'image/jpeg', 'assets/moon_full.jpg': 'image/jpeg', 'assets/blaue_donau.mp3': 'audio/mpeg',
}


def bundle():
    os.makedirs(os.path.join(ROOT, 'local'), exist_ok=True)
    for path, mime in FILES.items():
        data = base64.b64encode(open(os.path.join(ROOT, path), 'rb').read()).decode()
        with open(os.path.join(ROOT, 'local', path.replace('/', '_') + '.js'), 'w') as f:
            f.write(f"LOCAL['{path}']='data:{mime};base64,{data}';\n")


if __name__ == '__main__':
    bundle()
