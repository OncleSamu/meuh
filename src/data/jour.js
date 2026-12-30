// La ferme d'un jour : une petite partie à part, tirée d'un code. Ses durées, ses buts, ses terrains, ses départs,
// ses contraintes, ses coups de pouce et ses événements. Les règles sont dans systems/jour.js et systems/jourgen.js.
import { ITEMS } from './items.js';
import { MACHINES, RECIPES } from './machines.js';
import { ANIMALS } from './animals.js';
import { BOOSTS4, DAILY4, DURATIONS4, EVENTS4, GOALS4, RULES4, STARTS4, TERRAINS4, WEATHERS4 } from './jour4.js';

export const JOUR = {
    lvl: 17,
    // les listes ne s'allongent que par la fin : les codes des versions 1 (1.245) et 2 (1.247) donnent toujours leur ferme.
    // la version 3 (1.276) ajoute les avantages, l'établi, les rencontres, le rival et le platine
    // la version 4 (1.294) ajoute les listes de jour4.js : l'élan, les légendaires, le pari, les rivaux à caractère
    version: 4,
    seeds: 8192, // les tirages d'un code depuis la version 4
    vEvents: [0, 10, 30, 45, 99], // les événements que chaque version pouvait tirer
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
    platine: 1.25, // au-dessus de l'or, depuis la version 3
    keep: 20, // parties gardées dans le carnet
    comp: 10, // fermes du jour réussies pour ouvrir le générateur
    favs: 20, // fermes préférées
    // les fermes du jour et de la semaine : leurs durées, et le nombre de matériaux offerts à la première médaille
    today: [
        { id: 'short', name: 'La courte', durs: ['m5', 'm10', 'm20'], gift: 2 },
        { id: 'mid', name: 'La moyenne', durs: ['m45', 'h2', 'h4'], gift: 4 },
        { id: 'long', name: 'La longue', durs: ['h8', 'h24'], gift: 6 },
        { id: 'week', name: 'La grande', durs: ['d3', 'd7'], gift: 12, deco: true },
        // le samedi et le dimanche seulement : trois contraintes, et la même ferme les deux jours
        { id: 'champ', name: 'Le champion', durs: ['m20'], gift: 8, deco: true, level: 3, weekend: true },
    ],
};

// speed : la vitesse de la ferme ; pause : le temps s'arrête quand on ferme
// slot : une courte, une longue et une grande peuvent tourner ensemble
// les longues : turns, les visites du robot ; step, les secondes avancées d'un coup pour rattraper une absence ;
// turns3, les mêmes depuis la version 3 : celles d'un joueur qui dort la nuit ; k, l'échelle des prix de l'établi et des rencontres ;
// slots et room, des files et une grange plus grandes ; events, le nombre d'événements ; days, une contrainte de plus par jour
export const JOUR_DURATIONS = [
    { id: 'm5', name: '5 minutes', sec: 300, speed: 8, pause: true, slot: 'short' },
    { id: 'm10', name: '10 minutes', sec: 600, speed: 6, pause: true, slot: 'short' },
    { id: 'm20', name: '20 minutes', sec: 1200, speed: 4, pause: true, slot: 'short' },
    { id: 'm45', name: '45 minutes', sec: 2700, speed: 3, slot: 'short', k: 1.5 },
    { id: 'h2', name: '2 heures', sec: 7200, speed: 2, slot: 'short', events2: 2, k: 2 },
    { id: 'h4', name: '4 heures', sec: 14400, speed: 2, slot: 'long', turns: 32, step: 2, slots: 8, room: 600, events: 2, turns3: 10, k: 3 },
    { id: 'h8', name: '8 heures', sec: 28800, speed: 1, slot: 'long', turns: 12, step: 4, slots: 12, room: 800, events: 2, turns3: 6, k: 4 },
    { id: 'h24', name: '24 heures', sec: 86400, speed: 1, slot: 'long', turns: 14, step: 10, slots: 12, room: 800, events: 3, turns3: 6, k: 5 },
    { id: 'd3', name: '3 jours', sec: 259200, speed: 1, slot: 'week', turns: 21, step: 30, slots: 12, room: 1500, events: 3, days: 3, turns3: 15, k: 8 },
    { id: 'd7', name: '7 jours', sec: 604800, speed: 1, slot: 'week', turns: 42, step: 60, slots: 12, room: 1500, events: 7, days: 7, turns3: 28, k: 12 },
    // 1.294
    ...DURATIONS4,
];
// les contraintes qui peuvent s'ajouter le temps d'une journée, sans rien casser de ce qui est en cours
export const JOUR_DAILY = ['noSame', 'rest', 'crows', 'leak', 'greedy', 'oneLot', 'slow', 'noSell', 'tax', 'rise'];
export const JOUR_DAILY2 = [...JOUR_DAILY, 'max3', 'soil', 'noFert', 'nap', 'shift', 'wear', 'byTen', 'swing'];

