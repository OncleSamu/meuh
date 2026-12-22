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
// Les groupes (hidden : le poids ne se découvre qu'à la coupe) : la place au plus, le record visé en kilos, ce que pèse une case par rapport à une citrouille, les signes
// plus ou moins fréquents, les tempéraments sans intérêt pour eux et la grande tablée
export const GIANT_GROUPS = {
    ronds: {
        name: 'Les ronds',
        tab: 'Ronds',
        rule: 'Jusqu’à 12 cases. Ils se fendent s’ils grossissent trop vite.',
        max: 12,
        goal: 950,
        scale: 1,
        sign: {},
        feast: { name: 'La soupe du village', desc: 'Une soupe servie dans son écorce, au milieu de la place.', icon: 'soup' },
    },
    choux: {
        name: 'Les choux et feuilles',
        tab: 'Choux et feuilles',
        rule: 'Jusqu’à 9 cases. Ils ne se fendent jamais, mais attirent les limaces.',
        max: 9,
        goal: 300,
        scale: 0.45,
        sign: { vite: 0, limaces: 2.5 },
        no: ['dur'],
        feast: { name: 'Le grand gratin', desc: 'Un gratin doré, servi à la grande cuillère au milieu de la place.', icon: 'cauliflowerGratin' },
    },
    racines: {
        name: 'Les racines',
        tab: 'Racines',
        rule: 'Jusqu’à 6 cases. Elles poussent cachées : seules leurs feuilles disent si elles ont bien grossi.',
        max: 6,
        goal: 150,
        scale: 0.37,
        hidden: true,
        sign: { vite: 0, humide: 1.8 },
        no: ['dur'],
        feast: { name: 'Le grand pot-au-feu', desc: 'Une marmite fumante, posée au milieu de la place.', icon: 'potAuFeu' },
    },
    longs: {
        name: 'Les longs',
        tab: 'Longs',
        rule: 'Jusqu’à 6 cases en ligne. On mesure leur longueur, et ils se courbent si on ne les redresse pas.',
        max: 6,
        goal: 130,
        length: 5, // en mètres, au poids du record visé
        scale: 0.32,
        straight: true,
        dim: 'long',
        scar: 'une courbure',
        sizes: [
            { n: 1, lvl: 19, kg: 40 },
            { n: 2, lvl: 19, kg: 120 },
            { n: 4, lvl: 19, kg: 230 },
            { n: 6, lvl: 35, kg: 390 },
        ],
        sign: { vite: 0 },
        no: ['dur'],
        feast: { name: 'La grande ratatouille', desc: 'Une poêle immense, partagée au milieu de la place.', icon: 'ratatouille' },
    },
    hauts: {
        name: 'Les hauts',
        tab: 'Hauts',
        rule: 'Jusqu’à 4 cases. On mesure leur hauteur, et le vent les couche s’ils n’ont pas de tuteur.',
        max: 4,
        goal: 85,
        length: 9,
        scale: 0.36,
        tall: true,
        dim: 'haut',
        scar: 'une tige pliée',
        sizes: [
            { n: 1, lvl: 19, kg: 40 },
            { n: 2, lvl: 19, kg: 120 },
            { n: 4, lvl: 19, kg: 230 },
        ],
        shapes: { 1: [[1, 1]], 2: [[1, 2]], 4: [[2, 2]] },
        sign: { vite: 0 },
        no: ['dur'],
        need: 50, // plus légers, ils demandent moins de parts pour une tablée
        feast: { name: 'La grande salade du jardin', desc: 'Un saladier immense, posé au milieu de la place.', icon: 'nicoise' },
    },
    fruites: {
        name: 'Les fruités',
        tab: 'Fruités',
        rule: 'Jusqu’à 4 cases. Ils vieillissent dès le quinzième jour, et les oiseaux viennent les goûter.',
        max: 4,
        goal: 60,
        scale: 0.26,
        prime: 9, // jours : ils vieillissent plus vite que les autres
        old: 14,
        birds: true,
        scar: 'des coups de bec',
        sign: { vite: 0 },
        no: ['dur'],
        need: 30,
        feast: { name: 'Le grand gaspacho', desc: 'Une soupière glacée, versée à la louche au milieu de la place.', icon: 'gazpacho' },
    },
    voyageurs: {
        name: 'Les voyageurs',
        tab: 'Voyageurs',
        rule: 'Jusqu’à 4 cases, dans leur contrée.',
        rules: {
            ile: 'Jusqu’à 4 cases. Sous les pluies de l’île, ils n’ont jamais soif.',
            asie: 'Jusqu’à 4 cases. Ils boivent au bassin : sur une terrasse au sec, ils ont souvent soif.',
        },
        max: 4,
        goal: 120,
        scale: 0.52,
        sign: { vite: 0 },
        no: ['dur'],
        need: 60,
        feast: { name: 'Le grand curry au coco', desc: 'Une marmite parfumée, rapportée de loin et posée au milieu de la place.', icon: 'coconutCurry' },
    },
};
// width : la largeur en mètres vaut ce nombre fois la racine cubique du poids
export const GIANT_SPECIES = {
    pumpkin: { id: 'pumpkin', group: 'ronds', name: 'Citrouille géante', width: 0.176 },
    potimarron: { id: 'potimarron', group: 'ronds', name: 'Potimarron géant', width: 0.168 },
    melon: { id: 'melon', group: 'ronds', name: 'Melon géant', width: 0.164 },
    watermelon: { id: 'watermelon', group: 'ronds', name: 'Pastèque géante', width: 0.182 },
    butternut: { id: 'butternut', group: 'ronds', name: 'Butternut géant', width: 0.142 },
    lettuce: { id: 'lettuce', group: 'choux', name: 'Salade géante', width: 0.31 },
    cabbage: { id: 'cabbage', group: 'choux', name: 'Chou géant', width: 0.27 },
    broccoli: { id: 'broccoli', group: 'choux', name: 'Brocoli géant', width: 0.25 },
    cauliflower: { id: 'cauliflower', group: 'choux', name: 'Chou-fleur géant', width: 0.26 },
    radish: { id: 'radish', group: 'racines', name: 'Radis géant', width: 0.15 },
    carrot: { id: 'carrot', group: 'racines', name: 'Carotte géante', width: 0.11 },
    beet: { id: 'beet', group: 'racines', name: 'Betterave géante', width: 0.14 },
    onion: { id: 'onion', group: 'racines', name: 'Oignon géant', width: 0.16 },
    potato: { id: 'potato', group: 'racines', name: 'Pomme de terre géante', width: 0.17 },
    turnip: { id: 'turnip', group: 'racines', name: 'Navet géant', width: 0.155 },
    parsnip: { id: 'parsnip', group: 'racines', name: 'Panais géant', width: 0.105 },
    topinambour: { id: 'topinambour', group: 'racines', name: 'Topinambour géant', width: 0.14 },
    cucumber: { id: 'cucumber', group: 'longs', name: 'Concombre géant' },
    leek: { id: 'leek', group: 'longs', name: 'Poireau géant' },
    eggplant: { id: 'eggplant', group: 'longs', name: 'Aubergine géante' },
    zucchini: { id: 'zucchini', group: 'longs', name: 'Courgette géante' },
    sunflower: { id: 'sunflower', group: 'hauts', name: 'Tournesol géant' },
    corn: { id: 'corn', group: 'hauts', name: 'Maïs géant' },
    asparagus: { id: 'asparagus', group: 'hauts', name: 'Asperge géante' },
    artichoke: { id: 'artichoke', group: 'hauts', name: 'Artichaut géant' },
    rhubarb: { id: 'rhubarb', group: 'hauts', name: 'Rhubarbe géante' },
    tomato: { id: 'tomato', group: 'fruites', name: 'Tomate géante', width: 0.185 },
    pepper: { id: 'pepper', group: 'fruites', name: 'Poivron géant', width: 0.165 },
    strawberry: { id: 'strawberry', group: 'fruites', name: 'Fraise géante', width: 0.17 },
    espelette: { id: 'espelette', group: 'fruites', name: 'Piment géant', width: 0.2, dim: 'long' },
    // zone : la contrée où ils poussent ; one : une part, quand le nom du produit ne se met pas au singulier
    pineapple: { id: 'pineapple', group: 'voyageurs', zone: 'ile', name: 'Ananas géant', width: 0.135 },
    sweetPotato: { id: 'sweetPotato', group: 'voyageurs', zone: 'ile', name: 'Patate douce géante', width: 0.24, dim: 'long' },
    cassava: { id: 'cassava', group: 'voyageurs', zone: 'ile', name: 'Manioc géant', width: 0.3, dim: 'long' },
    taro: { id: 'taro', group: 'voyageurs', zone: 'ile', name: 'Taro géant', width: 0.15 },
    ginger: { id: 'ginger', group: 'voyageurs', zone: 'ile', name: 'Gingembre géant', width: 0.21 },
    lotus: { id: 'lotus', group: 'voyageurs', zone: 'asie', name: 'Lotus géant', width: 0.28, dim: 'long', one: 'une racine de lotus' },
    bambooShoot: { id: 'bambooShoot', group: 'voyageurs', zone: 'asie', name: 'Bambou géant', width: 0.23, dim: 'haut', one: 'une pousse de bambou' },
    shiitake: { id: 'shiitake', group: 'voyageurs', zone: 'asie', name: 'Shiitake géant', width: 0.21 },
};
export const giantGroup = sp => GIANT_GROUPS[GIANT_SPECIES[sp].group];
// les places d'une espèce, de la plus petite à la plus grande, et leurs formes : un long s'étend toujours en ligne, un haut d'abord en hauteur
export const giantSizes = sp => giantGroup(sp).sizes || GIANT_SIZES.filter(s => s.n <= giantGroup(sp).max);
export const giantShapes = (sp, n) =>
    giantGroup(sp).straight
        ? [
              [n, 1],
              [1, n],
          ]
        : (giantGroup(sp).shapes || GIANT_SHAPES)[n];
