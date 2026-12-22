// La ferme d'un jour : une petite partie à part, tirée d'un code. Ses durées, ses buts, ses terrains, ses départs,
// ses contraintes, ses coups de pouce et ses événements. Les règles sont dans systems/jour.js et systems/jourgen.js.
import { ITEMS } from './items.js';
import { MACHINES, RECIPES } from './machines.js';
import { ANIMALS } from './animals.js';

export const JOUR = {
    lvl: 20,
    version: 1, // à augmenter quand une liste ci-dessous ou une recette change : les anciens codes sont alors signalés
    minGrow: 12, // une culture ou une bête demande au moins 12 vraies secondes
    minLot: 6, // un lot, au moins 6
    yield: 2, // par parcelle et par bête
    treeYield: 3,
    slots: 5, // lots en file sur une machine
    pen: 8, // bêtes au pré
    sachet: 6, // graines par sachet
    room: 400, // places en grange
    feed: 4, // prix d'une ration, achetée toute seule
    fert: { n: 5, cost: 25 },
    medals: [0.4, 0.7, 1], // bronze, argent, or : la part du score du robot
    keep: 12, // parties gardées dans le carnet
    // les fermes du jour et de la semaine : leurs durées, et le nombre de matériaux offerts à la première médaille
    today: [
        { id: 'short', name: 'La courte', durs: ['m5', 'm10', 'm20'], gift: 2 },
        { id: 'mid', name: 'La moyenne', durs: ['m45', 'h2', 'h4'], gift: 4 },
        { id: 'long', name: 'La longue', durs: ['h8', 'h24'], gift: 6 },
        { id: 'week', name: 'La grande', durs: ['d3', 'd7'], gift: 12, deco: true },
    ],
};

// speed : la vitesse de la ferme ; pause : le temps s'arrête quand on ferme
// slot : une courte, une longue et une grande peuvent tourner ensemble
// les longues : turns, les visites du robot ; step, les secondes avancées d'un coup pour rattraper une absence ;
// slots et room, des files et une grange plus grandes ; events, le nombre d'événements ; days, une contrainte de plus par jour
export const JOUR_DURATIONS = [
    { id: 'm5', name: '5 minutes', sec: 300, speed: 8, pause: true, slot: 'short' },
    { id: 'm10', name: '10 minutes', sec: 600, speed: 6, pause: true, slot: 'short' },
    { id: 'm20', name: '20 minutes', sec: 1200, speed: 4, pause: true, slot: 'short' },
    { id: 'm45', name: '45 minutes', sec: 2700, speed: 3, slot: 'short' },
    { id: 'h2', name: '2 heures', sec: 7200, speed: 2, slot: 'short' },
    { id: 'h4', name: '4 heures', sec: 14400, speed: 2, slot: 'long', turns: 32, step: 2, slots: 8, room: 600, events: 2 },
    { id: 'h8', name: '8 heures', sec: 28800, speed: 1, slot: 'long', turns: 12, step: 4, slots: 12, room: 800, events: 2 },
    { id: 'h24', name: '24 heures', sec: 86400, speed: 1, slot: 'long', turns: 14, step: 10, slots: 12, room: 800, events: 3 },
    { id: 'd3', name: '3 jours', sec: 259200, speed: 1, slot: 'week', turns: 21, step: 30, slots: 12, room: 1500, events: 3, days: 3 },
    { id: 'd7', name: '7 jours', sec: 604800, speed: 1, slot: 'week', turns: 42, step: 60, slots: 12, room: 1500, events: 7, days: 7 },
];
// les contraintes qui peuvent s'ajouter le temps d'une journée, sans rien casser de ce qui est en cours
export const JOUR_DAILY = ['noSame', 'rest', 'crows', 'leak', 'greedy', 'oneLot', 'slow', 'noSell', 'tax', 'rise'];

