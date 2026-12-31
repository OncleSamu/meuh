// 1.10 : la pêche repensée. Trois coins de pêche, des appâts pour viser son poisson, des nasses qui
// pêchent seules, trois cannes, le carnet des records, les défis de Marcel et le concours du week-end.

// les coins de pêche : lvl (niveau) ou project (chantier fini) pour les ouvrir
import { lv80 } from './lv80.js';
import { NORD } from './nord.js';
import { ASIE } from './asie.js';
export const SPOTS = {
    bank: { name: 'La berge', lvl: 9, icon: 'spotBank', desc: 'Eau claire et peu profonde : gardons, ablettes, perches, truites.' },
    reeds: { name: 'Les roseaux', lvl: 11, icon: 'spotReeds', desc: 'Eau calme et herbes : carpes, tanches, anguilles la nuit, brochets.' },
    pier: {
        name: 'Le ponton',
        lvl: 9,
        project: 'pontoon',
        icon: 'spotPier',
        desc: 'L’eau profonde, là où l’étang rejoint la rivière : les gros poissons.',
        weight: 1.25,
    },
    // 1.33 : le lagon de l'île, ouvert avec l'île (niveau 38 et bac de Tiago réparé)
    lagoon: {
        name: 'Le lagon',
        lvl: lv80(38),
        project: 'ferry',
        icon: 'spotLagoon',
        desc: 'L’eau claire de l’île : poulpes, vivaneaux, mahi-mahi et, la nuit, des langoustes.',
        weight: 1.15,
    },
    // 1.187 : le fjord glacé du Grand Nord
    fjord: {
        name: 'Le fjord glacé',
        lvl: NORD.lvl,
        project: NORD.project,
        icon: 'spotFjord',
        desc: 'Eaux glacées du Grand Nord : ombles chevaliers, morues arctiques, flétans et crabes royaux.',
        weight: 1.3,
    },
    // 1.187 : la rivière de bambou des Terres d'Asie
    bambooRiver: {
        name: 'Rivière de bambou',
        lvl: ASIE.lvl,
        project: ASIE.project,
        icon: 'spotBamboo',
        desc: 'Eaux vives des Terres d’Asie : ayus, anguilles unagi, carpes koï et fugus impériaux.',
        weight: 1.35,
    },
};
export const SPOT_IDS = Object.keys(SPOTS);

// les appâts : un appât multiplie par BAIT_MULT les chances des poissons qu'il vise.
// have : 'worms' (la boîte à vers), 'flies' / 'nordBait' / 'asiaBait' (fabriquées) ou un produit de la grange
export const BAIT_MULT = 5;
export const BAITS = {
    worm: { name: 'Ver de terre', lvl: 9, have: 'worms', icon: ['ui', 'worm'], hint: 'Gardons, ablettes, perches, tanches, anguilles, lottes' },
    corn: { name: 'Maïs', lvl: 11, have: 'corn', icon: ['item', 'corn'], hint: 'Carpes, tanches et carpes koï' },
    fly: { name: 'Mouche', lvl: 13, have: 'flies', icon: ['ui', 'fly'], hint: 'Truites, saumons, lavarets, ombles chevaliers et ayus' },
    shrimp: {
        name: 'Crevette',
        lvl: lv80(38),
        project: 'ferry',
        have: 'shrimp',
        icon: ['item', 'shrimp'],
        hint: 'Poulpes, vivaneaux, mahi-mahi, langoustes, crabes royaux et fugus',
    },
    live: { name: 'Vif (une ablette)', lvl: 9, project: 'pontoon', have: 'bleak', icon: ['item', 'bleak'], hint: 'Brochets, sandres, silures, esturgeons et flétans' },
    nordBait: {
        name: 'Amorce boréale',
        lvl: NORD.lvl,
        project: NORD.project,
        have: 'nordBait',
        icon: ['ui', 'nordBait'],
        hint: 'Tous les poissons du fjord glacé (×5)',
    },
    asiaBait: {
        name: 'Boulette au lotus',
        lvl: ASIE.lvl,
        project: ASIE.project,
        have: 'asiaBait',
        icon: ['ui', 'asiaBait'],
        hint: 'Tous les poissons de la rivière de bambou (×5)',
    },
};

// la boîte à vers se remplit toute seule
export const WORMS = { every: 180000, max: 20, start: 10 };
// fabriquer des mouches : une plume et une pelote de laine donnent 4 mouches
export const FLY_CRAFT = { ing: { feather: 1, wool: 1 }, out: 4 };

