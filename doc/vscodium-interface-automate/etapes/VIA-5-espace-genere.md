# Étape VIA-5 — Scénarios de l'espace généré

## Contexte
`lepton generate` écrit l'espace de travail de VSCodium : dossiers, tâches (« lepton : vérifier »,
« lepton : construire <P> », « lepton : tests des greffons <P> »…), lancements de débogage,
réglages de clangd, de CMake Tools, des schémas JSON et XML. Son contenu est déjà contrôlé par
`pytest` (`tests/test_generate.py`). Ce que `pytest` ne voit pas, c'est son effet dans VSCodium :
ces essais sont restés manuels. P2 les inclut au chantier. Cette étape les convertit sur le
socle. Archétype : infrastructure, conversion iso-fonctionnelle. Ni `lepton`, ni l'extension ne
sont modifiés.

Particularité : la plupart des constats portent sur des extensions tierces (CMake Tools, clangd,
Cortex-Debug, CodeLLDB, vscode-xml). Leur comportement ne dépend pas de ce dépôt (T5).

## Prérequis
- VIA-2 et VIA-3 terminées : scénarios de l'extension et de débogage disponibles ; profil d'essai
  avec extensions tierces rodé.
- Sources connues, à lire en entier :
  - `doc/devenv/rapports/env-9-validation.md` §2, §3, §5 ;
  - `doc/espace-projet/rapports/ep-0-essai-lien.md` ;
  - `doc/espace-projet/rapports/ep-4-generation.md` §6 ;
  - `doc/espace-projet/rapports/ep-8-debian.md` §7 (espace copié ouvert sans régénération, retouche
    par les Paramètres ; VM) ;
  - `doc/devenv/rapports/env-9-r4.md` §5 (A1 à A3, E1 à E3 ; C1 à D2, sur cartes : VIA-9) ;
  - `doc/devenv/rapports/env-11-mac.md` §2bis (A et B3 : tâches, presets, clangd, schémas ; B1 et
    B2, sur cartes : VIA-9 ; débogage QEMU : VIA-3) ;
  - `doc/espace-projet/rapports/ep-6-sondes.md` §6.2 (part des lancements ; le choix de la sonde
    par l'extension est en VIA-4) ;
  - `doc/devenv/rapports/env-25-dbg5.md` §3.3 (débogage de `mklepton`),
    `doc/devenv/rapports/env-30-taches.md` §8.3 (tâche « tests des greffons »).
- Skill `lepton-cibles` ; extensions de `scripts/extensions.lst` dans le profil (PA-V3).
- Branche `vscodium-interface-automate/via-5`, depuis `main`.

## Tâches

### 1. Inventaire, sans rien écrire d'autre → PA-V11
Rapport `rapports/via-5-espace.md` §1 :
- compléter la liste des sources : chercher dans `doc/devenv/rapports/` et
  `doc/espace-projet/rapports/` tout essai « sous VSCodium » ou « par l'utilisateur » qui porte sur
  l'espace généré et que VIA-2 à VIA-4 n'ont pas pris (`env-26-dbg4.md` : registres et vues
  RTOS, sur cartes : VIA-9) ;
- une ligne par essai, colonnes et classement de VIA-2 (converti, caduc, non convertible ; T6),
  plus deux colonnes : **composant qui produit le constat** (lepton generate, extension Lepton,
  CMake Tools, clangd, Cortex-Debug, CodeLLDB, VSCodium) et **hôte** (QEMU, hôte, carte) ;
- les essais d'EP-0 et d'EP-4 qui portaient sur une question tranchée depuis (emplacement de
  l'espace, portabilité) : caducs, ou gardés comme scénarios de non-régression ;
- pour chaque constat produit par une extension tierce : ce qu'un échec signalerait (espace mal
  généré, extension tierce changée, profil d'essai incomplet).

**PA-V11** : l'utilisateur valide l'inventaire et le classement ; dit, pour les constats des
extensions tierces, lesquels entrent dans la suite et ce qu'un échec déclenche (T5) ; écarte les
essais sur carte vers VIA-9.

### 2. Conversion
Un scénario par essai retenu. Regroupement proposé, à ajuster au PA-V11 :
- **ouverture** : l'espace généré s'ouvre, ses dossiers sont résolus, aucune notification
  d'erreur ;
- **tâches** : « lepton : vérifier » (résultat dans *Problèmes*), « lepton : construire <P> »
  d'une configuration QEMU, « lepton : tests des greffons <P> » ; code de retour et texte du
  terminal de tâche ;
- **presets** : CMake Tools liste les presets générés ; changement de preset ;
- **clangd** : constats de `env-9-validation.md` sur l'indexation et la navigation, tels que
  l'inventaire les relève ;
- **lancements** : liste des lancements générés ; débogage de `mklepton` (hôte) ; le débogage
  sous QEMU est déjà en VIA-3 ;
- **retouche par l'interface** puis `lepton generate` : ce qui est conservé (`ep-4-generation.md`).

Chaque scénario cite sa source et dit en tête le composant qui produit son constat.

### 3. Exécution et écarts
Trois exécutions par scénario ; suite entière (VIA-2 à VIA-5) dans les deux ordres ; durées
relevées (constructions comprises). Tout écart avec le constat d'origine : expliqué, rien corrigé
dans `lepton/` ni dans `extension/`.

### 4. Rapport et PA-V12
`rapports/via-5-espace.md` : inventaire mis à jour, verdicts, écarts, durées, constats par
composant. **PA-V12** : rapport accepté ; suite de chaque écart ; fusion dans `main` et push
(PA-P).

## Critères de validation
- [ ] PA-V11 tranché avant le premier scénario.
- [ ] Chaque essai inventorié a un classement, un composant et un hôte.
- [ ] Chaque essai « converti » a un scénario qui cite sa source ; verdict identique sur trois
      exécutions.
- [ ] `git diff --stat main -- lepton extension/src` : vide.
- [ ] Aucun scénario n'écrit de binaire sur une carte (aucune tâche « flasher », aucun lancement
      « carte »).
- [ ] Aucun verdict « enveloppe contournée » après une régénération de l'espace.
- [ ] Relevé du profil réel (ORCHESTRATION §1) identique avant et après.
- [ ] Essai témoin faux de VIA-1 : toujours en échec.
- [ ] PA-V12 tranché et consigné.

## Pièges connus
- Une construction complète dure plusieurs minutes : la sortir du délai d'attente des constats,
  et ne pas la refaire à chaque scénario si le PA-V11 l'admet.
- CMake Tools et clangd démarrent après l'ouverture de l'espace, à leur rythme : attendre un
  signe de leur activation (barre d'état, canal de sortie), jamais une durée.
- Les extensions tierces peuvent ouvrir des notifications de premier lancement dans un profil
  neuf : les relever à l'inventaire, les fermer ou les régler dans le profil.
- L'observateur de fichiers de VSCodium ne suit pas les liens (L6-5) : un preset régénéré n'est
  relu que parce que `generate` avance la date du lien.
- Le scénario « retouche par l'interface puis `lepton generate` » régénère l'espace, comme toute
  commande qui rappelle `generate` : un réglage d'essai posé dans l'espace y est effacé, et
  l'enveloppe de `lepton` est contournée sans signal. Réglages d'essai dans le profil (PA-V3) ;
  garde de l'enveloppe du socle.
- Un espace copié d'un autre rootstock gardait ses chemins absolus (D45, levé par EP-4) : générer
  l'espace dans le rootstock d'essai, ne pas le copier.
- Élargissement du périmètre : cette étape convertit des essais consignés ; un contrôle nouveau
  d'une extension tierce est une question (ORCHESTRATION §1).

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V11 et PA-V12, nombre de scénarios, journal,
« Prochaine action ». `HORS-PLAN.md` : essais écartés, caducs, non convertibles. Passation
`handoff/via-5.md`.
