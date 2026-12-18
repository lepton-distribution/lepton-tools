# VIA-4 — Conversion des essais de l'extension : ENV-64, ENV-69, espace-projet

Session du 2026-12-18, Mac (VSCodium 1.143.17232, Node v22.15.0, lepton 0.5.1, extension 0.6.1).

## 1. Inventaire (avant tout scénario)

Établi par lecture des sources de la fiche (`etapes/VIA-4-conversion-extension-env-ep.md`), d'`extension/src/`
(`commands.ts` `choisirSonde`, `watch.ts`, `batch.ts`), de `lepton/` (`probes.py`, `generate.py`, `poste.py`)
et du socle `essais-vscodium/`. Seules commandes lancées : lectures git de `<ROOTSTOCK>` et
`lepton probe list --json` réel (aucune sonde, code 0). **Rien n'a été joué dans VSCodium** : un classement
« converti » est une prévision.

Preuves : **J** journal de l'enveloppe, **I** instantané, **F** fenêtre, **S** canal « Lepton », **N**
notification (surimpression **et** centre de notifications, D44). **C** : converti ; **D** : doublon d'un
point déjà converti (cité) ; **K** : caduc ; **NC** : non convertible. Rootstocks : §1.8.

### 1.1 Bilan

| Classement | Points | Lesquels |
| --- | --- | --- |
| Converti | 24 | ENV-64 n° 2 à 10 ; ENV-69 n° 13, 15 ; EP-1 n° 25, 27 à 30 ; EP-7 n° 32, 33 ; EP-9 n° 35 à 37 ; ENV-53 n° 40 à 42 |
| Converti en partie (le reste caduc) | 1 | ENV-69 n° 14 (les deux `rmdir`) |
| Doublon (contre-épreuve, ou point couvert par un autre scénario) | 5 | ENV-69 n° 12 ; EP-1 n° 26 ; ENV-68 n° 31, 34 ; EP-10 n° 38 |
| Caduc ou hors champ | 3 | ENV-64 n° 1 (hors éditeur, `npm test`), n° 11 (O-1, lepton en ligne de commande, D32 corrigé) ; EP-9 n° 39 (H16, profil réel) |
| Non convertible ici : cartes, VIA-9 | 5 | EP-6 §6.2 tests 1 à 5 (n° 16 à 20) |
| Choix de la sonde simulé (fiche §2), sous réserve du PA-V9 | 4 | n° 21 à 24 |
| **Total** | **42** | **11 scénarios** prévus (§1.9), plus le témoin faux de VIA-1 |

### 1.2 ENV-64 (`doc/devenv/rapports/env-64-extension.md` §1, §5) — correction en 0.5.3, `.vsix` d'avant : 0.5.2 (c27fc54)

