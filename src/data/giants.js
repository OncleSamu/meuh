// 1.237 : les Géants. Un légume gardé des semaines au champ, soigné à la main, qui s'étend sur les cases voisines.
export const GIANT = {
    lvl: 19,
    flowerMs: 24 * 3600e3, // les trois fleurs s'ouvrent le lendemain
    careMs: 8 * 3600e3, // entre deux soins
    sleepMs: 24 * 3600e3, // sans soin, il s'endort après un jour
    oldSleepMs: 16 * 3600e3, // plus vite au grand âge
    prime: 14, // jours : la force de l'âge
    old: 21, // jours : le grand âge
    minCut: 2, // jours avant de pouvoir le couper
    pace: 0.55, // par jour, la part du chemin parcourue vers le poids maximal de sa place
    oldPace: 0.35,
    full: 0.9, // il touche ses bords
    bigCare: 0.7, // les soins demandés au-delà de 6 cases
    crack: 0.15, // poids perdu quand il se fend
    seedKg: 0.4,
    lineMax: 0.1, // une lignée finit par peser 10 % de plus
    lineStep: 0.025,
    feast: 100, // parts pour une grande tablée
    feastPts: 12,
};
// cases occupées et niveau qui les ouvre
export const GIANT_SIZES = [
    { n: 1, lvl: 19, kg: 40 },
    { n: 4, lvl: 19, kg: 230 },
    { n: 6, lvl: 35, kg: 390 },
    { n: 9, lvl: 50, kg: 640 },
    { n: 12, lvl: 70, kg: 905 },
];
// les formes possibles, en largeur et en hauteur
export const GIANT_SHAPES = {
    1: [[1, 1]],
    4: [[2, 2]],
    6: [
        [3, 2],
        [2, 3],
    ],
    9: [[3, 3]],
    12: [
        [4, 3],
        [3, 4],
    ],
};
// une grande tablée par groupe ; les ronds partagent la leur
const ROUND_FEAST = { name: 'La soupe du village', desc: 'Une soupe servie dans son écorce, au milieu de la place.' };
export const GIANT_SPECIES = {
    pumpkin: {
        id: 'pumpkin',
        name: 'Citrouille géante',
        goal: 950, // le record visé, en kilos
        width: 0.176, // largeur en mètres : ce nombre fois la racine cubique du poids
        feast: ROUND_FEAST,
    },
    potimarron: { id: 'potimarron', name: 'Potimarron géant', goal: 950, width: 0.168, feast: ROUND_FEAST },
    melon: { id: 'melon', name: 'Melon géant', goal: 950, width: 0.164, feast: ROUND_FEAST },
    watermelon: { id: 'watermelon', name: 'Pastèque géante', goal: 950, width: 0.182, feast: ROUND_FEAST },
    butternut: { id: 'butternut', name: 'Butternut géant', goal: 950, width: 0.142, feast: ROUND_FEAST },
};

// les signes : ce qu'on voit, ce qu'il a, le bon geste et celui qui aggrave les choses
export const GIANT_SIGNS = {
    soif: { see: 'Feuilles molles', has: 'Il a soif', good: 'eau', bad: 'compost' },
    faim: { see: 'Feuilles jaunes', has: 'Il a faim', good: 'compost', bad: 'eau' },
    soleil: { see: 'Peau mate, bords secs', has: 'Trop de soleil', good: 'ombrelle', bad: 'eau' },
    vite: { see: 'Fines lignes sur la peau', has: 'Il grossit trop vite', good: 'repos', bad: 'compost' },
    humide: { see: 'Dessous sombre', has: 'La terre est trop humide', good: 'paille', bad: 'eau' },
    limaces: { see: 'Feuilles trouées', has: 'Des limaces le mangent', good: 'main', bad: 'repos' },
    tiges: { see: 'Tiges emmêlées', has: 'Trop de feuilles', good: 'tailler', bad: 'repos' },
};
export const GIANT_CARES = {
    eau: { name: 'Arroser au pied', icon: ['ui', 'can'] },
    compost: { name: 'Nourrir', icon: ['item', 'fertilizer'], cost: { fertilizer: 1 } },
    ombrelle: { name: 'Poser une ombrelle', icon: ['ui', 'ombrelle'], cost: { linen: 1 } },
    paille: { name: 'Glisser de la paille', icon: ['ui', 'paille'], cost: { wheat: 3 } },
    main: { name: 'Ôter les limaces', icon: ['ui', 'limace'] },
    tailler: { name: 'Tailler deux tiges', icon: ['ui', 'secateur'] },
    repos: { name: 'Le laisser au repos', icon: ['ui', 'lune'] },
};

export const GIANT_TEMPERS = {
    gourmand: { name: 'Gourmand', plus: 'grossit 10 % plus vite', minus: 'a faim plus souvent', pace: 1.1, sign: { faim: 2.2 } },
    dur: { name: 'Peau dure', plus: 'se fend rarement', minus: 'grossit 5 % moins vite', pace: 0.95, tough: 0.25 },
    sobre: { name: 'Sobre', plus: 'a rarement soif', minus: 'craint la terre humide', sign: { soif: 0.25, humide: 2.2 } },
    calme: { name: 'Tranquille', plus: 'vieillit 5 jours plus tard', minus: 'démarre lentement', later: 5, slow: 0.75 },
    capricieux: { name: 'Capricieux', plus: 'jusqu’à 10 % de poids en plus', minus: 'change de signe plus souvent', cap: 1.1, moody: true },
};

// la part de bons soins pour chaque rang, une fois coupé
export const GIANT_RANKS = [0, 0.7, 0.85, 0.95, 1];
export const GIANT_RANK_NAMES = ['', 'en argent', 'en or', 'en platine', 'en diamant'];
export const GIANT_MIN_CARES = 6;

// la pesée du dimanche
export const GIANT_PRIZES = {
    lourd: { name: 'Le plus lourd', unit: 'kg' },
    grand: { name: 'Le plus grand', unit: 'm' },
    beau: { name: 'Le plus beau', unit: 'points' },
};
