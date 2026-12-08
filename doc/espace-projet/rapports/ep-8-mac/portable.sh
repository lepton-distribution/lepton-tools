#!/usr/bin/env bash
# EP-8 (C5) : essai portable d'EP-4 (rapports/ep-4-generation.md §5), rejoué sur un hôte.
# Usage : portable.sh <rootstock de référence> <essai E> <sortie versionnée>
#   <E>/origine : copie par tar du rootstock de référence, sans build/ ; lepton generate (deux fois),
#   lepton check. <E>/autre/chemin/copie : copie par tar de <E>/origine, sans régénération ; construction
#   host et qemu-mps2-an386-freertos, fumée QEMU. La chaîne Arm est lue dans le fichier de poste
#   du greffon projet de la copie (outils.chaine), jamais dans une variable à défaut.
# Relevés versionnés (chemins normalisés : <A> origine, <B> copie, <REF>, <HOME>) : resume.txt (comparable d'un
# hôte à l'autre), absolus-cles.txt (clés JSON des chaînes absolues de l'espace), absolus.txt et
# poste.json (valeurs propres à l'hôte, informatifs), *.log (journaux).
# Seul <E> est écrit ; le rootstock de référence est lu seulement.
set -u
export LC_ALL=C PYTHONDONTWRITEBYTECODE=1
REF=$(cd "${1:?rootstock de référence}" && pwd)
E=${2:?essai}
OUT=${3:?sortie}
case $E in "$HOME"/lepton-tools-dev/essais/?*) ;; *) echo "$E hors d'essais/" >&2; exit 2 ;; esac
[ -e "$E" ] && { echo "$E existe déjà" >&2; exit 2; }
here=$(cd "$(dirname "$0")" && pwd)
LI=$here/../../../devenv/rapports/env-53-mac/liens.py
POSTE_REL=trunk/sys/user/lepton-basic/lepton-poste.json
preset=qemu-mps2-an386-freertos
A=$E/origine B=$E/autre/chemin/copie brut=$E/brut
mkdir -p "$A" "$brut" "$OUT"
copie() { mkdir -p "$2" && tar -C "$1" --exclude=./build -cf - . | tar -C "$2" -xf -; }
norm() { sed -e "s#$B#<B>#g" -e "s#$A#<A>#g" -e "s#$REF#<REF>#g" -e "s#$HOME#<HOME>#g"; }
r() {   # r <nom> <répertoire> <commande…> : journal <nom>.log, code en dernière ligne
  local nom=$1 dir=$2; shift 2
  ( cd "$dir" && "$@" ) >"$brut/$nom.log" 2>&1; echo "code=$?" >>"$brut/$nom.log"
  tail -1 "$brut/$nom.log"
}
espace() { find "$1" -maxdepth 1 -name '*.code-workspace' | head -1; }
absolus() {   # chaînes absolues de l'espace : « clé<TAB>valeur »
  python3 -I -c '
import json, re, sys
def walk(o, k):
    if isinstance(o, dict):
        for c, v in o.items(): walk(v, k + "/" + c)
    elif isinstance(o, list):
        for i, v in enumerate(o): walk(v, k + "/[]")
    elif isinstance(o, str) and o.startswith("/"):
        print(k + "\t" + o)
walk(json.loads(re.sub(r"(?m)^\s*//.*$", "", open(sys.argv[1]).read())), "")' "$1" | sort
}

{
  echo "hôte $(uname -sm)"
  copie "$REF" "$A"; echo "copie origine code=$?"
  echo "origine liens $(python3 -I "$LI" "$A/trunk" 2>&1 >/dev/null)"
  echo "generate-1 $(r generate-1 "$A" lepton generate)"
  WA=$(espace "$A"); cp "$WA" "$brut/espace-1.json"
  echo "generate-2 $(r generate-2 "$A" lepton generate)"
  cmp -s "$brut/espace-1.json" "$WA" && echo "régénération : espace identique" || echo "régénération : espace DIFFÉRENT"
  echo "check $(r check "$A" lepton check)"
  absolus "$WA" | norm >"$OUT/absolus.txt"
  cut -f1 "$OUT/absolus.txt" >"$OUT/absolus-cles.txt"
  echo "chaînes absolues $(wc -l <"$OUT/absolus.txt" | tr -d ' ') ; hors /settings/lepton.poste.* $(grep -vc '^/settings/lepton\.poste\.' "$OUT/absolus-cles.txt")"
  echo "mentions dans l'espace : origine $(grep -c "$A/" "$WA") ; référence $(grep -c "$REF/" "$WA")"
  [ -f "$A/$POSTE_REL" ] && norm <"$A/$POSTE_REL" >"$OUT/poste.json"
  echo "fichier de poste : $([ -f "$A/$POSTE_REL" ] && echo présent || echo absent) ; lien $([ -L "$A/$POSTE_REL" ] && echo oui || echo non)"
  chaine=$(python3 -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["outils"]["chaine"])' "$A/$POSTE_REL")
  copie "$A" "$B"; echo "copie code=$?"
  WB=$(espace "$B")
  cmp -s "$WA" "$WB" && echo "espace de la copie = espace de l'origine" || echo "espace de la copie DIFFÉRENT"
  echo "copie liens $(python3 -I "$LI" "$B/trunk" 2>&1 >/dev/null)"
  echo "copie : mentions de l'origine dans l'espace $(grep -c "$A/" "$WB")"
  export PATH="$chaine:$PATH"
  echo "cmake host $(r cmake-host "$B/trunk" cmake --preset host)"
  echo "build host $(r build-host "$B/trunk" cmake --build "$B/build/host")"
  echo "cmake $preset $(r cmake-$preset "$B/trunk" cmake --preset "$preset")"
  echo "build $preset $(r build-$preset "$B/trunk" cmake --build "$B/build/$preset")"
  echo "fumée $preset $(r fumee-$preset "$B/trunk" ctest --preset "$preset" -L smoke --output-on-failure)"
  grep -h 'tests passed' "$brut/fumee-$preset.log"
  cc=$B/build/$preset/compile_commands.json
  echo "compile_commands : $([ -f "$cc" ] && echo présent || echo absent) ; mentions de l'origine $(grep -c "$A/" "$cc" 2>/dev/null) ; de la référence $(grep -c "$REF/" "$cc" 2>/dev/null)"
  echo "copie trunk : réguliers $(find "$B/trunk" -type f ! -name .scion.grafted.list ! -name .DS_Store | wc -l | tr -d ' ') ; cassés $(find -L "$B/trunk" -type l | wc -l | tr -d ' ') ; __pycache__ $(find "$B/trunk" -name __pycache__ | wc -l | tr -d ' ')"
} 2>&1 | norm >"$OUT/resume.txt"
for f in "$brut"/*.log; do norm <"$f" >"$OUT/$(basename "$f")"; done
cat "$OUT/resume.txt"