// les parts d'une grande tablée
export const giantFeastNeed = sp => giantGroup(sp).need || GIANT.feast;
// les gestes possibles : le tuteur ne sert qu'aux hauts, l'épouvantail qu'aux fruités
export const giantCares = sp => Object.keys(GIANT_CARES).filter(k => !GIANT_CARES[k].only || GIANT_CARES[k].only === GIANT_SPECIES[sp].group);

// les signes : ce qu'on voit, ce qu'il a, le bon geste et celui qui aggrave les choses
export const GIANT_SIGNS = {
    soif: { see: 'Feuilles molles', has: 'Il a soif', good: 'eau', bad: 'compost' },
    faim: { see: 'Feuilles jaunes', has: 'Il a faim', good: 'compost', bad: 'eau' },
    soleil: { see: 'Peau mate, bords secs', has: 'Trop de soleil', good: 'ombrelle', bad: 'eau' },
    vite: { see: 'Fines lignes sur la peau', has: 'Il grossit trop vite', good: 'repos', bad: 'compost' },
    humide: { see: 'Dessous sombre', has: 'La terre est trop humide', good: 'paille', bad: 'eau' },
    limaces: { see: 'Feuilles trouées', has: 'Des limaces le mangent', good: 'main', bad: 'repos' },
    tiges: { see: 'Tiges emmêlées', has: 'Trop de feuilles', good: 'tailler', bad: 'repos' },
    courbe: { see: 'Légume qui s’arrondit (les longs)', has: 'Il se courbe', good: 'paille', bad: 'repos' },
    vent: { see: 'Tige qui penche (les hauts)', has: 'Le vent le couche', good: 'tuteur', bad: 'repos' },
    oiseaux: { see: 'Oiseau posé dessus (les fruités)', has: 'Il vient le picorer', good: 'epouvantail', bad: 'repos' },
};
export const GIANT_CARES = {
    eau: { name: 'Arroser au pied', icon: ['ui', 'can'] },
    compost: { name: 'Nourrir', icon: ['item', 'fertilizer'], cost: { fertilizer: 1 } },
    ombrelle: { name: 'Poser une ombrelle', icon: ['ui', 'ombrelle'], cost: { linen: 1 } },
    paille: { name: 'Glisser de la paille', icon: ['ui', 'paille'], cost: { wheat: 3 } },
    main: { name: 'Ôter les limaces', icon: ['ui', 'limace'] },
    tailler: { name: 'Tailler deux tiges', icon: ['ui', 'secateur'] },
    repos: { name: 'Le laisser au repos', icon: ['ui', 'lune'] },
    tuteur: { name: 'Poser un tuteur', icon: ['ui', 'tuteur'], cost: { wood: 2 }, only: 'hauts' },
    epouvantail: { name: 'Planter un épouvantail', icon: ['ui', 'scarecrow'], cost: { wheat: 3, wood: 1 }, only: 'fruites' },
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
