// 1.298 : ce que la ferme de l'arboriculteur est seule à avoir : la forme des arbres, le vieil arbre du verger,
// la cidrerie et les plants à livrer. La ferme entière et les autres métiers n'en voient rien.

export const ARBO = { forme: 20, arbre: 6, cidre: 40, clients: 48, plants: 50, coupe: 60, garde: 70, pressoir: 80 };

// ---------------- la forme d'un arbre : une seule à la fois, sur un arbre adulte ----------------
export const FORMES = {
    gobelet: { name: 'En gobelet', text: 'Le cœur ouvert au soleil : un fruit de plus, une fois sur cinq.', extra: 0.2 },
    palmette: { name: 'En palmette', text: 'À plat sur ses fils : plus de fruits argent et or.', quality: 0.12 },
    pleinvent: { name: 'En plein vent', text: 'Haut et libre : il vit 30 % plus longtemps.', life: 1.3 },
};
export const FORME_RESIN = 2; // la première forme est offerte ; en changer demande un peu de résine
// ceux qui ne se conduisent pas : palmes, lianes, cactus et conifères
export const SANS_FORME = ['banana', 'coconut', 'papaya', 'date', 'dragonfruit', 'pricklyPear', 'grape', 'kiwi', 'spruce', 'juniper', 'cembro'];

// ---------------- le vieil arbre ----------------
// un geste par jour ; le bon geste compte double
export const GESTES = {
    arroser: { name: 'Arroser', icon: ['ui', 'drop'] },
    nourrir: { name: 'Nourrir', icon: ['item', 'fertilizer'], cost: { fertilizer: 1 } },
    panser: { name: 'Panser', icon: ['item', 'resin'], cost: { resin: 1 } },
    couper: { name: 'Tailler', icon: ['ui', 'pruners'] },
};
export const MAUX = [
    ['arroser', 'Ses feuilles pendent, et la terre craque à son pied.'],
    ['nourrir', 'Ses feuilles sont pâles, comme s’il manquait de quelque chose.'],
    ['panser', 'Le vent a fendu son écorce. La sève coule.'],
    ['couper', 'Du bois mort lui fait de l’ombre.'],
    ['arroser', 'Il n’a pas plu sur ses racines depuis longtemps.'],
    ['nourrir', 'Il a beaucoup poussé, et la terre est maigre autour de lui.'],
    ['panser', 'Un pivert a laissé trois trous dans son tronc.'],
    ['couper', 'Deux branches se frottent et se blessent.'],
];
// chaque âge : son niveau, les soins et les cadeaux qu'il demande ; rate : ce que gagnent tous les arbres du verger
export const AGES = [
    { lvl: 6, name: 'La vieille souche', text: 'Personne ne sait qui l’a planté. Un bourgeon vient de sortir du bois mort.', rate: 0 },
    { lvl: 15, name: 'Le rejet', text: 'Une tige, quelques feuilles, et beaucoup d’envie.', soins: 4, need: { wood: 20, fertilizer: 5, apple: 20 }, coins: 1500, rate: 2 },
    { lvl: 25, name: 'Le baliveau', text: 'Il tient debout avec son tuteur.', soins: 8, need: { plank: 8, resin: 6, pear: 30 }, coins: 8000, rate: 4 },
    { lvl: 35, name: 'Le jeune pommier', text: 'Ses premières pommes. Odile en a gardé une.', soins: 10, need: { honey: 25, cherry: 40, stone: 30 }, coins: 25000, rate: 6 },
    { lvl: 45, name: 'Le pommier en fleurs', text: 'Au printemps, tout le village vient le voir.', soins: 12, need: { quince: 40, plum: 40, hardwood: 12 }, coins: 60000, rate: 8 },
    { lvl: 55, name: 'Le grand pommier', text: 'On a posé un banc à son ombre.', soins: 14, need: { walnut: 50, chestnut: 50, plank: 20 }, coins: 120000, rate: 10 },
    { lvl: 65, name: 'L’arbre aux oiseaux', text: 'Trois familles y ont fait leur nid.', soins: 16, need: { pomegranate: 60, papaya: 60, honey: 80 }, coins: 220000, rate: 12 },
    { lvl: 75, name: 'L’arbre aux lanternes', text: 'Le soir, le village y accroche ses lumières.', soins: 18, need: { cashew: 70, lychee: 70, wax: 40 }, coins: 360000, rate: 14 },
    { lvl: 85, name: 'Le doyen du pays', text: 'Il faut quatre personnes pour faire le tour du tronc.', soins: 20, need: { kaki: 80, citron: 80, hardwood: 60 }, coins: 550000, rate: 17 },
    { lvl: 100, name: 'L’arbre millénaire', text: 'Il était là avant la ferme, et il y sera encore après nous.', soins: 25, need: { apple: 200, pear: 200, cherry: 200, graftGold: 1 }, coins: 1000000, rate: 25 },
];
export const ARBRE_CADEAU = 7; // jours : à son dernier âge, il laisse un greffon rare chaque semaine

