#!/bin/sh
# Reconstruit tout ce qui est produit : cartes, décors, planches d'images, liste hors ligne.
set -e
cd "$(dirname "$0")/.."
node outils/monde.js
python3 outils/decor.py
python3 outils/atlas.py
python3 - <<'P'
import os, re
l = ['style.css'] + ['js/' + f for f in ('atlas.js', 'donnees.js', 'combat.js', 'enigme.js', 'cartes.js', 'son.js', 'jeu.js', 'exploration.js', 'bataille.js', 'menus.js')] + ['img/' + f for f in sorted(os.listdir('img'))]
s = open('sw.js').read(); s = re.sub(r"/\*LISTE\*/.*?/\*FIN\*/", lambda m: "/*LISTE*/" + repr(l) + "/*FIN*/", s, flags=re.S); open('sw.js', 'w').write(s)
d = [f[2:-4] for f in os.listdir('img') if f.startswith('d_')]; a = open('js/atlas.js').read().split('var Dessus')[0]; open('js/atlas.js', 'w').write(a + 'var Dessus = ' + repr(sorted(d)) + ';\n')
print(len(l), 'fichiers hors ligne')
P
