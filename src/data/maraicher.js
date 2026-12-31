// La ferme du maraîcher et ce qu'elle est seule à avoir : la rotation des cultures, le jardin conservatoire,
// les paniers de saison et les graines anciennes. La ferme entière et les autres métiers n'en voient rien.

export const MARA = { jardin: 6, terre: 10, plan: 20, paniers: 40, mots: 48, graines: 52, visites: 60, grand: 70, charrette: 80 };

// ---------------- les familles ----------------
// les quatre premières se suivent dans la rotation ; les deux autres changent de famille, sans être dans la suite
export const MARA_GROUPES = {
    leg: { name: 'Légumineuses', un: 'une légumineuse', des: 'des légumineuses', icon: 'peas', text: 'Elles nourrissent la terre.', ids: ['peas', 'favaBean', 'greenBean', 'lentil', 'soy', 'chickpea', 'peanut', 'redBean'] },
    feuille: { name: 'Feuilles et tiges', un: 'un légume à feuilles', des: 'des légumes à feuilles', icon: 'lettuce', text: 'Elles profitent de la terre nourrie.', ids: ['lettuce', 'spinach', 'rhubarb', 'fennel', 'cabbage', 'broccoli', 'cauliflower', 'asparagus', 'chicory', 'artichoke', 'endive', 'bambooShoot', 'bokChoy'] },
    fruit: { name: 'Fruits et courges', un: 'un légume à fruits', des: 'des légumes à fruits', icon: 'tomato', text: 'Ils ont encore de quoi manger.', ids: ['tomato', 'cucumber', 'strawberry', 'pepper', 'eggplant', 'zucchini', 'raspberry', 'potimarron', 'pumpkin', 'melon', 'watermelon', 'espelette', 'butternut', 'blueberry', 'pineapple', 'passionFruit', 'blackberry', 'blackcurrant', 'islandChili', 'lingonberry', 'cloudberry'] },
    racine: { name: 'Racines et bulbes', un: 'une racine ou un bulbe', des: 'des racines et des bulbes', icon: 'carrot', text: 'Elles se contentent de peu.', ids: ['carrot', 'radish', 'onion', 'beet', 'potato', 'turnip', 'leek', 'parsnip', 'garlic', 'shallot', 'topinambour', 'wasabi', 'sweetPotato', 'ginger', 'cassava', 'taro', 'turmeric', 'lotus'] },
    grain: { name: 'Grains et fibres', un: 'une céréale ou une plante à grains', des: 'des céréales', icon: 'wheat', text: 'Entre deux légumes, elles changent la terre.', ids: ['wheat', 'corn', 'sunflower', 'cotton', 'flax', 'buckwheat', 'mustard', 'rice', 'oat', 'hemp', 'barley', 'sugarcane', 'sesame', 'sorghum', 'rye'] },
    fleur: { name: 'Herbes et fleurs', un: 'une herbe ou une fleur', des: 'des herbes et des fleurs', icon: 'lavender', text: 'Entre deux légumes, elles changent la terre.', ids: ['saffron', 'lavender', 'basil', 'thyme', 'chamomile', 'mint', 'tea', 'hop', 'cacao', 'vanilla', 'tiare', 'lemongrass', 'peppercorn', 'genepi', 'orchid', 'aloe', 'hibiscus', 'patchouli', 'cumin', 'coriander', 'shiitake'] },
};
export const MARA_SUITE = ['leg', 'feuille', 'fruit', 'racine'];
const DE = Object.fromEntries(Object.entries(MARA_GROUPES).flatMap(([g, x]) => x.ids.map(id => [id, g])));
export const maraGroupe = id => DE[id] || null;

// ---------------- la terre d'une parcelle : cinq états ----------------
export const MARA_TERRES = [
    { name: 'Terre épuisée', col: '#e3cda4', speed: 0.88, extra: 0, text: 'pousse −12 %' },
    { name: 'Terre fatiguée', col: '#c9a273', speed: 0.95, extra: 0, text: 'pousse −5 %' },
    { name: 'Bonne terre', col: '#a06d3f', speed: 1, extra: 0, text: 'rien à signaler' },
    { name: 'Terre riche', col: '#74482a', speed: 1.1, extra: 0.05, text: 'pousse +10 %, un légume de plus une fois sur vingt' },
    { name: 'Terre noire', col: '#43281a', speed: 1.2, extra: 0.15, text: 'pousse +20 %, un légume de plus une fois sur sept' },
];
export const MARA_TERRE_DEBUT = 2;

