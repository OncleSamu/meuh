// 1.221 : Les objets du MeuhCG dessinés à l'encre : pochettes de booster, dos de cartes et gemmes de rareté.
import { C, F, FC, FE, HL, L, O, P } from './kit.js';
import { tcgScene } from './tcg-bg.js';

const TEXT = (x, y, size, inner, extra = '') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-family="Nunito, sans-serif" font-weight="900" text-anchor="middle" ${extra}>${inner}</text>`;
const LOGO = (x, y, size, w) =>
    TEXT(x, y, size, 'MEUH<tspan fill="#ffd95c">CG</tspan>', `fill="#fffdf6" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke" letter-spacing=".5"`);

// ---------------- Pochettes ----------------
/** Le décor et les deux compagnons de la vedette de chaque série. */
export const TCG_POUCH = {
    vallee: { scene: 'elevage', side: [['item', 'wheat'], ['item', 'sunflower']] },
    terroir: { scene: 'terroir', side: [['item', 'bread'], ['item', 'jam']] },
    horizons: { scene: 'ile', side: [['item', 'coconut'], ['item', 'mango']] },
    prestige: { scene: 'elevage', side: [['item', 'lavender'], ['item', 'orchid']] },
    verger: { scene: 'verger', side: [['item', 'apple'], ['item', 'cherry']] },
    nature: { scene: 'etang', side: [['item', 'crayfish'], ['item', 'chanterelle']] },
    ateliers: { scene: 'atelier', side: [['item', 'ironIngot'], ['item', 'goldIngot']] },
    legendes: { scene: 'legendes', side: [['item', 'ruby'], ['item', 'sapphire']] },
    asie: { scene: 'asie', side: [['item', 'lotus'], ['item', 'bambooShoot']] },
    profondeurs: { scene: 'mine', side: [['item', 'amethyst'], ['ui', 'msAmmonite']] },
    clairiere: { scene: 'foret', side: [['item', 'cepe'], ['item', 'oysterPink']] },
    ruchers: { scene: 'rucher', side: [['item', 'honeyPot'], ['ui', 'rv_essaim']] },
    casino: { scene: 'casino', side: [['ui', 'casTrefle'], ['ui', 'casCraps']] },
    gold: { scene: 'legendes', side: [['item', 'nugget'], ['item', 'emerald']] },
};

const teeth = (y, h, dir) => {
    let d = '';
    for (let i = 0; i < 14; i++) d += `l${dir * 4} ${-h}l${dir * 4} ${h}`;
    return d;
};
const CRIMP = y => L(Array.from({ length: 13 }, (_, i) => `M${12 + i * 8} ${y}v7`).join(''), 1.6, 'rgba(58,38,24,.32)');

/** La pochette d'une série, sans la vedette ni le décor, posés par-dessus en HTML. `open` : le haut est déchiré. */
export function tcgPouchSvg(s, { mini = false, open = false } = {}) {
    const top = open
        ? 'M5 24L13 27L21 22L31 27L40 23L50 28L61 22L70 27L80 23L89 28L98 22L107 27L115 23'
        : `M4 9${teeth(9, 6, 1)}`;
    return `<svg viewBox="0 0 120 164" aria-hidden="true">${
        P(`${top}Q112 82 116 155${teeth(155, -6, -1)}Q8 82 ${open ? '5 24' : '4 9'}Z`, s.col, 3) +
        F(`M${open ? '7 30' : '7 20'}Q11 82 7 145H20Q16 82 17 ${open ? 30 : 20}Z`, s.col2, 0.75) +
        F(`M113 ${open ? 30 : 20}Q109 82 113 145H105Q103 82 106 ${open ? 30 : 20}Z`, '#000', 0.16) +
        (open ? '' : CRIMP(10) + L('M6 21H114', 1.8, 'rgba(58,38,24,.45)')) +
        CRIMP(147) +
        L('M6 143H114', 1.8, 'rgba(58,38,24,.45)')
    }${mini ? '' : LOGO(60, 42, 17, 4.5)}${
        mini
            ? ''
            : P('M10 125L4 131L10 138H110L116 131L110 125Z', '#fff3da', 2.2) + TEXT(60, 135, 9.5, s.short, `fill="${O}"`)
    }</svg>`;
}

