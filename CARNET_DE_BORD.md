# Carnet de bord

## 26/12/2026 — version 1

Demande : un jeu façon Zelda, Pokémon ou Golden Sun, version portable. Choix de Maxime : type Golden Sun (équipe, histoire, magie qui sert aux énigmes), image la plus propre possible sans 3D, rencontres aléatoires, un chapitre court puis d'autres, une mythologie par chapitre en commençant par la Grèce (ensuite Égypte, Mille et Une Nuits, Chine ou Japon), croix ou toucher au choix, iPhone d'abord, énigmes corsées avec indices, dépôt `Oracle`.

Fait :
- Moteur d'énigmes à quatre dons qui se combinent : l'argile crue se dissout dans l'eau, cuit au feu, glisse au vent.
- 12 salles, cherchées par ordinateur puis triées ; chacune a sa plus courte solution enregistrée, contrôlée par les tests.
- Combat au tour par tour avec réactions entre dons, faveur et quatre dieux ; 11 monstres, 4 gardiens.
- 31 cartes, histoire complète du réveil à l'épilogue, choix final, 3 boutiques, 26 coffres.
- Dessins calculés par code, 11 musiques originales synthétisées.
- Sauvegarde automatique, trois emplacements, fil d'Ariane, murmures et visions.

Vérifié :
- `tests/monde.test.js` : 10 sur 10.
- `tests/e2e/histoire.py` : histoire terminée par un joueur automatique, trois tirages différents, 32 à 43 combats, niveau 10 à la fin.
- `tests/e2e/commandes.py` : croix, boutons, toucher, dons, sauvegarde et reprise, combat aux boutons.

Non vérifié : vrai iPhone, écoute des musiques, difficulté ressentie par un humain.

À suivre : voir plus bas.

## 26/12/2026 — version 2
- Correction : sur iPhone, un double appui zoomait l'écran (`touch-action` posé partout, garde sur `touchend` et `gesturestart`).

Décisions pour la suite (26/12/2026) :
- Chapitre I conservé. Puis trois chapitres grecs, un par compagnon, livrés et testés un par un : II Myrto (mer, trident de Poséidon, Odyssée), III Dorion (Enfers, lyre d'Orphée, casque d'Hadès), IV Xanthe (Méduse, sandales ailées, Pégase, travaux d'Héraclès).
- Les objets légendaires servent à la fois à l'exploration, aux énigmes et en combat.
- L'Égypte passe au chapitre V : changer l'annonce à la fin du chapitre I.
- Mise en page iPad : plus tard.

## 26/12/2026 — version 3
- Sac rangé en rubriques : Soins, Armes, Tenues, Bijoux (les rubriques vides sont masquées).

## 26/12/2026 — version 4
- Ordre du tour tiré au début de chaque tour (`Combat.ordre`) et affiché en haut du combat.
- Affinités visibles en combat (sous les monstres, au choix de la cible, dans la liste des dons).
- Menu : onglets Bestiaire (créatures rencontrées, `G.bestiaire` dans la sauvegarde) et Aide (règles de combat).

## 26/12/2026 — version 5
- Correction : en combat, les barres de vie, d'énergie et les états affichaient le résultat de la fin du tour avant que les coups soient montrés (présent depuis la version 1).

## 26/12/2026 — reprise de conversation
- Vérifié : version 5, 12 tests sur 12, aucune autre branche que `main`.
- Maxime joue au chapitre I (combat contre Python) ; bloqué à la salle des souffles : **ne pas lui donner la solution**.
- Avant de commencer le chapitre II : lui demander de passer sur Opus, réflexion moyenne, et attendre son « fait ».

## 27/12/2026 — version 6
- Demande de Maxime : plus de croix ni de boutons A et B, comme dans Rouille. Tout se fait au toucher, le réglage « Commandes » disparaît, l'image gagne la place.
- Nouveau : doigt gardé posé, Nikias marche vers lui (`suit` dans `js/exploration.js`), sans jamais pousser de bloc ni agir.
- Un don se vise toujours : bouton, puis direction. Visé pendant un pas, il part à la fin du pas.
- Toucher Nikias agit devant lui. Textes de l'histoire et onglet Aide adaptés. Le clavier reste utilisable sur ordinateur.

## 28/12/2026 — version 7
- Demande de Maxime : un dessin plus fin, proche de Golden Sun, à taille de pixels égale (292 pixels de large sur iPhone, déjà plus que les 240 de la Game Boy). Essai montré sur Kalydra, validé : style oui, lierre et mousse sur quelques maisons seulement, personnages affinés aussi.
- Nouveau `outils/matiere.py` : feuilles, herbe, roche, tuiles, enduit, dalles, mousse, poils et plis. Passages entre teintes en damier, contours teintés au lieu du noir.
- Refaits : les 31 cartes, arbres, maisons, personnages, monstres, dieux, cinq fonds de combat, icônes. Seule une partie des maisons (3 sur 5 environ) et la halte ont du lierre.
- La mousse ne pousse jamais sur les dalles gravées, trous, grilles ni bassins : les énigmes gardent leur lisibilité. Cartes, énigmes, règles et sauvegardes inchangées.
- Les hauteurs où l'on ne monte pas sont un peu plus sombres que la prairie.

Vérifié : 12 tests sur 12, histoire jouée jusqu'à l'épilogue par le joueur automatique, commandes, captures en taille iPhone. Non vérifié : vrai iPhone.
