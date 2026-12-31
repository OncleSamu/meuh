// 1.188 : L'Épicerie fine — Mélanges d'épices, Sels aromatisés, Vinaigres & Huiles parfumées.
// Exploite les ingrédients de tous les terroirs (Ferme, Champignonnière, Île, Oasis, Grand Nord, Terres d'Asie).

export let EPICERIE_LVL = 46;
export const setEPICERIE_LVL = v => (EPICERIE_LVL = v); // la ferme de métier (systems/ferme.js)

export const EPICERIE_NOTES = ['Épicé', 'Herbacé', 'Agrume', 'Boisé', 'Umami'];
export const EPICERIE_NOTE_COL = ['#d84a32', '#4ea854', '#f2b838', '#8c5e34', '#7e4ea8'];

export const EPICERIE_TERROIRS = {
    ferme: { id: 'ferme', name: 'Ferme et Verger', col: '#5a9e48' },
    champi: { id: 'champi', name: 'Champignonnière', col: '#8d5b3e' },
    ile: { id: 'ile', name: 'Île', col: '#28a0a8' },
    oasis: { id: 'oasis', name: 'Oasis', col: '#d49034' },
    nord: { id: 'nord', name: 'Grand Nord', col: '#4a80b4' },
    asie: { id: 'asie', name: 'Terres d’Asie', col: '#c44658' },
};
export const EPICERIE_TERROIR_IDS = Object.keys(EPICERIE_TERROIRS);

// Les 4 métiers de l'Épicerie fine
export const EPICERIE_KINDS = {
    spices: {
        id: 'spices',
        name: 'Épices',
        full: 'Mélange d’épices',
        time: 1440, // 24 min
        batch: 3,
        maxIngs: 3,
        baseMult: 1.55,
        bases: [
            { id: 'peppercorn', name: 'Base poivre noir', item: 'peppercorn', qty: 2, note: 0, col: '#4a3d36' },
            { id: 'espelette', name: 'Base Espelette', item: 'espelette', qty: 2, note: 0, col: '#c83a2b' },
            { id: 'cumin', name: 'Base cumin doré', item: 'cumin', qty: 2, note: 0, col: '#b88234' },
        ],
        vessels: ['spiceJar', 'spiceTin', 'spiceMill'],
        desc: 'Assemblez une base d’épices moulues avec 1 à 3 aromates de tous les terroirs.',
    },
    salts: {
        id: 'salts',
        name: 'Sels',
        full: 'Sel aromatisé',
        time: 1200, // 20 min
        batch: 3,
        maxIngs: 3,
        baseMult: 1.5,
        bases: [
            { id: 'guerande', name: 'Fleur de sel', coins: 220, note: 4, col: '#f2f0ea' },
            { id: 'smokedSalt', name: 'Sel fumé au hêtre', coins: 380, lvl: 50, note: 3, col: '#c8b89e' },
            { id: 'pinkSalt', name: 'Sel rose cristallin', coins: 520, lvl: 58, note: 2, col: '#f0b8b4' },
        ],
        vessels: ['saltPot', 'saltCrock', 'saltBox'],
        desc: 'Parfumez la fleur de sel, le sel fumé ou le sel rose avec herbes, agrumes, champignons ou épices.',
    },
    vinegars: {
        id: 'vinegars',
        name: 'Vinaigres',
        full: 'Vinaigre parfumé',
        time: 1920, // 32 min
        batch: 3,
        maxIngs: 3,
        baseMult: 1.65,
        bases: [
            { id: 'cider', name: 'Vinaigre de cidre', item: 'cider', qty: 1, note: 2, col: '#d89a38' },
            { id: 'redWine', name: 'Vinaigre de vin rouge', item: 'redWine', qty: 1, note: 3, col: '#7e1e2e' },
            { id: 'whiteWine', name: 'Vinaigre de vin blanc', item: 'whiteWine', qty: 1, note: 2, col: '#e8d888' },
            { id: 'rice', name: 'Vinaigre de riz', item: 'rice', qty: 2, note: 4, col: '#f2e8c8' },
        ],
        vessels: ['vinFlask', 'vinWax', 'vinCarafe'],
        desc: 'Faites macérer fruits, baies, fleurs ou champignons dans un vinaigre de terroir.',
    },
    oils: {
        id: 'oils',
        name: 'Huiles',
        full: 'Huile parfumée',
        time: 1800, // 30 min
        batch: 3,
        maxIngs: 3,
        baseMult: 1.65,
        bases: [
            { id: 'oliveOil', name: 'Huile d’olive vierge', item: 'oliveOil', qty: 1, note: 1, col: '#9ab03c' },
            { id: 'sunflowerOil', name: 'Huile de tournesol', item: 'sunflowerOil', qty: 1, note: 2, col: '#e8be3a' },
            { id: 'walnutOil', name: 'Huile de noix', item: 'walnutOil', qty: 1, note: 3, col: '#b07834' },
            { id: 'sesameOil', name: 'Huile de sésame', item: 'sesameOil', qty: 1, note: 4, col: '#c87e2c' },
        ],
        vessels: ['oilCruet', 'oilAmphora', 'oilJug'],
        desc: 'Infusez lentement une huile vierge avec truffe, cèpes, herbes, piments ou agrumes.',
    },
};
export const EPICERIE_KIND_IDS = ['spices', 'salts', 'vinegars', 'oils'];