export const tcgPouchScene = id => tcgScene((TCG_POUCH[id] || TCG_POUCH.vallee).scene);

// ---------------- Gemmes de rareté ----------------
const GEMS = {
    C: () => C(12, 12, 8, '#c08a55', 2.2) + L('M8 12a4 4 0 0 1 8 0', 1.6, '#8a5a35') + HL(9, 8, 2, 1.2),
    U: () => P('M4 20Q2 6 20 4Q22 20 4 20Z', '#74c25c', 2.2) + L('M7 17L15 9', 1.6, '#3f8f2e'),
    R: () => P('M12 2L21 12L12 22L3 12Z', '#5aa9ee', 2.2) + F('M12 5L6 12H12Z', '#bfe0ff', 0.9),
    F: () => P('M7 3H17L22 12L17 21H7L2 12Z', '#a873e8', 2.2) + F('M8 5H16L12 12Z', '#e4ccff', 0.9) + F('M12 12L19.5 12L16 19Z', '#6fd3e8', 0.8),
    L: () => P('M3 19L2 6L8 11L12 3L16 11L22 6L21 19Z', '#ffc93a', 2.2) + F('M5 15.500H19V17.500H5Z', '#fff0a8') + FC(12, 12, 1.8, '#e2574c'),
    S: () =>
        P('M12 1.500L15.2 8.300L22.5 9.200L17.2 14.300L18.5 21.700L12 18.200L5.5 21.700L6.8 14.300L1.5 9.200L8.8 8.300Z', '#ff8cc6', 2.2) +
        F('M12 4.500L14 9.500L12 12L10 9.500Z', '#ffe169') +
        F('M12 12L19 10.200L16 14Z', '#7fe3d0') +
        F('M12 12L16 19L12 16.500L8 19Z', '#8fb8ff') +
        F('M12 12L5 10.200L8 14Z', '#c79bff'),
};
export const tcgGem = r => `<svg class="tcg-gem" viewBox="0 0 24 24" aria-hidden="true">${(GEMS[r] || GEMS.C)()}</svg>`;

