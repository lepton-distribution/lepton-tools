#!/usr/bin/env bash
# Enveloppe de lepton (réglage lepton.path du profil d'essai) : journalise chaque appel.
# Reprise de doc/devenv/rapports/env-69-extension/lepton-horodate.sh, sans chemin de poste : le socle
# la copie dans le répertoire du scénario, à côté de `lepton-reel` (lien vers lepton) ; elle y écrit
# appels.log. Ligne : <ms depuis l'époque> début|fin <pid> <code> <arguments>.
ici=$(cd "$(dirname "$0")" && pwd)
ms() { perl -MTime::HiRes=time -e 'printf "%d", time()*1000'; }
echo "$(ms) début $$ - $*" >>"$ici/appels.log"
"$ici/lepton-reel" "$@"
code=$?
echo "$(ms) fin $$ $code $*" >>"$ici/appels.log"
exit $code
