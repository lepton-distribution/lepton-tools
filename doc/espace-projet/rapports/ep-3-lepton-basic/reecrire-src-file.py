#!/usr/bin/env python3
"""reecrire-src-file.py — EP-3 (PA-E6) : src_file des XML du greffon lepton-basic.

Usage : python3 -I reecrire-src-file.py <dépôt du greffon>
Dans <dépôt>/scion/sys/user/lepton-basic/etc/mkconf_*.xml, remplace le préfixe
src_file="sys/user/tauon-basic/ par src_file="sys/user/lepton-basic/. Aucune autre ligne ne
change. Contrôles : 5 XML, exactement 2 remplacements par XML, chaque fichier désigné présent
dans le greffon. Rejouable : un XML déjà réécrit est signalé et laissé tel quel (code 0).
Code de retour : 0 succès, 1 écart.
"""
import re
import sys
from pathlib import Path

AVANT, APRES = 'src_file="sys/user/tauon-basic/', 'src_file="sys/user/lepton-basic/'
ATTENDUS = 5

depot = Path(sys.argv[1]).resolve()
scion = depot / "scion"
xmls = sorted((scion / "sys/user/lepton-basic/etc").glob("mkconf_*.xml"))
if len(xmls) != ATTENDUS:
    sys.exit(f"{len(xmls)} XML trouvés, {ATTENDUS} attendus")
ecarts = 0
for xml in xmls:
    texte = xml.read_text(encoding="utf-8")
    n = texte.count(AVANT)
    if n == 0 and texte.count(APRES) == 2:
        print(f"{xml.name} : déjà réécrit")
    elif n != 2:
        print(f"{xml.name} : {n} occurrence(s) de {AVANT!r}, 2 attendues", file=sys.stderr)
        ecarts += 1
        continue
    else:
        xml.write_text(texte.replace(AVANT, APRES), encoding="utf-8")
        print(f"{xml.name} : 2 src_file réécrits")
    for src in re.findall(r'src_file="([^"]+)"', xml.read_text(encoding="utf-8")):
        if not (scion / src).is_file():
            print(f"{xml.name} : {src} absent du greffon", file=sys.stderr)
            ecarts += 1
sys.exit(1 if ecarts else 0)
