import { applyLevels } from './levels.js';
import { oldLvl } from './lv80.js';
import { NEW_DRINKS, NEW_DRINKS_134, NEW_DRINKS_154, NEW_DRINKS_155, NEW_DRINKS_ASIE, COFFEE_GATED } from './counter.js';
import { SERRE_RECIPES } from './serre.js';
import { CROPS_130, RECIPES_130 } from './ajouts/cultures.js';
import { TREES_131, RECIPES_131 } from './ajouts/arbres.js';
import { CROPS_132, RECIPES_132 } from './ajouts/ile.js';
import { OASIS_CROPS, OASIS_TREES, OASIS_PRODUCTS } from './oasis.js';
import { NORD_PRODUCTS } from './nord.js';
import { NORD_CROPS, NORD_TREES } from './nord.js';
import { ASIE_CROPS, ASIE_TREES, ASIE_PRODUCTS } from './asie.js';
import { RECIPES_150 } from './ajouts/oasis-cuisine.js';
import { RECIPES_161 } from './ajouts/pizzeria.js';
import { RECIPES_100 } from './ajouts/dernieres.js';
import { BOXES, BOX_OUT } from './ajouts/emballerie.js';
import { RECIPES_153 } from './ajouts/nord-cuisine.js';
import { RECIPES_ASIE } from './ajouts/asie-cuisine.js';
import { COVE, COVE_PRODUCTS, COVE_RECIPES } from './crique.js';
import { FISH_ITEMS_133, RECIPES_133 } from './ajouts/poissons.js';
import { RECIPES_134 } from './ajouts/cave.js';
import { PRODUCTS_135, RECIPES_135 } from './ajouts/animaux.js';
import { PRODUCTS_181, RECIPES_181 } from './ajouts/seconds.js';
import { RECIPES_137 } from './ajouts/chateau.js';
import { CROPS_152, TREES_152, PRODUCTS_152, RECIPES_152 } from './ajouts/pack152.js';
import { CHAMPI_PRODUCTS, CHAMPI_RECIPES } from './champi.js';
import { FISH_ITEMS_187, FISH_RECIPES_187 } from './ajouts/peche-moderne.js';
// Tous les produits du jeu : cultures, arbres, produits animaux, plats, matériaux.
// Valeurs reprises telles quelles de la version 6.2 (même équilibre).

