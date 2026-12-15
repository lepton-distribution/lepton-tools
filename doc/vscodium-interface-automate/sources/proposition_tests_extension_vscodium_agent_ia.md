# Proposition d’architecture — Tests d’une extension VSCodium avec un agent IA

## 1. Objectif

Mettre en place un système de test multiplateforme, compatible **Linux et macOS**, permettant de vérifier :

- le fonctionnement interne d’une extension VSCodium ;
- son installation, son activation et son cycle de vie ;
- son intégration dans l’interface graphique de VSCodium ;
- ses interactions avec l’éditeur, les vues, les menus, les commandes et les Webviews ;
- les régressions fonctionnelles et visuelles ;
- les anomalies découvertes lors d’une exploration assistée ou autonome par un agent IA.

Le système doit pouvoir fonctionner sans dépendre d’une extension auxiliaire installée en permanence dans VSCodium.

## 2. Recommandation générale

**Recommandation : développer un programme externe en Python qui pilote VSCodium et expose ses capacités à un agent IA, idéalement au moyen d’un serveur MCP.**

Cette architecture est préférable à une solution constituée uniquement d’une extension auxiliaire, car elle permet de tester le produit dans des conditions proches de celles d’un utilisateur :

- démarrage et fermeture de VSCodium ;
- installation et désinstallation d’un paquet `.vsix` ;
- utilisation de profils et de répertoires d’extensions isolés ;
- interactions avec l’interface graphique réelle ;
- vérification des journaux et des résultats ;
- tests sur plusieurs systèmes et versions.

Une extension d’instrumentation facultative peut néanmoins être ajoutée au produit testé, uniquement dans les environnements de test, pour exposer des informations internes utiles à l’agent.

## 3. Architecture cible

```text
                  Agent IA
           (GPT ou modèle local)
                     |
                     | MCP
                     v
             Serveur MCP de test
                     |
                     v
       Orchestrateur externe Python
          |          |          |
          |          |          +-- Collecte et analyse des journaux
          |          +------------- Assertions et tests fonctionnels
          +------------------------ Pilotage GUI et captures d’écran
                     |
          Adaptateur de plateforme
              /             \
             v               v
          Linux             macOS
             \               /
              \             /
                 VSCodium
                     |
              Extension testée
```

### Responsabilités des composants

| Composant | Responsabilité |
|---|---|
| Agent IA | Comprendre l’objectif, proposer des tests, choisir les actions et analyser les résultats |
| Serveur MCP | Exposer à l’agent un ensemble contrôlé d’outils de test |
| Orchestrateur Python | Exécuter les actions, gérer les scénarios, collecter les preuves et produire les rapports |
| Adaptateur Linux/macOS | Gérer les différences de lancement, d’accessibilité, de capture et de pilotage |
| VSCodium | Fournir l’environnement réel d’exécution de l’extension |
| Extension testée | Fonctionnalités et interface à vérifier |
| Instrumentation facultative | Exposer, en mode test seulement, des états internes ou des points de diagnostic |

## 4. Stratégie de test : trois niveaux complémentaires

Il ne faut pas demander à la seule vision de l’agent IA de décider si l’extension fonctionne. Les vérifications visuelles doivent être complétées par des assertions fonctionnelles et des observations techniques.

### 4.1 Tests fonctionnels et d’intégration

Objectif : vérifier le comportement de l’extension et son utilisation de l’API VSCode.

Exemples :

- activation de l’extension ;
- enregistrement et exécution des commandes ;
- ouverture et fermeture de fichiers ;
- lecture et modification de documents ;
- gestion des événements de l’éditeur ;
- diagnostics, erreurs et avertissements ;
- création et mise à jour de vues ;
- gestion des paramètres ;
- sauvegarde et restauration de l’état ;
- comportement en cas de fichier absent, invalide ou inaccessible.

**Outil recommandé :** `@vscode/test-cli` et le framework de test de l’extension VSCode, sous réserve de configurer explicitement l’exécution avec VSCodium. Le lancement et le téléchargement par défaut de ces outils peuvent cibler Visual Studio Code : il faut donc vérifier la compatibilité de la version retenue et, si nécessaire, fournir un mécanisme de lancement personnalisé.

### 4.2 Tests de bout en bout de l’interface graphique

Objectif : vérifier l’intégration réelle de l’extension dans VSCodium.

Exemples :

