// Beuh, le jeu caché sous l'auberge : tout ce qui se règle. Une partie à part, dans state.beuh.
// Les durées sont en secondes, les prix en liquide sauf « clean » (argent propre).
export const BEUH = {
    lvl: 100, // niveau de Meuh où la trappe répond
    knocks: 4,
    knockGap: 2500, // ms entre deux appuis
    maxRep: 10,
    cash: 60,
    basePots: 4,
    maxPots: 12,
    wetFor: 120, // un arrosage
    dryRate: 0.4, // un plant qui a soif pousse encore, lentement
    dryTime: 40, // un lot au séchoir
    dryMax: 12,
    mixTime: 25,
    mixMax: 3, // ingrédients
    offerLife: 300,
    offerEvery: [18, 40],
    raidWarn: 45,
    raidAfter: 35, // pression après une descente
    raidTake: 0.6,
    raidCash: 0.3,
    briber: { gain: 25, wait: 240 },
    patrolEvery: [240, 420],
    patrolFor: 60,
    offline: 12 * 3600, // au plus, ce qui se rattrape en revenant
};

// ce qu'il faut d'expérience pour passer de r à r + 1
export const beuhNeed = r => Math.round((60 * Math.pow(r, 1.7)) / 5) * 5;

export const STRAINS = {
    verte: { id: 'verte', name: 'Verte', rep: 1, seed: 5, grow: 60, yield: [2, 3], price: 20, fx: 'calme', icon: ['ui', 'bhVerte'], plant: 'V' },
    violette: { id: 'violette', name: 'Violette', rep: 3, seed: 14, grow: 150, yield: [2, 4], price: 46, fx: 'flotte', icon: ['ui', 'bhViolette'], plant: 'P' },
    doree: { id: 'doree', name: 'Dorée', rep: 6, seed: 32, grow: 300, yield: [3, 5], price: 88, fx: 'courage', icon: ['ui', 'bhDoree'], plant: 'D' },
};

// les effets : ce que vaut chacun en plus du prix de l'herbe
export const EFFECTS = {
    calme: { name: 'Calme', k: 0.05 },
    creux: { name: 'Petit creux', k: 0.12 },
    sieste: { name: 'Sieste', k: 0.12 },
    menthe: { name: 'Haleine fraîche', k: 0.12 },
    courage: { name: 'Courage', k: 0.16 },
    grave: { name: 'Voix grave', k: 0.18 },
    chevre: { name: 'Rire de chèvre', k: 0.22 },
    moustache: { name: 'Moustache qui pousse', k: 0.26 },
    danse: { name: 'Danse tout seul', k: 0.28 },
    flotte: { name: 'Flotte un peu', k: 0.3 },
    vache: { name: 'Voit des vaches', k: 0.36 },
    genie: { name: 'Se croit génial', k: 0.42 },
    fluo: { name: 'Brille dans le noir', k: 0.5 },
    meuh: { name: 'Parle en meuh', k: 0.65 },
};

// add : l'effet apporté ; turn : ce qu'il change dans les effets déjà là. L'ordre compte.
export const INGREDIENTS = {
    honey: { id: 'honey', name: 'Miel', rep: 1, cost: 2, add: 'moustache', turn: { flotte: 'vache' } },
    milk: { id: 'milk', name: 'Lait', rep: 1, cost: 2, add: 'creux', turn: { calme: 'sieste', chevre: 'meuh' } },
    islandChili: { id: 'islandChili', name: 'Piment', rep: 2, cost: 4, add: 'chevre', turn: { creux: 'danse' } },
    mint: { id: 'mint', name: 'Menthe', rep: 3, cost: 4, add: 'menthe', turn: { danse: 'flotte', vache: 'fluo' } },
    coffee: { id: 'coffee', name: 'Café', rep: 4, cost: 6, add: 'danse', turn: { sieste: 'genie', calme: 'courage' } },
    cheese: { id: 'cheese', name: 'Fromage', rep: 5, cost: 7, add: 'grave', turn: { moustache: 'genie' } },
    egg: { id: 'egg', name: 'Œuf', rep: 7, cost: 9, add: 'courage', turn: { creux: 'grave', grave: 'danse' } },
    parisMush: { id: 'parisMush', name: 'Champignon', rep: 8, cost: 11, add: 'flotte', turn: { menthe: 'fluo', courage: 'vache' } },
};
export const FX_MAX = 4;