| N° | Point | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | D23, `d23.cjs` | Script Node hors de l'éditeur sur `lepton.js` | Formes du réglage résolues | — | **K / hors champ** : pas un essai de l'éditeur ; couvert par `npm test` (`test/lepton.test.ts`, 3 tests) | — |
| 2 | D23 (§5.1) | `lepton.path` = `~/lepton-tools-dev/essais/vscodium/…/lepton-journal.sh` (réglage d'essai du profil), ouverture | Tous les appels passent par l'enveloppe | J : `seed status --json` à l'ouverture ; garde de l'enveloppe (aucun appel hors journal) | C ; T2 : 0.5.2 (`~` non développé → « lepton introuvable ») | `env64/d23` |
| 3 | D31 (§5.2) | « Créer un fichier dans le greffon », chemin `~/…/trunk/<dir du BSP>/via4_d31.h` | `file add` code 0 ; fichier ouvert ; aucune boîte d'erreur ; regreffe F2 code 0 | J : `file add …`, `graft --path …` ; F : onglet `via4_d31.h` ; N : aucune erreur ; I : fichier dans le clone, lien | C ; T2 : 0.5.2 (ouvre `/~/…`) ; rootstock du socle suffit (BSP au lieu d'`env64lib`) | `env64/d31` |
| 4 | D24 U2 | Palette « seed replace » `env64lib` → depot2 | Aucun `graft --path` ; seule N « remplacer env64lib — terminé » | J : `seed replace …` ; compte `graft --path` = 0 ; N : pas d'avertissement « regreffe automatique » | C ; T2 : 0.5.2 (2 `graft --path` code 1, avertissement) | `env64/d24-extension` |
| 5 | D24 U3 | Palette « seed replace » → depot | idem | idem | C | idem |
| 6 | D24 U4 | Palette « retirer un greffon », `--purge` | Aucun `graft --path` ; N « retirer … — terminé » seule | idem ; I : clone retiré | C | idem |
| 7 | D24 T2 témoin | Terminal : fichier créé puis supprimé dans `scion/` | `graft --path <fichier>` code 0, deux fois ; aucune N | J ; N absente | C ; recoupe `lot6/a3`, gardé comme témoin de la suite | `env64/d24-terminal` |
| 8 | D24 T4 | Terminal : `scion graft-remove --purge` | `seed status --json` code 1 ; aucune N | J (présence, pas de compte) ; compte `graft --path` = 0 ; N absente | C | idem |
| 9 | D24 T4b | Terminal : `scion seed-clone` puis `scion graft --scion` | `seed status --json` ; aucune N | idem | C | idem |
| 10 | D24 T3 | Terminal : clone supprimé (`supprimer-essai.sh`) | `seed status --json` code 1 ; N « Clone de library-env64lib supprimé hors de lepton … » | J ; N (texte) | C | idem |
| 11 | O-1 (§5.4) | `seed remove --purge` refusé par scion | Graine à moitié modifiée | — | **K** : constat de lepton en ligne de commande, corrigé (D32, ENV-68) | — |

### 1.3 ENV-69 (`doc/devenv/rapports/env-69-extension.md` §1.2, §4) — correction en 0.5.4, `.vsix` d'avant : 0.5.3 (56cd33f)

| N° | Point | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- | --- |
| 12 | T3 avant (§1.2) | Comme n° 13, extension 0.5.3 | Aucun appel, aucune N (défaut D36) | — | **D** : c'est la contre-épreuve T2 du n° 13 | `env69/d36` |
| 13 | T3 (§4.1) | Terminal : `seed add env69lib file://…` ; puis clone supprimé | `seed status` ≈ 1,7 s après ; S « Observation de 6 greffon(s) » ; puis `seed status` code 1 et **une** N « Clone de library-env69lib supprimé … » | J ; S ; N (texte, une seule) | C ; T2 : 0.5.3 | `env69/d36` |
| 14 | Cas (§4.2, `cas.sh`) | 11 opérations au terminal : `seed remove` (déclaré sans clone) ; `rmdir` ; témoin créé puis supprimé ; `seed add` ; `seed replace` aller et retour ; `scion graft-remove --purge` ; `seed remove` (non greffé) ; `rmdir` ; `seed add` | Greffons observés 6→5→6→5→6 (S) ; `graft --path` code 0 ×2 pour le témoin ; aucun appel pour `seed remove` non greffé ; aucune N | J ; S « Observation de N greffon(s) » ; compte = 0 pour l'opération sans appel ; N absente | C en partie : les deux `rmdir` sont **K** (D42, lepton 0.5.1 retire lui-même le répertoire vide ; l'instantané le constate) | `env69/d36` |
| 15 | U4 (§4.3) | Palette « retirer un greffon » `--purge` | Une N « retirer env69lib — terminé » ; aucun `graft --path` ; S « Observation de 5 greffon(s) » | J ; compte `graft --path` = 0 ; S ; N | C ; recoupe le n° 6, preuve S en plus | `env69/d36` |

Pièges repris de la fiche : nombre et ordre des `seed status --json` jamais comptés ; `seed replace` attendu
jusqu'à la dernière ligne du journal.

### 1.4 Espace-projet — choix de la sonde (`doc/espace-projet/rapports/ep-6-sondes.md` §2.6, §6.2)

