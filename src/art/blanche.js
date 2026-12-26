// La carte blanche : le papier vierge, les terrains qui se peignent en marchant, les merveilles et les rencontres.
import { P, L, F, FC, C, E, R, HL, SHADOW, svg, ui } from './kit.js';

const U = 60; // une case, en points de dessin
const PENCIL = '#b39468';
const LOOK = {
    val: {
        P: '#a5d977',
        F: '#7fc065',
        H: '#c6d977',
        S: '#8fc79a',
        M: '#c3b7a2',
        G: '#8fd0f7',
        W: '#74c3f0',
        leaf: '#4f9e45',
        leaf2: '#3f8f2e',
        dot: '#ffd9e6',
        cap: '#fff',
    },
    lande: {
        P: '#c9d587',
        F: '#93b56a',
        H: '#d3a9cf',
        S: '#a5bf92',
        M: '#b9aeb4',
        G: '#8fd0f7',
        W: '#74c3f0',
        leaf: '#6f9450',
        leaf2: '#557a3f',
        dot: '#c07cc4',
        cap: '#efe6ee',
    },
    cimes: {
        P: '#d8ecd5',
        F: '#a9d0b6',
        H: '#e4eef2',
        S: '#b7d9d6',
        M: '#c9d3df',
        G: '#a6e0f7',
        W: '#86cdf2',
        leaf: '#4c8f70',
        leaf2: '#3a7359',
        dot: '#8fb8e6',
        cap: '#fff',
    },
};