// des noms tout faits, tirés de la recette ; on peut toujours écrire le sien
export const MIX_NAMES = {
    a: [
        'La Meuhgique',
        'La Mamie',
        'La Sournoise',
        'La Clandestine',
        'La Grange',
        'La Biscotte',
        'La Comète',
        'La Brouette',
        'La Marquise',
        'La Fanfare',
        'La Limace',
        'La Tornade',
    ],
    b: [
        'du dimanche',
        'de minuit',
        'du caveau',
        'sans fond',
        'des voisins',
        'du canton',
        'à ressort',
        'du lavoir',
        'en sabots',
        'de la gare',
        'numéro 7',
        'du curé',
    ],
};

export const CLIENTS = [
    {
        id: 'dede',
        name: 'Dédé',
        look: 'h47400540a371',
        kind: 'habitué',
        rep: 1,
        soft: 1.1,
        love: 'creux',
        say: ['T’aurais {n} {x} ? Je file {p}.', 'Comme d’habitude, {n} {x}. {p}, ça va ?'],
    },
    {
        id: 'mireille',
        name: 'Mireille',
        look: 'h687004700a94',
        kind: 'timide',
        rep: 1,
        soft: 1.25,
        love: 'calme',
        say: ['Un ami m’a parlé de vous… {n} {x}, pour {p} ?', 'C’est pour mon dos. {n} {x} ?'],
    },
    {
        id: 'kiki',
        name: 'Kiki',
        look: 'h0c1060700370',
        kind: 'pressé',
        rep: 1,
        soft: 1.15,
        love: 'danse',
        say: ['Vite vite, {n} {x}, {p}, je suis en bas.', '{n} {x} avant le bus ? {p} !'],
    },
    {
        id: 'sol',
        name: 'Sol',
        look: 'h54b516106a33',
        kind: 'musicienne',
        rep: 2,
        soft: 1.12,
        love: 'flotte',
        say: ['On joue ce soir. {n} {x} pour le groupe, {p}.', 'Il me faut de l’inspiration : {n} {x}.'],
    },
    {
        id: 'comtesse',
        name: 'La Comtesse',
        look: 'h725021533760',
        kind: 'exigeante',
        rep: 3,
        soft: 0.95,
        love: 'genie',
        say: ['{n} {x}. Et pas de la poussière.', 'Mon chauffeur attend. {n} {x}, {p}.'],
    },
    {
        id: 'barnabe',
        name: 'Barnabé',
        look: 'h068339600790',
        kind: 'philosophe',
        rep: 4,
        soft: 1.18,
        love: 'vache',
        say: ['L’univers me réclame {n} {x}.', 'J’ai rêvé de {n} {x}. Un signe, à {p}.'],
    },
    {
        id: 'nour',
        name: 'Nour',
        look: 'h551038752257',
        kind: 'collectionneuse',
        rep: 5,
        soft: 1.05,
        love: 'fluo',
        say: ['Je prends {n} {x} pour ma vitrine. {p}.', 'Rien de banal, j’espère. {n} {x} ?'],
    },
    {
        id: 'gus',
        name: 'Le grand Gus',
        look: 'h96b848876134',
        kind: 'gros client',
        rep: 7,
        soft: 1,
        love: 'meuh',
        big: true,
        say: ['La fête est samedi. {n} {x}, {p}.', 'Je prends tout : {n} {x}.'],
    },
];

export const FACADES = {
    laverie: { id: 'laverie', name: 'La laverie', icon: ['ui', 'shop'], rep: 2, cost: 350, rate: 45, cap: 900, sub: 'Le linge tourne, les billets aussi' },
    friterie: {
        id: 'friterie',
        name: 'La friterie',
        icon: ['machine', 'counter'],
        rep: 5,
        clean: 1600,
        rate: 130,
        cap: 3500,
        sub: 'Beaucoup de monnaie, peu de questions',
    },
    boite: {
        id: 'boite',
        name: 'La boîte de nuit',
        icon: ['item', 'champagne'],
        rep: 8,
        clean: 7500,
        rate: 380,
        cap: 12000,
        sub: 'Le videur ne parle à personne',
    },
};
export const WASH_CUT = 0.1; // ce que garde la façade