// prod : le but porte sur un produit tiré au sort
export const JOUR_GOALS = [
    { id: 'most', name: 'Le plus de…', icon: ['ui', 'basket'], prod: true, unit: '' },
    { id: 'basket', name: 'Le panier', icon: ['ui', 'basket'], prod: true, unit: 'panier' },
    { id: 'two', name: 'Deux plateaux', icon: ['ui', 'balance'], prod: true, unit: '' },
    { id: 'race', name: 'La course', icon: ['ui', 'jChrono'], prod: true, unit: '' },
    { id: 'fortune', name: 'Fortune', icon: ['ui', 'coin'], unit: 'pièce' },
    { id: 'orders', name: 'Commandes', icon: ['ui', 'scroll'], prod: true, unit: 'client' },
    { id: 'variety', name: 'Variété', icon: ['ui', 'crate'], unit: 'produit' },
    { id: 'quality', name: 'Belle qualité', icon: ['q', 3], unit: 'point' },
    { id: 'chain', name: 'La chaîne', icon: ['ui', 'jChaine'], prod: true, unit: 'suite' },
    { id: 'bingo', name: 'Le bingo', icon: ['ui', 'jBingo'], unit: 'point' },
];

// plots : cases ; off : cases inutilisables ; wild : à dégager ; gh : sous verre ; trees : arbres adultes ; pen : un pré
export const JOUR_TERRAINS = [
    { id: 'garden', name: 'Petit jardin', icon: ['ui', 'jPotager'], plots: 6, desc: '6 parcelles.' },
    { id: 'field', name: 'Champ', icon: ['item', 'wheat'], plots: 12, desc: '12 parcelles.' },
    { id: 'big', name: 'Grand champ', icon: ['ui', 'plan'], plots: 24, desc: '24 parcelles.' },
    { id: 'checker', name: 'Damier', icon: ['ui', 'jDamier'], plots: 24, checker: true, desc: '24 cases, une sur deux est en pierre.' },
    { id: 'fallow', name: 'Friche', icon: ['ui', 'stump'], plots: 18, wild: true, desc: '18 parcelles à dégager une par une.' },
    { id: 'glass', name: 'Tout en serre', icon: ['ui', 'greenhouse'], plots: 12, gh: true, desc: '12 parcelles sous verre : ni saison, ni arrosage.' },
    { id: 'orchard', name: 'Verger', icon: ['item', 'apple'], plots: 0, trees: 8, desc: '8 arbres déjà adultes.' },
    { id: 'half', name: 'Moitié-moitié', icon: ['ui', 'appleCart'], plots: 6, trees: 4, desc: '6 parcelles et 4 arbres adultes.' },
    { id: 'yard', name: 'Basse-cour', icon: ['animal', 'chicken'], plots: 6, pen: true, desc: 'Un pré et 6 parcelles.' },
    { id: 'stable', name: 'Étable et serre', icon: ['ui', 'barn'], plots: 6, gh: true, pen: true, desc: 'Un pré et 6 parcelles sous verre.' },
];

export const JOUR_STARTS = [
    { id: 'rich', name: 'Bourse pleine', icon: ['ui', 'chest'], desc: 'Beaucoup de pièces, mais ni machine ni bête : tout est à acheter.' },
    { id: 'poor', name: 'Sans le sou', icon: ['ui', 'jSansSou'], desc: 'Dix graines et aucune pièce.' },
    { id: 'mystery', name: 'Graines mystère', icon: ['ui', 'seedPack'], desc: 'Vingt graines sans étiquette : on découvre en semant.' },
    { id: 'sown', name: 'Champ déjà semé', icon: ['ui', 'jSeme'], desc: 'Tout pousse déjà, au hasard et à moitié.' },
    { id: 'full', name: 'Grange pleine', icon: ['ui', 'granary'], desc: 'Un gros stock d’un seul ingrédient.' },
    { id: 'messy', name: 'Grange en vrac', icon: ['ui', 'basket'], desc: 'Vingt produits au hasard, à cuisiner ou à vendre.' },
    { id: 'ready', name: 'Atelier prêt', icon: ['machine', 'mill'], desc: 'Les machines sont là, les graines sont à acheter.' },
    { id: 'herd', name: 'Le troupeau', icon: ['animal', 'cow'], desc: 'Six bêtes déjà adultes, à nourrir.' },
];

