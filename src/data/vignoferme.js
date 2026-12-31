// Ce que la ferme du vigneron est seule à avoir : le temps qui marque chaque millésime, les visites de cave,
// le foudre du siècle, le classement des grands crus et l'appellation. La ferme entière et les autres métiers n'en voient rien.

export const VIGNO = { mil: 6, visites: 40, foudre: 50, rang: 62, aoc: 72, grande: 82 };

// ---------------- le millésime ----------------
// chaque jour, le temps qu'il fait dans les vignes et deux gestes au choix : chacun laisse sa marque.
// Après cinq jours, on baptise le millésime : les vins mis en cuve ensuite le portent.
export const VIGNO_JOURS = 5;
export const VIGNO_TRAITS = {
    soleil: { name: 'Soleil', icon: ['ui', 'vignoSoleil'], fams: ['red', 'mutated'], nom: 'solaire' },
    fruit: { name: 'Fruit', icon: ['ui', 'vignoFruit'], fams: ['rose', 'sweet'], nom: 'fruité' },
    frais: { name: 'Fraîcheur', icon: ['ui', 'vignoFrais'], fams: ['white', 'champagne'], nom: 'vif' },
};
const g = (name, trait, cost) => ({ name, trait, ...(cost ? { cost } : {}) });
export const VIGNO_TEMPS = [
    { id: 'gel', name: 'Gelée blanche', text: 'Il a gelé cette nuit. Les jeunes pousses sont toutes blanches.', gestes: [g('Allumer des feux', 'fruit', { wood: 3 }), g('Laisser fondre', 'frais')] },
    { id: 'soleil', name: 'Plein soleil', text: 'Pas un nuage depuis trois jours. La terre est chaude.', gestes: [g('Laisser dorer', 'soleil'), g('Arroser le soir', 'frais')] },
    { id: 'vent', name: 'Grand vent', text: 'Le vent secoue les rangs et sèche les grappes.', gestes: [g('Attacher les sarments', 'fruit'), g('Le laisser sécher', 'soleil')] },
    { id: 'pluie', name: 'Longue pluie', text: 'L’eau ruisselle entre les rangs. Les feuilles sont lourdes.', gestes: [g('Effeuiller', 'soleil'), g('Laisser l’herbe boire', 'frais')] },
    { id: 'doux', name: 'Temps doux', text: 'Un ciel clair, une brise légère. La vigne pousse à vue d’œil.', gestes: [g('Éclaircir les grappes', 'soleil'), g('Garder tout le fruit', 'fruit')] },
    { id: 'brume', name: 'Brume du matin', text: 'La brume monte de la rivière et couvre les coteaux.', gestes: [g('Trier à la main', 'fruit'), g('Attendre l’éclaircie', 'frais')] },
    { id: 'grele', name: 'Menace de grêle', text: 'De gros nuages noirs arrivent par la colline.', gestes: [g('Tendre les filets', 'fruit', { plank: 1 }), g('Couper l’abîmé', 'frais')] },
    { id: 'orage', name: 'Chaleur d’orage', text: 'L’air est lourd. Le raisin mûrit d’un coup.', gestes: [g('Attendre encore', 'soleil'), g('Cueillir quelques grains', 'fruit')] },
];
// ce que vaut le millésime selon les jours passés du même côté
export const VIGNO_FORCE = {
    2: { mult: 1.1, name: () => 'Millésime d’équilibre', prix: 60 },
    3: { mult: 1.15, name: t => `Millésime ${t}`, prix: 60 },
    4: { mult: 1.22, name: t => `Beau millésime ${t}`, prix: 150 },
    5: { mult: 1.32, name: t => `Grand millésime ${t}`, prix: 400 },
};
export const VIGNO_GARDES = 40; // millésimes gardés au carnet

