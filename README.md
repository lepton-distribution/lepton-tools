# lepton-tools

Outillage de l'environnement de développement Lepton : outil en ligne de commande `lepton`
(graine, greffons, configuration, génération des fichiers de l'éditeur), schémas, modèles et
script d'installation de VSCodium.

État : outil `lepton` 0.2.1 (ENV-8 à ENV-16, EP-1, EP-3 ; interface : `doc/devenv/rapports/env-8-interface.md`, amendements `doc/espace-projet/EXIGENCES.md`) ;
extension Lepton 0.5.5 (`extension/`). Voir `doc/devenv/`.

Installation : `pipx install <ce dépôt>` (dépendance `jsonschema` installée par pipx ; scion ≥ 0.6.2.0
requis, projection des dépôts tiers ; `scripts/install-vscodium.sh` installe 0.6.4.0, extraction partielle des clones projetés, aucun répertoire laissé par un clonage en échec, aucun clone gardé ni repris hors de sa version, graine clonée contrôlée avant sa mise à jour, cause de l'échec de git dans le message, fichiers ignorés greffés sur déclaration du greffon). Développement : `python3 -m venv ~/lepton-tools-dev/venv-lepton-tools`, puis
`pip install -e '.[test]'` et `python -m pytest`.

Environnement complet (VSCodium épinglé, extensions de `scripts/extensions.lst` depuis Open VSX,
extension Lepton de `extension/dist/`, chaîne par les scripts du noyau, scion, lepton ; macOS
Intel et Debian 13 ; Apple Silicon : non validé) :
`scripts/install-vscodium.sh --lepton-clone <clone du noyau> [--seed-scions <clone seed.scions>]`
(`--dry-run` affiche sans exécuter ; `--help` pour les options). Rejouable.

Commandes disponibles (0.2.1) : `lepton --version`, `lepton check [FILE...]` (sans argument :
graine, greffons greffés et XML du rootstock), `lepton seed new | status | tree | add | remove |
replace | lock`, `lepton seed mkconf import`, `lepton seed config add | remove`, `lepton scion new | remove`,
`lepton file add | remove | mv | owner`, `lepton dir add | remove`, `lepton graft`, `lepton generate`
(`lepton <commande> [<action>] --help`). Messages : résultats de lepton sur
stdout ; erreurs (`lepton: erreur:`), avertissements et, sous `-v`, commandes externes exécutées
sur stderr. Les messages de scion d'un appel réussi y sont relayés, préfixés `scion: `, par exemple
`scion: clés projetées retirées avec leur porteur …` (ENV-51,
`doc/devenv/rapports/env-8-interface.md` §21). Exemple :

```
lepton seed new demo -C ~/demo --bsp qemu-mps2-an386 \
    --mkconf ~/lepton/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml \
    --origin qemu-mps2=<dépôt de la famille> --origin qemu-mps2-an386=<dépôt du BSP>
cd ~/demo/trunk
lepton scion new ma-carte --type bsp --from qemu-mps2-an386   # dépôt depots/lepton/bsp-ma-carte/master
lepton file add sys/root/src/kernel/dev/bsp/ma-carte/gpio.c    # créé dans le clone, regreffé
lepton file owner sys/root/src/kernel/dev/bsp/ma-carte/spi.c   # greffon propriétaire (--json)
lepton check                                                   # GRA-2, GRF-5, CFG-5
lepton seed lock                                               # lepton-graine.lock.json (GRA-5)
lepton generate        # CMakeUserPresets.json (greffon projet, greffé) et ~/demo/demo.code-workspace
lepton seed config add release-qemu --build-type Release --run qemu   # preset demo-release-qemu
codium ~/demo/demo.code-workspace
```

Greffon projet (lepton 0.2.0, EP-1) : `seed new` crée un dépôt git propre, de type `projet`,
`depots/lepton-project/<projet>` (`--project-repo DIR` pour un autre emplacement), clé
`lepton@project-<projet>`, manifeste `scion/sys/user/<projet>/lepton-greffon.json` (invisible du
lecteur CMake du noyau) ; ou désigne un greffon existant par `--origin <projet>=LOCATION[@VERSION][:PATH]`
(dépôt partagé avec BSP et applications : `:PATH`). La graine le désigne par `projet.nom`. Il porte
`CMakeUserPresets.json` (écrit par `lepton generate`) et le XML du projet ; ses modifications se
commitent dans son dépôt. La graine de référence se reconnaît à l'absence de `lepton-graine.json`.

Espace portable et fichier de poste (lepton 0.3.0, EP-4) : l'espace `<rootstock>/<projet>.code-workspace`
ne contient plus de chemin absolu du rootstock (`${workspaceFolder:trunk}`, `${workspaceFolder}` pour
clangd et les XML) ; il reste valable dans une copie du rootstock, sans régénération. Les outils de la
machine sont le seul contenu propre au poste : bloc de réglages `lepton.poste.<outil>` (`chaine`,
`gdb`, `cmake`, `ctest`, `clangd`, `qemu`, `openocd`, `lepton`), cité ailleurs par
`${config:lepton.poste.<outil>}`, écrit par `lepton generate` depuis le fichier de poste
`lepton-poste.json` du greffon projet (`scion/sys/user/<projet>/`, greffé dans le trunk), ignoré par git
(`.gitignore` du greffon) et greffé par scion ≥ 0.6.4.0 (`scion/.scion/.scion.ignored.grafted`). Le
premier `lepton generate` le crée par détection dans le PATH ; un outil nécessaire absent y est
ajouté ; changer de chaîne = éditer le fichier puis `lepton generate` (aucun fichier versionné ne
change) ; `lepton poste init --force [--clangd PATH]` le re-détecte. Un fichier par rootstock : une
copie sur une autre machine se règle par `lepton poste init --force`. Sans greffon projet greffé
(graine de référence ancienne), les outils sont détectés dans le PATH à chaque génération. Schémas
copiés dans `<rootstock>/.lepton/schemas/` (non versionné). Le contenu de l'espace est réécrit à chaque
génération : régler un outil dans le fichier de poste, pas par l'interface.

XML mklepton du projet (CFG-1) : `seed new` copie le XML `--mkconf` (XML de référence) et ses
fichiers `src_file` (`.boot`, `.init`) dans le greffon projet, sous `scion/sys/user/<projet>/etc/`,
greffés dans le trunk (`sys/user/<projet>/etc/mkconf_<projet>.xml`) ; il se modifie par le trunk.
`scion new`, `seed add`, `scion remove`, `seed remove` d'une application y ajoutent ou retirent son
`<bin>` (bloc `/usr/bin`). XML resté dans un greffon partagé : `lepton seed mkconf import <XML du
trunk>`, puis `lepton generate`. XML de référence (lepton 0.2.1, EP-3) : relatif au trunk du rootstock,
ou absolu sous le trunk d'un autre rootstock scion, lu avec ses `src_file` dans ce trunk-là ; ceux des
cartes portées sont fournis par le greffon projet `lepton-basic` de la graine de référence
(`lepton-distribution/lepton-original-tree-project`), ex.
`~/lepton/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_<carte>.xml`.

Graine à l'ancien format (lepton 0.1.0 : greffon local `project/` dans le dépôt de la graine) :
refusée par toute commande. La recréer par `lepton seed new` ; ou, à la main (essayée en EP-1 sur
une copie d'`essais/env-11/qemu`), depuis le rootstock :

```
mkdir -p depots/lepton-project/<projet> && cp -R <graine>/project/scion depots/lepton-project/<projet>/
echo '{"nom": "<projet>", "type": "projet", "version": "0.1.0"}' \
    > depots/lepton-project/<projet>/scion/sys/user/<projet>/lepton-greffon.json
git -C depots/lepton-project/<projet> init && git -C depots/lepton-project/<projet> add -A \
    && git -C depots/lepton-project/<projet> commit -m "Greffon projet <projet>"
scion seed-scion-remove --seed <graine> lepton@project-<projet>
scion seed-scion-add --seed <graine> lepton@project-<projet> '*' depots/lepton-project/<projet>
git -C <graine> rm -rq project && git -C <graine> commit -qam "Greffon projet en dépôt propre"
scion seed-clone --seed <graine>        # liste greffée : nouvel emplacement de la clé
lepton graft && lepton check && lepton generate
```

Dans VSCodium, ouvrir les fichiers par le dossier `trunk` (les fichiers greffés sont masqués dans les
dossiers `git · …`). Après un changement de preset, rouvrir les fichiers déjà ouverts (ou
*clangd: Restart language server*) pour qu'ils prennent la nouvelle configuration. À l'arrêt du
débogueur, le source s'affiche sous le chemin du clone (écart accepté en PA-1). Validation :
`doc/devenv/rapports/env-9-validation.md`.

L'espace généré associe `lepton-greffon.json`, `lepton-graine.json` et les XML `mkconf_*.xml` (et
celui de la graine), et `lepton-poste.json`, aux schémas copiés dans `<rootstock>/.lepton/schemas/` :
fautes signalées à la saisie (CFG-7) ; une réinstallation de lepton ne rend pas l'espace faux. Le sélecteur de preset est affiché
dans la barre d'état. La tâche « lepton : vérifier » lance `lepton check` et inscrit ses anomalies en
erreur dans le panneau *Problems* (manifestes désignés par le trunk). clangd lit `build/.active/compile_commands.json`, que `lepton generate`
amorce depuis le premier preset déjà configuré : configurer un preset (tâche « lepton :
configurer … ») avant la première génération, sinon *clangd: Restart language server* après la
première configuration. Plusieurs sondes branchées (EP-6, `doc/espace-projet/rapports/ep-6-sondes.md`) :
chaque carte se déclare une fois dans le fichier de poste, `lepton probe set <carte> --bsp <bsp>[,<bsp>…]
[--serie <n°>] [--sonde <s>]` (bloc `cartes` de `lepton-poste.json`, non versionné ; sans `--serie` : la
seule sonde compatible connectée ; une carte peut servir plusieurs BSP, un BSP avoir plusieurs cartes) ;
`lepton probe list [--json]` liste les sondes connectées (macOS `ioreg`, Linux `/sys/bus/usb`), leur
type, leur port et leur carte ; `lepton probe unset <carte>`. `lepton generate` en tire un lancement
« Déboguer <preset> (<carte>, OpenOCD, <sonde>) » et une tâche « lepton : flasher <preset> (<carte>,
<sonde>) » par carte, numéro fixé (`adapter serial`, annoncé par `echo`), et `<rootstock>/.lepton/sondes.cmake`,
que le lecteur du noyau lit pour la construction (cible `flash`, tests sur carte ; la première carte du
BSP ; la seconde sert de carte paire au test radio de `nucleo-wl55jc1`) : un seul endroit de saisie.
Configuration sans carte : `lepton generate --probe-serial SERIE` (conservé dans l'espace, `""` le
retire) s'il est donné, sinon choix au lancement par la commande `lepton.choisirSonde` de l'extension
(une seule sonde du type connectée : sans question ; plusieurs : liste, puis mémorisation facultative par
`lepton probe set`). `-DLEPTON_BOARD_PROBE_SERIAL=SERIE` à la configuration d'un preset reste
prioritaire sur le fichier de sondes (ENV-45). Sonde (EP-5) : un
lancement et une tâche « flasher » par sonde admise par le BSP (`sonde`, chaîne ou liste) ; le choix se fait dans la liste
de lancement ou de tâches. Un BSP à `openocd_cible` (cfg de la cible seule) est composé avec
l'interface du noyau `debug/openocd/sonde-<sonde>.cfg` ; la construction choisit la sonde par
`-DLEPTON_BOARD_PROBE=<sonde>` (défaut : la première). Sonde `jlink` : serveur OpenOCD. gdb : le premier
`arm-none-eabi-gdb` ou `gdb-multiarch` du PATH construit avec Python (commande `lepton-stacks` de
`debug/gdbinit-lepton`), sinon le premier trouvé, avec un avertissement.

Valeurs d'options (CFG-4) : les options déclarées par un greffon (`options` de son
`lepton-greffon.json`) se fixent pour tout le projet dans le champ `options` de
`lepton-graine.json`, par greffon : `"options": {"mesure": {"MESURE_PERIODE_MS": 500}}` ; option
absente : défaut du manifeste. `lepton check` contrôle type, bornes et valeurs admises ;
`lepton generate` les reporte dans les presets (`LEPTON_OPTION_<greffon>_<NOM>`) : le relancer
après toute modification. CMake refuse une valeur hors bornes, y compris passée par `-D`
(`doc/devenv/rapports/env-8-r2-options.md`).

Bout en bout (construction et fumée QEMU, chaîne Arm et QEMU requis) :
`scripts/bout-en-bout.sh <répertoire jetable>`.

| Fichier | Rôle |
| --- | --- |
| `pyproject.toml`, `lepton/`, `tests/` | Outil `lepton` (interface : `doc/devenv/rapports/env-8-interface.md`) et ses tests `pytest` |
| `lepton/templates/` | Modèles de graine, BSP, application et bibliothèque |
| `schemas/` | Schémas des manifestes (copiés dans le paquet `lepton`) et exemples |
| `CLAUDE.md` | Consignes permanentes pour Claude Code |
| `.claude/skills/` | Skills : session, rootstock, oracle, cibles |
| `.claude/hooks/proteger-trunk.py`, `.claude/settings.json` | Hook refusant les écritures dans le trunk |
| `scripts/oracle/` | Capture et comparaison d'oracle de non-régression |
| `scripts/bout-en-bout.sh` | Bout en bout de `lepton` : graine an386 → check → lock → cmake → fumée QEMU |
| `essais-vscodium/lancer.mjs` | Scénarios d'essai de l'extension, joués dans VSCodium (`essais-vscodium/README.md`) |
| `doc/devenv/SPECIFICATION.md` | Spécification fonctionnelle (exigences et décisions) |
| `doc/devenv/ORCHESTRATION.md` | Organisation : dépôts, hôtes, cycle de session, points d'arrêt, dépendances |
| `doc/devenv/DEVENV-STATUS.md` | État du chantier (source unique) |
| `doc/devenv/handoff/` | Passations entre sessions |
| `doc/devenv/etapes/ENV-*.md` | Instructions par étape |
| `doc/devenv/rapports/` | Rapports produits par les étapes |

Démarrage : ouvrir un terminal à la racine de ce dépôt, lancer `claude`, puis demander
« Démarre la session sur l'étape indiquée dans DEVENV-STATUS ».
