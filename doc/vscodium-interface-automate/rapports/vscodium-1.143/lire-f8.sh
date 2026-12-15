#!/usr/bin/env bash
# L6-4, L6-6 : extrait du code de l'hôte d'extensions, lecture seule.
# Usage : lire-f8.sh <répertoire resources/app de VSCodium>
# 1. appel du traceur, puis transmission du message ; 2. délai d'abandon d'un traceur.
set -euo pipefail
h="$1/out/vs/workbench/api/node/extensionHostProcess.js"
echo "# appel du traceur puis transmission"
grep -oE 'onDidSendMessage\([a-zA-Z_$]+\);try\{.{0,250}acceptDAMessage\([^)]*\)' "$h" || echo "ABSENT"
echo "# délai d'abandon d'un traceur"
grep -oE 'Promise\.race\(\[Promise\.all\([^)]*\).{0,140}setTimeout\([^,]*,1e3\)\)\]\)' "$h" || echo "ABSENT"