export const ITEMS = {
    wheat: {
        id: 'wheat',
        name: 'Blé',
        seedName: 'Graines de blé',
        type: 'crop',
        cost: 2,
        sell: 5,
        time: 20,
        reqLvl: 1,
        xp: 1,
        seasons: ['ete', 'automne'],
    },
    carrot: {
        id: 'carrot',
        name: 'Carotte',
        seedName: 'Graines de carotte',
        type: 'crop',
        cost: 5,
        sell: 15,
        time: 45,
        reqLvl: 2,
        xp: 1,
        seasons: ['printemps', 'automne', 'hiver'],
    },
    tomato: {
        id: 'tomato',
        name: 'Tomate',
        seedName: 'Graines de tomate',
        type: 'crop',
        cost: 12,
        sell: 36,
        time: 90,
        reqLvl: 4,
        xp: 1,
        seasons: ['ete'],
    },
    corn: {
        id: 'corn',
        name: 'Maïs',
        seedName: 'Graines de maïs',
        type: 'crop',
        cost: 18,
        sell: 52,
        time: 120,
        reqLvl: 6,
        xp: 2,
        seasons: ['ete'],
    },
    potato: {
        id: 'potato',
        name: 'Pomme de terre',
        seedName: 'Plants de pomme de terre',
        type: 'crop',
        cost: 25,
        sell: 75,
        time: 180,
        reqLvl: 8,
        xp: 2,
        seasons: ['automne', 'hiver'],
    },
    strawberry: {
        id: 'strawberry',
        name: 'Fraise',
        seedName: 'Plants de fraisier',
        type: 'crop',
        cost: 50,
        sell: 160,
        time: 360,
        reqLvl: 12,
        xp: 5,
        seasons: ['printemps', 'ete'],
    },
    pumpkin: {
        id: 'pumpkin',
        name: 'Citrouille',
        seedName: 'Graines de citrouille',
        type: 'crop',
        cost: 80,
        sell: 270,
        time: 540,
        reqLvl: 19,
        xp: 7,
        seasons: ['automne'],
    },
    radish: {
        id: 'radish',
        name: 'Radis',
        seedName: 'Graines de radis',
        type: 'crop',
        cost: 4,
        sell: 12,
        time: 35,
        reqLvl: 2,
        xp: 1,
        seasons: ['printemps', 'automne'],
    },
    lettuce: {
        id: 'lettuce',
        name: 'Salade',
        seedName: 'Graines de salade',
        type: 'crop',
        cost: 8,
        sell: 24,
        time: 60,
        reqLvl: 5,
        xp: 1,
        seasons: ['printemps', 'automne'],
    },
    onion: {
        id: 'onion',
        name: 'Oignon',
        seedName: 'Bulbes d’oignon',
        type: 'crop',
        cost: 14,
        sell: 40,
        time: 100,
        reqLvl: 6,
        xp: 1,
        seasons: ['ete', 'automne', 'hiver'],
    },
    peas: {
        id: 'peas',
        name: 'Petits pois',
        seedName: 'Graines de petits pois',
        type: 'crop',
        cost: 20,
        sell: 58,
        time: 130,
        reqLvl: 9,
        xp: 2,
        seasons: ['printemps'],
    },
    pepper: {
        id: 'pepper',
        name: 'Poivron',
        seedName: 'Graines de poivron',
        type: 'crop',
        cost: 30,
        sell: 90,
        time: 200,
        reqLvl: 12,
        xp: 3,
        seasons: ['ete'],
    },
    eggplant: {
        id: 'eggplant',
        name: 'Aubergine',
        seedName: 'Graines d’aubergine',
        type: 'crop',
        cost: 45,
        sell: 140,
        time: 300,
        reqLvl: 16,
        xp: 4,
        seasons: ['ete'],
    },
    cabbage: {
        id: 'cabbage',
        name: 'Chou',
        seedName: 'Graines de chou',
        type: 'crop',
        cost: 60,
        sell: 190,
        time: 420,
        reqLvl: 21,
        xp: 6,
        seasons: ['automne', 'hiver'],
    },
    watermelon: {
        id: 'watermelon',
        name: 'Pastèque',
        seedName: 'Graines de pastèque',
        type: 'crop',
        cost: 110,
        sell: 380,
        time: 720,
        reqLvl: 33,
        xp: 10,
        seasons: ['ete'],
    },
    apple: {
        id: 'apple',
        name: 'Pomme',
        seedName: 'Pommier',
        type: 'tree',
        cost: 300,
        sell: 80,
        time: 600,
        reqLvl: 10,
        xp: 2,
    },
    orange: {
        id: 'orange',
        name: 'Orange',
        seedName: 'Oranger',
        type: 'tree',
        cost: 800,
        sell: 200,
        time: 1200,
        reqLvl: 27,
        xp: 6,
    },
    cherry: {
        id: 'cherry',
        name: 'Cerises',
        seedName: 'Cerisier',
        type: 'tree',
        cost: 600,
        sell: 150,
        time: 900,
        reqLvl: 16,
        xp: 4,
    },
    peach: {
        id: 'peach',
        name: 'Pêche',
        seedName: 'Pêcher',
        type: 'tree',
        cost: 1200,
        sell: 300,
        time: 1500,
        reqLvl: 31,
        xp: 8,
    },
    kiwi: {
        id: 'kiwi',
        name: 'Kiwi',
        seedName: 'Pied de kiwi',
        type: 'tree',
        cost: 1000,
        sell: 170,
        time: 1100,
        reqLvl: 19,
        xp: 5,
    },
    kaki: {
        id: 'kaki',
        name: 'Kaki',
        seedName: 'Plaqueminier',
        type: 'tree',
        cost: 2500,
        sell: 280,
        time: 1400,
        reqLvl: 77,
        xp: 9,
    },
    egg: {
        id: 'egg',
        name: 'Œuf',
        type: 'product',
        sell: 15,
    },
    wool: {
        id: 'wool',
        name: 'Laine',
        type: 'product',
        sell: 80,
    },
    milk: {
        id: 'milk',
        name: 'Lait',
        type: 'product',
        sell: 300,
    },
    truffle: {
        id: 'truffle',
        name: 'Truffe',
        type: 'product',
        sell: 1500,
    },
    honey: {
        id: 'honey',
        name: 'Miel',
        type: 'product',
        sell: 120,
    },
    feather: {
        id: 'feather',
        name: 'Plume',
        type: 'product',
        sell: 35,
    },
    angora: {
        id: 'angora',
        name: 'Laine angora',
        type: 'product',
        sell: 150,
    },
    goatMilk: {
        id: 'goatMilk',
        name: 'Lait de chèvre',
        type: 'product',
        sell: 650,
    },
    roach: {
        id: 'roach',
        name: 'Gardon',
        type: 'fish',
        sell: 25,
    },
    perch: {
        id: 'perch',
        name: 'Perche',
        type: 'fish',
        sell: 45,
    },
    trout: {
        id: 'trout',
        name: 'Truite',
        type: 'fish',
        sell: 90,
    },
    carp: {
        id: 'carp',
        name: 'Carpe',
        type: 'fish',
        sell: 120,
    },
    pike: {
        id: 'pike',
        name: 'Brochet',
        type: 'fish',
        sell: 200,
    },
    eel: {
        id: 'eel',
        name: 'Anguille',
        type: 'fish',
        sell: 160,
    },
    catfish: {
        id: 'catfish',
        name: 'Silure',
        type: 'fish',
        sell: 600,
    },
    goldfish: {
        id: 'goldfish',
        name: 'Poisson doré',
        type: 'fish',
        sell: 2000,
    },
    boot: {
        id: 'boot',
        name: 'Vieille botte',
        type: 'junk',
        sell: 1,
    },
    fossil: {
        id: 'fossil',
        name: 'Fossile',
        type: 'gem',
        sell: 350,
    },
    amethyst: {
        id: 'amethyst',
        name: 'Améthyste',
        type: 'gem',
        sell: 500,
    },
    nugget: {
        id: 'nugget',
        name: 'Pépite d’or',
        type: 'gem',
        sell: 800,
    },
    wood: {
        id: 'wood',
        name: 'Bois',
        type: 'material',
    },
    stone: {
        id: 'stone',
        name: 'Pierre',
        type: 'material',
    },
    bread: {
        id: 'bread',
        name: 'Pain',
        type: 'artisan',
        sell: 30,
    },
    cloth: {
        id: 'cloth',
        name: 'Tissu',
        type: 'artisan',
        sell: 260,
    },
    cheese: {
        id: 'cheese',
        name: 'Fromage',
        type: 'artisan',
        sell: 900,
    },
    juice: {
        id: 'juice',
        name: 'Jus de pomme',
        type: 'artisan',
        sell: 260,
    },
    sauce: {
        id: 'sauce',
        name: 'Sauce tomate',
        type: 'artisan',
        sell: 240,
    },
    cornbread: {
        id: 'cornbread',
        name: 'Pain de maïs',
        type: 'artisan',
        sell: 290,
    },
    pie: {
        id: 'pie',
        name: 'Tarte aux pommes',
        type: 'artisan',
        sell: 330,
    },
    jam: {
        id: 'jam',
        name: 'Confiture de fraises',
        type: 'artisan',
        sell: 820,
    },
    soup: {
        id: 'soup',
        name: 'Soupe de citrouille',
        type: 'artisan',
        sell: 900,
    },
    gratin: {
        id: 'gratin',
        name: 'Gratin dauphinois',
        type: 'artisan',
        sell: 2100,
    },
    gingerbread: {
        id: 'gingerbread',
        name: 'Pain d’épices',
        type: 'artisan',
        sell: 520,
    },
    yogurt: {
        id: 'yogurt',
        name: 'Yaourt au miel',
        type: 'artisan',
        sell: 780,
    },
    salad: {
        id: 'salad',
        name: 'Salade du jardin',
        type: 'artisan',
        sell: 220,
    },
    ratatouille: {
        id: 'ratatouille',
        name: 'Ratatouille',
        type: 'artisan',
        sell: 900,
    },
    feed: {
        id: 'feed',
        name: 'Nourriture',
        type: 'misc',
        cost: 2,
    },
    // 1.81 : la ration d'engraissement (moulin) : donnée à une bête, sa viande tombe bien plus souvent pendant 2 h
    ration: {
        id: 'ration',
        name: 'Ration d’engraissement',
        type: 'misc',
        reqLvl: 6,
        // 1.81.1 : aussi au magasin, plus cher qu'au moulin
        cost: 120,
    },
    fertilizer: {
        id: 'fertilizer',
        name: 'Compost',
        type: 'misc',
        cost: 15,
        reqLvl: 4,
    },
    beet: {
        id: 'beet',
        name: 'Betterave sucrière',
        seedName: 'Graines de betterave',
        type: 'crop',
        cost: 10,
        sell: 26,
        time: 70,
        reqLvl: 6,
        xp: 1,
        seasons: ['automne', 'hiver'],
    },
    cotton: {
        id: 'cotton',
        name: 'Coton',
        seedName: 'Graines de coton',
        type: 'crop',
        cost: 25,
        sell: 70,
        time: 240,
        reqLvl: 12,
        xp: 3,
        seasons: ['ete'],
    },
    lavender: {
        id: 'lavender',
        name: 'Lavande',
        seedName: 'Plants de lavande',
        type: 'crop',
        cost: 35,
        sell: 95,
        time: 300,
        reqLvl: 12,
        xp: 4,
        seasons: ['printemps', 'ete'],
    },
    flour: {
        id: 'flour',
        name: 'Farine',
        type: 'artisan',
        sell: 40,
    },
    sugar: {
        id: 'sugar',
        name: 'Sucre',
        type: 'artisan',
        sell: 95,
    },
    cornmeal: {
        id: 'cornmeal',
        name: 'Semoule de maïs',
        type: 'artisan',
        sell: 160,
    },
    starch: {
        id: 'starch',
        name: 'Fécule',
        type: 'artisan',
        sell: 225,
    },
    baguette: {
        id: 'baguette',
        name: 'Baguette',
        type: 'artisan',
        sell: 130,
    },
    cookies: {
        id: 'cookies',
        name: 'Biscuits',
        type: 'artisan',
        sell: 230,
    },
    cherryPie: {
        id: 'cherryPie',
        name: 'Tarte aux cerises',
        type: 'artisan',
        sell: 875,
    },
    croissant: {
        id: 'croissant',
        name: 'Croissants',
        type: 'artisan',
        sell: 1150,
    },
    quiche: {
        id: 'quiche',
        name: 'Quiche aux légumes',
        type: 'artisan',
        sell: 815,
    },
    brioche: {
        id: 'brioche',
        name: 'Brioche',
        type: 'artisan',
        sell: 1335,
    },
    strawberryCake: {
        id: 'strawberryCake',
        name: 'Fraisier',
        type: 'artisan',
        sell: 1610,
    },
    pizza: {
        id: 'pizza',
        name: 'Pizza',
        type: 'artisan',
        sell: 1525,
    },
    peachTart: {
        id: 'peachTart',
        name: 'Tarte à la pêche',
        type: 'artisan',
        sell: 1065,
    },
    omelette: {
        id: 'omelette',
        name: 'Omelette',
        type: 'artisan',
        sell: 145,
    },
    peasCarrots: {
        id: 'peasCarrots',
        name: 'Petits pois carottes',
        type: 'artisan',
        sell: 305,
    },
    grilledFish: {
        id: 'grilledFish',
        name: 'Poisson grillé',
        type: 'artisan',
        sell: 195,
    },
    mash: {
        id: 'mash',
        name: 'Purée maison',
        type: 'artisan',
        sell: 1715,
    },
    crepes: {
        id: 'crepes',
        name: 'Crêpes',
        type: 'artisan',
        sell: 695,
    },
    potee: {
        id: 'potee',
        name: 'Potée au chou',
        type: 'artisan',
        sell: 625,
    },
    fruitSalad: {
        id: 'fruitSalad',
        name: 'Salade de fruits',
        type: 'artisan',
        sell: 1475,
    },
    smokedTrout: {
        id: 'smokedTrout',
        name: 'Truite fumée',
        type: 'artisan',
        sell: 300,
    },
    fishSoup: {
        id: 'fishSoup',
        name: 'Soupe de poisson',
        type: 'artisan',
        sell: 270,
    },
    fishFritters: {
        id: 'fishFritters',
        name: 'Beignets de poisson',
        type: 'artisan',
        sell: 250,
    },
    smokedEel: {
        id: 'smokedEel',
        name: 'Anguille fumée',
        type: 'artisan',
        sell: 495,
    },
    carpStew: {
        id: 'carpStew',
        name: 'Matelote de carpe',
        type: 'artisan',
        sell: 1090,
    },
    pikeTerrine: {
        id: 'pikeTerrine',
        name: 'Terrine de brochet',
        type: 'artisan',
        sell: 905,
    },
    carrotJuice: {
        id: 'carrotJuice',
        name: 'Jus de carotte',
        type: 'artisan',
        sell: 125,
    },
    cider: {
        id: 'cider',
        name: 'Cidre',
        type: 'artisan',
        sell: 580,
    },
    orangeJuice: {
        id: 'orangeJuice',
        name: 'Jus d’orange',
        type: 'artisan',
        sell: 575,
    },
    watermelonJuice: {
        id: 'watermelonJuice',
        name: 'Jus de pastèque',
        type: 'artisan',
        sell: 540,
    },
    peachNectar: {
        id: 'peachNectar',
        name: 'Nectar de pêche',
        type: 'artisan',
        sell: 950,
    },
    angoraYarn: {
        id: 'angoraYarn',
        name: 'Fil angora',
        type: 'artisan',
        sell: 430,
    },
    down: {
        id: 'down',
        name: 'Duvet',
        type: 'artisan',
        sell: 220,
    },
    cottonFabric: {
        id: 'cottonFabric',
        name: 'Toile de coton',
        type: 'artisan',
        sell: 330,
    },
    strawHat: {
        id: 'strawHat',
        name: 'Chapeau de paille',
        type: 'artisan',
        sell: 95,
    },
    sweater: {
        id: 'sweater',
        name: 'Pull en laine',
        type: 'artisan',
        sell: 745,
    },
    tshirt: {
        id: 'tshirt',
        name: 'T-shirt',
        type: 'artisan',
        sell: 900,
    },
    scarf: {
        id: 'scarf',
        name: 'Écharpe angora',
        type: 'artisan',
        sell: 1165,
    },
    pillow: {
        id: 'pillow',
        name: 'Coussin de plumes',
        type: 'artisan',
        sell: 1060,
    },
    quilt: {
        id: 'quilt',
        name: 'Couette douillette',
        type: 'artisan',
        sell: 2355,
    },
    butter: {
        id: 'butter',
        name: 'Beurre',
        type: 'artisan',
        sell: 800,
    },
    cream: {
        id: 'cream',
        name: 'Crème fraîche',
        type: 'artisan',
        sell: 405,
    },
    goatCheese: {
        id: 'goatCheese',
        name: 'Fromage de chèvre',
        type: 'artisan',
        sell: 1740,
    },
    caramel: {
        id: 'caramel',
        name: 'Caramels',
        type: 'artisan',
        sell: 805,
    },
    fruitCandy: {
        id: 'fruitCandy',
        name: 'Bonbons aux fruits',
        type: 'artisan',
        sell: 665,
    },
    nougat: {
        id: 'nougat',
        name: 'Nougat',
        type: 'artisan',
        sell: 515,
    },
    marshmallow: {
        id: 'marshmallow',
        name: 'Guimauves',
        type: 'artisan',
        sell: 620,
    },
    candyApple: {
        id: 'candyApple',
        name: 'Pommes d’amour',
        type: 'artisan',
        sell: 1375,
    },
    fruitPaste: {
        id: 'fruitPaste',
        name: 'Pâtes de fruits',
        type: 'artisan',
        sell: 1470,
    },
    strawberryIce: {
        id: 'strawberryIce',
        name: 'Glace à la fraise',
        type: 'artisan',
        sell: 1090,
    },
    honeyIce: {
        id: 'honeyIce',
        name: 'Glace au miel',
        type: 'artisan',
        sell: 870,
    },
    melonSorbet: {
        id: 'melonSorbet',
        name: 'Sorbet pastèque',
        type: 'artisan',
        sell: 655,
    },
    peachSorbet: {
        id: 'peachSorbet',
        name: 'Sorbet à la pêche',
        type: 'artisan',
        sell: 930,
    },
    sundae: {
        id: 'sundae',
        name: 'Coupe glacée',
        type: 'artisan',
        sell: 2920,
    },
    candle: {
        id: 'candle',
        name: 'Bougie en cire',
        type: 'artisan',
        sell: 515,
    },
    lavenderSoap: {
        id: 'lavenderSoap',
        name: 'Savon à la lavande',
        type: 'artisan',
        sell: 1245,
    },
    goatSoap: {
        id: 'goatSoap',
        name: 'Savon au lait de chèvre',
        type: 'artisan',
        sell: 1860,
    },
    perfume: {
        id: 'perfume',
        name: 'Essence de lavande',
        type: 'artisan',
        sell: 705,
    },
    lavenderBag: {
        id: 'lavenderBag',
        name: 'Sachet de lavande',
        type: 'artisan',
        sell: 710,
    },
    plank: {
        id: 'plank',
        name: 'Planche',
        type: 'rare',
    },
    nail: {
        id: 'nail',
        name: 'Clous',
        type: 'rare',
    },
    paint: {
        id: 'paint',
        name: 'Pot de peinture',
        type: 'rare',
    },
    pineapple: {
        id: 'pineapple',
        name: 'Ananas',
        seedName: 'Bouture d’ananas',
        type: 'crop',
        cost: 80,
        sell: 260,
        time: 480,
        reqLvl: 40,
        xp: 12,
        island: true,
    },
    saffron: {
        id: 'saffron',
        name: 'Safran',
        seedName: 'Bulbes de safran',
        type: 'crop',
        cost: 120,
        sell: 380,
        time: 600,
        reqLvl: 1,
        xp: 16,
        seasons: ['automne', 'hiver'],
        exotic: true,
    },
    sunflower: {
        id: 'sunflower',
        name: 'Tournesol',
        seedName: 'Graines de tournesol',
        type: 'crop',
        cost: 20,
        sell: 60,
        time: 150,
        reqLvl: 9,
        xp: 2,
        seasons: ['ete'],
    },
    garlic: {
        id: 'garlic',
        name: 'Ail',
        seedName: 'Gousses d’ail',
        type: 'crop',
        cost: 30,
        sell: 85,
        time: 220,
        reqLvl: 15,
        xp: 3,
        seasons: ['printemps', 'automne'],
    },
    zucchini: {
        id: 'zucchini',
        name: 'Courgette',
        seedName: 'Graines de courgette',
        type: 'crop',
        cost: 35,
        sell: 100,
        time: 260,
        reqLvl: 18,
        xp: 3,
        seasons: ['ete'],
    },
    rice: {
        id: 'rice',
        name: 'Riz',
        seedName: 'Plants de riz',
        type: 'crop',
        cost: 45,
        sell: 130,
        time: 330,
        reqLvl: 24,
        xp: 4,
        seasons: ['printemps', 'ete'],
    },
    soy: {
        id: 'soy',
        name: 'Soja',
        seedName: 'Graines de soja',
        type: 'crop',
        cost: 50,
        sell: 150,
        time: 380,
        reqLvl: 28,
        xp: 5,
        seasons: ['ete', 'automne'],
    },
    tea: {
        id: 'tea',
        name: 'Thé',
        seedName: 'Boutures de théier',
        type: 'crop',
        cost: 70,
        sell: 210,
        time: 480,
        reqLvl: 30,
        xp: 7,
        seasons: ['printemps'],
    },
    sugarcane: {
        id: 'sugarcane',
        name: 'Canne à sucre',
        seedName: 'Boutures de canne',
        type: 'crop',
        cost: 80,
        sell: 240,
        time: 540,
        reqLvl: 40,
        xp: 8,
        seasons: ['ete'],
    },
    blueberry: {
        id: 'blueberry',
        name: 'Myrtilles',
        seedName: 'Plants de myrtillier',
        type: 'crop',
        cost: 90,
        sell: 270,
        time: 600,
        reqLvl: 39,
        xp: 8,
        seasons: ['ete', 'automne'],
    },
    grape: {
        id: 'grape',
        name: 'Raisin',
        seedName: 'Pied de vigne',
        type: 'tree',
        cost: 3000,
        sell: 260,
        time: 1300,
        reqLvl: 32,
        xp: 10,
    },
    olive: {
        id: 'olive',
        name: 'Olives',
        seedName: 'Olivier',
        type: 'tree',
        cost: 5000,
        sell: 340,
        time: 1600,
        reqLvl: 44,
        xp: 12,
    },
    gooseEgg: {
        id: 'gooseEgg',
        name: 'Œuf d’oie',
        type: 'product',
        sell: 160,
    },
    wax: {
        id: 'wax',
        name: 'Cire d’abeille',
        type: 'product',
        sell: 260,
    },
    horsehair: {
        id: 'horsehair',
        name: 'Crin de cheval',
        type: 'product',
        sell: 600,
    },
    beam: {
        id: 'beam',
        name: 'Poutre',
        type: 'material',
    },
    tools: {
        id: 'tools',
        name: 'Outils',
        type: 'material',
    },
    crate: {
        id: 'crate',
        name: 'Caisse en bois',
        type: 'artisan',
        sell: 135,
    },
    horseshoe: {
        id: 'horseshoe',
        name: 'Fer à cheval',
        type: 'artisan',
        sell: 95,
    },
    brush: {
        id: 'brush',
        name: 'Pinceau',
        type: 'artisan',
        sell: 815,
    },
    sunflowerOil: {
        id: 'sunflowerOil',
        name: 'Huile de tournesol',
        type: 'artisan',
        sell: 285,
    },
    roastedSeeds: {
        id: 'roastedSeeds',
        name: 'Graines grillées',
        type: 'artisan',
        sell: 180,
    },
    soyOil: {
        id: 'soyOil',
        name: 'Huile de soja',
        type: 'artisan',
        sell: 640,
    },
    oliveOil: {
        id: 'oliveOil',
        name: 'Huile d’olive',
        type: 'artisan',
        sell: 1370,
    },
    flowerPot: {
        id: 'flowerPot',
        name: 'Pot de fleurs',
        type: 'artisan',
        sell: 50,
    },
    clayBowl: {
        id: 'clayBowl',
        name: 'Bol en terre',
        type: 'artisan',
        sell: 40,
    },
    vase: {
        id: 'vase',
        name: 'Vase',
        type: 'artisan',
        sell: 425,
    },
    paintedVase: {
        id: 'paintedVase',
        name: 'Vase peint',
        type: 'artisan',
        sell: 2995,
    },
    pasta: {
        id: 'pasta',
        name: 'Pâtes fraîches',
        type: 'artisan',
        sell: 170,
    },
    lasagna: {
        id: 'lasagna',
        name: 'Lasagnes',
        type: 'artisan',
        sell: 1750,
    },
    ravioli: {
        id: 'ravioli',
        name: 'Raviolis à la courgette',
        type: 'artisan',
        sell: 940,
    },
    garlicPasta: {
        id: 'garlicPasta',
        name: 'Pâtes à l’ail',
        type: 'artisan',
        sell: 2110,
    },
    redDye: {
        id: 'redDye',
        name: 'Teinture rouge',
        type: 'artisan',
        sell: 140,
    },
    yellowDye: {
        id: 'yellowDye',
        name: 'Teinture jaune',
        type: 'artisan',
        sell: 265,
    },
    dyedWool: {
        id: 'dyedWool',
        name: 'Laine teinte',
        type: 'artisan',
        sell: 440,
    },
    blueDye: {
        id: 'blueDye',
        name: 'Teinture bleue',
        type: 'artisan',
        sell: 1065,
    },
    goldLocket: {
        id: 'goldLocket',
        name: 'Médaillon doré',
        type: 'artisan',
        sell: 2150,
    },
    amethystRing: {
        id: 'amethystRing',
        name: 'Bague en améthyste',
        type: 'artisan',
        sell: 1810,
    },
    fossilBrooch: {
        id: 'fossilBrooch',
        name: 'Broche fossile',
        type: 'artisan',
        sell: 1625,
    },
    greenTea: {
        id: 'greenTea',
        name: 'Thé vert',
        type: 'artisan',
        sell: 845,
    },
    lavenderTea: {
        id: 'lavenderTea',
        name: 'Tisane à la lavande',
        type: 'artisan',
        sell: 455,
    },
    icedTea: {
        id: 'icedTea',
        name: 'Thé glacé à la pêche',
        type: 'artisan',
        sell: 835,
    },
    milkTea: {
        id: 'milkTea',
        name: 'Thé au lait',
        type: 'artisan',
        sell: 835,
    },
    brownSugar: {
        id: 'brownSugar',
        name: 'Cassonade',
        type: 'artisan',
        sell: 650,
    },
    caneSyrup: {
        id: 'caneSyrup',
        name: 'Sirop de canne',
        type: 'artisan',
        sell: 975,
    },
    cottonCandy: {
        id: 'cottonCandy',
        name: 'Barbe à papa',
        type: 'artisan',
        sell: 1665,
    },
    pralines: {
        id: 'pralines',
        name: 'Pralines',
        type: 'artisan',
        sell: 1115,
    },
    garlicSoup: {
        id: 'garlicSoup',
        name: 'Soupe à l’ail',
        type: 'artisan',
        sell: 375,
    },
    risotto: {
        id: 'risotto',
        name: 'Risotto',
        type: 'artisan',
        sell: 1595,
    },
    ricePudding: {
        id: 'ricePudding',
        name: 'Riz au lait',
        type: 'artisan',
        sell: 895,
    },
    sushi: {
        id: 'sushi',
        name: 'Sushis',
        type: 'artisan',
        sell: 535,
    },
    stirTofu: {
        id: 'stirTofu',
        name: 'Tofu sauté',
        type: 'artisan',
        sell: 3040,
    },
    tian: {
        id: 'tian',
        name: 'Tian de courgettes',
        type: 'artisan',
        sell: 2105,
    },
    soyMilk: {
        id: 'soyMilk',
        name: 'Lait de soja',
        type: 'artisan',
        sell: 620,
    },
    tofu: {
        id: 'tofu',
        name: 'Tofu',
        type: 'artisan',
        sell: 1625,
    },
    spongeCake: {
        id: 'spongeCake',
        name: 'Gâteau de Savoie',
        type: 'artisan',
        sell: 665,
    },
    blueberryPie: {
        id: 'blueberryPie',
        name: 'Tarte aux myrtilles',
        type: 'artisan',
        sell: 1345,
    },
    muffins: {
        id: 'muffins',
        name: 'Muffins aux myrtilles',
        type: 'artisan',
        sell: 820,
    },
    focaccia: {
        id: 'focaccia',
        name: 'Focaccia',
        type: 'artisan',
        sell: 1890,
    },
    garlicBread: {
        id: 'garlicBread',
        name: 'Pain à l’ail',
        type: 'artisan',
        sell: 2040,
    },
    grapeJuice: {
        id: 'grapeJuice',
        name: 'Jus de raisin',
        type: 'artisan',
        sell: 725,
    },
    blueberryJuice: {
        id: 'blueberryJuice',
        name: 'Jus de myrtille',
        type: 'artisan',
        sell: 1090,
    },
    blueberryIce: {
        id: 'blueberryIce',
        name: 'Glace à la myrtille',
        type: 'artisan',
        sell: 1395,
    },
    scentedCandle: {
        id: 'scentedCandle',
        name: 'Bougie parfumée',
        type: 'artisan',
        sell: 865,
    },
    waxBalm: {
        id: 'waxBalm',
        name: 'Baume à la cire',
        type: 'artisan',
        sell: 760,
    },
    oliveSoap: {
        id: 'oliveSoap',
        name: 'Savon à l’huile d’olive',
        type: 'artisan',
        sell: 1925,
    },
    colorSweater: {
        id: 'colorSweater',
        name: 'Pull coloré',
        type: 'artisan',
        sell: 1215,
    },
    woolHat: {
        id: 'woolHat',
        name: 'Bonnet de laine',
        type: 'artisan',
        sell: 1185,
    },
    forgeLantern: {
        id: 'forgeLantern',
        name: 'Lanterne forgée',
        type: 'artisan',
        sell: 475,
    },
    weathervane: {
        id: 'weathervane',
        name: 'Girouette',
        type: 'artisan',
        sell: 475,
    },
    honeyPot: {
        id: 'honeyPot',
        name: 'Pot de miel',
        type: 'artisan',
        sell: 425,
    },
    teaSet: {
        id: 'teaSet',
        name: 'Service à thé',
        type: 'artisan',
        sell: 2815,
    },
    easterCake: {
        id: 'easterCake',
        name: 'Gâteau de Pâques',
        type: 'artisan',
        sell: 555,
    },
    summerPunch: {
        id: 'summerPunch',
        name: 'Punch de l’été',
        type: 'artisan',
        sell: 1890,
    },
    pumpkinPie: {
        id: 'pumpkinPie',
        name: 'Tarte à la citrouille',
        type: 'artisan',
        sell: 1360,
    },
    yuleLog: {
        id: 'yuleLog',
        name: 'Bûche au caramel',
        type: 'artisan',
        sell: 2925,
    },
    peacockFeather: {
        id: 'peacockFeather',
        name: 'Plume de paon',
        type: 'product',
        sell: 700,
    },
    alpacaWool: {
        id: 'alpacaWool',
        name: 'Laine d’alpaga',
        type: 'product',
        sell: 520,
    },
    buffaloMilk: {
        id: 'buffaloMilk',
        name: 'Lait de bufflonne',
        type: 'product',
        sell: 380,
    },
    donkeyMilk: {
        id: 'donkeyMilk',
        name: 'Lait d’ânesse',
        type: 'product',
        sell: 480,
    },
    alpacaYarn: {
        id: 'alpacaYarn',
        name: 'Pelote d’alpaga',
        type: 'artisan',
        sell: 1375,
    },
    alpacaScarf: {
        id: 'alpacaScarf',
        name: 'Écharpe en alpaga',
        type: 'artisan',
        sell: 4900,
    },
    featherFan: {
        id: 'featherFan',
        name: 'Éventail de plumes',
        type: 'artisan',
        sell: 3065,
    },
    mozzarella: {
        id: 'mozzarella',
        name: 'Mozzarella',
        type: 'artisan',
        sell: 1045,
    },
    caprese: {
        id: 'caprese',
        name: 'Salade caprese',
        type: 'artisan',
        sell: 3230,
    },
    donkeySoap: {
        id: 'donkeySoap',
        name: 'Savon au lait d’ânesse',
        type: 'artisan',
        sell: 2525,
    },
    donkeyCream: {
        id: 'donkeyCream',
        name: 'Crème au lait d’ânesse',
        type: 'artisan',
        sell: 1640,
    },
    sardine: {
        id: 'sardine',
        name: 'Sardine',
        type: 'product',
        sell: 40,
        sea: true,
    },
    mackerel: {
        id: 'mackerel',
        name: 'Maquereau',
        type: 'product',
        sell: 60,
        sea: true,
    },
    shrimp: {
        id: 'shrimp',
        name: 'Crevettes',
        type: 'product',
        sell: 70,
        sea: true,
    },
    seabass: {
        id: 'seabass',
        name: 'Bar de ligne',
        type: 'product',
        sell: 120,
        sea: true,
    },
    lobster: {
        id: 'lobster',
        name: 'Homard',
        type: 'product',
        sell: 400,
        sea: true,
    },
    alpineMilk: {
        id: 'alpineMilk',
        name: 'Lait d’alpage',
        type: 'product',
        sell: 250,
    },
    hop: {
        id: 'hop',
        name: 'Houblon',
        seedName: 'Plants de houblon',
        type: 'crop',
        cost: 30,
        sell: 75,
        time: 900,
        reqLvl: 33,
        xp: 7,
        seasons: ['ete', 'automne'],
        needProject: 'brewhouse',
    },
    cacao: {
        id: 'cacao',
        name: 'Fèves de cacao',
        seedName: 'Cacaoyer en pot',
        type: 'crop',
        cost: 70,
        sell: 170,
        time: 1500,
        reqLvl: 35,
        xp: 13,
        needProject: 'chocoshop',
        ghOnly: true,
    },
    genepi: {
        id: 'genepi',
        name: 'Génépi',
        seedName: 'Plants de génépi',
        type: 'crop',
        cost: 50,
        sell: 130,
        time: 1200,
        reqLvl: 65,
        xp: 11,
        seasons: ['ete'],
        needProject: 'chalet',
    },
    cannedSardines: {
        id: 'cannedSardines',
        name: 'Sardines en boîte',
        type: 'artisan',
        sell: 2010,
    },
    mackerelRillettes: {
        id: 'mackerelRillettes',
        name: 'Rillettes de maquereau',
        type: 'artisan',
        sell: 1320,
    },
    cannedShrimp: {
        id: 'cannedShrimp',
        name: 'Crevettes en bocal',
        type: 'artisan',
        sell: 425,
    },
    peeledTomatoes: {
        id: 'peeledTomatoes',
        name: 'Tomates pelées',
        type: 'artisan',
        sell: 335,
    },
    blondBeer: {
        id: 'blondBeer',
        name: 'Bière blonde',
        type: 'artisan',
        sell: 420,
    },
    amberBeer: {
        id: 'amberBeer',
        name: 'Bière ambrée',
        type: 'artisan',
        sell: 1435,
    },
    cherryBeer: {
        id: 'cherryBeer',
        name: 'Bière à la cerise',
        type: 'artisan',
        sell: 1070,
    },
    mead: {
        id: 'mead',
        name: 'Hydromel',
        type: 'artisan',
        sell: 725,
    },
    darkChoc: {
        id: 'darkChoc',
        name: 'Tablette de chocolat',
        type: 'artisan',
        sell: 850,
    },
    milkChoc: {
        id: 'milkChoc',
        name: 'Chocolat au lait',
        type: 'artisan',
        sell: 1390,
    },
    hotChoc: {
        id: 'hotChoc',
        name: 'Chocolat chaud',
        type: 'artisan',
        sell: 1020,
    },
    chocBox: {
        id: 'chocBox',
        name: 'Ballotin de chocolats',
        type: 'artisan',
        sell: 4345,
    },
    chocCake: {
        id: 'chocCake',
        name: 'Fondant au chocolat',
        type: 'artisan',
        sell: 2280,
    },
    bouillabaisse: {
        id: 'bouillabaisse',
        name: 'Bouillabaisse',
        type: 'artisan',
        sell: 800,
    },
    lobsterDish: {
        id: 'lobsterDish',
        name: 'Homard grillé',
        type: 'artisan',
        sell: 1720,
    },
    grilledMackerel: {
        id: 'grilledMackerel',
        name: 'Maquereau grillé',
        type: 'artisan',
        sell: 510,
    },
    beaufort: {
        id: 'beaufort',
        name: 'Beaufort',
        type: 'artisan',
        sell: 1085,
    },
    tomme: {
        id: 'tomme',
        name: 'Tomme de montagne',
        type: 'artisan',
        sell: 1570,
    },
    reblochon: {
        id: 'reblochon',
        name: 'Reblochon',
        type: 'artisan',
        sell: 1260,
    },
    raclette: {
        id: 'raclette',
        name: 'Plateau raclette',
        type: 'artisan',
        sell: 2485,
    },
    fondue: {
        id: 'fondue',
        name: 'Fondue savoyarde',
        type: 'artisan',
        sell: 1690,
    },
    tartiflette: {
        id: 'tartiflette',
        name: 'Tartiflette',
        type: 'artisan',
        sell: 2635,
    },
    genepiLiqueur: {
        id: 'genepiLiqueur',
        name: 'Liqueur de génépi',
        type: 'artisan',
        sell: 920,
    },
    ferment: {
        id: 'ferment',
        name: 'Ferment noble',
        type: 'material',
    },
    yeast: {
        id: 'yeast',
        name: 'Levure de tirage',
        type: 'material',
    },
    camembert: {
        id: 'camembert',
        name: 'Camembert',
        type: 'artisan',
        needProject: 'affinage',
        sell: 1760,
    },
    bleu: {
        id: 'bleu',
        name: 'Bleu des Coteaux',
        type: 'artisan',
        needProject: 'affinage',
        sell: 2525,
    },
    comte: {
        id: 'comte',
        name: 'Comté',
        type: 'artisan',
        needProject: 'affinage',
        sell: 1415,
    },
    tableWine: {
        id: 'tableWine',
        name: 'Vin de table',
        type: 'artisan',
        sell: 1300,
    },
    redWine: {
        id: 'redWine',
        name: 'Vin rouge',
        type: 'artisan',
        needProject: 'chai',
        sell: 1485,
    },
    whiteWine: {
        id: 'whiteWine',
        name: 'Vin blanc',
        type: 'artisan',
        needProject: 'chai',
        sell: 1260,
    },
    roseWine: {
        id: 'roseWine',
        name: 'Vin rosé',
        type: 'artisan',
        needProject: 'chai',
        sell: 1330,
    },
    pommeau: {
        id: 'pommeau',
        name: 'Pommeau',
        type: 'artisan',
        needProject: 'cidery',
        sell: 1800,
    },
    champagne: {
        id: 'champagne',
        name: 'Champagne brut',
        type: 'artisan',
        needProject: 'crayere',
        sell: 3490,
    },
    champagneRose: {
        id: 'champagneRose',
        name: 'Champagne rosé',
        type: 'artisan',
        needProject: 'crayere',
        sell: 3665,
    },
    turkeyEgg: {
        id: 'turkeyEgg',
        name: 'Œuf de dinde',
        type: 'product',
        sell: 240,
    },
    flax: {
        id: 'flax',
        name: 'Lin',
        seedName: 'Graines de lin',
        type: 'crop',
        cost: 12,
        sell: 40,
        time: 500,
        reqLvl: 17,
        xp: 4,
        seasons: ['printemps', 'ete'],
    },
    vanilla: {
        id: 'vanilla',
        name: 'Vanille',
        seedName: 'Bouture de vanillier',
        type: 'crop',
        cost: 80,
        sell: 190,
        time: 1600,
        reqLvl: 41,
        xp: 14,
        ghOnly: true,
    },
    linen: {
        id: 'linen',
        name: 'Toile de lin',
        type: 'artisan',
        sell: 225,
    },
    linenShirt: {
        id: 'linenShirt',
        name: 'Chemise de lin',
        type: 'artisan',
        sell: 675,
    },
    mushroomOmelette: {
        id: 'mushroomOmelette',
        name: 'Omelette aux champignons',
        type: 'artisan',
        sell: 670,
    },
    mushroomRisotto: {
        id: 'mushroomRisotto',
        name: 'Risotto aux champignons',
        type: 'artisan',
        sell: 1350,
    },
    giantOmelette: {
        id: 'giantOmelette',
        name: 'Omelette géante',
        type: 'artisan',
        sell: 1820,
    },
    vanillaFlan: {
        id: 'vanillaFlan',
        name: 'Flan à la vanille',
        type: 'artisan',
        sell: 1700,
    },
    vanillaIce: {
        id: 'vanillaIce',
        name: 'Glace à la vanille',
        type: 'artisan',
        sell: 960,
    },
    lavenderWater: {
        id: 'lavenderWater',
        name: 'Eau de lavande',
        type: 'artisan',
        sell: 570,
    },
    summerPerfume: {
        id: 'summerPerfume',
        name: 'Parfum d’été',
        type: 'artisan',
        sell: 715,
    },
    vanillaPerfume: {
        id: 'vanillaPerfume',
        name: 'Parfum à la vanille',
        type: 'artisan',
        sell: 725,
    },
    grandParfum: {
        id: 'grandParfum',
        name: 'Grand parfum de Meuh',
        type: 'artisan',
        sell: 1955,
    },
    witchCandy: {
        id: 'witchCandy',
        name: 'Bonbons de la sorcière',
        type: 'artisan',
        sell: 990,
    },
    buche: {
        id: 'buche',
        name: 'Bûche de Noël',
        type: 'artisan',
        sell: 910,
    },
    sugarEggs: {
        id: 'sugarEggs',
        name: 'Œufs en sucre',
        type: 'artisan',
        sell: 350,
    },
    // ---------------- l'île (bêta 3) ----------------
    passionFruit: {
        id: 'passionFruit',
        name: 'Fruit de la passion',
        seedName: 'Plants de passiflore',
        type: 'crop',
        cost: 90,
        sell: 280,
        time: 600,
        reqLvl: 41,
        xp: 9,
        island: true,
    },
    sweetPotato: {
        id: 'sweetPotato',
        name: 'Patate douce',
        seedName: 'Boutures de patate douce',
        type: 'crop',
        cost: 40,
        sell: 130,
        time: 360,
        reqLvl: 40,
        xp: 5,
        island: true,
    },
    cassava: {
        id: 'cassava',
        name: 'Manioc',
        seedName: 'Boutures de manioc',
        type: 'crop',
        cost: 60,
        sell: 190,
        time: 540,
        reqLvl: 59,
        xp: 7,
        island: true,
    },
    ginger: {
        id: 'ginger',
        name: 'Gingembre',
        seedName: 'Rhizomes de gingembre',
        type: 'crop',
        cost: 100,
        sell: 320,
        time: 720,
        reqLvl: 58,
        xp: 10,
        island: true,
    },
    tiare: {
        id: 'tiare',
        name: 'Fleur de tiaré',
        seedName: 'Plants de tiaré',
        type: 'crop',
        cost: 120,
        sell: 360,
        time: 780,
        reqLvl: 41,
        xp: 11,
        island: true,
    },
    banana: {
        id: 'banana',
        name: 'Banane',
        seedName: 'Bananier',
        type: 'tree',
        cost: 2500,
        sell: 230,
        time: 1100,
        reqLvl: 40,
        xp: 8,
        island: true,
    },
    coconut: {
        id: 'coconut',
        name: 'Noix de coco',
        seedName: 'Cocotier',
        type: 'tree',
        cost: 3500,
        sell: 300,
        time: 1500,
        reqLvl: 40,
        xp: 10,
        island: true,
    },
    mango: {
        id: 'mango',
        name: 'Mangue',
        seedName: 'Manguier',
        type: 'tree',
        cost: 4000,
        sell: 320,
        time: 1500,
        reqLvl: 41,
        xp: 11,
        island: true,
    },
    papaya: {
        id: 'papaya',
        name: 'Papaye',
        seedName: 'Papayer',
        type: 'tree',
        cost: 3000,
        sell: 270,
        time: 1300,
        reqLvl: 60,
        xp: 9,
        island: true,
    },
    lime: {
        id: 'lime',
        name: 'Citron vert',
        seedName: 'Citronnier vert',
        type: 'tree',
        cost: 2500,
        sell: 220,
        time: 1100,
        reqLvl: 41,
        xp: 8,
        island: true,
    },
    avocado: {
        id: 'avocado',
        name: 'Avocat',
        seedName: 'Avocatier',
        type: 'tree',
        cost: 4500,
        sell: 340,
        time: 1600,
        reqLvl: 63,
        xp: 12,
        island: true,
    },
    guava: {
        id: 'guava',
        name: 'Goyave',
        seedName: 'Goyavier',
        type: 'tree',
        cost: 3500,
        sell: 290,
        time: 1400,
        reqLvl: 73,
        xp: 10,
        island: true,
    },
    greenCoffee: {
        id: 'greenCoffee',
        name: 'Café vert',
        seedName: 'Caféier',
        type: 'tree',
        cost: 5000,
        sell: 300,
        time: 1600,
        reqLvl: 41,
        xp: 11,
        island: true,
    },
    lychee: {
        id: 'lychee',
        name: 'Litchi',
        seedName: 'Litchi',
        type: 'tree',
        cost: 5000,
        sell: 360,
        time: 1700,
        reqLvl: 64,
        xp: 12,
        island: true,
    },
    pineappleJuice: {
        id: 'pineappleJuice',
        name: 'Jus d’ananas',
        type: 'artisan',
        sell: 1080,
        island: true,
    },
    mangoJuice: {
        id: 'mangoJuice',
        name: 'Jus de mangue',
        type: 'artisan',
        sell: 1325,
        island: true,
    },
    guavaJuice: {
        id: 'guavaJuice',
        name: 'Jus de goyave',
        type: 'artisan',
        sell: 1205,
        island: true,
    },
    coconutMilk: {
        id: 'coconutMilk',
        name: 'Lait de coco',
        type: 'artisan',
        sell: 830,
        island: true,
    },
    bananaSmoothie: {
        id: 'bananaSmoothie',
        name: 'Smoothie banane-fraise',
        type: 'artisan',
        sell: 1495,
        island: true,
    },
    mangoPassion: {
        id: 'mangoPassion',
        name: 'Smoothie mangue-passion',
        type: 'artisan',
        sell: 1655,
        island: true,
    },
    lassi: {
        id: 'lassi',
        name: 'Lassi à la mangue',
        type: 'artisan',
        sell: 1705,
        island: true,
    },
    limeade: {
        id: 'limeade',
        name: 'Limonade au citron vert',
        type: 'artisan',
        sell: 1045,
        island: true,
    },
    islandCocktail: {
        id: 'islandCocktail',
        name: 'Cocktail des îles',
        type: 'artisan',
        sell: 1500,
        island: true,
    },
    bananaBread: {
        id: 'bananaBread',
        name: 'Banana bread',
        type: 'artisan',
        sell: 1130,
        island: true,
    },
    coconutFlan: {
        id: 'coconutFlan',
        name: 'Flan coco',
        type: 'artisan',
        sell: 1355,
        island: true,
    },
    pineappleCake: {
        id: 'pineappleCake',
        name: 'Gâteau renversé à l’ananas',
        type: 'artisan',
        sell: 2075,
        island: true,
    },
    limePie: {
        id: 'limePie',
        name: 'Tarte au citron vert meringuée',
        type: 'artisan',
        sell: 1160,
        island: true,
    },
    blancManger: {
        id: 'blancManger',
        name: 'Blanc-manger coco',
        type: 'artisan',
        sell: 2680,
        island: true,
    },
    sweetPotatoCake: {
        id: 'sweetPotatoCake',
        name: 'Gâteau de patate douce',
        type: 'artisan',
        sell: 1000,
        island: true,
    },
    coffee: {
        id: 'coffee',
        name: 'Café',
        type: 'artisan',
        sell: 1250,
        island: true,
    },
    cafeLatte: {
        id: 'cafeLatte',
        name: 'Café au lait',
        type: 'artisan',
        sell: 2535,
        island: true,
    },
    tiramisu: {
        id: 'tiramisu',
        name: 'Tiramisu',
        type: 'artisan',
        sell: 3395,
        island: true,
    },
    rum: {
        id: 'rum',
        name: 'Rhum blanc',
        type: 'artisan',
        sell: 1355,
        island: true,
    },
    arrangedRum: {
        id: 'arrangedRum',
        name: 'Rhum arrangé',
        type: 'artisan',
        sell: 2515,
        island: true,
    },
    coconutPunch: {
        id: 'coconutPunch',
        name: 'Punch coco',
        type: 'artisan',
        sell: 3135,
        island: true,
    },
    bananasFlambe: {
        id: 'bananasFlambe',
        name: 'Bananes flambées',
        type: 'artisan',
        sell: 2940,
        island: true,
    },
    coconutRice: {
        id: 'coconutRice',
        name: 'Riz au lait de coco',
        type: 'artisan',
        sell: 1690,
        island: true,
    },
    coconutCurry: {
        id: 'coconutCurry',
        name: 'Curry de légumes au coco',
        type: 'artisan',
        sell: 2320,
        island: true,
    },
    sweetPotatoMash: {
        id: 'sweetPotatoMash',
        name: 'Purée de patate douce',
        type: 'artisan',
        sell: 1825,
        island: true,
    },
    cassavaCakes: {
        id: 'cassavaCakes',
        name: 'Galettes de manioc',
        type: 'artisan',
        sell: 1450,
        island: true,
    },
    guacamole: {
        id: 'guacamole',
        name: 'Guacamole',
        type: 'artisan',
        sell: 1350,
        island: true,
    },
    exoticSalad: {
        id: 'exoticSalad',
        name: 'Salade exotique',
        type: 'artisan',
        sell: 1125,
        island: true,
    },
    accras: {
        id: 'accras',
        name: 'Accras de crevettes',
        type: 'artisan',
        sell: 860,
        island: true,
    },
    mangoSorbet: {
        id: 'mangoSorbet',
        name: 'Sorbet à la mangue',
        type: 'artisan',
        sell: 1455,
        island: true,
    },
    coconutIce: {
        id: 'coconutIce',
        name: 'Glace coco',
        type: 'artisan',
        sell: 1835,
        island: true,
    },
    passionSorbet: {
        id: 'passionSorbet',
        name: 'Sorbet passion',
        type: 'artisan',
        sell: 1290,
        island: true,
    },
    coconutRocks: {
        id: 'coconutRocks',
        name: 'Rochers coco',
        type: 'artisan',
        sell: 985,
        island: true,
    },
    guavaPaste: {
        id: 'guavaPaste',
        name: 'Pâte de goyave',
        type: 'artisan',
        sell: 1865,
        island: true,
    },
    mangoChutney: {
        id: 'mangoChutney',
        name: 'Chutney de mangue',
        type: 'artisan',
        sell: 1525,
        island: true,
    },
    lycheeSyrup: {
        id: 'lycheeSyrup',
        name: 'Litchis au sirop',
        type: 'artisan',
        sell: 2120,
        island: true,
    },
    coconutOil: {
        id: 'coconutOil',
        name: 'Huile de coco',
        type: 'artisan',
        sell: 1250,
        island: true,
    },
    coconutSoap: {
        id: 'coconutSoap',
        name: 'Savon au coco',
        type: 'artisan',
        sell: 2140,
        island: true,
    },
    monoi: {
        id: 'monoi',
        name: 'Monoï',
        type: 'artisan',
        sell: 3205,
        island: true,
    },
    coconutRope: {
        id: 'coconutRope',
        name: 'Corde en coco',
        type: 'artisan',
        sell: 1250,
        island: true,
    },
    gingerTea: {
        id: 'gingerTea',
        name: 'Thé au gingembre',
        type: 'artisan',
        sell: 1190,
        island: true,
    },
};