- présence d’une vue dans la barre latérale ;
- ouverture d’un panneau ;
- affichage et activation d’une commande dans la palette ;
- présence d’un élément dans la barre de statut ;
- navigation dans un TreeView ;
- ouverture et interaction avec une Webview ;
- comportement des menus contextuels ;
- interactions clavier et souris ;
- gestion des redimensionnements et changements de disposition ;
- affichage des messages, notifications et boîtes de dialogue.

**Outil à évaluer en priorité :** `vscode-extension-tester` (ExTester), basé sur Selenium WebDriver. Il est conçu pour les tests GUI de VSCode. Il faut valider son fonctionnement avec la version exacte de VSCodium, son mode de lancement et les versions de Selenium/WebDriver utilisées.

Pour les Webviews, Playwright peut être pertinent si le contexte de test permet d’accéder à leur contenu. Il ne remplace pas à lui seul les tests de l’intégration complète dans l’éditeur.

### 4.3 Tests visuels

Objectif : repérer les défauts de rendu et les différences d’interface.

Techniques possibles :

- captures d’écran à des étapes définies ;
- comparaison avec des images de référence ;
- détection de texte par OCR ;
- analyse d’image avec OpenCV ;
- analyse multimodale par un modèle IA.

Les comparaisons visuelles doivent tenir compte des différences légitimes entre Linux et macOS : polices, rendu natif, thème, résolution, mise à l’échelle et décorations de fenêtres. Il est préférable de conserver des références distinctes par plateforme et configuration graphique.

## 5. Choix des technologies

| Besoin | Choix proposé | Commentaire |
|---|---|---|
| Langage de l’orchestrateur | Python | Écosystème adapté aux tests et à l’analyse |
| Tests et assertions | pytest | Scénarios reproductibles et rapports |
| Interface agent | MCP Python SDK | Expose les outils de test à l’agent |
| Tests d’intégration | `@vscode/test-cli` | À adapter ou configurer pour VSCodium |
| Tests GUI | ExTester | À valider avec VSCodium |
| Automatisation de secours | PyAutoGUI | Souris, clavier et captures ; sensible aux coordonnées |
| Analyse d’images | OpenCV | Comparaisons et détection visuelle |
| OCR | Tesseract | Extraction de texte à l’écran |
| Rapports | HTML et JSON | Résultats lisibles et exploitables automatiquement |

### Accessibilité et pilotage

Privilégier les sélecteurs sémantiques et l’arbre d’accessibilité lorsqu’ils sont disponibles. Ils sont généralement plus robustes que les coordonnées écran.

- Sous Linux, examiner les possibilités d’accessibilité AT-SPI et les contraintes du serveur graphique utilisé.
- Sous macOS, examiner l’API Accessibility et les autorisations de confidentialité nécessaires.
- Garder la reconnaissance visuelle et le pilotage par coordonnées comme solutions complémentaires, notamment lorsque certains composants ne sont pas exposés à l’accessibilité.

PyAutoGUI peut rencontrer des limitations selon l’environnement Linux, notamment sous Wayland. Il faut donc définir et documenter l’environnement graphique de test.

## 6. Environnement d’exécution reproductible

Chaque exécution doit utiliser un environnement isolé autant que possible :

- profil utilisateur VSCodium dédié ;
- répertoire d’extensions dédié ;
- workspace de test préparé ;
- version de VSCodium enregistrée ;
- version de l’extension enregistrée ;
- thème, résolution et mise à l’échelle contrôlés ;
- paramètres et jeux de données connus ;
- extensions tierces désactivées, sauf nécessité explicite.

Exemple de lancement sous Linux ou macOS, à adapter au chemin du binaire :

```bash
codium \
  --new-window \
  --user-data-dir=/tmp/vscodium-test-data \
  --extensions-dir=/tmp/vscodium-test-extensions \
  /path/to/test-project
```

Les options et chemins doivent être vérifiés avec la version de VSCodium utilisée. Pour des tests fiables, ne pas réutiliser le profil personnel de l’utilisateur.

### Installation de l’extension

Pour tester un artefact précis, privilégier le paquet `.vsix` construit par le pipeline :

```bash
codium \
  --user-data-dir=/tmp/vscodium-test-data \
  --extensions-dir=/tmp/vscodium-test-extensions \
  --install-extension ./my-extension.vsix
```