// ---------------- un terrain, dans une case de 60 (peint, ou au crayon tant qu'on n'y est pas entré) ----------------
const tufts = (list, c) => L(list.map(([x, y]) => `M${x} ${y} l-3 -7 M${x} ${y} v-9 M${x} ${y} l3 -7`).join(' '), 2, c);
function terrain(k, look, v, sketch) {
    const p = (d, f, w = 2.2) => (sketch ? L(d, 1.9, PENCIL) : P(d, f, w)),
        line = (d, w, c) => L(d, sketch ? 1.7 : w, sketch ? PENCIL : c),
        T = { ...LOOK[look] };
    const pine = (x, y, s) =>
        line(`M${x} ${y} v${5 * s}`, 4, '#7a4a2a') +
        p(
            `M${x} ${y - 24 * s} L${x + 10 * s} ${y - 8 * s} H${x + 6 * s} L${x + 12 * s} ${y + 1} H${x - 12 * s} L${x - 6 * s} ${y - 8 * s} H${x - 10 * s}Z`,
            T.leaf,
        );
    const round = (x, y, s) =>
        line(`M${x} ${y} v${6 * s}`, 4, '#7a4a2a') +
        p(
            `M${x - 11 * s} ${y - 3} C${x - 17 * s} ${y - 13 * s} ${x - 9 * s} ${y - 22 * s} ${x - 2 * s} ${y - 20 * s} C${x + 7 * s} ${y - 25 * s} ${x + 16 * s} ${y - 14 * s} ${x + 11 * s} ${y - 4} C${x + 6 * s} ${y + 2} ${x - 6 * s} ${y + 2} ${x - 11 * s} ${y - 3}Z`,
            T.leaf,
        ) +
        (sketch ? '' : FC(x - 4 * s, y - 13 * s, 3.4 * s, '#fff', 0.25));
    const tree = look === 'cimes' ? pine : v % 2 ? pine : round;
    if (k === 'F') return v % 3 ? tree(17, 28, 0.85) + tree(42, 31, 0.95) + tree(28, 48, 1) : tree(40, 27, 0.85) + tree(17, 36, 1) + tree(42, 50, 0.95);
    if (k === 'H') {
        const back = p('M22 44 Q38 10 56 44Z', sketch ? '' : T.H),
            front = p('M4 50 Q22 16 42 50Z', sketch ? '' : T.H);
        return (
            back +
            front +
            line('M14 41 q4 -8 8 -9 M36 36 q3 -7 7 -8', 2, '#fff') +
            (sketch
                ? ''
                : tufts(
                      [
                          [47, 53],
                          [11, 56],
                      ],
                      T.leaf2,
                  ))
        );
    }
    if (k === 'M')
        return (
            p('M24 50 L42 14 L58 50Z', '#a99f98') +
            p('M3 52 L22 20 L41 52Z', '#c0b6ac') +
            p('M42 14 L49 29 L43 26 L39 31 L35 28Z', T.cap, 1.8) +
            p('M22 20 L30 33 L24 30 L20 35 L14 33Z', T.cap, 1.8)
        );
    if (k === 'S')
        return (
            (sketch ? '' : F('M8 40 C10 32 24 33 31 35 C44 31 55 37 52 45 C48 53 32 50 25 51 C14 53 6 48 8 40Z', '#6fb6c9')) +
            line('M16 43 q4 -3 8 0 M34 45 q4 -3 8 0', 2, '#d8f1f7') +
            line('M17 36 V14 M24 37 V20 M43 36 V12 M37 37 V21', 2.4, T.leaf2) +
            line('M17 20 V13 M43 19 V11', 5.4, '#8a5a32')
        );
    if (k === 'G')
        return [
            [12, 40],
            [27, 30],
            [42, 38],
            [52, 26],
        ]
            .map(([x, y]) =>
                p(`M${x - 8} ${y} C${x - 8} ${y - 8} ${x + 8} ${y - 8} ${x + 8} ${y} C${x + 7} ${y + 6} ${x - 7} ${y + 6} ${x - 8} ${y}Z`, '#cfc6b6'),
            )
            .join('');
    if (k === 'W') return line(['M12 24 q6 -5 12 0 t12 0 M26 42 q6 -5 12 0 t12 0', 'M20 20 q6 -5 12 0 t12 0 M10 38 q6 -5 12 0 t12 0'][v % 2], 2.6, '#e6f7ff');
    const at = [
        [
            [14, 24],
            [44, 40],
            [24, 52],
        ],
        [
            [40, 20],
            [16, 42],
            [48, 52],
        ],
        [
            [22, 18],
            [46, 28],
            [18, 50],
        ],
    ][v % 3];
    return sketch
        ? tufts(at.slice(0, 2), PENCIL)
        : tufts(at, T.leaf2) +
              [
                  [36, 16],
                  [12, 36],
                  [50, 36],
              ]
                  .map(([x, y]) => FC(x, y, 3, T.dot) + FC(x, y, 1.3, '#f4b92e'))
                  .join('');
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
        L('M12 38 a3 3 0 1 1 3 3 a5 5 0 1 1 -1 -8 M49 36 l4 4 M53 36 l-4 4', 1.8, '#766d78') +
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
const jit = (c, k) => ((((c + 1) * 7919 + k * 1013) % 97) / 97 - 0.5) * 2;
// une case peinte déborde un peu, comme un lavis : les bords ne sont jamais droits
function wash(c, N, grow = 0) {
    const x = (c % N) * U,
        y = Math.floor(c / N) * U,
        g = 4 + grow,
        q = k => jit(c, k) * 3;
    const [x0, y0, x1, y1] = [x - g, y - g, x + U + g, y + U + g];
    return `M${x0 + 12} ${y0 + q(1)} Q${x + 30} ${y0 - 3 + q(2)} ${x1 - 12} ${y0 + q(3)} Q${x1} ${y0} ${x1 + q(4)} ${y0 + 13} Q${x1 + 3 + q(5)} ${y + 30} ${x1 + q(6)} ${y1 - 13} Q${x1} ${y1} ${x1 - 13} ${y1 + q(7)} Q${x + 30} ${y1 + 3 + q(8)} ${x0 + 13} ${y1 + q(9)} Q${x0} ${y1} ${x0 + q(10)} ${y1 - 13} Q${x0 - 3 + q(11)} ${y + 30} ${x0 + q(12)} ${y0 + 13} Q${x0} ${y0} ${x0 + 12} ${y0 + q(1)}Z`;
}
// known : c → 'seen' (peinte), 'edge' (au crayon), 'peek' (peinte pâle) ou rien ; guess : les cases que les bornes laissent possibles
export function landBoardArt(land, N, known, guess) {
    const W = N * U,
        look = LOOK[land.region.id],
        all = land.t.map((k, c) => c),
        seen = all.filter(c => known(c) === 'seen'),
        at = (c, o, a = 1) => `<g transform="translate(${(c % N) * U} ${Math.floor(c / N) * U})"${a < 1 ? ` opacity="${a}"` : ''}>${o}</g>`;
    let o = `<rect x="-12" y="-12" width="${W + 24}" height="${W + 24}" fill="#fbf1d8"/>`;
    // les plis et le quadrillage du papier
    let grid = '';
    for (let i = 1; i < N; i++) grid += `M${i * U} 0V${W}M0 ${i * U}H${W}`;
    o += `<path d="${grid}" stroke="#e6d3aa" stroke-width="1.6" stroke-dasharray="2 9" stroke-linecap="round"/>`;
    o += `<path d="M${W / 3} -12V${W + 12}M${(W * 2) / 3} -12V${W + 12}M-12 ${W / 2}H${W + 12}" stroke="#ecdcb6" stroke-width="5"/>`;
    for (const c of guess) o += at(c, L('M21 21 L39 39 M39 21 L21 39', 4.6, '#d9705f'), 0.8);
    let sketch = '';
    for (const c of all) {
        const s = known(c),
            pale = s === 'peek';
        if (s !== 'edge' && !pale) continue;
        if (pale) o += `<path d="${wash(c, N, -6)}" fill="${look[land.t[c]]}" opacity=".45"/>`;
        else if (land.t[c] === 'W') o += `<path d="${wash(c, N, -7)}" fill="#cfe6ec" opacity=".8"/>`;
        sketch += at(c, terrain(land.t[c], land.region.id, c, true));
    }
    // le trait d'encre autour de tout ce qui est peint, puis les couleurs
    const all1 = seen.map(c => wash(c, N)).join('');
    o += `<path d="${all1}" fill="#fff7e0" stroke="#fff7e0" stroke-width="13" stroke-linejoin="round"/><path d="${all1}" fill="#3a2618" stroke="#3a2618" stroke-width="5.4" stroke-linejoin="round"/>`;
    const order = 'PHFSMGW';
    for (const c of [...seen].sort((a, b) => order.indexOf(land.t[a]) - order.indexOf(land.t[b]))) o += `<path d="${wash(c, N)}" fill="${look[land.t[c]]}"/>`;
    for (const c of seen) o += at(c, terrain(land.t[c], land.region.id, c, false));
    return `<svg class="pen-lay" viewBox="0 0 ${W} ${W}">${o}${sketch}</svg>`;
}
