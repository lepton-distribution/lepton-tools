# Étape VIA-4 — Conversion des essais de l'extension : ENV-64, ENV-69, espace-projet

## Contexte
Après ENV-12, l'extension a été corrigée et étendue dans des étapes dont la validation est restée
manuelle : ENV-64 (D23, D31, D24), ENV-69 (D36), puis le chantier espace-projet (greffon projet,
choix de la sonde, trunk déjà incohérent, réglage `lepton.probeSerial`). Cette étape convertit ces
essais en scénarios sur le socle. Archétype : infrastructure, conversion iso-fonctionnelle.
L'extension n'est pas modifiée. Les essais qui portent sur l'espace généré sont l'objet de VIA-5 ;
ceux qui demandent une carte, de VIA-9.

## Prérequis
- VIA-2 terminée : lire `rapports/via-2-conversion.md` (classement, scénarios existants).
- Sources, à lire en entier :
  - `doc/devenv/rapports/env-64-extension.md` §1 (audit), §5 (contrôles) et ses pièces
    `env-64-extension/` ;
  - `doc/devenv/rapports/env-69-extension.md` §4 et ses pièces `env-69-extension/` (`cas.sh`,
    `t3-avant`, `t3-apres`, `u4`) ;
  - `doc/espace-projet/rapports/ep-1-type-projet.md` §6.6 ;
  - `doc/espace-projet/rapports/ep-6-sondes.md` §6.2 ;
  - `doc/espace-projet/rapports/ep-7-lepton.md` §6 ;
  - `doc/espace-projet/rapports/ep-9-outillage.md` §4 (H14 : `lepton.probeSerial` dans l'éditeur des
    Paramètres, motif, conservation par `lepton generate`) et
    `doc/espace-projet/rapports/ep-10-debian.md` §3 (même essai sur la VM) ;
  - `doc/devenv/rapports/env-53-debian.md` §5.3 (relais des messages de scion dans le canal
    « Lepton » et les notifications) ;
  - `doc/devenv/rapports/env-68-lepton.md` §4.5 (D29, D37 : saisie d'un chemin `~`, retrait d'un
    greffon sans clone).
- Branche `vscodium-interface-automate/via-4`, depuis `main`.

## Tâches

### 1. Inventaire, sans rien écrire d'autre → PA-V9
Rapport `rapports/via-4-conversion.md` §1 : une ligne par essai des sources, mêmes colonnes et
même classement qu'en VIA-2 (converti, caduc, non convertible ; T6). Relever en plus :
- les essais dont un geste se fait hors de VSCodium (ENV-69 : opérations de graine au terminal,
  clone supprimé à la main) : le geste reste une commande du scénario, le constat reste dans la
  fenêtre et dans le journal ;
- les essais qui attendent une **absence** (« aucune notification », « aucun appel ») : dire
  pendant combien de temps l'absence est observée et pourquoi ce délai suffit (regroupements de
  `extension/src/watch.ts`) ;
- le choix de la sonde (`lepton.choisirSonde`) : il lit `lepton probe list --json`. Sans carte,
  la liste des sondes se simule dans l'enveloppe de `lepton` (zéro, une, plusieurs sondes) ;
  proposer la forme de cette simulation et ce qu'elle ne prouve pas (VIA-9) ;
- **comment cette commande se déclenche** : elle est masquée de la palette (`commandPalette`,
  `when: false`) et n'est appelée que par les `inputs` des lancements « carte » et des tâches
  « flasher » que `lepton generate` écrit pour une configuration sans carte déclarée
  (`lepton/generate.py`). Un lancement « carte » construit puis lance OpenOCD, et Cortex-Debug
  écrit l'image ; une tâche « flasher » fait `program … verify reset exit`. **L'écriture flash
  n'est autorisée qu'au PA-V19** : relever ce qui se passe après le choix de la sonde quand le
  numéro de série est fictif et qu'aucune sonde n'est branchée, et proposer la garde ;
- le rootstock d'essai de chaque source (bibliothèque d'essai d'ENV-69, greffon projet, trunk
  incohérent d'EP-7) et s'il se reconstruit à partir du rootstock du socle.

**PA-V9** : l'utilisateur valide le classement, les rootstocks d'essai, le sort des points
caducs, et pour le choix de la sonde : le déclenchement retenu, la simulation de
`lepton probe list`, la garde contre l'écriture flash. À défaut de garde acceptée, les scénarios
de choix de la sonde passent à VIA-9.

### 2. Conversion
Un scénario par essai retenu, dans l'ordre des sources. Pour chacun : sa source en tête ; les
gestes de l'essai d'origine ; une preuve par constat (forme du PA-V3) ; le critère d'équivalence
du PA-V3 (T2), s'il s'applique. Pour D24, D36 et D23, le `.vsix` d'avant la correction existe
dans l'historique (0.5.2 pour D23 et D24, 0.5.3 pour D36) : candidats au critère T2.

