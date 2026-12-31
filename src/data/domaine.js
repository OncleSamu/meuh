// 1.20 : l'Amélioration du domaine. Neuf branches : un puits d'argent pour toute la partie.
// 1.107 : huit paliers par branche (les paliers 6 à 8 coûtent des dizaines de millions), et les grands travaux (WORKS).
import { lv80 } from './lv80.js';
import { lv100 } from './lv100.js';
export let DOMAINE_LVL = 25;
export const setDOMAINE_LVL = v => (DOMAINE_LVL = v); // la ferme de métier (systems/ferme.js)
export const DOMAINE_COINS = [100000, 300000, 900000, 2700000, 8100000, 20000000, 45000000, 100000000]; // coût en pièces du palier 1 à 8
export const DOMAINE_MATS = [
    [4, 2],
    [8, 4],
    [15, 8],
    [25, 14],
    [40, 24],
    [30, 18],
    [30, 18],
    [30, 18],
]; // matériaux (deux par branche) du palier 1 à 8

// chaque palier ajoute son effet aux précédents ; les systèmes le lisent dans home.js (domStepSum)
export const DOMAINE = {
    barn: {
        name: 'Grange agrandie',
        icon: ['ui', 'barn'],
        mats: ['beam', 'plank'],
        desc: 'Plus de place pour tout ranger',
        steps: [
            ['+100 places dans la grange', 100],
            ['+100 places dans la grange', 100],
            ['+150 places dans la grange', 150],
            ['+200 places dans la grange', 200],
            ['+300 places dans la grange', 300],
            ['+400 places dans la grange', 400],
            ['+500 places dans la grange', 500],
            ['+600 places dans la grange', 600],
        ],
    },
    kitchen: {
        name: 'Cuisines et ateliers',
        icon: ['ui', 'house'],
        mats: ['tools', 'nail'],
        desc: 'Des files plus longues pour chaque machine',
        steps: [
            ['+1 place dans la file de chaque machine', 1],
            ['+1 place dans la file de chaque machine', 1],
            ['+1 place dans la file de chaque machine', 1],
            ['+1 place dans la file de chaque machine', 1],
            ['+1 place dans la file de chaque machine', 1],
            ['+1 place dans la file de chaque machine', 1],
            ['+1 place dans la file de chaque machine', 1],
            ['+1 place dans la file de chaque machine', 1],
        ],
    },
    field: {
        name: 'Aide au champ',
        icon: ['ui', 'hand'],
        mats: ['paint', 'beam'],
        desc: 'Théo, le commis, s’occupe de plus de parcelles',
        steps: [
            ['Théo soigne 2 parcelles de plus', 2],
            ['Théo soigne 2 parcelles de plus', 2],
            ['Théo soigne 3 parcelles de plus', 3],
            ['Théo soigne 3 parcelles de plus', 3],
            ['Théo soigne 4 parcelles de plus', 4],
            ['Théo soigne 4 parcelles de plus', 4],
            ['Théo soigne 5 parcelles de plus', 5],
            ['Théo soigne 6 parcelles de plus', 6],
        ],
    },
    trade: {
        name: 'Commerce',
        icon: ['ui', 'stall'],
        mats: ['tools', 'paint'],
        desc: 'Plus de commandes au tableau, plus de places à l’étal',
        steps: [
            ['+1 commande au tableau', { orders: 1 }],
            ['+1 place à l’étal', { stall: 1 }],
            ['+1 commande au tableau', { orders: 1 }],
            ['+1 place à l’étal', { stall: 1 }],
            ['+1 commande et +1 place à l’étal', { orders: 1, stall: 1 }],
            ['+1 commande au tableau', { orders: 1 }],
            ['+1 place à l’étal', { stall: 1 }],
            ['+1 commande et +1 place à l’étal', { orders: 1, stall: 1 }],
        ],
    },
    annex: {
        name: 'Annexes des métiers',
        icon: ['ui', 'crate'],
        mats: ['plank', 'paint'],
        desc: 'De la place pour la brasserie, le comptoir, la cave, l’étang et la sélection',
        steps: [
            ['+1 cuve à la brasserie', { vat: 1 }],
            ['+1 siège au comptoir', { seat: 1 }],
            ['+1 étagère à la cave (+2 places)', { shelf: 2 }],
            ['+1 nasse à l’étang', { trap: 1 }],
            ['+1 place à l’étable de sélection', { breed: 1 }],
            ['+1 cuve à la brasserie', { vat: 1 }],
            ['+1 étagère à la cave (+2 places)', { shelf: 2 }],
            ['+1 nasse à l’étang', { trap: 1 }],
        ],
    },
    armand: {
        name: 'Suite d’Armand',
        icon: ['villager', 'armand'],
        mats: ['tools', 'paint'],
        desc: 'Armand vous demande plusieurs produits à la fois',
        steps: [
            ['Un 2e produit phare pour Armand', { slot: 1 }],
            ['Sa commande en cours se poursuit à la visite suivante', { keep: 1 }],
            ['Un 3e produit phare', { slot: 1 }],
            ['Armand paie 10 % de plus', { pay: 0.1 }],
            ['Un 4e produit phare', { slot: 1 }],
            ['Armand paie 5 % de plus', { pay: 0.05 }],
            ['Armand paie 5 % de plus', { pay: 0.05 }],
            ['Armand paie 10 % de plus', { pay: 0.1 }],
        ],
    },
    cargo: {
        name: 'Piste du cargo',
        icon: ['ui', 'plane'],
        mats: ['beam', 'nail'],
        desc: 'L’avion-cargo emporte plus de soutes',
        steps: [
            ['+1 soute à l’avion-cargo', { hold: 1 }],
            ['+1 soute à l’avion-cargo', { hold: 1 }],
            ['Avion plein : +20 % de bonus', { bonus: 0.2 }],
            ['+1 soute à l’avion-cargo', { hold: 1 }],
            ['+1 soute à l’avion-cargo', { hold: 1 }],
            ['Avion plein : +10 % de bonus', { bonus: 0.1 }],
            ['+1 soute à l’avion-cargo', { hold: 1 }],
            ['Avion plein : +10 % de bonus', { bonus: 0.1 }],
        ],
    },
    quay: {
        name: 'Quai agrandi',
        icon: ['ui', 'boat'],
        mats: ['plank', 'tools'],
        desc: 'Le bateau de livraison charge plus de lignes, plus souvent',
        steps: [
            ['+1 ligne au bateau de livraison', { line: 1 }],
            ['+1 ligne au bateau de livraison', { line: 1 }],
            ['+1 ligne au bateau de livraison', { line: 1 }],
            ['Le bateau revient 25 % plus vite', { fast: 0.25 }],
            ['+1 ligne au bateau de livraison', { line: 1 }],
            ['Le bateau revient encore 10 % plus vite', { fast: 0.1 }],
            ['+1 ligne au bateau de livraison', { line: 1 }],
            ['Le bateau revient encore 10 % plus vite', { fast: 0.1 }],
        ],
    },
    guests: {
        name: 'Réception',
        icon: ['ui', 'flag'],
        mats: ['beam', 'tools'],
        desc: 'Les visiteurs restent plus longtemps',
        steps: [
            ['Les visiteurs restent 20 % plus longtemps', 0.2],
            ['Les visiteurs restent 40 % plus longtemps', 0.2],
            ['Les visiteurs restent 60 % plus longtemps', 0.2],
            ['Les visiteurs restent 80 % plus longtemps', 0.2],
            ['Les visiteurs restent deux fois plus longtemps', 0.2],
            ['Les visiteurs restent 120 % plus longtemps', 0.2],
            ['Les visiteurs restent 140 % plus longtemps', 0.2],
            ['Les visiteurs restent 160 % plus longtemps', 0.2],
        ],
    },
    treilles: {
        name: 'Coteaux et treilles',
        icon: ['ui', 'domWine'],
        mats: ['plank', 'beam'],
        desc: 'Des vignes mieux exposées : maturation accélérée et vendanges plus généreuses',
        steps: [
            ['Vignes du domaine 4 % plus rapides', { speed: 0.04 }],
            ['Vignes du domaine 4 % plus rapides', { speed: 0.04 }],
            ['+1 raisin de terroir par vendange et +4 % vitesse', { speed: 0.04, yield: 1 }],
            ['Vignes du domaine 4 % plus rapides', { speed: 0.04 }],
            ['Vignes du domaine 4 % plus rapides', { speed: 0.04 }],
            ['+1 raisin de terroir par vendange et +4 % vitesse', { speed: 0.04, yield: 1 }],
            ['Vignes du domaine 4 % plus rapides', { speed: 0.04 }],
            ['+1 raisin de terroir par vendange et +4 % vitesse', { speed: 0.04, yield: 1 }],
        ],
    },
    galerie: {
        name: 'Galerie des artisans',
        icon: ['ui', 'sparkle'],
        mats: ['beam', 'paint'],
        desc: 'Valorise vos créations sur mesure et agrandit la Pâtisserie et le Chai',
        steps: [
            ['Créations d’atelier et Grands Crus +3 % de valeur', { val: 0.03 }],
            ['Créations d’atelier et Grands Crus +3 % de valeur', { val: 0.03 }],
            ['Créations d’atelier et Grands Crus +3 % de valeur', { val: 0.03 }],
            ['+1 vitrine de Haute Pâtisserie et +3 % de valeur', { val: 0.03, patSlot: 1 }],
            ['Créations d’atelier et Grands Crus +3 % de valeur', { val: 0.03 }],
            ['Créations d’atelier et Grands Crus +3 % de valeur', { val: 0.03 }],
            ['Créations d’atelier et Grands Crus +3 % de valeur', { val: 0.03 }],
            ['+1 cuve au Chai du Domaine et +3 % de valeur', { val: 0.03, chaiVat: 1 }],
        ],
    },
};
export const DOMAINE_IDS = Object.keys(DOMAINE);

