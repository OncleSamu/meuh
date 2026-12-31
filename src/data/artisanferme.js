// La ferme de l'artisan : ce qu'elle est seule à avoir. Les réparations du jour, l'établi (sur mesure), la boutique et sa vitrine,
// et la grande horloge du village. La ferme entière et les autres métiers n'en voient rien.

export const AF = { repare: 6, etabli: 10, horloge: 30, boutique: 40, eleve: 56, ensemble: 68, salon: 75, atelier: 85 };

// ---------------- les cinq savoir-faire ----------------
// lvl : le niveau où l'établi l'accueille ; repare : celui de ses objets cassés, et ce que prend une réparation
export const AF_MAINS = {
    bois: { name: 'Le bois', lvl: 10, icon: ['item', 'plank'], repare: 6, cost: { plank: 1 } },
    etoffe: { name: 'L’étoffe', lvl: 17, icon: ['item', 'cloth'], repare: 12, cost: { cottonFabric: 1 } },
    metal: { name: 'Le métal', lvl: 24, icon: ['item', 'ironIngot'], repare: 11, cost: { nail: 2 } },
    terre: { name: 'La terre', lvl: 34, icon: ['item', 'clayBowl'], repare: 6, cost: { stone: 6 } },
    joyau: { name: 'Le joyau', lvl: 50, icon: ['item', 'amethystRing'], repare: 32, cost: { silverIngot: 1 } },
};
export const AF_RANGS = [
    { pts: 0, name: 'Débutant' },
    { pts: 4, name: 'Apprenti' },
    { pts: 12, name: 'Ouvrier' },
    { pts: 24, name: 'Compagnon' },
    { pts: 40, name: 'Maître' },
    { pts: 65, name: 'Grand maître' },
];

// ---------------- les réparations : trois objets devant la porte chaque jour, un seul à prendre ----------------
export const AF_REPARE = { choix: 3, pts: 2, ami: 3, merci: 7 }; // tous les sept objets, une pierre en remerciement
export const AF_CASSES = [
    { id: 'chaise', main: 'bois', who: 'odette', name: 'La chaise de Mamie', text: 'Un pied s’est fendu. C’est sa place depuis quarante ans.' },
    { id: 'luge', main: 'bois', who: 'lucie', name: 'La luge de Lucie', text: 'Un patin a lâché dans la dernière descente.' },
    { id: 'manche', main: 'bois', who: 'gaspard', name: 'Le manche de hache', text: 'Gaspard a tapé trop fort, comme d’habitude.' },
    { id: 'nichoir', main: 'bois', who: 'odile', name: 'Le nichoir du verger', text: 'Le toit prend l’eau, et les mésanges attendent.' },
    { id: 'vaseRose', main: 'terre', who: 'rose', name: 'Le vase bleu', text: 'Trois morceaux, tous retrouvés. Il manque la main pour les recoller.' },
    { id: 'terrine', main: 'terre', who: 'gaston', name: 'La terrine de l’auberge', text: 'Le couvercle a sauté du four. La recette, elle, va bien.' },
    { id: 'tirelire', main: 'terre', who: 'lucie', name: 'La tirelire', text: 'Cassée exprès, puis regrettée aussitôt.' },
    { id: 'carreau', main: 'terre', who: 'ines', name: 'Le carreau du four', text: 'Inès ne peut plus cuire tant qu’il est fendu.' },
    { id: 'balance', main: 'metal', who: 'paul', name: 'La balance de l’épicerie', text: 'Elle pèse trop lourd. Les clients ont remarqué.' },
    { id: 'hamecon', main: 'metal', who: 'marcel', name: 'Le moulinet de Marcel', text: 'Il grince si fort que les poissons s’en vont.' },
    { id: 'ferrure', main: 'metal', who: 'jules', name: 'Le soufflet de la forge', text: 'Une charnière cassée, chez un forgeron. Il n’ose pas le dire.' },
    { id: 'reveil', main: 'metal', who: 'gaston', name: 'Le réveil de Gaston', text: 'Il sonne à trois heures. Le pain, c’est à cinq.' },
    { id: 'tablier', main: 'etoffe', who: 'gaston', name: 'Le tablier du chef', text: 'Une poche arrachée par la porte du four.' },
    { id: 'rideau', main: 'etoffe', who: 'lucie', name: 'Le rideau du théâtre', text: 'L’école joue samedi, et il reste un trou au milieu.' },
    { id: 'filet', main: 'etoffe', who: 'marcel', name: 'Le vieux ciré', text: 'Il fuit aux deux coudes. Il a pourtant vu pire.' },
    { id: 'nappe', main: 'etoffe', who: 'odette', name: 'La nappe des dimanches', text: 'Une brûlure de bougie, le soir de la fête.' },
    { id: 'medaillon', main: 'joyau', who: 'odette', name: 'Le médaillon', text: 'Le fermoir ne tient plus. La photo est restée dedans.' },
    { id: 'alliance', main: 'joyau', who: 'paul', name: 'L’alliance trop étroite', text: 'Trente ans de bons repas. Il faut l’élargir un peu.' },
    { id: 'broche', main: 'joyau', who: 'rose', name: 'La broche en fleur', text: 'Il manque un pétale, tombé quelque part au marché.' },
    { id: 'gousset', main: 'joyau', who: 'jules', name: 'La chaîne de montre', text: 'Un maillon a cédé pendant qu’il ferrait la jument.' },
];

