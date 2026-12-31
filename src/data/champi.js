// 1.186 : La Champignonnière (galerie souterraine dans Ferme › Nature).
// 12 espèces de champignons nobles cultivés sur 5 substrats avec système de volées (flushes),
// humidité/brumisation, améliorations de galerie, Carnet du myciculteur et 16 recettes artisanales.

export let CHAMPI_LVL = 24;
export const setCHAMPI_LVL = v => (CHAMPI_LVL = v); // la ferme de métier (systems/ferme.js)

export const CHAMPI_BUILD = { coins: 25000, wood: 40, stone: 40, fertilizer: 10 };

// Paliers de capacité de la galerie (4 places à l'ouverture, jusqu'à 12 places)
export const CHAMPI_SLOTS = [
    { cap: 4, cost: null },
    { cap: 6, cost: { coins: 45000, wood: 35, stone: 50 } },
    { cap: 8, cost: { coins: 95000, hardwood: 20, stone: 80 } },
    { cap: 10, cost: { coins: 180000, hardwood: 35, stone: 110, ironIngot: 8 } },
    { cap: 12, cost: { coins: 320000, hardwood: 50, stone: 150, silverIngot: 6 } },
];

export const CHAMPI_UPGRADES = {
    mist: {
        id: 'mist',
        name: 'Brumisateur automatique',
        desc: 'Maintient l’humidité de la galerie à 85 % minimum, même jeu fermé',
        icon: 'mist',
        lvl: 28,
        cost: { coins: 65000, stone: 40, copperIngot: 6 },
    },
    vent: {
        id: 'vent',
        name: 'Ventilation douce',
        desc: 'Toutes les volées de champignons poussent 25 % plus vite',
        icon: 'champi',
        lvl: 34,
        cost: { coins: 120000, hardwood: 25, ironIngot: 8 },
    },
    lamp: {
        id: 'lamp',
        name: 'Lampe mycélium',
        desc: '+1 volée par meule et meilleures chances de qualité Or, Platine et Diamant',
        icon: 'spore',
        lvl: 42,
        cost: { coins: 220000, hardwood: 35, silverIngot: 6, quartz: 3 },
    },
};

// 5 substrats de ferme (recyclage de ressources existantes, tous accessibles dès le niv. 24)
export const CHAMPI_SUBSTRATES = {
    compost: {
        id: 'compost',
        name: 'Meule de compost',
        short: 'Compost',
        desc: 'Pousse 10 % plus vite · favori des espèces classiques et des morilles',
        cost: { fertilizer: 2 },
        speedMult: 1.1,
        qtyBonus: 0,
        qualBonus: 0.05,
        color: '#6b4c32',
    },
    straw: {
        id: 'straw',
        name: 'Botte de paille',
        short: 'Paille (blé)',
        desc: '+1 champignon par volée · favori des pleurotes gris et roses',
        cost: { wheat: 4 },
        speedMult: 1,
        qtyBonus: 1,
        qualBonus: 0,
        color: '#d4a84f',
    },
    wood: {
        id: 'wood',
        name: 'Copeaux de bois',
        short: 'Copeaux',
        desc: 'Substrat forestier équilibré · favori des girolles et trompettes',
        cost: { wood: 4 },
        speedMult: 1,
        qtyBonus: 0,
        qualBonus: 0.1,
        color: '#a97442',
    },
    ash: {
        id: 'ash',
        name: 'Terreau cendré',
        short: 'Cendre et compost',
        desc: 'Pousse 20 % plus vite · favori des pleurotes dorés et enokis',
        cost: { coal: 2, fertilizer: 1 },
        speedMult: 1.2,
        qtyBonus: 0,
        qualBonus: 0.1,
        color: '#57534e',
    },
    oak: {
        id: 'oak',
        name: 'Bûche de chêne',
        short: 'Chêne massif',
        desc: 'Qualité +25 % · favori des cèpes, crinières de lion et reishis',
        cost: { hardwood: 2 },
        speedMult: 0.95,
        qtyBonus: 0,
        qualBonus: 0.25,
        color: '#5a3a22',
    },
};
export const CHAMPI_SUB_IDS = Object.keys(CHAMPI_SUBSTRATES);

