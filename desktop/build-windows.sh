#!/usr/bin/env bash
# Arma KIKO-RRHH-Windows.zip (app portable para Windows x64) desde Linux o Mac.
# Requisitos: Node 18+, unzip, zip. No necesita Wine.
set -euo pipefail
cd "$(dirname "$0")"
ELECTRON_VERSION=33.4.11
mkdir -p .tools && cd .tools
[ -f package.json ] || npm init -y >/dev/null
npm i @electron/get@3 resedit@2 --silent
ZIP=$(node -e "require('@electron/get').downloadArtifact({version:'$ELECTRON_VERSION',artifactName:'electron',platform:'win32',arch:'x64'}).then(p=>console.log(p))")
cd ..
rm -rf "dist/KIKO RRHH" && mkdir -p "dist/KIKO RRHH"
unzip -q "$ZIP" -d "dist/KIKO RRHH"
mv "dist/KIKO RRHH/electron.exe" "dist/KIKO RRHH/KIKO RRHH.exe"
rm -f "dist/KIKO RRHH/resources/default_app.asar" "dist/KIKO RRHH/LICENSES.chromium.html"
cp -r app "dist/KIKO RRHH/resources/app"
cp LEEME.txt "dist/KIKO RRHH/"
NODE_PATH=.tools/node_modules node build/patch-exe.js "dist/KIKO RRHH/KIKO RRHH.exe"
cd dist && rm -f KIKO-RRHH-Windows.zip && zip -qr -9 KIKO-RRHH-Windows.zip "KIKO RRHH"
echo "Listo: desktop/dist/KIKO-RRHH-Windows.zip"