// ---------------- l'établi : une forme, une matière, une finition ----------------
// dit : ce que le client en dit, sans la nommer
export const AF_FORMES = {
    tabouret: { main: 'bois', name: 'Tabouret', work: 150, dit: 'de quoi s’asseoir près du feu' },
    coffret: { main: 'bois', name: 'Coffret', work: 220, dit: 'de quoi ranger des lettres, avec un couvercle' },
    cheval: { main: 'bois', name: 'Cheval à bascule', work: 300, dit: 'un cadeau pour un enfant qui rêve d’un poney' },
    sac: { main: 'etoffe', name: 'Sac', work: 200, dit: 'de quoi rapporter le pain et les œufs du marché' },
    poupee: { main: 'etoffe', name: 'Poupée', work: 300, dit: 'quelqu’un à serrer fort pour s’endormir' },
    tapis: { main: 'etoffe', name: 'Tapis', work: 420, dit: 'une chose à poser au pied du lit, pour les matins froids' },
    bougeoir: { main: 'metal', name: 'Bougeoir', work: 300, dit: 'de quoi tenir une flamme au milieu de la table' },
    cloche: { main: 'metal', name: 'Cloche', work: 420, dit: 'de quoi appeler tout le monde à l’heure du repas' },
    musique: { main: 'metal', name: 'Boîte à musique', work: 650, dit: 'une petite chose à remonter, qui chante toute seule' },
    pichet: { main: 'terre', name: 'Pichet', work: 450, dit: 'de quoi servir l’eau fraîche à table' },
    theiere: { main: 'terre', name: 'Théière', work: 600, dit: 'de quoi recevoir l’après-midi, quand l’eau a chanté' },
    poule: { main: 'terre', name: 'Poule de cheminée', work: 750, dit: 'une bête qui ne mange rien, à poser sur la cheminée' },
    bague: { main: 'joyau', name: 'Bague', work: 900, dit: 'de quoi faire une demande, un genou à terre' },
    collier: { main: 'joyau', name: 'Collier', work: 1200, dit: 'une chose qui se porte autour du cou' },
    diademe: { main: 'joyau', name: 'Diadème', work: 1600, dit: 'une chose à poser dans les cheveux d’une mariée' },
};
// col : clair, moyen, foncé
const M = (main, name, lvl, need, dit, col, nom) => ({ main, name, lvl, need, dit, col, nom: nom || `en ${name.toLowerCase()}` });
export const AF_MATIERES = {
    sapin: M('bois', 'Sapin', 10, { plank: 3 }, 'dans un bois clair', ['#f6d9a0', '#e3b871', '#b98743']),
    chene: M('bois', 'Chêne', 16, { solidOak: 2 }, 'dans un bois brun et lourd, qui dure cent ans', ['#b98a55', '#8f6234', '#5f3d1c']),
    merisier: M('bois', 'Merisier', 22, { hardwood: 8, resin: 2 }, 'dans un bois aux reflets rouges', ['#dd8a5e', '#b85c3a', '#7e3520']),
    coton: M('etoffe', 'Coton', 17, { cottonFabric: 2 }, 'dans un tissu blanc et léger', ['#ffffff', '#efece2', '#c3bdab']),
    lin: M('etoffe', 'Lin', 17, { linen: 3 }, 'dans une toile couleur de paille', ['#efdca8', '#d8bd7c', '#a68a4c']),
    laine: M('etoffe', 'Laine', 20, { cloth: 3 }, 'dans une étoffe épaisse, rouge comme une baie', ['#e88474', '#c8503f', '#8c2f26']),
    mohair: M('etoffe', 'Mohair', 44, { mohairYarn: 2 }, 'dans l’étoffe la plus douce, couleur de lavande', ['#d9c5ee', '#b195d4', '#7c5fa6']),
    fer: M('metal', 'Fer', 24, { ironIngot: 4 }, 'dans un métal sombre et solide', ['#a3aab4', '#6f7883', '#454d57']),
    cuivre: M('metal', 'Cuivre', 24, { copperIngot: 4 }, 'dans un métal roux', ['#f4b088', '#d27a4a', '#96492a']),
    argent: M('metal', 'Argent', 36, { silverIngot: 3 }, 'dans un métal blanc qui brille', ['#ffffff', '#d5dde5', '#95a2b0']),
    brique: M('terre', 'Terre cuite', 34, { stone: 15 }, 'dans une terre couleur de brique', ['#eba272', '#cc6e40', '#8f4323']),
    gres: M('terre', 'Grès', 34, { stone: 12, cutStone: 6 }, 'd’un gris bleu, comme un galet', ['#b4c6d2', '#829bac', '#546c7e']),
    porcelaine: M('terre', 'Porcelaine', 46, { stone: 10, quartz: 2 }, 'si blanche et si fine que la lumière passe au travers', [
        '#ffffff',
        '#f3f6f8',
        '#bccad6',
    ]),
    amethyste: M('joyau', 'Améthyste', 50, { amethyst: 2, silverIngot: 2 }, 'avec une pierre violette', ['#d9a8f4', '#a35fd0', '#6b3496'], 'à l’améthyste'),
    saphir: M(
        'joyau',
        'Saphir',
        50,
        { sapphire: 1, silverIngot: 2 },
        'avec une pierre bleue comme l’eau profonde',
        ['#8fc4f8', '#3a7fd6', '#1f4f96'],
        'au saphir',
    ),
    rubis: M('joyau', 'Rubis', 56, { ruby: 1, goldIngot: 2 }, 'avec une pierre rouge comme une cerise', ['#ff9a94', '#dd3346', '#961a2c'], 'au rubis'),
    emeraude: M(
        'joyau',
        'Émeraude',
        62,
        { emerald: 1, goldIngot: 2 },
        'avec une pierre verte comme une feuille',
        ['#9be8b4', '#2fae66', '#186e3e'],
        'à l’émeraude',
    ),
};
export const AF_FINITIONS = {
    simple: { name: 'Simple', lvl: 10, need: {}, dit: 'Tout simple, sans rien ajouter.', nom: '' },
    verni: { name: 'Vernis', lvl: 10, need: { resin: 3 }, dit: 'Et qui ne craigne pas l’eau.', nom: 'avec vernis', pas: ['joyau'] },
    initiales: { name: 'Initiales', lvl: 20, need: { tools: 1 }, dit: 'Avec un petit mot de la main de l’artisan : deux lettres.', nom: 'à initiales' },
    fleurs: { name: 'Fleurs', lvl: 28, need: { paint: 1 }, dit: 'Et de la couleur, comme un jardin.', nom: 'à fleurs', pas: ['joyau'] },
    or: { name: 'Filet d’or', lvl: 62, need: { goldIngot: 1 }, dit: 'Et de l’or : c’est pour un grand jour.', nom: 'au filet d’or' },
};
// soin : ce qui s'ajoute au savoir-faire (10 points par rang) ; deux étoiles à 55, trois à 85
export const AF_SOINS = {
    vite: { name: 'Vite fait', time: 3600, pts: 10, text: 'Une heure. Une main très sûre y gagne deux étoiles.' },
    soin: { name: 'Avec soin', time: 14400, pts: 35, text: 'Quatre heures. Le bon rythme pour une commande.' },
    patience: { name: 'Patiemment', time: 36000, pts: 50, text: 'Dix heures. Le plus beau que vous sachiez faire.' },
};
export const AF_ETOILES = [0, 55, 85];
export const AF_ETABLI = {
    prix: [0, 25000, 150000], // le premier établi est offert
    etoile: [1, 1.4, 2], // ce que vaut une pièce selon ses étoiles
    atelier: { coins: 400000, solidOak: 20, goldIngot: 12 },
};