// ---------------- la lune du jardinier : une sorte de plantes par jour ----------------
export const MARA_LUNES = [
    { id: 'racine', name: 'jour des racines', groupes: ['racine'] },
    { id: 'fleur', name: 'jour des fleurs', groupes: ['fleur'] },
    { id: 'feuille', name: 'jour des feuilles', groupes: ['feuille'] },
    { id: 'fruit', name: 'jour des fruits et des graines', groupes: ['fruit', 'leg', 'grain'] },
];
export const MARA_LUNE_QUALITE = 0.08;

// ---------------- le jardin conservatoire ----------------
// chaque carré : son niveau, ses plantes, la botte à donner pour chacune, le prix pour l'inaugurer,
// et ce que gagne ensuite tout le champ (rate, en %)
export const MARA_CARRES = [
    { id: 'racines', lvl: 6, name: 'Le carré des racines', text: 'Sous les ronces, la terre était encore bonne.', ids: ['carrot', 'radish', 'onion', 'beet'], qty: 10, coins: 800, rate: 2 },
    { id: 'soleil', lvl: 14, name: 'Le carré du soleil', text: 'Contre le vieux mur, il fait chaud jusqu’au soir.', ids: ['tomato', 'cucumber', 'strawberry', 'pepper'], qty: 12, coins: 3000, rate: 4 },
    { id: 'feuilles', lvl: 22, name: 'Le carré des feuilles', text: 'Un peu d’ombre, et beaucoup de limaces à surveiller.', ids: ['lettuce', 'spinach', 'rhubarb', 'cabbage', 'broccoli'], qty: 15, coins: 9000, rate: 6 },
    { id: 'gousses', lvl: 30, name: 'Le carré des gousses', text: 'Des rames de noisetier, et tout le monde grimpe.', ids: ['peas', 'favaBean', 'greenBean', 'lentil', 'soy'], qty: 18, coins: 22000, rate: 8 },
    { id: 'courges', lvl: 38, name: 'Le carré des courges', text: 'Elles débordent dans l’allée. On les enjambe.', ids: ['zucchini', 'potimarron', 'pumpkin', 'melon', 'watermelon', 'butternut'], qty: 20, coins: 48000, rate: 10 },
    { id: 'simples', lvl: 46, name: 'Le carré des simples', text: 'Les herbes de Mamie : pour la soupe, le rhume et les armoires.', ids: ['basil', 'thyme', 'lavender', 'chamomile', 'mint', 'fennel'], qty: 25, coins: 85000, rate: 12 },
    { id: 'grains', lvl: 55, name: 'Le carré des grains', text: 'Un tout petit champ de blé, pour montrer aux enfants.', ids: ['wheat', 'corn', 'sunflower', 'buckwheat', 'oat', 'barley'], qty: 30, coins: 140000, rate: 14 },
    { id: 'oublies', lvl: 65, name: 'Le carré des oubliés', text: 'Ceux qu’on ne voyait plus au marché.', ids: ['turnip', 'parsnip', 'topinambour', 'shallot', 'artichoke', 'endive'], qty: 35, coins: 230000, rate: 16 },
    { id: 'baies', lvl: 75, name: 'Le carré des baies', text: 'Le plus petit carré à la fin de l’été : les visiteurs se servent.', ids: ['raspberry', 'blueberry', 'blackberry', 'blackcurrant'], qty: 40, coins: 360000, rate: 18 },
    { id: 'lointains', lvl: 94, name: 'Le carré des lointains', text: 'Des graines venues par bateau, dans les poches des voyageurs.', ids: ['sweetPotato', 'ginger', 'turmeric', 'sesame', 'lotus', 'bokChoy'], qty: 45, coins: 600000, rate: 21 },
    { id: 'votres', lvl: 100, name: 'Le carré de vos variétés', text: 'Celles que personne n’avait avant vous.', ids: [], varietes: 5, qty: 20, coins: 1000000, rate: 25 },
];
export const MARA_FIN = { jours: 7, qty: 10, saffron: 10 }; // le jardin achevé : dix légumes en diamant et des bulbes de safran chaque semaine

