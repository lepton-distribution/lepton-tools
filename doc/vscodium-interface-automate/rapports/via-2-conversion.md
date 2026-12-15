# VIA-2 — Conversion des grilles de l'extension, lots 3 à 6

Session du 2026-12-15, Mac (VSCodium 1.143.17232, Node v22.15.0, lepton 0.5.1, extension 0.6.1).

## 1. Inventaire (avant tout scénario)

Établi par lecture des quatre grilles, d'`extension/src/`, de `lepton/` et du code de CMake Tools, et par
des commandes `lepton` de lecture sur `<ROOTSTOCK>` et `essais/`. **Rien n'a été joué dans VSCodium** : un
classement « converti » est une prévision, que l'exécution confirme ou non.

### 1.1 Bilan

| Classement | Points | Lesquels |
| --- | --- | --- |
| Converti | 42 | voir §1.3 à §1.6 |
| Converti en partie, le reste non convertible | 2 | lot 3 n° 1, lot 5 n° 7 |
| Caduc | 1 | lot 3 n° 14 |
| **Total** | **45** | 30 scénarios, dont A4 déjà écrit |

Les 45 points donnent 30 scénarios parce que des points se répètent d'une grille à l'autre, ou s'enchaînent
sur le même état (une anomalie créée, constatée, puis retirée).

### 1.2 Rootstock d'essai (T6)

- Celui d'origine, `essais/env-11/qemu`, ne sert plus : lepton 0.5.1 le refuse (« graine à l'ancien
  format », depuis lepton 0.2.0, EP-1).
- Le modèle du socle (`essai`, PA-V3) a la même composition : noyau, famille `qemu-mps2`, BSP
  `qemu-mps2-an386`, greffon projet, `building`, soit les 5 greffons des grilles.