// ---------------- Dos de cartes ----------------
const petal = (n, d, fill) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i})">${P(d, fill, 2)}</g>`).join('');
const spots = (list, draw) => list.map(([x, y, a = 0, s = 1]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${draw}</g>`).join('');
const AROUND = [[20, 24, 10], [50, 17, -30, 0.8], [80, 24, 40], [17, 52, -20, 0.8], [84, 54, 15, 0.8], [18, 88, 60, 0.8], [83, 88, -40, 0.8], [22, 120, 0], [50, 126, 25, 0.8], [79, 120, 70]];

const BACKS = {
    vallee: {
        base: '#a5673a', disc: '#fff0cc', trim: '#ffd95c',
        deco: spots(AROUND, F('M-8 -2Q-7 -8 0 -6Q8 -8 8 0Q9 7 1 6Q-7 8 -8 -2Z', '#8a5230')),
        emblem:
            P('M-13 -14Q-20 -16 -19 -23Q-11 -22 -9 -16ZM13 -14Q20 -16 19 -23Q11 -22 9 -16Z', '#f3dfae', 2) +
            P('M-13 -11Q-24 -13 -23 -5Q-17 -1 -12 -5ZM13 -11Q24 -13 23 -5Q17 -1 12 -5Z', '#3a2f2c', 2) +
            P('M-13 -13Q0 -21 13 -13Q15 0 11 9Q0 16 -11 9Q-15 0 -13 -13Z', '#fffdf6', 2.4) +
            F('M2 -16Q12 -15 12.5 -4Q6 1 3 -5Q1 -10 2 -16Z', '#3a2f2c') +
            P('M-13 7Q-12 0 0 0Q12 0 13 7Q12 16 0 16Q-12 16 -13 7Z', '#f6a9b0', 2.4) +
            FE(-5, 8, 1.6, 2.4, O) + FE(5, 8, 1.6, 2.4, O) + FC(-6, -5, 2.1, O) + FC(7, -5, 2.1, '#fffdf6') + FC(7, -5, 1.5, O),
    },
    foret: {
        base: '#3f8a4c', disc: '#e4f5cf', trim: '#ffd95c',
        deco: spots(AROUND, F('M-8 4Q-8 -8 8 -6Q8 7 -8 4Z', '#317340')),
        emblem: L('M0 2Q2 12 8 18', 3.5) + petal(4, 'M0 0Q-13 -6 -8 -16Q-3 -20 0 -14Q3 -20 8 -16Q13 -6 0 0Z', '#62b957') + L('M0 -4V-10M4 0H10M0 4V10M-4 0H-10', 1.6, '#3f8f2e'),
    },
    nuit: {
        base: '#34417e', disc: '#5a69ad', trim: '#ffe28a',
        deco: spots(AROUND, F('M0 -7Q1 -1 7 0Q1 1 0 7Q-1 1 -7 0Q-1 -1 0 -7Z', '#ffe9a3', 0.75)),
        emblem: P('M6 -19A19 19 0 1 0 18 9A16 16 0 0 1 6 -19Z', '#ffe28a', 2.4) + FC(-8, 2, 2.4, '#e8bd58') + FC(-3, 11, 1.7, '#e8bd58') + F('M11 -9Q12 -4 17 -3Q12 -2 11 3Q10 -2 5 -3Q10 -4 11 -9Z', '#fffdf6'),
    },
    capy: {
        base: '#3c97a3', disc: '#cdf0ee', trim: '#ffd95c',
        deco: spots(AROUND.map(a => [a[0], a[1], 0, a[3]]), L('M-8 0q4 -5 8 0t8 0', 2.4, '#7cc9cf')),
        emblem:
            P('M-13 -13Q-15 -20 -8 -18L-6 -13ZM13 -13Q15 -20 8 -18L6 -13Z', '#8a5a35', 2) +
            P('M-15 2Q-16 -16 0 -16Q16 -16 15 2Q16 15 0 15Q-16 15 -15 2Z', '#b57d4b', 2.4) +
            P('M-9 6Q-8 0 0 0Q8 0 9 6Q8 12 0 12Q-8 12 -9 6Z', '#8a5a35', 2) +
            L('M-11 -4q2.5 -2 5 0M6 -4q2.5 -2 5 0M0 7v3', 2.2) + FE(-3, 4.5, 1.2, 1.6, O) + FE(3, 4.5, 1.2, 1.6, O) +
            C(0, -19, 5, '#f6a13a', 2) + F('M0 -24q5 -4 7 0q-4 3 -7 0Z', '#5fb25a'),
    },
    or24: {
        base: '#d99a22', disc: '#fff3bf', trim: '#fff6cf',
        deco: Array.from({ length: 12 }, (_, i) => `<path d="M50 70L42 -20H58Z" fill="#ecb73f" transform="rotate(${i * 30} 50 70)"/>`).join(''),
        emblem: P('M-19 11L-21 -11L-10 -3L0 -18L10 -3L21 -11L19 11Z', '#ffc93a', 2.4) + P('M-19 9H19V16H-19Z', '#f0a92c', 2.2) + C(0, 2, 3.4, '#e2574c', 1.8) + C(-11, 5, 2.2, '#5aa9ee', 1.5) + C(11, 5, 2.2, '#5aa9ee', 1.5) + C(0, -19, 2.8, '#fff0a8', 1.8),
    },
    sakura: {
        base: '#b5404f', disc: '#ffe9ea', trim: '#ffd95c',
        deco: spots(AROUND, F('M0 6Q-8 0 -4 -7L0 -4L4 -7Q8 0 0 6Z', '#f0a0ae', 0.8)),
        emblem: petal(5, 'M0 0Q-13 -8 -7 -19L0 -15L7 -19Q13 -8 0 0Z', '#f9a8bb') + C(0, 0, 4, '#ffd95c', 2),
    },
    cristal: {
        base: '#5b4a9c', disc: '#e6defc', trim: '#bfeaf0',
        deco: spots(AROUND, F('M0 -8L5 -2L0 8L-5 -2Z', '#8a78cf')),
        emblem: P('M-11 -15H11L20 -4L0 18L-20 -4Z', '#8fdbe6', 2.4) + F('M-10 -13H0L-6 -4H-17Z', '#d8f6f8') + F('M6 -4H17L0 15Z', '#5fb3cf') + L('M-19 -4H19M-6 -4L0 17L6 -4L0 -14Z', 1.7),
    },
};

// 1.292 : les douze dos de la Ligue, un par mois
const STAR = 'M0 -7Q1 -1 7 0Q1 1 0 7Q-1 1 -7 0Q-1 -1 0 -7Z';
const LEAF = 'M-8 4Q-8 -8 8 -6Q8 7 -8 4Z';
const FLAT = AROUND.map(a => [a[0], a[1], 0, a[3]]);
Object.assign(BACKS, {
    mois1: {
        base: '#7a3f35', disc: '#ffe2b0', trim: '#ffc55a',
        deco: spots(AROUND, F(STAR, '#c96f4c', 0.8)),
        emblem: P('M-11 19V-4Q-11 -8 -7 -8H7Q11 -8 11 -4V19Z', '#fff6df', 2.4) + F('M5 -7H8Q10 -7 10 -4V18H5Z', '#ecd6a8') + L('M-11 1Q-7 8 -4 1', 2, O) + P('M0 -8Q-9 -14 0 -25Q9 -14 0 -8Z', '#ff9a3a', 2.4) + F('M0 -9Q-4 -13 0 -18Q4 -13 0 -9Z', '#fff0a8') + P('M-17 15H17L13 21H-13Z', '#b5793f', 2.2),
    },
    mois2: {
        base: '#4d7fb0', disc: '#e8f5ff', trim: '#ffffff',
        deco: spots(FLAT, C(0, 0, 3.6, '#a9cdea', 0)),
        emblem: Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})">${L('M0 0V-20M-5 -17L0 -12L5 -17M-4 -9L0 -5L4 -9', 5.4, O) + L('M0 0V-20M-5 -17L0 -12L5 -17M-4 -9L0 -5L4 -9', 2.4, '#7cc4f0')}</g>`).join('') + C(0, 0, 3.6, '#ffffff', 2),
    },
    mois3: {
        base: '#8a6238', disc: '#eaf7cf', trim: '#a9db6a',
        deco: spots(AROUND, F('M-6 0Q-5 -5 0 -5Q6 -4 6 1Q4 5 -1 5Q-6 4 -6 0Z', '#6f4a28')),
        emblem: P('M-20 12Q-12 5 0 6Q12 5 20 12Q12 20 0 20Q-12 20 -20 12Z', '#9a6a3c', 2.4) + L('M0 9Q-1 0 0 -7', 4.4, O) + L('M0 9Q-1 0 0 -7', 2, '#62b957') + P('M0 -5Q-16 -3 -17 -17Q-3 -18 0 -5Z', '#74c25c', 2.4) + P('M0 -7Q14 -4 17 -19Q2 -20 0 -7Z', '#8ed672', 2.4),
    },
    mois4: {
        base: '#5b7390', disc: '#dcecf7', trim: '#ffd95c',
        deco: spots(FLAT, F('M0 -7Q6 1 4 4Q0 8 -4 4Q-6 1 0 -7Z', '#8eacc9')),
        emblem: C(9, -9, 9, '#ffd23f', 2.4) + P('M-17 5Q-22 -5 -12 -8Q-8 -18 2 -13Q12 -15 12 -5Q21 -4 18 5Z', '#fffdf6', 2.4) + ['-10', '0', '10'].map((x, i) => P(`M${x} ${i === 1 ? 10 : 8}q5 7 0 9q-5 -2 0 -9Z`, '#5aa9ee', 1.8)).join(''),
    },
    mois5: {
        base: '#4f9a5a', disc: '#fff3cf', trim: '#ffd95c',
        deco: spots(FLAT, petal(5, 'M0 0Q-4 -3 0 -7Q4 -3 0 0Z', '#fffdf6').replaceAll('stroke-width="2"', 'stroke-width="0"') + FC(0, 0, 1.8, '#ffd23f')),
        emblem: L('M-9 -15Q0 -26 9 -15', 6, O) + L('M-9 -15Q0 -26 9 -15', 3, '#b5563c') + P('M-10 -13H10Q12 4 18 11H-18Q-12 4 -10 -13Z', '#f0b13a', 2.4) + F('M-7 -11H-2Q-4 3 -10 9H-14Q-8 2 -7 -11Z', '#ffe08a') + C(0, 15, 4.4, '#8a5a35', 2.2) + C(0, -1, 4.4, '#e2574c', 1.8) + FC(0, -1, 1.6, '#ffe08a'),
    },
    mois6: {
        base: '#3f9bd0', disc: '#fff6cf', trim: '#ffd23f',
        deco: spots(FLAT, F('M-9 3Q-9 -3 -4 -3Q0 -8 4 -3Q9 -3 9 3Z', '#8fd0ef')),
        emblem: petal(10, 'M-4.500 -12L0 -23L4.500 -12Z', '#ffb02e') + C(0, 0, 13.5, '#ffd23f', 2.4) + L('M-5 -2v1M5 -2v1M-5 4Q0 8 5 4', 2.4),
    },
    mois7: {
        base: '#c98a2b', disc: '#fff3cf', trim: '#fff0b0',
        deco: spots(AROUND, F('M0 -8Q5 0 0 8Q-5 0 0 -8Z', '#e3ab4c')),
        emblem: L('M-9 20L6 -8M9 20L-6 -8M0 20V-10', 5, O) + L('M-9 20L6 -8M9 20L-6 -8M0 20V-10', 2.2, '#d99a2b') + [[-10, -9, -28], [10, -9, 28], [0, -13, 0]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${P('M0 -11Q7 -2 0 10Q-7 -2 0 -11Z', '#ffc93a', 2.2) + L('M0 -6V7M-3 -1L0 2L3 -1', 1.5, '#b8781c')}</g>`).join('') + P('M-9 5H9V11H-9Z', '#d9503f', 2.2),
    },
    mois8: {
        base: '#2f7f9a', disc: '#dff6f5', trim: '#ffd95c',
        deco: spots(FLAT, L('M-8 0q4 -5 8 0t8 0', 2.4, '#66b6c8')),
        emblem: L('M0 10V-22', 3) + P('M3 -20Q18 -8 16 6H3Z', '#fffdf6', 2.4) + P('M-3 -14Q-14 -4 -14 6H-3Z', '#f07f5a', 2.4) + P('M-19 9H19Q15 19 7 19H-8Q-16 19 -19 9Z', '#a5673a', 2.4),
    },
    mois9: {
        base: '#6b3a6e', disc: '#f3e6cf', trim: '#d9b45a',
        deco: spots(AROUND, F(LEAF, '#8a5490')),
        emblem: L('M0 -12Q1 -18 5 -21', 3.4) + P('M0 -12Q-16 -9 -17 -20Q-4 -24 0 -12Z', '#74b04c', 2.2) + [[-10, -6], [0, -7], [10, -6], [-5, 2], [5, 2], [0, 11]].map(([x, y]) => C(x, y, 6, '#8d4bb0', 2.2) + FC(x - 2, y - 2, 1.5, '#d9b0ee')).join(''),
    },
    mois10: {
        base: '#5a4a72', disc: '#ffe6c2', trim: '#ff9d3a',
        deco: spots(AROUND, F(LEAF, '#c96a3a', 0.8)),
        emblem: P('M-3 -11Q-3 -19 5 -20L6 -15Q3 -14 3 -10Z', '#5f8a3a', 2.2) + FE(0, 4, 20, 14.5, O) + P('M-6 -10Q-19 -11 -19 4Q-19 17 -7 17Z', '#e77e24', 2.2) + P('M6 -10Q19 -11 19 4Q19 17 7 17Z', '#e77e24', 2.2) + P('M0 -11Q-10 -10 -10 4Q-10 18 0 18Q10 18 10 4Q10 -10 0 -11Z', '#ff9d3a', 2.2) + HL(-4, -3, 2, 4),
    },
    mois11: {
        base: '#41584f', disc: '#ffe9b8', trim: '#e0a54a',
        deco: spots(FLAT, C(0, 0, 3.2, '#7f9a70', 0)),
        emblem: L('M-8 -14Q0 -27 8 -14', 3) + P('M-11 -14H11L8 -8H-8Z', '#6e7c8a', 2.4) + P('M-10 -8H10L12 12H-12Z', '#ffe28a', 2.4) + P('M0 9Q-7 4 0 -5Q7 4 0 9Z', '#ff9a3a', 2) + L('M-5 -8L-6 12M5 -8L6 12', 1.8) + P('M-14 12H14V18H-14Z', '#6e7c8a', 2.4),
    },
    mois12: {
        base: '#a8353c', disc: '#e9f4ea', trim: '#ffd95c',
        deco: spots(FLAT, C(0, 0, 3, '#e08a86', 0)),
        emblem: P('M-4 12H4V20H-4Z', '#8a5a35', 2.2) + P('M0 -8L18 13H-18Z', '#3f8a4c', 2.4) + P('M0 -20L13 0H-13Z', '#4fa35c', 2.4) + F('M0 -27L2 -22L7 -21.500L3.500 -18L4.500 -13L0 -15.500L-4.500 -13L-3.500 -18L-7 -21.500L-2 -22Z', '#ffd23f') + C(-6, 7, 2.6, '#e2574c', 1.6) + C(6, 8, 2.6, '#ffd23f', 1.6) + C(1, -4, 2.4, '#5aa9ee', 1.6),
    },
});

/** Le dos d'une carte. `mini` : l'aperçu du choix de dos, sans le nom du jeu. */
export function tcgBackArt(id, mini = false) {
    const b = BACKS[id] || BACKS.vallee;
    return `<svg class="tcg-back-art" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${
        `<rect x="-20" y="-20" width="140" height="180" fill="${b.base}"/>` +
        b.deco +
        `<rect x="6.5" y="6.5" width="87" height="127" rx="7" fill="none" stroke="${O}" stroke-width="4.2"/><rect x="6.5" y="6.5" width="87" height="127" rx="7" fill="none" stroke="${b.trim}" stroke-width="1.8"/>` +
        C(50, 64, 30, b.trim, 2.6) +
        C(50, 64, 25.5, b.disc, 1.8) +
        `<g transform="translate(50 65)">${b.emblem}</g>` +
        (mini ? '' : P('M14 99L8 106L14 113H86L92 106L86 99Z', '#fff3da', 2.2) + LOGO(50, 111, 13.5, 3.6))
    }</svg>`;
}