Choix de la sonde, par l'enveloppe simulée, selon le PA-V9. Garde, en tête de chaque scénario :
- le **vrai** `lepton probe list --json` (hors enveloppe) ne rend aucune sonde ; sinon le scénario
  s'arrête sans rien lancer ;
- les numéros de série simulés sont fictifs : aucun n'est celui d'une sonde de
  `doc/devenv/DEVENV-STATUS.md` §Emplacements ;
- le rootstock d'essai porte une configuration `carte` construite (skill `lepton-cibles`, durée à
  prévoir), sans quoi la tâche préalable du lancement masque le constat.

Cas :
- aucune sonde : message d'erreur, lancement annulé ;
- une sonde : aucune question ;
- plusieurs : liste, choix, puis « mémoriser » ou « cette fois seulement » ; l'appel
  `lepton probe set` et ses arguments au journal.

### 3. Exécution et écarts
Comme en VIA-2 : trois exécutions par scénario ; suite jouée dans les deux ordres, scénarios de
VIA-2 compris ; tout écart avec le constat d'origine expliqué, rien corrigé dans `extension/`.

### 4. Rapport et PA-V10
`rapports/via-4-conversion.md` : inventaire mis à jour, verdicts, écarts, durée de la suite
entière. **PA-V10** : rapport accepté ; suite de chaque écart ; fusion dans `main` et push (PA-P).

## Critères de validation
- [ ] PA-V9 tranché avant le premier scénario.
- [ ] Chaque essai des sources a une ligne d'inventaire et un classement.
- [ ] Chaque essai « converti » a un scénario qui cite sa source ; verdict identique sur trois
      exécutions.
- [ ] Chaque scénario d'absence dit son délai d'observation.
- [ ] Les scénarios de choix de la sonde disent en tête qu'ils simulent `lepton probe list`.
- [ ] **Aucune écriture flash, aucun OpenOCD atteignant une sonde réelle** : chaque scénario de
      choix de la sonde vérifie d'abord que le vrai `lepton probe list` est vide.
- [ ] Aucun verdict « enveloppe contournée » : « mémoriser » appelle `lepton probe set`, qui
      régénère l'espace ; les appels suivants restent au journal.
- [ ] Relevé du profil réel (ORCHESTRATION §1) identique avant et après.
- [ ] Suite entière (VIA-2 et VIA-4) dans les deux ordres : mêmes verdicts.
- [ ] `git diff --stat main -- extension/src` : vide.
- [ ] Essai témoin faux de VIA-1 : toujours en échec.
- [ ] PA-V10 tranché et consigné.

## Pièges connus
- D44 : une notification peut n'être visible que dans le centre de notifications, sans
  surimpression ; elle a d'abord été relevée absente à tort. Un constat « notification affichée »
  lit la surimpression **et** le centre de notifications, et dit où il l'a trouvée.
- Un clone supprimé à la main dans un rootstock d'essai : par `scripts/supprimer-essai.sh` ou par
  une commande du scénario selon le PA-V3 (T1) ; le hook refuse `depots/tiers/`.
- `seed replace` dégreffe puis regreffe : la liste greffée change deux fois ; l'extension regroupe
  (1 000 ms). Attendre la dernière ligne attendue du journal.
- Le nombre et l'ordre des `seed status --json` varient d'une exécution à l'autre (l'extension en
  lance d'elle-même autour des actions, et les regroupe) : constater leur présence, jamais un compte
  exact ni un rang.
- Les pièces d'ENV-64 et d'ENV-69 portent des chemins absolus du Mac et d'essais supprimés depuis :
  elles servent de modèle, pas d'entrée.
- `lepton.probeSerial` (EP-10 §3) se constate dans l'éditeur des Paramètres : repère textuel dans
  la langue retenue au PA-V3.
- Un essai qui demandait une carte ne se « convertit » pas par simulation sans le dire : il reste
  à VIA-9.
- Une carte restée branchée pendant un scénario « simulé » : le lancement ou la tâche « flasher »
  qui porte le choix de la sonde peut l'atteindre. La garde de tête n'est pas facultative.
- `lepton probe set` et `seed config add/remove` régénèrent l'espace : un réglage d'essai posé
  dans l'espace y est effacé (réglages d'essai dans le profil, PA-V3).

## À la fin de l'étape
`STATUS.md` : statut, branche, décisions PA-V9 et PA-V10, nombre de scénarios, journal,
« Prochaine action ». `HORS-PLAN.md` : points caducs abandonnés, non convertibles, écarts écartés.
Passation `handoff/via-4.md`.
