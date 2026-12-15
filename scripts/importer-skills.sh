#!/usr/bin/env bash
# Import des skills du compte claude.ai dans le dépôt (hors étape, décision de l'utilisateur du
# 2026-11-17).
#
# Usage : scripts/importer-skills.sh [-n] [<nom>...]
#   -n  essai à blanc : affiche l'état de chaque skill et le diff dépôt → compte, n'écrit rien.
#
# Les skills du dépôt se modifient sur le compte claude.ai (Claude Desktop). Claude Code en
# télécharge une copie au démarrage d'une session (`claude -p` lancé hors du dépôt suffit). Ce
# script recopie cette copie dans .claude/skills/<nom>/ du dépôt, fichiers retirés sur le compte
# compris. Deux emplacements de la copie synchronisée, cherchés dans cet ordre :
#   1. ~/.claude/plugins/synced/<bucket>/<nom>[~gN]/skills/<nom>/ (constaté le 2026-12-11, Claude
#      Code 2.1.345 : chaque skill du compte est emballé en plugin). Le répertoire du plugin est
#      <nom> (génération 1) ou <nom>~gN (génération N) ; plusieurs générations peuvent coexister
#      (l'ancienne reste après une mise à jour du skill). La génération la plus haute est prise ;
#      son <répertoire>.meta.json doit porter un `server_plugin_id` que manifest.json associe à ce
#      nom. Une génération plus ancienne au contenu différent est signalée, sans bloquer.
#   2. ~/.claude/skills/synced/<bucket>/<nom>/ (emplacement d'origine), si le skill n'est pas
#      sous 1. S'il est aux deux endroits, 1 prime ; un contenu différent sous 2 est signalé.
# Sans argument : les skills déjà présents dans .claude/skills/. Un nouveau skill se nomme en
# argument ; les autres skills du compte ne sont jamais copiés. Un skill fourni par un plugin à
# plusieurs skills (<plugin>/skills/<autre nom>/) n'est pas importé par ce script.
# Contrôles, pour tous les skills avant toute écriture (tout ou rien) : nom en [a-z0-9-], un seul
# <bucket> par emplacement, SKILL.md présent côté compte, `name:` du frontmatter égal au nom,
# aucun lien symbolique, aucune modification non commitée ni fichier non suivi sous
# .claude/skills/<nom>/. Les .DS_Store ne sont ni comparés ni copiés. Le script ne commite pas.
# Lancer d'abord avec -n : le diff montre ce que la génération retenue changerait.
# Codes de retour : 0 copié ou rien à copier (ou accepté avec -n), 1 usage, 2 refus ou échec.
set -u
export LC_ALL=C

nom="importer-skills"

usage() {
  echo "usage : $nom [-n] [<nom>...]" >&2
  exit 1
}

refus() {
  printf '%s : refus : %s\n' "$nom" "$*" >&2
  exit 2
}

blanc=0
while [ $# -gt 0 ]; do
  case "$1" in
    -n) blanc=1; shift ;;
    --) shift; break ;;
    -*) usage ;;
    *) break ;;
  esac
done

racine="$(cd "$(dirname "$0")/.." && pwd -P)" || refus "racine du dépôt introuvable"
haut="$(git -C "$racine" rev-parse --show-toplevel 2>/dev/null)" || refus "$racine n'est pas un dépôt git"
haut="$(cd "$haut" && pwd -P)"
[ "$haut" = "$racine" ] || refus "$racine n'est pas la racine du dépôt git ($haut)"
skills="$racine/.claude/skills"
[ -L "$skills" ] && refus "$skills est un lien symbolique"

# Copies synchronisées du compte : par emplacement, un seul <bucket> porteur d'un manifest.json.
plugins_synced="$HOME/.claude/plugins/synced"
skills_synced="$HOME/.claude/skills/synced"
relance="lancer une session Claude Code, ou claude -p hors du dépôt"

# bucket_de RACINE : pose `trouve` (chemin du <bucket>, vide s'il n'y en a pas) ; plusieurs : refus.
trouve=""
bucket_de() {
  local m
  local -a liste
  liste=()
  trouve=""
  for m in "$1"/*/manifest.json; do
    [ -f "$m" ] && liste+=("${m%/manifest.json}")
  done
  case ${#liste[@]} in
    0) ;;
    1) trouve="${liste[0]}" ;;
    *) refus "plusieurs copies synchronisées dans $1 : $(printf '%s ' "${liste[@]##*/}")" ;;
  esac
}
bucket_de "$plugins_synced"
compte_plugins="$trouve"
bucket_de "$skills_synced"
compte_skills="$trouve"
[ -n "$compte_plugins$compte_skills" ] \
  || refus "aucune copie synchronisée dans $plugins_synced ni dans $skills_synced ($relance)"

