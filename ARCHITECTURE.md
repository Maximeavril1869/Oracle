# Architecture d'Oracle

Application web statique, sans bibliothèque ni étape de compilation côté navigateur. Les fichiers **produits** ne se modifient pas à la main : on change leur source puis on lance `sh outils/construit.sh`.

```
index.html            page unique, APP_VERSION
style.css
sw.js                 hors ligne ; VERSION = APP_VERSION ; liste de fichiers produite
js/enigme.js          règles des salles (argile, onde, souffle, braise, portes, torches, moulins) — logique pure
js/donnees.js         héros, dons, dieux, objets, monstres, coups
js/combat.js          combat au tour par tour, niveaux — logique pure, renvoie des événements
js/jeu.js             état de la partie, sauvegardes, dialogues, exécution du scénario
js/exploration.js     cartes : dessin, déplacement, commandes, dons, rencontres, vision
js/bataille.js        mise en scène des combats
js/menus.js           titre, menu, boutique, fin, démarrage
js/son.js             musiques et bruitages synthétisés
js/cartes.js          PRODUIT par outils/monde.js
js/atlas.js           PRODUIT par outils/atlas.py et construit.sh
img/                  PRODUIT : c_* sol, d_* ce qui passe devant le héros, f_* fonds de combat, planches
outils/monde.js       SOURCE des cartes, personnages, dialogues, scénario
outils/salles.js      SOURCE des 12 salles d'énigmes, solutions et indices
outils/terrain.js     tracé des cartes extérieures
outils/solveur.js     plus courte solution d'une salle
outils/pix.py         atelier de dessin (volumes ombrés, contours teintés, `remue` : décaler les teintes d'une pièce)
outils/matiere.py     la matière : feuilles, herbe, roche, tuiles, enduit, dalles, mousse, poils, plis
outils/persos.py      personnages 24 x 36       outils/monstres.py  bestiaire, héros de dos
outils/objets.py      bâtiments, arbres, éléments animés
outils/decor.py       peint chaque carte         outils/atlas.py     planches, dieux, fonds, icônes
tests/                node --test tests/*.test.js ; tests/e2e/*.py (Playwright)
```

## Principes

- **Une case = 24 pixels**, un pixel du jeu = un nombre entier de pixels réels (4 sur iPhone).
- **Salles** : grille de caractères, légende en tête de `js/enigme.js`. Une salle non résolue repart à zéro quand on y entre ; résolue, son état est gardé et ses portes restent ouvertes.
- **Scénario** : listes de commandes (`dit`, `recit`, `flag`, `rejoint`, `boss`, `donne`, `choix`, `si`, `script`…) exécutées par `Jeu.joue`. Les conditions s'écrivent `drapeau&!autre`.
- **Combat** : `Combat.tour(B, ordres)` calcule tout le tour, `bataille.js` le rejoue. Réactions : trempé + souffle = gel, boue + braise = terre cuite (coup suivant × 2,2), boue + souffle = aveuglé, trempé + braise = vapeur, boue + onde = coulée. Chaque réaction donne un point de faveur, dépensé pour invoquer un dieu.
- **Contre l'entraînement répétitif** : les énigmes donnent de l'expérience ; les rencontres se raréfient de moitié après 6 combats sur une carte, puis des quatre cinquièmes après 12.
- **Stockage local** : `oracle_partie_auto`, `oracle_partie_1/2/3`, `oracle_reglages_v1`.

## Ajouter un chapitre

1. Nouvelles cartes et scripts dans `outils/monde.js`, salles dans `outils/salles.js`.
2. Thème de décor dans `outils/decor.py` (`THEMES`), bâtiments dans `outils/objets.py`, monstres dans `outils/monstres.py` et `js/donnees.js`.
3. `sh outils/construit.sh`, tests, version + 1 dans `index.html` (partout) et `sw.js`.
4. L'épilogue (`S.epilogue`) pose le drapeau `fin` : c'est le point de départ du chapitre II.

## Informations de combat (version 4)

- `Combat.ordre(C)` tire l'ordre du tour (`C.roll`) ; `Combat.tour` le consomme. L'affichage est `frise()` dans `js/bataille.js`.
- Affinités : `el` des monstres (`js/donnees.js`), rendues par `Bataille.puces`.
- `G.bestiaire` : identifiants des monstres affrontés. Les règles écrites dans l'onglet Aide (`js/menus.js`) sont à tenir à jour avec `js/combat.js`.
- Affichage pendant un tour : chaque événement porte `vu` (état à cet instant, `Combat.photo`) ; `js/bataille.js` lit les unités à travers `v(u)`.

## Commandes (version 6)

Dans `js/exploration.js`, `branche()` : toucher bref = `touche` (aller, parler, pousser le bloc voisin, diriger un don armé `vise`) ; doigt posé plus de 280 ms ou glissé = `suit` (marche vers le doigt, aucune poussée). Le combat garde ses propres boutons (`js/bataille.js`).
