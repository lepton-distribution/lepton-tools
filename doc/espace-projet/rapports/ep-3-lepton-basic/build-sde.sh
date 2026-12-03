#!/usr/bin/env bash
# build-sde.sh ROOTSTOCK SORTIE PRESET... : construction à neuf dans ROOTSTOCK/build-sde/PRESET,
# SOURCE_DATE_EPOCH=0 (__DATE__/__TIME__ figés), empreintes de lepton.bin et lepton.elf dans SORTIE.
set -uo pipefail
rs="$(cd "$1" && pwd)"; out="$2"; shift 2; mkdir -p "$out"
presets=("$@"); set --
# shellcheck disable=SC1091
source "$rs/depots/lepton/original/master/scripts/lepton-env.sh" "$rs" >/dev/null || exit 1
export SOURCE_DATE_EPOCH=0
for p in "${presets[@]}"; do
  d="$rs/build-sde/$p"; rm -rf "$d"
  if cmake -S "$rs/trunk" --preset "$p" -B "$d" > "$out/$p.log" 2>&1 && cmake --build "$d" >> "$out/$p.log" 2>&1; then
    (cd "$d" && shasum -a 256 lepton.bin lepton.elf) | sed "s#^#$p #" >> "$out/empreintes.txt"
  else
    echo "$p ÉCHEC" >> "$out/empreintes.txt"
  fi
done
