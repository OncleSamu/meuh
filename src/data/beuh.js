// Beuh, le jeu caché sous l'auberge : tout ce qui se règle. Une partie à part, dans state.beuh.
// Les durées sont en secondes, les prix en liquide sauf « clean » (argent propre).
export const BEUH = {
    lvl: 100, // niveau de Meuh où la trappe répond
    knocks: 4,
    knockGap: 2500, // ms entre deux appuis
    maxRep: 20,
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
    portRep: 10, // le Port s'ouvre là, une fois la Gare tenue
    portCut: 0.25, // remise sur les caisses quand le Port est à vous
    rivalEvery: [260, 420],
    rivalFor: 90,
    rivalPrice: 0.75, // ce que paient les clients du Port pendant ce temps
    rivalTake: 3, // la part du Port perdue si personne ne livre
    dump: { n: 10, k: 0.4 }, // le grossiste prend par dix, à 40 % du prix
    offline: 12 * 3600, // au plus, ce qui se rattrape en revenant
};

// ce qu'il faut d'expérience pour passer de r à r + 1
// (au Port, les ventes sont bien plus grosses : la pente se raidit)
export const beuhNeed = r => Math.round((60 * Math.pow(r, 1.7) * (r < 10 ? 1 : 1.7 * Math.pow(1.17, r - 9))) / 5) * 5;

export const STRAINS = {
    verte: { id: 'verte', name: 'Verte', rep: 1, seed: 5, grow: 60, yield: [2, 3], price: 20, fx: 'calme', icon: ['ui', 'bhVerte'], plant: 'V' },
    violette: { id: 'violette', name: 'Violette', rep: 3, seed: 14, grow: 150, yield: [2, 4], price: 46, fx: 'flotte', icon: ['ui', 'bhViolette'], plant: 'P' },
    doree: { id: 'doree', name: 'Dorée', rep: 6, seed: 32, grow: 300, yield: [3, 5], price: 88, fx: 'courage', icon: ['ui', 'bhDoree'], plant: 'D' },
};

// Le reste arrive par caisses entières, à trier dans la cave : rien ne se cultive ni ne se fabrique ici.
// time : le tri, en secondes ; n : pochons par caisse ; heat : à quel point une livraison se remarque
export const DRUGS = {
    hasch: {
        id: 'hasch',
        name: 'Haschich',
        of: 'de haschich',
        rep: 8,
        cost: 620,
        time: 120,
        n: 12,
        price: 130,
        heat: 1.1,
        fx: 'canape',
        icon: ['ui', 'bhHasch'],
    },
    champi: {
        id: 'champi',
        name: 'Champis',
        of: 'de champis',
        rep: 10,
        cost: 850,
        time: 160,
        n: 12,
        price: 175,
        heat: 1.1,
        fx: 'lutins',
        icon: ['ui', 'bhChampi'],
    },
    lsd: { id: 'lsd', name: 'LSD', of: 'de LSD', rep: 12, cost: 1500, time: 200, n: 14, price: 240, heat: 1.2, fx: 'couleurs', icon: ['ui', 'bhLsd'] },
    ecsta: {
        id: 'ecsta',
        name: 'Ecstasy',
        of: 'd’ecstasy',
        rep: 14,
        cost: 2300,
        time: 240,
        n: 16,
        price: 320,
        heat: 1.35,
        fx: 'calin',
        icon: ['ui', 'bhEcsta'],
    },
    coke: { id: 'coke', name: 'Cocaïne', of: 'de cocaïne', rep: 16, cost: 3400, time: 300, n: 16, price: 460, heat: 1.7, fx: 'bavard', icon: ['ui', 'bhCoke'] },
    meth: { id: 'meth', name: 'Meth', of: 'de meth', rep: 18, cost: 5200, time: 360, n: 18, price: 640, heat: 2.1, fx: 'menage', icon: ['ui', 'bhMeth'] },
};
// tout ce qui peut servir de base à un mélange
export const BASES = { ...STRAINS, ...DRUGS };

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
    canape: { name: 'Fait corps avec le canapé', k: 0.3 },
    dragon: { name: 'Haleine de dragon', k: 0.34 },
    lutins: { name: 'Parle aux lutins', k: 0.36 },
    calin: { name: 'Aime tout le monde', k: 0.38 },
    larmes: { name: 'Pleure de rire', k: 0.4 },
    couleurs: { name: 'Entend les couleurs', k: 0.42 },
    bavard: { name: 'Raconte sa vie', k: 0.42 },
    menage: { name: 'Range à trois heures', k: 0.44 },
    cochon: { name: 'Flaire comme un cochon', k: 0.48 },
    fluo: { name: 'Brille dans le noir', k: 0.5 },
    balcon: { name: 'Chante au balcon', k: 0.56 },
    meuh: { name: 'Parle en meuh', k: 0.65 },
};

