---
name: "vscodium-interface-automate-session"
description: "Procédure obligatoire de début et de fin de session du chantier vscodium-interface-automate (dépôt lepton-tools, doc/vscodium-interface-automate/, étapes VIA-N). Utiliser au démarrage de toute session de ce chantier (démarre VIA-N, reprends VIA-N, on continue l'automatisation des essais VSCodium) et avant de la clore ou de l'interrompre (fin de session, on s'arrête, fais la passation). Ne pas utiliser pour une étape ENV-N (devenv-session), EP-N (espace-projet-session) ni pour une session de ticket."
---

# Session du chantier vscodium-interface-automate

Une session traite une seule étape `VIA-N`. Le contexte entre sessions ne passe que par
`doc/vscodium-interface-automate/STATUS.md` et `doc/vscodium-interface-automate/handoff/via-N.md`.
La règle de référence est `doc/vscodium-interface-automate/ORCHESTRATION.md` §3 ; en cas d'écart,
elle l'emporte sur ce fichier.

Dans ce fichier, « le dossier » désigne `doc/vscodium-interface-automate/`.

## Début de session

Exécuter dans cet ordre, sans en sauter :

1. Lire `ORCHESTRATION.md` du dossier en entier, puis `STATUS.md`.
2. Identifier l'étape : la « Prochaine action » de `STATUS.md`. Si elle désigne un point d'arrêt
   du plan (PA-V0) et non une étape, suivre cette phrase : aucune branche d'étape, aucune
   passation. Si l'utilisateur désigne une autre étape, vérifier dans le graphe
   (ORCHESTRATION §6) que ses prérequis sont terminés ; sinon le signaler et s'arrêter.
3. Lire la dernière passation : `handoff/via-N.md` si l'étape est en cours, sinon celle de la
   dernière étape terminée.
4. Lire `etapes/VIA-N-*.md`, puis les sections de `CADRAGE.md` qu'il cite. Les documents des
   autres chantiers qu'il cite (`doc/devenv/ORCHESTRATION.md`, `DEVENV-STATUS.md`,
   `doc/espace-projet/STATUS.md`, rapports) se lisent **par section** (`grep -n '^## '` puis
   `sed -n`), jamais en entier.
5. Vérifier l'état réel de `lepton-tools` (chemin dans `STATUS.md` §Emplacements) :
   ```bash
   git -C <dépôt> status --short
   git -C <dépôt> branch --show-current
   git -C <dépôt> log --oneline -3
   ```
   Tout écart avec la passation (branche, commit, fichiers non commités) : le signaler et attendre.
6. Vérifier les versions utiles à l'étape (`STATUS.md` §Versions, sinon
   `doc/espace-projet/STATUS.md` §Versions et `doc/devenv/DEVENV-STATUS.md` §Versions épinglées).
7. Passer en mode plan. Présenter : étape, état constaté, tâches de la session, points d'arrêt
   (ORCHESTRATION §4) qui seront rencontrés. Attendre l'accord.
8. Après accord : créer ou extraire la branche `vscodium-interface-automate/via-N` ; passer
   l'étape à « en cours » dans `STATUS.md`.

## Pendant la session

- Point d'arrêt atteint : s'arrêter, exposer la question, attendre ; consigner la réponse dans
  `STATUS.md` §Décisions avec la date et l'identifiant `PA-Vn`.
- `CADRAGE.md` §6 est une liste de propositions : les présenter au point d'arrêt de conception de
  l'étape, ne pas les appliquer d'office. Les décisions de `CADRAGE.md` §5 et de `STATUS.md`
  §Décisions ne se rediscutent pas ; une étape qui les contredit s'arrête et le signale.
- Tension du §5 d'ORCHESTRATION rencontrée : la présenter au point d'arrêt indiqué, avec les
  faits de l'audit ; ne pas la trancher.
- L'outillage n'a pas de feuille de route propre : un scénario ou un test sans essai manuel
  d'origine ni défaut relevé est une question pour l'utilisateur, jamais une initiative.