// 12 espèces de champignons nobles
// id, name, lvl, favSub, flushes, timeSec, qty [min,max], sell, xp, desc
export const CHAMPI_SPECIES = [
    {
        id: 'parisMush',
        name: 'Champignon de Paris',
        lvl: 24,
        fav: 'compost',
        flushes: 4,
        time: 600,
        qty: [3, 4],
        sell: 95,
        xp: 12,
        desc: 'Doux, blanc et généreux : la base de toute bonne champignonnière.',
    },
    {
        id: 'oysterGrey',
        name: 'Pleurote gris',
        lvl: 24,
        fav: 'straw',
        flushes: 4,
        time: 840,
        qty: [3, 4],
        sell: 125,
        xp: 15,
        desc: 'Pousse en éventails charnus sur la paille fraîche.',
    },
    {
        id: 'oysterGold',
        name: 'Pleurote doré',
        lvl: 27,
        fav: 'ash',
        flushes: 4,
        time: 1080,
        qty: [2, 4],
        sell: 160,
        xp: 18,
        desc: 'Bouquet jaune soleil au parfum léger de noisette.',
    },
    {
        id: 'oysterPink',
        name: 'Pleurote rose',
        lvl: 30,
        fav: 'straw',
        flushes: 3,
        time: 960,
        qty: [2, 4],
        sell: 185,
        xp: 20,
        desc: 'Corail vif et chair tendre, très rapide sur paille humide.',
    },
    {
        id: 'chanterelle',
        name: 'Girolle dorée',
        lvl: 33,
        fav: 'wood',
        flushes: 3,
        time: 1440,
        qty: [2, 3],
        sell: 230,
        xp: 24,
        desc: 'Notes d’abricot et couleur d’or : l’alliée des poêlées d’automne.',
    },
    {
        id: 'trompette',
        name: 'Trompette de la mort',
        lvl: 36,
        fav: 'wood',
        flushes: 3,
        time: 1560,
        qty: [2, 3],
        sell: 265,
        xp: 27,
        desc: 'Corolle de velours noir au parfum boisé intense.',
    },
    {
        id: 'piedMouton',
        name: 'Pied-de-mouton',
        lvl: 39,
        fav: 'compost',
        flushes: 3,
        time: 1680,
        qty: [2, 3],
        sell: 290,
        xp: 30,
        desc: 'Chapeau crème et fins aiguillons : croquant à la cuisson.',
    },
    {
        id: 'cepe',
        name: 'Cèpe de Bordeaux',
        lvl: 42,
        fav: 'oak',
        flushes: 3,
        time: 2100,
        qty: [2, 3],
        sell: 350,
        xp: 36,
        desc: 'Pied dodu et chapeau brun châtaigne : le roi des sous-bois.',
    },
    {
        id: 'enoki',
        name: 'Enoki',
        lvl: 45,
        fav: 'ash',
        flushes: 4,
        time: 1200,
        qty: [3, 4],
        sell: 245,
        xp: 28,
        desc: 'Gerbes de fins filaments blancs au croquant délicat.',
    },
    {
        id: 'morille',
        name: 'Morille',
        lvl: 49,
        fav: 'compost',
        flushes: 3,
        time: 2520,
        qty: [2, 3],
        sell: 430,
        xp: 44,
        desc: 'Chapeau alvéolé rare et parfumé, joyau de la grande cuisine.',
    },
    {
        id: 'lionMane',
        name: 'Crinière de lion',
        lvl: 54,
        fav: 'oak',
        flushes: 3,
        time: 2700,
        qty: [2, 3],
        sell: 480,
        xp: 50,
        desc: 'Pompon blanc neigeux à la texture fondante proche du homard.',
    },
    {
        id: 'reishi',
        name: 'Reishi pourpre',
        lvl: 60,
        fav: 'oak',
        flushes: 3,
        time: 3120,
        qty: [2, 3],
        sell: 560,
        xp: 60,
        desc: 'Champignon vernissé acajou et or, récolté pour les élixirs précieux.',
    },
];
export const CHAMPI_BY_ID = Object.fromEntries(CHAMPI_SPECIES.map(s => [s.id, s]));
export const CHAMPI_IDS = CHAMPI_SPECIES.map(s => s.id);

