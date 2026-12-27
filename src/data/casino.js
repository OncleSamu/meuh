// Le casino du Trèfle d'or (1.280) : la caisse, la carte de membre, les lots et la roulette européenne.
// Une plaque vaut toujours 10 pièces. Rien ici ne dépend d'argent réel.
export const PLAQUE = 10;
export const CASINO = {
    lvl: 54,
    hall: 'casinoHall',
    room: 'casinoRoulette',
    // ce qu'on peut acheter par jour, en part d'une commande de villageois : l'enjeu suit la ferme
    buyOrders: 3,
    // la caisse rachète chaque jour jusqu'au double de cette limite
    sellTimes: 2,
};
// les plaques de la table : valeur, couleur, liseré
export const CHIPS = [
    { v: 5, col: '#c8453a', edge: '#fff3d6' },
    { v: 25, col: '#3f8f4e', edge: '#fff3d6' },
    { v: 100, col: '#2f2a35', edge: '#f2c14e' },
    { v: 500, col: '#6b4696', edge: '#fff3d6' },
    { v: 1000, col: '#d99a26', edge: '#fff7e0' },
];

// La carte de membre : elle monte avec les parties jouées, jamais avec les sommes perdues.
export const GRADES = [
    { id: 'visiteur', name: 'Visiteur', n: 0, gift: 100, max: 200 },
    { id: 'habitue', name: 'Habitué', n: 25, gift: 150, max: 300 },
    { id: 'argent', name: 'Cercle d’argent', n: 100, gift: 200, max: 400 },
    { id: 'or', name: 'Cercle d’or', n: 300, gift: 300, max: 600 },
    { id: 'honneur', name: 'Table d’honneur', n: 800, gift: 500, max: 1000 },
];

// Les lots de la vitrine : des décorations qu'on ne trouve nulle part ailleurs.
export const LOTS = [
    { id: 'casCordon', cost: 3000, grade: 0 },
    { id: 'casGlobes', cost: 8000, grade: 0 },
    { id: 'casBuis', cost: 12000, grade: 0 },
    { id: 'casEnseigne', cost: 18000, grade: 1 },
    { id: 'casTirelire', cost: 24000, grade: 1 },
    { id: 'casAs', cost: 28000, grade: 1 },
    { id: 'casVache', cost: 40000, grade: 2 },
    { id: 'casBandit', cost: 60000, grade: 2 },
    { id: 'casRoue', cost: 90000, grade: 3 },
];

// ---------------- la roulette ----------------
// l'ordre des 37 cases d'un cylindre européen, dans le sens des aiguilles d'une montre
export const WHEEL = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];
export const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const all = Array.from({ length: 36 }, (_, i) => i + 1);
// les mises extérieures : nom, numéros couverts
export const OUTSIDE = {
    rouge: { name: 'Rouge', nums: all.filter(n => REDS.has(n)) },
    noir: { name: 'Noir', nums: all.filter(n => !REDS.has(n)) },
    pair: { name: 'Pair', nums: all.filter(n => n % 2 === 0) },
    impair: { name: 'Impair', nums: all.filter(n => n % 2 === 1) },
    manque: { name: 'Manque (1 à 18)', nums: all.filter(n => n <= 18) },
    passe: { name: 'Passe (19 à 36)', nums: all.filter(n => n > 18) },
    d1: { name: 'Première douzaine', nums: all.filter(n => n <= 12) },
    d2: { name: 'Deuxième douzaine', nums: all.filter(n => n > 12 && n <= 24) },
    d3: { name: 'Troisième douzaine', nums: all.filter(n => n > 24) },
    c1: { name: 'Première colonne', nums: all.filter(n => n % 3 === 1) },
    c2: { name: 'Deuxième colonne', nums: all.filter(n => n % 3 === 2) },
    c3: { name: 'Troisième colonne', nums: all.filter(n => n % 3 === 0) },
};
// les noms des mises sur les numéros, selon le nombre de cases couvertes
export const INSIDE_NAMES = { 1: 'Plein', 2: 'Cheval', 3: 'Transversale', 4: 'Carré', 6: 'Sixain' };
// les annonces : des mises toutes faites, posées d'un geste (une plaque par position, deux quand c'est écrit)
export const ANNOUNCES = {
    voisins: {
        name: 'Voisins du zéro',
        text: '17 numéros autour du zéro, 9 plaques',
        bets: [['0,2,3', 2], ['4,7', 1], ['12,15', 1], ['18,21', 1], ['19,22', 1], ['25,26,28,29', 2], ['32,35', 1]],
    },
    tiers: {
        name: 'Tiers du cylindre',
        text: '12 numéros en face du zéro, 6 plaques',
        bets: [['5,8', 1], ['10,11', 1], ['13,16', 1], ['23,24', 1], ['27,30', 1], ['33,36', 1]],
    },
    orphelins: {
        name: 'Orphelins',
        text: '8 numéros entre les deux, 5 plaques',
        bets: [['1', 1], ['6,9', 1], ['14,17', 1], ['17,20', 1], ['31,34', 1]],
    },
};

