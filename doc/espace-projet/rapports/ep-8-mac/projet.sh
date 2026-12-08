#!/usr/bin/env bash
# EP-8 (C5) : projet neuf avec greffon de type projet (EP-1), par scripts/bout-en-bout.sh, puis
# premier lepton generate (fichier de poste créé et greffé, espace portable : EP-4).
# Usage : projet.sh <rootstock de référence> <essai E> <sortie versionnée>
#   Les variables lues à défaut par bout-en-bout.sh sont posées ici, explicitement, pour ce seul
#   script (jamais héritées du terminal) : LEPTON=lepton, LEPTON_REF_ROOTSTOCK=<référence>,
#   ARM_GCC_BIN=outils.chaine du fichier de poste de la référence.
# Relevés versionnés (chemins normalisés : <E>, <REF>, <HOME>) : resume.txt, etapes.txt (lignes
# « == » du journal), greffon-projet.txt (fichiers suivis, .gitignore, déclaration de scion),
# absolus-cles.txt (clés JSON des chaînes absolues de l'espace), poste.json (informatif).
set -u
export LC_ALL=C PYTHONDONTWRITEBYTECODE=1
REF=$(cd "${1:?rootstock de référence}" && pwd)
E=${2:?essai}
OUT=${3:?sortie}
case $E in "$HOME"/lepton-tools-dev/essais/?*) ;; *) echo "$E hors d'essais/" >&2; exit 2 ;; esac
[ -e "$E" ] && { echo "$E existe déjà" >&2; exit 2; }
here=$(cd "$(dirname "$0")" && pwd)
T=$(cd "$here/../../../.." && pwd)
mkdir -p "$E" "$OUT"
E=$(cd "$E" && pwd)
R=$E/rootstock G=$R/depots/lepton-project/bout-en-bout
POSTE_REL=trunk/sys/user/bout-en-bout/lepton-poste.json
norm() { sed -e "s#$E#<E>#g" -e "s#$REF#<REF>#g" -e "s#$HOME#<HOME>#g"; }
export LEPTON=lepton
export LEPTON_REF_ROOTSTOCK=$REF
ARM_GCC_BIN=$(python3 -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["outils"]["chaine"])' \
  "$REF/trunk/sys/user/lepton-basic/lepton-poste.json") || exit 2
export ARM_GCC_BIN
{
  echo "hôte $(uname -sm)"
  bash "$T/scripts/bout-en-bout.sh" "$E" >"$E/bout-en-bout.out" 2>&1; echo "bout-en-bout code=$?"
  tail -1 "$E/bout-en-bout.log"
  grep -h 'tests passed' "$E/bout-en-bout.log"
  (cd "$R" && lepton generate) >"$E/generate.log" 2>&1; echo "generate code=$?"
  echo "fichier de poste : $([ -f "$R/$POSTE_REL" ] && echo présent || echo absent) ; lien $([ -L "$R/$POSTE_REL" ] && echo oui || echo non) ; suivi par git $(git -C "$G" ls-files --error-unmatch scion/sys/user/bout-en-bout/lepton-poste.json >/dev/null 2>&1 && echo oui || echo non) ; greffon projet modifs $(git -C "$G" status --porcelain | wc -l | tr -d ' ')"
  W=$(find "$R" -maxdepth 1 -name '*.code-workspace' | head -1)
  echo "espace $(basename "$W") ; mentions du rootstock $(grep -c "$R/" "$W")"
  git -C "$G" status --porcelain | sed 's/^/greffon projet modifié : /'
  echo "check $( (cd "$R" && lepton check) >"$E/check.log" 2>&1; echo "code=$?")"
} 2>&1 | norm >"$OUT/resume.txt"
grep '^== ' "$E/bout-en-bout.log" >"$OUT/etapes.txt"
{
  echo "-- fichiers suivis"; git -C "$G" ls-files
  echo "-- .gitignore"; cat "$G/.gitignore" 2>&1
  echo "-- scion/.scion/.scion.ignored.grafted"; cat "$G/scion/.scion/.scion.ignored.grafted" 2>&1
} | norm >"$OUT/greffon-projet.txt"
W=$(find "$R" -maxdepth 1 -name '*.code-workspace' | head -1)
python3 -I -c '
import json, re, sys
def walk(o, k):
    if isinstance(o, dict):
        for c, v in o.items(): walk(v, k + "/" + c)
    elif isinstance(o, list):
        for v in o: walk(v, k + "/[]")
    elif isinstance(o, str) and o.startswith("/"):
        print(k)
walk(json.loads(re.sub(r"(?m)^\s*//.*$", "", open(sys.argv[1]).read())), "")' "$W" | sort >"$OUT/absolus-cles.txt"
[ -f "$R/$POSTE_REL" ] && norm <"$R/$POSTE_REL" >"$OUT/poste.json"
for f in bout-en-bout.out generate.log check.log; do norm <"$E/$f" >"$OUT/$f"; done
cat "$OUT/resume.txt"