| N° | Point | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- | --- |
| 16 à 20 | §6.2 tests 1 à 5 | Lancements et tâches « flasher » avec cinq cartes, puis la NUCLEO-F429ZI seule | Arrêt sur `main`, `Verified OK` | — | **NC ici → VIA-9** (cartes, écriture flash) | — |
| 21 | Aucune sonde (§2.6 ; fiche §2) | Déclencheur (§1.10), liste simulée vide | N d'erreur « No ST-LINK probe connected: launch cancelled » ; rien de lancé | J : `probe list --json --sonde …` (simulé) ; N ; aucun OpenOCD (§1.10) | C sous réserve PA-V9. **Aucun essai manuel d'origine** : cas demandé par la fiche | `ep6/sonde` |
| 22 | Une sonde (test 4, simulé) | Liste simulée : une sonde `VIA4-FICTIF-1` | Aucune question ; OpenOCD reçoit `adapter serial VIA4-FICTIF-1` | J ; F : aucune liste ; journal d'OpenOCD factice | C sous réserve | idem |
| 23 | Plusieurs, « mémoriser » (test 3, simulé) | Liste simulée : trois sondes ; choix ; « Remember for nucleo-f429zi » ; nom proposé | `lepton probe set <carte> --bsp nucleo-f429zi --serie VIA4-FICTIF-2 --sonde stlink` ; espace régénéré ; lancement « (<carte>, OpenOCD, ST-LINK) » apparu | J : `probe set …` code 0 ; I : fichier de poste, espace ; F : lancement | C sous réserve | idem |
| 24 | Plusieurs, « cette fois seulement » (fiche §2) | idem, « This time only » | Aucun `probe set` ; OpenOCD reçoit le numéro choisi | compte `probe set` = 0 ; journal d'OpenOCD factice | C sous réserve | idem |

### 1.5 Espace-projet — greffon projet, trunk incohérent