// ---------------- 1.3.1 : nouvelles cultures, arbres et recettes ----------------
Object.assign(ITEMS, {
    greenBean: {
        id: 'greenBean',
        name: 'Haricots verts',
        seedName: 'Graines de haricots verts',
        type: 'crop',
        cost: 18,
        sell: 52,
        time: 120,
        reqLvl: 11,
        xp: 2,
        seasons: ['ete'],
    },
    leek: {
        id: 'leek',
        name: 'Poireau',
        seedName: 'Plants de poireau',
        type: 'crop',
        cost: 40,
        sell: 125,
        time: 280,
        reqLvl: 13,
        xp: 4,
        seasons: ['automne', 'hiver'],
    },
    basil: {
        id: 'basil',
        name: 'Basilic',
        seedName: 'Graines de basilic',
        type: 'crop',
        cost: 25,
        sell: 75,
        time: 180,
        reqLvl: 15,
        xp: 3,
        seasons: ['printemps', 'ete'],
    },
    lentil: {
        id: 'lentil',
        name: 'Lentilles',
        seedName: 'Graines de lentilles',
        type: 'crop',
        cost: 35,
        sell: 105,
        time: 260,
        reqLvl: 18,
        xp: 3,
        seasons: ['ete', 'automne'],
    },
    mustard: {
        id: 'mustard',
        name: 'Moutarde',
        seedName: 'Graines de moutarde',
        type: 'crop',
        cost: 30,
        sell: 90,
        time: 300,
        reqLvl: 22,
        xp: 4,
        seasons: ['printemps', 'automne'],
    },
    melon: { id: 'melon', name: 'Melon', seedName: 'Graines de melon', type: 'crop', cost: 70, sell: 230, time: 480, reqLvl: 23, xp: 7, seasons: ['ete'] },
    asparagus: {
        id: 'asparagus',
        name: 'Asperge',
        seedName: 'Griffes d’asperge',
        type: 'crop',
        cost: 90,
        sell: 300,
        time: 900,
        reqLvl: 26,
        xp: 9,
        seasons: ['printemps'],
    },
    artichoke: {
        id: 'artichoke',
        name: 'Artichaut',
        seedName: 'Plants d’artichaut',
        type: 'crop',
        cost: 60,
        sell: 190,
        time: 450,
        reqLvl: 45,
        xp: 6,
        seasons: ['ete', 'automne'],
    },
    pear: { id: 'pear', name: 'Poire', seedName: 'Poirier', type: 'tree', cost: 700, sell: 160, time: 1000, reqLvl: 15, xp: 4 },
    mirabelle: { id: 'mirabelle', name: 'Mirabelles', seedName: 'Mirabellier', type: 'tree', cost: 1100, sell: 190, time: 1150, reqLvl: 23, xp: 6 },
    apricot: { id: 'apricot', name: 'Abricot', seedName: 'Abricotier', type: 'tree', cost: 1500, sell: 230, time: 1250, reqLvl: 27, xp: 7 },
    fig: { id: 'fig', name: 'Figue', seedName: 'Figuier', type: 'tree', cost: 2200, sell: 270, time: 1350, reqLvl: 35, xp: 9 },
    walnut: { id: 'walnut', name: 'Noix', seedName: 'Noyer', type: 'tree', cost: 3500, sell: 300, time: 1500, reqLvl: 43, xp: 10 },
    chestnut: { id: 'chestnut', name: 'Châtaigne', seedName: 'Châtaignier', type: 'tree', cost: 4500, sell: 320, time: 1600, reqLvl: 44, xp: 11 },
    pesto: { id: 'pesto', name: 'Pesto', type: 'artisan', sell: 2310 },
    nicoise: { id: 'nicoise', name: 'Salade niçoise', type: 'artisan', sell: 745 },
    lentilSalad: { id: 'lentilSalad', name: 'Salade de lentilles', type: 'artisan', sell: 875 },
    asparagusMousseline: { id: 'asparagusMousseline', name: 'Asperges sauce mousseline', type: 'artisan', sell: 1975 },
    asparagusVeloute: { id: 'asparagusVeloute', name: 'Velouté d’asperges', type: 'artisan', sell: 1600 },
    barigoule: { id: 'barigoule', name: 'Artichauts à la barigoule', type: 'artisan', sell: 2490 },
    pistou: { id: 'pistou', name: 'Soupe au pistou', type: 'artisan', sell: 510 },
    leekVeloute: { id: 'leekVeloute', name: 'Velouté poireaux-pommes de terre', type: 'artisan', sell: 1125 },
    peaVeloute: { id: 'peaVeloute', name: 'Velouté de petits pois', type: 'artisan', sell: 915 },
    dhal: { id: 'dhal', name: 'Dhal de lentilles au coco', type: 'artisan', sell: 1885 },
    eelGreen: { id: 'eelGreen', name: 'Anguille au vert', type: 'artisan', sell: 515 },
    seabassSalt: { id: 'seabassSalt', name: 'Bar en croûte de sel', type: 'artisan', sell: 600 },
    flamiche: { id: 'flamiche', name: 'Flamiche aux poireaux', type: 'artisan', sell: 2125 },
    artichokeTart: { id: 'artichokeTart', name: 'Tarte fine aux artichauts', type: 'artisan', sell: 2520 },
    tatin: { id: 'tatin', name: 'Tarte Tatin', type: 'artisan', sell: 1690 },
    madeleines: { id: 'madeleines', name: 'Madeleines', type: 'artisan', sell: 1425 },
    waffles: { id: 'waffles', name: 'Gaufres', type: 'artisan', sell: 710 },
    mirabelleTart: { id: 'mirabelleTart', name: 'Tarte aux mirabelles', type: 'artisan', sell: 1045 },
    apricotTart: { id: 'apricotTart', name: 'Tarte aux abricots', type: 'artisan', sell: 1225 },
    walnutCake: { id: 'walnutCake', name: 'Gâteau aux noix', type: 'artisan', sell: 1580 },
    figJam: { id: 'figJam', name: 'Confiture de figues', type: 'artisan', sell: 1260 },
    apricotJam: { id: 'apricotJam', name: 'Confiture d’abricots', type: 'artisan', sell: 1100 },
    melonJam: { id: 'melonJam', name: 'Confiture de melon', type: 'artisan', sell: 1085 },
    chestnutCream: { id: 'chestnutCream', name: 'Crème de marrons', type: 'artisan', sell: 1730 },
    marronsGlaces: { id: 'marronsGlaces', name: 'Marrons glacés', type: 'artisan', sell: 2320 },
    belleHelene: { id: 'belleHelene', name: 'Poire Belle-Hélène', type: 'artisan', sell: 3665 },
    melonIce: { id: 'melonIce', name: 'Sorbet au melon', type: 'artisan', sell: 780 },
    pearJuice: { id: 'pearJuice', name: 'Jus de poire', type: 'artisan', sell: 670 },
    apricotJuice: { id: 'apricotJuice', name: 'Jus d’abricot', type: 'artisan', sell: 955 },
    mustardSauce: { id: 'mustardSauce', name: 'Moutarde à l’ancienne', type: 'artisan', sell: 380 },
    walnutOil: { id: 'walnutOil', name: 'Huile de noix', type: 'artisan', sell: 1660 },
    mustardOil: { id: 'mustardOil', name: 'Huile de moutarde', type: 'artisan', sell: 515 },
    cannedArtichoke: { id: 'cannedArtichoke', name: 'Cœurs d’artichaut en bocal', type: 'artisan', sell: 2675 },
    cannedBeans: { id: 'cannedBeans', name: 'Haricots verts en bocal', type: 'artisan', sell: 315 },
    radishPickles: { id: 'radishPickles', name: 'Pickles de radis à la moutarde', type: 'artisan', sell: 345 },
    asparagusJar: { id: 'asparagusJar', name: 'Asperges en bocal', type: 'artisan', sell: 1260 },
    cremeBrulee: { id: 'cremeBrulee', name: 'Crème brûlée', type: 'artisan', sell: 1280 },
    prunes: { id: 'prunes', name: 'Pruneaux', type: 'artisan', sell: 815 },
    driedPear: { id: 'driedPear', name: 'Poires tapées', type: 'artisan', sell: 695 },
    driedApricot: { id: 'driedApricot', name: 'Abricots secs', type: 'artisan', sell: 980 },
    driedFig: { id: 'driedFig', name: 'Figues séchées', type: 'artisan', sell: 1145 },
    trailMix: { id: 'trailMix', name: 'Mélange du randonneur', type: 'artisan', sell: 3735 },
    pearBrandy: { id: 'pearBrandy', name: 'Poire Williams', type: 'artisan', sell: 1150 },
    mirabelleBrandy: { id: 'mirabelleBrandy', name: 'Eau-de-vie de mirabelle', type: 'artisan', sell: 1350 },
    calvados: { id: 'calvados', name: 'Calvados', type: 'artisan', sell: 2425 },
    walnutWine: { id: 'walnutWine', name: 'Vin de noix', type: 'artisan', sell: 3420 },
    roastChestnut: { id: 'roastChestnut', name: 'Châtaignes grillées', type: 'artisan', sell: 1325 },
});

