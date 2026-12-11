#!/usr/bin/env bash
# Rebuilds the whole business kit into out/ and zips it into ../dist/.
set -euo pipefail
cd "$(dirname "$0")"
export NODE_PATH="$PWD/node_modules:$(npm root -g)"
SOFFICE=$(ls -d /root/.claude/skills/synced/*/docx 2>/dev/null | head -1)/scripts/office/soffice.py
rm -rf out && mkdir -p out
node src/logos.js out/01-Brand/Logos
node src/make-docx.js
python3 src/make-xlsx.py out/05-Finance/Quote-Invoice-Receipt.xlsx out/01-Brand/Logos/logo-horizontal-white.png
python3 "$(dirname "$SOFFICE")/../../../xlsx/scripts/recalc.py" out/05-Finance/Quote-Invoice-Receipt.xlsx 60 | grep -q "\"total_errors\": 0" || { echo "spreadsheet formula errors"; exit 1; }
node src/make-print.js
node src/make-workflow.js
node src/make-pptx.js
(cd out/02-Stationery && python3 "$SOFFICE" --headless --convert-to pdf Business-Cards.pptx >/dev/null 2>&1)
find out -name '*.docx' -exec zip -q -d {} '*/' \; 2>/dev/null || true
mkdir -p ../dist && rm -f ../dist/Akouete-Partners-Business-Kit.zip
(cd out && zip -qr ../../dist/Akouete-Partners-Business-Kit.zip . -x '.*')
echo "Kit: $(cd out && find . -type f | wc -l) files → dist/Akouete-Partners-Business-Kit.zip"
