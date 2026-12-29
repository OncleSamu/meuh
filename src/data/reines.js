// Les reines du rucher : une reine par rucher (la ferme et les quatre contrées), un caractère tiré au sort,
// un vœu à choisir, puis une fille à couronner. Aucun trait ne fait produire moins qu'un rucher sans reine.
export const REINES = {
    lvl: 21, // avec la ruche d'élevage
    days: 7, // jours de récolte d'un règne
    daughters: 3,
    nucs: 3, // ruchettes
    choices: 3, // reines proposées à un rucher qui n'en a pas
    gen3: 4, // à partir de cette génération, trois traits
    rareOwn: 1 / 40, // un trait rare quand le père vient d'un autre rucher
    rareWild: 1 / 12, // et quand il vient de la nature
    ripe: [0, 2 * 3600e3, 8 * 3600e3], // une ruche pleine laissée tranquille : argent, puis or
    treeMax: 60, // reines gardées dans l'arbre de famille
};

// r : trait rare
export const REINE_TRAITS = {
    travailleuse: { name: 'Travailleuse', text: 'Les pots se remplissent 20 % plus vite.' },
    econome: { name: 'Économe', text: 'Quatre pots de réserve en plus par ruche.' },
    patiente: { name: 'Patiente', text: 'Le miel mûrit deux fois plus vite.' },
    gourmande: { name: 'Gourmande', text: 'Les pots se remplissent 35 % plus vite, mais le miel ne mûrit pas.' },
    fidele: { name: 'Fidèle', text: 'Une fleur domine dès 40 %, au lieu de la moitié.' },
    curieuse: { name: 'Curieuse', text: 'Trois parcelles de la même fleur suffisent, au lieu de quatre.' },
    frileuse: { name: 'Frileuse', text: 'Les pots se remplissent 40 % plus vite en été.' },
    rustique: { name: 'Rustique', text: 'Au Grand Nord, travaille à mi-vitesse même sans poêle.', lands: ['nord'] },
    sobre: { name: 'Sobre', text: 'Boit deux fois moins à l’oasis, et travaille à mi-vitesse quand le bassin d’Asie est à sec.', lands: ['oasis', 'asie'] },
    batisseuse: { name: 'Bâtisseuse', text: 'Un peu de cire avec le miel : environ une pour huit pots.' },
    douce: { name: 'Douce', text: 'Un point d’amitié en plus pour un miel, ou un produit au miel, offert ou livré.' },
    feconde: { name: 'Féconde', text: 'Une fille de plus à la succession.' },
    royale: { name: 'Royale', text: 'De la gelée royale quand on récolte une ruche pleine : environ une pour 24 pots.', r: true },
    doree: { name: 'Dorée', text: 'Un pot sur quatre gagne un rang.', r: true },
    deuxfleurs: { name: 'Deux fleurs', text: 'Deux fleurs donnent leur nom en même temps, dès 30 % chacune.', r: true },
    lignee: { name: 'Grande lignée', text: 'Chaque fille reçoit deux de ses traits.', r: true },
};
export const REINE_COMMON = Object.keys(REINE_TRAITS).filter(k => !REINE_TRAITS[k].r);
export const REINE_RARE = Object.keys(REINE_TRAITS).filter(k => REINE_TRAITS[k].r);

export const REINE_FX = {
    travailleuse: 1.2,
    gourmande: 1.35,
    frileuse: 1.4,
    econome: 4,
    fidele: 0.4,
    curieuse: 3,
    deuxfleurs: 0.3,
    half: 0.5,
    wax: 8,
    jelly: 24,
    doree: 0.25,
};

export const REINE_LANDS = {
    farm: { name: 'La ferme', at: 'à la ferme', icon: ['ui', 'hive'] },
    island: { name: 'L’île', at: 'sur l’île', icon: ['ui', 'apiaryIsland'] },
    oasis: { name: 'L’oasis', at: 'à l’oasis', icon: ['ui', 'apiaryOasis'] },
    nord: { name: 'Le Grand Nord', at: 'au Grand Nord', icon: ['ui', 'apiaryNord'] },
    asie: { name: 'Les Terres d’Asie', at: 'aux Terres d’Asie', icon: ['ui', 'apiaryAsie'] },
};

// les vœux : t (0 simple, 1 corsé, 2 audacieux), n la cible, text avec {n} et {miel}
// ev : ce qui le fait avancer (voir voeuStep dans systems/reines.js) ; scale : la cible suit la taille du rucher
export const VOEUX = {
    pots: { t: 0, n: 30, scale: true, ev: 'pots', text: 'Récolter {n} pots de miel' },
    argent: { t: 0, n: 8, ev: 'silver', ripe: true, text: 'Récolter {n} pots d’argent ou mieux' },
    cadeau: { t: 0, n: 2, ev: 'gift', text: 'Offrir un miel ou un produit au miel à {n} villageois' },
    fleurs: { t: 0, n: 10, ev: 'flower', flower: true, text: 'Récolter {n} pots de miels de fleurs' },
    fleur: { t: 1, n: 20, ev: 'kind', flower: true, known: true, text: 'Récolter {n} pots de {miel}' },
    varies: { t: 1, n: 3, ev: 'variety', flower: true, text: 'Récolter {n} miels de fleurs différents' },
    livrer: { t: 1, n: 5, ev: 'deliver', text: 'Livrer {n} miels ou produits au miel dans les commandes' },
    pleines: { t: 1, n: 6, ev: 'full', ripe: true, text: 'Récolter {n} fois une ruche pleine' },
    or: { t: 2, n: 15, ev: 'gold', ripe: true, text: 'Récolter {n} pots d’or' },
    pur: { t: 2, n: 40, ev: 'streak', flower: true, text: 'Récolter {n} pots de miels de fleurs d’affilée, sans un seul toutes fleurs' },
    nouveau: { t: 2, n: 5, ev: 'kind', flower: true, fresh: true, text: 'Récolter {n} pots de {miel}, que vous n’avez jamais goûté' },
    foule: { t: 2, n: 120, scale: true, ev: 'pots', text: 'Récolter {n} pots de miel' },
};
export const VOEU_TIERS = [
    { name: 'Simple', wax: 3, gain: 'Des pièces et 3 cires' },
    { name: 'Corsé', gain: 'Une fille de plus à la succession' },
    { name: 'Audacieux', gain: 'Vous choisissez le trait que la mère transmet' },
];

export const REINE_NAMES = (
    'Clémence Églantine Capucine Aliénor Mélisande Hortensia Pervenche Joséphine Blanche Ysaure Apolline Anémone Violette Bérénice Garance Philippine Isaure Mirabelle Ombeline Marjolaine ' +
    'Victoire Rosemonde Aurore Céleste Dorothée Eugénie Flore Gisèle Honorine Iris Jacinthe Léontine Marguerite Noémie Olympe Pétronille Quitterie Rosalie Sidonie Théodora Ursuline Valentine ' +
    'Zélie Adélaïde Bertille Cunégonde Delphine Ernestine Faustine Guenièvre Hermine Irène Jeanne Louison Mathilde Ninon Ondine Perrine Régine Solène Tiphaine Véronique Wilhelmine Zéphyrine'
).split(' ');