// les cannes : zone de ferrage plus large, poissons plus lourds
export const RODS = [
    { name: 'Canne en bambou', lvl: 9, zone: 1, weight: 1 },
    { name: 'Canne en carbone', lvl: 14, zone: 1.25, weight: 1.08, cost: { coins: 2500, tools: 2 } },
    { name: 'Canne de compétition', lvl: 20, zone: 1.5, weight: 1.15, cost: { coins: 9000, tools: 4, plank: 4 } },
    { name: 'Canne en frêne et titane', lvl: 50, zone: 1.75, weight: 1.25, cost: { coins: 85000, tools: 8, plank: 12, ironIngot: 6 } },
    { name: 'Canne de maître Marcel', lvl: 75, zone: 2.0, weight: 1.4, cost: { coins: 450000, tools: 15, plank: 20, goldIngot: 8 } },
];

// les nasses : posées dans un coin, elles attrapent des poissons communs toutes les 2 heures (même jeu fermé)
export const TRAPS = {
    lvl: 12,
    every: 7200000,
    catch: [2, 4],
    max: lvl => (lvl >= 75 ? 8 : lvl >= 50 ? 6 : lvl >= 14 ? 4 : lvl >= TRAPS.lvl ? 2 : 0),
    cost: { coins: 300, wood: 8, nail: 3 },
    minOdds: 10, // seuls les poissons courants entrent dans une nasse
};

// les défis de Marcel : un par jour (vrai jour), dès le niveau 10
export const MARCEL = {
    lvl: 10,
    coins: lvl => (lvl <= 20 ? 150 + lvl * 30 : Math.round(750 + Math.pow(lvl - 18, 2.25) * 2.2)),
    xp: lvl => 40 + lvl * 4,
    hearts: 2,
    flies: 4, // un défi sur trois donne aussi des mouches
};

// la remontée des saumons : chaque automne, du jour 4 au jour 9 de la saison
export const SALMON_RUN = { from: 4, to: 9, mult: 14, minKg: 5 };

// le concours de pêche : chaque week-end (samedi et dimanche), dès le niveau 12
export const FISH_CONTEST = {
    lvl: 12,
    prize: [
        { coins: lvl => (lvl <= 20 ? 1500 + lvl * 120 : Math.round(3900 + Math.pow(lvl - 18, 2.35) * 4.5)), rubans: 2 },
        { coins: lvl => (lvl <= 20 ? 900 + lvl * 80 : Math.round(2500 + Math.pow(lvl - 18, 2.3) * 3.0)), rubans: 1 },
        { coins: lvl => (lvl <= 20 ? 500 + lvl * 50 : Math.round(1500 + Math.pow(lvl - 18, 2.2) * 2.0)), rubans: 0 },
    ],
    xp: lvl => 60 + lvl * 5,
};

// les médailles de taille : part de l'écart entre le plus petit et le plus gros poids
export const SIZES = [
    { id: 'small', name: 'Petite prise', at: 0 },
    { id: 'nice', name: 'Belle prise', at: 0.45 },
    { id: 'trophy', name: 'Trophée', at: 0.8 },
];
// 1.80 : la qualité d'un poisson. À la canne : la taille (petite, belle, trophée) et un ferrage parfait (+1 rang) ;
// dans les nasses et le filet, un peu d'argent et d'or au hasard (plus avec un appât). Puis la maîtrise fait monter l'or.
export const FISH_QUALITY = { bySize: { small: 0, nice: 1, trophy: 2 }, trap: [0.06, 0.01], trapBait: [0.15, 0.03], net: [0.1, 0.02] };
// le carnet : récompenses à la 1re, 10e et 50e prise de chaque espèce
export const LOG_STEPS = [1, 10, 50];

// les nouveautés de l'étang, niveau par niveau
export const POND_UNLOCKS = [
    [9, 'L’étang : la berge, la canne en bambou, les vers de terre, le carnet de pêche'],
    [10, 'Les défis de Marcel, un par jour'],
    [11, 'Les roseaux, le maïs comme appât'],
    [12, 'Deux nasses, le concours de pêche du week-end'],
    [13, 'Les mouches (pour les truites et les saumons)'],
    [14, 'La canne en carbone, deux nasses de plus'],
    [20, 'La canne de compétition'],
    [22, 'Le Vivier d’élevage (jusqu’à 4 bassins pour multiplier vos poissons rares)'],
    [35, 'Treuil en bronze pour la pêche en mer (+3 prises)'],
    [45, 'Pêche en mer au Large (45 min) et Aérateur de vivier'],
    [50, 'Canne en frêne et titane, et 2 nasses de plus (6)'],
    [lv80(38), 'Le lagon de l’île et les crevettes comme appât (Ferme | Pêche)'],
    [65, 'Sondeur à écho pour la pêche en mer'],
    [70, 'Pêche en mer aux Abysses (lottes de mer, espadons et trésors)'],
    [75, 'Canne de maître Marcel et 2 nasses de plus (8)'],
    [NORD.lvl, 'Le fjord glacé du Grand Nord et l’amorce boréale'],
    [ASIE.lvl, 'La rivière de bambou des Terres d’Asie et la boulette au lotus'],
];
