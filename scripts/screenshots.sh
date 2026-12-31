#!/usr/bin/env bash
# Screenshot dist at 390px and 1440px with system Chrome, no dependencies.
# CI runners ship google-chrome; locally set CHROME_BIN if needed.
set -euo pipefail
CHROME="${CHROME_BIN:-}"
if [ -z "$CHROME" ]; then
  for c in google-chrome google-chrome-stable chromium chromium-browser; do
    if command -v "$c" >/dev/null; then CHROME="$c"; break; fi
  done
fi
if [ -z "$CHROME" ]; then echo "FAIL no Chrome found"; exit 1; fi
mkdir -p qa-ci
python3 -m http.server 4321 --directory dist >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 1
for spec in "390,844 mobile-390" "1440,900 desktop-1440"; do
  set -- $spec
  "$CHROME" --headless --no-sandbox --disable-gpu --hide-scrollbars \
    --window-size="$1" --virtual-time-budget=6000 \
    --screenshot="qa-ci/$2.png" http://127.0.0.1:4321/ >/dev/null 2>&1
  size=$(stat -c%s "qa-ci/$2.png")
  echo "screenshot $2.png ${size} bytes"
  if [ "$size" -lt 10000 ]; then echo "FAIL screenshot $2 too small, page may be blank"; exit 1; fi
done
echo "PASS screenshots"
