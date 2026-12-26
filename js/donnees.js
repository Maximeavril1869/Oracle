/* Héros, dons, invocations, objets et bestiaire. */
(function (racine) {
  'use strict';
  const HEROS = {
    nikias: { nom: 'Nikias', titre: 'potier', don: 'argile', base: { pv: 46, pe: 14, fo: 14, de: 11, ma: 8, vi: 9 }, pas: { pv: 9, pe: 3, fo: 3, de: 2.6, ma: 1.8, vi: 1.5 }, dons: { 1: ['motte'], 3: ['rempart'], 6: ['glaise'], 9: ['golem'] }, arme: 'massue', habit: 'tunique' },
    myrto: { nom: 'Myrto', titre: 'gardienne de la source', don: 'onde', base: { pv: 36, pe: 22, fo: 8, de: 8, ma: 13, vi: 11 }, pas: { pv: 7, pe: 5, fo: 1.8, de: 2, ma: 3, vi: 1.7 }, dons: { 1: ['jet', 'rosee'], 5: ['rappel'], 6: ['averse'], 7: ['source'] }, arme: 'baton', habit: 'chiton' },
    dorion: { nom: 'Dorion', titre: 'satyre musicien', don: 'souffle', base: { pv: 40, pe: 18, fo: 11, de: 9, ma: 10, vi: 15 }, pas: { pv: 7.6, pe: 3.8, fo: 2.4, de: 2.1, ma: 2.4, vi: 2.3 }, dons: { 1: ['rafale'], 4: ['berceuse'], 5: ['airvif'], 7: ['bourrasque'] }, arme: 'syrinx', habit: 'toison' },
    xanthe: { nom: 'Xanthe', titre: 'Amazone', don: 'braise', base: { pv: 48, pe: 15, fo: 16, de: 11, ma: 9, vi: 12 }, pas: { pv: 8.6, pe: 3, fo: 3.4, de: 2.4, ma: 2.1, vi: 1.9 }, dons: { 1: ['brandon', 'ardeur'], 8: ['fournaise'], 10: ['comete'] }, arme: 'lance', habit: 'cuirasse' },
  };
  const DONS = {
    motte: { nom: 'Motte', el: 'argile', cout: 3, p: 15, cible: 'un', etat: 'boue', texte: 'Dégâts d’argile. Embourbe.' },
    rempart: { nom: 'Rempart', el: 'argile', cout: 5, cible: 'equipe', effet: 'garde', texte: 'Défense de l’équipe renforcée, 3 tours.' },
    glaise: { nom: 'Coulée', el: 'argile', cout: 9, p: 19, cible: 'tous', etat: 'boue', texte: 'Dégâts d’argile sur tous. Embourbe.' },
    golem: { nom: 'Golem', el: 'argile', cout: 13, p: 58, cible: 'un', etat: 'boue', texte: 'Un géant d’argile frappe une cible.' },
    jet: { nom: 'Jet', el: 'onde', cout: 3, p: 15, cible: 'un', etat: 'trempe', texte: 'Dégâts d’onde. Trempe.' },
    rosee: { nom: 'Rosée', el: 'onde', cout: 4, soin: 34, cible: 'ami', texte: 'Soigne un allié.' },
    rappel: { nom: 'Rappel', el: 'onde', cout: 10, ranime: .5, cible: 'ko', texte: 'Ranime un allié à la moitié de sa vie.' },
    averse: { nom: 'Averse', el: 'onde', cout: 9, p: 19, cible: 'tous', etat: 'trempe', texte: 'Dégâts d’onde sur tous. Trempe.' },
    source: { nom: 'Castalie', el: 'onde', cout: 12, soin: 38, cible: 'equipe', texte: 'Soigne toute l’équipe.' },
    rafale: { nom: 'Rafale', el: 'souffle', cout: 3, p: 17, cible: 'un', texte: 'Dégâts de souffle. Gèle une cible trempée.' },
    berceuse: { nom: 'Berceuse', el: 'souffle', cout: 5, cible: 'un', effet: 'sommeil', texte: 'Endort une cible, sauf les plus puissantes.' },
    airvif: { nom: 'Air vif', el: 'souffle', cout: 6, cible: 'equipe', effet: 'vif', texte: 'L’équipe esquive mieux, 3 tours.' },
    bourrasque: { nom: 'Bourrasque', el: 'souffle', cout: 9, p: 21, cible: 'tous', texte: 'Dégâts de souffle sur tous.' },
    brandon: { nom: 'Brandon', el: 'braise', cout: 4, p: 21, cible: 'un', texte: 'Dégâts de braise. Cuit une cible embourbée.' },
    ardeur: { nom: 'Ardeur', el: 'braise', cout: 4, cible: 'ami', effet: 'ardeur', texte: 'Force d’un allié augmentée, 3 tours.' },
    fournaise: { nom: 'Fournaise', el: 'braise', cout: 10, p: 25, cible: 'tous', texte: 'Dégâts de braise sur tous.' },
    comete: { nom: 'Comète', el: 'braise', cout: 14, p: 68, cible: 'un', texte: 'Un astre tombe sur une cible.' },
  };
  const DIEUX = {
    athena: { nom: 'Athéna', cout: 2, p: 26, el: 'lumiere', cible: 'tous', effet: 'egide', texte: 'Frappe tous les ennemis. Égide : dégâts reçus réduits de moitié, 3 tours.' },
    hermes: { nom: 'Hermès', cout: 2, cible: 'equipe', soinpc: .5, pe: 10, effet: 'vif', texte: 'Rend la moitié de la vie et 10 d’énergie à chacun.' },
    poseidon: { nom: 'Poséidon', cout: 3, p: 58, el: 'onde', cible: 'tous', etat: 'trempe', texte: 'Raz-de-marée sur tous. Trempe.' },
    zeus: { nom: 'Zeus', cout: 4, p: 105, el: 'lumiere', cible: 'tous', texte: 'La foudre. Rien n’y résiste.' },
  };
  const OBJETS = {
    figues: { nom: 'Figues', type: 'soin', soin: 45, prix: 12, texte: 'Rend 45 de vie.' },
    ambroisie: { nom: 'Ambroisie', type: 'soin', soin: 140, prix: 45, texte: 'Rend 140 de vie.' },
    nectar: { nom: 'Nectar', type: 'soin', pe: 25, prix: 40, texte: 'Rend 25 d’énergie.' },
    myrrhe: { nom: 'Myrrhe', type: 'soin', guerit: true, prix: 10, texte: 'Dissipe poison et sommeil.' },
    asphodele: { nom: 'Asphodèle', type: 'ranime', ranime: .5, prix: 60, texte: 'Ranime un allié.' },
    encens: { nom: 'Encens', type: 'calme', pas: 150, prix: 20, texte: 'Éloigne les monstres pendant 150 pas.' },
    massue: { nom: 'Massue d’olivier', type: 'arme', qui: 'nikias', fo: 0, prix: 10 },
    maillet: { nom: 'Maillet de carrier', type: 'arme', qui: 'nikias', fo: 7, prix: 90 },
    marteau: { nom: 'Marteau de bronze', type: 'arme', qui: 'nikias', fo: 15, prix: 260 },
    baton: { nom: 'Bâton de laurier', type: 'arme', qui: 'myrto', fo: 0, prix: 10 },
    thyrse: { nom: 'Thyrse', type: 'arme', qui: 'myrto', fo: 4, ma: 5, prix: 110 },
    trident: { nom: 'Trident de corail', type: 'arme', qui: 'myrto', fo: 9, ma: 10, prix: 270 },
    syrinx: { nom: 'Syrinx fêlée', type: 'arme', qui: 'dorion', fo: 0, prix: 10 },
    aulos: { nom: 'Aulos d’ivoire', type: 'arme', qui: 'dorion', fo: 6, ma: 4, prix: 120 },
    lyre: { nom: 'Lyre d’écaille', type: 'arme', qui: 'dorion', fo: 13, ma: 8, prix: 270 },
    lance: { nom: 'Lance de frêne', type: 'arme', qui: 'xanthe', fo: 4, prix: 60 },
    sarisse: { nom: 'Sarisse', type: 'arme', qui: 'xanthe', fo: 14, prix: 250 },
    tunique: { nom: 'Tunique de lin', type: 'habit', de: 0, prix: 8 },
    chiton: { nom: 'Chiton blanc', type: 'habit', de: 0, prix: 8 },
    toison: { nom: 'Gilet de laine', type: 'habit', de: 2, prix: 20 },
    linothorax: { nom: 'Linothorax', type: 'habit', de: 6, prix: 80 },
    cuirasse: { nom: 'Cuirasse légère', type: 'habit', de: 8, prix: 100 },
    himation: { nom: 'Himation tissé', type: 'habit', de: 7, ma: 4, prix: 130 },
    bronze: { nom: 'Cuirasse de bronze', type: 'habit', de: 15, prix: 280 },
    peaulion: { nom: 'Peau du lion', type: 'habit', de: 18, fo: 4, prix: 500 },
    chouette: { nom: 'Chouette d’argent', type: 'bijou', ma: 5, prix: 150, texte: 'Pouvoir +5' },
    sandales: { nom: 'Sandales ailées', type: 'bijou', vi: 8, prix: 150, texte: 'Vitesse +8' },
    gorgoneion: { nom: 'Gorgonéion', type: 'bijou', de: 6, prix: 150, texte: 'Défense +6' },
    serpentine: { nom: 'Bague de Python', type: 'bijou', fo: 5, ma: 5, prix: 300, texte: 'Force et pouvoir +5' },
  };
  /* el : multiplicateurs de dégâts par don */
  const MONSTRES = {
    vipere: { nom: 'Vipère', pv: 24, fo: 11, de: 6, ma: 5, vi: 10, xp: 9, or: 6, el: { souffle: 1.4 }, coups: [['mord', 3], ['venin', 1]] },
    sanglier: { nom: 'Sanglier', pv: 40, fo: 16, de: 9, ma: 2, vi: 7, xp: 14, or: 9, el: { onde: 1.3 }, coups: [['mord', 3], ['charge', 1]] },
    harpie: { nom: 'Harpie', pv: 36, fo: 16, de: 6, ma: 9, vi: 14, xp: 14, or: 11, el: { argile: .7, souffle: 1.5 }, coups: [['mord', 2], ['cri', 1]] },
    carcinos: { nom: 'Carcinos', pv: 64, fo: 25, de: 17, ma: 3, vi: 6, xp: 20, or: 12, el: { onde: .5, argile: 1.3, braise: 1.4 }, coups: [['mord', 3], ['charge', 1]] },
    ombre: { nom: 'Ombre', pv: 52, fo: 21, de: 8, ma: 14, vi: 12, xp: 21, or: 14, el: { argile: .8, onde: 1.4, braise: 1.4 }, coups: [['mord', 1], ['givre', 2], ['endort', 1]] },
    sparte: { nom: 'Sparte', pv: 80, fo: 36, de: 15, ma: 4, vi: 11, xp: 30, or: 20, el: { argile: 1.3, souffle: .8 }, coups: [['mord', 3], ['charge', 1]] },
    loup: { nom: 'Loup d’Arcadie', pv: 100, fo: 42, de: 14, ma: 4, vi: 18, xp: 42, or: 20, el: { braise: 1.5 }, coups: [['mord', 3], ['charge', 1]] },
    stymphale: { nom: 'Oiseau du Stymphale', pv: 92, fo: 39, de: 22, ma: 10, vi: 20, xp: 46, or: 26, el: { souffle: 1.4, argile: .7 }, coups: [['mord', 2], ['plumes', 1]] },
    centaure: { nom: 'Centaure', pv: 150, fo: 52, de: 19, ma: 6, vi: 15, xp: 62, or: 38, el: { argile: 1.4 }, coups: [['mord', 2], ['charge', 1]] },
    automate: { nom: 'Automate', pv: 180, fo: 60, de: 34, ma: 6, vi: 8, xp: 80, or: 46, el: { onde: 1.5, braise: .5 }, coups: [['mord', 3], ['charge', 1]] },
    gorgone: { nom: 'Gorgone', pv: 145, fo: 54, de: 20, ma: 26, vi: 19, xp: 84, or: 50, el: { braise: 1.4, onde: .8 }, coups: [['mord', 1], ['regard', 1], ['givre', 1], ['venin', 1]] },
    python: { nom: 'Python', boss: true, pv: 900, fo: 45, de: 18, ma: 28, vi: 13, xp: 260, or: 200, el: { souffle: 1.3, argile: 1.1 }, coups: [['mord', 3], ['queue', 2], ['venin', 1], ['vapeur', 1]] },
    lion: { nom: 'Lion de Némée', boss: true, pv: 1300, fo: 64, de: 46, ma: 10, vi: 17, xp: 380, or: 240, el: { braise: 1.2, onde: 1.2, souffle: 1.2, argile: 1.2 }, coups: [['mord', 3], ['charge', 2], ['rugit', 1]] },
    minotaure: { nom: 'Minotaure', boss: true, pv: 1850, fo: 77, de: 32, ma: 10, vi: 15, xp: 620, or: 400, el: { souffle: 1.2 }, coups: [['mord', 3], ['queue', 2], ['charge', 2], ['rugit', 1]] },
    echo: { nom: 'Écho', boss: true, pv: 2700, fo: 78, de: 28, ma: 66, vi: 22, xp: 0, or: 0, el: {}, reflet: true, coups: [['mord', 1], ['givre', 2], ['plainte', 2], ['endort', 1], ['regard', 1]] },
  };
  /* m : multiplicateur physique ; p : puissance magique */
  const COUPS = {
    mord: { nom: 'attaque', m: 1 }, charge: { nom: 'charge', m: 1.5, precision: .8 }, queue: { nom: 'balaie toute l’équipe', m: .62, tous: true },
    venin: { nom: 'crache son venin', m: .7, etat: 'poison' }, cri: { nom: 'pousse un cri perçant', p: 13, el: 'souffle', tous: true, k: .6 },
    givre: { nom: 'souffle un froid glacial', p: 18, el: 'onde' }, endort: { nom: 'murmure', etat: 'sommeil', chance: .5 }, plumes: { nom: 'lance ses plumes d’airain', m: .6, tous: true },
    regard: { nom: 'plante son regard', p: 10, el: 'argile', etat: 'boue' }, vapeur: { nom: 'exhale des vapeurs', p: 14, el: 'braise', tous: true }, rugit: { nom: 'rugit', effet: 'ardeur' },
    plainte: { nom: 'répète toutes les voix du monde', p: 20, el: 'souffle', tous: true },
  };
  const api = { HEROS, DONS, DIEUX, OBJETS, MONSTRES, COUPS };
  if (typeof module !== 'undefined') module.exports = api; else racine.Donnees = api;
})(this);
