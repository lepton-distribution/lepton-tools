#!/usr/bin/env bash
# EP-7 (D41, D42) : commandes qui passent par le contrôle final du trunk (`finish`), lancées sur un
# trunk cohérent et sur un trunk déjà incohérent (clone d'un greffon déclaré supprimé hors de
# lepton : 3 liens cassés) ; retrait de ce greffon (D37) et répertoire laissé dans depots/ (D42).
# EP-8 (C5) : repris de ../ep-7-lepton/audit.sh ; seules différences : copies par tar (rsync est
# absent de la VM Debian), rootstock de référence en 4e argument (jamais une variable à défaut),
# son chemin normalisé en <REF> dans les relevés versionnés.
# Usage : audit-ep7.sh <essai E> <phase> <sortie versionnée> <rootstock de référence>
#   <E>/base : rootstock de projet ep7 créé par `lepton seed new` (greffons clonés depuis le
#   rootstock de référence en file://), dépôts des greffons d'essai (lepton scion new --no-seed),
#   modèles « coherent » et « incoherent » ; créé au premier appel, jamais modifié ensuite.
#   <E>/<phase>/<modèle>-<cas>/rs : une copie du modèle par cas ; <E>/<phase>/brut : relevés bruts.
# Le lepton relevé est celui du PATH ; tous les cas sont relevés (variables LEPTON et CAS
# d'EP-7 retirées).
# Seuls des essais sont écrits ; le rootstock de référence est lu seulement.
set -u
export LC_ALL=C PYTHONDONTWRITEBYTECODE=1
E=$1 phase=$2 vers=$3
REF=$(cd "${4:?rootstock de référence}" && pwd)
LEPTON=lepton
here=$(cd "$(dirname "$0")" && pwd)
RL=$here/../../../devenv/rapports/env-51-messages/releve.sh
ETAT=$here/../../../devenv/rapports/env-55-url-file/etat.sh
SUP=$here/../../../../scripts/supprimer-essai.sh
[ -d "$REF/trunk/sys/user/lepton-basic" ] || { echo "$REF : pas de greffon lepton-basic" >&2; exit 2; }
copie() { mkdir -p "$2" && tar -C "$1" -cf - . | tar -C "$2" -xf -; }
B=$E/base P=$E/$phase brut=$E/$phase/brut
LIB=sys/root/src/lib
case $E in "$HOME"/lepton-tools-dev/essais/?*) ;; *) echo "$E hors d'essais/" >&2; exit 2 ;; esac
[ -e "$P" ] && { echo "$P existe déjà" >&2; exit 2; }
mkdir -p "$brut" "$vers"

# --- base (une fois) ---------------------------------------------------------------------------
if [ ! -d "$B/incoherent/trunk" ]; then
  mkdir -p "$B"
  {
    "$LEPTON" seed new ep7 -C "$B/coherent" --bsp qemu-mps2-an386 --backend freertos \
      --mkconf "$REF/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml" \
      --origin "lepton-noyau=file://localhost$REF/depots/lepton/original/master@master" \
      --origin "qemu-mps2=file://localhost$REF/depots/lepton/family-qemu-mps2/master@master" \
      --origin "qemu-mps2-an386=file://localhost$REF/depots/lepton/bsp-qemu-mps2-an386/master@master"
    # dépôts des greffons d'essai, sur une copie jetable (scion new --no-seed n'écrit que le dépôt)
    copie "$B/coherent" "$B/prep"
    for g in ep7lib:d7lib ep7lib2:d7lib2 ep7lib2:d7lib2b ep7lib3:d7lib3; do
      (cd "$B/prep" && "$LEPTON" scion new "${g%%:*}" --type bibliotheque --repo "$B/${g#*:}" --no-seed --no-cmake)
    done
    cd "$B/coherent" || exit 2
    "$LEPTON" seed add ep7lib "file://$B/d7lib" --type bibliotheque --no-cmake
    "$LEPTON" seed add ep7lib2 "file://$B/d7lib2" --type bibliotheque --no-cmake
    "$LEPTON" generate
    git -C depots/lepton-project/ep7 add -A && git -C depots/lepton-project/ep7 commit -qm "EP-7 : presets"
    "$LEPTON" seed lock
    git -C depots/lepton-seed/ep7 add -A && git -C depots/lepton-seed/ep7 commit -qm "EP-7 : greffons d'essai, verrou"
    cd - >/dev/null
    copie "$B/coherent" "$B/incoherent"
    "$SUP" "$B/incoherent/depots/lepton/library-ep7lib/master"
  } >"$B/base.log" 2>&1 || { echo "base : échec ($B/base.log)" >&2; exit 2; }
fi
bash "$ETAT" "$B/coherent" "$brut/etat-coherent" >/dev/null
bash "$ETAT" "$B/incoherent" "$brut/etat-incoherent" >/dev/null