// ---------------- 1.3.2 : la brebis, les produits du saloir et leurs recettes ----------------
Object.assign(ITEMS, {
    sheepMilk: { id: 'sheepMilk', name: 'Lait de brebis', type: 'product', sell: 600 },
    lard: { id: 'lard', name: 'Lard', type: 'product', sell: 1200 },
    magret: { id: 'magret', name: 'Magret', type: 'product', sell: 300 },
    gooseLeg: { id: 'gooseLeg', name: 'Cuisse d’oie', type: 'product', sell: 400 },
    turkeyFillet: { id: 'turkeyFillet', name: 'Filet de dinde', type: 'product', sell: 500 },
    beef: { id: 'beef', name: 'Morceau de bœuf', type: 'product', sell: 900 },
    rabbitSaddle: { id: 'rabbitSaddle', name: 'Râble', type: 'product', sell: 350 },
    ham: { id: 'ham', name: 'Jambon sec', type: 'artisan', sell: 3325 },
    lardons: { id: 'lardons', name: 'Lardons', type: 'artisan', sell: 1655 },
    saucisson: { id: 'saucisson', name: 'Saucisson à l’ail', type: 'artisan', sell: 1905 },
    driedMagret: { id: 'driedMagret', name: 'Magret séché', type: 'artisan', sell: 865 },
    duckConfit: { id: 'duckConfit', name: 'Confit de canard', type: 'artisan', sell: 875 },
    gooseConfit: { id: 'gooseConfit', name: 'Confit d’oie', type: 'artisan', sell: 1150 },
    gooseRillettes: { id: 'gooseRillettes', name: 'Rillettes d’oie', type: 'artisan', sell: 580 },
    smokedTurkey: { id: 'smokedTurkey', name: 'Filet de dinde fumé', type: 'artisan', sell: 1410 },
    driedBeef: { id: 'driedBeef', name: 'Bœuf séché', type: 'artisan', sell: 2520 },
    rabbitTerrine: { id: 'rabbitTerrine', name: 'Terrine de lapin', type: 'artisan', sell: 995 },
    melonHam: { id: 'melonHam', name: 'Melon au jambon', type: 'artisan', sell: 4845 },
    hamSandwich: { id: 'hamSandwich', name: 'Jambon-beurre', type: 'artisan', sell: 5800 },
    cassoulet: { id: 'cassoulet', name: 'Cassoulet', type: 'artisan', sell: 4185 },
    petitSale: { id: 'petitSale', name: 'Petit salé aux lentilles', type: 'artisan', sell: 2625 },
    potAuFeu: { id: 'potAuFeu', name: 'Pot-au-feu', type: 'artisan', sell: 1870 },
    turkeyChestnut: { id: 'turkeyChestnut', name: 'Dinde aux marrons', type: 'artisan', sell: 1660 },
    rabbitMustard: { id: 'rabbitMustard', name: 'Lapin à la moutarde', type: 'artisan', sell: 1590 },
    magretFigs: { id: 'magretFigs', name: 'Magret aux figues', type: 'artisan', sell: 1350 },
    moussaka: { id: 'moussaka', name: 'Moussaka', type: 'artisan', sell: 1755 },
    cevapi: { id: 'cevapi', name: 'Assiette de ćevapi', type: 'artisan', sell: 1950 },
    choucroute: { id: 'choucroute', name: 'Choucroute garnie', type: 'artisan', sell: 2405 },
    stuffedCabbage: { id: 'stuffedCabbage', name: 'Chou farci', type: 'artisan', sell: 1040 },
    gooseLegApples: { id: 'gooseLegApples', name: 'Cuisse d’oie rôtie aux pommes', type: 'artisan', sell: 810 },
    rabbitPrunes: { id: 'rabbitPrunes', name: 'Lapin aux pruneaux', type: 'artisan', sell: 1630 },
    roquefort: { id: 'roquefort', name: 'Roquefort', type: 'artisan', sell: 2510 },
    sheepTomme: { id: 'sheepTomme', name: 'Tomme de brebis', type: 'artisan', sell: 2500 },
    sheepYogurt: { id: 'sheepYogurt', name: 'Yaourt de brebis', type: 'artisan', sell: 1825 },
});