export const JOUR_DAILY3 = [...JOUR_DAILY2, 'weeds', 'shade', 'lean', 'picky', 'fuel', 'bored', 'noBench'];
export const JOUR_DAILY4 = [...JOUR_DAILY3, ...DAILY4];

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
    // 1.247. timed : on s'arrête au but, et le plus petit résultat gagne
    { id: 'exact', name: 'Le compte juste', icon: ['ui', 'jJuste'], unit: '%' },
    { id: 'happy', name: 'Clients contents', icon: ['ui', 'heart'], prod: true, unit: 'cœur' },
    { id: 'zero', name: 'Zéro reste', icon: ['ui', 'jZero'], unit: 'pièce' },
    { id: 'relay', name: 'Le relais', icon: ['ui', 'jRelais'], prod: true, unit: '' },
    { id: 'menu', name: 'Le menu', icon: ['ui', 'toque'], unit: '', timed: 't' },
    { id: 'rainbow', name: 'L’arc-en-ciel', icon: ['ui', 'w_rainbow'], unit: 'arc' },
    { id: 'doubles', name: 'Le double', icon: ['ui', 'jDouble'], prod: true, unit: 'palier' },
    { id: 'ripe', name: 'Tout mûr', icon: ['ui', 'jMurs'], unit: 'culture' },
    { id: 'streak', name: 'Sans trou', icon: ['ui', 'jSuite'], unit: 'récolte' },
    { id: 'flock', name: 'Le grand troupeau', icon: ['animal', 'sheep'], unit: 'bête' },
    { id: 'deal', name: 'La bonne affaire', icon: ['ui', 'gavel'], unit: 'pièce' },
    { id: 'taps', name: 'Peu de gestes', icon: ['ui', 'hand'], prod: true, unit: 'geste', timed: 'gest' },
    { id: 'frugal', name: 'Rien de trop', icon: ['ui', 'jDose'], prod: true, unit: 'graine', timed: 'used' },
    { id: 'secret', name: 'L’objectif secret', icon: ['ui', 'jSecret'], prod: true, unit: '' },
    // 1.276
    { id: 'harvest', name: 'La grande moisson', icon: ['ui', 'jMoisson'], unit: 'récolte' },
    { id: 'cooks', name: 'Les fourneaux', icon: ['ui', 'jFourneaux'], prod: true, unit: 'lot' },
    { id: 'reserve', name: 'La grange garnie', icon: ['ui', 'granary'], unit: 'pièce' },
    { id: 'piles', name: 'Cinq tas égaux', icon: ['ui', 'jPiles'], unit: '' },
    { id: 'thrift', name: 'Le bas de laine', icon: ['ui', 'jBas'], unit: 'pièce' },
    { id: 'wave', name: 'Le meilleur quart', icon: ['ui', 'jVague'], prod: true, unit: '' },
    { id: 'steady', name: 'Quart après quart', icon: ['ui', 'jQuatre'], prod: true, unit: '' },
    { id: 'sellers', name: 'Tout doit partir', icon: ['ui', 'stall'], unit: 'vente' },
    // 1.294
    ...GOALS4,
];
// les cinq couleurs de l'arc-en-ciel
export const JOUR_COLORS = {
    rouge: ['tomato', 'strawberry', 'radish', 'pepper', 'watermelon', 'raspberry', 'espelette', 'rhubarb'],
    orange: ['carrot', 'pumpkin', 'butternut', 'potimarron', 'lentil', 'melon'],
    jaune: ['wheat', 'corn', 'sunflower', 'onion', 'mustard', 'barley', 'oat', 'chickpea', 'chamomile', 'soy'],
    vert: [
        'lettuce',
        'cabbage',
        'peas',
        'zucchini',
        'spinach',
        'cucumber',
        'leek',
        'greenBean',
        'broccoli',
        'favaBean',
        'asparagus',
        'artichoke',
        'basil',
        'thyme',
    ],
    violet: ['eggplant', 'lavender', 'blueberry', 'blackberry', 'blackcurrant', 'beet', 'turnip'],
};

