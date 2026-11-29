// 1.187 : La Grande Pêche — Fjord glacé (Grand Nord), Rivière de bambou (Terres d'Asie),
// 10 nouveaux poissons (8 à la canne + 2 des abysses), 18 recettes, amorces artisanales,
// Vivier d'élevage et refonte de la Pêche en mer (3 profondeurs + 2 équipements).
import { NORD } from '../nord.js';
import { ASIE } from '../asie.js';
import { SEA_CATCH_133 } from './poissons.js';

// ---------------- 8 nouveaux poissons à la canne (Fjord & Rivière de bambou) ----------------
export const FISH_187 = {
    // Le fjord glacé (Grand Nord)
    arcticChar: {
        name: 'Omble chevalier',
        sell: 280,
        w: [0.6, 4.5],
        zone: 0.22,
        speed: 1.55,
        odds: 20,
        hint: 'Au fjord glacé, à la mouche ou à l’amorce boréale',
        spots: ['fjord'],
        bait: ['fly', 'nordBait'],
        fight: 'dart',
    },
    arcticCod: {
        name: 'Morue arctique',
        sell: 220,
        w: [1.5, 12],
        zone: 0.24,
        speed: 1.4,
        odds: 22,
        hint: 'Au fjord glacé, au ver ou à l’amorce boréale',
        spots: ['fjord'],
        bait: ['worm', 'nordBait'],
        fight: 'calm',
    },
    halibut: {
        name: 'Flétan',
        sell: 480,
        w: [5, 35],
        zone: 0.16,
        speed: 1.65,
        odds: 12,
        hint: 'Au fjord glacé, au vif ou à l’amorce boréale',
        spots: ['fjord'],
        bait: ['live', 'nordBait'],
        fight: 'pull',
        noTrap: true,
    },
    kingCrab: {
        name: 'Crabe royal',
        sell: 880,
        w: [1.5, 7],
        zone: 0.14,
        speed: 1.55,
        odds: 5,
        hint: 'Rare, au fjord glacé, à la crevette ou à l’amorce boréale',
        spots: ['fjord'],
        bait: ['shrimp', 'nordBait'],
        fight: 'pull',
        noTrap: true,
    },
    // La rivière de bambou (Terres d'Asie)
    sweetfish: {
        name: 'Ayu',
        sell: 250,
        w: [0.1, 0.5],
        zone: 0.26,
        speed: 1.5,
        odds: 24,
        hint: 'À la rivière de bambou, à la mouche ou à la boulette au lotus',
        spots: ['bambooRiver'],
        bait: ['fly', 'asiaBait'],
        fight: 'dart',
    },
    unagi: {
        name: 'Anguille unagi',
        sell: 340,
        w: [0.4, 2.5],
        zone: 0.2,
        speed: 1.75,
        odds: 20,
        hint: 'À la rivière de bambou, au ver ou à la boulette au lotus',
        spots: ['bambooRiver'],
        bait: ['worm', 'asiaBait'],
        fight: 'zigzag',
    },
    koi: {
        name: 'Carpe koï',
        sell: 560,
        w: [1.5, 9],
        zone: 0.17,
        speed: 1.6,
        odds: 11,
        hint: 'À la rivière de bambou, au maïs ou à la boulette au lotus',
        spots: ['bambooRiver'],
        bait: ['corn', 'asiaBait'],
        fight: 'pull',
        noTrap: true,
    },
    fugu: {
        name: 'Fugu impérial',
        sell: 980,
        w: [0.8, 3.5],
        zone: 0.13,
        speed: 1.8,
        odds: 4.5,
        hint: 'Très rare, à la rivière de bambou, à la boulette au lotus',
        spots: ['bambooRiver'],
        bait: ['shrimp', 'asiaBait'],
        fight: 'dart',
        noTrap: true,
    },
};

// ---------------- 10 nouveaux poissons dans ITEMS (8 canne + 2 mer des abysses) ----------------
export const FISH_ITEMS_187 = [
    ['arcticChar', 'Omble chevalier', 'fish', 280],
    ['arcticCod', 'Morue arctique', 'fish', 220],
    ['halibut', 'Flétan', 'fish', 480],
    ['kingCrab', 'Crabe royal', 'fish', 880],
    ['sweetfish', 'Ayu', 'fish', 250],
    ['unagi', 'Anguille unagi', 'fish', 340],
    ['koi', 'Carpe koï', 'fish', 560],
    ['fugu', 'Fugu impérial', 'fish', 980],
    ['monkfish', 'Lotte de mer', 'product', 260, true],
    ['swordfish', 'Espadon', 'product', 480, true],
];

