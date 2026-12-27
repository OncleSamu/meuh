// Les gages du casino (1.283) : à court de plaques, on pose un plat sur la table de poker ou on engage une vache.
// Un plat se perd et se gagne. Une vache, jamais : elle revient toujours.

// les machines qui font des plats dignes d'une table (pas les tissus, les savons, les farines ni les bouteilles)
export const PLATE_MACHINES = new Set([
    'bakery', 'pastry', 'kitchen', 'deli', 'dairy', 'pizzeria', 'fishmonger', 'smokehouse', 'orientalSweets', 'icecream', 'marmite', 'chocolatier', 'alpineDairy',
    'islandBakery', 'stove', 'saloir', 'crepery', 'earthOven', 'tajine', 'tiledStove', 'taigaPot', 'wok', 'steamer', 'wagashi', 'confectionery', 'pastaworks',
]);
export const PLATE = {
    // plats que vous pouvez poser, et plats des villageois que vous pouvez gagner, par jour
    perDay: 3,
    winPerDay: 3,
    // Célestine garnit le plateau jusqu'à cette part de la cave, sans dépasser max portions
    part: 0.5,
    max: 10,
    // pour s'asseoir, bourse et plat doivent faire au moins tant de grosses blindes
    seat: 20,
    // un villageois laisse son plat au gagnant quand il perd gros : cette part de cave perdue en une main
    big: 0.05,
    // et sous cette part de cave, il en pose parfois un nouveau avant de jouer
    low: 1.2,
    chance: 0.3,
};
// ce que chaque villageois pose sur la table : [produit, portions], selon le niveau de la ferme
export const PLAYER_PLATES = {
    marcel: [['grilledFish', 4], ['smokedTrout', 3]],
    odette: [['jam', 3], ['cherryPie', 2]],
    gaston: [['quiche', 2], ['pie', 3], ['pizza', 1]],
    paul: [['omelette', 3], ['cheese', 1]],
    morgane: [['smokedTrout', 4], ['grilledFish', 4]],
    rose: [['strawberryCake', 1], ['salad', 4]],
    hugues: [['cheese', 2], ['cherryPie', 1]],
    lucie: [['cookies', 5], ['pie', 3]],
};
export const PLEDGE = {
    type: 'cow',
    // l'avance, en part de ce que la caisse vend par jour
    part: 0.25,
    // au plus tôt, la vache rentre après ces heures ; sinon à minuit
    hours: 6,
};
// ce que dit Célestine
export const PLEDGE_SAY = {
    keep: 'Je garde sa place au chaud, mais j’espère ne pas la voir.',
    here: ['Elle a déjà mangé trois plantes vertes.', 'Elle porte le nœud mieux que mes croupiers.', 'Elle connaît tout le monde, maintenant.', 'Marcel lui a appris à compter jusqu’à 17.'],
};
