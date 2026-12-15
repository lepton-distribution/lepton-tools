# Relèvement de l'épinglage de VSCodium : 1.135.06055 → 1.143.17232

Session hors étape du 2026-12-15 (décision PA-V2). Pièces du Mac : `vscodium-1.143/`. Les sorties de
la VM ont été collées par l'utilisateur ; les journaux complets restent sur la VM, sous
`~/vscodium-1.143-journaux/`.

## 1. Résultat

- `scripts/install-vscodium.sh` épingle 1.143.17232 ; Mac et VM l'ont installée par ce script.
- Un défaut du script, bloquant sur Debian à tout changement de version, a été trouvé et corrigé (§4).
- F8 : ordre inchangé dans le code de 1.143 ; **F8 n'a pas été exécuté** (§5).

## 2. Version et sommes

Release GitHub `VSCodium/vscodium` 1.143.17232, publiée le 2026-10-28, non préliminaire, dernière
publiée au 2026-12-15 ; commit c072cf64. Sommes lues dans les fichiers `.sha256` de la release et
égales à celles de l'API GitHub.

| Paquet | SHA-256 | Éprouvé |
| --- | --- | --- |
| `VSCodium.x64.1.143.17232.dmg` | `a9df6a0aa4c17b3ba3c0e71a329d473ab54d570a8254b813739b185264e02920` | Mac |
| `VSCodium.arm64.1.143.17232.dmg` | `da2d91385ae73594b13208bc9df20cf4d905a94f84796a33bb3e09162481e475` | non (pas de machine) |
| `codium_1.143.17232_amd64.deb` | `988330df203f4d2dbfb9ee0052a0356a27af7c0a2a7ff606424c531ae4a7b538` | VM |

## 3. Installation

Commande : `scripts/install-vscodium.sh --skip-toolchain --no-lepton`, deux fois par hôte.

| Contrôle | Mac | VM Debian |
| --- | --- | --- |
| Retrait de la version présente | application mise à la corbeille par l'utilisateur | `sudo apt-get remove codium` (seul paquet retiré) |
| 1er passage | code 0, `changements 1` | code 1 (§4), puis code 0, `changements 1` après correction |
| 2e passage | code 0, « déjà installé », `changements 0` | code 0, « déjà installé », `changements 0` |
| Version, commit | 1.143.17232, c072cf64 | 1.143.17232, c072cf64 ; dpkg `installed 1.143.17232` |
| Electron, Node du runtime | 43.7.7, 24.21.0 | non relevés |
| 12 extensions | inchangées | inchangées |
| `settings.json`, `argv.json` | empreintes inchangées | empreintes inchangées |
| Dépôt APT ajouté par le paquet | — | aucun |

- **Origine de l'application du Mac** (inconnue en VIA-0) : signature et CDHash identiques avant et après
  la réinstallation. C'était la version officielle ; la voie de son installation reste inconnue.
- Seul écart du relevé du profil réel du Mac : date et nombre d'entrées de `logs/`, écrits par les
  appels du script à `codium`.

## 4. Défaut corrigé : codium retiré, vu comme installé

- **Constat (VM)** : après `apt-get remove codium`, le script s'arrêtait en redemandant ce retrait.
- **Cause** : dpkg garde la fiche du paquet (`config-files`, 1.135.06055) ; `version_vscodium()` lisait
  la version sans l'état. Défaut présent depuis ENV-10, jamais rencontré faute de changement de version.
- **Correction** (3046571, décision de l'utilisateur) : la version ne compte que dans l'état `installed`.
- **Preuve** : sur le Mac, avec un faux `dpkg-query`, l'ancien code rend 1.135.06055 dans l'état
  `config-files`, le nouveau ne rend rien ; `installed` et paquet absent : résultats inchangés. Sur la
  VM, l'installation a ensuite réussi depuis cet état. Aucun test versionné ajouté.

## 5. Comportements de VSCodium dont dépend l'extension

Lecture du code installé. `vscodium-1.143/lire-f8.sh` donne le même extrait sur les deux hôtes.

| Point | 1.143.17232 |
| --- | --- |
| L6-4 : `onDidSendMessage` du traceur appelé avant la transmission du message | oui ; la conversion du message vient après le traceur |
| L6-6 : traceur abandonné s'il est rendu après 1 s | inchangé |
| Notification d'erreur munie d'un bouton gardée affichée (`sticky`) | inchangé (Mac) |
| `extensions.autoUpdate` | `on` / `off` : le `"off"` écrit par le script est valide (Mac) |

Preuve de F8 par exécution : VIA-3 (décision de l'utilisateur).

## 6. Contrôles

- `bash -n` ; `shellcheck` : sortie identique à celle de `main`, aux numéros de ligne près.
- `npm test` : 35 tests réussis. `pytest` non joué : aucun test ne porte sur ce script.
- `extension/` non modifiée : ses commentaires citent encore 1.135 ; `engines.vscode` `^1.135.0` accepte
  1.143.
