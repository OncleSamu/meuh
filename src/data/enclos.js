// 1.257 : Les Enclos, le casse-tête du jour. Chaque bête veut son nombre de cases. Les règles sont dans systems/enclos.js.
export const PEN_BEASTS = {
    rabbit: { n: 2, name: 'Le lapin' },
    chicken: { n: 3, name: 'La poule' },
    sheep: { n: 4, name: 'Le mouton' },
    duck: { n: 4, name: 'Le canard', pond: true },
    goat: { n: 6, name: 'La chèvre', noSalad: true },
    cow: { n: 6, name: 'La vache' },
    horse: { n: 8, name: 'Le cheval' },
};

// N : le côté du pré
export const PEN_SIZES = {
    petite: { N: 5, salads: 2, kinds: ['rabbit', 'chicken', 'sheep', 'duck', 'goat', 'cow'] },
    moyenne: { N: 6, salads: 3, kinds: Object.keys(PEN_BEASTS) },
    grande: { N: 8, salads: 5, kinds: Object.keys(PEN_BEASTS) },
};
