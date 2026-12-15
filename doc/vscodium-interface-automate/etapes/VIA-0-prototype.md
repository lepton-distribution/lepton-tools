# Étape VIA-0 — Prototype : un point de grille rejoué par Playwright attaché à VSCodium

## Contexte
Le plan repose sur une direction validée dans son principe (P1) mais jamais exécutée : des
scénarios écrits en scripts, qui pilotent la fenêtre réelle de VSCodium par Playwright attaché à
son port de débogage, avec un verdict calculé (`CADRAGE.md` §6.1 à §6.3). L'étape la met à
l'épreuve sur un seul point de grille, rejoué dix fois, et répond aux cinq points de
`CADRAGE.md` §6.7. Archétype : infrastructure, levée de risque. **Aucun fichier du dépôt n'est
modifié hors de `doc/vscodium-interface-automate/`** : ni `extension/`, ni `scripts/`, ni
`tests/`. Les scripts du prototype sont des pièces du rapport, pas le socle (VIA-1).

## Prérequis
- PA-V0 clos : plan commité et fusionné dans `main`.
- Versions de départ : `STATUS.md` §Versions. Mac seulement ; Debian : T12, au PA-V2.
- Extension Lepton installée depuis `extension/dist/lepton-0.6.1.vsix` (dans le profil d'essai,
  tâche 2).
- Node du Mac (nvm, `STATUS.md` §Versions) ; accès au registre npm pour `playwright-core`.
- Instruments à reprendre tels quels : `doc/devenv/rapports/env-69-extension/lepton-horodate.sh`
  et `instantane.py` (`CADRAGE.md` §2.4).
