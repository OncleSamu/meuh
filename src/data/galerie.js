// La galerie des machines à sous du Trèfle d'or (1.282).
// Comme de vraies machines : chaque rouleau est une bande de symboles, l'arrêt est tiré au hasard, tout le reste s'en déduit.
export const GALERIE = { ch: 29, room: 'casinoGalerie', jackpot: 'casinoTourelle', perGame: 4 };

// écrire une bande : 'cerise cloche…' en raccourci
const strip = (map, s) => [...s].map(c => map[c]);

// ---------------- Les Trois Cerises : trois rouleaux, une ligne, un levier ----------------
const A = { c: 'cerise', p: 'prune', l: 'cloche', f: 'fer', b: 'barre', s: 'sept' };
// ---------------- La Grande Récolte : cinq rouleaux, vingt lignes, des tours gratuits ----------------
const B = { b: 'ble', c: 'carotte', t: 'tomate', m: 'mais', r: 'raisin', o: 'potiron', n: 'miel', g: 'tracteur', w: 'vache', s: 'soleil' };
// ---------------- Le Grand Trèfle : trois rouleaux, cinq lignes, un jackpot qui monte ----------------
const C = { c: 'cerise', p: 'prune', l: 'cloche', f: 'fer', b: 'barre', s: 'sept', t: 'trefle' };

export const SLOTS = {
    cerises: {
        id: 'cerises',
        name: 'Les Trois Cerises',
        sub: 'Trois rouleaux, une ligne et un levier, comme en 1899',
        project: 'casinoGalerie',
        rows: 3,
        lines: [[1, 1, 1]],
        coins: [5, 10, 25, 50, 100, 200, 500, 1000],
        strips: [strip(A, 'cplfcpbclpfcpslcpbfpcl'), strip(A, 'pclpfcplbpcflpscplfbpl'), strip(A, 'lpfpblpcfplpbflpspfplb')],
        // combinaison : fois la mise. '*' : n'importe quel symbole
        pays: [
            [['sept', 'sept', 'sept'], 400],
            [['barre', 'barre', 'barre'], 60],
            [['fer', 'fer', 'fer'], 20],
            [['cloche', 'cloche', 'cloche'], 14],
            [['cerise', 'cerise', 'cerise'], 10],
            [['prune', 'prune', 'prune'], 7],
            [['cerise', 'cerise', '*'], 4],
            [['cerise', '*', '*'], 1],
        ],
    },
    recolte: {
        id: 'recolte',
        name: 'La Grande Récolte',
        sub: 'Cinq rouleaux, vingt lignes et des tours gratuits',
        project: 'casinoGalerie',
        rows: 3,
        coins: [1, 2, 5, 10, 20, 50],
        lines: [
            [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2],
            [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0],
            [2, 1, 1, 1, 2], [1, 0, 1, 2, 1], [1, 2, 1, 0, 1], [0, 1, 0, 1, 0], [2, 1, 2, 1, 2],
            [1, 1, 0, 1, 1], [1, 1, 2, 1, 1], [0, 2, 0, 2, 0], [2, 0, 2, 0, 2], [0, 2, 2, 2, 0],
        ],
        strips: [
            strip(B, 'bcmtgbrcotbnmcwbtrcmosbctgnrbmcto'),
            strip(B, 'tbcrmbwtcnobtmcrsbgtcmbortwcbnmtc'),
            strip(B, 'cmbtorcbwmtncbsrtcmbgotcbrwmtbcno'),
            strip(B, 'mtcbnrtwbcmotbcgrtbsmcbtonwcrbtmc'),
            strip(B, 'bctmrobctnbmgcrtbwcmtsobrctmbnotc'),
        ],
        wild: 'vache',
        scatter: 'soleil',
        // fois la mise par ligne, pour 3, 4 et 5 symboles de gauche à droite
        table: {
            vache: [50, 250, 1500],
            tracteur: [40, 150, 750],
            miel: [30, 100, 400],
            potiron: [20, 75, 300],
            raisin: [15, 60, 200],
            mais: [10, 35, 150],
            tomate: [8, 30, 120],
            carotte: [6, 20, 100],
            ble: [6, 20, 100],
        },
        // les soleils paient n'importe où, en fois la mise totale, et donnent des tours gratuits à gains doublés
        scatters: { 3: 2, 4: 10, 5: 100 },
        free: 10,
        freeMul: 2,
        freeMax: 100,
    },
    trefle: {
        id: 'trefle',
        name: 'Le Grand Trèfle',
        sub: 'Cinq lignes et un jackpot qui monte tout seul',
        project: 'casinoTourelle',
        rows: 3,
        coins: [25],
        lines: [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]],
        strips: [strip(C, 'cplfcpblcpstcfplbpcfpl'), strip(C, 'plcfpblpctpflcpbslpcfl'), strip(C, 'lpfblpflpcbptlfpslpbfl')],
        pays: [
            [['trefle', 'trefle', 'trefle'], 'jackpot'],
            [['sept', 'sept', 'sept'], 300],
            [['barre', 'barre', 'barre'], 60],
            [['fer', 'fer', 'fer'], 25],
            [['cerise', 'cerise', 'cerise'], 20],
            [['cloche', 'cloche', 'cloche'], 15],
            [['prune', 'prune', 'prune'], 8],
            [['cerise', 'cerise', '*'], 4],
            [['cerise', '*', '*'], 1],
        ],
        // le jackpot : il repart de seed, prend sa part de chaque mise, et monte aussi quand les villageois jouent (par heure)
        jackpot: { seed: 20000, part: 0.02, hour: 60, cap: 150000 },
    },
};