export const JOUR_WEATHERS = [
    { id: 'sun', name: 'Soleil', icon: ['ui', 'w_sun'], crop: 1.1, desc: 'Tout pousse 10 % plus vite.' },
    { id: 'cloud', name: 'Couvert', icon: ['ui', 'w_cloud'], crop: 0.95, desc: 'Tout pousse un peu moins vite.' },
    { id: 'rain', name: 'Pluie', icon: ['ui', 'w_rain'], crop: 1, waters: true, desc: 'La pluie arrose à votre place.' },
    { id: 'heat', name: 'Canicule', icon: ['ui', 'w_heat'], crop: 1.15, dries: true, desc: 'Tout pousse 15 % plus vite, mais il faut arroser deux fois.' },
    { id: 'snow', name: 'Neige', icon: ['ui', 'w_snow'], crop: 0.8, desc: 'Tout pousse 20 % moins vite.' },
    { id: 'mixed', name: 'Changeante', icon: ['ui', 'w_cloudy'], crop: 1, desc: 'Le temps change à chaque quart de la partie.' },
];

export const JOUR_RULES = [
    {
        id: 'noSame',
        dom: 'field',
        name: 'Jamais deux voisines pareilles',
        icon: ['ui', 'jVoisines'],
        desc: 'Deux parcelles qui se touchent ne peuvent pas porter la même culture.',
    },
    {
        id: 'rest',
        dom: 'field',
        name: 'La terre se repose',
        icon: ['ui', 'jRepos'],
        desc: 'Après chaque récolte, la parcelle attend un peu avant d’être ressemée.',
    },
    { id: 'edge', dom: 'field', name: 'Le tour du champ seulement', icon: ['ui', 'jTour'], desc: 'Les parcelles du milieu ne se cultivent pas.' },
    { id: 'crows', dom: 'field', name: 'Les corbeaux se servent', icon: ['ui', 'crow'], desc: 'Ils prennent une récolte sur cinq.' },
    { id: 'leak', dom: 'field', name: 'Arrosoir percé', icon: ['ui', 'jPerce'], desc: 'Il faut arroser deux fois chaque culture.' },
    { id: 'noBeast', dom: 'pen', name: 'Aucune bête', icon: ['ui', 'jSansBete'], desc: 'Le pré reste vide.' },
    { id: 'five', dom: 'pen', name: 'Cinq bêtes au plus', icon: ['ui', 'jCinqBetes'], desc: 'Le pré n’accueille que cinq bêtes.' },
    { id: 'greedy', dom: 'pen', name: 'Bêtes gourmandes', icon: ['ui', 'trough'], desc: 'Chaque bête mange deux rations.' },
    { id: 'noMach', dom: 'shop', name: 'Sans machine', icon: ['ui', 'jSansMachine'], desc: 'L’atelier est fermé.' },
    { id: 'oneLot', dom: 'shop', name: 'Un lot à la fois', icon: ['ui', 'jUnLot'], desc: 'Une machine ne prend pas de file.' },
    { id: 'slow', dom: 'shop', name: 'Machines deux fois plus lentes', icon: ['ui', 'jLente'], desc: 'Chaque lot prend deux fois plus de temps.' },
    {
        id: 'noBuy',
        dom: 'money',
        name: 'Rien à acheter',
        icon: ['ui', 'jSansAchat'],
        desc: 'Aucun achat. Chaque récolte rend sa graine et les rations sont offertes.',
    },
    { id: 'noSell', dom: 'money', name: 'Aucune vente au marché', icon: ['ui', 'jSansVente'], desc: 'Le marché n’achète rien.' },
    { id: 'rise', dom: 'money', name: 'Les prix montent', icon: ['ui', 'price'], desc: 'Chaque achat augmente les suivants de 4 %.' },
    { id: 'tenBuys', dom: 'money', name: 'Dix achats au plus', icon: ['ui', 'jDixAchats'], desc: 'Les rations ne comptent pas.' },
    { id: 'tax', dom: 'money', name: 'Une taxe sur les ventes', icon: ['ui', 'jTaxe'], desc: 'Le marché garde un quart de chaque vente.' },
    { id: 'small', dom: 'barn', name: 'Trente places en grange', icon: ['ui', 'jPetite'], desc: 'Grange pleine : plus rien ne se récolte.' },
    { id: 'hundred', dom: 'pace', name: 'Cent gestes en tout', icon: ['ui', 'jCent'], desc: 'Chaque appui compte, un bouton « Tout » n’en compte qu’un.' },
    { id: 'noAll', dom: 'pace', name: 'Sans les boutons « Tout »', icon: ['ui', 'jSansTout'], desc: 'Chaque parcelle et chaque bête se touche une par une.' },
    { id: 'late', dom: 'pace', name: 'Rien ne compte avant la moitié', icon: ['ui', 'jMoitie'], desc: 'Le score commence à mi-temps.' },
];

