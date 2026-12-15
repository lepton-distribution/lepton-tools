#!/usr/bin/env bash
# VIA-0 : enveloppe de lepton (réglage lepton.path du profil d'essai),
# reprise de doc/devenv/rapports/env-69-extension/lepton-horodate.sh.
# Journal : <ms depuis l'époque> début|fin <pid> <code> <arguments>.
journal=/Users/cle_d_anton/lepton-tools-dev/essais/via-0/releves/appels.log
ms() { perl -MTime::HiRes=time -e 'printf "%d", time()*1000'; }
echo "$(ms) début $$ - $*" >>"$journal"
/Users/cle_d_anton/.local/bin/lepton "$@"
code=$?
echo "$(ms) fin $$ $code $*" >>"$journal"
exit $code
