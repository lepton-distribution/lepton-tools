# Passation EP-3 — Greffon `lepton-original-tree-project` (extraction de `lepton-basic`) — session du 2026-12-03

## Statut
terminée — greffon projet `lepton-basic` publié et greffé en régime de référence ; noyau amputé
(36 fichiers dans `tauon-basic`), graine et 5 BSP publiés ; lepton 0.2.1 ; binaires des 16
presets identiques à l'octet ; `<ROOTSTOCK>` regreffé ; PA-E6 et PA-E7 clos.

## État exact des dépôts
| Dépôt | Branche | Dernier commit (hash court + titre) | Propre ? |
| --- | --- | --- | --- |
| lepton-tools | `espace-projet/ep-3` (depuis `main` 8c725c1) | commit de fin de session « espace-projet(ep-3): état et passation » | oui ; à fusionner `--no-ff` dans `main` et pousser (PA-P accordé au PA-E7) |
| clone noyau `depots/lepton/original/master` | `master` | aaf650f Fusion de espace-projet/ep-3 (EP-3 : 15 fichiers … repris par le greffon projet lepton-basic …) | oui ; poussé |
| graine `original-tree` | `original-tree` | 057c0e5 Fusion de espace-projet/ep-3 (greffon projet lepton-original-tree-project, clé project-lepton-basic) | oui ; poussée |
| BSP an386, an500, f429zi, f439zi, f746g | `master` | 8d751c7, c5f067a, 3110154, 2ba6c2c, a5985dd (fusions `LEPTON_NET_TEST_FTP_REFERENCE`) | oui ; poussés |
| greffon `depots/lepton/project-lepton-basic/master` | `master` | 4e48148 Manifeste du greffon projet lepton-basic, README, licence MPL-2.0 | oui ; = `origin/master` (GitHub) |
| essais | — | `ep-3-copie`, `ep-3-copie-avant`, `ep-3-projet`, `ep-3-bout-en-bout`, `ep-3-greffon` supprimés (`supprimer-essai.sh`, rc 0) | — |

Les clones de `<ROOTSTOCK>` gardent une branche locale `espace-projet/ep-3` (rapatriée par
`fetch` depuis la copie), fusionnée.

## Fait pendant la session
- Audit et oracle avant : `rapports/ep-3-lepton-basic.md` §1 ; `oracles/ep-3-avant/` (hôte, 16
  presets, fumée et banc KAL verts).
- PA-E6 (§2-§3) : propositions recommandées toutes retenues.
- Greffon : 15 fichiers copiés (`cmp` : 0 écart), `src_file` réécrits par
  `rapports/ep-3-lepton-basic/reecrire-src-file.py` (10 lignes seules), manifeste validé, README,
  LICENSE ; dépôt `lepton-distribution/lepton-original-tree-project` créé par `gh` (public).
- Noyau : `git rm` des 15 fichiers (mécanique), 8 `LEPTON_MKCONF`, `host.mklepton_format` sur le
  jeu Olimex, référence des empreintes régénérée (7 lignes `kernel_mkconf.h`), docstrings et
  `BUILDING.md`. BSP : `LEPTON_NET_TEST_FTP_REFERENCE`. Graine : 15ᵉ entrée.
- lepton 0.2.1 (067dcc7, tests d'abord : 4 en échec sur 0.2.0), `bout-en-bout.sh` et README
  (c3da373), `EXIGENCES.md` §EP-3 ; pytest **648** ; `valider-schemas.sh` conforme ; bout en bout
  vert avec 0.2.1.
- Oracle après (`oracles/ep-3-apres/`) : sections et symboles identiques ×16, banc KAL et `ctest`
  hôte identiques ; **binaires identiques à l'octet** à date figée (`oracles/ep-3-date-figee/`,
  `rapports/ep-3-lepton-basic/build-sde.sh`) ; liens du trunk : 15 retirés, 16 ajoutés
  (`rapports/ep-3-lepton-basic/liens-trunk.diff`) ; témoin à graine de projet regreffé : fumée verte.
- PA-E7 (§7) : publication dans l'ordre greffon, graine, BSP, noyau ; `<ROOTSTOCK>` :
  `seed-clone`, `graft` (3890 liens, trunk identique à celui de la copie), `check` 0, `generate`.

