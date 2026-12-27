// Le levain (1.272) : un bocal à nourrir une fois par jour, qui donne son goût aux pains.
export const LEVAIN = {
    lvl: 12,
    flour: 2, // ce qu'il mange de farine à chaque repas
    fade: 0.85, // à chaque repas, les anciens goûts s'estompent un peu
    clear: 0.45, // la part d'un goût pour qu'il prenne le dessus
    sleep: 4, // jours depuis le dernier repas : trois jours entiers sans manger
    wake: 2, // repas pour le réveiller
    wakeShared: 1, // un voisin en garde un morceau : un seul suffit
    fit: 3, // repas d'affilée pour qu'il déborde
    shareTier: 2, // l'âge où l'on peut en donner
    sharePts: 3,
    balanced: 2, // un levain équilibré : +2 % de plus sur les pains
};

// ce que chaque farine lui apporte
export const LEVAIN_FLOURS = {
    flour: { doux: 2 },
    favaFlour: { doux: 1, corse: 2 },
    buckwheatFlour: { corse: 3 },
    oatFlour: { doux: 1, parfume: 1 },
    chickpeaFlour: { corse: 1, parfume: 1 },
    ryeFlour: { corse: 4 },
};
// la petite douceur, facultative
export const LEVAIN_EXTRAS = {
    honey: { parfume: 3 },
    apple: { parfume: 2, doux: 1 },
    cherry: { parfume: 3 },
    grape: { parfume: 3 },
    fig: { parfume: 2, corse: 1 },
};

// fans : les villageois qui aiment ce goût
export const LEVAIN_KINDS = {
    doux: { name: 'Doux', text: 'Une mie tendre, une croûte blonde.', fans: ['odette', 'paul', 'lucie', 'victor', 'ines', 'lea', 'agnes', 'kenji', 'morgane', 'duval'] },
    corse: { name: 'Corsé', text: 'Une croûte sombre, un goût qui reste.', fans: ['gaston', 'marcel', 'gaspard', 'jules', 'bruno', 'yann', 'anselme', 'hugues', 'tuomas', 'ingrid'] },
    parfume: { name: 'Parfumé', text: 'Un pain qui sent le miel et le fruit.', fans: ['rose', 'odile', 'margaux', 'octave', 'maeva', 'tiago', 'agathe', 'idris', 'yasmine', 'mei', 'celestine'] },
    equilibre: { name: 'Équilibré', text: 'Aucun goût ne couvre les autres.', fans: [] },
};

// son âge se compte en repas ; pct : ce que gagnent les pains ; pts : l'amitié en plus quand on en livre ou en offre à un amateur
export const LEVAIN_TIERS = [
    { at: 0, name: 'Jeune', pct: 3, pts: 1 },
    { at: 5, name: 'Vif', pct: 5, pts: 1 },
    { at: 15, name: 'Mûr', pct: 7, pts: 2 },
    { at: 40, name: 'Ancien', pct: 9, pts: 2 },
    { at: 100, name: 'Vénérable', pct: 12, pts: 3 },
];

// les pains et les brioches, ceux qui lèvent
export const LEVAIN_BREADS = [
    'bread',
    'baguette',
    'favaBread',
    'shallotFougasse',
    'saffronBrioche',
    'croissant',
    'brioche',
    'oatBread',
    'hempBread',
    'wheyBread',
    'garlicBread',
    'focaccia',
    'pissaladiere',
    'cuminBread',
    'sesameBread',
    'dateBread',
    'batbout',
    'ryeBread',
    'seedRye',
    'nordicFlat',
    'pulla',
];
