// La carte blanche : le papier vierge, les terrains qui se peignent en marchant, les merveilles et les rencontres.
import { P, L, F, FC, FE, C, E, R, HL, SHADOW, svg, ui } from './kit.js';

const U = 60; // une case, en points de dessin
const INK = '#3a2618',
    PENCIL = '#b39468';
// Les couleurs de chaque contrée : P prairie, F forêt, H colline, S marais, M montagne, W eau, bank la rive ; leaf, les feuillages
const LOOK = {
    val: {
        P: '#a9db7b',
        P2: '#bfe68f',
        F: '#7fbf62',
        H: '#c3dc78',
        H2: '#a3c45c',
        S: '#8ec79a',
        M: '#c8bda8',
        W: '#6fbfee',
        bank: '#efe0a8',
        rock: '#bdb3a8',
        rock2: '#978c84',
        leaf: ['#57a849', '#6bb857', '#4a9a43'],
        blade: '#4f9e3a',
        dot: ['#fff', '#ffd0e0', '#ffe27a'],
        tree: 'round',
        far: '#9fcf9a',
        sky: ['#8fd3f5', '#e6f6e4'],
    },
    lande: {
        P: '#cfd98a',
        P2: '#dde6a2',
        F: '#9dbb70',
        H: '#d6a8d2',
        H2: '#b985b9',
        S: '#a3bf93',
        M: '#bcb1b8',
        W: '#79b9e2',
        bank: '#e6dcb0',
        rock: '#b3a9b0',
        rock2: '#8c8189',
        leaf: ['#7d9f55', '#8dad62', '#6d8f4c'],
        blade: '#7c9444',
        dot: ['#c07cc4', '#d69ad6', '#a865b0'],
        tree: 'wind',
        far: '#bfa6cc',
        sky: ['#b9b6ea', '#fbe3dc'],
    },
    cimes: {
        P: '#d5ebd0',
        P2: '#e8f6e4',
        F: '#a6cfb4',
        H: '#e9f2f6',
        H2: '#bfd3de',
        S: '#b4d8d8',
        M: '#cfdae6',
        W: '#83cbf2',
        bank: '#f7fbff',
        rock: '#a9b4c4',
        rock2: '#8390a5',
        leaf: ['#4c8f70', '#3f7f63', '#5a9c7d'],
        blade: '#5b9c7a',
        dot: ['#8fb8e6', '#fff', '#b7a4e6'],
        tree: 'pine',
        far: '#b4cbe2',
        sky: ['#7fc0ee', '#f1f8fd'],
    },
    cote: {
        P: '#f6e1a4',
        P2: '#fdeebf',
        F: '#c4d987',
        H: '#f0cf82',
        H2: '#d9ae5c',
        S: '#8fe0d6',
        M: '#dccdb4',
        W: '#4fc3e0',
        bank: '#fff4d2',
        rock: '#c8bba6',
        rock2: '#a08f7c',
        leaf: ['#5cb352', '#4aa04a', '#72c162'],
        blade: '#a3b04e',
        dot: ['#ff9d8a', '#fff', '#ffc46b'],
        tree: 'palm',
        far: '#8fd8dc',
        sky: ['#62c6ee', '#fff0cf'],
    },
    ocre: {
        P: '#f0bd84',
        P2: '#f8cf9c',
        F: '#dfb877',
        H: '#e2925c',
        H2: '#bf6a3e',
        S: '#cda980',
        M: '#d98a5c',
        W: '#62bfd0',
        bank: '#d7cf8c',
        rock: '#d2744a',
        rock2: '#a84f33',
        leaf: ['#6da04c', '#7fae58', '#5d9145'],
        blade: '#b58a3c',
        dot: ['#e8596a', '#ffd35c', '#fff'],
        tree: 'cactus',
        far: '#d98b66',
        sky: ['#ffb27a', '#ffedc4'],
    },
    brumes: {
        P: '#cfc98a',
        P2: '#ddd9a4',
        F: '#c79a58',
        H: '#c3b87c',
        H2: '#a1945a',
        S: '#97b7a8',
        M: '#b0a7a6',
        W: '#76a9c4',
        bank: '#d9cda0',
        rock: '#a89e9e',
        rock2: '#80767a',
        leaf: ['#e08a35', '#cf5f33', '#eab23f'],
        blade: '#94873f',
        dot: ['#d9533f', '#e0883a', '#f3dfae'],
        tree: 'round',
        far: '#a79ab5',
        sky: ['#8f8fc0', '#f7d9b4'],
    },
};
// l'hiver blanchit les prés du val, de la lande et des brumes ; l'automne roussit les bois du val
const SEASON = {
    hiver: {
        val: {
            P: '#e3efe6',
            P2: '#f4faf5',
            F: '#bcd6c4',
            H: '#eaf2ee',
            H2: '#c2d3cd',
            bank: '#fbfdfd',
            S: '#bcdad2',
            M: '#dcdfe0',
            blade: '#8db59a',
            cap: true,
        },
        lande: {
            P: '#e6e6dd',
            P2: '#f4f3ec',
            F: '#c6cfbd',
            H: '#e6d6e8',
            H2: '#bda4c2',
            bank: '#fafaf6',
            S: '#c6d3c6',
            M: '#d8d3da',
            blade: '#a3a88c',
            cap: true,
        },
        brumes: {
            P: '#e4dfd4',
            P2: '#f2eee6',
            F: '#cdbda6',
            H: '#e2dccd',
            H2: '#b8ad99',
            bank: '#faf7f0',
            S: '#c2d0c8',
            M: '#d6d0cf',
            blade: '#ab9f7c',
            cap: true,
        },
    },
    automne: { val: { P: '#c3d67c', P2: '#d3e294', F: '#b9b25e', leaf: ['#e09a3c', '#cf6f38', '#7faa4a'] } },
};
const lookFor = (id, season) => ({ ...LOOK[id], ...((SEASON[season] || {})[id] || {}) });

// ---------------- les terrains ----------------
// un hasard qui tient à la case : la carte se redessine toujours pareille
const jit = (c, k) => ((((c + 1) * 7919 + k * 1013 + c * k * 37) % 97) / 97 - 0.5) * 2;
const n1 = n => Math.round(n * 10) / 10;
const at = (x, y, o) => `<g transform="translate(${n1(x)} ${n1(y)})">${o}</g>`;