`doc/espace-projet/rapports/ep-1-type-projet.md` §6.6 (correction du libellé en 0.5.5, `.vsix` d'avant : 0.5.4) ;
`ep-7-lepton.md` §6 ; `doc/devenv/rapports/env-68-lepton.md` §4.5.

| N° | Point | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- | --- |
| 25 | EP-1 `seedStatus` | Palette « seed status » | Rôle « projet », origine `depots/lepton-project/essai` | S | C ; complète `lot6/a1` (S) | `ep1/projet` |
| 26 | EP-1 vue Architecture | Vue | Greffon projet listé | — | **D** `lot6/a2` (5 greffons dont le projet) | — |
| 27 | EP-1 dossier de l'espace | Explorateur | Dossier « git · essai » | F | C | `ep1/projet` |
| 28 | EP-1 `seedMkconfImport` | Préparation d'EP-7 (`ep-7-lepton/audit.sh`, `XMLOUT` : XML du projet retiré, graine hors du projet) ; import de `~/lepton/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml` (chemin en `~`, D29) | XML, `.boot`, `.init` copiés dans le projet ; regreffe F2 `graft --path` ; N « … — terminé » | J : `seed mkconf import ~/…`, `graft --path` ; I ; N | C ; `<ROOTSTOCK>` lu seulement | `ep1/import` |
| 31 | ENV-68 D29 | Même geste (chemin `~`) | Avant : N d'erreur « trunk incohérent après l'opération » | — | **D** du n° 28 pour le chemin `~` ; le message d'erreur est **K** (ordre des essais fautif, O-1 devenu D41) | `ep1/import` |
| 29 | EP-1 `generate` | Palette « generate » | `LEPTON_MKCONF` = XML du projet ; rappel de commit du greffon projet | J ; S (rappel) ; I : presets | C | `ep1/import` |
| 30 | EP-1 libellé (PA-E3) | Palette, filtre « mklepton » | « import a reference mklepton XML into the project scion » | F | C ; T2 : 0.5.4 (« … into the seed ») | `ep1/projet` |
| 32 | EP-7 (1) | Trunk incohérent (`ep7lib` sans clone) ; import du même XML | N d'avertissement « opération faite ; trunk déjà incohérent avant elle » + 3 liens + action `lepton seed remove ep7lib` ; code 1 ; seconde N de la regreffe F2, même avis ; dans S, l'avis **après** les lignes de stdout (c5937ed) | J : codes 1 ; N ×2 ; S (ordre) ; I : fichiers dans le projet, 3 liens cassés, aucun nouveau | C ; T2 non applicable (correction dans lepton) : geste omis | `ep7/incoherent` |
| 33 | EP-7 (2), D42 | Palette « retirer un greffon » `library-ep7lib` (`--purge` ajouté) | N « … — terminé » ; `depots/lepton/library-ep7lib` absent ; 0 lien cassé | J ; N ; I | C | `ep7/incoherent` |
| 34 | ENV-68 D37 | Même geste | « terminé » ; répertoire vide restant | — | **D** du n° 33 ; « répertoire vide restant » **K** (D42) | — |

### 1.6 Espace-projet — `lepton.probeSerial` (H14 : `ep-9-outillage.md` §4 ; `ep-10-debian.md` §3)

| N° | Point | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- | --- |
| 35 | Éditeur des Paramètres | Recherche `lepton.probeSerial` dans les onglets *User*, *Workspace*, *Folder* | Proposé avec son libellé dans *User* et *Workspace*, pas *Folder* | F (libellé anglais de `package.nls.json`) | C | `ep9/h14` |
| 36 | Motif | `a b` dans *Workspace* | Message « Serial number without spaces… » (texte de `package.nls.json`) | F | C | idem |
| 37 | Conservation | `VIA4-FICTIF-0` dans *Workspace*, puis palette « generate » | Réglage conservé ; chaque `adapter serial ${input:…}` devient `adapter serial VIA4-FICTIF-0` ; plus aucun `lepton.choisirSonde` ; réglage utilisateur absent | J : `generate` ; I : espace (lignes comptées dans le fichier, pas un nombre fixe : 20 en EP-9 venaient de 10 configurations) | C ; rootstock « carte » (§1.8) ; c'est le geste essayé, pas un réglage d'essai | idem |
| 38 | EP-10 §3 | Même essai sur la VM | idem | — | **D** du n° 37 ; preuve Debian en VIA-10 | — |
| 39 | EP-9 H16 | Ancien répertoire de l'extension dans le profil réel | — | — | **K / NC** : profil réel et installation (comme H8) | — |

### 1.7 ENV-53 §5.3 (`doc/devenv/rapports/env-53-debian.md` ; consigne `doc/devenv/consignes/env-53-debian.md` §9.3)

| N° | Point | Geste | Constat attendu | Preuve proposée | Classement | Scénario |
| --- | --- | --- | --- | --- | --- | --- |
| 40 | Ajout | Palette « ajouter un greffon » : `stm32f7xx`, famille, origine `file://` de `<ROOTSTOCK>` (et non GitHub) | N « add stm32f7xx — done » sans ligne `scion:` ; S : 3 lignes `scion: ` (déclaré, P-G6, greffe partielle) | N ; S | C sous réserve des clones tiers F7 (§1.8) ; le nombre de feuilles n'est pas exigé | `env53/relais` |
| 41 | Retrait | Palette « retirer », « conserver le clone » | N « … — terminé » ; S : 3 lignes `scion: ` (P-P6 comprise) | N ; S | C | idem |
| 42 | Échec | Palette « ajouter » `absent`, origine `file://` inexistante | N d'erreur « échec (code 2) … → corriger la cause … », **sans** ligne `scion:` ; S : 2 lignes `scion: ` | N (texte) ; S ; J : code 2 | C ; sans réseau | idem |

Le répertoire vide `library-absent` laissé après l'échec (constat d'ENV-53) n'est pas exigé : l'instantané dira
s'il reste avec lepton 0.5.1.

### 1.8 Rootstocks d'essai (T6)

