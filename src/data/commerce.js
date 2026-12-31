// Le commerce : grange, marché, étal, commandes, trains, montgolfière, marchand, concours, contrats.
// Valeurs reprises telles quelles de la version 6.2 (même équilibre).

import { lv80 } from './lv80.js';
import { lv100 } from './lv100.js';
export const BARN_TYPES = ['crop', 'tree', 'product', 'artisan', 'fish'];

export const BARN_CAPS = [50, 70, 95, 125, 160, 200, 250, 310, 380, 460, 550];

export const RARE = ['plank', 'nail', 'paint'];

export const MARKET_FLOOR = 0.25;

export const STALL_MAX_QTY = 10;

export const UNDO_MS = 5000;

export const ORDER_MAX = 9;

export const ORDER_REFILL = 20000;

export const ORDER_TRASH_WAIT = 180000;

// 1.183 : commandes dorées (qualité exigée, prime améliorée) et série quotidienne du tableau
export const GOLD_ORDER = { lvl: 10, chance: 0.22, goldChance: 0.35, payMult: 1.45, xpMult: 1.35, matChance: 0.45, qCap: [0, 5, 3] };
export const ORDER_STREAK = { step: 5, bonus: 0.15 };

export const TRAIN_STAY = 3600000;

export const TRAIN_AWAY = 3600000;

export const BALLOON_AWAY = 7200000;

export const MERCHANT_AWAY = 14400000;

export const HOT_MULT = 1.5;

export const MARKET_RECOVER = 0.0003;

export const BALLOON_STAY = 3600000;

export const MERCHANT_STAY = 7200000;

export let CONTRACT_LVL = 13;
export const setCONTRACT_LVL = v => (CONTRACT_LVL = v); // la ferme de métier (systems/ferme.js)

export let CONTEST_LVL = 4;
export const setCONTEST_LVL = v => (CONTEST_LVL = v); // la ferme de métier (systems/ferme.js)

export const CONTEST_POINTS = {
    orders: {
        name: 'Commandes',
        pts: 10,
    },
    wagons: {
        name: 'Wagons',
        pts: 15,
    },
    balloons: {
        name: 'Montgolfières',
        pts: 40,
    },
    projects: {
        name: 'Chantiers',
        pts: 120,
    },
    goldQ: {
        name: 'Récoltes or',
        pts: 2,
    },
    harvested: {
        name: 'Récoltes',
        pts: 0.2,
    },
    collected: {
        name: 'Produits animaux',
        pts: 0.2,
    },
    crafted: {
        name: 'Atelier',
        pts: 0.5,
    },
    beerOrders: {
        name: 'Commandes de bière',
        pts: 30,
    },
    caveOrders: {
        name: 'Commandes de cave',
        pts: 40,
    },
    boats: {
        name: 'Cargos du port',
        pts: 45,
    },
    perfumeOrders: {
        name: 'Commandes de parfum',
        pts: 35,
    },
    confOrders: {
        name: 'Commandes gourmandes',
        pts: 35,
    },
    mined: {
        name: 'Cases de mine',
        pts: 1.5,
    },
    campGuests: {
        name: 'Campeurs servis',
        pts: 15,
    },
};

export const CONTEST_TIERS = [0.25, 0.55, 1];

export const LEAGUES = [
    {
        id: 'bronze',
        name: 'Bronze',
        f: 1,
        pay: 1,
        lvl: 4,
    },
    {
        id: 'silver',
        name: 'Argent',
        f: 1.2,
        pay: 1.5,
        lvl: 17,
    },
    {
        id: 'gold',
        name: 'Or',
        f: 1.45,
        pay: 2,
        lvl: 29,
    },
    {
        id: 'diamond',
        name: 'Diamant',
        f: 1.75,
        pay: 3,
        lvl: lv100(lv80(45)),
    },
];

// 1.8 : l'avion-cargo. Toutes les 48 heures (vraie vie), il reste 24 heures et emporte d'énormes quantités.
export const CARGO = {
    lvl: 29,
    every: 48 * 3600 * 1000,
    stay: 24 * 3600 * 1000,
    holds: 6, // six soutes : trois produits de la ferme, trois de l'atelier
    value: lvl => 1800 + lvl * 650, // valeur d'une soute, au prix de vente
    min: 40,
    max: 400,
    pay: 2.2, // chaque unité chargée rapporte 2,2 fois son prix
    xp: 0.35,
    bonus: 0.8, // l'avion plein : 80 % de plus, et des matériaux rares
    mats: 3,
};

