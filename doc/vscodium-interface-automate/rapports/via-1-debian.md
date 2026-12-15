# VIA-1 — A4 et grille `socle` sur la VM Debian (RVIA1-1)

Session VM du 2026-12-15, consigne `consignes/via-1-debian.md` (4aef6c3). Pièces : `via-1-debian/`.

**Résultat : succès au second passage (`RVIA1-2`, socle corrigé) : C3 à C5 tenus, voir §8.**

**Premier passage (`RVIA1-1`, §1 à §7) : échec. C3 et C4 ne sont pas tenus.**
Les treize scénarios (dix A4, trois `socle`) s'arrêtent en « erreur » au même endroit, avant leur premier geste. Cause établie : sous Linux, VSCodium n'écrit pas
ses journaux dans le profil d'essai, où le socle les lit. Le défaut est dans le socle, pas dans l'extension.
Les gestes, les preuves et les témoins n'ont donc pas été éprouvés sur Debian.

## 1. Critères

| Critère | Résultat | Constat |
| --- | --- | --- |
| C1 Hôte | tenu | §2 ; cas B |
| C2 Dépendance | tenu | `npm ci` code 0, `playwright-core` 1.66.0, quatre scénarios listés, dépôt propre |
| C3 A4 | **non tenu** | code 1, 0 « conforme » sur 10, dix « erreur » (`rejeux-a4.tsv`) |
| C4 Socle | **non tenu** | code 1, trois « erreur » (`socle.tsv`) ; aucun témoin « conforme » |
| C5 Intégrité | tenu, avec réserve | « identique » deux fois pour le profil réel et les clones ; `pgrep=1` et port 9333 libre après chacune. La mesure ne couvre pas deux emplacements réels modifiés (§4) |
| C6 Nettoyage | non exécuté | C3 et C4 non tenus : `essais/vscodium` gardé, 330 Mo |

## 2. Hôte

- Debian 13.7, noyau 6.12.107+deb13-amd64 ; Node v20.19.2, npm 9.2.0, Python 3.13.5, git 2.47.3.
- VSCodium 1.143.17232 (`c072cf64…427f`), lepton 0.5.1 (20 modules identiques au dépôt), scion 0.6.4.0,
  extension 0.6.1.
- Écran : X11, bureau MATE ; `DISPLAY=:0`, `WAYLAND_DISPLAY` vide ; session active, non verrouillée.
- Variables : les neuf à défaut silencieux sont absentes.
  `LEPTON_EMBOS_ROOT=/home/lepton-user/lepton/third_party/embos/cortexm-gcc/5.20.0.0`,
  `LANG=fr_FR.UTF-8`, `LC_ALL` absente.
- Rootstock, **cas B** : `~/lepton` écarté (`original` 6b62af5 ; les trois autres clones absents).
  `essais/env-28-debian` remplit toutes les conditions.
- Empreintes du §4.1 : toutes conformes.

## 3. Écart : observateur jamais vu

Durées, toutes dominées par l'attente de 60 s ; elles ne se comparent pas à celles du Mac :

| Scénario | Verdict | Attendu | Durée |
| --- | --- | --- | --- |
| `lot6/a4` × 10 | erreur | conforme | 64,65 s à 65,97 s |
| `socle/regeneration` | erreur | conforme | 65,6 s |
| `socle/temoin-enveloppe` | erreur | enveloppe contournée | 64,6 s |
| `socle/temoin-faux` | erreur | échec | 64,6 s |

**Endroit de l'arrêt** : `essais-vscodium/socle/moteur.mjs:63`, « délai dépassé (60000 ms) : observateur
de l'extension posé (canal « Lepton ») ».

**Ce qui a fonctionné avant** : démarrage de VSCodium depuis la session Claude Code, attache de Playwright,
affichage de l'espace (`lot6-a4-01/erreur.png`), activation de l'extension, deux `seed status --json` de
code 0 par l'enveloppe (`lot6-a4-01/appels.log`). La fermeture n'a laissé aucun processus.

**Cause (établie)** :
- `canalLepton()` (`socle/vscodium.mjs:116`) lit `<profil>/donnees/logs`. Ce répertoire n'existe dans aucun
  des dix profils d'A4 ; le canal relevé est vide dans les treize scénarios.
- VSCodium 1.143 écrit ses journaux sous `${XDG_STATE_HOME:-~/.local/state}/VSCodium/<horodatage>/`,
  sans tenir compte de `--user-data-dir`. Dans `resources/app/out/mainImpl.js`, `logsHome` vaut
  `userStatePath/<horodatage>`, sauf si `--logsPath` est donné.
