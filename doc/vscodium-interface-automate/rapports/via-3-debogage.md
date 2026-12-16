# VIA-3 — Scénarios de débogage sous QEMU (F8)

Session du 2026-12-16, Mac (VSCodium 1.143.17232, Cortex-Debug 1.13.0-pre6, gdb 17.2 de MacPorts, QEMU 11.1.2,
Node v22.15.0, lepton 0.5.1, extension 0.6.1).

## 1. Audit (avant tout scénario)

Établi par lecture des sources et par neuf ouvertures de VSCodium sur un rootstock d'essai construit, pilotées par
un script jetable, hors du dépôt, qui ne rend aucun verdict. Profil réel et clones lus de `<ROOTSTOCK>` : identiques
avant et après.

### 1.1 Faits principaux

- **F8 fonctionne sur 1.143** (L6-4) : à l'arrêt, les fichiers s'ouvrent sous `trunk/`, première session comprise.
- **Le texte de la pile d'appels ne prouve rien** : il montre `trunk/…`, F8 actif ou coupé (§1.4). Il faut ouvrir
  chaque cadre et lire le chemin du fichier ouvert.
- Construction : environ 9 s. Aucun processus ne reste après un arrêt, même brutal (§1.5).

### 1.2 Rootstock et lancement

| Élément | Origine (`essais/env-11/qemu`) | Modèle du socle (`essai`) |
| --- | --- | --- |
| Lancement | « Déboguer env11-debug-qemu » | « Déboguer essai-debug-qemu (QEMU mps2-an386) », généré, arrêt sur `main` |
| Point d'arrêt | `qemu_mps2_board.c`, ligne 48 | même fichier, même ligne : `if(enable) {` de `qemu_mps2_uart_irq_enable` |
| Construction | présente | absente ; tâche préalable « lepton : construire essai-debug-qemu » |

Durées : `host` configuré 0,9 s, mklepton 1,0 s, cible configurée 1,4 s, cible construite 5,6 s, reconstruite à jour
0,2 s. Répertoire `build/` : 15 Mo. Du lancement à l'arrêt sur `main`, binaire à jour : 4 à 8 s.

### 1.3 Ce que la fenêtre montre

| Constat | Lecture possible |
| --- | --- |
| Session en pause | barre d'outils de débogage, bouton « continuer » |
| Arrêt sur `main` | premier cadre `main@0x0000038c`. Le fichier ouvert est `portmacro.h`, ligne 217, et non celui de `main` : gdb désigne une fonction intégrée au début de `main` |
| Arrêt ligne 48 | curseur `Ln 48` ; 7 cadres, de `qemu_mps2_uart_irq_enable` à `main`, dans 5 fichiers de 3 clones |
| Fichier ouvert | fil d'Ariane : `trunk/sys/…` ou `git · <clone>/scion/sys/…` ; un dossier de l'espace par clone, dont le chemin est dans `essai.code-workspace` |
| Point rouge | marque dans la marge de l'onglet actif ; avec F8, sur le même onglet que l'arrêt |
| Pas à pas | curseur de 48 à 49 |
| Registres | groupe « Registers » de *Variables* : `r0`, `r1`… avec leur valeur |
| Canal « Lepton » | « Debug session … : sources shown through the trunk (5 scion(s)) », un `seed status --json` par session |

### 1.4 Témoin `lepton.debug.trunkPaths: false`

| Constat | F8 actif | F8 coupé |
| --- | --- | --- |
| Fichier ouvert à l'arrêt ligne 48 | `trunk/sys/…/qemu_mps2_board.c` | `git · qemu-mps2-an386/scion/sys/…/qemu_mps2_board.c` |
| Onglets `qemu_mps2_board.c` | un | deux : celui du trunk, où le point est posé, et celui du clone |
| Cadre appelant, cliqué | `trunk/…/dev_cmsdk_uart_x.c` | `git · qemu-mps2/scion/…/dev_cmsdk_uart_x.c` |
| Point rouge dans l'onglet de l'arrêt | oui | non |
| Ligne de session au canal | oui | non |
| **Texte des cadres** | `…/trunk/sys/…` | **`…/trunk/sys/…`, identique** |