// un arbre, le pied en 0,0
const TREE = {
    round: (col, cap, v) =>
        L('M0 0 V-8', 5, INK) +
        L('M0 -1 V-8', 2.4, '#8a5a32') +
        P('M-9 -8 C-15 -13 -12 -23 -5 -23 C-3 -30 8 -30 9 -22 C16 -20 15 -9 8 -7 C4 -4 -5 -4 -9 -8Z', col, 1.9) +
        F('M9 -21 C15 -19 14 -9 8 -7.5 C5 -5.5 0 -5.500 -3 -6.500 C5 -8 9 -13 9 -21Z', INK, 0.16) +
        (cap
            ? P('M-9 -19 C-8 -24 -4 -24 -4 -23 C-2 -30 7 -30 9 -22 C5 -19 2 -23 -1 -20 C-4 -18 -6 -21 -9 -19Z', '#fff', 1.3)
            : FC(-4, -19, 2.6, '#fff', 0.35)) +
        (v === 2 && !cap ? FC(4, -13, 1.5, '#ffe27a') + FC(-5, -12, 1.5, '#ffe27a') : ''),
    pine: (col, cap) =>
        L('M0 0 V-5', 4.6, INK) +
        P('M0 -33 L7 -21 H4 L10 -12 H6 L12 -3 H-12 L-6 -12 H-10 L-4 -21 H-7Z', col, 1.9) +
        F('M0 -33 L7 -21 H4 L10 -12 H6 L12 -3 H2Z', INK, 0.15) +
        (cap ? P('M0 -33 L7 -21 L3 -23 L0 -20 L-3 -23 L-7 -21Z', '#fff', 1.3) + L('M-7 -11.500 l3 -3 M5 -12.500 l3 1', 2, '#fff') : ''),
    wind: (col, cap) =>
        L('M0 0 C0 -6 2 -9 5 -13', 5, INK) +
        L('M0 -1 C0 -6 2 -9 5 -13', 2.4, '#8a5a32') +
        P('M-5 -13 C-6 -20 4 -26 12 -24 C21 -25 26 -19 20 -16 C16 -10 0 -9 -5 -13Z', col, 1.9) +
        F('M20 -22 C24 -20 23 -17 20 -16 C16 -11 4 -10 -1 -11.500 C9 -13 17 -16 20 -22Z', INK, 0.15) +
        (cap ? L('M1 -21 Q9 -25 17 -22', 3, '#fff') : ''),
    palm: col =>
        L('M0 0 C1 -9 2 -14 6 -20', 5.4, INK) +
        L('M0 -1 C1 -9 2 -14 6 -20', 2.6, '#b98a50') +
        [
            'M6 -21 C-1 -30 -10 -26 -12 -18 C-6 -22 0 -21 6 -21Z',
            'M6 -21 C13 -31 22 -27 24 -18 C17 -22 12 -21 6 -21Z',
            'M6 -21 C2 -18 -4 -15 -5 -8 C1 -11 5 -15 6 -21Z',
            'M6 -21 C11 -18 16 -15 17 -8 C11 -11 7 -15 6 -21Z',
        ]
            .map(d => P(d, col, 1.8))
            .join('') +
        C(4, -18, 2, '#8a5a32', 1.2) +
        C(8, -18, 2, '#8a5a32', 1.2),
    cactus: (col, cap, v) =>
        L('M0 0 V-22 M0 -9 H-8 V-16 M0 -6 H8 V-14', 9.4, INK) +
        L('M0 -1 V-22 M0 -9 H-8 V-16 M0 -6 H8 V-14', 5.8, col) +
        L('M-1 -3 V-21', 1.2, '#fff8') +
        (v ? FC(0, -26, 2.4, '#e8596a') + FC(8, -17, 1.9, '#e8596a') : ''),
};
// un pic, une butte : le pied au milieu, en 0,0
const peak = (T, s, v, id) =>
    id === 'ocre'
        ? P(`M${-22 * s} 0 L${-16 * s} ${-26 * s} C${-10 * s} ${-31 * s} ${10 * s} ${-31 * s} ${15 * s} ${-27 * s} L${22 * s} 0Z`, T.rock, 2) +
          F(`M${6 * s} ${-29 * s} L${15 * s} ${-27 * s} L${21 * s} -1 H${9 * s}Z`, T.rock2, 0.7) +
          L(`M${-17 * s} ${-19 * s} Q0 ${-22 * s} ${16 * s} ${-20 * s} M${-19 * s} ${-11 * s} Q0 ${-14 * s} ${18 * s} ${-12 * s}`, 2.2, '#f3c08e')
        : P(
              `M${-23 * s} 0 L${-9 * s} ${-24 * s} L${-5 * s} ${-23 * s} L${2 * s} ${-40 * s} L${11 * s} ${-23 * s} L${14 * s} ${-22 * s} L${24 * s} 0Z`,
              T.rock,
              2,
          ) +
          F(
              `M${2 * s} ${-40 * s} L${11 * s} ${-23 * s} L${14 * s} ${-22 * s} L${23 * s} -1 H${7 * s} L${9 * s} ${-14 * s} L${3 * s} ${-22 * s}Z`,
              T.rock2,
              0.75,
          ) +
          (id === 'cote'
              ? ''
              : P(
                    `M${2 * s} ${-40 * s} L${10.5 * s} ${-24 * s} L${6 * s} ${-27 * s} L${3 * s} ${-22 * s} L${-1 * s} ${-26 * s} L${-5 * s} ${-23 * s}Z`,
                    '#fff',
                    1.6,
                ));
const hill = (T, s, c, id) =>
    P(
        `M${-25 * s} 0 C${-19 * s} ${-13 * s} ${-9 * s} ${-23 * s} ${1 * s} ${-22 * s} C${12 * s} ${-21 * s} ${20 * s} ${-9 * s} ${25 * s} 0 Q0 ${4 * s} ${-25 * s} 0Z`,
        T.H,
        1.9,
    ) +
    F(
        `M${4 * s} ${-21.5 * s} C${13 * s} ${-19 * s} ${20 * s} ${-9 * s} ${24 * s} -.5 Q${12 * s} 1.500 ${3 * s} 1.500 C${10 * s} ${-6 * s} ${10 * s} ${-15 * s} ${4 * s} ${-21.5 * s}Z`,
        T.H2,
        0.8,
    ) +
    (id === 'cote'
        ? L(`M${-14 * s} ${-6 * s} q${6 * s} ${-6 * s} ${13 * s} ${-3 * s} M${-7 * s} ${-13 * s} q${4 * s} ${-3 * s} ${8 * s} ${-1 * s}`, 1.7, T.H2)
        : id === 'lande'
          ? [-14, -6, 1, -9].map((x, i) => FC(x * s, (-6 - i * 3.4) * s, 2.1, T.dot[i % 3])).join('')
          : tuft(-11 * s, -5 * s, T.blade) + tuft(-2 * s, -12 * s, T.blade));
const tuft = (x, y, c) => L(`M${n1(x)} ${n1(y)}l-3-6M${n1(x)} ${n1(y)}v-8M${n1(x)} ${n1(y)}l3-6`, 1.8, c);