// Liste ordonnée des 11 espèces pêchables au filet en mer (pour le Carnet de pêche)
export const SEA_FISH_IDS = ['sardine', 'mackerel', 'shrimp', 'squid', 'seabass', 'bream', 'skate', 'tuna', 'lobster', 'monkfish', 'swordfish'];

// ---------------- Refonte de la Pêche en mer : 3 zones de profondeur & 2 équipements ----------------
export const SEA_ZONES = {
    coast: {
        id: 'coast',
        name: 'La côte',
        lvl: 1,
        time: 1200000, // 20 min (identique à SEA_NET_TIME)
        catch: [6, 10],
        quality: [0.1, 0.02],
        curioChance: 0.12,
        treasureChance: 0.08,
        desc: 'Sortie rapide près du phare : sardines, maquereaux, crevettes, calmars et bars.',
        table: SEA_CATCH_133,
    },
    offshore: {
        id: 'offshore',
        name: 'Le large',
        lvl: 45,
        time: 2700000, // 45 min
        catch: [8, 12],
        quality: [0.22, 0.06],
        curioChance: 0.25,
        treasureChance: 0.2,
        desc: 'Eaux plus profondes : dorades, raies, thons, homards et lottes de mer.',
        table: [
            ['mackerel', 12],
            ['shrimp', 12],
            ['squid', 14],
            ['seabass', 14],
            ['bream', 14],
            ['skate', 10],
            ['tuna', 10],
            ['monkfish', 8],
            ['lobster', 6],
        ],
    },
    abyss: {
        id: 'abyss',
        name: 'Les abysses',
        lvl: 70,
        time: 5400000, // 90 min
        catch: [7, 11],
        quality: [0.34, 0.14],
        curioChance: 0.45,
        treasureChance: 0.45,
        desc: 'Grands fonds : lottes de mer, thons, homards, espadons et trésors engloutis.',
        table: [
            ['squid', 10],
            ['bream', 10],
            ['skate', 12],
            ['tuna', 18],
            ['monkfish', 20],
            ['lobster', 14],
            ['swordfish', 16],
        ],
    },
};
export const SEA_ZONE_IDS = ['coast', 'offshore', 'abyss'];

export const SEA_UPS = [
    {
        id: 'winch',
        name: 'Treuil en bronze',
        lvl: 35,
        desc: '+3 prises à chaque relevée de filet, dans toutes les profondeurs.',
        cost: { coins: 35000, plank: 12, copperIngot: 4 },
    },
    {
        id: 'sonar',
        name: 'Sondeur à écho',
        lvl: 65,
        desc: 'Double les chances de qualité Argent/Or et d’espèces rares en mer.',
        cost: { coins: 180000, tools: 10, silverIngot: 6, quartz: 6 },
    },
];

// ---------------- Amorces artisanales (fabriquées à l'étang) ----------------
export const BAIT_CRAFTS = {
    nordBait: {
        lvl: NORD.lvl,
        project: 'northStove',
        ing: { rye: 1, lingonberry: 1 },
        out: 6,
        desc: '1 seigle + 1 airelles → 6 amorces boréales (poissons du fjord ×5)',
    },
    asiaBait: {
        lvl: ASIE.lvl,
        project: 'asiaSluice',
        ing: { rice: 1, lotus: 1 },
        out: 6,
        desc: '1 riz + 1 racine de lotus → 6 boulettes au lotus (rivière de bambou ×5)',
    },
};

// ---------------- Le Vivier d'élevage (aquaculture dès le niveau 22) ----------------
export const VIVIER = {
    lvl: 22,
    maxSlots: 4,
    cycleMs: 4 * 3600 * 1000, // 4 heures par récolte
    slotCosts: [
        null, // 1er bassin gratuit dès le niv. 22
        { coins: 12000, plank: 10, stone: 15 },
        { coins: 65000, plank: 18, stone: 25, tools: 4 },
        { coins: 220000, plank: 30, stone: 40, ironIngot: 6 },
    ],
    aerator: {
        lvl: 45,
        name: 'Aérateur de bassin',
        desc: 'Réduit de 25 % le temps du vivier et ajoute +1 poisson par récolte.',
        cost: { coins: 75000, tools: 8, copperIngot: 5, plank: 10 },
        speedMult: 0.75,
        extra: 1,
    },
};