Cause, lue dans `debugadapter.js` de Cortex-Debug : un cadre a pour nom le `file` de gdb (chemin du DWARF, déjà sous
le trunk) et pour chemin son `fullname` (clone). VSCodium affiche le nom et ouvre le chemin ; F8 réécrit le chemin.

### 1.5 Processus, ports, écritures

| Situation | Constat |
| --- | --- |
| Session en pause | trois processus : adaptateur, `arm-none-eabi-gdb`, `qemu-system-arm` |
| Port gdb | premier port libre entre 50000 et 52000 (lu dans le code ; 50000 relevé) |
| Session arrêtée (Maj+F5), deux fois de suite | aucun processus |
| Fenêtre fermée en pleine session | aucun processus |
| VSCodium tué en pleine session | les trois survivent un instant, aucun 8 s après |
| Écritures de Cortex-Debug hors du profil | aucune relevée |

La ligne de commande de gdb ne porte aucun chemin d'essai : on ne le reconnaît que par sa filiation.

### 1.6 Première session d'une fenêtre neuve (L6-6)

Le socle attend aujourd'hui la pose de l'observateur et la fin des appels de `lepton` avant le premier geste : il
laisse passer la course que L6-6 décrit. Lancement demandé dès que VSCodium l'affiche (2 s après la fenêtre, avant la
pose de l'observateur) : trois essais, trois arrêts sous `trunk/`, ligne de session au canal. F5 envoyé plus tôt
encore n'ouvre que la vue de débogage (deux essais).

Limite : la 0.5.0, qui avait le défaut, n'a pas été rejouée (S9(b), écartée de VIA-3 au PA-V0, prévue en VIA-6). Rien
ne montre donc ici que ce lancement précoce l'aurait révélé.

### 1.7 Inventaire et classement (validé au PA-V7)

C : converti. Colonne « Dépend de » : Cortex-Debug, gdb et QEMU font l'arrêt ; l'extension choisit le fichier ouvert.

| Source | Point | Dépend de | Classement |
| --- | --- | --- | --- |
| `env-12-lot6.md` §5, 1-4 | Point posé par le trunk ; arrêt sur `main` puis ligne 48 ; un seul onglet, point rouge visible | les deux | C (4 points) |
| §5, 5 | Cadres de la pile ouverts sous `trunk/` | extension | C, chaque cadre cliqué |
| §5, 6 | Canal : `seed status --json`, ligne de session | extension | C, sans ordre imposé |
| §5, B | Témoin : chemins sous le clone | extension | C |
| §5, 7-9 | F7 | — | hors étape : faits en VIA-2 (`lot6/b2-b3`, `lot6/b4`) |
| §9, B5-B7 | F8, pile, pas à pas, registres ; lancements suivants | les deux | C (3 points) |
| §11, L6-6 | Première session d'une fenêtre neuve | extension | C, lancement précoce (§1.6) |
| §6, L6-4 | Réécriture en place, à revérifier par version de VSCodium | VSCodium | C, par tous les scénarios |
| §6, L6-3 | Chaque lancement attend `seed status` (≈ 1 s) | — | **caduc** : corrigé par la 0.5.1 |
| `ep-5-debogage.md` §6.5 | Lancement QEMU après EP-5 : arrêt sur `main` | Cortex-Debug | C **en partie** : FreeRTOS au lieu d'embOS, absent du rootstock d'essai |
| `env-11-mac.md` §2bis, B3 | Arrêt sur `main` ; point posé par le trunk, atteint | Cortex-Debug | C (2 points), doublons des précédents |
| `env-11-mac.md` §2bis, B3 | Console série, banc KAL, presets, F12, schémas | — | hors étape : VIA-5 |

Total : 16 points, dont 14 convertis, 1 en partie, 1 caduc.