// ---------------- 1.3.3 : recettes de complément (chaque ingrédient sert à 3 recettes au moins) ----------------
Object.assign(ITEMS, {
    pondFry: { id: 'pondFry', name: 'Friture de l’étang', type: 'artisan', sell: 360 },
    perchMeuniere: { id: 'perchMeuniere', name: 'Perche meunière', type: 'artisan', sell: 1355 },
    pikeQuenelles: { id: 'pikeQuenelles', name: 'Quenelles de brochet', type: 'artisan', sell: 1240 },
    pondRillettes: { id: 'pondRillettes', name: 'Rillettes de l’étang', type: 'artisan', sell: 1275 },
    stuffedCarp: { id: 'stuffedCarp', name: 'Carpe farcie', type: 'artisan', sell: 1685 },
    eelMatelote: { id: 'eelMatelote', name: 'Matelote d’anguille au cidre', type: 'artisan', sell: 1415 },
    smokedCatfish: { id: 'smokedCatfish', name: 'Silure fumé', type: 'artisan', sell: 840 },
    catfishBeurreBlanc: { id: 'catfishBeurreBlanc', name: 'Silure au beurre blanc', type: 'artisan', sell: 2285 },
    smokedPike: { id: 'smokedPike', name: 'Brochet fumé', type: 'artisan', sell: 570 },
    goldfishBowl: { id: 'goldfishBowl', name: 'Bocal du poisson doré', type: 'artisan', sell: 2815 },
    goldScalePendant: { id: 'goldScalePendant', name: 'Pendentif écaille d’or', type: 'artisan', sell: 3850 },
    goldfishMobile: { id: 'goldfishMobile', name: 'Mobile du poisson doré', type: 'artisan', sell: 2980 },
    grilledSardines: { id: 'grilledSardines', name: 'Sardines grillées', type: 'artisan', sell: 785 },
    pissaladiere: { id: 'pissaladiere', name: 'Pissaladière', type: 'artisan', sell: 865 },
    mackerelWine: { id: 'mackerelWine', name: 'Maquereaux marinés au cidre', type: 'artisan', sell: 1125 },
    seabassTartare: { id: 'seabassTartare', name: 'Tartare de bar', type: 'artisan', sell: 1415 },
    lobsterArmoricaine: { id: 'lobsterArmoricaine', name: 'Homard à l’armoricaine', type: 'artisan', sell: 1270 },
    lobsterBisque: { id: 'lobsterBisque', name: 'Bisque de homard', type: 'artisan', sell: 1185 },
    radishButter: { id: 'radishButter', name: 'Radis beurre', type: 'artisan', sell: 1345 },
    peasFrench: { id: 'peasFrench', name: 'Petits pois à la française', type: 'artisan', sell: 1615 },
    eggplantCaviar: { id: 'eggplantCaviar', name: 'Caviar d’aubergine', type: 'artisan', sell: 2635 },
    popcorn: { id: 'popcorn', name: 'Pop-corn caramel', type: 'artisan', sell: 360 },
    beetSyrup: { id: 'beetSyrup', name: 'Sirop de betterave', type: 'artisan', sell: 125 },
    soySauce: { id: 'soySauce', name: 'Sauce soja', type: 'artisan', sell: 450 },
    marmalade: { id: 'marmalade', name: 'Marmelade d’oranges', type: 'artisan', sell: 695 },
    kiwiJam: { id: 'kiwiJam', name: 'Confiture de kiwi', type: 'artisan', sell: 615 },
    kiwiSorbet: { id: 'kiwiSorbet', name: 'Sorbet au kiwi', type: 'artisan', sell: 615 },
    kiwiJuice: { id: 'kiwiJuice', name: 'Jus de kiwi', type: 'artisan', sell: 485 },
    driedKaki: { id: 'driedKaki', name: 'Kakis séchés', type: 'artisan', sell: 785 },
    kakiSyrup: { id: 'kakiSyrup', name: 'Kakis au sirop', type: 'artisan', sell: 915 },
    kakiSorbet: { id: 'kakiSorbet', name: 'Sorbet au kaki', type: 'artisan', sell: 915 },
    papayaSmoothie: { id: 'papayaSmoothie', name: 'Smoothie papaye-banane', type: 'artisan', sell: 1390 },
    candiedPapaya: { id: 'candiedPapaya', name: 'Papaye confite', type: 'artisan', sell: 760 },
    avocadoShrimp: { id: 'avocadoShrimp', name: 'Avocat-crevettes', type: 'artisan', sell: 770 },
    guavaSorbet: { id: 'guavaSorbet', name: 'Sorbet goyave', type: 'artisan', sell: 940 },
    coffeeLiqueur: { id: 'coffeeLiqueur', name: 'Liqueur de café', type: 'artisan', sell: 2420 },
    coffeeBeans: { id: 'coffeeBeans', name: 'Grains de café enrobés', type: 'artisan', sell: 1595 },
    lycheeSorbet: { id: 'lycheeSorbet', name: 'Sorbet au litchi', type: 'artisan', sell: 645 },
    lycheeCocktail: { id: 'lycheeCocktail', name: 'Cocktail litchi-citron vert', type: 'artisan', sell: 1120 },
    bubbleTea: { id: 'bubbleTea', name: 'Thé aux perles de tapioca', type: 'artisan', sell: 1525 },
    truffleOmelette: { id: 'truffleOmelette', name: 'Omelette aux truffes', type: 'artisan', sell: 2145 },
    truffleBrie: { id: 'truffleBrie', name: 'Brie truffé', type: 'artisan', sell: 2490 },
    truffleOil: { id: 'truffleOil', name: 'Huile de truffe', type: 'artisan', sell: 3945 },
    saffronRisotto: { id: 'saffronRisotto', name: 'Risotto au safran', type: 'artisan', sell: 1990 },
    paella: { id: 'paella', name: 'Paella', type: 'artisan', sell: 1555 },
    saffronBrioche: { id: 'saffronBrioche', name: 'Brioche au safran', type: 'artisan', sell: 1750 },
    genepiTea: { id: 'genepiTea', name: 'Tisane des cimes', type: 'artisan', sell: 370 },
    genepiChoc: { id: 'genepiChoc', name: 'Chocolat au génépi', type: 'artisan', sell: 1540 },
    tiarePerfume: { id: 'tiarePerfume', name: 'Parfum de tiaré', type: 'artisan', sell: 515 },
    tiareCrown: { id: 'tiareCrown', name: 'Couronne de tiaré', type: 'artisan', sell: 675 },
    goosePasta: { id: 'goosePasta', name: 'Pâtes aux œufs d’oie', type: 'artisan', sell: 515 },
    cremeAnglaise: { id: 'cremeAnglaise', name: 'Crème anglaise', type: 'artisan', sell: 1390 },
    truffleTagliatelle: { id: 'truffleTagliatelle', name: 'Tagliatelles aux truffes', type: 'artisan', sell: 2790 },
    burrata: { id: 'burrata', name: 'Burrata', type: 'artisan', sell: 1090 },
    ricotta: { id: 'ricotta', name: 'Ricotta', type: 'artisan', sell: 540 },
    donkeyShampoo: { id: 'donkeyShampoo', name: 'Shampoing au lait d’ânesse', type: 'artisan', sell: 1065 },
    cottonThread: { id: 'cottonThread', name: 'Fil de coton', type: 'artisan', sell: 305 },
    teaTowel: { id: 'teaTowel', name: 'Torchon brodé', type: 'artisan', sell: 475 },
    linseedOil: { id: 'linseedOil', name: 'Huile de lin', type: 'artisan', sell: 180 },
    woolSocks: { id: 'woolSocks', name: 'Chaussettes de laine', type: 'artisan', sell: 345 },
    featherDuster: { id: 'featherDuster', name: 'Plumeau', type: 'artisan', sell: 215 },
    dreamcatcher: { id: 'dreamcatcher', name: 'Attrape-rêves', type: 'artisan', sell: 1035 },
    angoraMittens: { id: 'angoraMittens', name: 'Mitaines angora', type: 'artisan', sell: 430 },
    angoraBlanket: { id: 'angoraBlanket', name: 'Plaid angora', type: 'artisan', sell: 760 },
    horsehairBrush: { id: 'horsehairBrush', name: 'Brosse en crin', type: 'artisan', sell: 895 },
    plumedHat: { id: 'plumedHat', name: 'Chapeau à plume de paon', type: 'artisan', sell: 1105 },
    quillPen: { id: 'quillPen', name: 'Porte-plume doré', type: 'artisan', sell: 2080 },
    poncho: { id: 'poncho', name: 'Poncho en alpaga', type: 'artisan', sell: 730 },
    alpacaBlanket: { id: 'alpacaBlanket', name: 'Couverture en alpaga', type: 'artisan', sell: 1060 },
});