- Verdict calculé (journal de l'enveloppe, instantané, texte de la fenêtre), jamais jugé à l'œil.
  Une capture d'écran est une pièce jointe.
- **Profil réel de VSCodium** (`STATUS.md` §Emplacements : extensions et répertoire de données) :
  tout appel à VSCodium passe `--user-data-dir` **et** `--extensions-dir` sous le répertoire
  d'essais, écrits littéralement, jamais par une variable non citée. Relevé du profil réel avant
  et après toute exécution qui lance VSCodium (ORCHESTRATION §1), et comparaison.
- Lancer l'exécutable Electron de VSCodium, pas le lanceur `codium` : celui-ci rend 0 aussitôt et
  une suite « passe » sans avoir tourné.
- Réglages d'essai (`lepton.path`, réglages de témoin) dans le profil d'essai, pas dans l'espace
  de travail : `lepton generate` réécrit les réglages de l'espace.
- **Aucune écriture flash** sans l'autorisation du point d'arrêt de l'étape, donnée pour la
  session. Un scénario qui simule une sonde vérifie d'abord qu'aucune vraie sonde n'est branchée.
- `<ROOTSTOCK>` est lu seulement. Rootstock d'essai sous `~/lepton-tools-dev/essais/via-N…` :
  skill `lepton-rootstock` ; suppression par `scripts/supprimer-essai.sh`, seule voie admise. Le
  hook `proteger-trunk.py` protège le trunk de tout rootstock, essais compris : un refus signale
  une erreur de chemin, ne pas le contourner.
- Toute construction, exécution QEMU, flash ou débogage : skill `lepton-cibles`.
- Ces skills sont écrites pour le chantier ENV : y lire `vscodium-interface-automate/via-N` pour
  `devenv/env-N`, `rapports/` du dossier pour `doc/devenv/rapports/`, `STATUS.md` pour
  `DEVENV-STATUS.md`.
- Toute modification de `extension/` suit `extension/README.md` (version, `.vsix` de `dist/`,
  `npm test`).
- Point écarté du plan : ligne dans `HORS-PLAN.md` du dossier (règle en tête de
  `doc/devenv/HORS-PLAN.md` ; pas de ticket pour `lepton-tools`).
- Résultats volumineux (journaux, instantanés, captures) dans `rapports/via-N-<sujet>/`,
  référencés.
- Tout `git push` : accord explicite de l'utilisateur (PA-P, `doc/devenv/ORCHESTRATION.md` §4).
- Tout message vers ou depuis une autre session Claude Code (VM) : protocole de
  `doc/devenv/ORCHESTRATION.md` §2bis (`ORDRE` → `ACCUSÉ` → `AVANCEMENT` → `FIN-SUCCÈS` /
  `FIN-ÉCHEC`) ; ID d'ordre `RVIA<N>-<n>` ; rien n'est tenu pour reçu sans accusé.

## Fin de session (même interrompue, même en cas d'échec)

1. Mettre à jour `STATUS.md` du dossier :
   - statut de l'étape (en cours, bloquée + raison, terminée + date) ;
   - colonnes Branche(s) et Passation ;
   - une ligne de journal ;
   - « Prochaine action » : une phrase exécutable par la session suivante ;
   - versions nouvellement relevées ; décisions prises.
2. Écrire `handoff/via-N.md` d'après `doc/devenv/handoff/TEMPLATE.md` (lire « VIA » pour « ENV »,
   `STATUS.md` pour `DEVENV-STATUS`), en remplaçant le précédent s'il existe. Distinguer les
   décisions de l'utilisateur des propositions non validées. Dire ce qui reste sous
   `~/lepton-tools-dev/essais/` (profils, rootstocks d'essai) et tout VSCodium d'essai encore
   ouvert.
3. Commiter dans `lepton-tools`, sur la branche de l'étape :
   ```bash
   git add doc/vscodium-interface-automate && git commit -m "vscodium-interface-automate(via-N): état et passation"
   ```
   Un fichier de `doc/devenv/` ou de `doc/espace-projet/` modifié sur décision consignée s'ajoute
   explicitement.
4. Ne rien pousser. Résumer à l'utilisateur : fait, reste, prochaine action.

## Interdits

- Commencer une seconde étape dans la même session.
- Laisser une session sans passation.
- Recopier un rapport volumineux dans `STATUS.md` : le référencer.
- Lire `doc/devenv/DEVENV-STATUS.md` ou `doc/devenv/ORCHESTRATION.md` en entier.
- Modifier `doc/devenv/` ou `doc/espace-projet/` sans décision consignée (VIA-11).
- Lancer VSCodium sans les deux options de profil, ou sur `<ROOTSTOCK>`.
- Installer ou télécharger un outil (`npm`, `npx`) avant le point d'arrêt qui l'autorise.
- Corriger `extension/` ou `lepton/` parce qu'un scénario a trouvé un défaut : le présenter à
  l'utilisateur.
- Modifier `.claude/skills/` à la main : les skills se modifient sur le compte, puis s'importent
  par `scripts/importer-skills.sh`.