Les rootstocks d'origine (`essais/env-11/qemu`, `env-64-essai`, `env-69-essai`, `ep-7/…`, `ep-9/rs`, copie de
`$P` d'ENV-53) n'existent plus ou ont l'ancien format. Tous se reconstruisent depuis le modèle du socle
(`socle/rootstock.mjs`), dans `preparer`, avant l'ouverture de VSCodium :

| Rootstock | Construction | Points |
| --- | --- | --- |
| **R0** modèle du socle | tel quel | 2, 3, 25, 27 à 31 |
| **R1** + bibliothèque d'essai | `lepton scion new <lib> --type bibliotheque --repo <scénario>/depot --no-seed --no-cmake` (forme ENV-64, ENV-69, EP-7), `depot2` = clone + un en-tête ; `seed add file://…` | 4 à 10, 13 à 15 |
| **R2** trunk incohérent | R1, clone supprimé par `supprimer-essai.sh` ; préparation `XMLOUT` d'EP-7 (`git rm` du XML du projet, `scion graft --scion`, `mklepton_xml` déplacé) | 32, 33 |
| **R3** « carte » | modèle à BSP `nucleo-f429zi` (famille `stm32f4xx`) : noyau, famille et BSP clonés de `<ROOTSTOCK>` en `file://`. **Les tiers** (`stm32f4xx-hal-driver` v1.8.5, `cmsis-device-f4` 3c77349) ont des origines GitHub (`.scion.sources.list` de la famille). Proposition : les rediriger vers les clones de `<ROOTSTOCK>/depots/tiers/` par `url.<…>.insteadOf` passé en variables `GIT_CONFIG_COUNT/KEY/VALUE` à la seule création du modèle (rien d'écrit dans la configuration git réelle). Non éprouvé : clones partiels possibles ; repli : clonage réseau, une fois par exécution. Configuration `carte` **construite** pour le choix de la sonde (toolchain ARM, skill `lepton-cibles`, quelques minutes par exécution) | 21 à 24, 35 à 37 |
| **R4** famille F7 | R0 + même redirection pour `cmsis-device-f7`, `stm32f7xx-hal-driver` | 40, 41 |

### 1.9 Scénarios prévus (11)

`env64/d23`, `env64/d31`, `env64/d24-extension`, `env64/d24-terminal`, `env69/d36`, `ep1/projet`, `ep1/import`,
`ep7/incoherent`, `ep9/h14`, `env53/relais`, `ep6/sonde` (4 cas en étapes ; ou 4 scénarios, selon le PA-V9). Le témoin
faux de VIA-1 reste inchangé.

### 1.10 Gestes hors de VSCodium, absences, choix de la sonde

**Gestes au terminal** (n° 7 à 10, 13, 14 ; préparations R1 à R4) : commande du scénario (`c.lepton`,
`c.terminal`), hors du journal de l'enveloppe ; le constat reste J, S, N et I. Suppression d'un clone :
`supprimer-essai.sh` (via `c.terminal`), jamais `rm` ; le hook refuse `depots/tiers/`, non touché ici.

**Absences** (n° 4 à 10, 13 à 15 : « aucun `graft --path` », « aucune notification », « aucun appel »).
- Chaîne la plus longue entre un geste et un appel de l'extension : événement de l'observateur, puis
  regroupement (`watch.ts` : `autoGraft.delay` 1000 ms par défaut, liste greffée 1000 ms, suppressions du
  trunk 500 ms, adoptions 300 ms), puis file (`SerialQueue`, visible au journal comme appel en cours).
  Mesures : 1,8 à 2,1 s après la fin d'une commande (ENV-64, 0.5.2, U2 à U4), 1,1 à 1,7 s (ENV-69).
- Le socle juge une absence après `appelsFinis` : aucun appel en cours et aucune ligne nouvelle pendant
  `CALME` = 3 s. Un événement tardif (2,9 s) suivi d'un regroupement de 1 s échapperait à cette fenêtre.
- **Proposition** : option d'étape `absence: 5000` (pause de 5 s après le geste, avant `appelsFinis`), soit
  plus de deux fois la chaîne mesurée la plus longue ; puis `CALME`. Durée totale observée ≥ 8 s. La
  contre-épreuve à l'ancien `.vsix` (0.5.2 pour D24, 0.5.3 pour D36) montre que l'appel fautif tombe dans
  la fenêtre ; à défaut, geste fautif (`remplacer`).
- Notification absente : lue dans la surimpression **et** dans le centre de notifications (D44). Le socle
  n'a qu'un lecteur de surimpression (`socle/fenetre.mjs` `notification`) : un lecteur du centre est à
  ajouter.

**Choix de la sonde.**
- Déclenchement : `lepton.choisirSonde` est masquée de la palette (`package.json`, `when: false`) et
  appelée par les `inputs` (`type: command`, `args: {bsp, sonde}`) que `lepton generate` écrit pour une
  configuration `carte` sans carte au fichier de poste (`generate.py` `board_targets`). Deux voies : le
  lancement « Déboguer <preset> (carte, OpenOCD, ST-LINK) » (F5, Cortex-Debug, construction préalable),
  ou la tâche « lepton : flasher <preset> (ST-LINK) » (palette *Tasks: Run Task*, dépend de la
  construction). **Proposition : la tâche**, sans Cortex-Debug ni gdb ; le lancement en un cas seulement
  (« une sonde ») pour suivre le test 4 d'EP-6. Ordre entre la résolution de `${input:…}` et la tâche
  préalable (construction) : non établi, à relever à la mise au point.
- Simulation de `lepton probe list` : la liste réelle vient d'`ioreg` (`probes.py` `connected`), sans point
  d'entrée dans lepton. **Proposition** : l'enveloppe du scénario répond elle-même à `probe list` quand un
  fichier `sondes-simulees.json` est posé à côté d'elle (contenu écrit par l'étape, forme exacte de
  `probe_list --json` : `sondes`, `absentes`, `carte`, `bsp`) ; la ligne du journal porte `simulé`. Tout
  autre appel, `probe set` compris, va au vrai lepton : avec `--serie` donné, `probe set` n'interroge pas
  l'USB et écrit le fichier de poste **du rootstock d'essai** (`sys/user/essai/lepton-poste.json`), puis
  régénère l'espace.