// ---------------- les visites de cave ----------------
export const VIGNO_VISITES = {
    every: 5 * 3600, // secondes
    max: 2,
    n: 3,
    base: 1, // la part de prix payée, puis « per » par cœur
    per: 0.2,
    who: ['gaston', 'margaux', 'odile', 'marcel', 'morgane', 'gaspard', 'octave', 'bruno', 'anselme'],
    grande: { n: 5, wait: 7, per: 0.25 }, // jours
};
export const VIGNO_ENVIES = [
    { id: 'robes', text: 'une robe différente à chaque verre' },
    { id: 'terroir', text: 'des vins d’un seul et même terroir' },
    { id: 'bois', text: 'des vins au boisé d’au moins 3' },
    { id: 'frais', text: 'des vins à la fraîcheur d’au moins 3' },
    { id: 'fruit', text: 'des vins au fruit d’au moins 3' },
    { id: 'bulles', text: 'finir sur des bulles' },
    { id: 'doux', text: 'finir sur un vin liquoreux' },
    { id: 'cru', text: 'goûter au moins un Grand Cru du carnet' },
    { id: 'annees', text: 'comparer au moins deux millésimes' },
];
// le livre d'or : chaque palier fait aussi payer toutes les visites 5 % de plus
export const VIGNO_LIVRE = [
    { n: 15, coins: 20000 },
    { n: 40, coins: 60000 },
    { n: 80, coins: 150000, rubans: 1 },
    { n: 150, coins: 350000 },
    { n: 250, coins: 800000, rubans: 2 },
];
export const VIGNO_LIVRE_PAY = 0.05;

// ---------------- le foudre du siècle ----------------
// dix couches, chacune d'un millésime plus récent que la précédente
export const VIGNO_COUCHE = 12; // bouteilles
export const VIGNO_COUCHES = [
    { lvl: 50, stars: 1, coins: 20000 },
    { lvl: 55, stars: 1, coins: 40000 },
    { lvl: 60, stars: 2, coins: 70000 },
    { lvl: 65, stars: 2, coins: 110000 },
    { lvl: 70, stars: 2, coins: 160000 },
    { lvl: 75, stars: 2, coins: 230000 },
    { lvl: 80, stars: 3, coins: 320000 },
    { lvl: 85, stars: 3, coins: 430000 },
    { lvl: 90, stars: 3, coins: 560000 },
    { lvl: 100, stars: 3, coins: 1000000, force: 5 },
];
export const VIGNO_COUCHE_VAL = 0.015; // chaque couche : tous les vins du vignoble 1,5 % plus chers
export const VIGNO_FIN_VAL = 0.25; // le foudre plein
export const VIGNO_SIECLE = { jours: 7, n: 6, prix: 9000 };

// ---------------- le classement des grands crus ----------------
// du treizième au premier ; chaque maison défend une robe
export const VIGNO_MAISONS = [
    { name: 'Clos des Hirondelles', fam: 'rose', note: 40 },
    { name: 'Le Pressoir Bleu', fam: 'white', note: 43 },
    { name: 'Mas de la Cigale', fam: 'red', note: 46 },
    { name: 'Les Trois Futailles', fam: 'sweet', note: 49 },
    { name: 'Domaine du Vieux Puits', fam: 'champagne', note: 52 },
    { name: 'La Treille d’Ancolie', fam: 'mutated', note: 55 },
    { name: 'Clos du Hérisson', fam: 'white', note: 58 },
    { name: 'Château Brindille', fam: 'red', note: 61 },
    { name: 'Les Hauts de Rosée', fam: 'rose', note: 63 },
    { name: 'Maison Pampelune', fam: 'champagne', note: 66 },
    { name: 'Domaine des Neuf Lunes', fam: 'sweet', note: 68 },
    { name: 'Château Valombre', fam: 'red', note: 71 },
];
export const VIGNO_PRIX = place => 12000 * (14 - place); // en prenant cette place
export const VIGNO_DEFI = { jours: 7, note: [62, 72], coins: 200000 }; // une fois premier : un prétendant par semaine

// ---------------- l'appellation ----------------
// plus la règle est stricte, plus les vins qui la suivent valent cher
export const VIGNO_AOC = { bonus: [0, 0.05, 0.1, 0.17, 0.25], jours: 7 };