printf 'cas\tcode\tétat changé\tmessage\n' >"$brut/resume.tsv"
# pas <modèle> <cas> <préparation|-> <commande…> : copie du modèle, relevé, comparaison au modèle
pas() {
  local m=$1 nom=$1-$2 prep=$3 R=$P/$1-$2/rs f ch msg
  shift 3
  copie "$B/$m" "$R"
  [ "$prep" = - ] || (cd "$R" && eval "$prep") >>"$brut/journal.txt" 2>&1
  bash "$RL" "$brut" "$nom" "$R" "$@" >>"$brut/journal.txt" 2>&1
  bash "$ETAT" "$R" "$brut/etat-$nom" >/dev/null
  ch=""
  for f in liens casses reguliers graine grafted depots; do
    cmp -s "$brut/etat-$m/$f.txt" "$brut/etat-$nom/$f.txt" || ch="$ch$f "
  done
  [ -n "$ch" ] || ch="="
  echo "$ch" >"$brut/$nom.change"
  msg=$(grep -m1 -E '^lepton: (erreur|attention)|^scion' "$brut/$nom.err" | cut -c1-160)
  [ -n "$msg" ] || msg=$(grep -m1 . "$brut/$nom.out" | cut -c1-160)
  printf '%s\t%s\t%s\t%s\n' "$nom" "$(cat "$brut/$nom.code")" "$ch" "$msg" >>"$brut/resume.tsv"
  printf '%s\tcode %s\tchangé : %s\n' "$nom" "$(cat "$brut/$nom.code")" "$ch"
}

# XML de la graine hors du greffon projet, XML du projet retiré du greffon projet : seule voie vers
# `finish` pour `seed mkconf import` (sinon refus « déjà fourni par le greffon du projet » ou « existe déjà »)
XMLOUT="git -C depots/lepton-project/ep7 rm -q scion/sys/user/ep7/etc/mkconf_ep7.xml scion/sys/user/ep7/etc/.boot scion/sys/user/ep7/etc/.init && scion graft --scion lepton@project-ep7 && python3 -c 'import json,sys;p=sys.argv[1];d=json.load(open(p));d[\"mklepton_xml\"]=\"sys/user/ailleurs/etc/mkconf_ailleurs.xml\";open(p,\"w\").write(json.dumps(d,ensure_ascii=False,indent=2)+\"\n\")' depots/lepton-seed/ep7/scion/.scion/lepton-graine.json"
COMMIT2="git -C depots/lepton/library-ep7lib2/master commit -q --allow-empty -m 'EP-7 : commit hors verrou'"

for m in coherent incoherent; do
  pas $m mkconf-import "$XMLOUT" "$LEPTON" seed mkconf import "$REF/trunk/sys/user/lepton-basic/etc/mkconf_tauon_basic_qemu_mps2.xml"
  pas $m seed-add - "$LEPTON" seed add ep7lib3 "file://$B/d7lib3" --type bibliotheque --no-cmake
  pas $m seed-remove - "$LEPTON" seed remove ep7lib2 --no-cmake
  pas $m seed-replace - "$LEPTON" seed replace ep7lib2 "file://$B/d7lib2b" --no-cmake
  pas $m lock-restore "$COMMIT2" "$LEPTON" seed lock --restore --no-cmake
  pas $m file-add - "$LEPTON" file add "trunk/$LIB/ep7lib2/nouveau.c"
  pas $m file-remove - "$LEPTON" file remove "trunk/$LIB/ep7lib2/ep7lib2.c"
  pas $m file-mv - "$LEPTON" file mv "trunk/$LIB/ep7lib2/ep7lib2.c" "trunk/$LIB/ep7lib2/renomme.c"
  pas $m dir-add - "$LEPTON" dir add "trunk/$LIB/ep7lib2/sous" --scion ep7lib2
  pas $m dir-remove "$LEPTON dir add trunk/$LIB/ep7lib2/sous --scion ep7lib2" "$LEPTON" dir remove "trunk/$LIB/ep7lib2/sous" --scion ep7lib2
  pas $m graft - "$LEPTON" graft --no-cmake
  pas $m graft-scion - "$LEPTON" graft --scion ep7lib2 --no-cmake
  pas $m generate - "$LEPTON" generate
  pas $m check - "$LEPTON" check
done
# Réparation et D42 : retrait du greffon sans clone (nom, suffixe, --purge)
pas incoherent remove-sans-clone - "$LEPTON" seed remove ep7lib --no-cmake
pas incoherent remove-sans-clone-suffixe - "$LEPTON" seed remove library-ep7lib --no-cmake
pas incoherent remove-sans-clone-purge - "$LEPTON" seed remove ep7lib --purge --no-cmake
# D42 : retrait d'un greffon cloné, avec --purge (scion retire le clone et ses parents vides)
pas coherent remove-purge - "$LEPTON" seed remove ep7lib --purge --no-cmake

U=$(id -un)
for f in "$brut"/*.cmd "$brut"/*.out "$brut"/*.err "$brut"/*.code "$brut"/*.change "$brut"/resume.tsv; do
  [ -e "$f" ] || continue
  sed -e "s#$P#<P>#g" -e "s#$B#<B>#g" -e "s#$E#<E>#g" -e "s#$REF#<REF>#g" -e "s#$HOME#<HOME>#g" -e "s#~$U/#~<U>/#g" \
    "$f" >"$vers/$(basename "$f")"
done
for f in "$brut"/etat-*/depots.txt; do
  d=$(basename "$(dirname "$f")")
  sed -e "s#$REF#<REF>#g" -e "s#$HOME#<HOME>#g" "$f" >"$vers/$d.depots.txt"
done