Il faut vérifier le résultat de la commande, puis confirmer dans VSCodium que l’extension est installée et activée. L’utilisation du VSIX évite de dépendre de la galerie d’extensions pendant le test.

## 7. Outils à exposer à l’agent IA

Le serveur MCP peut proposer un ensemble limité d’outils. Les noms suivants sont des propositions d’API, pas des commandes existantes.

| Outil proposé | Fonction |
|---|---|
| `launch_vscodium` | Démarrer VSCodium avec un profil isolé |
| `close_vscodium` | Fermer l’instance de test |
| `install_vsix` | Installer un paquet VSIX |
| `uninstall_extension` | Désinstaller l’extension testée |
| `open_workspace` | Ouvrir un workspace de test |
| `execute_command` | Exécuter une commande VSCode autorisée |
| `open_file` | Ouvrir un fichier dans l’éditeur |
| `get_editor_content` | Lire le contenu du document actif |
| `get_diagnostics` | Collecter les diagnostics accessibles |
| `get_screenshot` | Capturer l’interface |
| `get_accessibility_tree` | Collecter l’arbre d’accessibilité, si disponible |
| `get_extension_logs` | Collecter les journaux de l’extension |
| `get_application_logs` | Collecter les journaux de VSCodium |
| `run_test_suite` | Exécuter un groupe de tests pytest |
| `collect_artifacts` | Rassembler captures, logs et résultats |

Les outils doivent renvoyer des résultats structurés : statut, données observées, erreurs, durée et chemins des preuves. Les actions destructrices ou susceptibles de modifier des données externes doivent nécessiter une autorisation explicite ou être confinées à un workspace jetable.

## 8. Deux modes de fonctionnement

### 8.1 Mode déterministe

L’agent ou l’utilisateur lance des scénarios prédéfinis.

Exemple :

1. Démarrer VSCodium avec un profil vierge.
2. Installer le VSIX de l’extension.
3. Ouvrir un workspace de test.
4. Exécuter une commande de l’extension.
5. Vérifier le résultat attendu avec une assertion.
6. Capturer l’interface.
7. Collecter les journaux.
8. Produire le rapport.

Ce mode doit être privilégié pour les tests de non-régression et l’intégration continue.

### 8.2 Mode exploratoire autonome

L’agent reçoit une mission et explore les fonctionnalités en utilisant les outils disponibles.

Exemple de mission :

> Explore les fonctionnalités de l’extension. Vérifie les commandes, les vues, les menus et les Webviews. Identifie les comportements inattendus. Pour chaque anomalie, conserve les étapes de reproduction, les journaux et une capture d’écran.

L’agent doit respecter des limites explicites :

- nombre maximal d’actions ;
- durée maximale ;
- workspace isolé ;
- liste des commandes autorisées ;
- absence d’accès aux données personnelles ;
- confirmation avant toute action externe ou destructive.

Une découverte de l’agent ne doit pas être considérée comme un bug confirmé sans reproduction et vérification.

## 9. Transformer les anomalies en tests de non-régression

C’est une fonctionnalité particulièrement intéressante.

Lorsqu’une anomalie est découverte :

1. L’agent décrit le comportement attendu.
2. Il décrit le comportement observé.
3. Il enregistre les préconditions et les étapes de reproduction.
4. Il conserve les preuves : captures, logs et données utiles.
5. Un développeur valide la découverte.
6. Le scénario est converti en test automatisé déterministe.
7. Le test est ajouté à la suite de non-régression.

L’IA aide ainsi à enrichir progressivement la couverture de test sans rendre la suite principale dépendante de décisions non déterministes.

## 10. Instrumentation facultative dans l’extension

Il peut être utile d’ajouter un mécanisme d’instrumentation activable uniquement en test.

Exemples d’informations exposées :

- état d’initialisation de l’extension ;
- commandes enregistrées ;
- état des vues et Webviews ;
- événements métier reçus ;
- dernière erreur rencontrée ;
- état des opérations asynchrones ;
- version et configuration effective.

Cette instrumentation ne doit pas être nécessaire au fonctionnement normal de l’extension. Elle doit être désactivée en production et ne pas exposer de données sensibles.

Elle peut prendre la forme d’un canal de diagnostic contrôlé, d’un fichier de journal structuré ou d’une API locale limitée à l’environnement de test.

## 11. Rapport de test

Chaque exécution doit générer au minimum :

