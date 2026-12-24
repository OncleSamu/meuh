// 1.255 : le chien de berger. On sort quelques bêtes, on les mène au doigt avec le chien, d'un enclos à l'autre.
// Le terrain se mesure en points : 360 de large, 560 de haut ; on part d'en bas, l'enclos est en haut.

export const BERGER = {
    lvl: 7, // le mouton arrive au niveau 7, le chien au niveau 6
    min: 3, // le plus petit troupeau
    max: 5, // … et le plus grand, avant les rangs du chien
    more: [3, 5, 8], // un rang atteint : une bête de plus
    stages: 3, // étapes d'une sortie
    perDay: 3, // sorties bien payées par jour ; ensuite, une petite part
    after: 0.2,
    walkMs: 4 * 3600e3, // une bête rentrée produit mieux pendant quatre heures
    walk: 1.1,
    rest: { calm: 35, secs: 12 }, // la halte : du calme contre du temps
    extra: 3, // secondes de plus par bête au-delà de cinq
    coins: 2.4, // × la valeur d'une commande, pour une sortie moyenne
    xp: 0.16,
    ref: 240, // les points d'une sortie moyenne
    topRatio: 2.2,
};

export const FIELD = { w: 360, h: 560, fence: 74, margin: 24 };

// ce que fait chaque caractère : v vitesse, r distance à laquelle le chien compte, coh envie de suivre les autres, pts valeur
export const TEMPERS = {
    gregaire: { name: 'Grégaire', hint: 'suit les autres', v: 80, r: 84, coh: 1, pts: 10 },
    placide: { name: 'Placide', hint: 'lente, il faut s’approcher, rien ne l’affole', v: 56, r: 62, coh: 0.5, pts: 12, brave: true, size: 15 },
    nageur: { name: 'Nageur', hint: 'traverse l’eau', v: 66, r: 78, coh: 0.8, pts: 12, swim: true },
    gourmand: { name: 'Gourmand', hint: 's’arrête devant tout ce qui se mange', v: 76, r: 74, coh: 0.35, pts: 16, greedy: true },
    volage: { name: 'Volage', hint: 'court en zigzag', v: 80, r: 68, coh: 0.25, pts: 16, zig: 0.75, size: 11 },
    vif: { name: 'Vif', hint: 'voit le chien de loin et file vite', v: 108, r: 100, coh: 0.45, pts: 18 },
};
export const TEMPER_OF = {
    sheep: 'gregaire',
    ewe: 'gregaire',
    alpaca: 'gregaire',
    cow: 'placide',
    buffalo: 'placide',
    yak: 'placide',
    duck: 'nageur',
    goose: 'nageur',
    capybara: 'nageur',
    goat: 'gourmand',
    mohairGoat: 'gourmand',
    pig: 'gourmand',
    donkey: 'gourmand',
    chicken: 'volage',
    quail: 'volage',
    pigeon: 'volage',
    guinea: 'volage',
    pheasant: 'volage',
    turkey: 'volage',
    peacock: 'volage',
    rabbit: 'vif',
    horse: 'vif',
    ostrich: 'vif',
};

// les lieux : hard de 1 à 3, secs le temps donné
export const LIEUX = {
    pre: { name: 'Le pré aux meules', hard: 1, secs: 50, desc: 'De l’herbe, quelques meules, une large barrière.' },
    murets: { name: 'Les murets', hard: 2, secs: 65, desc: 'Deux murs de pierre et leurs passages, jamais en face l’un de l’autre.' },
    gue: { name: 'Le gué', hard: 2, secs: 55, desc: 'La rivière se passe sur les pierres plates. Canards et oies s’en moquent.' },
    potager: { name: 'Le potager de Mamie', hard: 2, secs: 60, desc: 'Des salades partout. Les gourmands n’iront pas plus loin sans vous.' },
    tracteur: { name: 'Le chemin du tracteur', hard: 2, secs: 55, desc: 'Un tracteur passe et repasse : laissez-le filer avant de traverser.' },
    vent: { name: 'Le plateau venteux', hard: 2, secs: 55, desc: 'Des rafales poussent tout le monde de côté.' },
    pont: { name: 'Le vieux pont', hard: 3, secs: 60, desc: 'Un seul pont, étroit. On passe l’un derrière l’autre.' },
    tri: { name: 'Le parc de tri', hard: 3, secs: 60, desc: 'Deux barrières : chacun la sienne, d’après l’image accrochée au-dessus.' },
    nuit: { name: 'Le bois à la nuit', hard: 3, secs: 60, desc: 'On ne voit qu’autour du chien. Écoutez les cloches.' },
    renard: { name: 'La lisière au renard', hard: 3, secs: 55, desc: 'Il rôde et vise la bête isolée. Votre chien lui fait peur.' },
    neige: { name: 'Le col enneigé', hard: 3, secs: 55, desc: 'Tout glisse : le chien comme les bêtes.' },
};
export const HARD_MULT = [0, 1, 1.3, 1.6];

// ce que le chien apprend : un point par rang gagné, trois degrés par leçon
export const LESSONS = {
    foulee: { name: 'Foulée', desc: 'Il court plus vite', step: 0.09 },
    voix: { name: 'Voix', desc: 'Son aboiement porte plus loin et revient plus tôt', step: 0.16 },
    doigte: { name: 'Doigté', desc: 'Il peut s’approcher de plus près sans affoler personne', step: 0.2 },
    flair: { name: 'Flair', desc: 'Une trouvaille de plus à ramasser à chaque étape', step: 1 },
};
export const LESSON_MAX = 3;
export const DOG_RANKS = [0, 10, 24, 42, 64, 90, 120, 154, 192, 234, 280, 330, 385];
export const DOG_TITLES = ['Chiot de ferme', 'Apprenti', 'Bon gardien', 'Chien de troupeau', 'Meneur', 'Maître du troupeau'];

// la cloche d'une bête, selon ses sorties
export const BELLS = [
    { id: 'belliron', n: 1, name: 'cloche de fer' },
    { id: 'bellcopper', n: 8, name: 'cloche de cuivre' },
    { id: 'bellgold', n: 25, name: 'cloche d’or' },
];

export const DOGRUN = { speed: 205, lie: 0.45, panic: 31, barkR: 125, barkCd: 4 };
export const FOX = { speed: 78, first: 4, back: 6, fear: 66 };
export const WIND = { every: 3.5, blow: 1.8, push: 82 };
export const TRACTOR = { speed: 120, every: 3.2, warn: 1.3, near: 50 };