- Ce que la simulation ne prouve pas (VIA-9) : la lecture d'`ioreg`, le filtre `--sonde` de lepton, la carte
  associée par le vrai fichier de poste, OpenOCD atteignant une sonde, la session de débogage, l'écriture.
- Après le choix d'un numéro fictif, sans sonde branchée (lecture du code, non exécuté) : la tâche
  « flasher » lance `openocd -f … -c "adapter serial VIA4-FICTIF-n" -c "program <elf> verify reset exit"` ;
  le lancement fait démarrer OpenOCD par Cortex-Debug avec la même commande `adapter serial`. Sans sonde
  du numéro, OpenOCD échoue à l'`init`, avant toute écriture. Une **vraie** sonde branchée d'un autre
  numéro est aussi refusée par `adapter serial` ; une sonde du même numéro est impossible (numéros fictifs).
- **Garde proposée** (trois barrières, en tête de chaque scénario de sonde) :
  1. le vrai `lepton probe list --json` (hors enveloppe) rend `sondes: []`, sinon arrêt avant toute
     ouverture (code 2) ;
  2. numéros simulés `VIA4-FICTIF-<n>`, comparés aux sondes de `doc/devenv/DEVENV-STATUS.md`
     §Emplacements (24 chiffres hexadécimaux pour les ST-LINK) : jamais égaux ;
  3. **OpenOCD factice** : l'outil `openocd` du fichier de poste du rootstock d'essai (ou le réglage
     `lepton.poste.openocd` qui en découle) pointe sur un script du scénario qui note ses arguments et rend
     1 sans ouvrir l'USB. Aucun vrai OpenOCD ne peut alors partir ; son journal donne la preuve du numéro
     transmis. Après le scénario, le relevé des processus (`socle/processus.mjs`) ne doit montrer aucun
     `openocd`.
