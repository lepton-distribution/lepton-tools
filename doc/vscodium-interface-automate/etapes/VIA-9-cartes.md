# Étape VIA-9 — Essais avec cartes

## Contexte
Une part des essais manuels se fait sur cartes réelles, depuis VSCodium : débogage par OpenOCD et
sonde, sources de l'arrêt par le trunk (F8), écriture flash, registres des périphériques, choix
de la sonde quand plusieurs cartes sont branchées. P3 les inclut au plan. Les étapes précédentes
ne les couvrent pas : VIA-3 débogue sous QEMU, VIA-4 simule la liste des sondes. Cette étape
convertit ce qui peut l'être sur le socle. Archétype : infrastructure, conversion
iso-fonctionnelle. Ni `lepton`, ni l'extension, ni le noyau ne sont modifiés.

**Cartes retenues par l'utilisateur (P3) : NUCLEO-F429ZI et NUCLEO-WL55JC1.** Les sources portent
aussi des essais sur STM32F746G-DISCO et SAMD21 Xplained Pro : ils sont hors décision, et ne sont
repris que si le PA-V19 le dit.

Deux limites tiennent au matériel : une carte se branche à la main, et une écriture flash ne
s'annule pas. **Aucune écriture flash sans l'autorisation du PA-V19, donnée pour la session.**

## Prérequis
- VIA-3, VIA-4 et VIA-5 terminées : scénarios de débogage et de l'espace généré sous QEMU ;
  scénarios simulés du choix de la sonde (VIA-4), auxquels ceux de cette étape se comparent. Si
  le PA-V9 a renvoyé ici les scénarios de choix de la sonde, ils s'écrivent dans cette étape.
- Sources, à lire en entier :
  - `doc/devenv/rapports/env-12-lot6.md` §10 (NUCLEO-F429ZI et NUCLEO-WL55JC1 : débogage, F8,
    `verify_image`) ;
  - `doc/espace-projet/rapports/ep-5-debogage.md` §6.1 (NUCLEO-F429ZI) et §6.3 (NUCLEO-WL55JC1) ;
    §6.2 (STM32F746G-DISCO) et §6.4 (SAMD21 Xplained Pro) : hors décision ;
  - `doc/espace-projet/rapports/ep-6-sondes.md` §6.2 (plusieurs sondes) ;
  - `doc/devenv/rapports/env-26-dbg4.md` §4 (registres des périphériques, vues RTOS ; quatre
    cartes, dont deux hors décision) et `doc/devenv/rapports/env-42-core-cm4.md` §4.3 (registres,
    NUCLEO-F429ZI) ;
  - `doc/devenv/rapports/env-9-r4.md` §5 (C1 à D2 : deux cartes branchées) et
    `doc/devenv/rapports/env-11-mac.md` §2bis (B1, B2 : flash et débogage).
- Skill `lepton-cibles` (cartes, sondes, `lepton probe`, flash, débogage) ; sondes et cartes :
  `doc/devenv/DEVENV-STATUS.md` §Emplacements.
- Rootstock d'essai portant les BSP des cartes essayées, construit (durée à prévoir).
- Branche `vscodium-interface-automate/via-9`, depuis `main`.

## Tâches

### 1. Inventaire, sans rien brancher ni écrire → PA-V19
Rapport `rapports/via-9-cartes.md` §1 : une ligne par essai sur carte des sources. Colonnes de
VIA-2, plus : carte ; sonde ; **écrit en flash** (oui, non) ; geste manuel indispensable
(brancher, alimenter, reset) ; classement :
- **converti** : le scénario fait les gestes dans VSCodium, la carte étant déjà branchée ;
- **converti en lecture seule** : sans écriture flash (`verify_image`, attache à une cible déjà
  programmée) ;
- **manuel** : reste un essai de l'utilisateur ; dire pourquoi ;
- **hors décision** : essai sur une carte autre que NUCLEO-F429ZI et NUCLEO-WL55JC1 ; à confirmer
  au PA-V19, sinon hors-plan.

Relever, par la skill `lepton-cibles`, les cartes et sondes réellement branchées
(`lepton probe list`), sans rien écrire.