noms=()
if [ $# -gt 0 ]; then
  noms=("$@")
else
  for f in "$skills"/*/SKILL.md; do
    [ -f "$f" ] || continue
    d="${f%/SKILL.md}"
    noms+=("${d##*/}")
  done
  [ ${#noms[@]} -gt 0 ] || refus "aucun skill dans $skills ; nommer le skill à importer"
fi
for s in "${noms[@]}"; do
  case "$s" in
    "" | -* | *[!a-z0-9-]*)
      echo "$nom : nom invalide : « $s » (attendu : [a-z0-9-])" >&2
      usage
      ;;
  esac
done

# name: du frontmatter (bloc --- … --- en tête du fichier).
nom_frontmatter() {
  awk '
    { sub(/\r$/, "") }
    NR == 1 { if ($0 != "---") exit; next }
    /^---[[:space:]]*$/ { exit }
    /^name:/ {
      sub(/^name:[[:space:]]*/, ""); sub(/[[:space:]]*$/, "")
      gsub(/^["\047]|["\047]$/, "")
      print; exit
    }' "$1"
}

# id_meta FICHIER : `server_plugin_id` d'un <répertoire>.meta.json.
id_meta() {
  sed -n 's/.*"server_plugin_id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$1" | head -n 1
}

# au_manifeste MANIFESTE ID NOM : vrai si un plugin du manifeste porte cet identifiant et ce nom.
au_manifeste() {
  awk -v id="$2" -v n="$3" '
    BEGIN { RS = "{" }
    index($0, "\"pluginId\"") {
      if ($0 ~ ("\"pluginId\"[[:space:]]*:[[:space:]]*\"" id "\"") &&
          $0 ~ ("\"name\"[[:space:]]*:[[:space:]]*\"" n "\"")) ok = 1
    }
    END { exit ok ? 0 : 1 }' "$1"
}

# generation REPERTOIRE NOM : numéro de génération d'un répertoire de plugin (<nom> : 1,
# <nom>~gN : N) ; rien si le répertoire n'est pas une génération de ce nom.
generation() {
  local base="${1##*/}" g
  if [ "$base" = "$2" ]; then
    echo 1
    return
  fi
  case "$base" in
    "$2"~g*) ;;
    *) return ;;
  esac
  g="${base#"$2"~g}"
  case "$g" in
    "" | *[!0-9]*) return ;;
  esac
  echo "$g"
}

# source_de NOM : pose `src` (répertoire du skill côté compte), `origine` (texte) et `avis`
# (lignes d'information, vide le plus souvent). Refus si le skill est introuvable ou incohérent.
src=""
origine=""
avis=""
source_de() {
  local s="$1" d g max=0 choisi="" meta id
  src=""
  origine=""
  avis=""
  if [ -n "$compte_plugins" ]; then
    for d in "$compte_plugins/$s" "$compte_plugins/$s"~g*; do
      [ -e "$d" ] || [ -L "$d" ] || continue
      g="$(generation "$d" "$s")"
      [ -n "$g" ] || continue
      [ -L "$d" ] && refus "$s : $d est un lien symbolique"
      [ -L "$d/skills" ] && refus "$s : $d/skills est un lien symbolique"
      [ -L "$d/skills/$s" ] && refus "$s : $d/skills/$s est un lien symbolique"
      [ -f "$d/skills/$s/SKILL.md" ] || continue
      if [ "$g" -gt "$max" ]; then
        max="$g"
        choisi="$d"
      fi
    done
  fi
  if [ -n "$choisi" ]; then
    meta="$choisi.meta.json"
    [ -f "$meta" ] || refus "$s : $meta absent, copie synchronisée incomplète ($relance)"
    id="$(id_meta "$meta")"
    [ -n "$id" ] || refus "$s : server_plugin_id illisible dans $meta"
    case "$id" in
      *[!A-Za-z0-9_-]*) refus "$s : server_plugin_id inattendu dans $meta : « $id »" ;;
    esac
    au_manifeste "$compte_plugins/manifest.json" "$id" "$s" \
      || refus "$s : $id (${choisi##*/}) n'est pas associé à ce nom dans $compte_plugins/manifest.json ($relance)"
    src="$choisi/skills/$s"
    origine="plugin, génération $max"
    for d in "$compte_plugins/$s" "$compte_plugins/$s"~g*; do
      [ "$d" = "$choisi" ] && continue
      g="$(generation "$d" "$s")"
      [ -n "$g" ] || continue
      [ -f "$d/skills/$s/SKILL.md" ] || continue
      diff -rq -x .DS_Store "$d/skills/$s" "$src" >/dev/null 2>&1 \
        || avis="$avis  génération $g (${d##*/}) : contenu différent, ignorée