// Produits bruts pour src/data/items.js ([id, name, sell, reqLvl])
export const CHAMPI_PRODUCTS = CHAMPI_SPECIES.map(s => [s.id, s.name, s.sell, s.lvl]);

// 18 recettes artisanales : chacune des 12 espèces sert dans 3 recettes (règle v1.100 & équilibrées econ)
// [id, name, machine, ing, timeSec, lvl]
export const CHAMPI_RECIPES = [
    ['parisGratin', 'Gratin de Paris', 'stove', { parisMush: 2, cream: 1, cheese: 1 }, 420, 24],
    ['oysterToast', 'Tartine aux pleurotes', 'bakery', { oysterGrey: 2, parisMush: 1, bread: 1, butter: 1 }, 420, 24],
    ['oysterGoldSaute', 'Poêlée de pleurotes dorés', 'kitchen', { oysterGold: 2, oysterGrey: 1, butter: 1, garlic: 1 }, 480, 27],
    ['oysterPinkPasta', 'Pâtes aux pleurotes roses', 'pastaworks', { oysterPink: 2, oysterGold: 1, flour: 2, cream: 1 }, 460, 30],
    ['chanterellePan', 'Poêlée de girolles', 'kitchen', { chanterelle: 2, oysterGold: 1, butter: 1, onion: 1 }, 520, 33],
    ['chanterelleJar', 'Bocal de girolles', 'cannery', { chanterelle: 2, oysterPink: 1, sunflowerOil: 1 }, 440, 34],
    ['trompetteTerrine', 'Terrine aux trompettes', 'deli', { trompette: 2, cream: 1, egg: 2 }, 420, 36],
    ['piedMoutonPie', 'Tourte aux pieds-de-mouton', 'bakery', { piedMouton: 2, parisMush: 1, flour: 2, butter: 1 }, 520, 39],
    ['cepeRisotto', 'Risotto aux cèpes', 'marmite', { cepe: 2, piedMouton: 1, rice: 2, butter: 1 }, 720, 42],
    ['driedCepes', 'Cèpes séchés', 'dryer', { cepe: 2, trompette: 1 }, 440, 43],
    ['forestPizza', 'Pizza forestière', 'pizzeria', { flour: 2, tomato: 1, cheese: 1, chanterelle: 1, oysterGrey: 1, piedMouton: 1 }, 520, 44],
    ['enokiBroth', 'Bouillon aux enokis', 'marmite', { enoki: 2, oysterPink: 1, onion: 1, soy: 2 }, 460, 45],
    ['morilleSoup', 'Velouté de morilles', 'marmite', { morille: 2, trompette: 1, cream: 1, butter: 1 }, 720, 49],
    ['morillePasta', 'Tagliatelles aux morilles', 'pastaworks', { morille: 2, cepe: 1, flour: 2, cream: 1 }, 660, 51],
    ['lionManeSteak', 'Médaillon crinière de lion', 'stove', { lionMane: 2, enoki: 1, butter: 1, garlic: 1 }, 720, 54],
    ['reishiElixir', 'Élixir de reishi', 'cannery', { reishi: 2, honey: 2, ginger: 1 }, 640, 60],
    ['reishiBroth', 'Bouillon impérial au reishi', 'marmite', { reishi: 1, lionMane: 1, enoki: 1, soy: 2 }, 680, 61],
    ['royalMushMix', 'Mélange forestier royal', 'dryer', { reishi: 1, morille: 1, lionMane: 1 }, 740, 62],
];