// les choses posées sur une case : [profondeur, dessin], pour que ce qui est devant recouvre ce qui est derrière
function things(k, c, T, id) {
    const x0 = (c % 9) * U,
        y0 = Math.floor(c / 9) * U,
        list = [],
        put = (x, y, o) => list.push([y0 + y, at(x0 + x, y0 + y, o)]),
        flat = o => list.push([y0 - 60, at(x0, y0, o)]),
        r = i => jit(c, i);
    if (k === 'F') {
        const spots = {
            palm: [
                [14, 30],
                [38, 42],
                [22, 56],
            ],
            cactus: [
                [16, 34],
                [45, 40],
                [27, 57],
            ],
        }[T.tree] || [
            [16, 27],
            [43, 25],
            [29, 39],
            [51, 45],
            [12, 52],
            [36, 58],
        ];
        spots.forEach(([x, y], i) => {
            const v = (c + i) % 3,
                kind = T.tree === 'round' && (c * 3 + i) % 5 === 0 ? 'pine' : T.tree,
                s = 0.98 + r(i + 20) * 0.12;
            put(x + r(i) * 4, y + r(i + 9) * 3, `<g transform="scale(${n1(s * 10) / 10})">${TREE[kind](T.leaf[v], T.cap || id === 'cimes', v)}</g>`);
        });
        if (id === 'brumes' && c % 3 === 0)
            put(
                26 + r(3) * 8,
                50,
                L('M0 0 V-6', 5, INK) +
                    L('M0 0 V-6', 2.6, '#fff3dc') +
                    P('M-7 -5 C-6 -13 6 -13 7 -5Z', '#d9533f', 1.6) +
                    FC(-2, -8, 1.1, '#fff') +
                    FC(3, -7.5, 1, '#fff'),
            );
    }
    if (k === 'M') {
        put(15 + r(1) * 3, 34 + r(2) * 3, peak(T, 0.72 + r(3) * 0.08, c, id));
        put(36 + r(4) * 4, 55 + r(5) * 2, peak(T, 1.02 + r(6) * 0.1, c, id));
        if (c % 2) put(9 + r(7) * 3, 58, P('M-7 0 L-4 -8 L3 -9 L8 0Z', T.rock, 1.7));
    }
    if (k === 'H') {
        put(41 + r(1) * 4, 31 + r(2) * 3, hill(T, 0.76, c, id));
        put(23 + r(3) * 4, 52 + r(4) * 3, hill(T, 0.98, c, id));
        if (c % 3 === 0 && id !== 'ocre') put(50, 56, `<g transform="scale(.7)">${TREE[T.tree](T.leaf[0], T.cap || id === 'cimes', 1)}</g>`);
    }
    if (k === 'S') {
        const lag = id === 'cote',
            wet = lag ? '#4fcdd0' : id === 'ocre' ? '#8fa88e' : '#6db4c6';
        flat(
            F(`M${8 + r(1) * 3} 33 C9 20 26 18 34 23 C48 18 58 28 53 38 C55 49 40 54 30 49 C16 53 5 45 ${8 + r(1) * 3} 33Z`, wet) +
                L('M16 32 q5 -3 9 0 M33 41 q5 -3 9 0 M34 28 q4 -2 7 0', 1.8, '#ffffffb0'),
        );
        if (lag) {
            put(18, 44, L('M0 0 V-9 M0 -4 L-5 -9 M0 -4 L5 -10', 4.6, INK) + L('M0 0 V-9 M0 -4 L-5 -9 M0 -4 L5 -10', 2.4, '#ff8f7d'));
            put(44, 32, P('M0 -6 L2 -2 L6 -1 L3 2 L4 6 L0 4 L-4 6 L-3 2 L-6 -1 L-2 -2Z', '#ffc46b', 1.4));
        } else {
            put(15 + r(2) * 3, 30, L('M0 0 V-19 M6 2 V-13 M-5 2 V-11', 2.2, T.blade) + L('M0 -13 V-19 M6 -8 V-13', 5, '#8a5a32'));
            put(47 + r(3) * 3, 52, L('M0 0 V-18 M-6 1 V-12 M5 2 V-10', 2.2, T.blade) + L('M0 -12 V-18 M-6 -8 V-12', 5, '#8a5a32'));
            put(28, 42, P('M-6 0 C-6 -4 6 -4 6 0 C6 3 1 3 0 0 C-1 3 -6 3 -6 0Z', '#74bd63', 1.3) + (c % 2 ? FC(2, -2.5, 2.2, '#ffd0e0') : ''));
        }
    }
    if (k === 'P') {
        for (let i = 0; i < 4; i++) list.push([y0 - 50, tuft(x0 + 12 + ((i * 23 + r(i) * 9 + 20) % 46), y0 + 14 + i * 13, T.blade)]);
        for (let i = 0; i < 3; i++) {
            const x = x0 + 14 + ((c * 17 + i * 19) % 38),
                y = y0 + 10 + ((c * 11 + i * 23) % 44);
            list.push([y0 - 49, FC(x, y, 2.5, T.dot[(c + i) % 3]) + FC(x, y, 1, '#f4a92e')]);
        }
        const deco = (c * 7) % 11;
        if (deco === 1)
            put(40, 36, P('M-10 0 C-11 -8 -2 -12 4 -9 C11 -9 12 -2 10 0Z', T.rock, 1.8) + F('M4 -9 C11 -9 12 -2 10 0 H2 C6 -3 6 -6 4 -9Z', T.rock2, 0.7));
        if (deco === 4) put(20, 44, `<g transform="scale(.8)">${TREE[T.tree](T.leaf[1], T.cap || id === 'cimes', 2)}</g>`);
        if (deco === 7 && id === 'cote')
            put(38, 42, P('M0 -9 C7 -9 9 -2 6 0 H-6 C-9 -2 -7 -9 0 -9Z', '#ffc9b8', 1.7) + L('M0 -8 V-1 M-3 -7 L-4 -1 M3 -7 L4 -1', 1.1));
        if (deco === 7 && id !== 'cote') put(38, 42, P('M-9 0 C-12 -7 -5 -11 -1 -9 C4 -13 12 -7 9 0Z', id === 'ocre' ? '#c9a24e' : T.leaf[0], 1.8));
    }
    if (k === 'G')
        [
            [10, 38],
            [24, 28],
            [38, 36],
            [51, 25],
            [30, 47],
        ].forEach(([x, y], i) => put(x, y, FE(0, 3, 10, 4, '#e6f7ff', 0.7) + P('M-7 1 C-8 -6 7 -7 8 0 C7 5 -6 5 -7 1Z', i % 2 ? '#d6cdbd' : '#c6bcac', 1.8)));
    if (k === 'W') {
        flat(
            L(['M12 22 q6 -5 12 0 t12 0 M28 42 q6 -5 12 0 t12 0', 'M20 18 q6 -5 12 0 t12 0 M8 38 q6 -5 12 0 t12 0 M34 52 q4 -3 8 0'][c % 2], 2.4, '#ffffffc8'),
        );
        if (c % 7 === 2) put(34, 34, P('M-9 -1 C-5 -8 4 -7 7 -2 L12 -6 V4 L7 0 C3 5 -5 4 -9 -1Z', '#ffb45c', 1.7) + FC(-4, -2.4, 1.1, INK));
    }
    return list;
}
// au crayon : ce qu'on devine depuis la case d'à côté
function sketch(k, id) {
    const l = d => L(d, 2, PENCIL);
    if (k === 'F')
        return l(
            {
                palm: 'M20 50 C21 40 22 34 26 28 M26 28 C18 20 10 24 9 31 M26 28 C32 19 41 23 43 31 M26 28 C22 31 17 34 17 40 M26 28 C31 31 35 35 35 41',
                cactus: 'M28 50 V22 M28 40 H18 V31 M28 36 H39 V26',
                pine: 'M18 40 L10 40 L18 20 L26 40Z M40 48 L30 48 L40 24 L50 48Z M18 40 V45 M40 48 V53',
            }[LOOK[id].tree] ||
                'M18 34 C8 34 8 20 17 20 C20 12 31 16 28 24 C32 32 26 35 18 34Z M18 34 V41 M40 48 C28 49 28 34 38 33 C41 24 54 29 50 38 C55 46 48 49 40 48Z M40 48 V55',
        );
    if (k === 'H') return l('M8 48 C14 32 24 26 33 27 C44 28 49 38 54 48 M28 26 C33 17 44 16 52 28 M18 40 q3 -5 7 -6');
    if (k === 'M')
        return l(
            id === 'ocre' ? 'M8 50 L15 24 C22 19 40 19 46 23 L54 50Z M14 32 Q30 28 48 32' : 'M5 50 L20 26 L25 32 L37 13 L55 50 M31 24 L36 29 L40 25 L43 27',
        );
    if (k === 'S') return l('M10 40 C14 32 28 34 33 37 C44 33 54 40 50 46 C40 53 14 52 10 40Z M18 34 V18 M25 35 V24 M43 35 V20');
    if (k === 'G') return l('M8 36 a7 5 0 1 0 14 0 a7 5 0 1 0 -14 0 M25 27 a7 5 0 1 0 14 0 a7 5 0 1 0 -14 0 M39 38 a7 5 0 1 0 14 0 a7 5 0 1 0 -14 0');
    if (k === 'W') return l('M12 24 q6 -5 12 0 t12 0 M26 42 q6 -5 12 0 t12 0');
    return l('M16 28 l-3 -7 M16 28 v-9 M16 28 l3 -7 M42 46 l-3 -7 M42 46 v-9 M42 46 l3 -7');
}

