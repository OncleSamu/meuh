// Les casse-tête du jour : leurs niveaux, leurs tailles et leur récompense, communs à tous les jeux.
export const PUZZLES = {
    enclos: { name: 'Les Enclos', tab: 'Enclos', lvl: 5, icon: ['ui', 'whitefence'] },
    ruches: { name: 'Les Ruches', tab: 'Ruches', lvl: 6, icon: ['ui', 'hive'] },
    tournee: { name: 'La Tournée', tab: 'Tournée', lvl: 7, icon: ['truck', ''] },
    nuit: { name: 'Jour et Nuit', tab: 'Jour/Nuit', lvl: 8, icon: ['ui', 'w_sun'] },
    irrigation: { name: 'L’Irrigation', tab: 'Irrigation', lvl: 9, icon: ['ui', 'drop'] },
    sentiers: { name: 'Les Sentiers', tab: 'Sentiers', lvl: 10, icon: ['ui', 'sentiers'] },
};
// pay : la récompense, en part d'une commande du tableau
export const PUZZLE_SIZES = {
    petite: { name: 'Petite', pay: 0.5 },
    moyenne: { name: 'Moyenne', pay: 1 },
    grande: { name: 'Grande', pay: 1.8 },
};
export const PUZZLE_PAY = {
    hint: 0.25, // ce que chaque indice retire
    min: 0.25,
    xp: 0.16, // l'expérience, en part des pièces
};

// Les Ruches : N ruches sur un carré de N cases de côté ; hard : les tours de déduction demandés
export const HIVE_SIZES = { petite: { N: 6, hard: 1 }, moyenne: { N: 7, hard: 2 }, grande: { N: 8, hard: 2 } };
// La Tournée : les maisons à servir et les haies au plus
export const TOUR_SIZES = { petite: { N: 5, stops: 5, hedges: 4 }, moyenne: { N: 6, stops: 7, hedges: 7 }, grande: { N: 7, stops: 9, hedges: 10 } };
// Jour et Nuit : signs, les signes gardés au plus ; hard : la déduction ligne entière est demandée, pas seulement les voisins
export const NIGHT_SIZES = { petite: { N: 4, signs: 3, hard: false }, moyenne: { N: 6, signs: 6, hard: true }, grande: { N: 8, signs: 10, hard: true } };
// L'Irrigation : tous les tuyaux partent du puits, un légume au bout de chacun
export const PIPE_SIZES = { petite: { N: 5 }, moyenne: { N: 6 }, grande: { N: 8 } };
export const PIPE_VEGS = ['carrot', 'tomato', 'lettuce', 'corn', 'pumpkin', 'eggplant', 'radish'];
// Les Sentiers : pairs, les bêtes à nourrir ; long : les cases du plus long chemin, au plus
export const TRAIL_SIZES = { petite: { N: 5, pairs: 4, long: 10 }, moyenne: { N: 6, pairs: 5, long: 13 }, grande: { N: 8, pairs: 7, long: 18 } };
// food : ce qui remplit la mangeoire ; color : le chemin
export const TRAIL_BEASTS = {
    cow: { name: 'la vache', food: 'wheat', color: '#4f93dc' },
    rabbit: { name: 'le lapin', food: 'carrot', color: '#f08a2c' },
    chicken: { name: 'la poule', food: 'corn', color: '#f7d23e' },
    pig: { name: 'le cochon', food: 'beet', color: '#f59abc' },
    horse: { name: 'le cheval', food: 'apple', color: '#d9483b' },
    goat: { name: 'la chèvre', food: 'cabbage', color: '#9a6bd0' },
    sheep: { name: 'le mouton', food: 'turnip', color: '#f7f1e3' },
};
