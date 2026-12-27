#!/usr/bin/env bash
# The files for the player, from the checkout this script is in:  bash tools/make_release.sh <outdir>
#   잿불의계승자.html           one file, opens by double click (pictures, fonts, music and sounds inside)
#   잿불의계승자_PC_v<판>.zip    Windows: unpack, double-click 잿불의계승자/EmberHeir.exe (no install, not signed)
# The source and dist/ stay as they are: the build runs in a folder of its own. Works on Linux without wine.
# Needs python3, node 20+, and once: the Electron zip (github.com) and resedit (npm). Both are kept in ~/.cache.
# SKIP_WIN=1 makes only the HTML. KEEP=<dir> keeps the unpacked Windows folder there (for tests).
set -euo pipefail
export LC_ALL=C.UTF-8 PYTHONUTF8=1
[ $# -ge 1 ] || { echo "usage: bash tools/make_release.sh <outdir>"; exit 2; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; mkdir -p "$1"; OUT="$(cd "$1" && pwd)"; T0=$SECONDS
W="$(mktemp -d "${TMPDIR:-/tmp}/ember_release.XXXXXX")"; trap 'rm -rf "$W"' EXIT
VER="$(node -p 'require(process.argv[1]).version' "$ROOT/desktop/package.json")"
REV="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo '?')"
if [ -n "$(git -C "$ROOT" status --porcelain -- src template.html build.py assets/game assets/fonts desktop 2>/dev/null)" ]; then REV="$REV+"; echo "NOTE: changes that are not committed go into this release too ($REV)"; fi
STAMP="v$VER $REV $(date -u +%Y-%m-%dT%H:%MZ)"

echo "== 1/3 build ($STAMP)"
for f in src assets template.html build.py; do ln -s "$ROOT/$f" "$W/$f"; done
(cd "$W" && python3 build.py)

echo "== 2/3 single HTML"
python3 "$ROOT/tools/release_html.py" "$W/dist" "$W/one.html" "$STAMP"
mv -f "$W/one.html" "$OUT/잿불의계승자.html"

if [ -z "${SKIP_WIN:-}" ]; then
  echo "== 3/3 Windows"
  EV="$(node -p 'require(process.argv[1]).packages["node_modules/electron"].version' "$ROOT/desktop/package-lock.json")"
  Z="electron-v$EV-win32-x64.zip"; C="${ELECTRON_ZIPS:-$HOME/.cache/electron}"; mkdir -p "$C"
  # the sums of Electron's own release list (checksums.json in the npm package); another version: read its list
  case "$EV" in
    33.4.11) SUM=f64c8a5a81d9b420b636fdba13e180f49d69f2198e1d86a8b01f858b17a9483c ;;
    *) SUM="$(curl -fsSL --retry 3 "https://github.com/electron/electron/releases/download/v$EV/SHASUMS256.txt" | awk -v z="*$Z" '$2==z{print $1}')" ;;
  esac
  ok() { [ -n "$SUM" ] && [ -f "$1" ] && [ "$(sha256sum "$1" | cut -d' ' -f1)" = "$SUM" ]; }
  if ! ok "$C/$Z"; then
    echo "getting $Z"; curl -fL --retry 3 -sS -o "$W/$Z" "https://github.com/electron/electron/releases/download/v$EV/$Z"
    ok "$W/$Z" || { echo "the Electron download does not match its checksum: stopped"; exit 1; }
    mv -f "$W/$Z" "$C/$Z"
  fi
  # resedit writes the icon and the name into the .exe without wine; the game runs the same if it is missing
  R="$HOME/.cache/ember-heir-release"
  [ -f "$R/node_modules/resedit/package.json" ] || npm install --prefix "$R" --no-audit --no-fund --ignore-scripts --silent resedit@3.1.1 || true
  python3 "$ROOT/tools/release_win.py" "$ROOT" "$W" "$C/$Z" "$R" "$OUT/잿불의계승자_PC_v$VER.zip" "$STAMP"
  if [ -n "${KEEP:-}" ]; then mkdir -p "$KEEP"; rm -rf "$KEEP/잿불의계승자"; mv "$W/win/잿불의계승자" "$KEEP/"; fi
fi
echo "== done in $((SECONDS - T0)) s"; ls -l "$OUT"