- Point de grille : A4 de `doc/devenv/rapports/env-12-lot6.md` §9 (F3 : fichier créé dans le
  trunk par l'explorateur, déplacé dans le clone, lien à sa place).
- Branche `vscodium-interface-automate/via-0`, depuis `main` (rapport seulement).

## Tâches

### 1. Relevés, puis PA-V1
**Sans rien installer, télécharger ni lancer** (ni `npm`, ni `npx`, ni VSCodium) :
- Exécutable Electron de VSCodium sur le Mac : `/Applications/VSCodium.app/Contents/MacOS/VSCodium`
  (`doc/devenv/rapports/env-66-mac.md` ; présence relevée le 2026-12-15). Le lanceur `Contents/Resources/app/bin/codium`
  n'est pas l'exécutable (pièges).
- Version de `playwright-core` : dernière publiée dont `engines` admet Node v20.19.2 (VM) et
  v22.15.0 (Mac) ; `npm view playwright-core version engines` (lecture du registre).
- Rootstock d'essai : un rootstock neuf à graine de projet par `lepton seed new`, selon la forme
  de `scripts/bout-en-bout.sh` (l. 62 à 65), sans construction ; ou un rootstock d'essai existant
  (état à relever). `lepton seed new` n'écrit pas l'espace de travail : `lepton generate -C
  <rootstock>` ensuite, dont le besoin sans `build/` est à relever. Répertoire du trunk où `lepton file owner <chemin> --json` rend
  `status: owned` : l'essai A4 ne doit ouvrir aucune liste de choix.
- Node vu par la session : `command -v node` et `node --version`. Deux Node sur le Mac : celui de
  nvm (v22.15.0, attendu) et `/usr/local/bin/node` (v24.13.1, non utilisé).
- Résolution de `playwright-core` : un script rangé dans `rapports/via-0-prototype/` ne trouve pas
  un paquet installé sous `essais/via-0/` (Node cherche `node_modules` à partir du répertoire du
  script). Proposer une forme : script exécuté depuis `essais/via-0/` puis copié au rapport, ou
  chemin du paquet donné explicitement.
- Profil réel : relevé de départ (ORCHESTRATION §1).
- Clones de `<ROOTSTOCK>` qui seront lus : tête et `git status --porcelain` de chacun (forme
  d'`etat_ref` de `scripts/bout-en-bout.sh`). Ne pas supposer que `<ROOTSTOCK>` est lui-même un
  dépôt git.

**PA-V1** : présenter la version de `playwright-core`, le répertoire d'installation
(`~/lepton-tools-dev/essais/via-0/`, hors du dépôt), la façon dont le script trouve ce paquet, le
rootstock d'essai, l'exécutable, le port ;
la conduite du témoin faux (tâche 5) et de son rootstock (T1) ; la lecture ou non du fusible
Electron `nodeCliInspect` (elle ne sert qu'à la variante `_electron.launch`, que P1 ne retient
pas), et dans ce cas le paquet et sa version exacte. Attendre l'accord avant toute installation
et toute exécution.

### 2. Montage
Sous `~/lepton-tools-dev/essais/via-0/` :
- profil d'essai : un répertoire pour `--user-data-dir`, un pour `--extensions-dir` ; les deux
  options passées **littéralement** à chaque appel (pièges) ;
- `lepton-0.6.1.vsix` installé dans ce profil, par le lanceur (cette commande rend la main une fois
  l'installation faite), les deux options écrites en toutes lettres : `…/bin/codium
  --user-data-dir <profil>/donnees --extensions-dir <profil>/extensions --install-extension
  <LEPTON_TOOLS>/extension/dist/lepton-0.6.1.vsix --force` ; contrôle : extension présente dans le
  répertoire d'essai, profil réel inchangé ;
- rootstock d'essai du PA-V1, créé, puis espace de travail écrit par `lepton generate` ;
- enveloppe : copie de `lepton-horodate.sh` dont le journal et le chemin de `lepton` sont ceux de
  l'essai ;
- **réglages d'essai dans `User/settings.json` du profil d'essai**, jamais dans l'espace de
  travail : `lepton.path` sur l'enveloppe. `lepton generate` réécrit les réglages de l'espace
  (`lepton/generate.py`, `workspace_settings`) : un `lepton.path` posé dans l'espace disparaît à
  la première régénération, et l'enveloppe est contournée sans signal ;
- `playwright-core` installé par `npm` dans ce répertoire, version exacte.

### 3. Scénario A4
Un script Node, rangé dans `rapports/via-0-prototype/` :
1. instantané du rootstock (`instantane.py`) ;
2. lancement de l'exécutable Electron : profil d'essai, `--remote-debugging-port=<port>`,
   `--disable-workspace-trust`, espace de l'essai ;
3. attache de Playwright ; attente de la fenêtre et de l'activation de l'extension (ligne
   « seed status --json » du journal de l'enveloppe) ;
4. dans l'explorateur, **par un geste dans la fenêtre** : sélection du répertoire choisi au
   PA-V1, puis bouton « Nouveau fichier… » de la barre de l'explorateur, saisie du nom,
   validation. Pas de menu contextuel ici : il dépend de T9, objet de la tâche 6 ;
5. attente, bornée par un délai, des deux lignes du journal : `file owner … --json`, puis
   `file add … --adopt`, code 0 ;
6. second instantané ; capture d'écran ; fermeture de VSCodium.

Verdict, calculé par le script : lignes attendues présentes dans le journal ; écart des
instantanés = un fichier de plus dans le clone, un lien de plus dans le trunk, et la ligne `d` du
répertoire du clone qui reçoit le fichier (`instantane.py` relève la liste des entrées de chaque
répertoire hors du trunk) ; rien d'autre. Une autre ligne changée est expliquée au rapport avant
d'être admise dans l'attendu.

### 4. Dix rejeux
Dix exécutions du scénario A4, rootstock remis à l'état de départ entre deux (procédure à écrire
au rapport). Relever pour chacune : verdict, durée, cause de tout échec.

### 5. Témoin faux, en dernier
Après les dix rejeux, selon le PA-V1 : le même script avec `lepton.redirectTrunkCreations` à
`false` dans `User/settings.json` du profil d'essai. Le verdict doit être un échec ; un témoin qui
passe invalide le prototype. **Le témoin laisse un fichier régulier dans le trunk** : la session
ne peut pas le retirer (hook, `scripts/supprimer-essai.sh` refuse `*/trunk/*`) et il bloque la
regreffe. Parade : le témoin se joue sur un rootstock d'essai qui lui est propre, supprimé en
entier par `scripts/supprimer-essai.sh` ; ou l'utilisateur déplace le fichier hors du trunk
(`doc/espace-projet/etapes/EP-0-essai-vscodium-lien.md`, tâche 4).

### 6. Autres réponses du §6.7
- Palette : ouvrir « Lepton : … état de la graine », lire le canal « Lepton » ou le journal.
- Vue « Architecture » : l'ouvrir, lire le libellé des nœuds de premier niveau.
- Menu contextuel de l'explorateur et d'un nœud de la vue : présent dans le contenu de la
  fenêtre, ou dessiné par le système (T9). S'il est dessiné par le système, chercher si un
  réglage de VSCodium 1.135 le ramène dans la fenêtre, et l'essayer dans le profil d'essai.
- Langue de l'interface dans le profil d'essai (pièges).
- Perte de focus : palette ouverte, une autre application passée au premier plan ; la palette se
  ferme-t-elle, et le scénario échoue-t-il ? Supposition de la relecture, à observer : elle dit si
  le poste reste utilisable pendant une suite.

### 7. Rapport et PA-V2
`rapports/via-0-prototype.md` : une réponse par point du §6.7 (prouvé, infirmé, non conclu),
avec sa preuve ; table des dix rejeux ; scripts et journaux dans `rapports/via-0-prototype/`. Les
points 2 et 5 du §6.7 restent « non conclu » pour Debian : le dire.

**PA-V2** : l'utilisateur tranche : §6.1 à §6.3 maintenues ou révisées ; effets sur VIA-1 à
VIA-5, VIA-8, VIA-9 ; T9 ; **A4 rejoué sur la VM avant VIA-2, ou preuve Debian laissée à VIA-10
(T12)** ; révision du plan s'il y a lieu ; sort de `essais/via-0/` (`scripts/supprimer-essai.sh`) ;
fusion de `vscodium-interface-automate/via-0` dans `main` et push (PA-P).

## Critères de validation
- [ ] PA-V1 tranché avant toute installation ; PA-V2 tranché ; les deux consignés dans
      `STATUS.md` §Décisions.
- [ ] `git diff --stat main -- . ':!doc/vscodium-interface-automate'` : vide.
- [ ] Relevé du profil réel (ORCHESTRATION §1) identique avant et après l'étape.
- [ ] Dix rejeux relevés ; tout verdict différent des autres est expliqué.
- [ ] Le témoin faux échoue ; son rootstock est supprimé, ou le fichier resté est consigné.
- [ ] Chaque point de `CADRAGE.md` §6.7 a une réponse appuyée d'une preuve, ou « non conclu »
      avec la raison.
- [ ] Clones de `<ROOTSTOCK>` lus par l'étape : tête et `git status --porcelain` identiques au
      relevé de la tâche 1.

## Pièges connus
- Le lanceur `codium` démarre l'éditeur en arrière-plan et rend 0 aussitôt : un script qui attend
  sa fin croit l'essai terminé. Lancer l'exécutable Electron.
- zsh ne découpe pas une variable non citée : des options de profil passées par `$O` sont
  ignorées et le profil réel est visé (`doc/espace-projet/rapports/ep-9-outillage.md` §0).
- Perdre `--user-data-dir` seul écrit dans les réglages réels sans toucher
  `~/.vscode-oss/extensions` : le relevé du profil réel couvre les deux moitiés.
- La locale de VSCodium est dans `~/.vscode-oss/argv.json`, hors de `--user-data-dir`, et le pack
  de langue est une extension : dans un profil d'essai sans ce pack, l'interface peut être en
  anglais. Relever la langue avant d'écrire un repère textuel.
- Une fenêtre VSCodium du profil réel ouverte pendant l'essai : vérifier que le script s'attache
  à l'instance d'essai (port, titre de la fenêtre).
- Le port de débogage donne le contrôle de l'éditeur à tout processus local : instance d'essai
  seulement, fermée en fin de script.
- Le hook `proteger-trunk.py` protège le `trunk/` de tout rootstock, essais compris : un refus
  signale une erreur de chemin, ne pas le contourner.
- Attendre une ligne du journal, jamais une durée : la redirection F3 est regroupée (300 ms), la
  regreffe automatique aussi (réglage `lepton.autoGraft.delay`).
- Résultat valable pour macOS seulement.

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V1 et PA-V2, version de `playwright-core`,
exécutable du Mac (§Emplacements), journal, « Prochaine action » (VIA-1, essai sur la VM, ou
révision du plan). `HORS-PLAN.md` : tout point écarté. Passation `handoff/via-0.md`.
