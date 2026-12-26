# Carnet de bord

## 26/12/2026 — version 1

Demande : un jeu façon Zelda, Pokémon ou Golden Sun, version portable. Choix de Maxime : type Golden Sun (équipe, histoire, magie qui sert aux énigmes), image la plus propre possible sans 3D, rencontres aléatoires, un chapitre court puis d'autres, une mythologie par chapitre en commençant par la Grèce (ensuite Égypte, Mille et Une Nuits, Chine ou Japon), croix ou toucher au choix, iPhone d'abord, énigmes corsées avec indices, dépôt `Oracle`.

Fait :
- Moteur d'énigmes à quatre dons qui se combinent : l'argile crue se dissout dans l'eau, cuit au feu, glisse au vent.
- 12 salles, cherchées par ordinateur puis triées ; chacune a sa plus courte solution enregistrée, contrôlée par les tests.
- Combat au tour par tour avec réactions entre dons, faveur et quatre dieux ; 11 monstres, 4 gardiens.
- 31 cartes, histoire complète du réveil à l'épilogue, choix final, 3 boutiques, 25 coffres.
- Dessins calculés par code, 11 musiques originales synthétisées.
- Sauvegarde automatique, trois emplacements, fil d'Ariane, murmures et visions.

Vérifié :
- `tests/monde.test.js` : 10 sur 10.
- `tests/e2e/histoire.py` : histoire terminée par un joueur automatique, trois tirages différents, 32 à 43 combats, niveau 10 à la fin.
- `tests/e2e/commandes.py` : croix, boutons, toucher, dons, sauvegarde et reprise, combat aux boutons.

Non vérifié : vrai iPhone, écoute des musiques, difficulté ressentie par un humain.

À suivre : chapitre II (Égypte, le Sphinx a oublié son énigme), mise en page iPad.