// ---------------- les merveilles et ce qu'on trouve (64 × 64) ----------------
const WONDER = {
    chene: () =>
        SHADOW(32, 58, 24, 3.4) +
        P('M22 58 C27 48 25 40 22 34 L42 34 C39 42 39 50 45 58 C38 56 29 56 22 58Z', '#9c6636', 2.4) +
        F('M36 35 H41 C38 43 38 50 43 56 L37 55 C35 48 35 41 36 35Z', '#6f4522', 0.7) +
        P('M28 57 C27 50 28 44 32 43.5 C36 44 37 50 36 57Z', '#4a2c16', 2) +
        P(
            'M8 32 C1 26 5 15 14 15 C16 5 29 2 35 7 C44 2 55 8 54 17 C63 20 62 32 54 35 C48 41 39 38 36 36 C30 41 22 40 19 36 C15 38 10 36 8 32Z',
            '#5fae4d',
            2.4,
        ) +
        F('M54 18 C62 21 61 31 54 34 C48 40 40 37 36.5 35 C46 34 53 28 54 18Z', '#3f8f2e', 0.55) +
        L('M16 25 q5 -5 10 -1 M32 17 q5 -5 10 0 M37 28 q5 -4 9 0', 2, '#3f8f2e') +
        HL(18, 17, 6, 3) +
        C(47, 24, 2.2, '#e8a83c', 1.3) +
        C(24, 32, 2.2, '#e8a83c', 1.3),
    cascade: () =>
        SHADOW(32, 59, 27, 3) +
        P('M4 56 L9 19 L20 7 L30 13 L42 6 L54 18 L60 56Z', '#b3aaa4', 2.4) +
        F('M45 9 L54 18 L59.5 55 L46 55Z', '#857b78', 0.55) +
        P('M24 13 C24 26 22 40 20 52 L44 52 C42 40 41 26 41 11 C36 8 28 12 24 13Z', '#8fd6f7', 2.2) +
        L('M29 17 C29 29 28 38 26 48 M35 15 C35 28 36 38 37 48', 2.4, '#fff') +
        P('M9 54 C9 47 20 47 24 50 C30 45 38 46 42 50 C48 46 56 49 55 55 C48 60 16 60 9 54Z', '#6bc1ea', 2.2) +
        FC(20, 50, 4, '#fff', 0.9) +
        FC(28, 52, 4.6, '#fff', 0.9) +
        FC(38, 51, 4.6, '#fff', 0.9) +
        FC(45, 52, 3.4, '#fff', 0.9) +
        P('M7 24 q6 -5 11 0 q-3 4 -10 4Z', '#6cc04a', 1.8) +
        P('M46 19 q5 -4 9 1 q-3 4 -9 3Z', '#6cc04a', 1.8),
    pierres: () =>
        SHADOW(32, 57, 28, 3.4) +
        P('M7 56 L9 27 C10 21 18 21 19 27 L21 56Z', '#b7b0b6', 2.4) +
        P('M43 56 L45 27 C46 21 54 21 55 27 L58 56Z', '#a29aa2', 2.4) +
        P('M4 23 C4 16 10 15 16 15 L50 13 C58 13 61 17 60 22 C59 26 54 27 48 26 L14 27 C8 28 4 27 4 23Z', '#c9c2c8', 2.4) +
        P('M27 57 L28 42 C29 37 36 37 37 42 L38 57Z', '#8e868f', 2.2) +
        L('M13.5 39 a2 2 0 1 1 2 -2 a3.8 3.8 0 1 1 -4 -3.4 M49 36 l4 4 M53 36 l-4 4', 1.8, '#766d78') +
        HL(20, 18, 9, 1.6, 0) +
        P('M5 57 q3 -7 7 0 M50 58 q4 -8 8 0', '#6cc04a', 1.8),
    epave: () =>
        SHADOW(32, 57, 28, 3.4) +
        L('M34 38 L38 6', 5.6) +
        L('M34 38 L38 6', 2.6, '#c08a4e') +
        P('M36 10 C47 13 53 22 51 32 L46 28 L42 33 L35 31Z', '#f4ead2', 2.2) +
        P('M35 12 C28 17 23 23 22 31 L33 32Z', '#e5d5b3', 2.2) +
        P('M5 34 C12 39 24 38 36 38 C46 38 55 35 60 30 C59 45 50 56 39 56 L19 56 C10 53 5 45 5 34Z', '#a8693a', 2.4) +
        L('M8 43 C24 47 44 46 57 40 M12 50 C26 53 40 52 53 48', 1.8, '#7a4a2a') +
        P('M20 44 L30 43 L32 50 L27 54 L19 52Z', '#4a2c16', 2) +
        P('M3 57 C12 50 20 57 29 54 C40 58 52 51 62 57Z', '#ecd9a0', 2.2),
    moulin: () =>
        SHADOW(32, 58, 20, 3.2) +
        P('M20 58 L24 25 H40 L44 58Z', '#efe4cd', 2.4) +
        F('M34 26 H39.5 L43 57 H35Z', '#cbb894', 0.7) +
        P('M21 26 C22 15 42 15 43 26Z', '#b5523c', 2.4) +
        P('M28 58 V48 C28 44 36 44 36 48 V58Z', '#7a4a2a', 2) +
        R(29.5, 33, 5, 6, 1, '#6b8fa8', 1.8) +
        ['0', '90', '180', '270']
            .map(
                a =>
                    `<g transform="rotate(${+a + 24} 32 22)">${P('M33.5 20 L33.5 1 L41 3 L41 18Z', '#fff6de', 1.9)}${L('M33.5 7 H41 M33.5 12.5 H41 M32 22 V0', 1.5, '#a8693a')}</g>`,
            )
            .join('') +
        C(32, 22, 3.6, '#8a5a32', 2) +
        P('M41 58 C40 50 46 47 47 53 C51 51 52 56 50 58Z', '#6cc04a', 1.8),
    source: () =>
        SHADOW(32, 57, 28, 3) +
        P('M5 44 C5 33 18 30 32 30 C46 30 59 33 59 44 C59 53 46 57 32 57 C18 57 5 53 5 44Z', '#c2b8b0', 2.4) +
        P('M12 43 C12 36 22 34 32 34 C42 34 52 36 52 43 C52 49 42 51 32 51 C22 51 12 49 12 43Z', '#79d3dc', 2.2) +
        F('M16 42 C18 37 26 36 33 36 C41 36 46 38 48 41 C41 39 26 38 16 42Z', '#d4f6f5', 0.95) +
        C(9, 47, 5, '#a59b95', 2) +
        C(56, 46, 4.6, '#a59b95', 2) +
        C(18, 54, 4.2, '#d2c9c2', 2) +
        C(45, 54, 4.6, '#d2c9c2', 2) +
        ['M22 27 C17 21 27 17 22 9', 'M33 26 C28 19 39 14 33 5', 'M44 27 C39 21 49 17 44 10'].map(d => L(d, 6.4) + L(d, 3.4, '#fff')).join(''),
    phare: () =>
        SHADOW(32, 59, 24, 3) +
        P('M9 58 C11 50 20 47 32 47 C45 47 53 50 56 58Z', '#b9aca0', 2.4) +
        P('M23 50 L26.500 21 H37.500 L41 50 C36 53 28 53 23 50Z', '#fffaf0', 2.4) +
        F('M25.4 31 H38.6 L39.7 40 H24.3Z', '#d8483a') +
        F('M35 21.500 H37 L40 50 L36 51Z', INK, 0.16) +
        P('M23 50 L26.500 21 H37.500 L41 50 C36 53 28 53 23 50Z', 'none', 2.4) +
        P('M23 22 V18.500 H41 V22Z', '#8a5a32', 2) +
        F('M36 12 L62 5 V20Z M28 12 L2 5 V20Z', '#ffe27a', 0.65) +
        P('M27.500 18.500 V9 H36.500 V18.500Z', '#ffe27a', 2) +
        P('M25 9.500 C26 3 38 3 39 9.500Z', '#d8483a', 2.2) +
        P('M29.500 51 V45 C29.500 42 34.500 42 34.500 45 V51Z', '#6f4522', 1.8) +
        P('M4 57 q5 -6 10 -1 q6 -5 11 1 M41 57 q5 -6 10 -1 q5 -4 9 1', '#8fd6f7', 1.9),
    baleine: () =>
        SHADOW(32, 57, 29, 3.4) +
        ['M20 52 C16 34 19 20 27 15', 'M29 53 C25 34 28 18 36 13', 'M38 53 C35 36 38 22 45 18', 'M46 54 C44 42 46 32 52 28']
            .map(d => L(d, 7.4) + L(d, 3.8, '#fffaf0'))
            .join('') +
        L('M24 15 C34 9 48 13 55 25 C58 30 59 36 59 40', 7.4) +
        L('M24 15 C34 9 48 13 55 25 C58 30 59 36 59 40', 3.8, '#efe4cd') +
        P('M4 47 C2 33 9 21 21 19 C27 22 26 33 23 41 L24 48 C17 53 8 53 4 47Z', '#fffaf0', 2.4) +
        F('M21 20 C26 24 25 33 22 41 L23 48 C20 50 17 51 14 51 C20 42 22 30 21 20Z', '#cbb894', 0.7) +
        E(13, 34, 4, 4.8, '#4a2c16', 0, 1.8) +
        L('M5 46 C10 44 16 45 22 43', 2) +
        P('M2 58 C10 50 18 56 28 54 C40 51 50 57 62 55 L62 60 H2Z', '#f3d98f', 2.2),
    arche: () =>
        SHADOW(32, 58, 28, 3.2) +
        P('M4 57 C5 40 3 25 10 15 C18 4 46 3 54 14 C61 24 58 42 61 57 H45 C47 43 46 31 40 26 C35 22 27 22 23 27 C18 33 19 45 20 57Z', '#d9794c', 2.5) +
        F('M50 11 C60 22 57 42 60 56 H51 C52 40 54 24 50 11Z', '#a84f33', 0.65) +
        L('M8 27 Q12 25 17 27 M7 36 Q12 34 17 36 M6 45 Q12 43 18 45 M17 13 Q31 8 46 12 M48 27 Q52 25 56 26 M48 36 Q53 34 57 35', 2, '#f3c08e') +
        L('M24 38 C31 32 36 42 43 35 M23 46 C29 41 34 49 41 44', 2.4, '#fff') +
        P('M8 57 q3 -8 7 0 M50 57 q4 -7 8 0', '#8fae4c', 1.8),
    visage: () =>
        SHADOW(32, 58, 27, 3.2) +
        P('M9 57 C10 47 7 39 9 27 C11 12 22 6 34 7 C48 8 56 17 55 30 C54 40 57 48 56 57Z', '#cf9a72', 2.5) +
        F('M44 10 C55 16 56 26 54.500 32 C53.500 41 56 48 55 56 H45 C49 42 51 24 44 10Z', '#9c6546', 0.6) +
        L('M16 29 Q21 25 27 29 M37 29 Q42 25 48 28', 3) +
        L('M18 34 Q22 37 26 34 M38 34 Q42 37 47 33', 2.2) +
        P('M30 30 C28 38 26 41 28 43 C31 45 35 45 37 42 C36 38 34 34 35 30', '#dcae88', 2) +
        L('M23 50 Q32 53 42 49', 2.6) +
        P('M7 23 C8 9 24 1 38 4 C52 6 59 16 57 24 C52 19 47 23 43 17 C37 21 31 13 26 18 C20 14 15 23 7 23Z', '#6cab4a', 2.3) +
        P('M50 33 q8 -3 12 0 q-1 6 -6 6 q-6 -1 -6 -6Z', '#b98a50', 1.8) +
        P('M53 31 c0 -6 6 -7 7 -3 l3 1 l-3 2 c-1 3 -6 3 -7 0Z', '#6fb7e8', 1.6) +
        FC(58, 28.4, 0.9, INK),
    champignon: () =>
        SHADOW(32, 58, 21, 3.2) +
        P('M24 57 C27 47 26 41 25 33 H40 C38 42 39 49 43 57 C37 60 29 60 24 57Z', '#fff3dc', 2.4) +
        F('M36 34 H39.500 C37.500 42 38 50 42 56.500 L37 58 C36 49 35 42 36 34Z', '#d9bf98', 0.75) +
        P('M3 31 C3 13 17 4 32 4 C48 4 61 14 61 31 C61 38 47 38 32 38 C17 38 3 38 3 31Z', '#d9533f', 2.5) +
        F('M50 10 C59 16 61 24 60 31 C59 37 46 37 37 37 C49 34 54 24 50 10Z', '#9c2f2a', 0.5) +
        E(20, 17, 5.4, 4.4, '#fff8ea', -18, 1.6) +
        E(38, 12, 4.4, 3.2, '#fff8ea', 8, 1.6) +
        E(48, 25, 4.6, 4, '#fff8ea', 20, 1.6) +
        E(31, 26, 4, 3.4, '#fff8ea', 0, 1.6) +
        E(11, 28, 3, 3, '#fff8ea', 0, 1.5) +
        L('M12 41 v4 M19 43 v5 M46 42 v5 M54 40 v4', 2.4, '#6fbfee') +
        P('M30 57 V50 C30 46.500 36 46.500 36 50 V57.500Z', '#8a5a32', 1.8) +
        L('M47 58 V54', 4) +
        P('M41.500 54 C42 48 52 48 52.500 54Z', '#e8a83c', 1.8),
    lanternes: () =>
        SHADOW(32, 58, 20, 3.2) +
        L('M31 57 C32 46 30 40 31 32 M31 38 C24 34 18 32 14 24 M31 34 C38 30 45 29 50 20 M31 34 C30 24 33 18 32 11', 8.4) +
        L('M31 56 C32 46 30 40 31 32 M31 38 C24 34 18 32 14 24 M31 34 C38 30 45 29 50 20 M31 34 C30 24 33 18 32 11', 4.6, '#7a4a2a') +
        [
            'M3 24 C2 14 12 9 19 14 C25 17 24 26 17 27 C11 30 5 29 3 24Z',
            'M41 22 C38 13 46 7 53 9 C61 11 64 21 57 25 C52 29 44 28 41 22Z',
            'M20 13 C19 5 28 1 35 3 C44 3 46 12 40 16 C34 20 23 20 20 13Z',
        ]
            .map((d, i) => P(d, ['#cf5f33', '#e08a35', '#eab23f'][i], 2.2))
            .join('') +
        [
            [10, 36, 28],
            [22, 45, 33],
            [42, 41, 30],
            [54, 35, 26],
        ]
            .map(
                ([x, y, t]) =>
                    L(`M${x} ${t} V${y - 5}`, 1.8) +
                    FC(x, y, 9, '#ffe27a', 0.35) +
                    P(`M${x - 4.5} ${y - 4} H${x + 4.5} L${x + 3.5} ${y + 5} H${x - 3.5}Z`, '#ffd34d', 1.9) +
                    FC(x, y + 0.5, 1.8, '#fff8dc'),
            )
            .join(''),
};
const FIND = {
    borne: () =>
        SHADOW(32, 57, 18, 3.2) +
        P('M17 56 L18 24 C19 8 45 8 46 24 L47 56Z', '#cfc7bd', 2.6) +
        F('M38 14 C44 17 45 22 45 26 L46 55 H39Z', '#9f958b', 0.6) +
        HL(24, 18, 3, 6, 20) +
        P('M12 57 q4 -9 9 0 M42 57 q5 -10 10 0', '#6cc04a', 2),
    coffre: () =>
        SHADOW(32, 56, 24, 3.4) +
        P('M9 32 H55 V52 Q55 55 52 55 H12 Q9 55 9 52Z', '#b87538', 2.6) +
        P('M9 32 C9 14 22 13 32 13 C42 13 55 14 55 32Z', '#d08f4c', 2.6) +
        L('M18 15 V55 M46 15 V55', 6.4) +
        L('M18 15.5 V54 M46 15.5 V54', 3, '#f2c14e') +
        L('M9 32 H55', 2.6) +
        R(26, 27, 12, 13, 3, '#f2c14e', 2.2) +
        FC(32, 32.5, 2, '#3a2618') +
        L('M32 33 V36.5', 2) +
        HL(29, 18, 7, 2, 0),
    vue: () =>
        SHADOW(32, 57, 17, 3) +
        L('M18 56 L25 26 M46 56 L39 26 M21 44 H43 M22 40 L42 52 M42 40 L22 52', 5) +
        L('M18 56 L25 26 M46 56 L39 26 M21 44 H43 M22 40 L42 52 M42 40 L22 52', 2.2, '#c68e50') +
        P('M17 27 H47 V17 H17Z', '#dba665', 2.4) +
        L('M24 17 V27 M32 17 V27 M40 17 V27', 1.8, '#8a5a32') +
        L('M32 17 V4', 2.6) +
        P('M32 4 L46 8 L32 12Z', '#c8453a', 2),
    cueille: () =>
        SHADOW(32, 55, 22, 3.2) +
        L('M14 34 C14 8 50 8 50 34', 6.4) +
        L('M14 34 C14 8 50 8 50 34', 3, '#d8a35e') +
        P('M10 34 H54 L49 53 Q48 56 45 56 H19 Q16 56 15 53Z', '#d8a35e', 2.6) +
        L('M12.5 42 H51.5 M14.5 49 H49.5 M22 35 L24 55 M32 35 V55 M42 35 L40 55', 1.7, '#9c6636') +
        P('M8 30 H56 V37 H8Z', '#e8bd7e', 2.2),
    inconnu: () =>
        L('M23 24 C23 10 43 10 42 23 C42 32 32 31 32 41', 9.5, '#fff7e0') +
        L('M23 24 C23 10 43 10 42 23 C42 32 32 31 32 41', 5.4, '#b07a3c') +
        FC(32, 52, 6, '#fff7e0') +
        FC(32, 52, 3.7, '#b07a3c'),
    barque: () =>
        SHADOW(32, 53, 25, 3) +
        P('M4 32 C15 38 49 38 60 32 C58 46 50 52 41 52 H23 C14 52 6 46 4 32Z', '#b87538', 2.6) +
        L('M9 41 C22 45 42 45 55 41', 1.9, '#7a4a2a') +
        P('M18 34.5 H46 V38 H18Z', '#e8bd7e', 2) +
        L('M12 14 L46 46', 5.2) +
        L('M12 14 L46 46', 2.4, '#e3b477') +
        P('M8 6 L17 13 L13 19 L5 12Z', '#e3b477', 2),
    pas: () =>
        [
            [21, 38, -14],
            [43, 22, 14],
        ]
            .map(
                ([x, y, a]) =>
                    `<g transform="translate(${x} ${y}) rotate(${a})">${P('M-8 -9 C-8 -20 8 -20 8 -8 C8 -2 6 2 6 5 H-6 C-6 1 -8 -3 -8 -9Z', '#a8693a', 2.4)}${P('M-6 8.5 H6 C7 18 -7 18 -6 8.500Z', '#7a4a2a', 2.4)}</g>`,
            )
            .join(''),
    carte: () =>
        SHADOW(32, 55, 25, 3) +
        P('M5 14 L22 9 L42 15 L59 9 V48 L42 54 L22 48 L5 53Z', '#fff7e0', 2.6) +
        F('M7 32 C14 26 18 34 22 30 V47 L7 51Z', '#a5d977') +
        F('M22 10.5 L41 16 V30 C34 34 28 22 22 27Z', '#8fd0f7') +
        L('M22 9 V48 M42 15 V54', 1.9, '#c9a878') +
        L('M12 42 C20 34 28 44 34 36 C38 31 44 38 49 28', 2.6, '#c8453a') +
        L('M46 20 l7 7 M53 20 l-7 7', 3, '#c8453a'),
    parchemin: () =>
        SHADOW(32, 56, 22, 3) +
        P('M14 12 H46 V50 H14Z', '#f6e3b4', 2.4) +
        P('M10 12 C10 5 19 5 19 11 V13 H50 C56 13 56 5 50 5 H15 C11 5 10 8 10 12Z', '#e3c384', 2.2) +
        P('M10 51 C10 44 19 45 18 51 H54 C55 58 49 58 47 58 H14 C11 58 10 55 10 51Z', '#e3c384', 2.2) +
        L('M20 22 H33 M20 28 H29', 2.2, '#a87b45') +
        L('M20 41 C24 33 30 43 34 36', 2.4, '#a87b45') +
        L('M35 26 l8 8 M43 26 l-8 8', 3.4, '#c8453a'),
    pelle: () =>
        SHADOW(32, 57, 18, 3) +
        L('M44 10 L25 38', 6.4) +
        L('M44 10 L25 38', 3, '#d8a35e') +
        L('M38 6 L50 14', 7) +
        L('M38 6 L50 14', 3.4, '#b87538') +
        P('M18 32 L31 41 C31 51 22 58 10 57 C8 46 10 37 18 32Z', '#c3ccd4', 2.5) +
        L('M20 38 L14 51', 2, '#8a97a3') +
        P('M30 57 C34 48 50 48 55 57Z', '#8a5a32', 2.2),
    tresor: () =>
        SHADOW(32, 57, 25, 3.2) +
        P('M10 29 C7 13 20 8 32 8 C44 8 57 13 54 29Z', '#b87538', 2.5) +
        F('M14 27 C13 16 22 13 32 13 C42 13 51 16 50 27Z', '#6f4522') +
        P('M12 33 C15 23 23 27 27 21 C31 17 37 25 41 22 C47 21 51 27 53 33Z', '#f6c945', 2.2) +
        C(24, 28, 3.6, '#ffe27a', 1.6) +
        C(42, 28, 3.4, '#ffe27a', 1.6) +
        P('M33 19 l5 4 l-5 7 l-5 -7Z', '#e8596a', 1.8) +
        P('M9 33 H55 V53 Q55 56 52 56 H12 Q9 56 9 53Z', '#d08f4c', 2.5) +
        L('M18 34 V55 M46 34 V55', 5.4) +
        L('M18 34.500 V54.500 M46 34.500 V54.500', 2.6, '#f2c14e') +
        R(27, 31, 10, 11, 2.5, '#f2c14e', 2),
    histoire: () =>
        SHADOW(32, 58, 15, 3) +
        L('M32 57 V12', 7) +
        L('M32 56 V12', 3.4, '#a8693a') +
        P('M14 12 H45 L54 19.500 L45 27 H14Z', '#e3b477', 2.4) +
        P('M50 31 H22 L13 37.500 L22 44 H50Z', '#d39a58', 2.4) +
        L('M21 19.500 H39 M28 37.500 H43', 2.2, '#8a5a32') +
        P('M22 58 q4 -8 8 0 M34 58 q4 -6 8 0', '#6cc04a', 1.8),
    trou: () =>
        P('M8 40 C12 27 52 27 56 40 C52 52 12 52 8 40Z', '#8a5a32', 2.4) +
        F('M15 41 C19 33 45 33 49 41 C44 47 20 47 15 41Z', '#4a2c16') +
        C(12, 47, 4, '#a8733f', 1.8) +
        C(52, 48, 4.4, '#a8733f', 1.8),
    trace: () =>
        [
            [22, 40],
            [43, 25],
        ]
            .map(([x, y]) => FE(x, y + 3, 6.5, 5.5, '#8a5a32') + [-8, -3, 3, 8].map((d, i) => FC(x + d, y - (i % 3 ? 7 : 4), 2.7, '#8a5a32')).join(''))
            .join(''),
    renard: () =>
        SHADOW(32, 58, 21, 3) +
        P('M45 54 C61 54 62 36 53 30 C55 40 49 42 44 45Z', '#e07a35', 2.3) +
        P('M55.500 33 C60 38 59 45 55 49 C53 44 55 39 55.500 33Z', '#fff6e6', 1.6) +
        P('M19 57 C18 44 22 38 32 38 C42 38 47 45 46 57Z', '#e07a35', 2.4) +
        P('M27 57 C26 47 29 42 33 42 C37 43 39 49 38 57Z', '#fff6e6', 1.8) +
        P('M12 22 L13 5 L25 13 C30 11.500 36 11.500 41 13 L52 5 L53 22 C52 32 42 41 32.500 43 C23 41 13 32 12 22Z', '#e07a35', 2.4) +
        P('M12.500 24 C19 25 26 26 32.500 40 C39 26 46 25 52.500 24 C51 33 41 41 32.500 43 C24 41 14 33 12.500 24Z', '#fff6e6', 1.6) +
        F('M16 10 L17 17 L22 14Z M49 10 L48 17 L43 14Z', '#4a2c16') +
        FC(24.5, 24, 2.3, INK) +
        FC(40.5, 24, 2.3, INK) +
        FC(25.2, 23.2, 0.8, '#fff') +
        FC(41.2, 23.2, 0.8, '#fff') +
        E(32.5, 39, 2.8, 2.2, INK, 0, 1),
};
// les gens de la carte : un buste, comme les villageois
const FOLK = {
    berger: () =>
        SHADOW(32, 60, 22, 2.6) +
        P('M10 62 C10 46 20 42 32 42 C44 42 54 46 54 62Z', '#8a6a4a', 2.4) +
        P('M22 43 L32 56 L42 43 L38 41 H26Z', '#f1e4c8', 2) +
        E(32, 29, 13.5, 14.5, '#f0c39a', 0, 2.4) +
        P('M19 32 C18 50 46 50 45 32 C41 38 37 36 32 36 C27 36 23 38 19 32Z', '#e9e2d8', 2.2) +
        L('M28.5 40.5 Q32 43 35.5 40.5', 2) +
        FC(26.5, 28.5, 1.9, '#3a2618') +
        FC(37.5, 28.5, 1.9, '#3a2618') +
        FC(23, 33, 2.4, '#ef8a7e', 0.6) +
        FC(41, 33, 2.4, '#ef8a7e', 0.6) +
        P('M32 30 q4 4 0 5 q-4 -1 0 -5Z', '#e5ab80', 1.6) +
        P('M8 22 C16 14 48 14 56 22 C50 27 14 27 8 22Z', '#6d7f4a', 2.4) +
        P('M20 18 C20 5 44 5 44 18 C38 21 26 21 20 18Z', '#7f9358', 2.4) +
        L('M21 16.5 Q32 20.5 43 16.5', 2.6, '#c8453a'),
    passeuse: () =>
        SHADOW(32, 60, 22, 2.6) +
        P('M15 30 C10 8 54 8 49 30 C52 44 46 48 44 46 H20 C18 48 12 44 15 30Z', '#7a3f22', 2.4) +
        P('M10 62 C10 47 20 43 32 43 C44 43 54 47 54 62Z', '#fffaf0', 2.4) +
        F('M11.5 52 H52.5 V56 H11Z M14 46.5 H50 V49.5 H13Z', '#4b7fb8') +
        P('M10 62 C10 47 20 43 32 43 C44 43 54 47 54 62', 'none', 2.4) +
        E(32, 30, 12.5, 14, '#d99a6c', 0, 2.4) +
        P('M19 26 C20 14 44 13 45 26 C40 22 34 20 30 20 C26 21 22 23 19 26Z', '#8f4d2b', 2.2) +
        FC(27, 30, 1.9, '#3a2618') +
        FC(37, 30, 1.9, '#3a2618') +
        FC(23.5, 35, 2.3, '#c8653f', 0.6) +
        FC(40.5, 35, 2.3, '#c8653f', 0.6) +
        L('M27.5 37.5 Q32 41.5 36.5 37.5', 2.1) +
        P('M14 20 C18 5 46 5 50 20 C40 14 24 14 14 20Z', '#e0a83c', 2.3) +
        P('M48 19 l8 -3 l-2 7 l4 5 l-9 -2Z', '#e0a83c', 2),
};
export const mapArt = id => svg((WONDER[id] || FIND[id] || FOLK[id])());
for (const k in WONDER) ui['bl_' + k] = WONDER[k];
for (const k in FIND) ui['bl_' + k] = FIND[k];
for (const k in FOLK) ui['bl_' + k] = FOLK[k];