// ---------------- 30 nouvelles recettes artisanales (3 par nouveau poisson, niveaux 70 à 98) ----------------
export const FISH_RECIPES_187 = [
    // Abysses : lotte de mer & espadon (niv. 70–74)
    ['monkfishSaffron', 'Lotte de mer au beurre blanc', 'fishmonger', { monkfish: 1, butter: 1, lemon: 1, shallot: 1 }, 260, 70],
    ['monkfishStew', 'Ragoût de lotte de mer', 'stove', { monkfish: 1, potato: 2, leek: 1, cream: 1 }, 280, 71],
    ['monkfishTartare', 'Tartare de lotte de mer', 'deli', { monkfish: 1, lemon: 1, shallot: 1, basil: 1 }, 220, 71],
    ['grilledSwordfish', 'Espadon grillé au citron', 'fishmonger', { swordfish: 1, lemon: 2, garlic: 1, oliveOil: 1 }, 320, 72],
    ['smokedSwordfish', 'Espadon fumé', 'smokehouse', { swordfish: 1 }, 260, 73],
    ['swordfishCarpaccio', 'Carpaccio d’espadon', 'deli', { swordfish: 1, lime: 1, oliveOil: 1, pepper: 1 }, 240, 74],
    // Fjord glacé : omble chevalier, morue arctique, flétan, crabe royal (niv. 84–89)
    ['arcticCharGravlax', 'Omble chevalier mariné', 'deli', { arcticChar: 1, lingonberry: 2, lemon: 1 }, 240, 84],
    ['smokedArcticChar', 'Omble chevalier fumé', 'smokehouse', { arcticChar: 2 }, 200, 84],
    ['arcticCharBaked', 'Omble chevalier rôti au beurre', 'fishmonger', { arcticChar: 1, butter: 1, lemon: 1, garlic: 1 }, 260, 85],
    ['bakedArcticCod', 'Morue arctique au seigle', 'kitchen', { arcticCod: 1, rye: 2, butter: 1 }, 240, 85],
    ['arcticCodSoup', 'Soupe à la morue arctique', 'taigaPot', { arcticCod: 1, potato: 2, cream: 1, leek: 1 }, 260, 86],
    ['smokedArcticCod', 'Morue arctique fumée', 'smokehouse', { arcticCod: 2 }, 220, 86],
    ['halibutCloudberry', 'Flétan au chicoutai', 'taigaPot', { halibut: 1, cloudberry: 2, butter: 1 }, 320, 87],
    ['halibutButter', 'Pavé de flétan rôti', 'fishmonger', { halibut: 1, butter: 1, spruce: 1, lemon: 1 }, 300, 87],
    ['halibutSoup', 'Velouté de flétan du Nord', 'stove', { halibut: 1, cream: 1, potato: 2, leek: 1 }, 280, 88],
    ['kingCrabButter', 'Crabe royal au beurre d’ail', 'fishmonger', { kingCrab: 1, butter: 2, garlic: 2, lemon: 1 }, 360, 88],
    ['kingCrabBisque', 'Velouté de crabe royal', 'taigaPot', { kingCrab: 1, cream: 2, lingonberry: 1 }, 340, 88],
    ['kingCrabSalad', 'Salade royale au crabe', 'deli', { kingCrab: 1, lettuce: 2, lemon: 1, cloudberry: 1 }, 260, 89],
    // Rivière de bambou : ayu, anguille unagi, carpe koï, fugu impérial (niv. 92–98)
    ['grilledAyu', 'Ayu grillé au sel', 'fishmonger', { sweetfish: 2, yuzu: 1 }, 200, 92],
    ['ayuTempura', 'Tempura d’ayu croustillant', 'wok', { sweetfish: 2, flour: 1, egg: 1, sunflowerOil: 1 }, 220, 93],
    ['ayuSteamed', 'Ayu vapeur au bambou', 'steamer', { sweetfish: 2, bambooShoot: 1, ginger: 1 }, 240, 94],
    ['unagiDon', 'Unagi-don caramélisé', 'wok', { unagi: 1, rice: 2, soy: 1, honey: 1 }, 280, 92],
    ['unagiSushi', 'Sushi d’anguille unagi', 'deli', { unagi: 1, rice: 2, soy: 1, sesame: 1 }, 240, 93],
    ['unagiSteamed', 'Anguille unagi au lotus', 'steamer', { unagi: 1, lotus: 1, ginger: 1 }, 300, 95],
    ['koiBroth', 'Bouillon impérial de carpe koï', 'wok', { koi: 1, bambooShoot: 2, soy: 1, ginger: 1 }, 320, 93],
    ['koiGrilled', 'Carpe koï laquée au miel', 'fishmonger', { koi: 1, honey: 1, sesame: 1, soy: 1 }, 280, 94],
    ['koiSteamed', 'Carpe koï vapeur au gingembre', 'steamer', { koi: 1, ginger: 1, yuzu: 1, soy: 1 }, 300, 95],
    ['fuguSashimi', 'Assiette de fugu au yuzu', 'deli', { fugu: 1, yuzu: 2, soy: 1 }, 380, 96],
    ['fuguHotpot', 'Marmite impériale de fugu', 'wok', { fugu: 1, bokChoy: 2, lotus: 1, yuzu: 1 }, 340, 97],
    ['fuguSteamed', 'Fugu vapeur au lotus et yuzu', 'steamer', { fugu: 1, lotus: 1, yuzu: 1, ginger: 1 }, 340, 98],
];