## Reste à faire dans l'étape
- [ ] Après le commit de fin de session : fusion `--no-ff` d'`espace-projet/ep-3` dans `main` de
      lepton-tools, push de `main`, puis `pipx install --force <LEPTON_TOOLS>` (lepton 0.2.1)
      — accordés au PA-E7, faits dans cette session après ce commit (voir le journal de `STATUS.md`
      si une session suivante doit le vérifier).

## Décisions
| Décision | Auteur (utilisateur / proposition non validée) | Consignée dans STATUS ? |
| --- | --- | --- |
| PA-E6 : propositions §2 du rapport, sans variante (clé `project-lepton-basic`, copie simple, public, MPL-2.0, lepton 0.2.1 pour T4, T10 points 1 à 4, H9, ordre de publication, aucun tag) | utilisateur, sur recommandation | oui |
| PA-E7 et PA-P : création du dépôt, report, pushs, application à `<ROOTSTOCK>`, pipx 0.2.1, essais supprimés | utilisateur, sur recommandation | oui |
| Identité des commits du greffon : celle du clone noyau (`lepton`, adresse `noreply`) | choix de la session, signalé au PA-E7, non contesté | rapport §4 |
| Variantes du rapport §2 (clé `lepton-original-tree-project`, `filter-repo`, sans licence, T4 (b)/(c), format sur `lepton-basic`) | propositions non retenues | rapport seulement |

Tickets créés pendant la session : aucun. Hors plan : H9 ajouté (référence FTP des BSP absente
d'un rootstock à graine de projet) ; H2 mis à jour (compte réel du résidu : 36).

## Pièges rencontrés
- Le XML d'un `seed new --mkconf` devait être dans le trunk du rootstock créé → plus aucun XML de
  carte portée dans une graine de projet après amputation → lepton 0.2.1 (XML d'un autre rootstock).
- Empreintes des binaires toujours différentes (`__DATE__`/`__TIME__`) → construire avant et après
  au même chemin avec `SOURCE_DATE_EPOCH=0` (copies échangées par `mv`) ; l'état avant a besoin de
  son `build/host` (mklepton).
- zsh ne découpe pas `$P` en mots → tableau `P=(…)` et `"${P[@]}"`.
- Le hook `proteger-trunk.py` refuse un `cat > fichier <<EOF` lancé depuis un répertoire de trunk →
  outil d'écriture pour les fichiers du bloc-notes.
- `python3 -m py_compile` sur un fichier du clone crée `__pycache__` → `python3 -I` sans compilation,
  ou supprimer par `supprimer-essai.sh`.
- Le workspace de VSCodium est en JSONC (commentaires) → `diff` texte après normalisation du préfixe.

## Critères de validation
- [x] PA-E6 et PA-E7 tranchés et consignés ; T10 arbitrée.
- [x] `git -C <clone noyau> ls-files scion/sys/user/tauon-basic | wc -l` → 36.
- [x] `git -C <clone noyau> diff --stat 8195cfd -- scion/tests/host` : `CMakeLists.txt` (format sur
      Olimex) et `mklepton_empreintes.sha256` (7 lignes) ; 8 lignes Olimex inchangées ;
      `ctest -L host` vert (7/7).
- [x] `LEPTON_MKCONF` de `CMakePresets.json` conformes au PA-E6 (8, `sys/user/lepton-basic/…`).
- [x] Les 5 XML du greffon ne diffèrent de leur source que par les lignes `src_file`.
- [x] Binaires de l'hôte et des 16 presets identiques à l'oracle avant (à l'octet, à date figée).
- [x] `lepton check` code 0 sur `<ROOTSTOCK>` après application ; `pytest` de lepton-tools vert (648).
- [x] Un rootstock d'essai à graine de projet, regreffé sur le noyau amputé, construit comme avant.

## Reprise
Commande ou première action de la session suivante :
```
démarre EP-4   (skill espace-projet-session ; vérifier main = origin/main, noyau master aaf650f, greffon project-lepton-basic 4e48148 dans <ROOTSTOCK> ; EP-7 possible)
```