// ---------------- la carte entière ----------------
// Le contour d'un groupe de cases, tout en courbes : r, l'arrondi des coins (0.5 : plus un seul bord droit)
function contour(set, N, r, grow = 0) {
    const M = N + 1,
        next = {},
        has = (x, y) => x >= 0 && y >= 0 && x < N && y < N && set.has(y * N + x),
        add = (a, b) => (next[a] = next[a] || []).push(b);
    for (const c of set) {
        const x = c % N,
            y = Math.floor(c / N),
            k = y * M + x;
        if (!has(x, y - 1)) add(k, k + 1);
        if (!has(x + 1, y)) add(k + 1, k + 1 + M);
        if (!has(x, y + 1)) add(k + 1 + M, k + M);
        if (!has(x - 1, y)) add(k + M, k);
    }
    // un coin de la grille, un peu déplacé ; au bord de la carte, on déborde
    const pos = k => {
        const x = k % M,
            y = Math.floor(k / M),
            out = (v, j) => (v === 0 ? -7 - grow : v === N ? N * U + 7 + grow : v * U + j * 7);
        return [out(x, jit(k, 3)), out(y, jit(k, 5))];
    };
    const mix = (a, b, t) => [n1(a[0] + (b[0] - a[0]) * t), n1(a[1] + (b[1] - a[1]) * t)];
    let d = '';
    for (;;) {
        const first = Object.keys(next).find(k => next[k].length);
        if (!first) break;
        const loop = [];
        let k = +first,
            dir = 0;
        while (next[k] && next[k].length) {
            // à un croisement on serre à droite : deux cases qui se touchent par un coin restent séparées
            const l = next[k],
                right = { 1: M, [M]: -1, [-1]: -M, [-M]: 1 }[dir],
                i = Math.max(0, l.indexOf(k + right)),
                to = l.splice(i, 1)[0];
            loop.push(pos(k));
            dir = to - k;
            k = to;
        }
        const n = loop.length;
        loop.forEach((p, i) => {
            const a = mix(p, loop[(i + n - 1) % n], r),
                b = mix(p, loop[(i + 1) % n], r);
            d += `${i ? 'L' : 'M'}${a}Q${p.map(n1)} ${b}`;
        });
        d += 'Z';
    }
    return d;
}
// le papier vierge : les plis, une rose des vents, quelques vagues à la plume
const ROSE =
    '<g transform="translate(446 450)" opacity=".75">' +
    `<circle r="40" fill="none" stroke="#dcc391" stroke-width="2"/><circle r="33" fill="none" stroke="#dcc391" stroke-width="1.2" stroke-dasharray="2 5"/>` +
    [0, 90, 180, 270]
        .map(
            a =>
                `<path transform="rotate(${a})" d="M0 -50 L8 -8 L0 0Z" fill="#cda869"/><path transform="rotate(${a})" d="M0 -50 L-8 -8 L0 0Z" fill="#f3e2b8" stroke="#cda869" stroke-width="1.2"/>`,
        )
        .join('') +
    [45, 135, 225, 315].map(a => `<path transform="rotate(${a})" d="M0 -30 L5 -6 L-5 -6Z" fill="#e2c78f"/>`).join('') +
    '</g>';
