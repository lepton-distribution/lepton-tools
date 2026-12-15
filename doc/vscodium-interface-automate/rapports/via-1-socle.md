# VIA-1 — Socle : audit, conception, preuves

Session du 2026-12-15, Mac (VSCodium 1.143.17232, Node v22.15.0, lepton 0.5.1, extension 0.6.1).
Mesures sous `~/lepton-tools-dev/essais/via-1/audit/`.

## 1. Audit (avant toute modification)

### 1.1 Contenu du `.vsix`
`extension/.vscodeignore` exclut `src/`, `test/`, `out/test/`, `node_modules/`, `dist/`, mais ni
`package.json` ni `package-lock.json`. Une dépendance de développement ajoutée à `extension/` change
donc le contenu du `.vsix`, et la règle d'`extension/README.md` s'applique. Le test « dist/ : un seul
.vsix » ne contrôle que le nom du fichier : il ne verrait pas l'écart.

### 1.2 Sources d'un rootstock d'essai

| Source | Coût mesuré | Contenu |
| --- | --- | --- |
| `lepton seed new` + `lepton generate` (forme de `bout-en-bout.sh`) | 7 s + 5 s ; 74 Mo | vrais greffons (noyau, famille, BSP an386), greffon projet, configuration `debug-qemu` ; pas de `build/` |
| Copie `cp -RP` d'un rootstock (skill `lepton-rootstock`) | 3 s (`cp -cRP`, clone APFS : 2 s) | identique ; `seed status`, `generate`, `check` : code 0 dans la copie |
| Fixtures de `tests/conftest.py` | non mesuré | greffons factices ; ni construction, ni débogage |

- Les 3049 liens du trunk sont relatifs. Un seul fichier porte le chemin du rootstock,
  `.lepton/sondes.cmake` ; `lepton generate` (1 s) le réécrit dans la copie.
- **Un `build/` ne se copie pas** : `CMakeCache.txt`, `build.ninja` et `compile_commands.json`,
  entre autres, portent le chemin absolu.
- Construction sur place : preset `host` (fournit `mklepton`, 1 s) **avant** le preset QEMU (7 s),
  sinon échec « `build/host/mklepton` … missing ». 89 Mo construit.

### 1.3 T1 : hook et suppression
- `proteger-trunk.py` juge la commande écrite par la session, pas les écritures faites par un script
  ni par VSCodium : un scénario n'est pas gêné.
- `supprimer-essai.sh` refuse un chemin sous `trunk/`, mais accepte le rootstock d'essai entier.
- Un scénario en échec peut laisser un fichier régulier dans le trunk (témoin faux de VIA-0), ce qui
  bloque la regreffe. `file add --adopt` puis `file remove` le retirent (VIA-0, O3), mais avec
  l'outil même que l'on éprouve.

### 1.4 Extensions tierces
- Nécessaires : clangd, CMake Tools (VIA-2 B1 à B3, VIA-5) ; `redhat.vscode-xml` (VIA-2 A7 et lot 4
  point 4 : erreur de lemminx) ; Cortex-Debug et ses quatre dépendances (VIA-3). CodeLLDB (149 Mo) :
  seulement si VIA-5 retient le débogage de l'hôte. Claude Code (259 Mo) : jamais.
- **Essai** : sept répertoires copiés du profil réel (lu seulement) dans un `--extensions-dir` neuf
  sans `extensions.json` : `--list-extensions` les rend aux versions épinglées, puis le `.vsix` de
  Lepton s'installe. Sans réseau, 1 s. Leur fonctionnement dans la fenêtre n'a pas été essayé.

### 1.5 Volumes

| Élément | Taille |
| --- | --- |
| Données d'un profil | 19 Mo (VIA-0, dont 14 Mo de `CachedData`) |
| Extensions : Lepton seule / clangd, CMake Tools, Cortex-Debug / avec XML | 0,2 / 50 / environ 119 Mo |
| Rootstock sans / avec construction | 74 / 89 Mo |

Un profil et un rootstock par scénario : 93 à 227 Mo, moins en clone APFS. Disque libre : 109 Go.

### 1.6 Ce que `lepton generate` réécrit
`workspace_settings` reconstruit tout le bloc `settings` de l'espace ; seul `lepton.probeSerial` est
relu. Rappelé par `seed config add/remove` (sauf `--no-generate`) et par `probe set/unset`. Un
`lepton.path` posé dans l'espace disparaît donc ; posé dans `User/settings.json` du profil, il reste.

### 1.7 Permissions
- Aucune règle actuelle ne couvre le lancement d'une suite.
- En mode auto, une règle à joker sur un interpréteur est écartée
  (`doc/devenv/rapports/env-62-claude-code.md` §1) : `Bash(node …:*)` serait sans effet. La commande
  doit être un **exécutable du dépôt**, comme `scripts/supprimer-essai.sh`.
- Portée d'une telle règle : elle couvre le code des scénarios, que la session peut modifier ; même
  portée que la règle existante sur `pytest`.

### 1.8 Langue
- Profil neuf sans pack : interface en anglais (VIA-0). Les textes anglais de l'extension sont ceux
  du code source (`l10n.t("…")`), donc retrouvables.
- `~/.vscode-oss/argv.json` (`locale: fr`) est lu malgré les deux options de profil : le pack de
  langue ajouté au profil d'essai devrait suffire à passer en français (non essayé). Les sorties de
  `lepton` sont en français dans les deux cas.

### 1.9 T2 : `.vsix` antérieurs
Tous atteignables par `git show <commit>:extension/dist/lepton-<version>.vsix`, de 0.5.0 à 0.6.1 ;
tous déclarent `^1.135.0`. La colonne « lepton » est la version du dépôt à ce commit ; leur
fonctionnement avec lepton 0.5.1 n'est pas prouvé.

| Version | Commit | lepton | Défaut encore présent (corrigé dans la suivante) |
| --- | --- | --- | --- |
| 0.5.0 | 27e697f | 0.1.0 | L6-6 (traceur F8) |
| 0.5.1 | 009a049 | 0.1.0 | fichiers d'un dépôt projeté |
| 0.5.2 | c27fc54 | 0.1.0 | D23, D24, D31 |
| 0.5.3 | 56cd33f | 0.1.0 | D36 |
| 0.5.5 | c1aa189 | 0.2.0 | `${workspaceFolder}` pour clangd |
| 0.6.0 | b7ea392 | 0.5.0 | H14 |

**Conséquence** : un ancien `.vsix` ne couvre que ces défauts-là. Pour les autres points (A1 à A7,
A4 compris), aucun `.vsix` défectueux n'existe. Les réglages de l'extension en tiennent lieu quand la
fonction en a un : `autoGraft.enabled` (F2), `redirectTrunkCreations` (F3), `confirmTrunkDeletions`
(L3-4), `restartClangd` (F4), `diagnostics.enabled` (F5), `debug.trunkPaths` (F8).

### 1.10 Autres faits utiles
- Le canal « Lepton » est écrit sur disque, dans `logs/<date>/window1/exthost/output_logging_…/
  1-Lepton.log` du répertoire de données. « Watching … and the trunk … » s'y lit sans toucher à la
  fenêtre (H7).
- `scripts/comparer-releves.py` compare deux répertoires de relevés Mac / VM ; il ne calcule pas de
  verdict. Son usage relève de VIA-10.

### 1.11 Contrôles
- Relevé du profil réel avant et après les deux appels à `codium` : identique.
- Quatre clones lus de `<ROOTSTOCK>` : mêmes têtes, aucun fichier modifié.
- `npm test` : 35 réussis. `pytest` : 718 réussis (12 min 54).
