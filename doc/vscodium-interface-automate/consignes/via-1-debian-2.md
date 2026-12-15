# Consigne — session Claude Code sur la VM Debian — VIA-1, second passage (`RVIA1-2`)

Suite de `RVIA1-1` (`FIN-ÉCHEC`, `rapports/via-1-debian.md`). Rédigé le 2026-12-15 par la session Mac
« Grille socle A4 (T12, PA-V4) ». **`consignes/via-1-debian.md` s'applique en entier** (§0, §2, §3, formes
des commandes, conduite en cas d'écart), avec l'ID `RVIA1-2` et les seules différences ci-dessous.

## 1. Ce qui a changé

Correction du socle, décidée par l'utilisateur le 2026-12-15 d'après le rapport de la VM :
- `optionsProfil()` (`essais-vscodium/socle/vscodium.mjs`) passe aussi `--logsPath <profil>/donnees/logs` et
  `--shared-data-dir <profil>/partage`, au lanceur `codium` comme à l'exécutable ;
- `releverProfilReel()` relève aussi `~/.vscode-oss-shared/sharedStorage` et
  `${XDG_STATE_HOME:-~/.local/state}/VSCodium`. « Profil réel : identique » les couvre donc désormais.

Éprouvé sur le Mac seulement. Sur Debian, tout ce qui suit la pose de l'observateur reste à découvrir : un
nouvel écart, plus loin dans le scénario, est un résultat utile.

## 2. Préalables (remplace le §4)

1. Dépôt :
   ```bash
   cd ~/lepton-tools-dev/lepton-tools
   git status --short; git branch --show-current; git log --oneline -1
   ```
   Attendu : propre, `vscodium-interface-automate/via-1-debian`, 5478433. Puis :
   ```bash
   git fetch origin
   git merge --ff-only origin/vscodium-interface-automate/via-1
   git log --oneline -1; git status --short; git rev-parse HEAD:essais-vscodium
   ```
   Attendu : avance rapide jusqu'au commit de l'ordre ; arbre `essais-vscodium` donné par l'ordre. La
   branche reste `via-1-debian` : ne pas la recréer au §7.
2. Écran : §4.2, inchangé.
3. Hôte, à relever de nouveau : `XDG_STATE_HOME` (attendue absente, sinon arrêt) ; `pgrep -a codium`
   (attendu : rien) ; port 9333 libre. Versions et variables du §4.3 : non refaites.
4. Rootstock : cas B, dont le relevé du §4.4 est refait pour `essais/env-28-debian`.
5. `npm ci` : non refait ; `grep '"version"' essais-vscodium/node_modules/playwright-core/package.json`
   (1.66.0).
6. `essais/vscodium` de `RVIA1-1` est présent : attendu. Le lanceur en supprime les `t<NN>/`, pas les pièces.
7. Relevé avant, pour C5 :
   ```bash
   ls -la --time-style=full-iso ~/.local/state/VSCodium ~/.vscode-oss-shared/sharedStorage
   ```

`AVANCEMENT`.

## 3. Exécutions

§5 (A4, dix rejeux) puis §6 (grille `socle`), commandes du **cas B**, inchangées. Mêmes attendus. Après
chacune, refaire le relevé du point 7 ci-dessus : il doit être identique au premier.

## 4. Critères, rapport, push, nettoyage

Critères C3, C4, C5 et C6 du §7, plus : C5 exige le relevé du point 7 identique après chaque exécution.

- Rapport : ajouter à `rapports/via-1-debian.md` une section « Second passage (RVIA1-2) » ; ne pas modifier
  les sections de `RVIA1-1`, sauf la ligne de résultat en tête, qui renvoie à la nouvelle section.
- Pièces : mêmes noms qu'au §7 de la première consigne, dans `rapports/via-1-debian/passage-2/`.
- Commit : `vscodium-interface-automate(via-1-debian): second passage sur la VM (RVIA1-2)`, puis push de
  `vscodium-interface-automate/via-1-debian` (« À CONFIRMER », accord de l'utilisateur).
- Nettoyage (§8) si C3 à C5 sont tenus : `essais/vscodium` entier, restes de `RVIA1-1` compris.