export const EPICERIE_VESSELS = {
    spiceJar: { name: 'Pot à épices', kind: 'spices' },
    spiceTin: { name: 'Boîte fer-blanc', kind: 'spices' },
    spiceMill: { name: 'Moulin bois', kind: 'spices' },
    saltPot: { name: 'Pot en grès', kind: 'salts' },
    saltCrock: { name: 'Salin de verre', kind: 'salts' },
    saltBox: { name: 'Coffret saunier', kind: 'salts' },
    vinFlask: { name: 'Fiasque verre', kind: 'vinegars' },
    vinWax: { name: 'Bouteille cire', kind: 'vinegars' },
    vinCarafe: { name: 'Carafe fine', kind: 'vinegars' },
    oilCruet: { name: 'Huilier teinté', kind: 'oils' },
    oilAmphora: { name: 'Amphore huile', kind: 'oils' },
    oilJug: { name: 'Cruchon vernissé', kind: 'oils' },
};

// Ingrédients aromatiques autorisés : [id, terroir, note (0..4), couleur, quantités par lot]
// Notes : 0=Épicé, 1=Herbacé, 2=Agrume, 3=Boisé, 4=Umami
export const EPICERIE_INGS = {
    // Ferme & Verger
    garlic: { terroir: 'ferme', note: 0, col: '#f2ebe0', qty: 2 },
    shallot: { terroir: 'ferme', note: 4, col: '#b8766a', qty: 2 },
    onion: { terroir: 'ferme', note: 4, col: '#d8a862', qty: 2 },
    basil: { terroir: 'ferme', note: 1, col: '#4a9e44', qty: 2 },
    mint: { terroir: 'ferme', note: 1, col: '#5ec284', qty: 2 },
    thyme: { terroir: 'ferme', note: 1, col: '#6e8c4c', qty: 2 },
    espelette: { terroir: 'ferme', note: 0, col: '#c83428', qty: 1 },
    peppercorn: { terroir: 'ferme', note: 0, col: '#483c34', qty: 1 },
    mustard: { terroir: 'ferme', note: 0, col: '#d8a62e', qty: 1 },
    saffron: { terroir: 'ferme', note: 0, col: '#e85a24', qty: 1 },
    truffle: { terroir: 'ferme', note: 4, col: '#3e322c', qty: 1 },
    lavender: { terroir: 'ferme', note: 1, col: '#8e6ec2', qty: 2 },
    lemon: { terroir: 'ferme', note: 2, col: '#f4d43c', qty: 2 },
    orange: { terroir: 'ferme', note: 2, col: '#f28c2c', qty: 2 },
    raspberry: { terroir: 'ferme', note: 2, col: '#d4365c', qty: 2 },
    fig: { terroir: 'ferme', note: 3, col: '#7e3c68', qty: 2 },
    cherry: { terroir: 'ferme', note: 2, col: '#b82438', qty: 2 },
    honey: { terroir: 'ferme', note: 3, col: '#e8a628', qty: 1 },
    walnut: { terroir: 'ferme', note: 3, col: '#8c5e34', qty: 2 },
    hazelnut: { terroir: 'ferme', note: 3, col: '#a26e3c', qty: 2 },
    cinnamon: { terroir: 'ferme', note: 0, col: '#9c4e28', qty: 1 },
    nutmeg: { terroir: 'ferme', note: 3, col: '#8a5838', qty: 1 },
    ginger: { terroir: 'ferme', note: 0, col: '#d8b468', qty: 1 },
    turmeric: { terroir: 'ferme', note: 0, col: '#e49c1e', qty: 1 },
    // Champignonnière
    parisMush: { terroir: 'champi', note: 4, col: '#e2d8c8', qty: 2 },
    cepe: { terroir: 'champi', note: 4, col: '#8a5630', qty: 1 },
    morille: { terroir: 'champi', note: 4, col: '#684a34', qty: 1 },
    chanterelle: { terroir: 'champi', note: 3, col: '#e8a832', qty: 1 },
    trompette: { terroir: 'champi', note: 4, col: '#3c3638', qty: 1 },
    lionMane: { terroir: 'champi', note: 4, col: '#f4eee2', qty: 1 },
    reishi: { terroir: 'champi', note: 3, col: '#9a2c24', qty: 1 },
    // L'Île
    islandChili: { terroir: 'ile', note: 0, col: '#e02c22', qty: 1 },
    lime: { terroir: 'ile', note: 2, col: '#7ec844', qty: 2 },
    vanilla: { terroir: 'ile', note: 3, col: '#5c3c28', qty: 1 },
    cacao: { terroir: 'ile', note: 3, col: '#623a24', qty: 1 },
    coffee: { terroir: 'ile', note: 3, col: '#4a2e1e', qty: 1 },
    mango: { terroir: 'ile', note: 2, col: '#f4a830', qty: 1 },
    passionFruit: { terroir: 'ile', note: 2, col: '#9a366c', qty: 1 },
    // L'Oasis
    cumin: { terroir: 'oasis', note: 0, col: '#b88234', qty: 1 },
    sesame: { terroir: 'oasis', note: 3, col: '#e4cfa0', qty: 2 },
    harissa: { terroir: 'oasis', note: 0, col: '#c82820', qty: 1 },
    pomegranate: { terroir: 'oasis', note: 2, col: '#c2243c', qty: 1 },
    date: { terroir: 'oasis', note: 3, col: '#7e4222', qty: 2 },
    pistachio: { terroir: 'oasis', note: 1, col: '#84b44a', qty: 1 },
    // Le Grand Nord
    lingonberry: { terroir: 'nord', note: 2, col: '#c82436', qty: 2 },
    cloudberry: { terroir: 'nord', note: 2, col: '#f0a02c', qty: 1 },
    seaBuckthorn: { terroir: 'nord', note: 2, col: '#e87822', qty: 2 },
    spruce: { terroir: 'nord', note: 1, col: '#4a8e46', qty: 2 },
    juniper: { terroir: 'nord', note: 3, col: '#3a4c6e', qty: 2 },
    cardamom: { terroir: 'nord', note: 0, col: '#7ea25e', qty: 1 },
    birchSap: { terroir: 'nord', note: 3, col: '#d8e4dc', qty: 1 },
    // Les Terres d'Asie
    yuzu: { terroir: 'asie', note: 2, col: '#f2d030', qty: 1 },
    ume: { terroir: 'asie', note: 2, col: '#d87c8a', qty: 1 },
    kumquat: { terroir: 'asie', note: 2, col: '#f08624', qty: 2 },
    starAnise: { terroir: 'asie', note: 0, col: '#844624', qty: 1 },
    wasabi: { terroir: 'asie', note: 0, col: '#7ec44e', qty: 1 },
    shiitake: { terroir: 'asie', note: 4, col: '#724c32', qty: 1 },
    soy: { terroir: 'asie', note: 4, col: '#5a3a22', qty: 2 },
    tea: { terroir: 'asie', note: 1, col: '#4e7e42', qty: 2 },
    lotus: { terroir: 'asie', note: 3, col: '#e4d4c2', qty: 1 },
};
export const EPICERIE_ING_IDS = Object.keys(EPICERIE_INGS);