// ---------------- 1.5 : nouvelles cultures, arbres, la caille et la crêperie ----------------
Object.assign(ITEMS, {
    spinach: {
        id: 'spinach',
        name: 'Épinards',
        seedName: 'Graines d’épinards',
        type: 'crop',
        cost: 15,
        sell: 45,
        time: 110,
        reqLvl: 9,
        xp: 1,
        seasons: ['printemps', 'automne'],
    },
    cucumber: {
        id: 'cucumber',
        name: 'Concombre',
        seedName: 'Graines de concombre',
        type: 'crop',
        cost: 20,
        sell: 60,
        time: 150,
        reqLvl: 10,
        xp: 2,
        seasons: ['ete'],
    },
    rhubarb: {
        id: 'rhubarb',
        name: 'Rhubarbe',
        seedName: 'Plants de rhubarbe',
        type: 'crop',
        cost: 45,
        sell: 140,
        time: 360,
        reqLvl: 16,
        xp: 4,
        seasons: ['printemps'],
    },
    raspberry: {
        id: 'raspberry',
        name: 'Framboises',
        seedName: 'Plants de framboisier',
        type: 'crop',
        cost: 55,
        sell: 170,
        time: 420,
        reqLvl: 18,
        xp: 5,
        seasons: ['ete'],
    },
    buckwheat: {
        id: 'buckwheat',
        name: 'Sarrasin',
        seedName: 'Graines de sarrasin',
        type: 'crop',
        cost: 30,
        sell: 90,
        time: 240,
        reqLvl: 20,
        xp: 3,
        seasons: ['ete', 'automne'],
    },
    espelette: {
        id: 'espelette',
        name: 'Piment d’Espelette',
        seedName: 'Graines de piment d’Espelette',
        type: 'crop',
        cost: 80,
        sell: 260,
        time: 600,
        reqLvl: 36,
        xp: 8,
        seasons: ['ete', 'automne'],
    },
    lemon: { id: 'lemon', name: 'Citron', seedName: 'Citronnier', type: 'tree', cost: 900, sell: 190, time: 1100, reqLvl: 19, xp: 5 },
    hazelnut: { id: 'hazelnut', name: 'Noisette', seedName: 'Noisetier', type: 'tree', cost: 1500, sell: 230, time: 1300, reqLvl: 25, xp: 7 },
    quince: { id: 'quince', name: 'Coing', seedName: 'Cognassier', type: 'tree', cost: 2000, sell: 250, time: 1400, reqLvl: 32, xp: 8 },
    almond: { id: 'almond', name: 'Amande', seedName: 'Amandier', type: 'tree', cost: 4000, sell: 320, time: 1600, reqLvl: 47, xp: 11 },
    quailEgg: { id: 'quailEgg', name: 'Œuf de caille', type: 'product', sell: 60 },
    buckwheatFlour: { id: 'buckwheatFlour', name: 'Farine de sarrasin', type: 'artisan', sell: 375 },
    sobacha: { id: 'sobacha', name: 'Thé de sarrasin grillé', type: 'artisan', sell: 255 },
    buckwheatSalad: { id: 'buckwheatSalad', name: 'Salade de sarrasin', type: 'artisan', sell: 600 },
    tzatziki: { id: 'tzatziki', name: 'Tzatziki', type: 'artisan', sell: 1350 },
    gazpacho: { id: 'gazpacho', name: 'Gaspacho', type: 'artisan', sell: 315 },
    quailSalad: { id: 'quailSalad', name: 'Salade d’épinards aux œufs de caille', type: 'artisan', sell: 640 },
    raspberrySorbet: { id: 'raspberrySorbet', name: 'Sorbet à la framboise', type: 'artisan', sell: 840 },
    hazelnutIce: { id: 'hazelnutIce', name: 'Glace à la noisette', type: 'artisan', sell: 1180 },
    lemonade: { id: 'lemonade', name: 'Limonade', type: 'artisan', sell: 660 },
    almondMilk: { id: 'almondMilk', name: 'Lait d’amande', type: 'artisan', sell: 1320 },
    raspberryLiqueur: { id: 'raspberryLiqueur', name: 'Liqueur de framboise', type: 'artisan', sell: 1090 },
    limoncello: { id: 'limoncello', name: 'Limoncello', type: 'artisan', sell: 1200 },
    quinceRatafia: { id: 'quinceRatafia', name: 'Ratafia de coing', type: 'artisan', sell: 1185 },
    rhubarbCompote: { id: 'rhubarbCompote', name: 'Compote de rhubarbe', type: 'artisan', sell: 725 },
    pickles: { id: 'pickles', name: 'Cornichons à la moutarde', type: 'artisan', sell: 390 },
    piperade: { id: 'piperade', name: 'Piperade en bocal', type: 'artisan', sell: 725 },
    quinceJelly: { id: 'quinceJelly', name: 'Gelée de coing', type: 'artisan', sell: 1310 },
    rhubarbJam: { id: 'rhubarbJam', name: 'Confiture fraise-rhubarbe', type: 'artisan', sell: 970 },
    rhubarbTart: { id: 'rhubarbTart', name: 'Tarte à la rhubarbe', type: 'artisan', sell: 1790 },
    spinachQuiche: { id: 'spinachQuiche', name: 'Quiche aux épinards', type: 'artisan', sell: 1600 },
    lemonTart: { id: 'lemonTart', name: 'Tarte au citron meringuée', type: 'artisan', sell: 1915 },
    galetteRois: { id: 'galetteRois', name: 'Galette des rois', type: 'artisan', sell: 2560 },
    espelettePowder: { id: 'espelettePowder', name: 'Piment d’Espelette en poudre', type: 'artisan', sell: 1090 },
    quincePaste: { id: 'quincePaste', name: 'Pâte de coing', type: 'artisan', sell: 1315 },
    espeletteHam: { id: 'espeletteHam', name: 'Jambon au piment d’Espelette', type: 'artisan', sell: 4925 },
    hazelnutSpread: { id: 'hazelnutSpread', name: 'Pâte à tartiner', type: 'artisan', sell: 2990 },
    praline: { id: 'praline', name: 'Praliné', type: 'artisan', sell: 1785 },
    chocAlmonds: { id: 'chocAlmonds', name: 'Amandes au chocolat', type: 'artisan', sell: 2485 },
    hazelnutOil: { id: 'hazelnutOil', name: 'Huile de noisette', type: 'artisan', sell: 1275 },
    smokedQuailEggs: { id: 'smokedQuailEggs', name: 'Œufs de caille fumés', type: 'artisan', sell: 515 },
    galetteComplete: { id: 'galetteComplete', name: 'Galette complète', type: 'artisan', sell: 6810 },
    spinachGalette: { id: 'spinachGalette', name: 'Galette aux épinards', type: 'artisan', sell: 2385 },
    quailGalette: { id: 'quailGalette', name: 'Galette aux œufs de caille', type: 'artisan', sell: 1345 },
    lemonCrepe: { id: 'lemonCrepe', name: 'Crêpe citron-sucre', type: 'artisan', sell: 940 },
    raspberryCrepe: { id: 'raspberryCrepe', name: 'Crêpe aux framboises', type: 'artisan', sell: 1015 },
    spreadCrepe: { id: 'spreadCrepe', name: 'Crêpe à la pâte à tartiner', type: 'artisan', sell: 4620 },
    calvadosCrepe: { id: 'calvadosCrepe', name: 'Crêpe flambée au calvados', type: 'artisan', sell: 3855 },
});

