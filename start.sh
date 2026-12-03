#!/bin/zsh
cd "$(dirname "$0")"
echo "Öffne http://localhost:8123 (Chrome/Edge für Bluetooth)"
open "http://localhost:8123" 2>/dev/null
python3 -m http.server 8123
