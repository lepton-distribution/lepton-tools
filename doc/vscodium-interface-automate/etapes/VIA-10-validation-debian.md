# Étape VIA-10 — Validation Debian groupée (VIA-1 à VIA-9)

## Contexte
VIA-0 à VIA-9 ne valident que sur le Mac. Le but du chantier est que les essais se rejouent sans
l'utilisateur sur les deux hôtes (`CADRAGE.md` §3, B1). L'étape rejoue sur la VM Debian le socle,
les scénarios et les tests ajoutés, par un seul ordre, et compare les verdicts à ceux du Mac.
Forme : celle d'EP-10 (`doc/espace-projet/etapes/EP-10-validation-debian-ep9.md`, consigne
`doc/espace-projet/consignes/ep-10-debian.md`). Protocole, formes des commandes, variables
d'environnement, contrôle Mac de la consigne, invites simultanées : `doc/devenv/ORCHESTRATION.md`
§2bis, par référence. Archétype : infrastructure. La session VM ne développe pas.

## Prérequis
- VIA-1 à VIA-9 terminées et poussées, ou abandonnées par décision consignée.
- VM Debian 13 avec sa session Claude Code (`doc/devenv/ORCHESTRATION.md` §2).
- État laissé sur la VM par REP10-1 : `doc/espace-projet/handoff/ep-10.md` et
  `doc/espace-projet/rapports/ep-10-debian.md` (outils, Node v20.19.2 et npm 9.2.0, extension
  0.6.1, rootstocks d'essai). À relire avant d'écrire la consigne ; ne pas le supposer.
- Outils : `scripts/comparer-releves.py` ; `doc/devenv/rapports/env-57-mac/decisions.py` ;
  `doc/espace-projet/rapports/ep-8-mac/ls-remote.sh` (ou la forme qu'en garde
  `ep-10-debian.md`).
- Branches : `vscodium-interface-automate/via-10` (Mac), `vscodium-interface-automate/via-10-debian`
  (VM).

## Tâches

### 1. Préparation (Mac) → PA-V21
- Rapport Mac `rapports/via-10-mac.md` : préparation, journal des messages §2bis, contrôle du
  rapport VM.
- Attendus versionnés dans `rapports/via-10-mac/attendu/` : verdict de chaque scénario et de
  chaque test, relevés sur le Mac à la tête poussée (contrôle Mac de la consigne, §2bis).
- Consigne `consignes/via-10-debian.md` :
  - **§0, préalable (utilisateur), avant l'ordre** : `switch` du dépôt lepton-tools de la VM sur
    `vscodium-interface-automate/via-10` ; variables d'environnement selon le §2bis ; **session
    graphique de la VM ouverte**, et session Claude Code lancée de façon qu'elle puisse y ouvrir
    une fenêtre `<À CONFIRMER au PA-V21>`, et **ouverte après le `switch`** (pièges) ; nom de la session communiqué à la session Mac.
  - Critères numérotés, à arrêter au PA-V21 :
    - **C1** — versions : lepton, VSCodium, Node et npm, `playwright-core` installé par `npm ci`
      à la version épinglée ; exécutable `/usr/share/codium/codium`. C1 précède les autres. Node
      de la VM contre la version exigée (T7) : `<À CONFIRMER au PA-V21>`. **L'extension n'est pas
      installée par `scripts/install-vscodium.sh`** : ce script n'a pas d'option de profil et vise
      le profil réel ; le socle installe le `.vsix` de `extension/dist/` dans le profil d'essai.
      Si le PA-V21 demande aussi la mise à jour du profil réel de la VM, c'est la seule écriture
      admise dans ce profil : elle se fait en C1, **avant** le relevé de départ du profil réel.
    - **C2** — règles et hook : réglages utilisateur relus ; décisions relevées par
      `decisions.py` ; toute invite à refuser annoncée « À REFUSER ».
    - **C3** — socle : A4 dix fois conforme ; essai témoin faux en échec ; relevé du profil réel
      de la VM (ORCHESTRATION §1 : `~/.vscode-oss/extensions` et répertoire de données
      `${XDG_CONFIG_HOME:-$HOME/.config}/VSCodium`) pris après C1, identique en fin d'ordre.
    - **C4** — scénarios de l'extension (VIA-2, VIA-4) : verdicts comparés aux attendus du Mac
      par `comparer-releves.py`.
    - **C5** — débogage sous QEMU (VIA-3) et espace généré (VIA-5), avec les outils de Debian
      (`clangd-19`, `gdb-multiarch`) ; extensions tierces du profil d'essai
      `<À CONFIRMER au PA-V21>`.
    - **C6** — tests dans l'éditeur (VIA-6) ; `npm test` et `pytest` (VIA-7), nombres de tests
      égaux à ceux du Mac.
    - **C7** — agent (VIA-8) : rejoué sur la VM ou non `<À CONFIRMER au PA-V21>`.
    - **C8** — cartes (VIA-9) rattachées à la VM ou non (`lsusb`) ; autorisation d'écriture flash
      propre à la VM `<À CONFIRMER au PA-V21>`.
    - **C9** — nettoyage par `scripts/supprimer-essai.sh`.
  - Paragraphe « Communication » : nom de la session principale, ID `RVIA10-1`, remise en échec.
  - Invites : la consigne liste les critères qui présentent une invite et fait envoyer un
    `AVANCEMENT` « fin des invites de la VM ».
- **PA-V21** : l'utilisateur valide la consigne et les critères, le §0, la mise à jour ou non du
  profil réel de la VM par `install-vscodium.sh`, le push de
  `vscodium-interface-automate/via-10` (PA-P), puis l'envoi de l'ordre `RVIA10-1`.

### 2. Exécution (VM)
La session VM suit la consigne : `ACCUSÉ`, un `AVANCEMENT` par critère et à chaque attente de
l'utilisateur, `FIN-SUCCÈS` ou `FIN-ÉCHEC`. Elle écrit `rapports/via-10-debian.md` et ses pièces
(rapports d'exécution, journaux, captures) sur `vscodium-interface-automate/via-10-debian`, puis
les pousse (PA-P). Un scénario en échec sur la VM n'est pas corrigé sur la VM : il est relevé.

### 3. Écarts Mac / VM (Mac)
Pour chaque scénario dont le verdict diffère entre le Mac et la VM, classer la cause : repère
propre à un hôte (menu, raccourci, chemin), outil de Debian, délai, défaut du scénario, défaut de
l'extension ou de `lepton`. Corriger un scénario pour qu'il vaille sur les deux hôtes relève d'une
nouvelle session de l'étape concernée, sur décision du PA-V22.

### 4. Clôture → PA-V22
- Session Mac : vérifier le rapport VM contre la consigne, critère par critère ; refaire les
  comparaisons sur les relevés poussés.
- **PA-V22** : suite de chaque écart ; fusion de `via-10-debian` dans `via-10`, puis dans `main` ;
  push (PA-P).

## Critères de validation
- [ ] PA-V21 et PA-V22 tranchés et consignés.
- [ ] `FIN-SUCCÈS RVIA10-1` vérifié par la session Mac ; C1 à C9 conformes, ou écartés au PA-V21.
- [ ] Essai témoin faux en échec sur la VM.
- [ ] Verdict de chaque scénario comparé à l'attendu du Mac ; tout écart classé.
- [ ] Relevé du profil réel de la VM, pris après C1, identique en fin d'ordre.
- [ ] Aucune invite simultanée Mac et VM ; toute confirmation par erreur consignée.

## Pièges connus
- Session Claude Code de la VM ouverte avant le `switch` du §0 : elle garde les réglages et les
  règles lus au démarrage, donc ceux de l'ancienne branche (écart 1 d'EP-8 ;
  `doc/espace-projet/etapes/EP-10-validation-debian-ep9.md`).
- Une session Claude Code ouverte hors de la session graphique n'a pas d'écran : VSCodium ne
  démarre pas. Le vérifier en C1 (variable `DISPLAY` ou équivalent), avant tout scénario.
- Raccourcis et menus diffèrent entre macOS et Linux (touche de commande, menu contextuel) : un
  scénario qui passe par un raccourci du Mac échoue sur la VM.
- D44 : sur la VM, une notification n'était visible que dans le centre de notifications.
- Sur la VM, git écrit en français, avec une espace insécable dans « fatal : » : comparer par
  `comparer-releves.py`.
- `rsync` et `zsh` sont absents de la VM ; les copies se font par `tar`.
- `@vscode/vsce` exige Node ≥ 22 (H19 d'espace-projet) : `npm ci` émet des `EBADENGINE` sur la VM
  sans empêcher `npm test` ; ne pas construire le `.vsix` sur la VM.
- Le lanceur `codium` de Debian est dans le `PATH` ; l'exécutable est `/usr/share/codium/codium`.

## À la fin de l'étape
`STATUS.md` : statut, versions Debian, décisions PA-V21 et PA-V22, journal (ordre `RVIA10-1`),
« Prochaine action » (VIA-11). `HORS-PLAN.md` : écarts Mac / VM écartés, critères écartés au
PA-V21. Passation `handoff/via-10.md`.