// ---------------- 1.6 : l'abbaye — l'orge et les malts ----------------
Object.assign(ITEMS, {
    barley: {
        id: 'barley',
        name: 'Orge',
        seedName: 'Graines d’orge',
        type: 'crop',
        cost: 25,
        sell: 75,
        time: 200,
        reqLvl: 35,
        xp: 3,
        seasons: ['printemps', 'ete'],
    },
    maltBlond: { id: 'maltBlond', name: 'Malt blond', type: 'artisan', sell: 310 },
    maltAmber: { id: 'maltAmber', name: 'Malt ambré', type: 'artisan', sell: 320 },
    maltBrown: { id: 'maltBrown', name: 'Malt brun', type: 'artisan', sell: 325 },
    maltBlack: { id: 'maltBlack', name: 'Malt noir', type: 'artisan', sell: 330 },
});

// ---------------- 1.10 : la pêche — sept nouveaux poissons et leurs recettes ----------------
Object.assign(ITEMS, {
    bleak: { id: 'bleak', name: 'Ablette', type: 'fish', sell: 20 },
    crayfish: { id: 'crayfish', name: 'Écrevisse', type: 'fish', sell: 60 },
    tench: { id: 'tench', name: 'Tanche', type: 'fish', sell: 80 },
    burbot: { id: 'burbot', name: 'Lotte de rivière', type: 'fish', sell: 140 },
    zander: { id: 'zander', name: 'Sandre', type: 'fish', sell: 220 },
    salmon: { id: 'salmon', name: 'Saumon', type: 'fish', sell: 260 },
    sturgeon: { id: 'sturgeon', name: 'Esturgeon', type: 'fish', sell: 900 },
    bleakFry: { id: 'bleakFry', name: 'Cornet d’ablettes', type: 'artisan', sell: 230 },
    crayfishBisque: { id: 'crayfishBisque', name: 'Bisque d’écrevisses', type: 'artisan', sell: 595 },
    tenchHerbs: { id: 'tenchHerbs', name: 'Tanche aux herbes', type: 'artisan', sell: 630 },
    burbotCider: { id: 'burbotCider', name: 'Lotte au cidre', type: 'artisan', sell: 1610 },
    pochouse: { id: 'pochouse', name: 'Pochouse', type: 'artisan', sell: 1290 },
    zanderLeeks: { id: 'zanderLeeks', name: 'Sandre aux poireaux', type: 'artisan', sell: 740 },
    smokedSalmon: { id: 'smokedSalmon', name: 'Saumon fumé', type: 'artisan', sell: 375 },
    salmonSteak: { id: 'salmonSteak', name: 'Pavé de saumon au miel', type: 'artisan', sell: 825 },
    salmonTartare: { id: 'salmonTartare', name: 'Tartare de saumon', type: 'artisan', sell: 770 },
    crayfishGratin: { id: 'crayfishGratin', name: 'Gratin d’écrevisses', type: 'artisan', sell: 2240 },
    pondTerrine: { id: 'pondTerrine', name: 'Terrine de l’étang', type: 'artisan', sell: 1325 },
    smokedSturgeon: { id: 'smokedSturgeon', name: 'Esturgeon fumé', type: 'artisan', sell: 1305 },
    caviar: { id: 'caviar', name: 'Caviar de l’étang', type: 'artisan', sell: 1800 },
});

// ---------------- 1.11 : la nature — minerais, lingots, bois, pierres précieuses, bijoux et objets forgés ----------------
Object.assign(ITEMS, {
    coal: { id: 'coal', name: 'Charbon', type: 'ore', sell: 12 },
    ironOre: { id: 'ironOre', name: 'Minerai de fer', type: 'ore', sell: 30 },
    copperOre: { id: 'copperOre', name: 'Minerai de cuivre', type: 'ore', sell: 40 },
    silverOre: { id: 'silverOre', name: 'Minerai d’argent', type: 'ore', sell: 90 },
    goldOre: { id: 'goldOre', name: 'Minerai d’or', type: 'ore', sell: 160 },
    ironIngot: { id: 'ironIngot', name: 'Lingot de fer', type: 'ingot', sell: 90 },
    copperIngot: { id: 'copperIngot', name: 'Lingot de cuivre', type: 'ingot', sell: 120 },
    silverIngot: { id: 'silverIngot', name: 'Lingot d’argent', type: 'ingot', sell: 280 },
    goldIngot: { id: 'goldIngot', name: 'Lingot d’or', type: 'ingot', sell: 520 },
    cutStone: { id: 'cutStone', name: 'Pierre taillée', type: 'ingot', sell: 25 },
    hardwood: { id: 'hardwood', name: 'Bois dur', type: 'ingot', sell: 15 },
    fruitWood: { id: 'fruitWood', name: 'Bois fruitier', type: 'ingot', sell: 25 },
    solidOak: { id: 'solidOak', name: 'Chêne massif', type: 'ingot', sell: 180 },
    resin: { id: 'resin', name: 'Résine', type: 'ingot', sell: 20 },
    birchSap: { id: 'birchSap', name: 'Sève de bouleau', type: 'ingot', sell: 12 },
    birchSyrup: { id: 'birchSyrup', name: 'Sirop de bouleau', type: 'artisan', sell: 110 },
    quartz: { id: 'quartz', name: 'Quartz', type: 'gem', sell: 220 },
    ruby: { id: 'ruby', name: 'Rubis', type: 'gem', sell: 900 },
    sapphire: { id: 'sapphire', name: 'Saphir', type: 'gem', sell: 1000 },
    emerald: { id: 'emerald', name: 'Émeraude', type: 'gem', sell: 1200 },
    quartzPendant: { id: 'quartzPendant', name: 'Pendentif de quartz', type: 'artisan', sell: 750 },
    rubyRing: { id: 'rubyRing', name: 'Bague en rubis', type: 'artisan', sell: 2200 },
    rubyBrooch: { id: 'rubyBrooch', name: 'Broche en rubis', type: 'artisan', sell: 1700 },
    sapphirePendant: { id: 'sapphirePendant', name: 'Pendentif en saphir', type: 'artisan', sell: 1900 },
    sapphireRing: { id: 'sapphireRing', name: 'Bague en saphir', type: 'artisan', sell: 2300 },
    emeraldBrooch: { id: 'emeraldBrooch', name: 'Broche en émeraude', type: 'artisan', sell: 2600 },
    emeraldRing: { id: 'emeraldRing', name: 'Bague en émeraude', type: 'artisan', sell: 3100 },
    crystalVase: { id: 'crystalVase', name: 'Vase de cristal', type: 'artisan', sell: 900 },
    ironPan: { id: 'ironPan', name: 'Poêle en fer', type: 'artisan', sell: 330 },
    copperPot: { id: 'copperPot', name: 'Casserole en cuivre', type: 'artisan', sell: 420 },
    silverCutlery: { id: 'silverCutlery', name: 'Couverts d’argent', type: 'artisan', sell: 800 },
    goldenBell: { id: 'goldenBell', name: 'Cloche dorée', type: 'artisan', sell: 1500 },
    pineTorch: { id: 'pineTorch', name: 'Torche de résine', type: 'artisan', sell: 70 },
    resinCandle: { id: 'resinCandle', name: 'Bougie à la résine', type: 'artisan', sell: 400 },
    birchGingerbread: { id: 'birchGingerbread', name: 'Pain d’épices au sirop', type: 'artisan', sell: 260 },
    syrupCrepe: { id: 'syrupCrepe', name: 'Crêpe au sirop de bouleau', type: 'artisan', sell: 650 },
});
// le bois et la pierre se vendent un peu (marché), sans jamais servir de commande
ITEMS.wood.sell = 3;
ITEMS.stone.sell = 4;