// Les habitués de la table. how : leur façon de jouer (systems/roulette.js). col : la couleur de leurs jetons.
export const REGULARS = {
    marcel: {
        col: '#3f7fb5',
        how: 'dixsept',
        bet: ['Le 17. Toujours le 17.', 'Il finira bien par sortir.', 'Le 17, comme mon bateau.'],
        win: ['Le 17 ! Je vous l’avais dit !', 'Trente ans que j’attends ça !'],
        lose: ['Demain, le 17.', 'Il était tout près, celui-là.'],
    },
    odette: {
        col: '#b0588c',
        how: 'double',
        bet: ['Rouge, comme mes confitures.', 'Un peu plus sur le rouge.', 'Je sens le rouge, mon petit.'],
        win: ['Et voilà le travail !', 'De quoi acheter du sucre.'],
        lose: ['Bon. Je double.', 'Ce n’est rien, je double.'],
    },
    gaston: {
        col: '#e08a2f',
        how: 'douzaines',
        bet: ['Deux douzaines, c’est une recette sûre.', 'Je couvre large.', 'Un peu de tout, comme en cuisine.'],
        win: ['C’est cuit à point !', 'La maison régale !'],
        lose: ['Raté de peu, comme un soufflé.', 'Il manquait une pincée de chance.'],
    },
    paul: {
        col: '#4f9d8f',
        how: 'voisins',
        bet: ['D’après mes calculs, les voisins du zéro.', 'Dix-sept numéros sur trente-sept.', 'La bille n’a pas de mémoire.'],
        win: ['Conforme aux prévisions.', 'Je le note dans mon cahier.'],
        lose: ['C’était statistiquement possible.', 'Le hasard a encore raison.'],
    },
    morgane: {
        col: '#6a5bb5',
        how: 'orphelins',
        bet: ['Les orphelins. En mer, on ne laisse personne.', 'Cap sur les orphelins !', 'Je garde le cap.'],
        win: ['Terre en vue !', 'Belle prise !'],
        lose: ['Marée basse, ce soir.', 'On remontera le filet.'],
    },
    rose: {
        col: '#d8688a',
        how: 'chevaux',
        bet: ['Un bouquet de petits numéros.', 'Je sème un peu partout.', 'Celui-ci sent bon.'],
        win: ['Il a fleuri !', 'Quel joli numéro !'],
        lose: ['Il n’a pas pris, celui-là.', 'Je ressèmerai.'],
    },
    hugues: {
        col: '#7a4a2a',
        how: 'carres',
        bet: ['Pour le toit de l’abbaye.', 'Un carré, et une petite prière.', 'Le Seigneur ferme les yeux.'],
        win: ['Le toit vous remercie !', 'Une tournée d’ambrée !'],
        lose: ['Une leçon d’humilité.', 'Le toit attendra.'],
    },
    lucie: {
        col: '#8fae3a',
        how: 'pairs',
        bet: ['Pair, et passe.', 'Mes élèves auraient dit pair.', 'Je révise mes chances simples.'],
        win: ['Très bien, dix sur dix !', 'Un bon point pour moi.'],
        lose: ['Peut mieux faire.', 'À recommencer au propre.'],
    },
};
// Célestine, à la table
export const CROUPIER = {
    open: ['Faites vos jeux.', 'Les jeux sont ouverts.', 'Messieurs dames, faites vos jeux.'],
    spin: 'Les jeux sont faits.',
    stop: 'Rien ne va plus !',
    first: 'Bienvenue à ma table. Choisissez une plaque, puis touchez le tapis.',
};