- La ligne attendue y est : « Watching 5 scion(s) and the trunk … », dans chacun des huit journaux lus
  (rejeux 6 à 10 d'A4, trois scénarios `socle`). Exemple : `canal-reel-a4-10.log`. Ceux des rejeux 1 à 5
  n'existaient plus à la lecture (§4).

**Correction proposée (non essayée)** : ajouter `"--logsPath", path.join(donnees, "logs")` aux options
rendues par `optionsProfil()`. `canalLepton()` parcourt déjà ce répertoire récursivement.
- À vérifier : l'option est acceptée aussi par le lanceur `codium --install-extension`, et le Mac garde son
  comportement.
- Autre voie, moins bonne : `XDG_STATE_HOME` dans l'environnement de VSCodium. Elle ne couvre pas l'appel
  du lanceur dans `creerProfil()` et passe aux processus fils.

**Remarque** : en « erreur » à cette étape, `raisons` contient « enveloppe : 0 appel(s) dans le canal, 2
dans le journal ». C'est une conséquence du canal introuvable, pas un contournement de l'enveloppe.

## 4. Effets hors du répertoire d'essais

`releverProfilReel()` ne relève pas ces deux emplacements ; « identique » ne dit donc rien d'eux.

1. **`~/.local/state/VSCodium/`** : chaque scénario y crée deux répertoires (un au moment de l'installation
   du `.vsix`, un pour la fenêtre). Après les dix A4, il en restait dix sur vingt, tous des essais : les plus
   anciens sont supprimés au fur et à mesure. Les journaux antérieurs de l'utilisateur, s'il y en avait, ont
   probablement été supprimés de même (supposé : aucun relevé avant l'exécution). `--logsPath` devrait
   supprimer cet effet.
2. **`~/.vscode-oss-shared/sharedStorage/`** : `state.vscdb` et `state.vscdb.backup` ont été modifiés pendant
   les deux exécutions ; `vscodium.log` montre l'ouverture de cette base. Contenu non examiné. L'option
   `--shared-data-dir` existe dans `mainImpl.js`. Correction proposée, non essayée : la donner aussi dans
   `optionsProfil()`, vers un répertoire du profil d'essai. Le Mac est à vérifier.

Proposition : ajouter ces deux emplacements à `releverProfilReel()`.

## 5. Permissions

`decisions.tsv` : `npm ci`, la liste des scénarios et les deux lancements de `lancer.mjs` (cas B, affectation
en tête) ont été acceptés par le classifieur. Aucun refus, aucune invite.

## 6. Messages (§2bis)

Envoyés à la session Mac « Grille socle A4 (T12, PA-V4) » : `ACCUSÉ`, puis `AVANCEMENT` après les §4, §5 et
§6. Chaque envoi a été accepté par le serveur, sans confirmation de lecture ; aucune réponse reçue à la
rédaction. « À CONFIRMER » et `FIN-ÉCHEC` suivent ce commit.

L'ordre visait `debian-linux-vm [9fad81]` ; la liste des sessions de la VM donne `[5f0718]`.

## 7. Non fait

- Gestes d'A4, preuves (journal, instantané, fenêtre) et témoins : jamais atteints.
- Aucune correction, aucun essai de `--logsPath` ni de `--shared-data-dir`.
- `lot6-a4-01/etape-1.png` n'existe pas : la pièce `a4.png` du §7 de la consigne est remplacée par
  `lot6-a4-01/erreur.png`.
- Nettoyage du §8.

## 8. Second passage (RVIA1-2)

Même jour, même session VM, consigne `consignes/via-1-debian-2.md` (cf2ac2e), socle corrigé (59ac947, arbre
`essais-vscodium` 0ae4b0fe). Pièces : `via-1-debian/passage-2/`.

**Résultat : succès.** A4 est conforme dix fois sur dix et les trois verdicts de la grille `socle` sont ceux
attendus. Les gestes, les preuves et les témoins fonctionnent sur Debian (X11, MATE).

### 8.1 Critères

| Critère | Résultat | Constat |
| --- | --- | --- |
| Préalables (§2) | tenus | avance rapide jusqu'à cf2ac2e ; `XDG_STATE_HOME` absente ; cas B ; `playwright-core` 1.66.0 |
| C3 A4 | tenu | code 0, 10 « conforme » sur 10 |
| C4 Socle | tenu | code 0, trois verdicts tenus |
| C5 Intégrité | tenu | profil réel et clones « identique » aux deux exécutions ; relevé du point 7 identique au premier après chacune ; `pgrep=1`, port 9333 libre |
| C6 Nettoyage | donné dans le `FIN-*` | à faire après le push, comme le demande la consigne |

### 8.2 Verdicts et durées

| Scénario | Verdict | Durée |
| --- | --- | --- |
| `lot6/a4` × 10 | conforme | 21,452 s à 23,159 s (Mac : environ 25 s) |
| `socle/regeneration` | conforme | 26,9 s |
| `socle/temoin-enveloppe` | enveloppe contournée | 56,1 s (Mac : environ 63 s) |
| `socle/temoin-faux` | échec | 56,1 s (Mac : environ 63 s) |

Raisons relevées, qui montrent que les témoins jouent leur rôle :
- `temoin-enveloppe` : « 5 appel(s) dans le canal, 0 dans le journal » ; les appels vont à
  `~/.local/bin/lepton`, hors enveloppe.
- `temoin-faux` : `file owner` et `file add` absents du journal ; message de la barre d'état absent ; le
  fichier créé reste un fichier régulier du trunk, sans lien ni copie dans le clone.

### 8.3 Correction du socle

`--logsPath` et `--shared-data-dir` ont l'effet voulu sur Debian :
- le canal « Lepton » est lu dans le profil d'essai, observateur compris ;
- `~/.local/state/VSCodium` et `~/.vscode-oss-shared/sharedStorage` gardent les mêmes noms, tailles et dates.

Les dix répertoires de journaux restés dans `~/.local/state/VSCodium` viennent de `RVIA1-1`. Ils sont hors
du périmètre du nettoyage et sont laissés en place.

### 8.4 Permissions, messages, écarts

- `passage-2/decisions.tsv` couvre toute la session, donc aussi `RVIA1-1`. Les deux lancements de ce passage
  (cas B) : voir les deux dernières lignes `--rejeux 10` et `socle`.
- Messages : `ACCUSÉ`, puis `AVANCEMENT` après les préalables, après A4 et après la grille. « À CONFIRMER » et
  `FIN-*` suivent le commit.
- Aucun écart, aucune relance. Non fait : essai sous Wayland, la VM étant sous X11.