const MIST = [
    [70, 74],
    [262, 44],
    [470, 110],
    [150, 250],
    [330, 210],
    [60, 430],
    [260, 390],
];
function paper(N) {
    const W = N * U;
    let grid = '';
    for (let i = 1; i < N; i++) grid += `M${i * U} 0V${W}M0 ${i * U}H${W}`;
    return (
        `<rect x="-12" y="-12" width="${W + 24}" height="${W + 24}" fill="#fbf1d8"/>` +
        `<path d="M${W / 3} -12V${W + 12}M${(W * 2) / 3} -12V${W + 12}M-12 ${W / 2}H${W + 12}" stroke="#efe0bb" stroke-width="5"/>` +
        `<path d="${grid}" stroke="#e6d3aa" stroke-width="1.6" stroke-dasharray="2 9" stroke-linecap="round"/>` +
        ROSE +
        MIST.map(([x, y]) => L(`M${x} ${y} q8 -12 20 -6 q8 -11 20 -2 q14 -3 15 8 M${x + 8} ${y + 9} h34`, 2, '#e3cd9c')).join('')
    );
}
// known : c → 'seen' (peinte), 'edge' (au crayon), 'peek' (peinte pâle) ou rien ; o : guess, les cases que les bornes laissent possibles ; road, le chemin fait ; season
export function landBoardArt(land, N, known, o = {}) {
    const W = N * U,
        id = land.region.id,
        T = lookFor(id, o.season),
        all = land.t.map((k, c) => c),
        seen = new Set(all.filter(c => known(c) === 'seen')),
        cell = (c, d, a = 1) => `<g transform="translate(${(c % N) * U} ${Math.floor(c / N) * U})"${a < 1 ? ` opacity="${a}"` : ''}>${d}</g>`,
        uid = `bl${id}${land.start}x${land.goal}x${seen.size}`;
    let out = paper(N);
    for (const c of o.guess || []) out += cell(c, L('M20 20 L40 40 M40 20 L20 40', 5, '#d9705f'), 0.8);
    let pencil = '';
    const pale = new Set(all.filter(c => known(c) === 'peek'));
    for (const k of 'PHFSMGW') {
        const l = [...pale].filter(c => land.t[c] === k);
        if (l.length) out += `<path d="${contour(new Set(l), N, 0.35)}" fill="${T[k === 'G' ? 'W' : k]}" opacity=".5"/>`;
    }
    for (const c of all) {
        const s = known(c);
        if (s === 'edge' && land.t[c] === 'W') out += `<path d="${contour(new Set([c]), N, 0.5)}" fill="#cfe6ec" opacity=".8"/>`;
        if (s === 'edge' || s === 'peek') pencil += cell(c, sketch(land.t[c], id));
    }
    // la peinture : elle bave un peu sur le papier, puis le trait d'encre, puis les terrains, chacun fondu dans son voisin
    const edge = contour(seen, N, 0.32);
    out += `<path d="${edge}" fill="${T.P}" stroke="${T.P}" stroke-width="24" stroke-linejoin="round" opacity=".28"/><path d="${edge}" fill="#fff7e0" stroke="#fff7e0" stroke-width="13" stroke-linejoin="round"/>`;
    out += `<clipPath id="${uid}"><path d="${edge}"/></clipPath><g clip-path="url(#${uid})"><path d="${edge}" fill="${T.P}"/>`;
    for (const c of seen) if (land.t[c] === 'P' && c % 2) out += FE((c % N) * U + 30 + jit(c, 1) * 12, Math.floor(c / N) * U + 30, 27, 15, T.P2, 0.8);
    const near = new Set([...seen].flatMap(c => [c, c - 1, c + 1, c - N, c + N])),
        blob = (ks, r) => contour(new Set(all.filter(c => ks.includes(land.t[c]) && near.has(c))), N, r);
    for (const k of 'HSFM') {
        const d = blob(k, 0.5);
        if (d)
            out += `<path d="${d}" fill="${T[k === 'H' ? 'P2' : k]}" stroke="${T[k]}" stroke-width="7" stroke-linejoin="round"/>${k === 'H' ? `<path d="${d}" fill="${T.H}" opacity=".5"/>` : ''}`;
    }
    const river = blob('WG', 0.5);
    if (river)
        out += `<path d="${river}" fill="${T.bank}" stroke="${T.bank}" stroke-width="12" stroke-linejoin="round"/><path d="${river}" fill="${T.W}" stroke="${INK}" stroke-opacity=".28" stroke-width="2.4"/>`;
    // le chemin parcouru, en pointillés
    const mid = c => [(c % N) * U + 30 + jit(c, 8) * 5, Math.floor(c / N) * U + 36 + jit(c, 9) * 5];
    const trail = (o.road || []).map(([a, b]) => `M${mid(a).map(n1)}L${mid(b).map(n1)}`).join('');
    const list = [...seen].flatMap(c => things(land.t[c], c, T, id)).sort((a, b) => a[0] - b[0]);
    out += list
        .filter(l => l[1])
        .map(l => l[1])
        .join('');
    if (trail)
        out += `<path d="${trail}" fill="none" stroke="#fff7e0" stroke-width="6" stroke-linecap="round" opacity=".32"/><path d="${trail}" fill="none" stroke="#9a5b34" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="1 9"/>`;
    out += `</g><path d="${edge}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    return `<svg class="pen-lay" viewBox="0 0 ${W} ${W}">${out}${pencil}</svg>`;
}

// ---------------- la vue sur la merveille : une carte postale de 320 × 200 ----------------
const thin = (o, k) => o.replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${n1(w / k)}"`);
const cloud = (x, y, s) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 12 C-9 12 -9 0 1 1 C4 -10 20 -9 22 0 C33 -3 36 12 25 12Z" fill="#fff" opacity=".8"/>`;
export function sceneArt(id, region, { season, night } = {}) {
    const T = lookFor(region, season),
        sky = night ? ['#25335f', '#6a6fa3'] : T.sky,
        uid = `sc${id}${night ? 'n' : ''}${season || ''}`,
        tree = (x, y, s, v) =>
            `<g transform="translate(${x} ${y}) scale(${s})">${thin(TREE[T.tree](T.leaf[v % 3], T.cap || region === 'cimes', v), Math.max(1, s * 0.7))}</g>`;
    const far =
        region === 'cote'
            ? `<path d="M0 104 H320 V150 H0Z" fill="${T.W}"/>` + L('M20 116 h26 M70 126 h34 M222 114 h30 M262 126 h26 M120 112 h20', 2.4, '#ffffffb0')
            : region === 'ocre'
              ? F('M0 112 V84 H18 L24 64 H62 L70 92 H104 L110 78 H140 L148 104 H214 L222 70 H272 L280 92 H320 V130 H0Z', T.far, 0.75)
              : region === 'cimes'
                ? F('M0 116 L34 62 L54 86 L92 34 L128 90 L160 66 L196 98 L240 40 L276 86 L300 66 L320 92 V130 H0Z', T.far) +
                  F('M92 34 L108 59 L96 55 L88 63 L78 53Z M240 40 L254 58 L243 56 L236 64 L226 58Z M34 62 L43 73 L34 71 L25 76Z', '#fff')
                : F('M0 108 C40 76 78 78 112 98 C150 66 196 72 226 94 C258 74 296 78 320 96 V134 H0Z', T.far, 0.85);
    const v = id.length;
    return `<svg class="bl-view" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
        <rect width="320" height="200" fill="url(#${uid})"/>${
            night
                ? FC(262, 38, 15, '#fff6d0') +
                  FC(269, 33, 13, sky[0]) +
                  [30, 74, 118, 200, 232, 296].map((x, i) => FC(x, 16 + ((i * 23) % 50), 1.6, '#fff')).join('')
                : FC(264, 40, 30, '#fff6c8', 0.45) + FC(264, 40, 17, '#ffe27a') + cloud(36, 34, 1.3) + cloud(192, 24, 0.9)
        }${far}
        ${region === 'cote' ? '' : `<path d="M0 124 C60 106 110 118 160 112 C220 104 270 116 320 108 V200 H0Z" fill="${T.F}"/>`}
        ${region === 'cote' ? '' : [14, 40, 66, 250, 276, 304].map((x, i) => tree(x, 128 + ((i * 7) % 9), 0.95, i + v)).join('')}
        <path d="M0 142 C70 122 120 132 170 130 C230 128 280 126 320 138 V200 H0Z" fill="${T.P}"/><path d="M0 156 C50 146 96 150 130 158 C190 170 260 150 320 160 V200 H0Z" fill="${T.P2}"/>
        <path d="M150 200 C158 184 176 176 166 160 C162 154 160 152 164 148 L176 148 C176 154 186 162 190 172 C194 184 200 192 206 200Z" fill="${T.bank}" opacity=".85"/>
        ${night ? '<rect width="320" height="200" fill="#1c2450" opacity=".32"/>' + FC(162, 80, 86, '#ffe9a8', 0.16) + FC(162, 80, 58, '#ffe9a8', 0.16) : ''}
        <g transform="translate(88 14) scale(2.3)">${thin(WONDER[id](), 1.55)}</g>
        ${tree(20, 176, 1.7, v)}${tree(304, 172, 1.8, v + 1)}
        ${[56, 96, 232, 268].map((x, i) => tuft(x, 184 - i * 5, T.blade)).join('')}${[70, 112, 214, 250, 286].map((x, i) => FC(x, 176 + ((i * 11) % 17), 3.2, T.dot[i % 3]) + FC(x, 176 + ((i * 11) % 17), 1.3, '#f4a92e')).join('')}
</svg>`;
}