export const JOUR_BOOSTS = [
    { id: 'fert', name: 'Dix engrais', icon: ['item', 'fertilizer'], desc: 'Dix sacs d’engrais arrivent en grange.' },
    { id: 'plots', name: 'Quatre parcelles offertes', icon: ['ui', 'jParcelles'], desc: 'Quatre parcelles de plus, prêtes à semer.' },
    { id: 'water', name: 'Arrosage automatique', icon: ['ui', 'can'], desc: 'Tout reste arrosé pendant un quart de la partie.' },
    { id: 'ripe', name: 'Tout mûr', icon: ['item', 'corn'], desc: 'Tout ce qui pousse est mûr tout de suite.' },
    { id: 'double', name: 'Deux récoltes pour une', icon: ['ui', 'yield'], desc: 'Les douze prochaines récoltes comptent double.' },
    { id: 'sun', name: 'Un grand soleil', icon: ['ui', 'w_sun'], desc: 'Tout pousse deux fois plus vite pendant un sixième de la partie.' },
    { id: 'lot', name: 'Les lots finis d’un coup', icon: ['ui', 'bolt'], desc: 'Tous les lots en file sont terminés.' },
    { id: 'sale', name: 'Une vente au double', icon: ['ui', 'gavel'], desc: 'La prochaine vente rapporte le double.' },
    { id: 'time', name: 'Un peu plus de temps', icon: ['ui', 'clock'], desc: 'La partie dure un dixième de plus.' },
    { id: 'lift', name: 'Une contrainte levée', icon: ['ui', 'lock'], desc: 'La première contrainte s’efface pendant un quart de la partie.' },
];

// share : la part de la partie que dure l'événement (0 : immédiat)
export const JOUR_EVENTS = [
    { id: 'shower', name: 'Une averse', icon: ['ui', 'w_rain'], share: 0, desc: 'Elle vient d’arroser tout le champ.' },
    { id: 'dry', name: 'Un coup de chaud', icon: ['ui', 'w_heat'], share: 0, desc: 'La terre a séché d’un coup : tout est à arroser.' },
    { id: 'thieves', name: 'Des corbeaux', icon: ['ui', 'crow'], share: 0, desc: 'Ils ont vidé jusqu’à trois parcelles mûres.' },
    { id: 'craze', name: 'Un prix fou', icon: ['ui', 'price'], share: 0.15, desc: 'se vend trois fois plus cher.' },
    { id: 'strike', name: 'Une grève du marché', icon: ['ui', 'stall'], share: 0.12, desc: 'Rien ne se vend pour le moment.' },
    { id: 'frost', name: 'Une gelée', icon: ['ui', 'w_snow'], share: 0.06, desc: 'Rien ne pousse dehors tant qu’elle dure.' },
    { id: 'broken', name: 'Une panne', icon: ['item', 'tools'], share: 0, desc: 'Une machine est arrêtée : touchez-la pour la réparer.' },
    { id: 'chest', name: 'Un trésor en labourant', icon: ['ui', 'chest'], share: 0, desc: 'Une belle somme était enterrée dans le champ.' },
    { id: 'star', name: 'Une étoile filante', icon: ['ui', 'wishStar'], share: 0, desc: 'Les six prochaines récoltes comptent double.' },
    { id: 'wings', name: 'Une nuée de papillons', icon: ['ui', 'butterfly'], share: 0.12, desc: 'Tout pousse une fois et demie plus vite.' },
];

