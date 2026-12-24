// 1.257 : Les Enclos, le casse-tête du jour. Chaque bête veut son nombre de cases. Les règles sont dans systems/enclos.js.
export const ENCLOS = {
    lvl: 5,
    hintCut: 0.25, // ce que chaque indice retire de la récompense
    minPay: 0.25,
    xp: 0.16, // l'expérience, en part des pièces
};

export const PEN_BEASTS = {
    rabbit: { n: 2, name: 'Le lapin' },
    chicken: { n: 3, name: 'La poule' },
    sheep: { n: 4, name: 'Le mouton' },
    duck: { n: 4, name: 'Le canard', pond: true },
    goat: { n: 6, name: 'La chèvre', noSalad: true },
    cow: { n: 6, name: 'La vache' },
    horse: { n: 8, name: 'Le cheval' },
};

// N : le côté du pré ; pay : la récompense, en part d'une commande du tableau
export const PEN_SIZES = {
    petite: { name: 'Petite', N: 5, salads: 2, pay: 0.5, kinds: ['rabbit', 'chicken', 'sheep', 'duck', 'goat', 'cow'] },
    moyenne: { name: 'Moyenne', N: 6, salads: 3, pay: 1, kinds: Object.keys(PEN_BEASTS) },
    grande: { name: 'Grande', N: 8, salads: 5, pay: 1.8, kinds: Object.keys(PEN_BEASTS) },
};