// ---------------- les commandes sur mesure ----------------
export const AF_CLIENTS = {
    max: 3,
    every: 5400,
    juste: 2.2,
    presque: 1.3,
    who: ['odette', 'gaston', 'lucie', 'paul', 'rose', 'marcel', 'gaspard', 'odile', 'jules', 'ines'],
};

// ---------------- la boutique ----------------
export const AF_BOUTIQUE = { places: 4, every: 7200, base: 1.25, envie: 0.2, maison: 0.04 };
// l'accord d'une vitrine : au moins trois pièces
export const AF_ACCORDS = {
    tour: { name: 'Le tour des ateliers', plus: 0.3, text: 'quatre savoir-faire différents ou plus' },
    famille: { name: 'Une seule main', plus: 0.15, text: 'toutes les pièces d’un même savoir-faire' },
    finition: { name: 'Le même habit', plus: 0.2, text: 'la même finition partout, autre que simple' },
};

// ---------------- l'élève, l'ensemble, le salon ----------------
export const AF_ELEVE = { who: 'lucie', connu: 3, lot: 4, time: 57600, appris: 5 };
export const AF_ENSEMBLE = {
    every: 129600,
    paie: 2.8,
    who: [
        ['Le château', 'pour la chambre des invités'],
        ['Les jeunes mariés', 'pour leur première maison'],
        ['Le grand hôtel', 'pour son salon'],
        ['La mairie', 'pour la salle des mariages'],
        ['Le théâtre de la ville', 'pour un décor'],
        ['Une vieille dame', 'pour ses trois petits-enfants'],
    ],
};
export const AF_SALON = { rivals: 4, prize: [lvl => 25000 + lvl * 900, lvl => 12000 + lvl * 450, lvl => 6000 + lvl * 200] };