// add : l'effet apporté ; turn : ce qu'il change dans les effets déjà là. L'ordre compte.
export const INGREDIENTS = {
    honey: { id: 'honey', name: 'Miel', rep: 1, cost: 2, add: 'moustache', turn: { flotte: 'vache' } },
    milk: { id: 'milk', name: 'Lait', rep: 1, cost: 2, add: 'creux', turn: { calme: 'sieste', chevre: 'meuh', lutins: 'meuh' } },
    islandChili: { id: 'islandChili', name: 'Piment', rep: 2, cost: 4, add: 'chevre', turn: { creux: 'danse' } },
    mint: { id: 'mint', name: 'Menthe', rep: 3, cost: 4, add: 'menthe', turn: { danse: 'flotte', vache: 'fluo' } },
    coffee: { id: 'coffee', name: 'Café', rep: 4, cost: 6, add: 'danse', turn: { sieste: 'genie', calme: 'courage', canape: 'menage' } },
    cheese: { id: 'cheese', name: 'Fromage', rep: 5, cost: 7, add: 'grave', turn: { moustache: 'genie' } },
    egg: { id: 'egg', name: 'Œuf', rep: 7, cost: 9, add: 'courage', turn: { creux: 'grave', grave: 'danse' } },
    parisMush: { id: 'parisMush', name: 'Champignon', rep: 8, cost: 11, add: 'flotte', turn: { menthe: 'fluo', courage: 'vache' } },
    garlic: { id: 'garlic', name: 'Ail', rep: 11, cost: 16, add: 'dragon', turn: { menthe: 'larmes', calin: 'larmes' } },
    mustard: { id: 'mustard', name: 'Moutarde', rep: 13, cost: 22, add: 'larmes', turn: { grave: 'balcon', couleurs: 'fluo' } },
    truffle: { id: 'truffle', name: 'Truffe', rep: 15, cost: 34, add: 'cochon', turn: { dragon: 'genie', vache: 'meuh' } },
    champagne: { id: 'champagne', name: 'Champagne', rep: 17, cost: 45, add: 'balcon', turn: { bavard: 'genie', cochon: 'meuh' } },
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
    {
        id: 'bosco',
        name: 'Le Bosco',
        look: 'h6d444840a870',
        kind: 'marin',
        zone: 'port',
        rep: 10,
        soft: 1.12,
        love: 'canape',
        say: ['On lève l’ancre demain. {n} {x}, {p}.', 'Pour l’équipage : {n} {x}.'],
    },
    {
        id: 'yann',
        name: 'Yann',
        look: 'h97480540a174',
        kind: 'pêcheur',
        zone: 'port',
        rep: 10,
        soft: 1.18,
        love: 'lutins',
        say: ['Ça ne mord pas ce matin. {n} {x} ?', '{n} {x} contre {p}, et je n’ai rien vu.'],
    },
    {
        id: 'maelle',
        name: 'Maëlle',
        look: 'h5510481028a0',
        kind: 'cuisinière de bord',
        zone: 'port',
        rep: 11,
        soft: 1.05,
        love: 'dragon',
        say: ['Le service est fini, enfin. {n} {x}, {p}.', '{n} {x}, et pas dans la soupe cette fois.'],
    },
    {
        id: 'amiral',
        name: 'L’Amiral',
        look: 'h6684391007a0',
        kind: 'retraité',
        zone: 'port',
        rep: 12,
        soft: 1.22,
        love: 'balcon',
        say: ['À mon signal : {n} {x}. {p}, rompez.', 'La mer me manque. {n} {x} ?'],
    },
    {
        id: 'suzon',
        name: 'Suzon',
        look: 'h657004700254',
        kind: 'danseuse',
        zone: 'port',
        rep: 14,
        soft: 1.08,
        love: 'calin',
        say: ['Le bal dure trois jours. {n} {x}, {p}.', 'Mes copines en veulent aussi : {n} {x}.'],
    },
    {
        id: 'baron',
        name: 'Le Baron',
        look: 'h8j3421733c60',
        kind: 'gros client',
        zone: 'port',
        rep: 16,
        soft: 0.96,
        love: 'meuh',
        big: true,
        say: ['Mon yacht repart à l’aube. {n} {x}, {p}.', '{n} {x}. Gardez la monnaie, il n’y en a pas.'],
    },
];

// les quartiers ; la bande de la Sardine tient le Port et ne se laisse pas faire
export const ZONES = {
    gare: { id: 'gare', name: 'La Gare', at: 'à la Gare', art: 'station' },
    port: { id: 'port', name: 'Le Port', at: 'au Port', art: 'lighthouse' },
};
export const RIVAL = { name: 'La Sardine', look: 'h525026536763' };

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
    conserverie: {
        id: 'conserverie',
        name: 'La conserverie',
        icon: ['item', 'sardine'],
        rep: 13,
        clean: 32000,
        rate: 1300,
        cap: 40000,
        sub: 'Des billets en boîte, à l’huile d’olive',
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
    tables: {
        id: 'tables',
        name: 'Tables de tri',
        icon: ['ui', 'bhCaisse'],
        tab: 'caisses',
        costs: [2500, 9000, 30000],
        text: n => `${n + 1} caisses se trient en même temps`,
        zero: 'Une seule caisse à la fois',
    },
    planque: {
        id: 'planque',
        name: 'Rayonnages',
        icon: ['item', 'plank'],
        tab: 'planque',
        costs: [70, 260, 900, 3000, 28000],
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
export const beuhCap = n => [40, 80, 150, 280, 500, 900][n];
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
        text: 'Vend un pochon toutes les 40 secondes à la Gare',
    },
    lulu: {
        id: 'lulu',
        name: 'Lulu',
        look: 'h07100040a371',
        job: 'Docker',
        rep: 13,
        clean: 9000,
        wage: 40,
        text: 'Range les caisses triées et recommande la même',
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
    { id: 'crate', text: 'Commandez une caisse', go: 'cave/caisses', xp: 120 },
    { id: 'port', text: 'Livrez un client du Port', go: 'quartier/clients', xp: 250 },
    { id: 'rival', text: 'Livrez au Port pendant que la Sardine casse les prix', go: 'quartier/clients', xp: 500 },
    { id: 'mix12', text: 'Inventez douze mélanges', go: 'labo/mix', xp: 900 },
    { id: 'docker', text: 'Embauchez Lulu, le docker', go: 'equipe', xp: 1200 },
    { id: 'tenir', text: 'Prenez tout le Port à la Sardine', go: 'quartier/carte', xp: 4000 },
];