// Qui joue à la machine d'à côté. open : en s'asseyant ; win, lose, big : ce qu'il dit de votre tour ; free : quand le soleil se lève.
export const NEIGHBORS = {
    odette: {
        open: ['Celle-ci est chaude, mon petit.', 'Je lui parle doucement, elle aime ça.'],
        win: ['Je vous l’avais bien dit.', 'De quoi acheter du sucre !'],
        lose: ['Elle boude.', 'Elle rendra, elle rend toujours.'],
        big: ['Oh ! Mes lunettes !', 'Doux Jésus, quelle récolte !'],
        free: ['Des tours gratuits ! Profitez-en.'],
    },
    paul: {
        open: ['Une machine n’a pas de mémoire.', 'J’ai compté les symboles. Rien à faire, c’est du hasard.'],
        win: ['Conforme aux probabilités.', 'Je le note dans mon cahier.'],
        lose: ['Statistiquement prévisible.', 'Chaque tour repart de zéro.'],
        big: ['C’est improbable. Bravo.', 'Je dois refaire mes calculs !'],
        free: ['Dix tours offerts : l’espérance devient positive !'],
    },
    marcel: {
        open: ['J’attends les trois sept.', 'Ça mord doucement, ce soir.'],
        win: ['Belle touche !', 'Une prise, c’est une prise.'],
        lose: ['Relancez la ligne.', 'Trop petit, on rejette.'],
        big: ['Ça, c’est du gros !', 'Il faut une épuisette !'],
        free: ['Le banc de poissons arrive !'],
    },
    lucie: {
        open: ['Mes élèves m’imaginent ailleurs.', 'Une dernière, et je corrige mes copies.'],
        win: ['Bien, très bien.', 'Un bon point !'],
        lose: ['Peut mieux faire.', 'On recommence, avec soin.'],
        big: ['Félicitations du jury !', 'Mention très bien !'],
        free: ['La récréation est arrivée !'],
    },
    gaston: {
        open: ['Le secret, c’est le coup de main.', 'Je la laisse mijoter.'],
        win: ['C’est cuit à point !', 'Servez chaud !'],
        lose: ['Il manque une pincée de sel.', 'Raté, comme un soufflé.'],
        big: ['Quel festin !', 'La maison régale !'],
        free: ['Le dessert est offert !'],
    },
    rose: {
        open: ['J’aime bien les petites lumières.', 'Celle-ci sent la cerise.'],
        win: ['Quel joli bouquet !', 'Ça pousse, ça pousse.'],
        lose: ['Rien n’a fleuri.', 'Je ressèmerai.'],
        big: ['Un champ entier de fleurs !', 'C’est magnifique !'],
        free: ['Le soleil est levé, tout va pousser !'],
    },
};