export const JOUR_LEVELS = [
    { n: 1, name: 'Simple', sub: 'une contrainte' },
    { n: 2, name: 'Corsée', sub: 'deux contraintes' },
    { n: 3, name: 'Folle', sub: 'trois contraintes' },
];

// ---------------- ce qu'on peut y produire ----------------
const NO_BEAST = ['bees', 'horse', 'capybara', 'pig'];
export const JOUR_BEASTS = Object.values(ANIMALS).filter(a => !a.needProject && !NO_BEAST.includes(a.id));
const far = x => x.needProject || x.island || x.exotic || x.oasis || x.nord || x.asie;
export const JOUR_CROPS = Object.values(ITEMS).filter(x => x.type === 'crop' && !far(x) && x.seasons);
export const JOUR_TREES = Object.values(ITEMS).filter(x => x.type === 'tree' && !far(x));

// d'où vient un produit : { kind: 'crop' | 'tree' | 'beast' | 'recipe', … }
export const JOUR_SOURCE = {};
for (const x of JOUR_CROPS) JOUR_SOURCE[x.id] = { kind: 'crop', time: x.time };
for (const x of JOUR_TREES) JOUR_SOURCE[x.id] = { kind: 'tree', time: x.time };
for (const a of JOUR_BEASTS) JOUR_SOURCE[a.prodId] = { kind: 'beast', time: a.time, beast: a.id };
{
    let more = true;
    while (more) {
        more = false;
        for (const r of Object.values(RECIPES)) {
            if (JOUR_SOURCE[r.id] || !ITEMS[r.id] || !MACHINES[r.machine] || r.id === 'feed' || r.id === 'ration') continue;
            if (!Object.keys(r.ing).every(k => JOUR_SOURCE[k])) continue;
            JOUR_SOURCE[r.id] = { kind: 'recipe', time: r.time, machine: r.machine, ing: r.ing };
            more = true;
        }
    }
}
// le nécessaire d'un produit : cultures, arbres, bêtes, machines, étapes, et le temps du premier
const needs = {};
export function jourNeeds(id) {
    if (needs[id]) return needs[id];
    const s = JOUR_SOURCE[id];
    const n = { crops: [], trees: [], beasts: [], machines: [], steps: [id], first: s.time };
    if (s.kind === 'crop') n.crops.push(id);
    if (s.kind === 'tree') n.trees.push(id);
    if (s.kind === 'beast') n.beasts.push(s.beast);
    if (s.kind === 'recipe') {
        n.machines.push(s.machine);
        let first = 0;
        for (const k of Object.keys(s.ing)) {
            const m = jourNeeds(k);
            first = Math.max(first, m.first);
            for (const f of ['crops', 'trees', 'beasts', 'machines', 'steps']) for (const v of m[f]) if (!n[f].includes(v)) n[f].push(v);
        }
        n.first += first;
    }
    return (needs[id] = n);
}
// un produit garde le même rang dans la liste : le code le désigne par ce rang
export const JOUR_PRODUCTS = Object.keys(JOUR_SOURCE)
    .filter(id => {
        const n = jourNeeds(id);
        return n.machines.length <= 3 && n.crops.length + n.trees.length + n.beasts.length <= 4 && !(n.trees.length && n.beasts.length) && n.first <= 3600;
    })
    .slice(0, 512);

// le prix d'une machine ou d'une bête à la ferme d'un jour : bien plus doux que dans la vraie
export const jourPrice = cost => Math.max(20, Math.round((Math.sqrt(cost) * 6) / 5) * 5);
