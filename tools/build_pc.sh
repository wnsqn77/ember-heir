#!/bin/sh
# Build the PC version: dist/ (web build) -> desktop/app -> Electron packages in desktop/release/.
# Usage: sh tools/build_pc.sh [win|linux|all]   (default: all)
set -e
cd "$(dirname "$0")/.."
python3 build.py
rm -rf desktop/app && mkdir -p desktop/app && cp -r dist/. desktop/app/
rm -f desktop/app/tiletest.html
cd desktop
[ -d node_modules ] || npm install --no-audit --no-fund
case "${1:-all}" in
  win) npm run dist:win ;;
  linux) npm run dist:linux ;;
  *) npm run dist:win && npm run dist:linux ;;
esac
ls -la release | grep -E "zip|AppImage"