- Deux différences : il n'a que la configuration `debug-qemu` (l'origine avait aussi `release-qemu`), et pas
  de `build/`. Les points qui en ont besoin les créent avant l'ouverture de la fenêtre, par `lepton seed
  config add` et `cmake`. Dans les tableaux, **[R]** : seconde configuration ; **[C]** : preset configuré ;
  **[B]** : preset construit.

### 1.3 Lot 6 (`doc/devenv/rapports/env-12-lot6.md` §9, et §5 points 7 à 9)

Preuves : **J** journal de l'enveloppe, **I** instantané, **F** fenêtre, **P** panneau *Problèmes*, **S**
canal « Lepton » lu sur disque (§1.8). « C » dans la colonne Classement : converti.

| Point | Fonction | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | F1 | Palette `Lepton:`, puis « seed status » | Liste des commandes ; sortie dans le canal | F : 19 entrées ; J : `seed status` ; F : canal ouvert | C ; la grille dit 18, `package.json` en donne 19 dès 0.5.0 | `lot6/a1` |
| A2 [C] | F6 | Vue « Architecture » | Exécutif `lepton · <preset>`, 5 greffons identiques à `seed status` | F, comparée à `lepton seed tree` et `seed status` | C | `lot6/a2` |
| A3 | F2 | `touch` puis `rm` dans le clone du BSP, au terminal | Lien ajouté puis retiré ; liste greffée propre | J : `graft --path` ; I | C | `lot6/a3` |
| A4 | F3 | Nouveau fichier dans le trunk | Déplacé dans le clone, lien à sa place | — | C (VIA-1) | `lot6/a4` |
| A5 | L3-4 | Lien supprimé du trunk, « Remove from the scion » | Absent du clone et du trunk | J : `file owner`, `file remove` ; I | C | `lot6/a5` |
| A6 | F5 | Manifeste : `"type": "xyz"`, sans enregistrer ; annulation | Erreur `lepton`, puis retirée | J : `check --json --stdin` ; P | C | `lot6/a6` |
| A7 | F5 | XML : `<inconnu/>` enregistré, puis retiré | Erreur, puis retirée | P ; J : `check --json` | C ; tierce | `lot6/a7` |
| B1 [R][C] | F4 | Changement de preset par CMake Tools | clangd relancé | S et F : « clangd restarted » | C ; tierce | `lot6/b1` |
| B2, B3 | F7 | Palette : ajout, puis retrait d'`essai-s2` | Presets et espace régénérés ; CMake Tools relit sans rechargement | J : `seed config add/remove` ; I ; F : liste des presets | C ; tierce pour la relecture | `lot6/b2-b3` |
| B4 | F7 | Menu contextuel d'un XML de référence, import | Refus « déjà fourni par le greffon du projet », code 1 | J : code 1 ; F : notification ; I : vide | C ; autre XML : celui de la grille est passé au projet `lepton-basic` (EP-3), remplacé par `mkconf_tauon_basic_lwip_stm32f4-olimex-p407.xml`, fourni par le noyau | `lot6/b4` |
| §5 n° 7, 8 | F7 | Ajout (`MinSizeRel`, `qemu`), retrait confirmé | Graine identique à l'état de départ | I | C, doublon de B2-B3 | `lot6/b2-b3` |
| §5 n° 9 | F7 | Import d'un XML | Refus affiché | — | C, doublon de B4 | `lot6/b4` |

### 1.4 Lot 3 (`env-12-lot3.md` §2)

| N° | Fonction | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Bilinguisme | Installation, redémarrage, palette | 2 changements puis 0 ; interface et palette en français | F : « Lepton : … » en français | C pour l'interface (pack français dans le profil) ; **installation non convertible** : `install-vscodium.sh` vise le profil réel | `lot3/1` |
| 2 | Activation | Ouverture de l'espace | 5 greffons et trunk observés ; base clangd observée | S | C | `lot3/2` |
| 3 | F2 | Fichier créé au terminal | Un lien, une regreffe | — | C, doublon d'A3 | `lot6/a3` |
| 4 | F2 | Répertoire et 3 en-têtes en rafale | Une seule regreffe, 4 chemins | J : un seul `graft` ; I | C | `lot3/4` |
| 5 | F2 | Suppression d'un fichier, puis d'un répertoire | Liens retirés ; seul le répertoire est remonté | J ; I | C | `lot3/5` |
| 6 | F2 | `git checkout` d'une branche à fichier en plus, retour, suppression | Lien présent puis absent ; une regreffe par checkout | J : un `graft` par checkout ; I | C | `lot3/6` |
| 7 [R][C] | F2 | `CMakeLists.txt` créé dans le clone, puis un `.c` | Regreffe et reconfiguration ; aucune pour le `.c` | S : « CMake reconfiguré » ; I | C ; 2 répertoires `build/` au lieu de 4 | `lot3/7` |
| 8 | F3 | Nouveau fichier dans le BSP, texte saisi, enregistré | Fichier dans le clone, lien, onglet conservé | J ; I ; F : onglet | C ; ajoute à A4 la saisie et l'onglet | `lot3/8` |
| 9 | F3 | Nouveau dossier, puis fichier dedans | Propriétaire : BSP | J ; I | C | `lot3/9` |
| 10 | F3 | Nouveau fichier dans `kernel/dev/` | Liste des candidats ; `qemu-mps2` choisi | F : liste ; J : `--scion qemu-mps2` ; I | C | `lot3/10` |
| 11 | F3 | Nouveau fichier à la racine du trunk, Échap | Fichier laissé ; erreur affichée | F : notification ; I | C, comportement corrigé (D-a, D-d) | `lot3/11-12` |
| 12 | F3 | Tâche « lepton : vérifier » | Erreur « lepton check » sur ce fichier | P | C, suite du n° 11 | `lot3/11-12` |
| 13 [R][C] | F4 | Preset debug → release, configuration seule | clangd relancé ; base active : release | S ; contenu de `build/.active` | C, doublon de B1 ; tierce | `lot6/b1` |
| 14 | F4 | F12 sur `__KERNEL_HEAP_SIZE` | Avant correction : `kernelconf.h` | — | **Caduc** : constat d'un défaut (D-c) corrigé dans le même lot (2777b45) ; le n° 15 montre le comportement actuel | — |
| 15 [R][B] | F4 | Preset jamais construit, F12, construction, F12 | `kernelconf.h`, relance, puis `kernel_mkconf.h` sans réouverture | F : fichier ouvert ; S : « header(s) created » | C ; tierce | `lot3/15` |

### 1.5 Lot 4 (`env-12-lot4.md` §4)

| N° | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- |
| 1 | Graine : clé `backend` → `xyz`, sans enregistrer ; annulation | 2 erreurs `lepton`, aucun avertissement ; disparues | P ; J : `check --json --stdin` | C ; autre fichier et autre faute qu'A6 | `lot4/1` |
| 2 | Manifeste du noyau : virgule supprimée, puis rétablie | « JSON mal formé » situé, puis effacé | P ; J | C | `lot4/2` |
| 3 | Complétion et survol dans la graine | « conforme », sans détail | F : valeurs de `backend` proposées ; description au survol | C ; textes attendus pris dans `schemas/graine.schema.json`, la grille ne les donne pas | `lot4/3` |
| 4 | XML : `<inconnu/>`, sans enregistrer | Une seule erreur, de lemminx | P | C, première étape d'A7 ; tierce | `lot6/a7` |
| 5 | Graine : `"bsp": "absent"`, enregistré | Erreur GRA-2 sur la valeur | P ; J : `check --json` | C | `lot4/5-7` |
| 6 | Palette « Lepton: check » | « 1 anomaly(ies) », *Problèmes* ouvert, clic vers la graine | F ; P ; J | C, suite du n° 5 | `lot4/5-7` |
| 7 | Valeur rétablie, enregistrée, « check » | Erreur effacée, « done » | P ; F ; I : graine inchangée | C, suite du n° 6 | `lot4/5-7` |
| 8 | `lepton.diagnostics.enabled` à faux, puis rétabli | Aucune erreur à la saisie, puis de nouveau | P ; J : aucun `check --stdin` | C | `lot4/8` |

### 1.6 Lot 5 (`env-12-lot5.md` §4)

| N° | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- |
| 1 [C] | Vue, exécutif déplié | État git, nom du preset sur l'exécutif | F | C, doublon d'A2 | `lot6/a2` |
| 2 [C] | Vue comparée à `seed tree` et `seed status` | Identiques | F, comparée par programme | C, doublon d'A2 | `lot6/a2` |
| 3 [C] | Fichier ouvert depuis la vue | Chemin du trunk | F : chemin de l'éditeur | C | `lot5/3` |
| 4 [R][C] | Changement de preset par CMake Tools | Vue rafraîchie, preset changé | F ; J : `seed tree --json` | C ; tierce ; même geste que B1, autre constat | `lot5/4` |
| 5 [C] | Nouveau fichier depuis un répertoire du BSP | Créé, lié, affiché « not built » | J : `file add … --scion` ; I ; F | C | `lot5/5-6` |
| 6 [C] | Retrait depuis la vue | Retiré | J : `file remove` ; I ; F | C, suite du n° 5 | `lot5/5-6` |
| 7 [C] | « Reveal in the clone », puis « select the git repository » | Fichier montré dans le Finder ; dossier « git · … » sélectionné | F : dossier sélectionné | C pour le second geste ; **Finder non convertible** (hors de la fenêtre) : candidat de VIA-8 | `lot5/7` |
| 8 | Lien supprimé ; « Restore the link », puis « Remove from the scion » | Les deux réponses | J : `graft --path`, `file remove` ; I | C, contient A5 | `lot6/a5` |

### 1.7 Constats produits par des extensions tierces (T5)

Chaque scénario touché porte deux groupes de preuves : celles de Lepton (journal, instantané, canal) et
celle de l'extension tierce. Le groupe en échec oriente la recherche :

| Scénarios | Extension | Si la preuve tierce échoue seule |
| --- | --- | --- |
| `lot6/b1`, `lot5/4` | CMake Tools (choix du preset, copie vers `build/.active`) | CMake Tools a changé, ou `cmake.copyCompileCommands` est mal généré ; l'extension Lepton n'est alors pas sollicitée |
| `lot6/b2-b3` | CMake Tools (relecture des presets) | CMake Tools a changé, ou `lepton generate` n'avance plus la date du lien (L6-5) |
| `lot3/15` | clangd (navigation) | clangd a changé, ou la base est fausse ; si la relance manque aussi au canal : extension Lepton |
| `lot6/a7` | XML, lemminx | L'extension XML a changé, ou `xml.fileAssociations` est mal généré |

`lot4/3` dépend du JSON intégré à VSCodium et des schémas écrits par `lepton generate`.

### 1.8 Ce que la conversion demande au socle

1. **Préparation avant l'ouverture** : seconde configuration, presets configurés ou construits. Faite
   fenêtre ouverte, elle déclencherait les observateurs que l'on éprouve.
2. **Preuve par le canal « Lepton »** (S) : quatre constats n'existent que là. Le socle lit déjà ce fichier
   pour sa garde ; la forme d'un scénario (PA-V3) ne prévoit que journal, instantané et fenêtre.
3. **Nombre d'appels d'une forme** dans une étape : « une seule regreffe », « aucun `check --stdin` ». Prévu
   au rapport de VIA-1 §6.
4. Gestes partagés : palette, listes et saisies, notifications, confirmations, vue, menu contextuel, éditeur,
   *Problèmes*.

### 1.9 Deux effets hors du profil d'essai

- **CMake Tools écrit dans `~/.local/share/CMakeTools/`** (journal, liste des compilateurs), hors de
  `--user-data-dir`. C'est déjà arrivé : les deux fichiers datent du 2026-12-15 à 15:15, et le journal cite
  58 fois `essais/vscodium/`, lors de l'essai provisoire des extensions tierces de VIA-1. Le relevé du profil
  réel ne couvre pas cet emplacement. Son code suit `XDG_DATA_HOME` : le détourner suffit. L'extension XML a
  deux emplacements du même genre, `~/.lemminx` (réglage `xml.server.workDir`) et `~/.redhat` (télémétrie,
  `redhat.telemetry.enabled`) ; ils n'existent pas aujourd'hui.
- **L'explorateur supprime vers la corbeille réelle** (A5, lot 5 n° 8). Le réglage `files.enableTrash: false`
  l'évite ; la confirmation affichée change alors de texte, pas l'événement vu par l'extension.

clangd lit aussi `~/Library/Preferences/clangd/config.yaml` (survol et inclusions inutiles) : lecture seule,
sans effet sur la navigation de `lot3/15`.

## 2. Scénarios et verdicts

Les 44 points retenus sont convertis selon la colonne « Scénario » des tableaux du §1 : 30 scénarios, 29
écrits ici et A4 (VIA-1). Aucun classement du PA-V5 n'a changé à l'exécution.

| Exécution (`essais/vscodium/`) | Commande | Résultat |
| --- | --- | --- |
| 20261215-175102 | `--rejeux 3 tout` | 99 passages sur 99 au verdict attendu ; trois verdicts identiques par scénario ; 54 min 51 s |
| 20261215-184731 | les 33 scénarios nommés en ordre inverse | 33 sur 33 au verdict attendu, mêmes verdicts que dans l'ordre ; 17 min 59 s |
| 20261215-171046 | `--contre-epreuve lot6` | 10 échecs attendus, chacun pour la raison déclarée |
| 20261215-173240 | `--contre-epreuve lot3 lot4 lot5` | 20 échecs attendus, chacun pour la raison déclarée |

À chaque exécution, profil réel de VSCodium et clones lus de `<ROOTSTOCK>` : identiques avant et après. Les
témoins du socle tiennent : `temoin-faux` en échec, `temoin-enveloppe` « enveloppe contournée » ; aucun
scénario converti n'a ce second verdict. `git diff --stat main -- extension lepton` : vide.

Durée d'une suite complète : environ 18 minutes, témoins compris.

| Scénario | Étapes | Durée moyenne (s) | Contre-épreuve |
| --- | --- | --- | --- |
| `lot3/1` | 1 | 32 | langue `en` |
| `lot3/10` | 1 | 26 | geste omis |
| `lot3/11-12` | 2 | 27 | geste omis |
| `lot3/15` | 4 | 54 | `lepton.restartClangd` faux |
| `lot3/2` | 1 | 18 | `lepton.autoGraft.enabled` faux |
| `lot3/4` | 1 | 22 | `lepton.autoGraft.enabled` faux |
| `lot3/5` | 2 | 31 | `lepton.autoGraft.enabled` faux |
| `lot3/6` | 3 | 33 | `lepton.autoGraft.enabled` faux |
| `lot3/7` | 2 | 32 | `lepton.autoGraft.enabled` faux |
| `lot3/8` | 2 | 30 | `lepton.redirectTrunkCreations` faux |
| `lot3/9` | 2 | 30 | `lepton.redirectTrunkCreations` faux |
| `lot4/1` | 3 | 29 | `lepton.diagnostics.enabled` faux |
| `lot4/2` | 3 | 30 | `lepton.diagnostics.enabled` faux |
| `lot4/3` | 2 | 25 | geste omis |
| `lot4/5-7` | 5 | 45 | `lepton.diagnostics.enabled` faux |
| `lot4/8` | 2 | 30 | geste omis |
| `lot5/3` | 1 | 24 | geste omis |
| `lot5/4` | 3 | 41 | geste omis |
| `lot5/5-6` | 2 | 46 | geste omis |
| `lot5/7` | 1 | 25 | geste omis |
| `lot6/a1` | 1 | 25 | geste omis |
| `lot6/a2` | 1 | 29 | geste omis |
| `lot6/a3` | 2 | 29 | `lepton.autoGraft.enabled` faux |
| `lot6/a4` | 1 | 26 | `lepton.redirectTrunkCreations` faux |
| `lot6/a5` | 2 | 40 | geste omis |
| `lot6/a6` | 3 | 30 | `lepton.diagnostics.enabled` faux |
| `lot6/a7` | 3 | 31 | geste omis |
| `lot6/b1` | 1 | 29 | `lepton.restartClangd` faux |
| `lot6/b2-b3` | 5 | 53 | geste omis |
| `lot6/b4` | 1 | 25 | geste omis |
| `socle/regeneration` | 2 | 31 | — |
| `socle/temoin-enveloppe` | 1 | 61 | — |
| `socle/temoin-faux` | 1 | 60 | — |

## 3. Ce que les contre-épreuves ne montrent pas

- 16 coupent la fonction (réglage de l'extension, ou langue) : elles montrent que la preuve dépend d'elle.
  14 omettent un geste, faute de réglage qui coupe la fonction : elles montrent seulement que la preuve
  dépend du geste.
- Un scénario s'arrête à sa première étape en échec : les preuves des étapes suivantes ne sont pas éprouvées.
  C'est net pour `lot4/1`, `lot4/2` et `lot6/a6`, qui échouent dès l'ouverture du fichier.
- Aucun ancien `.vsix` n'a servi.

## 4. Écarts avec les essais d'origine

Aucun défaut de l'extension n'a été trouvé. Aucun constat ne contredit les rapports d'origine, aux
comportements changés du §1 près.

| N° | Scénario | Écart | Explication |
| --- | --- | --- | --- |
| E1 | `lot6/a1` | 19 commandes, la grille en dit 18 ; la palette en montre une de plus, « Lepton: Focus on Architecture View » | 19 dès la 0.5.0 (§1.3) ; la vingtième vient de VSCodium, une par vue : écartée du décompte |
| E2 | `lot4/8` | Réglage changé dans le `settings.json` du profil, fenêtre ouverte, et non par l'écran des réglages | Le constat porte sur l'effet du réglage ; l'écran est celui de VSCodium |
| E3 | `lot3/7` | 2 répertoires `build/` reconfigurés au lieu de 4 | Rootstock d'essai (§1.2) |
| E4 | `lot6/b4` | Autre XML de référence | Celui de la grille est passé au projet `lepton-basic` (EP-3) |
| E5 | `lot6/a5` | Confirmation « Delete Permanently » au lieu de la mise à la corbeille | Corbeille coupée (PA-V5, isolation) ; même événement pour l'extension |
| E6 | `lot4/3` | Textes attendus pris dans le schéma | La grille dit « conforme » sans les citer (PA-V5) |
| E7 | `lot3/15` | Réglage `workbench.editor.enablePreview` à faux | `heap.c` doit rester ouvert pendant que F12 ouvre un autre fichier : c'est le « sans réouverture » de la grille |

## 5. Défauts du socle et des scénarios, corrigés

- **Saisie** : remplacer une sélection doublait le dernier caractère. Le socle efface d'abord, puis insère,
  et contrôle la longueur de la ligne dans la barre d'état. Cause non cherchée au-delà.
- **Clavier AZERTY** : l'annulation fermait l'onglet (Cmd+Z reçu comme Cmd+W). Réglage
  `keyboard.dispatch: keyCode`.
- **Pack de langue** : VSCodium le recense au premier démarrage et l'applique au suivant. Le socle démarre
  deux fois quand un scénario déclare une `langue`.
- **Listes virtuelles** : presets, palette et *Problèmes* ne montrent qu'une partie de leurs lignes. Les
  presets sont filtrés par saisie ; *Problèmes* est recoupé avec le compteur de la barre d'état.
- **Menu contextuel** : un clic trop proche de l'ouverture est ignoré ; il est répété.

## 6. Limites

- Joué sur le Mac seulement ; Debian : VIA-10.
- CMake Tools affiche ses textes en français dans une interface en anglais. Cause probable, non vérifiée :
  `"locale": "fr"` dans `~/.vscode-oss/argv.json`, lu quel que soit le profil. Aucun scénario ne s'appuie sur
  ces textes, sauf les noms de presets, qui viennent du rootstock.