// ---------------- la grande horloge ----------------
// pieces : une pièce de l'établi par savoir-faire, avec ses étoiles au moins ; rate : ce que gagnent toutes les machines
export const AF_HORLOGE = [
    { lvl: 30, name: 'La place vide', text: 'Quatre pavés plus clairs, là où se dressait l’ancienne horloge. Les anciens en parlent encore.', rate: 0 },
    {
        lvl: 30,
        name: 'Le socle',
        text: 'De la pierre de votre carrière, taillée pour durer.',
        need: { stone: 80, cutStone: 20 },
        pieces: {},
        coins: 10000,
        rate: 2,
    },
    {
        lvl: 38,
        name: 'La caisse',
        text: 'Une maison de bois, haute comme deux hommes.',
        need: { solidOak: 10, nail: 20 },
        pieces: { bois: 2 },
        coins: 30000,
        rate: 4,
    },
    {
        lvl: 46,
        name: 'Les rouages',
        text: 'Tout tourne, rien ne sonne. C’est déjà beau.',
        need: { ironIngot: 15, copperIngot: 15 },
        pieces: { metal: 2 },
        coins: 60000,
        rate: 6,
    },
    {
        lvl: 54,
        name: 'Le cadran',
        text: 'Douze heures peintes à la main. Le village a enfin l’heure juste.',
        need: { quartz: 6, paint: 8 },
        pieces: { terre: 2 },
        coins: 110000,
        rate: 8,
    },
    {
        lvl: 64,
        name: 'Les rideaux',
        text: 'Derrière l’étoffe, un petit théâtre attend ses acteurs.',
        need: { cloth: 15, linen: 15 },
        pieces: { etoffe: 3 },
        coins: 180000,
        rate: 10,
    },
    {
        lvl: 72,
        name: 'Le ciel',
        text: 'La lune et ses étoiles, serties une par une.',
        need: { silverIngot: 15, sapphire: 3 },
        pieces: { joyau: 2 },
        coins: 280000,
        rate: 12,
    },
    {
        lvl: 80,
        name: 'Les lampes',
        text: 'Le soir, la place sent bon votre parfum.',
        need: { wax: 30, copperIngot: 20 },
        pieces: {},
        senteur: true,
        coins: 400000,
        rate: 14,
    },
    {
        lvl: 90,
        name: 'Les automates',
        text: 'À chaque heure, une vache et sa fermière font le tour du balcon.',
        need: { goldIngot: 15, mohairYarn: 6 },
        pieces: { bois: 3, etoffe: 3 },
        coins: 600000,
        rate: 17,
    },
    {
        lvl: 100,
        name: 'La grande horloge',
        text: 'Une pièce de chacun de vos ateliers, et toute la vallée qui lève la tête.',
        need: { goldenBell: 3, emerald: 3, ruby: 3 },
        pieces: { bois: 3, etoffe: 3, metal: 3, terre: 3, joyau: 3 },
        coins: 1000000,
        rate: 25,
    },
];
export const AF_CADEAU = 7; // jours : finie, l'horloge vaut à son artisan un présent du village chaque semaine