// ---------------- 1.12 : le verger — les greffons ----------------
Object.assign(ITEMS, {
    graftGold: { id: 'graftGold', name: 'Greffon doré', type: 'material' },
    graftDouble: { id: 'graftDouble', name: 'Greffon double', type: 'material' },
    graftEternal: { id: 'graftEternal', name: 'Greffon éternel', type: 'material' },
    graftEarly: { id: 'graftEarly', name: 'Greffon précoce', type: 'material' },
    graftRobust: { id: 'graftRobust', name: 'Greffon robuste', type: 'material' },
});

// ---------------- 1.18.7 : les cultures de la serre ----------------
Object.assign(ITEMS, {
    mint: { id: 'mint', name: 'Menthe', seedName: 'Plants de menthe', type: 'crop', cost: 40, sell: 120, time: 420, reqLvl: 25, xp: 6, ghOnly: true },
    peppercorn: {
        id: 'peppercorn',
        name: 'Poivre noir',
        seedName: 'Poivrier en pot',
        type: 'crop',
        cost: 90,
        sell: 300,
        time: 720,
        reqLvl: 48,
        xp: 11,
        ghOnly: true,
    },
    orchid: { id: 'orchid', name: 'Orchidée', seedName: 'Orchidée en pot', type: 'crop', cost: 120, sell: 380, time: 900, reqLvl: 68, xp: 13, ghOnly: true },
});
// ---------------- 1.186 : 12 champignons nobles de la Champignonnière (avant les recettes ajouts qui s'en servent) ----------------
for (const [id, name, sell] of CHAMPI_PRODUCTS) ITEMS[id] = { id, name, type: 'product', sell, champi: true };

// ---------------- 1.17 : le comptoir, les thés et cafés nouveaux ----------------
// le prix suit les ingrédients (même marge que les anciennes boissons : environ 1,37 fois leur valeur)
for (const [id, name, ing, , , tag] of NEW_DRINKS) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
    if (tag === 'island' || tag === 'coffee') ITEMS[id].island = true;
    if (tag === 'coffee') ITEMS[id].needProject = 'roasting';
}
// le café n'ouvre qu'après la brûlerie de l'île (c'était la condition de la machine)
COFFEE_GATED.forEach(id => (ITEMS[id].needProject = 'roasting'));

// ---------------- 1.18.7 : les cultures de la serre et leurs recettes ----------------
for (const [id, name, , ing] of SERRE_RECIPES) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.30 : quatorze cultures et leurs plats ----------------
for (const [id, name, seedName, reqLvl, seasons, cost, sell, time, xp] of CROPS_130)
    ITEMS[id] = { id, name, seedName, type: 'crop', cost, sell, time, reqLvl, xp, seasons };
for (const [id, name, , ing] of RECIPES_130) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.31 : sept arbres et leurs plats ----------------
for (const [id, name, seedName, reqLvl, cost, sell, time, xp, , island] of TREES_131) {
    ITEMS[id] = { id, name, seedName, type: 'tree', cost, sell, time, reqLvl, xp };
    if (island) ITEMS[id].island = true;
}
for (const [id, name, , ing] of RECIPES_131) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.32 : huit cultures de l'île et leurs plats ----------------
for (const [id, name, seedName, reqLvl, cost, sell, time, xp] of CROPS_132)
    ITEMS[id] = { id, name, seedName, type: 'crop', cost, sell, time, reqLvl, xp, island: true };
for (const [id, name, , ing] of RECIPES_132) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.48 : les plantes de l'oasis (island : elles ne poussent pas à la ferme ; oasis : seulement à l'oasis) ----------------
for (const [id, name, seedName, reqLvl, cost, sell, time, xp] of OASIS_CROPS)
    ITEMS[id] = { id, name, seedName, type: 'crop', cost, sell, time, reqLvl, xp, island: true, oasis: true, needProject: 'oasisWell' };
for (const [id, name, seedName, reqLvl, cost, sell, time, xp] of OASIS_TREES)
    ITEMS[id] = { id, name, seedName, type: 'tree', cost, sell, time, reqLvl, xp, island: true, oasis: true, needProject: 'oasisWell' };
// 1.49 : les produits des bêtes de l'oasis
for (const [id, name, sell] of OASIS_PRODUCTS) ITEMS[id] = { id, name, type: 'product', sell, needProject: 'oasisPen' };
// 1.52 : les produits des bêtes du Grand Nord
for (const [id, name, sell] of NORD_PRODUCTS) ITEMS[id] = { id, name, type: 'product', sell, needProject: 'northStable' };
// 1.52.1 : l'épice rare que rapporte le traîneau
ITEMS.cardamom = { id: 'cardamom', name: 'Cardamome', type: 'product', sell: 420, needProject: 'northSled' };

// ---------------- 1.51 : les plantes du Grand Nord (island : elles ne poussent pas à la ferme ; nord : seulement au Grand Nord) ----------------
for (const [id, name, seedName, reqLvl, cost, sell, time, xp] of NORD_CROPS)
    ITEMS[id] = { id, name, seedName, type: 'crop', cost, sell, time, reqLvl, xp, island: true, nord: true, needProject: 'northStove' };
for (const [id, name, seedName, reqLvl, cost, sell, time, xp] of NORD_TREES)
    ITEMS[id] = { id, name, seedName, type: 'tree', cost, sell, time, reqLvl, xp, island: true, nord: true, needProject: 'northStove' };

// ---------------- 1.33 : dix poissons et leurs plats ----------------
for (const [id, name, type, sell, sea] of FISH_ITEMS_133) ITEMS[id] = sea ? { id, name, type, sell, sea: true } : { id, name, type, sell };
for (const [id, name, , ing] of RECIPES_133) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.34 : sept boissons et six produits de cave ----------------
for (const [id, name, ing, , , tag] of NEW_DRINKS_134) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
    if (tag === 'island' || tag === 'coffee') ITEMS[id].island = true;
    if (tag === 'coffee') ITEMS[id].needProject = 'roasting';
}
for (const [id, name, , ing] of RECIPES_134) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.35 : onze produits d'animaux et leurs plats ----------------
for (const [id, name, sell] of PRODUCTS_135) ITEMS[id] = { id, name, type: 'product', sell };
for (const [id, name, , ing] of RECIPES_135) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.37 : douze recettes du château ----------------
for (const [id, name, , ing] of RECIPES_137) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.24.1 : la sellerie de Jules ----------------
Object.assign(ITEMS, {
    shoeIron: { id: 'shoeIron', name: 'Fers en fer', type: 'artisan', sell: 235 },
    shoeSilver: { id: 'shoeSilver', name: 'Fers en argent', type: 'artisan', sell: 845 },
    saddleDress: { id: 'saddleDress', name: 'Selle de dressage', type: 'artisan', sell: 3815 },
    saddleJump: { id: 'saddleJump', name: 'Selle d’obstacle', type: 'artisan', sell: 3815 },
    saddleRace: { id: 'saddleRace', name: 'Selle de course', type: 'artisan', sell: 2795 },
    bridle: { id: 'bridle', name: 'Bride', type: 'artisan', sell: 2015 },
    saddlePad: { id: 'saddlePad', name: 'Tapis de selle', type: 'artisan', sell: 1075 },
    winterBlanket: { id: 'winterBlanket', name: 'Couverture d’hiver', type: 'artisan', sell: 1220 },
    hairBrush: { id: 'hairBrush', name: 'Brosse de pansage', type: 'artisan', sell: 2360 },
});

// 1.61 : les pizzas de la pizzeria (le prix suit les ingrédients) ; la pizza du four à pain devient la margherita
ITEMS.pizza.name = 'Pizza margherita';
for (const [id, name, ing] of RECIPES_161) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// 1.100 : les dernières recettes (le prix suit les ingrédients)
for (const [id, name, , ing] of RECIPES_100) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// 1.50 : la cuisine de l'oasis (le prix suit les ingrédients, comme ailleurs)
for (const [id, name, , ing] of RECIPES_150) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// 1.53 : la cuisine du Grand Nord (le prix suit les ingrédients ; les recettes entre elles dans l'ordre de la liste)
for (const [id, name, , ing] of RECIPES_153) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// 1.54 : les boissons de l'oasis ; elles attendent le puits d'Idris, et celles au lait l'enclos de la palmeraie
for (const [id, name, ing, , , tag] of NEW_DRINKS_154) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5, needProject: tag === 'pen' ? 'oasisPen' : 'oasisWell' };
}

// 1.55 : les boissons du Grand Nord ; elles attendent le poêle de Tuomas, et le lait de renne le traîneau
for (const [id, name, ing, , , tag] of NEW_DRINKS_155) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5, needProject: tag === 'sled' ? 'northSled' : 'northStove' };
}

// ---------------- 1.81 : les seconds produits des bêtes et leurs plats ----------------
for (const [id, name, sell, needProject] of PRODUCTS_181) ITEMS[id] = { id, name, type: 'product', sell, ...(needProject ? { needProject } : {}) };
for (const [id, name, , ing] of RECIPES_181) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// 1.104 : les boîtes de la Maison, fabriquées par trois à l'emballerie (le prix d'une boîte : le tiers de la recette, comme ailleurs)
for (const [, id, name, ing] of BOXES) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', box: true, sell: Math.max(5, Math.ceil((cost * 1.37) / BOX_OUT / 5) * 5) };
}

// ---------------- 1.152 : Capybara, 7 nouvelles plantes, 2 arbres et 33 recettes ----------------
for (const [id, name, seedName, reqLvl, seasons, cost, sell, time, xp, , , zone] of CROPS_152) {
    ITEMS[id] = {
        id,
        name,
        seedName,
        type: 'crop',
        cost,
        sell,
        time,
        reqLvl,
        xp,
        ...(reqLvl > 30 ? { lv108: oldLvl(reqLvl) } : {}),
        ...(seasons ? { seasons } : {}),
        ...(zone === 'gh' ? { ghOnly: true } : {}),
        ...(zone === 'island' ? { island: true } : {}),
    };
}
for (const [id, name, seedName, reqLvl, cost, sell, time, xp, , island] of TREES_152) {
    ITEMS[id] = {
        id,
        name,
        seedName,
        type: 'tree',
        cost,
        sell,
        time,
        reqLvl,
        xp,
        ...(reqLvl > 30 ? { lv108: oldLvl(reqLvl) } : {}),
        ...(island ? { island: true } : {}),
    };
}
for (const [id, name, sell] of PRODUCTS_152) ITEMS[id] = { id, name, type: 'product', sell };
for (const [id, name, , ing] of RECIPES_152) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.171 : Les Terres d'Asie (plantes, arbres, bêtes, badiane, cuisine, boissons) ----------------
for (const [id, name, seedName, reqLvl, cost, sell, time, xp] of ASIE_CROPS)
    ITEMS[id] = { id, name, seedName, type: 'crop', cost, sell, time, reqLvl, xp, island: true, asie: true, needProject: 'asiaSluice' };
for (const [id, name, seedName, reqLvl, cost, sell, time, xp] of ASIE_TREES)
    ITEMS[id] = { id, name, seedName, type: 'tree', cost, sell, time, reqLvl, xp, island: true, asie: true, needProject: 'asiaSluice' };
for (const [id, name, sell] of ASIE_PRODUCTS) ITEMS[id] = { id, name, type: 'product', sell, needProject: 'asiaPavilion' };
ITEMS.starAnise = { id: 'starAnise', name: 'Badiane étoilée', type: 'product', sell: 440, needProject: 'asiaJunk' };
for (const [id, name, , ing] of RECIPES_ASIE) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}
for (const [id, name, ing, , , tag] of NEW_DRINKS_ASIE) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = {
        id,
        name,
        type: 'artisan',
        sell: Math.round((cost * 1.37) / 5) * 5,
        needProject: tag === 'junk' ? 'asiaJunk' : tag === 'pavilion' ? 'asiaPavilion' : 'asiaSluice',
    };
}

// ---------------- 1.186 : 18 recettes de la Champignonnière ----------------
for (const [id, name, , ing] of CHAMPI_RECIPES) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.187 : La Grande Pêche (10 poissons + 18 plats) ----------------
for (const [id, name, type, sell, sea] of FISH_ITEMS_187) ITEMS[id] = sea ? { id, name, type, sell, sea: true } : { id, name, type, sell };
for (const [id, name, , ing] of FISH_RECIPES_187) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// ---------------- 1.217 : la crique de l'île (6 produits, 14 recettes) ----------------
for (const [id, name, sell] of COVE_PRODUCTS) ITEMS[id] = { id, name, type: 'product', sell, needProject: COVE.project };
for (const [id, name, , ing] of COVE_RECIPES) {
    const cost = Object.entries(ing).reduce((a, [k, n]) => a + (ITEMS[k].sell || 0) * n, 0);
    ITEMS[id] = { id, name, type: 'artisan', sell: Math.round((cost * 1.37) / 5) * 5 };
}

// Niveaux définitifs (1 à 80) et seuils historiques de migration (voir data/levels.js)
applyLevels('items', ITEMS);