// 1.19.1 : Armand, chef du Grand Hôtel. Il passe rarement, et demande le produit phare en quantité énorme.
export const ARMAND = {
    lvl: 22,
    every: 7 * 24 * 3600 * 1000, // il vient une fois par semaine (temps réel, même jeu fermé)
    stay: 3 * 24 * 3600 * 1000, // et reste trois jours
    min: 10, // en dessous, le produit est trop cher pour son niveau : on ne peut pas le choisir
    max: 1200,
    value: lvl => 5 * (1800 + lvl * 650), // valeur de la commande, au prix de vente
    pay: 1.8, // chaque unité livrée rapporte 1,8 fois son prix, quelle que soit la demande du marché
    fidPay: 0.1, // +10 % par point de fidélité
    fidQty: 0.2, // +20 % de quantité par point de fidélité
    fidMax: 5,
    bonus: 0.6,
    xp: 0.35,
    xpCap: 0.6, // 1.112 : au plus 60 % du niveau en cours par visite
    mats: 3,
    // 1.66 : la table de négociation. Chaque demande coûte de l'humeur ; la chance d'un « oui » est l'humeur moins ce coût.
    talk: {
        mood: 50, // humeur de départ
        fidMood: 10, // + par point de fidélité pour ce produit
        goldMood: 10, // + si la moitié de la commande au moins est en stock en or ou mieux
        rounds: 3, // au troisième tour, sa réponse est définitive
        counterMin: 30, // en dessous, il ne fait plus de contre-proposition : il s'en va
        relance: 10, // relancer après une contre-proposition coûte encore un peu
        asks: {
            up10: { pm: 0.1, cost: 15 },
            up25: { pm: 0.25, cost: 30 },
            more: { qty: 1.5, cost: 5 },
        },
    },
};

// ---------------- 1.26 : le marché des voisines (Marché › Acheter › Voisines) ----------------
// chaque ferme voisine (même ordre que RIVALS) tient un étal ; l'amitié (0 à 5 cœurs) règle le nombre d'offres, la quantité et le prix
export const NMARKET = {
    lvl: 11,
    every: 4 * 3600 * 1000, // les étals se renouvellent toutes les 4 heures réelles
    price: [1.8, 1.7, 1.6, 1.5, 1.4, 1.3], // × la valeur du produit pour la ferme (neighborValue), selon les cœurs : toujours au-dessus du grossiste
    offers: [2, 3, 3, 4, 5, 6],
    qty: [0.4, 0.6, 0.6, 0.8, 0.9, 1.2], // part de la quantité de base
    base: lvl => 500 + lvl * 110, // valeur d'une offre « pleine », en pièces de valeur
    smallFirmin: 0.6, // les ingrédients d'atelier en plus petites quantités
    loyalty: lvl => 2500 + lvl * 250, // pièces dépensées chez un voisin pour 1 point d'amitié
    specs: ['Légumes et fruits', 'Lait, œufs, laine, miel', 'Poissons et viandes', 'Farine, huile, sucre, tissu'],
    colors: [
        ['#6cc04a', '#fff'],
        ['#6ba3d6', '#fff'],
        ['#e8364b', '#fff'],
        ['#ffd23f', '#c8453a'],
    ],
    // l'atelier de Firmin : des ingrédients de base, jamais de plats
    firmin: [
        'flour',
        'sugar',
        'cornmeal',
        'starch',
        'buckwheatFlour',
        'sunflowerOil',
        'soyOil',
        'oliveOil',
        'walnutOil',
        'hazelnutOil',
        'cloth',
        'cottonThread',
        'linen',
        // 1.30 : farines et ouvrages des nouvelles cultures
        'oatFlour',
        'oatFlakes',
        'favaFlour',
        'chickpeaFlour',
        'hempOil',
        'hempCloth',
        'hempRope',
    ],
    // la demande d'achat : le prix choisi règle le délai de livraison
    ask: {
        min: 1.2,
        max: 2.5,
        slow: 180,
        fast: 15,
        heartCut: 0.05,
        slots: [2, 2, 2, 3, 3, 4],
        // quantité par demande : les cœurs, puis le niveau (à 100, quatre fois plus qu'à l'ouverture), par 5
        maxQty: (h, lvl) => Math.max(10, Math.round(((10 + 6 * h) * (1 + Math.max(0, lvl - 11) / 30)) / 5) * 5),
    },
};

// ---------------- 1.27 : des demandes plus variées quand l'amitié monte, et la commande spéciale de la semaine ----------------
export const NREQ = {
    third: [0, 0, 0, 0.25, 0.25, 0.5], // chance d'un troisième plat (à partir de 3 cœurs, deux plats au moins)
    qChance: [0, 0, 0, 0.25, 0.4, 0.5], // chance qu'un plat de la demande doive être en argent ou en or
    goldShare: [0, 0, 0, 0, 0.3, 0.5], // part de l'or parmi ces exigences de qualité
    qCap: [0, 4, 2], // quantité maximale d'un plat dont la qualité est exigée (argent, or)
    extra: 0.15, // pièces en plus par plat en plus
    special: { coins: 2.5, mats: 3, pts: 2, qChance: 0.5, goldChance: 0.25, maxQty: 4 },
};

// 1.29 : le coffre-fort de la grange (produits et lots de cave à garder, à l'abri de la vente)
export const VAULT = {
    lvl: 15,
    base: 6, // emplacements au départ
    per: 4, // emplacements par agrandissement
    max: 11, // jusqu'à 50 emplacements (v1.185)
    stack: 99, // un emplacement garde 99 unités d'un même produit et d'une même qualité
    cost: l => (l <= 4 ? 20000 * Math.pow(4, l) : Math.round((20000 * Math.pow(4, 4) * Math.pow(1.65, l - 4)) / 1000) * 1000),
};
