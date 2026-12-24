// Les casse-tête du jour : leurs niveaux, leurs tailles et leur récompense, communs aux trois jeux.
export const PUZZLES = {
    enclos: { name: 'Les Enclos', tab: 'Enclos', lvl: 5, icon: ['ui', 'whitefence'] },
    ruches: { name: 'Les Ruches', tab: 'Ruches', lvl: 6, icon: ['ui', 'hive'] },
    tournee: { name: 'La Tournée', tab: 'Tournée', lvl: 7, icon: ['truck', ''] },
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
