// Le salon des cartes (1.281) : les 52 cartes, les tables de poker et le caractère des villageois quand ils jouent.
// Une carte est un nombre de 0 à 51 : couleur = c / 13 (pique, cœur, carreau, trèfle), rang = c % 13 (0 pour le deux, 12 pour l'as).
export const SUITS = ['pique', 'coeur', 'carreau', 'trefle'];
export const RANK_LABEL = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'];
export const SALON = { ch: 28, blackjack: 'casinoSalon', poker: 'casinoCercle' };

// ---------------- le blackjack ----------------
export const BJ = {
    decks: 6,
    // on remélange quand il reste moins d'un quart du sabot
    cut: 0.25,
    // la mise la plus haute, en nombre de fois la limite d'un plein à la roulette
    maxMul: 5,
    hands: 3,
};

// ---------------- le poker ----------------
// sb, bb : les blindes ; cave : ce qu'on pose sur la table pour s'asseoir ; grade : la carte de membre demandée
export const POKER_TABLES = [
    { id: 0, name: 'La petite table', sb: 5, bb: 10, cave: 1000, grade: 0 },
    { id: 1, name: 'La table du cercle', sb: 25, bb: 50, cave: 5000, grade: 1 },
    { id: 2, name: 'La grande table', sb: 100, bb: 200, cave: 20000, grade: 3 },
];
// la maison garde 5 % des pots qui voient le flop, trois grosses blindes au plus
export const RAKE = { part: 0.05, cap: 3 };

// bj : leur façon de jouer au blackjack (systems/blackjack.js).
// pk : vpip = part des mains jouées, agg = goût de la relance, bluff = bluffs, call = mal à se coucher (de 0 à 1).
export const PLAYERS = {
    marcel: {
        bj: 'banque',
        pk: { vpip: 0.42, agg: 0.25, bluff: 0.05, call: 0.8 },
        style: 'Marcel paie pour voir, presque toujours.',
        raise: ['Allez, je remets l’ancre.', 'Celle-là, je la sens bien.'],
        call: ['Je paie pour voir.', 'Un pêcheur ne lâche pas sa ligne.'],
        fold: ['Je rends le filet.'],
        win: ['Ça mordait !', 'La patience, voilà tout.'],
        lose: ['Elle m’a filé entre les doigts.'],
    },
    odette: {
        bj: 'prudent',
        pk: { vpip: 0.17, agg: 0.45, bluff: 0.02, call: 0.2 },
        style: 'Odette attend les belles mains. Quand elle relance, elle a du jeu.',
        raise: ['J’ai ce qu’il faut, mon petit.', 'Je relance, tout doucement.'],
        call: ['Je suis, par curiosité.'],
        fold: ['Très peu pour moi.', 'Je garde mes sous.'],
        win: ['Merci, mes chéris.', 'Et une tournée de confiture !'],
        lose: ['Oh, le petit coquin.'],
    },
    gaston: {
        bj: 'hardi',
        pk: { vpip: 0.5, agg: 0.75, bluff: 0.28, call: 0.45 },
        style: 'Gaston joue beaucoup et relance fort, même sans rien.',
        raise: ['On fait monter la sauce !', 'Je sale un peu.', 'Feu vif !'],
        call: ['Je goûte.'],
        fold: ['Trop cuit.', 'Je retire le plat.'],
        win: ['Et voilà, à table !', 'C’était pourtant pas grand-chose.'],
        lose: ['J’ai eu la main lourde.'],
    },
    paul: {
        bj: 'livre',
        pk: { vpip: 0.24, agg: 0.55, bluff: 0.1, call: 0.25 },
        style: 'Paul calcule ses chances et ne fait pas de cadeau.',
        raise: ['Le calcul est en ma faveur.', 'Je relance, c’est mathématique.'],
        call: ['La cote est bonne.'],
        fold: ['La cote n’y est pas.', 'Je note, et je passe.'],
        win: ['Conforme aux probabilités.'],
        lose: ['Une chance sur douze. C’est tombé.'],
    },
    morgane: {
        bj: 'livre',
        pk: { vpip: 0.32, agg: 0.7, bluff: 0.2, call: 0.3 },
        style: 'Morgane attaque dès que la table hésite.',
        raise: ['À l’abordage !', 'Toutes voiles dehors.'],
        call: ['Je reste à bord.'],
        fold: ['Je vire de bord.'],
        win: ['Belle prise !', 'Le trésor est à moi.'],
        lose: ['Avarie. On répare.'],
    },
    rose: {
        bj: 'prudent',
        pk: { vpip: 0.36, agg: 0.2, bluff: 0.04, call: 0.6 },
        style: 'Rose suit souvent, relance rarement. Méfiance quand elle le fait.',
        raise: ['Celle-ci est en fleur.', 'Je mets un peu d’engrais.'],
        call: ['Je l’arrose encore un peu.'],
        fold: ['Elle est fanée.'],
        win: ['Quel joli bouquet !'],
        lose: ['Un coup de gel.'],
    },
    hugues: {
        bj: 'banque',
        pk: { vpip: 0.28, agg: 0.4, bluff: 0.35, call: 0.35 },
        style: 'Frère Hugues a l’air honnête. Il bluffe plus que les autres.',
        raise: ['En toute humilité, je relance.', 'Ayez foi en ma relance.'],
        call: ['Je vous accompagne, mon enfant.'],
        fold: ['Je me retire dans ma cellule.'],
        win: ['Le toit de l’abbaye vous remercie.', 'Dieu me pardonne.'],
        lose: ['Je l’ai bien cherché.'],
    },
    lucie: {
        bj: 'livre',
        pk: { vpip: 0.21, agg: 0.35, bluff: 0.06, call: 0.35 },
        style: 'Lucie joue comme dans le manuel, sans surprise.',
        raise: ['Je lève le doigt : je relance.', 'Leçon numéro un.'],
        call: ['Je suis, avec attention.'],
        fold: ['Je rends ma copie.', 'Je passe mon tour.'],
        win: ['Très bien, au tableau !'],
        lose: ['Hors sujet.'],
    },
};
// Célestine, au blackjack puis au poker
export const DEALER = {
    first: 'Posez une plaque sur votre case, et je donne les cartes.',
    open: ['Faites vos jeux.', 'Les cartes sont battues.', 'Une place vous attend.'],
    deal: 'Je donne.',
    ins: 'J’ai un as. Voulez-vous une assurance ?',
    turn: 'À vous de parler.',
    bank: 'La banque tire.',
    shuffle: 'Je bats les six jeux.',
};
