#!/usr/bin/env bash
# VIA-0 : dix rejeux de A4, rootstock remis à l'état de départ après chacun par `lepton file remove`.
# La remise est contrôlée par instantané ; un écart arrête la série.
# Sortie : une ligne « rejeu verdict code durée remise » par exécution, dans releves/rejeux.tsv.
set -u
ici=$(cd "$(dirname "$0")" && pwd)
essai=/Users/cle_d_anton/lepton-tools-dev/essais/via-0
racine=$essai/rejeux
fichier=$racine/trunk/sys/user/via0/etc/essai_a4.c
instantane=$ici/../../../devenv/rapports/env-69-extension/instantane.py
depart=$essai/releves/depart.tsv
table=$essai/releves/rejeux.tsv

remettre() {    # <relevé obtenu>
  [ -L "$fichier" ] && { lepton file remove -C "$racine" "$fichier" >>"$essai/releves/remises.log" 2>&1 || return 1; }
  python3 "$instantane" "$racine" "$1" && cmp -s "$depart" "$1"
}

cp "$essai/releves/mise-au-point-1/avant.tsv" "$depart"
remettre "$essai/releves/remise-0.tsv" || { echo "état de départ non retrouvé" >&2; exit 1; }
printf 'rejeu\tverdict\tcode\tduree_s\tremise\n' >"$table"
for i in 01 02 03 04 05 06 07 08 09 10; do
  node "$ici/a4.mjs" rejeux "rejeu-$i" >/dev/null 2>"$essai/releves/rejeu-$i.err"
  code=$?
  champs=$(python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["verdict"], d["duree_s"])' \
    "$essai/releves/rejeu-$i/resultat.json")
  remise=identique
  remettre "$essai/releves/remise-$i.tsv" || remise=ÉCART
  printf '%s\t%s\t%s\t%s\t%s\n' "$i" "${champs% *}" "$code" "${champs#* }" "$remise" | tee -a "$table"
  [ "$remise" = identique ] || exit 1
done