// shape : les cases cultivables, rangée par rangée (x) ; moist : jamais à arroser ; herd : les places au pré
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
    // 1.276
    {
        id: 'cross',
        name: 'La croix',
        icon: ['ui', 'jCroix'],
        plots: 24,
        shape: 'ooxxoo xxxxxx xxxxxx ooxxoo',
        desc: 'Seize parcelles en croix, de la pierre dans les coins.',
    },
    { id: 'farm', name: 'La petite ferme', icon: ['ui', 'barn'], plots: 12, trees: 2, pen: true, desc: '12 parcelles, 2 arbres adultes et un pré.' },
    { id: 'alp', name: 'L’alpage', icon: ['ui', 'jAlpage'], plots: 3, pen: true, herd: 12, desc: 'Un grand pré de douze places et 3 parcelles.' },
    { id: 'bank', name: 'Au bord de l’eau', icon: ['ui', 'jRive'], plots: 12, moist: true, desc: '12 parcelles que la rivière arrose toute seule.' },
    { id: 'plain', name: 'La plaine', icon: ['ui', 'jPlaine'], plots: 36, desc: '36 parcelles d’un seul tenant.' },
    { id: 'wood', name: 'Le bois', icon: ['ui', 'jBois'], plots: 6, wild: true, trees: 6, desc: '6 arbres adultes et 6 parcelles à dégager.' },
    // 1.294
    ...TERRAINS4,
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
    { id: 'one', name: 'Une seule graine', icon: ['ui', 'jGraine'], desc: 'Une graine et dix pièces : tout part de là.' },
    { id: 'trunk', name: 'La malle de voyage', icon: ['ui', 'jMalle'], desc: 'Douze produits des contrées, à vendre au bon moment.' },
    { id: 'heir', name: 'L’héritage', icon: ['ui', 'gear'], desc: 'Trois machines tirées au hasard, en plus du nécessaire.' },
    { id: 'oldMach', name: 'La vieille machine', icon: ['ui', 'jVieille'], desc: 'Votre machine est deux fois plus lente jusqu’à mi-temps.' },
    { id: 'loan', name: 'Le prêt du voisin', icon: ['ui', 'jPret'], desc: 'Une machine est à rendre à mi-temps. Vous pourrez en racheter une.' },
    { id: 'pair', name: 'Deux bêtes et du foin', icon: ['item', 'feed'], desc: 'Deux bêtes adultes de plus, et vingt rations offertes.' },
    { id: 'mamie', name: 'La trousse de Mamie', icon: ['ui', 'jTrousse'], desc: 'Dix engrais et une lettre de conseils.' },
    { id: 'helper', name: 'Le commis', icon: ['villager', 'theo'], desc: 'Théo récolte et arrose, une parcelle à la fois, pendant toute la partie.' },
    { id: 'safe', name: 'Le coffre fermé', icon: ['ui', 'vault'], desc: 'Une belle somme, disponible après le premier quart.' },
    { id: 'queue', name: 'Commandes en attente', icon: ['ui', 'scroll'], desc: 'Trois clients sont déjà là, et ils paient double.' },
    {
        id: 'running',
        name: 'Ferme en marche',
        icon: ['ui', 'cart'],
        desc: 'Vous reprenez une ferme lancée, avec ses erreurs : semis de travers, terre sèche, grange en désordre.',
    },
    { id: 'choice', name: 'Le grand choix', icon: ['ui', 'jChoix'], desc: 'Trois lots à prendre parmi six avant de commencer.' },
    // 1.276
    { id: 'gift', name: 'Le don', icon: ['ui', 'jDon'], desc: 'Un avantage de plus à choisir dès le début.' },
    { id: 'bench', name: 'L’établi garni', icon: ['ui', 'jEtabli'], desc: 'Trois améliorations de l’établi sont déjà faites.' },
    { id: 'bag', name: 'Le sac de semences', icon: ['ui', 'jSac'], desc: 'Soixante graines et aucune pièce.' },
    { id: 'ingot', name: 'Le lingot', icon: ['ui', 'jLingot'], desc: 'Cinq cents pièces, mais pas une graine.' },
    { id: 'dawn', name: 'À l’aube', icon: ['ui', 'jAube'], desc: 'Tout va deux fois plus vite pendant le premier huitième.' },
    { id: 'late', name: 'Le réveil tardif', icon: ['ui', 'jReveil'], desc: 'La partie dure un dixième de moins, avec 150 pièces de plus.' },
    { id: 'twins', name: 'Les jumelles', icon: ['ui', 'jJumelles'], desc: 'Chaque machine de votre but est là en double.' },
    { id: 'credit', name: 'La ferme à crédit', icon: ['ui', 'jCredit'], desc: '300 pièces tout de suite, 400 à rembourser sur vos ventes.' },
    { id: 'rich2', name: 'Terre grasse', icon: ['ui', 'jGrasse'], desc: 'Vos vingt premiers semis reçoivent de l’engrais.' },
    { id: 'dishes', name: 'Le panier de Mamie', icon: ['ui', 'jPanier'], desc: 'Huit bons plats, à vendre au bon moment.' },
    // 1.294
    ...STARTS4,
];
// les lots du grand choix
export const JOUR_LOTS = [
    { id: 'coins', name: '200 pièces', icon: ['ui', 'coin'] },
    { id: 'seeds', name: 'Cinq sachets de graines', icon: ['ui', 'cpGraines'] },
    { id: 'mach', name: 'Une machine au hasard', icon: ['ui', 'gear'] },
    { id: 'beasts', name: 'Deux bêtes adultes', icon: ['animal', 'chicken'] },
    { id: 'plots', name: 'Quatre parcelles de plus', icon: ['ui', 'jParcelles'] },
    { id: 'clerk', name: 'Un commis pour un quart du temps', icon: ['villager', 'theo'] },
    { id: 'fert', name: 'Dix engrais', icon: ['item', 'fertilizer'] },
    { id: 'mess', name: 'Douze produits en vrac', icon: ['ui', 'basket'] },
];