- version de VSCodium ;
- système d’exploitation et version ;
- version de l’extension et empreinte du VSIX ;
- configuration d’affichage ;
- liste des scénarios exécutés ;
- résultat de chaque scénario : réussi, échoué ou non concluant ;
- étapes de reproduction des anomalies ;
- captures d’écran ;
- journaux pertinents ;
- durée des tests ;
- éventuelles différences par rapport à l’exécution précédente.

Formats recommandés :

- `report.html` : rapport lisible par un humain ;
- `report.json` : données structurées pour les traitements automatisés ;
- dossier `artifacts/` : captures, logs et fichiers de preuve.

## 12. Intégration continue

Prévoir une matrice de tests sur Linux et macOS, avec une version de VSCodium et une configuration d’affichage maîtrisées.

Exemple de matrice :

| Plateforme | Tests fonctionnels | Tests GUI | Tests visuels |
|---|---:|---:|---:|
| Linux, X11 | Oui | Oui | Oui |
| Linux, Wayland | Selon support de l’outil | À valider | À valider |
| macOS | Oui | Oui | Oui |

Les tests GUI nécessitent une session graphique. Sous Linux, un affichage virtuel tel que Xvfb peut être utilisé pour les scénarios compatibles X11. Il ne remplace pas une validation sur un vrai environnement de bureau pour les comportements dépendant du compositeur, des fenêtres ou de l’accessibilité.

## 13. Plan de réalisation progressif

### Étape 1 — Prototype déterministe

- Démarrer VSCodium avec un profil isolé.
- Installer un VSIX.
- Ouvrir un workspace.
- Exécuter une commande de l’extension.
- Vérifier un résultat simple.
- Collecter les logs et une capture.

### Étape 2 — Tests de l’interface

- Évaluer ExTester avec VSCodium.
- Tester les commandes, menus, vues et Webviews réellement utilisées.
- Ajouter les captures et les assertions visuelles.
- Vérifier les différences Linux/macOS.

### Étape 3 — Serveur MCP

- Exposer les opérations stables de l’orchestrateur.
- Définir des schémas d’entrée et de sortie stricts.
- Ajouter des limites de sécurité et de durée.
- Fournir à l’agent les preuves et résultats structurés.

### Étape 4 — Exploration IA

- Définir les missions et limites d’exploration.
- Demander à l’agent de tester les fonctionnalités.
- Exiger des preuves et des étapes de reproduction.
- Faire valider les anomalies avant leur conversion en tests permanents.

### Étape 5 — Intégration continue

- Automatiser les tests sur Linux et macOS.
- Archiver les rapports et artefacts.
- Comparer les résultats entre versions.
- Ajouter chaque anomalie confirmée à la suite de non-régression.

## 14. Références techniques

- VSCodium : https://github.com/VSCodium/vscodium
- Documentation de test des extensions VSCode : https://code.visualstudio.com/api/working-with-extensions/testing-extension
- VSCode Test CLI : https://github.com/microsoft/vscode-test-cli
- VSCode Extension Tester / ExTester : https://github.com/redhat-developer/vscode-extension-tester
- Documentation ExTester : https://redhat-developer.github.io/vscode-extension-tester/
- Playwright : https://playwright.dev/
- pytest : https://docs.pytest.org/
- MCP Python SDK : https://github.com/modelcontextprotocol/python-sdk
- PyAutoGUI : https://pyautogui.readthedocs.io/
- OpenCV : https://opencv.org/
- Tesseract OCR : https://github.com/tesseract-ocr/tesseract

## 15. Conclusion

La solution recommandée est un **outil externe Python, piloté par un agent IA via MCP**, qui démarre et contrôle VSCodium dans un environnement isolé.

Il doit combiner :

1. des tests fonctionnels déterministes ;
2. des tests GUI de bout en bout ;
3. des vérifications visuelles ;
4. la collecte de journaux et de preuves ;
5. un mode exploratoire assisté par IA ;
6. la conversion des anomalies confirmées en tests de non-régression.

Cette architecture sépare le moteur de test de l’extension testée, permet de réutiliser les mêmes scénarios sous Linux et macOS et limite la dépendance aux mécanismes spécifiques de Visual Studio Code.

**Décision technique à valider avant le développement :** réaliser un prototype de lancement de VSCodium avec profil isolé et installation VSIX, puis vérifier concrètement la compatibilité d’ExTester et du framework de tests VSCode avec la version de VSCodium ciblée.