// ---------------- la cidrerie ----------------
// s : sucre, v : vivacité, c : corps ; base : un fruit à cidre (il en faut au moins deux caisses sur quatre)
const f = (s, v, c, col, base) => ({ s, v, c, col, ...(base ? { base: true } : {}) });
export const CIDRE_FRUITS = {
    apple: f(3, 2, 2, '#e8b23a', true),
    pear: f(4, 2, 1, '#ead77a', true),
    quince: f(1, 3, 5, '#e0a02c', true),
    crabapple: f(1, 4, 4, '#dd7a4a', true),
    nashi: f(4, 1, 1, '#efe0a0', true),
    cherry: f(3, 3, 1, '#d8485a'),
    lemon: f(0, 5, 1, '#f2e27a'),
    mirabelle: f(5, 1, 2, '#f2bf3a'),
    orange: f(3, 3, 0, '#f0a040'),
    apricot: f(3, 3, 1, '#f0a45c'),
    plum: f(3, 2, 4, '#9a5a8c'),
    peach: f(4, 1, 1, '#f4b48a'),
    grape: f(4, 2, 2, '#b46a9c'),
    fig: f(5, 0, 3, '#a8607a'),
    mandarin: f(4, 3, 0, '#f0983a'),
    pomegranate: f(2, 4, 4, '#c8324a'),
    mulberry: f(4, 1, 2, '#c89a9a'),
    kaki: f(4, 0, 4, '#e88a3a'),
    elderberry: f(2, 3, 4, '#7a3f6a'),
    rowan: f(0, 3, 5, '#d8683a'),
    aronia: f(1, 3, 5, '#6a3a6a'),
};
export const CIDRE = {
    crates: 4,
    crate: 10, // fruits par caisse
    bottles: 12,
    bigBottles: 18, // avec le grand pressoir
    barrels: [0, 40000, 90000, 180000], // le premier tonneau est offert
    demandHalf: 21600,
    demandPer: 0.02,
    demandFloor: 0.55,
    known: 1.15,
    pressoir: { coins: 400000, hardwood: 40, ironIngot: 20 },
};
// keep : la part du sucre qui reste ; aim : l'équilibre visé (sucre, vivacité, corps)
export const FERMENTS = {
    doux: { name: 'Doux', time: 10800, keep: 1, aim: [3.2, 2, 1.7], age: 0.2, days: 2, text: 'Trois heures : il garde tout le sucre des fruits.' },
    demi: { name: 'Demi-sec', time: 21600, keep: 0.65, aim: [2.1, 2.2, 2], age: 0.4, days: 4, text: 'Six heures : un tiers du sucre s’en va.' },
    brut: { name: 'Brut', time: 36000, keep: 0.3, aim: [0.8, 2.5, 2.8], age: 0.6, days: 6, text: 'Dix heures : il ne reste presque plus de sucre.' },
};
const V = (id, name, mix, ferm, hint) => ({ id, name, mix, ferm, hint });
export const CUVEES = [
    V('ferme', 'Le cidre de ferme', { apple: 3, pear: 1 }, 'demi', 'Trois caisses du plus vieux fruit du verger, une de sa cousine. Ni doux, ni sec.'),
    V('bouche', 'Le bouché du dimanche', { apple: 4 }, 'brut', 'Rien que des pommes, et beaucoup de patience.'),
    V('poire', 'Le poiré', { pear: 4 }, 'doux', 'Pas une seule pomme, et tout le sucre gardé.'),
    V('rose', 'Le rosé du verger', { apple: 3, cherry: 1 }, 'doux', 'Une caisse de petits fruits rouges suffit à le faire rougir. Il reste doux.'),
    V('coing', 'Le cidre aux coings', { apple: 2, quince: 2 }, 'brut', 'Moitié pommes, moitié un fruit jaune trop dur à croquer. Bien sec.'),
    V('or', 'La goutte d’or', { apple: 2, mirabelle: 2 }, 'doux', 'Autant de pommes que de petites prunes dorées. Doux comme un goûter.'),
    V('moisson', 'Le cidre des moissons', { apple: 2, pear: 1, apricot: 1 }, 'demi', 'Deux caisses de pommes, une de poires, une d’un fruit d’été orangé. Demi-sec.'),
    V('bucheron', 'Le cidre du bûcheron', { apple: 2, quince: 1, plum: 1 }, 'brut', 'Des pommes, du coing et de la quetsche, pour les longues journées. Sec.'),
    V('noel', 'Le poiré de Noël', { pear: 3, mandarin: 1 }, 'demi', 'Trois caisses de poires, et le fruit qu’on trouve au fond des souliers. Demi-sec.'),
    V('vendange', 'Le cidre des vendanges', { apple: 2, grape: 1, fig: 1 }, 'demi', 'Des pommes, avec les deux fruits qui mûrissent près de la treille. Demi-sec.'),
    V('grenat', 'Le grenat', { apple: 3, pomegranate: 1 }, 'brut', 'Trois caisses de pommes, une d’un fruit plein de rubis. Bien sec.'),
    V('sauvage', 'La petite pomme', { apple: 2, crabapple: 2 }, 'brut', 'La pomme et sa toute petite sœur, à parts égales. Bien sec.'),
    V('boreal', 'Le cidre du grand froid', { apple: 2, rowan: 1, elderberry: 1 }, 'demi', 'Des pommes et deux baies du Nord, une rouge, une noire. Demi-sec.'),
    V('lune', 'Le poiré de la lune', { pear: 2, nashi: 2 }, 'doux', 'La poire et sa sœur ronde venue d’Asie, à parts égales. Tout doux.'),
];
export const CUVEE_TIERS = [
    { n: 3, coins: 20000, graft: 'gold' },
    { n: 7, coins: 60000, graft: 'double' },
    { n: 11, coins: 150000, graft: 'eternal' },
    { n: CUVEES.length, coins: 400000, graft: 'eternal' },
];
// ce que demandent les clients : une fermentation, ou un caractère
export const ENVIES = [
    { id: 'doux', text: 'un cidre doux pour des crêpes' },
    { id: 'demi', text: 'un demi-sec pour l’apéritif' },
    { id: 'brut', text: 'un brut pour un repas de fête' },
    { id: 'poire', text: 'un poiré, pour changer des pommes' },
    { id: 'vif', text: 'un cidre vif, qui réveille' },
    { id: 'corps', text: 'un cidre qui a du corps, pour un ragoût' },
    { id: 'rouge', text: 'un cidre rosé, pour une belle table' },
];
export const CIDRE_CLIENTS = { max: 3, every: 5400, pay: 1.75, who: ['odile', 'rose', 'gaston', 'marcel', 'jules', 'lucie', 'paul', 'odette', 'victor', 'gaspard'] };
export const COUPE = {
    rivals: 4,
    prize: [
        { coins: lvl => 12000 + lvl * 600, graft: true },
        { coins: lvl => 6000 + lvl * 300 },
        { coins: lvl => 3000 + lvl * 150 },
    ],
};
export const GARDE = { lots: 3, max: 18 };

// ---------------- les plants à livrer ----------------
export const PLANTS = { max: 3, every: 10800, mats: [16, 16, 20, 25], pay: 20, graftEvery: 10 };
