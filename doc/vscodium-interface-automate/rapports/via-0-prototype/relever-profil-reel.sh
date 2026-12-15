#!/usr/bin/env bash
# VIA-0 : relevé du profil réel de VSCodium (ORCHESTRATION §1), lecture seule, sur la sortie standard.
donnees="$HOME/Library/Application Support/VSCodium"
echo "# ls ~/.vscode-oss/extensions"; ls ~/.vscode-oss/extensions
echo "# empreintes"
shasum -a 256 ~/.vscode-oss/argv.json ~/.vscode-oss/extensions/extensions.json "$donnees/User/settings.json"
echo "# ls -lT données"; ls -lT "$donnees"