**PA-V19** : l'utilisateur dit si NUCLEO-F429ZI et NUCLEO-WL55JC1 sont sur table et branchées ;
valide le classement ; dit si les essais « hors décision » des autres cartes sont repris ;
**accorde ou refuse l'écriture flash**, carte par carte, pour la session ; dit ce qu'un scénario
fait quand la carte attendue est absente (échec, ou « non joué » distinct de l'échec).

### 2. Conversion
Selon le PA-V19, un scénario par essai retenu :
- **précondition vérifiée en tête** : sonde attendue présente (`lepton probe list --json`,
  numéro de série) ; sinon le scénario s'arrête avec le résultat décidé au PA-V19, sans rien
  lancer ;
- débogage sur carte : lancement de l'espace généré, nommé « Déboguer <preset> (<carte>, OpenOCD,
  <sonde>) » quand la carte est dans le fichier de poste, « Déboguer <preset> (carte, OpenOCD,
  <sonde>) » sinon (`lepton/generate.py`, `launch_configurations` ; les rapports antérieurs à EP-5
  portent « (carte, OpenOCD) ») ; arrêt au point d'arrêt, onglet actif sous `trunk/` (F8), arrêt
  de la session ;
- choix de la sonde à plusieurs cartes : liste réelle, choix, numéro de série transmis au
  lancement ; comparaison avec le scénario simulé de VIA-4 ;
- registres des périphériques, si classés « converti » ;
- chaque scénario qui écrit en flash le dit en tête et cite l'autorisation du PA-V19.

### 3. Exécution
- Chaque scénario : trois exécutions ; verdicts et durées relevés.
- Après chaque scénario : aucun OpenOCD ni gdb de l'essai ne reste ; la sonde est libre
  (`lepton probe list`).
- État de chaque carte en fin d'étape consigné au rapport (binaire écrit, ou inchangé).

### 4. Rapport et PA-V20
`rapports/via-9-cartes.md` : inventaire mis à jour, verdicts, écarts avec les rapports d'origine,
essais restés manuels et pourquoi. **PA-V20** : rapport accepté ; fusion dans `main` et push
(PA-P).

## Critères de validation
- [ ] PA-V19 tranché avant tout lancement sur carte ; autorisation d'écriture flash consignée,
      carte par carte.
- [ ] Aucun scénario n'écrit en flash sur une carte non autorisée (journal d'OpenOCD à l'appui).
- [ ] Chaque scénario vérifie la présence de sa sonde avant tout geste.
- [ ] Carte débranchée : le scénario rend le résultat décidé au PA-V19, sans lancer OpenOCD.
- [ ] Chaque essai inventorié a un classement ; chaque essai « manuel » a sa raison.
- [ ] Aucun scénario sur une carte autre que NUCLEO-F429ZI et NUCLEO-WL55JC1 sans décision du
      PA-V19.
- [ ] `git diff --stat main -- lepton extension/src` : vide.
- [ ] Essai témoin faux de VIA-1 : toujours en échec.
- [ ] PA-V20 tranché et consigné.

## Pièges connus
- Plusieurs sondes branchées : sans numéro de série, OpenOCD prend la première. Toujours passer
  par le choix de la sonde de l'espace généré, jamais par un lancement sans sonde désignée.
- Un numéro de série faux arrête OpenOCD sans rien écrire (ENV-45) : c'est le comportement
  attendu d'un scénario de refus, pas un échec du socle.
- NUCLEO-F429ZI : reset matériel parfois bloqué au retour de la VM, levé par coupure
  d'alimentation (`doc/devenv/DEVENV-STATUS.md`, ENV-44) ; carte muette en Ethernet possible (D12
  du hors-plan d'ENV).
- Cortex-Debug écrit l'image par `load` de gdb, sans « verified » dans la console : la preuve du
  flash est `verify_image` (L6-10).
- Une carte passée à la VM n'est plus visible du Mac : relever `lepton probe list` au début de
  chaque session.
- Une suite avec cartes ne se lance pas sans l'utilisateur : la garder séparée de la suite sous
  QEMU (commande distincte).

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V19 et PA-V20, cartes essayées et leur état, journal,
« Prochaine action » (VIA-10). `HORS-PLAN.md` : essais restés manuels, cartes non essayées.
Passation `handoff/via-9.md`.