export const JOUR_WEATHERS = [
    { id: 'sun', name: 'Soleil', icon: ['ui', 'w_sun'], crop: 1.1, desc: 'Tout pousse 10 % plus vite.' },
    { id: 'cloud', name: 'Couvert', icon: ['ui', 'w_cloud'], crop: 0.95, desc: 'Tout pousse un peu moins vite.' },
    { id: 'rain', name: 'Pluie', icon: ['ui', 'w_rain'], crop: 1, waters: true, desc: 'La pluie arrose à votre place.' },
    { id: 'heat', name: 'Canicule', icon: ['ui', 'w_heat'], crop: 1.15, dries: true, desc: 'Tout pousse 15 % plus vite, mais il faut arroser deux fois.' },
    { id: 'snow', name: 'Neige', icon: ['ui', 'w_snow'], crop: 0.8, desc: 'Tout pousse 20 % moins vite.' },
    { id: 'mixed', name: 'Changeante', icon: ['ui', 'w_cloudy'], crop: 1, desc: 'Le temps change à chaque quart de la partie.' },
    // 1.276
    { id: 'mist', name: 'Brume', icon: ['ui', 'jBrume'], crop: 0.9, waters: true, desc: 'Tout pousse 10 % moins vite, mais rien n’est à arroser.' },
    { id: 'breeze', name: 'Petite brise', icon: ['ui', 'jBrise'], crop: 1.05, beast: 1.2, desc: 'Vos bêtes donnent 20 % plus vite.' },
    // 1.294
    ...WEATHERS4,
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
    { id: 'rise', dom: 'money', name: 'Les prix montent', icon: ['ui', 'price'], desc: 'Chaque achat augmente les suivants de 4 %.' },
    { id: 'tenBuys', dom: 'money', name: 'Dix achats au plus', icon: ['ui', 'jDixAchats'], desc: 'Les rations ne comptent pas.' },
    { id: 'tax', dom: 'money', name: 'Une taxe sur les ventes', icon: ['ui', 'jTaxe'], desc: 'Le marché garde un quart de chaque vente.' },
    { id: 'small', dom: 'barn', name: 'Trente places en grange', icon: ['ui', 'jPetite'], desc: 'Grange pleine : plus rien ne se récolte.' },
    { id: 'hundred', dom: 'pace', name: 'Cent gestes en tout', icon: ['ui', 'jCent'], desc: 'Chaque appui compte, un bouton « Tout » n’en compte qu’un.' },
    { id: 'noAll', dom: 'pace', name: 'Sans les boutons « Tout »', icon: ['ui', 'jSansTout'], desc: 'Chaque parcelle et chaque bête se touche une par une.' },
    { id: 'late', dom: 'pace', name: 'Rien ne compte avant la moitié', icon: ['ui', 'jMoitie'], desc: 'Le score commence à mi-temps.' },
    // 1.247
    { id: 'max3', dom: 'field', name: 'Trois parcelles par culture', icon: ['ui', 'jTrois'], desc: 'Une même culture occupe trois parcelles au plus.' },
    {
        id: 'oneCrop',
        dom: 'field',
        name: 'Une seule culture à la fois',
        icon: ['ui', 'jUneCulture'],
        desc: 'Le champ ne porte qu’une sorte de plante en même temps.',
    },
    { id: 'byRow', dom: 'field', name: 'Semer par rangée entière', icon: ['ui', 'jRangee'], desc: 'Une rangée se sème d’un coup, quand elle est vide.' },
    { id: 'soil', dom: 'field', name: 'Le sol change', icon: ['ui', 'jSol'], desc: 'Une parcelle refuse la culture qu’elle vient de donner.' },
    { id: 'noFert', dom: 'field', name: 'Sans engrais', icon: ['ui', 'jSansEngrais'], desc: 'Aucun engrais dans cette ferme.' },
    { id: 'oneKind', dom: 'pen', name: 'Une seule espèce', icon: ['ui', 'jUneEspece'], desc: 'Toutes vos bêtes doivent être de la même espèce.' },
    { id: 'nap', dom: 'pen', name: 'Bêtes dormeuses', icon: ['ui', 'jDort'], desc: 'Après chaque ramassage, une bête se repose avant de manger.' },
    { id: 'quick', dom: 'pen', name: 'À ramasser dans la minute', icon: ['ui', 'jMinute'], desc: 'Un produit laissé plus d’une minute est perdu.' },
    { id: 'oneMach', dom: 'shop', name: 'Une seule machine', icon: ['ui', 'jUneMachine'], desc: 'L’atelier n’a de place que pour une machine.' },
    {
        id: 'shift',
        dom: 'shop',
        name: 'Une machine ferme à tour de rôle',
        icon: ['ui', 'jTourne'],
        desc: 'Il y a toujours une machine à l’arrêt, jamais la même.',
    },
    {
        id: 'noRepeat',
        dom: 'shop',
        name: 'Jamais deux fois la même recette',
        icon: ['ui', 'jRepete'],
        desc: 'Une machine refuse la recette qu’elle vient de recevoir.',
    },
    { id: 'threeRec', dom: 'shop', name: 'Trois recettes au plus', icon: ['ui', 'jTroisRec'], desc: 'Les trois premières recettes lancées seront les seules.' },
    { id: 'wear', dom: 'shop', name: 'Les machines s’usent', icon: ['ui', 'jUse'], desc: 'Une machine tombe en panne tous les dix lots.' },
    { id: 'twice', dom: 'shop', name: 'Ingrédients en double', icon: ['ui', 'jDoubleIng'], desc: 'Chaque recette demande deux fois plus d’ingrédients.' },
    { id: 'oneQueue', dom: 'shop', name: 'Une seule file pour toutes', icon: ['ui', 'jFile'], desc: 'Toutes les machines se partagent la même file.' },
    {
        id: 'debt',
        dom: 'money',
        name: 'Une dette à rembourser',
        icon: ['ui', 'jDette'],
        desc: 'La moitié de chaque vente part au remboursement, jusqu’au bout.',
    },
    { id: 'byTen', dom: 'money', name: 'Ventes par dix seulement', icon: ['ui', 'jParDix'], desc: 'Le marché n’achète que par lots de dix.' },
    { id: 'swing', dom: 'money', name: 'Des prix qui dansent', icon: ['ui', 'jYoyo'], desc: 'Le prix de chaque produit monte et descend sans cesse.' },
    {
        id: 'spoil',
        dom: 'barn',
        name: 'Les produits s’abîment',
        icon: ['ui', 'jAbime'],
        desc: 'La grange perd un dixième de chaque tas, vingt fois dans la partie.',
    },
    { id: 'kinds', dom: 'barn', name: 'Cinq sortes au plus', icon: ['ui', 'jCinqSortes'], desc: 'La grange n’accepte que cinq sortes de produits.' },
    { id: 'flush', dom: 'barn', name: 'La grange se vide', icon: ['ui', 'jVide'], desc: 'À mi-temps, tout ce qui dort en grange disparaît.' },
    {
        id: 'rent',
        dom: 'barn',
        name: 'Chaque place se paie',
        icon: ['ui', 'jLoyer'],
        desc: 'Une pièce pour cinq produits en grange, vingt fois dans la partie.',
    },
    {
        id: 'night',
        dom: 'pace',
        name: 'Rien ne pousse la nuit',
        icon: ['ui', 'lune'],
        desc: 'Quatre nuits tombent pendant la partie : le champ et le verger attendent.',
    },
    { id: 'lastQ', dom: 'pace', name: 'Seul le dernier quart compte', icon: ['ui', 'jQuart'], desc: 'Le score commence aux trois quarts de la partie.' },
    {
        id: 'toll',
        dom: 'pace',
        name: 'Trois livraisons imposées',
        icon: ['ui', 'truckIcon'],
        desc: 'À chaque quart, un lot est pris en grange. S’il manque, la partie raccourcit d’un dixième.',
    },
    { id: 'pause', dom: 'pace', name: 'Des pauses obligées', icon: ['ui', 'jPause'], desc: 'Sept fois dans la partie, on pose les outils un moment.' },
    { id: 'wait', dom: 'pace', name: 'Un geste à la fois', icon: ['ui', 'jAttend'], desc: 'Deux secondes d’attente entre deux gestes.' },
    { id: 'once', dom: 'pace', name: 'Un seul essai', icon: ['ui', 'jUnEssai'], desc: 'Cette ferme ne se joue qu’une fois.' },
    // 1.276
    { id: 'weeds', dom: 'field', name: 'Mauvaises herbes', icon: ['ui', 'jHerbes'], desc: 'Dix fois dans la partie, une parcelle vide est à dégager.' },
    { id: 'shrink', dom: 'field', name: 'Le champ rétrécit', icon: ['ui', 'jRetrecit'], desc: 'À chaque quart, deux parcelles se ferment.' },
    { id: 'shade', dom: 'field', name: 'À l’ombre', icon: ['ui', 'jOmbre'], desc: 'Les cultures poussent un quart moins vite.' },
    { id: 'lean', dom: 'field', name: 'Récoltes maigres', icon: ['ui', 'jMaigre'], desc: 'Une parcelle ne donne qu’un produit.' },
    { id: 'picky', dom: 'pen', name: 'Rations de luxe', icon: ['ui', 'jCaprice'], desc: 'Une ration coûte trois fois plus cher.' },
    { id: 'fuel', dom: 'shop', name: 'Le bois se paie', icon: ['ui', 'jBuche'], desc: 'Chaque lot lancé coûte 5 pièces.' },
    { id: 'cap', dom: 'money', name: 'Petite caisse', icon: ['ui', 'jPlafond'], desc: 'La caisse déborde : elle ne garde que 600 pièces.' },
    { id: 'bored', dom: 'money', name: 'Le marché se lasse', icon: ['ui', 'jLasse'], desc: 'Chaque vente d’un produit fait baisser son prix de 6 %.' },
    { id: 'noPerk', dom: 'pace', name: 'Aucun avantage', icon: ['ui', 'jSansDon'], desc: 'Personne ne vous en propose.' },
    { id: 'noBench', dom: 'shop', name: 'L’établi est fermé', icon: ['ui', 'jSansEtabli'], desc: 'Aucune amélioration ne s’achète.' },
    { id: 'short', dom: 'pace', name: 'Le jour raccourcit', icon: ['ui', 'jCourte'], desc: 'La partie dure 15 % de moins.' },
    { id: 'blind', dom: 'pace', name: 'Sans montre', icon: ['ui', 'jSansMontre'], desc: 'Le temps qui reste ne se voit pas.' },
    { id: 'bySix', dom: 'pace', name: 'Six à la fois', icon: ['ui', 'jParSix'], desc: 'Un bouton « Tout » ne touche que six parcelles ou bêtes.' },
    // 1.294
    ...RULES4,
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
    // 1.247
    { id: 'gold', name: 'Des récoltes en or', icon: ['ui', 'jOr'], desc: 'Les douze prochaines récoltes rapportent aussi leur prix, et brillent toutes.' },
    { id: 'beast', name: 'Une bête adulte', icon: ['ui', 'jUneBete'], desc: 'Une bête de plus au pré.' },
    { id: 'hay', name: 'Du foin d’or', icon: ['ui', 'jFoinOr'], desc: 'Les huit prochains ramassages au pré comptent double.' },
    { id: 'goldBeast', name: 'Une bête qui donne de l’or', icon: ['ui', 'goldCow'], desc: 'Une de vos bêtes laisse 40 pièces à chaque ramassage.' },
    { id: 'post', name: 'Un second poste', icon: ['ui', 'jSecond'], desc: 'Votre première machine en reçoit une jumelle.' },
    { id: 'faster', name: 'Une machine plus rapide', icon: ['ui', 'speed'], desc: 'Votre première machine va une fois et demie plus vite.' },
    { id: 'lend', name: 'Une machine prêtée', icon: ['ui', 'jPret'], desc: 'Une machine de plus, jusqu’à la fin.' },
    { id: 'copy', name: 'Un ingrédient en double', icon: ['ui', 'jDoubleIng'], desc: 'Votre plus gros tas grandit de moitié.' },
    {
        id: 'less',
        name: 'Un ingrédient en moins',
        icon: ['ui', 'jMoinsUn'],
        desc: 'Chaque recette demande un ingrédient de moins pendant un quart de la partie.',
    },
    { id: 'half', name: 'Un achat à moitié prix', icon: ['ui', 'jDemi'], desc: 'Le prochain achat coûte la moitié.' },
    { id: 'debtOff', name: 'Une dette effacée', icon: ['ui', 'jDetteOff'], desc: 'Il ne reste rien à rembourser.' },
    { id: 'client', name: 'Un client de plus', icon: ['ui', 'copperBell'], desc: 'Un client arrive, et il paie triple.' },
    { id: 'room', name: 'Dix places de plus', icon: ['ui', 'shelf'], desc: 'La grange gagne dix places.' },
    { id: 'swap', name: 'Une contrainte échangée', icon: ['ui', 'turn'], desc: 'La première contrainte laisse sa place à une autre.' },
    { id: 'peek', name: 'Un œil sur la suite', icon: ['ui', 'search'], desc: 'Le prochain événement et son heure s’affichent.' },
    { id: 'hint', name: 'Un indice sur le secret', icon: ['ui', 'riddle'], desc: 'Le bon objectif se montre tout de suite.' },
    { id: 'leap', name: 'Un bond en avant', icon: ['ui', 'jBond'], desc: 'La ferme avance d’un douzième de la partie, sans que le temps passe.' },
    { id: 'packs', name: 'Un sachet de chaque', icon: ['ui', 'cpGraines'], desc: 'Cinq sachets de graines différentes.' },
    { id: 'clerk', name: 'Un commis', icon: ['villager', 'theo'], desc: 'Théo récolte et arrose pendant un quart de la partie.' },
    { id: 'last', name: 'Les derniers points doublés', icon: ['ui', 'star'], desc: 'Dans le dernier dixième, tout compte double.' },
    // 1.276
    { id: 'perk', name: 'Un avantage de plus', icon: ['ui', 'jDon'], desc: 'Trois avantages s’ouvrent, vous en prenez un.' },
    { id: 'bench', name: 'Deux tours d’établi', icon: ['ui', 'jEtabli'], desc: 'Vos deux prochaines améliorations sont offertes.' },
    // 1.294
    ...BOOSTS4,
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
    // 1.247
    { id: 'rainbow', name: 'Un arc-en-ciel', icon: ['ui', 'w_rainbow'], share: 0, desc: 'Les cinq prochaines récoltes rapportent aussi leur prix.' },
    {
        id: 'fog',
        name: 'Du brouillard',
        icon: ['ui', 'jBrume'],
        share: 0.12,
        desc: 'On ne voit plus ce qui pousse. Les parcelles mûres se récoltent quand même.',
    },
    { id: 'wind', name: 'Un coup de vent', icon: ['ui', 'jVent'], share: 0, desc: 'Il a déplacé toutes les pousses du champ.' },
    { id: 'escape', name: 'Une bête s’échappe', icon: ['animal', 'goat'], share: 0.1, desc: 'Une de vos bêtes se promène, elle reviendra.' },
    { id: 'birth', name: 'Une naissance', icon: ['ui', 'chick'], share: 0, desc: 'Votre pré compte une bête de plus.' },
    { id: 'fox', name: 'Un renard', icon: ['ui', 'jRenard'], share: 0, desc: 'Il a emporté jusqu’à trois produits au pré.' },
    { id: 'swarm', name: 'Un essaim', icon: ['ui', 'hive'], share: 0.06, desc: 'Tout pousse deux fois plus vite.' },
    { id: 'buyer', name: 'Un acheteur pressé', icon: ['ui', 'express'], share: 0, desc: 'Il attend avec vos clients, et il paie triple.' },
    { id: 'peddler', name: 'Le marchand ambulant', icon: ['ui', 'merchant'], share: 0.15, desc: 'Tout s’achète à moitié prix.' },
    {
        id: 'barter',
        name: 'Un voisin échange',
        icon: ['ui', 'loop'],
        share: 0,
        desc: 'Il a pris la moitié de votre plus gros tas, contre autant de ce qui vous sert.',
    },
    { id: 'fair', name: 'Une foire', icon: ['ui', 'fair'], share: 0.12, desc: 'Tout se vend une fois et demie plus cher.' },
    { id: 'bulk', name: 'Un grossiste de passage', icon: ['ui', 'truckIcon'], share: 0.15, desc: 'Les tas de vingt et plus se vendent au double.' },
    { id: 'granny', name: 'Mamie demande un plat', icon: ['ui', 'cake'], share: 0, desc: 'Elle attend avec vos clients, et elle paie quatre fois le prix.' },
    { id: 'critic', name: 'Un critique goûte', icon: ['ui', 'critic'], share: 0.15, desc: 'Tout ce qui sort d’une machine se vend au double.' },
    { id: 'school', name: 'La classe vient goûter', icon: ['ui', 'balloon'], share: 0.15, desc: 'Fruits, légumes et fleurs se vendent au double.' },
    { id: 'contest', name: 'Un concours éclair', icon: ['ui', 'cupGold'], share: 0.12, desc: 'Sortez dix produits avant la fin pour gagner la prime.' },
    { id: 'noWater', name: 'Une coupure d’eau', icon: ['ui', 'jSansEau'], share: 0.1, desc: 'L’arrosoir reste vide pour le moment.' },
    { id: 'goldMach', name: 'Une machine en or', icon: ['ui', 'jMachOr'], share: 0.15, desc: 'Toutes les machines vont deux fois plus vite.' },
    { id: 'bonus', name: 'Un but bonus', icon: ['ui', 'star'], share: 0.25, desc: 'à sortir avant la fin pour gagner la prime.' },
    { id: 'parcel', name: 'Un colis', icon: ['ui', 'packet'], share: 0, desc: 'Dix produits au hasard arrivent en grange.' },
    // 1.276
    { id: 'dew', name: 'Une rosée', icon: ['ui', 'drop'], share: 0.15, desc: 'Tout reste arrosé pendant un moment.' },
    { id: 'harvestMoon', name: 'La lune des moissons', icon: ['ui', 'lune'], share: 0.12, desc: 'Chaque récolte donne un produit de plus.' },
    { id: 'hail', name: 'La grêle', icon: ['ui', 'w_snow'], share: 0, desc: 'Les jeunes pousses ont perdu la moitié de leur avance.' },
    { id: 'swallows', name: 'Les hirondelles', icon: ['ui', 'birdhouse'], share: 0.15, desc: 'Vos bêtes donnent une fois et demie plus vite.' },
    { id: 'ember', name: 'Un bon feu', icon: ['ui', 'jFourneaux'], share: 0.12, desc: 'Un lot sur deux sort en double.' },
    { id: 'flour', name: 'Un sac oublié', icon: ['ui', 'jSac'], share: 0, desc: 'Vingt graines de votre ferme étaient dans la remise.' },
    { id: 'taxman', name: 'Le percepteur', icon: ['ui', 'jTaxe'], share: 0, desc: 'Il a pris un dixième de votre caisse.' },
    { id: 'wedding', name: 'Une noce', icon: ['ui', 'heart'], share: 0, desc: 'Trois clients arrivent, et ils paient double.' },
    { id: 'strikeEnd', name: 'Le marché de nuit', icon: ['ui', 'lantern'], share: 0.12, desc: 'Tout se vend 40 % plus cher.' },
    { id: 'mole', name: 'Une taupe', icon: ['ui', 'stump'], share: 0, desc: 'Elle a retourné deux parcelles : elles sont à dégager.' },
    { id: 'cousin', name: 'Un cousin de passage', icon: ['villager', 'jules'], share: 0.12, desc: 'Il récolte et arrose avec vous.' },
    { id: 'bargain', name: 'Une braderie', icon: ['ui', 'shop'], share: 0.15, desc: 'L’établi est à moitié prix.' },
    { id: 'storm', name: 'Un orage', icon: ['ui', 'w_storm'], share: 0, desc: 'Le champ est arrosé, mais une machine est en panne.' },
    { id: 'windfall', name: 'Une branche chargée', icon: ['item', 'apple'], share: 0, desc: 'Dix produits de votre ferme sont tombés du ciel.' },
    { id: 'festival', name: 'La fête du village', icon: ['ui', 'balloon'], share: 0.1, desc: 'Tout va un tiers plus vite : le champ, le pré et l’atelier.' },
    // 1.294
    ...EVENTS4,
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
// les produits des contrées, pour la malle de voyage : on ne sait pas les faire ici, mais ils se vendent bien
export const JOUR_FAR = Object.values(ITEMS)
    .filter(x => (x.type === 'crop' || x.type === 'tree') && far(x) && !x.needProject && x.sell >= 100)
    .map(x => x.id);
// un produit garde le même rang dans la liste : le code le désigne par ce rang
export const JOUR_PRODUCTS = Object.keys(JOUR_SOURCE)
    .filter(id => {
        const n = jourNeeds(id);
        return n.machines.length <= 3 && n.crops.length + n.trees.length + n.beasts.length <= 4 && !(n.trees.length && n.beasts.length) && n.first <= 3600;
    })
    .slice(0, 512);

// le prix d'une machine ou d'une bête à la ferme d'un jour : bien plus doux que dans la vraie
export const jourPrice = cost => Math.max(20, Math.round((Math.sqrt(cost) * 6) / 5) * 5);

// la lettre de Mamie : un conseil selon le but
export const JOUR_TIPS = {
    most: 'Garde tes engrais pour ce qui manque le plus, pas pour ce qui pousse déjà vite.',
    basket: 'Regarde le produit le plus en retard : c’est lui qui décide du nombre de paniers.',
    two: 'Ne remplis pas un plateau avant l’autre, tu travaillerais pour rien.',
    race: 'Sème tout, tout de suite. Une parcelle vide au début, c’est du temps qu’on ne rattrape pas.',
    fortune: 'Achète tôt, vends tard. Les pièces qui dorment ne rapportent rien.',
    orders: 'Garde toujours un peu de chaque produit demandé, tu serviras sans attendre.',
    happy: 'Sers d’abord celui qui vient d’arriver : il a encore tous ses cœurs.',
    variety: 'Une seule récolte de chaque suffit. Change de graine à chaque fois.',
    quality: 'L’engrais fait briller. Mets-le sur les cultures longues et de saison.',
    chain: 'Garde de quoi compter à chaque étape, ne passe pas tout dans la machine.',
    bingo: 'Vise une ligne entière avant de courir après les coins.',
    exact: 'Arrête-toi un peu avant la somme, puis finis à petites ventes.',
    zero: 'Dans les dernières minutes, on ne sème plus : on vide la grange.',
    relay: 'Prépare le produit suivant avant que le quart ne tourne.',
    menu: 'Lance le plat le plus long en premier, le reste viendra pendant ce temps.',
    rainbow: 'Regarde la couleur la plus en retard, et donne-lui tes parcelles.',
    doubles: 'Chaque palier vaut tous les autres réunis. Ne ralentis pas à la fin.',
    ripe: 'Sème d’abord ce qui est long. Et surtout, ne récolte pas trop tôt.',
    streak: 'Ressème dès que tu récoltes, avec ce que tu as sous la main.',
    flock: 'Commence par les bêtes les moins chères, elles paieront les autres.',
    deal: 'Empile un seul produit, et attends un jour de foire.',
    taps: 'Les boutons « Tout » ne comptent que pour un geste.',
    frugal: 'Une récolte rend deux produits. Compte avant de semer.',
    harvest: 'Prends ce qui pousse le plus vite. Ici, une carotte vaut une asperge.',
    cooks: 'N’importe quel lot compte. Garde toutes tes machines occupées.',
    reserve: 'Ne vends que le nécessaire : ce qui dort en grange fait le score.',
    piles: 'Cinq produits faciles, et pas un de plus. Vends les autres.',
    thrift: 'Fais ta fortune avant la mi-temps, et n’y touche plus.',
    wave: 'Prépare tout pendant un quart, et récolte au suivant.',
    steady: 'Un quart raté gâche les autres. Garde de quoi faire d’avance.',
    sellers: 'Le prix ne compte pas : vends beaucoup, vends souvent.',
    stages: 'Garde un peu de tout en grange : le but suivant sera déjà à moitié fait.',
    sweeps: 'Laisse mûrir, puis récolte d’un seul geste. Sept parcelles, ça ne compte pas.',
    five: 'Cinq gros tas de cinq produits. Le sixième ne sert à rien.',
    feast: 'Un plat de chaque suffit. Change de recette dès qu’il est sorti.',
    trades: 'Le plus en retard des trois décide de tout. Va le voir en premier.',
    purse: 'Dépense au début, l’argent reviendra plus vite.',
    raise: 'Commence tout petit. Une première vente trop grosse gâche la suite.',
    bells: 'Laisse mûr ce qui est mûr jusqu’au coup de cloche, puis récolte vite.',
    secret: 'Touche un peu aux trois, tu auras de l’avance quand il se montrera.',
};

// le nom d'une ferme : une partie de chaque liste, tirée de son code
export const JOUR_NAMES = [
    [
        'Le clos',
        'La combe',
        'Le mas',
        'La borde',
        'Le pré',
        'La métairie',
        'Le verger',
        'La grange',
        'Le moulin',
        'La closerie',
        'Le hameau',
        'La lande',
        'Le vallon',
        'La source',
        'Le coteau',
        'La clairière',
    ],
    [
        'des merles',
        'du tilleul',
        'aux mésanges',
        'du renard',
        'des noyers',
        'de la mare',
        'du vieux puits',
        'des coquelicots',
        'du chat gris',
        'des genêts',
        'aux abeilles',
        'du grand chêne',
        'des saules',
        'de la lune',
        'du ruisseau',
        'des lavandes',
        'du hérisson',
        'des trois chemins',
        'aux hirondelles',
        'du bout du monde',
        'des bleuets',
        'de la chouette',
        'du matin',
        'des cerisiers',
    ],
];