// améliorations : lvl n → n + 1
export const UPS = {
    lampes: {
        id: 'lampes',
        name: 'Lampes',
        icon: ['ui', 'bhLampe'],
        tab: 'plants',
        costs: [90, 320, 1100, 3600],
        text: n => `Les plants poussent ${n * 15} % plus vite`,
        zero: 'Des ampoules de récupération',
    },
    aeration: {
        id: 'aeration',
        name: 'Aération',
        icon: ['ui', 'bhVentil'],
        tab: 'plants',
        costs: [110, 380, 1300, 4200],
        text: n => `L’odeur des plants mûrs baisse de ${n * 20} %`,
        zero: 'Les plants mûrs sentent fort',
    },
    claies: {
        id: 'claies',
        name: 'Claies',
        icon: ['ui', 'bhVerte'],
        tab: 'sechoir',
        costs: [80, 420, 1700],
        text: n => `${n + 1} lots sèchent en même temps`,
        zero: 'Un seul lot à la fois',
    },
    planque: {
        id: 'planque',
        name: 'Rayonnages',
        icon: ['item', 'plank'],
        tab: 'planque',
        costs: [70, 260, 900, 3000],
        text: n => `${beuhCap(n)} pochons au plus`,
        zero: '40 pochons au plus',
    },
    cachette: {
        id: 'cachette',
        name: 'Double cloison',
        icon: ['ui', 'bhPorte'],
        tab: 'planque',
        costs: [120, 500, 1800, 5200],
        text: n => `${beuhHide(n)} pochons cachés pendant une descente`,
        zero: '10 pochons cachés pendant une descente',
    },
    coffre: {
        id: 'coffre',
        name: 'Coffre',
        icon: ['ui', 'bhCoffre'],
        tab: 'planque',
        costs: [150, 700, 2600, 9000],
        text: n => `Jusqu’à ${beuhSafe(n).toLocaleString('fr-FR')} en liquide sans attirer l’attention`,
        zero: 'Au-delà de 600 en liquide, la pression monte',
    },
    melangeur: {
        id: 'melangeur',
        name: 'Grand mélangeur',
        icon: ['ui', 'bhMelange'],
        tab: 'mix',
        costs: [200, 900, 3200],
        text: n => `${beuhMixer(n)} pochons par tournée`,
        zero: '10 pochons par tournée',
    },
};
export const beuhCap = n => [40, 80, 150, 280, 500][n];
export const beuhHide = n => [10, 20, 40, 80, 150][n];
export const beuhSafe = n => [600, 2000, 7000, 25000, 90000][n];
export const beuhMixer = n => [10, 20, 40, 80][n];

export const CREW = {
    momo: { id: 'momo', name: 'Momo', look: 'h8j3444760c84', job: 'Jardinier', rep: 3, clean: 250, wage: 6, text: 'Arrose les plants qui ont soif' },
    nine: { id: 'nine', name: 'Nine', look: 'h2i1006800c70', job: 'Guetteuse', rep: 4, clean: 500, wage: 10, text: 'La pression monte 30 % moins vite' },
    titi: {
        id: 'titi',
        name: 'Titi',
        look: 'h6d544810a8a0',
        job: 'Revendeur',
        rep: 6,
        clean: 1400,
        wage: 0,
        text: 'Vend un pochon toutes les 40 secondes et garde 30 %',
    },
};
export const DEALER = { every: 40, cut: 0.3 };

// la ligne d'objectif en haut de la cave, dans l'ordre
export const GOALS = [
    { id: 'plant', text: 'Plantez une graine dans un pot', go: 'cave/plants', xp: 5 },
    { id: 'cut', text: 'Arrosez, attendez, puis coupez un plant mûr', go: 'cave/plants', xp: 8 },
    { id: 'dry', text: 'Mettez votre récolte au séchoir', go: 'cave/sechoir', xp: 8 },
    { id: 'sell', text: 'Livrez un premier client', go: 'quartier/clients', xp: 10 },
    { id: 'nego', text: 'Négociez un prix à la hausse', go: 'quartier/clients', xp: 12 },
    { id: 'mix', text: 'Inventez un mélange au labo', go: 'labo/mix', xp: 20 },
    { id: 'pots', text: 'Installez un cinquième pot', go: 'cave/plants', xp: 15 },
    { id: 'facade', text: 'Achetez la laverie', go: 'affaires/facades', xp: 30 },
    { id: 'wash', text: 'Blanchissez 500 en liquide', go: 'affaires/facades', xp: 40 },
    { id: 'crew', text: 'Embauchez quelqu’un', go: 'equipe', xp: 60 },
    { id: 'mix5', text: 'Inventez cinq mélanges', go: 'labo/mix', xp: 100 },
    { id: 'gare', text: 'Tenez toute la Gare', go: 'quartier/carte', xp: 300 },
];