// Accords de notes harmonieux : chaque paire donne +1 bonus d'harmonie
export const EPICERIE_PAIRS = [
    [0, 2], // Épicé + Agrume
    [0, 3], // Épicé + Boisé
    [0, 4], // Épicé + Umami
    [1, 2], // Herbacé + Agrume
    [1, 4], // Herbacé + Umami
    [2, 3], // Agrume + Boisé
    [3, 4], // Boisé + Umami
];

// 24 Grands Classiques de l'Épicerie fine (6 par métier)
export const EPICERIE_CLASSICS = [
    // Mélanges d'épices (6)
    { id: 'quatreEpices', kind: 'spices', name: 'Quatre-épices de Mamie', need: ['cinnamon', 'nutmeg'] },
    { id: 'rasElHanout', kind: 'spices', name: 'Ras-el-hanout de l’Oasis', need: ['cumin', 'turmeric', 'ginger'] },
    { id: 'epicesBoreales', kind: 'spices', name: 'Épices boréales', need: ['juniper', 'cardamom', 'spruce'] },
    { id: 'cinqEpices', kind: 'spices', name: 'Cinq-épices d’Asie', need: ['starAnise', 'cinnamon', 'ginger'] },
    { id: 'rubDesBois', kind: 'spices', name: 'Rub forestier des bois', need: ['cepe', 'thyme', 'garlic'] },
    { id: 'melangeCreole', kind: 'spices', name: 'Mélange créole', need: ['islandChili', 'lime', 'vanilla'] },
    // Sels aromatisés (6)
    { id: 'selTruffe', kind: 'salts', name: 'Sel à la truffe noire', need: ['truffle'] },
    { id: 'selFou', kind: 'salts', name: 'Sel fou aux herbes', need: ['thyme', 'basil', 'espelette'] },
    { id: 'selYuzuSesame', kind: 'salts', name: 'Sel au yuzu et sésame', need: ['yuzu', 'sesame'] },
    { id: 'selForestier', kind: 'salts', name: 'Sel forestier aux cèpes', need: ['cepe', 'trompette'] },
    { id: 'selNordique', kind: 'salts', name: 'Sel nordique aux baies', need: ['lingonberry', 'juniper'] },
    { id: 'selWasabi', kind: 'salts', name: 'Sel au wasabi et citron vert', need: ['wasabi', 'lime'] },
    // Vinaigres parfumés (6)
    { id: 'vinFramboise', kind: 'vinegars', name: 'Vinaigre à la framboise', need: ['raspberry'] },
    { id: 'vinFigueMiel', kind: 'vinegars', name: 'Vinaigre figue et miel', need: ['fig', 'honey'] },
    { id: 'vinYuzuUme', kind: 'vinegars', name: 'Vinaigre yuzu et prune ume', need: ['yuzu', 'ume'] },
    { id: 'vinChicoutai', kind: 'vinegars', name: 'Vinaigre au chicoutai', need: ['cloudberry', 'birchSap'] },
    { id: 'vinGrenade', kind: 'vinegars', name: 'Vinaigre grenade et menthe', need: ['pomegranate', 'mint'] },
    { id: 'vinMorilles', kind: 'vinegars', name: 'Vinaigre aux morilles', need: ['morille', 'shallot'] },
    // Huiles parfumées (6)
    { id: 'huileTruffeCepe', kind: 'oils', name: 'Huile truffe et cèpe', need: ['truffle', 'cepe'] },
    { id: 'huileProvence', kind: 'oils', name: 'Huile provençale', need: ['garlic', 'thyme', 'basil'] },
    { id: 'huilePimentee', kind: 'oils', name: 'Huile pimentée des îles', need: ['islandChili', 'espelette', 'garlic'] },
    { id: 'huileYuzuGing', kind: 'oils', name: 'Huile yuzu et gingembre', need: ['yuzu', 'ginger'] },
    { id: 'huileBoreale', kind: 'oils', name: 'Huile boréale à l’épicéa', need: ['spruce', 'seaBuckthorn'] },
    { id: 'huileOrient', kind: 'oils', name: 'Huile d’Orient à l’harissa', need: ['harissa', 'cumin', 'lemon'] },
];

// Carnet de l'Épicier : paliers de récompenses
export const EPICERIE_CARNET = {
    steps: [4, 8, 12, 16, 20, 24],
    ribbonAt: 16, // +1 Ruban de prestige (unique)
    coins: n => Math.round(n * 2200),
    renom: n => Math.max(1, Math.floor(n / 4)),
};

export const EPICERIE_DEMAND = { half: 3600, drop: 0.04, floor: 0.65 };

// Préférences de métiers des villageois (pour les commandes du Comptoir & les cadeaux)
export const EPICERIE_VILLAGERS = ['gaston', 'paul', 'odette', 'lucie', 'yasmine', 'tuomas', 'ingrid', 'mei', 'kenji', 'marcel', 'idris', 'tiago'];
export const EPICERIE_PREFS = {
    gaston: 'spices',
    paul: 'salts',
    odette: 'vinegars',
    lucie: 'oils',
    yasmine: 'spices',
    tuomas: 'salts',
    ingrid: 'vinegars',
    mei: 'oils',
    kenji: 'spices',
    marcel: 'salts',
    idris: 'oils',
    tiago: 'vinegars',
};