// ---------------- les graines anciennes ----------------
// elles sortent d'une terre riche ou noire : la bonne plante, après la bonne famille, à la bonne saison
export const MARA_CHANCE = 0.3;
const V = (id, name, base, apres, saison, tons, hint) => ({ id, name, base, apres, saison, tons, hint });
export const MARA_ANCIENNES = [
    V('carotte', 'Carotte violette', 'carrot', 'fruit', 'automne', [280, 0.42, -0.12], 'Avant d’être orange, elle était de cette couleur. Après les tomates, quand les feuilles tombent.'),
    V('radis', 'Radis noir', 'radish', 'leg', 'automne', [260, 0.08, -0.32], 'On le garde pour la toux de l’hiver. Il aime la place chaude des haricots, en automne.'),
    V('tomate', 'Tomate ananas', 'tomato', 'feuille', 'ete', [40, 0.92, 0.04], 'Jaune dehors, rouge au cœur. Un été, là où la salade a fini.'),
    V('salade', 'Laitue rouge', 'lettuce', 'leg', 'printemps', [345, 0.5, -0.12], 'Elle rougit au printemps, quand les fèves ont nourri la terre.'),
    V('concombre', 'Concombre citron', 'cucumber', 'feuille', 'ete', [52, 0.9, 0.16], 'Rond de goût, jaune de peau. L’été, après les épinards.'),
    V('patate', 'Pomme de terre bleue', 'potato', 'fruit', 'hiver', [255, 0.4, -0.14], 'Sa purée fait rire les enfants. En hiver, après les courges.'),
    V('ail', 'Ail rose', 'garlic', 'fleur', 'printemps', [340, 0.62, 0], 'Il prend la couleur de ses voisines. Au printemps, là où sentait la lavande.'),
    V('pois', 'Pois à cosse violette', 'peas', 'racine', 'printemps', [285, 0.4, -0.1], 'On le trouve sans se pencher. Au printemps, dans la terre remuée par les carottes.'),
    V('fraise', 'Fraise blanche', 'strawberry', 'grain', 'ete', [350, 0.45, 0.4], 'Les merles la croient verte et la laissent. L’été, sur la paille du blé.'),
    V('mais', 'Maïs bleu', 'corn', 'leg', 'ete', [225, 0.42, -0.1], 'Pour des galettes couleur d’orage. L’été, après des pois ou des lentilles.'),
    V('aubergine', 'Aubergine blanche', 'eggplant', 'feuille', 'ete', [48, 0.35, 0.5], 'On jurerait un œuf. L’été, là où poussaient les choux.'),
    V('potiron', 'Potiron bleu', 'pumpkin', 'grain', 'automne', [205, 0.28, 0.02], 'La peau est froide, la chair est douce. En automne, après le maïs.'),
];
export const MARA_PALIERS = [
    { n: 3, coins: 25000, saffron: 6 },
    { n: 6, coins: 70000, saffron: 8 },
    { n: 9, coins: 160000, saffron: 10 },
    { n: MARA_ANCIENNES.length, coins: 400000, saffron: 20 },
];

// ---------------- les paniers de saison ----------------
export const MARA_PANIER = {
    every: 21600, // une tournée toutes les six heures
    cases: 5,
    grandes: 6, // le grand panier
    part: 2, // légumes par case et par abonné
    debut: 3,
    max: 8,
    charrette: 12,
    joie: 5,
    pay: 1.35,
    grand: { coins: 250000, wood: 60, cotton: 40 },
    char: { coins: 450000, hardwood: 40, ironIngot: 20 },
};
// ce qui se file, se brasse ou se met en vase ne va pas dans un panier
export const MARA_PAS_PANIER = ['cotton', 'flax', 'hemp', 'hop', 'cacao', 'sugarcane', 'orchid', 'tiare', 'patchouli', 'aloe', 'genepi', 'saffron'];
// chaque abonné : la famille qu'il attend, et celle qu'il laisse au fond du panier
export const MARA_ABONNES = [
    ['odette', 'racine', 'fruit'], ['paul', 'grain', 'feuille'], ['lucie', 'fruit', 'racine'], ['gaston', 'leg', 'fleur'],
    ['rose', 'fleur', 'racine'], ['marcel', 'racine', 'fleur'], ['jules', 'fruit', 'feuille'], ['odile', 'feuille', 'grain'],
    ['gaspard', 'grain', 'fleur'], ['victor', 'leg', 'feuille'], ['ines', 'feuille', 'racine'], ['bruno', 'fruit', 'leg'],
]; // prettier-ignore

// ---------------- les visites du jardin ----------------
export const MARA_VISITE = { every: 28800, questions: 3, plantes: 8, coins: (lvl, n) => 40 * lvl + 90 * n };