// Tableau d'intendance : débloque les plans de production à plusieurs plats et bières maison
export const PLAN_UPGRADE = {
    name: 'Tableau d’intendance',
    icon: ['ui', 'loop'],
    mats: ['plank', 'tools'],
    desc: 'Enchaîner plusieurs plats et bières maison dans un même plan de production',
    coins: [75000, 250000, 800000, 2500000],
    matQty: [
        [4, 2],
        [8, 4],
        [14, 8],
        [22, 12],
    ],
    caps: [2, 3, 5, 8],
    steps: [
        'Jusqu’à 2 plats ou bières par plan',
        'Jusqu’à 3 plats ou bières par plan',
        'Jusqu’à 5 plats ou bières par plan',
        'Jusqu’à 8 plats ou bières par plan',
    ],
};

// ---------------- 1.107 : les dépendances du domaine ----------------
// Dix bâtiments d'apparat, trois niveaux chacun, à des dizaines de millions de pièces : la vraie dépense de la fin de partie.
// Chacun a un effet utile ; fx : la valeur cumulée au niveau 1, 2 et 3 (lue par workFx dans systems/estate.js).
export let WORKS_LVL = lv100(lv80(45));
export const setWORKS_LVL = v => (WORKS_LVL = v); // la ferme de métier (systems/ferme.js)
export const WORKS_COINS = [15000000, 40000000, 100000000];
export const WORKS_MATS = [
    [20, 12],
    [30, 18],
    [40, 24],
];
export const WORKS = {
    table: {
        name: 'La table d’hôtes',
        mats: ['plank', 'paint'],
        desc: 'On y reçoit toute l’année : le renom ne retombe jamais à zéro, et les services de la Table (Atelier › Comptoir) paient mieux',
        fx: [2, 4, 6],
        steps: [
            'Le renom ne descend jamais sous 2 % ; à la Table, 1 convive de plus, +15 % de gains et 10 % de temps en moins',
            'Le renom ne descend jamais sous 4 % ; à la Table, 1 service de plus par jour, +30 % de gains et 20 % de temps en moins',
            'Le renom ne descend jamais sous 6 % ; à la Table, +50 % de gains et 30 % de temps en moins',
        ],
    },
    pigeon: {
        name: 'Le pigeonnier',
        mats: ['beam', 'nail'],
        desc: 'Les nouvelles du domaine vont plus loin : le renom monte plus haut',
        fx: [2, 4, 6],
        steps: ['Renom du domaine : 14 % au plus', 'Renom du domaine : 16 % au plus', 'Renom du domaine : 18 % au plus'],
    },
    clock: {
        name: 'La tour de l’horloge',
        mats: ['beam', 'tools'],
        desc: 'On n’oublie pas le domaine : le renom baisse moins vite',
        fx: [1, 2, 4],
        steps: ['Le renom baisse toutes les 5 heures', 'Le renom baisse toutes les 6 heures', 'Le renom baisse toutes les 8 heures'],
    },
    library: {
        name: 'La bibliothèque',
        mats: ['plank', 'tools'],
        desc: 'Plus d’expérience pour les commandes et les transports',
        fx: [0.05, 0.1, 0.15],
        steps: ['+5 % d’expérience des commandes et des transports', '+10 % d’expérience des commandes et des transports', '+15 % d’expérience des commandes et des transports'],
    },
    wheel: {
        name: 'La remise du charron',
        mats: ['tools', 'nail'],
        desc: 'Des wagons mieux entretenus : le train paie plus',
        fx: [0.1, 0.2, 0.3],
        steps: ['Le train paie 10 % de plus', 'Le train paie 20 % de plus', 'Le train paie 30 % de plus'],
    },
    post: {
        name: 'Le relais de poste',
        mats: ['paint', 'nail'],
        desc: 'Les commandes du village paient plus',
        fx: [0.1, 0.2, 0.3],
        steps: ['Les commandes du village paient 10 % de plus', 'Les commandes du village paient 20 % de plus', 'Les commandes du village paient 30 % de plus'],
    },
    tonnellerie: {
        name: 'La tonnellerie du domaine',
        mats: ['beam', 'tools'],
        desc: 'Débloque les amphores, les foudres centenaires et ajoute des cuves au chai',
        fx: [1, 2, 3],
        steps: ['Débloque les amphores + 1 cuve au chai', 'Débloque les foudres centenaires + 1 cuve au chai', 'Vins du chai +20 % de valeur et élevage 15 % plus rapide'],
    },
    oenotheque: {
        name: 'L’œnothèque et pavillon',
        mats: ['plank', 'paint'],
        desc: 'Exposition des grands millésimes et dégustations VIP au domaine',
        fx: [0.12, 0.24, 0.38],
        steps: ['Vins du Domaine +12 % de valeur · 24 places d’Œnothèque', 'Vins du Domaine +24 % de valeur · +1 commande de sommelier', 'Vins du Domaine +38 % de valeur · +2 de renom par Grand Cru classé'],
    },
    orangerie: {
        name: 'L’orangerie du domaine',
        mats: ['plank', 'paint'],
        desc: 'Verrière tempérée qui accélère la Haute Pâtisserie, la Confiserie et l’Épicerie fine',
        fx: [0.1, 0.2, 0.3],
        steps: ['Pâtisserie, Confiserie et Épicerie 10 % plus rapides', 'Pâtisserie, Confiserie et Épicerie 20 % plus rapides', 'Pâtisserie, Confiserie et Épicerie 30 % plus rapides'],
    },
    kiosque: {
        name: 'Le pavillon des gourmets',
        mats: ['beam', 'nail'],
        desc: 'Reçoit les critiques et sommeliers : prime sur les commandes spéciales et la rente du domaine',
        fx: [0.15, 0.3, 0.5],
        steps: ['Commandes de Sommeliers et Cérémonies +15 % · Rente +15 %', 'Commandes de Sommeliers et Cérémonies +30 % · Rente +30 %', 'Commandes de Sommeliers et Cérémonies +50 % · Rente +50 %'],
    },
};
export const WORK_IDS = Object.keys(WORKS);
