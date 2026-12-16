# Points hors plan du chantier « vscodium-interface-automate » — à rappeler en fin de chantier

Liste tenue par la session principale. Elle regroupe ce qui est écarté du plan, laissé en l'état
ou relevé sans suite, avec sa source. À présenter à l'utilisateur à la fin du plan (PA-V24), pour
décision : traiter, garder hors plan, ou abandonner. Toute session qui écarte un point l'ajoute
ici. Choix entre hors plan et ticket : règle en tête de `doc/devenv/HORS-PLAN.md`.

| ID | Point | Source | Suite |
| --- | --- | --- | --- |
| H1 | Exploration autonome de l'extension par un agent (mission libre, sans scénario écrit). P3 retient l'agent en appoint : mise au point des scripts, analyse d'un échec, points qu'un script n'atteint pas. | `sources/proposition_tests_extension_vscodium_agent_ia.md` §8.2 ; `CADRAGE.md` §4 | hors plan (confirmé par l'utilisateur, PA-V0, 2026-12-15) |
| H2 | Comparaison de captures d'écran à des images de référence. Les captures restent des pièces jointes. | proposition §4.3 ; `CADRAGE.md` §4 | hors plan (confirmé par l'utilisateur, PA-V0, 2026-12-15) |
| H3 | Serveur MCP sur mesure ; pilotage au niveau du système (PyAutoGUI, OpenCV, Tesseract, AT-SPI, API Accessibility de macOS) ; ExTester. | proposition §3, §5, §7 ; `CADRAGE.md` §4 | hors plan (confirmé par l'utilisateur, PA-V0, 2026-12-15) |
| H4 | Intégration continue hébergée (matrice Linux et macOS lancée à chaque poussée). Les scénarios se lancent sur le Mac et sur la VM, par une session ou par l'utilisateur. | proposition §12 ; non discuté avec l'utilisateur | hors plan (confirmé par l'utilisateur, PA-V0, 2026-12-15) |
| H5 | Instrumentation de l'extension activable en essai (état d'initialisation, vues, opérations en cours, dernière erreur). L'extension n'est pas modifiée pour être testée (`CADRAGE.md` §6.2). Ne préjuge pas de T3, tranchée au PA-V13 : une retouche minimale pour les tests dans l'éditeur reste une question ouverte. | proposition §10 ; relecture du plan (S10) | hors plan (utilisateur, PA-V0, 2026-12-15) |
| H6 | `@vscode/test-cli` comme lanceur des tests dans l'éditeur : il sert d'abord à télécharger VS Code ; VSCodium est épinglé et installé. | proposition §4.1, §5 ; `CADRAGE.md` §4 ; relecture du plan (S10) | hors plan (utilisateur, PA-V0, 2026-12-15) |
| H7 | Extension : un fichier créé dans le trunk juste après l'ouverture de la fenêtre, avant que l'observateur soit posé, n'est ni redirigé (F3) ni signalé à l'écran ; `lepton seed status` le signale. Vu une fois. Les scénarios attendent la pose de l'observateur. | VIA-0, `rapports/via-0-prototype.md` §6 (O1) | hors plan (utilisateur, PA-V2, 2026-12-15) |
| H8 | Installation de l'extension et du pack français par `scripts/install-vscodium.sh` (« 2 changements puis 0 ») : le script vise le profil réel, jamais la cible d'un scénario. | VIA-2, `rapports/via-2-conversion.md` §1.4 (lot 3 n° 1) | hors plan (utilisateur, PA-V5, 2026-12-15) |
| H9 | Vue « Architecture », « révéler dans le clone » : l'ouverture du Finder est hors de la fenêtre de VSCodium. | VIA-2, `rapports/via-2-conversion.md` §1.6 (lot 5 n° 7) | hors plan (utilisateur, PA-V5, 2026-12-15) ; candidat de VIA-8 |
| H10 | Lot 3 n° 14, F12 sur `__KERNEL_HEAP_SIZE` avant correction : constat d'un défaut corrigé dans le même lot ; le n° 15 montre le comportement actuel. | VIA-2, `rapports/via-2-conversion.md` §1.4 | abandonné (utilisateur, PA-V5, 2026-12-15) |
| H11 | L6-3, attente d'environ 1 s de `seed status` à chaque lancement de débogage : constat caduc, corrigé par la 0.5.1. | VIA-3, `rapports/via-3-debogage.md` §1.7 | caduc (utilisateur, PA-V7, 2026-12-16) |
| H12 | Lancement de débogage QEMU avec embOS (EP-5 §6.5) : embOS est absent du rootstock d'essai ; arrêt sur `main` joué avec FreeRTOS. | VIA-3, `rapports/via-3-debogage.md` §1.7 | part non convertie (utilisateur, PA-V7, 2026-12-16) |
