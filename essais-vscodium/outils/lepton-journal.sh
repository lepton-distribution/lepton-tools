#!/usr/bin/env bash
# Enveloppe de lepton (réglage lepton.path du profil d'essai) : journalise chaque appel.
# Reprise de doc/devenv/rapports/env-69-extension/lepton-horodate.sh, sans chemin de poste : le socle
# la copie dans le répertoire du scénario, à côté de `lepton-reel` (lien vers lepton) ; elle y écrit
# appels.log. Ligne : <ms depuis l'époque> début|fin <pid> <code> <arguments>.
ici=$(cd "$(dirname "$0")" && pwd)
ms() { perl -MTime::HiRes=time -e 'printf "%d", time()*1000'; }
# Choix de la sonde sans carte (VIA-4, PA-V9) : `probe list` simulé si le scénario a posé la liste à côté de
# l'enveloppe ; le début porte « simulé » au lieu de « - ». Tout autre appel va au vrai lepton.
if [ "$1 $2" = "probe list" ] && [ -f "$ici/sondes-simulees.json" ]; then
  echo "$(ms) début $$ simulé $*" >>"$ici/appels.log"
  cat "$ici/sondes-simulees.json"
  echo "$(ms) fin $$ 0 $*" >>"$ici/appels.log"
  exit 0
fi
echo "$(ms) début $$ - $*" >>"$ici/appels.log"
"$ici/lepton-reel" "$@"
code=$?
echo "$(ms) fin $$ $code $*" >>"$ici/appels.log"
exit $code