// Paliers du Carnet du myciculteur (espèces distinctes récoltées)
export const CHAMPI_CARNET_STEPS = [
    { need: 3, coins: 15000, fertilizer: 15, label: 'Apprenti myciculteur' },
    { need: 6, coins: 45000, hardwood: 20, label: 'Gardien des galeries' },
    { need: 9, coins: 110000, quartz: 3, label: 'Maître des spores' },
    { need: 12, coins: 250000, rubans: 1, label: 'Grand Myciculteur (12/12)' },
];

// Histoires de Mamie Odette pour le Carnet
export const CHAMPI_STORIES = {
    parisGratin: 'Le gratin de champignons de Paris, c’est le premier plat qu’on faisait quand la galerie ouvrait à l’automne. La crème gratine juste ce qu’il faut sur le dessus.',
    oysterToast: 'Des pleurotes gris et champignons de Paris saisis au beurre demi-sel sur une belle tranche de pain de campagne : simple, fumant et impossible d’en laisser une miette.',
    oysterGoldSaute: 'Quand les pleurotes dorés et gris arrivent dans la poêle avec une gousse d’ail, toute la cuisine sent la noisette chaude.',
    oysterPinkPasta: 'Les enfants raffolent des pâtes aux deux pleurotes : on dirait des pétales roses et dorés dans la crème, avec le vrai goût de la cave.',
    chanterellePan: 'Une poêlée de girolles et pleurotes dorés, ça ne se lave jamais à grande eau : un coup de pinceau sec, du beurre frais et un oignon doux.',
    chanterelleJar: 'En bocal dans l’huile de tournesol, les girolles et pleurotes roses gardent leurs couleurs d’automne jusqu’au cœur de l’hiver.',
    trompetteTerrine: 'Ne te fie pas à leur nom sombre : en terrine avec de la crème, les trompettes de la mort parfument la table comme une balade en forêt après la pluie.',
    piedMoutonPie: 'La tourte aux pieds-de-mouton reste toujours un peu croquante sous la croûte dorée. Papi Lucien en reprenait deux parts avant même le fromage.',
    cepeRisotto: 'Le risotto aux cèpes et pieds-de-mouton demande de la patience et une cuillère en bois qui ne s’arrête jamais. Quand le riz devient crémeux, tout le monde se tait autour de la table.',
    driedCepes: 'Enfilés sur une ficelle ou passés au séchoir, deux cèpes et une trompette secs suffisent à parfumer une grande marmite pendant des mois.',
    forestPizza: 'La pizza forestière réunit girolles, pleurotes et pieds-de-mouton sur un lit de fromage fondu : c’est la fierté du four à bois les soirs frais.',
    enokiBroth: 'Un bouillon brûlant aux enokis, pleurotes roses et soja : les fins filaments croquent sous la dent et réchauffent aussitôt les mains glacées.',
    morilleSoup: 'Le velouté de morilles relevé d’une pointe de trompette, on le sort pour les grandes occasions. Une seule louche embaume toute la salle à manger.',
    morillePasta: 'Des tagliatelles fraîches nappées de crème aux morilles et aux cèpes : Armand lui-même m’en a demandé la recette un dimanche soir.',
    lionManeSteak: 'Saisi au beurre avec des enokis et de l’ail comme un beau médaillon, la crinière de lion surprend tous les invités par sa texture fondante.',
    reishiElixir: 'L’élixir de reishi, miel et gingembre se boit par petites gorgées au coin du feu : un vrai remède de grand-mère pour traverser l’hiver.',
    reishiBroth: 'Le bouillon impérial marie le reishi vernissé, la crinière de lion et les enokis dans un fumet ambré : Papi Lucien disait qu’il rendait ses jambes de vingt ans.',
    royalMushMix: 'Ce sachet séché réunit les trois trésors de la galerie : morille, crinière de lion et reishi. Une pincée dans une sauce et même le maire demande la recette.',
};