// ---------------- Anecdotes de Mamie Odette pour les 30 nouvelles recettes ----------------
export const FISH_CARNET_187 = {
    monkfishSaffron: 'La lotte de mer nappée d’un beurre blanc monté à l’échalote et au citron. Fondante, nette, pas une arête.',
    monkfishStew: 'Un ragoût marin tout en douceur avec pommes de terre, poireaux et crème fraîche, qui réchauffe les soirs de grain.',
    monkfishTartare: 'Taillée au couteau avec un filet de citron, de l’échalote fine et du basilic frais : la lotte de mer crue surprend tout le monde.',
    grilledSwordfish: 'Une belle darne d’espadon saisie à l’huile d’olive, frottée d’ail et arrosée de citron pressé au dernier moment.',
    smokedSwordfish: 'Tranché fin après un fumage lent au bois de hêtre : un goût franc d’océan qui se garde des semaines.',
    swordfishCarpaccio: 'De fines lamelles d’espadon arrosées de citron vert et d’huile d’olive, servies bien fraîches sous la tonnelle.',
    arcticCharGravlax: 'Mariné au citron et aux airelles du Nord, l’omble chevalier prend une teinte rubis et une fraîcheur incroyable.',
    smokedArcticChar: 'Fumé doucement au fumoir de la ferme, sa chair rose reste tendre et parfumée.',
    arcticCharBaked: 'Rôti entier au beurre demi-sel avec de l’ail et un zeste de citron : sa peau croustille sous la fourchette.',
    arcticCodSoup: 'La soupe blanche fumante que prépare Ingrid quand les pêcheurs rentrent du fjord les joues rougies par le vent.',
    bakedArcticCod: 'Une croûte dorée de seigle et de beurre sur un beau dos de morue arctique : rustique et réconfortant.',
    smokedArcticCod: 'Fumée à froid puis tranchée en beaux feuillets nacrés, la morue arctique tient tout l’hiver dans le garde-manger.',
    halibutCloudberry: 'La rencontre du flétan nacré et de la douceur acidulée du chicoutai : le plat de fête du Grand Nord.',
    halibutButter: 'Un pavé de flétan rôti au beurre avec une jeune pousse d’épicéa qui lui donne un souffle de forêt boréale.',
    halibutSoup: 'Un velouté de flétan à la crème et aux poireaux fondants : on trempe son pain jusqu’à la dernière cuillerée.',
    kingCrabButter: 'Des pattes de crabe royal tout juste ouvertes, nappées de beurre à l’ail et d’un trait de citron.',
    kingCrabBisque: 'Un velouté riche, soyeux et légèrement relevé d’airelles : un vrai bol de luxe après le blizzard.',
    kingCrabSalad: 'Chair de crabe royal effilochée sur laitue croquante, relevée de citron et de quelques baies de chicoutai.',
    grilledAyu: 'Piqué sur une brochette, salé généreusement et grillé à vif avec un zeste de yuzu. Simple et inoubliable.',
    ayuTempura: 'Enrobé d’une pâte légère et saisi au wok en une minute : l’ayu reste tendre dedans et aérien dehors.',
    ayuSteamed: 'Cuit doucement dans le panier vapeur sur des pousses de bambou et du gingembre frais.',
    unagiDon: 'Un grand bol de riz chaud surmonté d’anguille unagi grillée et laquée au soja et au miel.',
    unagiSushi: 'Une bouchée de riz vinaigré coiffée d’anguille unagi tiède et de graines de sésame dorées.',
    unagiSteamed: 'L’anguille unagi enveloppée d’un parfum de lotus et de gingembre, fondante à la baguette.',
    koiBroth: 'Un bouillon clair et parfumé au bambou, au soja et au gingembre, servi dans les plus beaux bols de la maison.',
    koiGrilled: 'Badigeonnée de miel et de soja puis parsemée de sésame : la carpe koï brille autant dans l’assiette que dans la rivière.',
    koiSteamed: 'Cuit doucement à la vapeur avec du gingembre frais et un zeste de yuzu : toute la finesse de la vallée.',
    fuguSashimi: 'Des pétales translucides de fugu dressés en chrysanthème avec un trait de yuzu et de sauce soja : le sommet de la table.',
    fuguHotpot: 'Une marmite fumante de fugu, pak choï et racines de lotus parfumée au yuzu : le grand repas d’hiver de Kenji.',
    fuguSteamed: 'Cuit à la vapeur douce sur rondelles de lotus et gingembre, arrosé d’un nuage de yuzu au moment de servir.',
};