"
    done
    if [ -n "$compte_skills" ] && [ -f "$compte_skills/$s/SKILL.md" ]; then
      diff -rq -x .DS_Store "$compte_skills/$s" "$src" >/dev/null 2>&1 \
        || avis="$avis  ancien emplacement ($compte_skills/$s) : contenu différent, ignoré
"
    fi
    return
  fi
  if [ -n "$compte_skills" ]; then
    [ -L "$compte_skills/$s" ] && refus "$s : $compte_skills/$s est un lien symbolique"
    if [ -f "$compte_skills/$s/SKILL.md" ]; then
      src="$compte_skills/$s"
      origine="ancien emplacement"
      return
    fi
  fi
  refus "$s : absent de la copie synchronisée (cherché : ${compte_plugins:-$plugins_synced}/$s[~gN]/skills/$s, ${compte_skills:-$skills_synced}/$s ; téléversé sur claude.ai ? $relance)"
}

# Contrôles : tous les skills avant toute écriture.
sources=()
origines=()
avis_tous=()
for s in "${noms[@]}"; do
  source_de "$s"
  n="$(nom_frontmatter "$src/SKILL.md")"
  [ "$n" = "$s" ] || refus "$s : le frontmatter de $src/SKILL.md porte name: « $n »"
  [ -z "$(find "$src" -type l -print)" ] || refus "$s : lien symbolique dans $src"
  [ -L "$skills/$s" ] && refus "$s : $skills/$s est un lien symbolique"
  sale="$(git -C "$racine" status --porcelain --untracked-files=all -- ".claude/skills/$s")" \
    || refus "$s : git status en échec"
  [ -z "$sale" ] || refus "$s : modifications non commitées ou fichiers non suivis dans .claude/skills/$s :
$sale"
  sources+=("$src")
  origines+=("$origine")
  avis_tous+=("$avis")
done

# Comparaison dépôt → compte.
etats=()
i=0
for s in "${noms[@]}"; do
  src="${sources[i]}"
  dst="$skills/$s"
  if [ ! -e "$dst" ]; then
    e="nouveau"
  else
    diff -rq -x .DS_Store "$dst" "$src" >/dev/null 2>&1
    case $? in
      0) e="identique" ;;
      1) e="modifié" ;;
      *) refus "$s : comparaison impossible ($dst, $src)" ;;
    esac
  fi
  etats[i]="$e"
  echo "$s : $e (${origines[i]})"
  [ -n "${avis_tous[i]}" ] && printf '%s' "${avis_tous[i]}"
  if [ "$blanc" -eq 1 ]; then
    case "$e" in
      modifié) diff -ru -x .DS_Store "$dst" "$src" ;;
      nouveau) (cd "$src" && find . -type f ! -name .DS_Store | sort | sed 's|^\./|  + |') ;;
    esac
  fi
  i=$((i + 1))
done

[ "$blanc" -eq 1 ] && exit 0

# Copie : dossier temporaire, puis remplacement du dossier du dépôt.
tmp=""
trap '[ -n "$tmp" ] && rm -rf "$tmp"' EXIT
i=0
for s in "${noms[@]}"; do
  e="${etats[i]}"
  src="${sources[i]}"
  i=$((i + 1))
  [ "$e" = "identique" ] && continue
  mkdir -p "$skills" || refus "création de $skills impossible"
  tmp="$skills/.import-$s.$$"
  cp -R "$src" "$tmp" || refus "$s : copie vers $tmp en échec"
  find "$tmp" -name .DS_Store -type f -exec rm -f {} + || refus "$s : retrait des .DS_Store en échec"
  rm -rf "${skills:?}/$s" || refus "$s : retrait de l'ancien $skills/$s en échec"
  mv "$tmp" "$skills/$s" || refus "$s : remplacement de $skills/$s en échec"
  tmp=""
  echo "copié : $s"
done

git -C "$racine" status --short --untracked-files=all -- .claude/skills
