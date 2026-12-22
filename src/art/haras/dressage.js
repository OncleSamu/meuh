// Les dessins du dressage et du raid d'endurance (1.23.3) : manège vu de dessus, figures, allures, terrains, cheval d'endurance.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, svg } from '../kit.js';
import { rideOf } from '../animaux/cheval.js';
import { POSES as GPOSES } from './minijeux.js';

const MN = '#3a2618',
    KB = '#a8693a';
// ---------- le cheval de profil, au pas et au trot, avec la selle d'endurance ----------
const POSES = {
    walkA: [
        [23, 50, 20, 62, 18, 71],
        [31, 52, 34, 62, 34, 71],
        [47, 52, 49, 62, 52, 70],
        [54, 50, 53, 61, 50, 71],
    ],
    walkB: [
        [23, 50, 26, 62, 26, 71],
        [31, 52, 28, 62, 26, 71],
        [47, 52, 46, 62, 44, 71],
        [54, 50, 58, 60, 60, 69],
    ],
    trotA: [
        [23, 50, 27, 58, 31, 62],
        [31, 52, 31, 62, 31, 72],
        [47, 52, 47, 62, 47, 72],
        [54, 50, 60, 55, 65, 58],
    ],
    trotB: [
        [23, 50, 22, 62, 22, 71],
        [31, 52, 35, 58, 40, 62],
        [47, 52, 53, 56, 58, 60],
        [54, 50, 55, 62, 55, 71],
    ],
};
export const endurancePose = (pose, { K = KB, M = MN, G = '#8b5a2b', bottle = true, rider = '#2f9e8f', ...robe } = {}) =>
    // le galop du raid garde la tenue d'endurance
    rideOf(
        POSES[pose] || GPOSES[pose],
        { K, M, G, ...robe },
        {
            fast: !POSES[pose],
            // tapis clair, selle d'endurance et gourde
            pack:
                P('M18.6 32 Q31 35.4 42.6 31 L42.4 48 Q31 52 19.4 49Z', '#e8d6aa', 2.2) +
                L('M20.4 45.4 Q31 48.6 41.4 44.6', 2, '#2f9e8f') +
                P('M22 28.6 Q26 24.6 30 28.6 Q35 24.6 40 28.4 L39 34 Q30 37.4 22 34Z', '#6b3416', 2.2) +
                P('M24.4 33.4 L39 33 L37 46.4 Q31 48.6 25.6 46.6Z', '#8e4a22', 2.2) +
                (bottle ? R(12.6, 32, 7, 13, 3, '#6ba3d6', 1.8) + R(14.1, 29, 4, 4, 1, '#fff', 1.4) : ''),
            rider: `<g transform="translate(-5 1)">${rideTall(rider)}</g>`,
        },
    );
// le cavalier du raid, assis droit, casque et gilet
const rideTall = rider =>
    L('M36 27 L40 38', 6.4) +
    L('M36 27 L40 38', 3.6, '#fff') +
    L('M40 38 L38 47', 6.6) +
    L('M40 38 L38 47', 4, '#2b2b35') +
    E(39.4, 48.2, 4, 2.1, '#2b2b35', -8, 1.6) +
    P('M31 28 Q31 14 38 12 Q44 12 44 20 Q43 28 38 31 Q33 32 31 28Z', rider, 2.2) +
    HL(36, 17, 3, 1.4, -30, 0.5) +
    L('M42 19 L53 24', 6, MN) +
    L('M42 19 L53 24', 3.6, rider) +
    C(54.4, 24.8, 2.6, '#fff', 1.6) +
    C(39, 7, 4.6, '#f2c9a0', 1.8) +
    FC(40.8, 8, 0.9, MN) +
    P('M34.4 7 Q35 0.4 42 1.6 Q45 3.6 44 7 L34.4 7Z', '#fff', 1.9) +
    L('M34.6 4.6 Q39 2.6 44 5', 1.4, rider);
export const endSvg = (pose, o) => svg(endurancePose(pose, o), '0 0 80 80');

// ---------- le cheval vu de dessus (le manège) ----------
export const topHorse = (K = KB, M = MN, G = '#8b5a2b') =>
    SHADOW(32, 56, 12, 4) +
    // queue et jambes
    P('M32 52 Q28 62 31 70 Q34 62 36 52Z', M, 2) +
    [
        [24, 24],
        [40, 24],
        [24, 44],
        [40, 44],
    ]
        .map(([x, y]) => R(x - 3, y - 4, 6, 9, 3, G, 1.8))
        .join('') +
    E(32, 38, 10, 17, K, 0, 2.4) +
    // encolure et tête
    P('M26 24 L28 10 Q32 4 36 10 L38 24Z', K, 2.4) +
    E(32, 6, 4.6, 7, K, 0, 2.2) +
    P('M27.4 2 L26.4 -3 L30 0Z M36.6 2 L37.6 -3 L34 0Z', K, 1.6) +
    L('M32 6 L32 24', 2.6, M) +
    FC(29.6, 5, 0.9, MN) +
    FC(34.4, 5, 0.9, MN) +
    // la cavalière de dessus : veste noire, haut-de-forme, gants
    E(32, 36, 8.4, 5.4, '#2b2b35', 0, 2) +
    L('M25 33 L22 24 M39 33 L42 24', 3.2, '#2b2b35') +
    FC(22, 23, 1.8, '#fff') +
    FC(42, 23, 1.8, '#fff') +
    C(32, 33, 4.2, '#1d1d25', 1.8) +
    C(32, 33, 2, '#3a3a48', 0) +
    HL(31, 31.5, 1.6, 1, 0, 0.6) +
    HL(28, 40, 2.4, 6, 10, 0.4);
export const topHorseSvg = K => svg(topHorse(K), '0 -6 64 80');

// ---------- les figures du dressage (icônes 64 × 64) ----------
const arenaIcon = inner => R(8, 4, 48, 56, 6, '#e8d6aa', 2.6) + L('M12 8 L52 8 L52 56 L12 56Z', 1.2, 'rgba(255,255,255,.7)') + inner;
const arrow = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${P('M0 -4 L6 4 L-6 4Z', '#c8453a', 1.4)}</g>`;
export const FIGS = {
    volte: () => arenaIcon(C(32, 34, 14, 'none', 3).replace(`stroke="${MN}"`, 'stroke="#c8453a" stroke-dasharray="5 4"') + arrow(46, 34, 180)),
    serpentine: () => arenaIcon(L('M16 12 Q46 14 42 24 Q16 28 18 38 Q46 42 42 52', 3.2, '#c8453a') + arrow(42, 52, 150)),
    diagonale: () => arenaIcon(L('M16 12 L48 52', 3.2, '#c8453a') + arrow(48, 52, 148) + FC(16, 12, 3, '#fff') + C(16, 12, 3, 'none', 1.4)),
    huit: () => arenaIcon(L('M32 34 C16 12 10 38 22 42 C36 46 48 22 40 18 C30 14 22 40 32 34', 3, '#c8453a') + arrow(40, 18, 40)),
    ligne: () => arenaIcon(L('M32 54 L32 12', 3.4, '#c8453a') + arrow(32, 12, 0) + FC(32, 54, 3, '#fff') + C(32, 54, 3, 'none', 1.4)),
    note: () =>
        SHADOW(32, 58, 20, 2.5) +
        R(8, 14, 48, 38, 5, '#fff7e0', 2.6) +
        L('M16 24 L48 24 M16 32 L48 32 M16 40 L36 40', 2, 'rgba(58,38,24,.5)') +
        P('M44 40 L50 30 L54 34 L48 44 L42 46Z', '#ffd23f', 1.8) +
        R(20, 8, 24, 10, 3, '#c8453a', 2.2),
    juge: () =>
        SHADOW(32, 58, 22, 2.5) +
        R(8, 30, 48, 26, 3, '#a8693a', 2.6) +
        P('M4 32 L14 12 L50 12 L60 32Z', '#c8453a', 2.6) +
        L('M16 32 L20 12 M28 32 L28 12 M40 32 L36 12 M52 32 L46 12', 1.4, '#fff') +
        R(14, 38, 12, 10, 2, '#fff7e0', 1.8) +
        R(38, 38, 12, 10, 2, '#fff7e0', 1.8) +
        FC(32, 44, 4, '#ffd23f') +
        L('M32 12 L32 4', 2.6) +
        P('M32 4 L42 7 L32 10Z', '#e8364b', 1.4),
};
export const figSvg = k => svg(FIGS[k](), '0 0 64 64');

// ---------- les allures (icônes) ----------
const print = (x, y, a = 0, f = '#c9ced6') =>
    `<g transform="translate(${x} ${y}) rotate(${a})">${P('M-7 6 Q-8 -8 0 -9 Q8 -8 7 6 L3 6 Q3 -2 0 -3 Q-3 -2 -3 6Z', f, 2.2)}</g>`;
export const GAIT = {
    pas: () => SHADOW(32, 58, 16, 2.5) + print(26, 40, -8) + print(40, 22, 8) + L('M10 54 L18 54 M46 12 L54 12', 2.4, 'rgba(58,38,24,.35)'),
    trot: () => SHADOW(32, 58, 18, 2.5) + print(20, 44, -6) + print(44, 40, 6) + print(32, 18, 0) + L('M8 20 L16 20', 2.4, '#e07a3f'),
    galop: () => SHADOW(32, 58, 22, 2.5) + print(14, 46, -12) + print(30, 34, -4) + print(46, 20, 6) + L('M2 20 L12 20 M0 30 L8 30 M4 40 L10 40', 3, '#e07a3f'),
    souffle: () =>
        SHADOW(32, 58, 16, 2.5) +
        P('M32 8 C16 12 8 30 12 46 C16 56 26 54 30 46 L32 30 L34 46 C38 54 48 56 52 46 C56 30 48 12 32 8Z', '#f59ab1', 2.6) +
        L('M32 8 L32 30', 2.4) +
        HL(20, 24, 5, 3, -30, 0.55),
    pouls: () =>
        SHADOW(32, 58, 18, 2.5) +
        P('M32 56 C10 40 8 22 20 16 C26 13 31 17 32 22 C33 17 38 13 44 16 C56 22 54 40 32 56Z', '#e8364b', 2.6) +
        L('M12 34 L22 34 L26 24 L32 44 L38 30 L42 34 L52 34', 3, '#fff') +
        HL(22, 22, 5, 3, -30, 0.55),
    veto: () =>
        SHADOW(32, 58, 18, 2.5) +
        L('M20 8 Q20 28 32 36 Q44 28 44 8', 3.2) +
        C(20, 8, 3.2, '#c9ced6', 2) +
        C(44, 8, 3.2, '#c9ced6', 2) +
        L('M32 36 L32 46', 3.2) +
        C(32, 52, 8, '#c9ced6', 2.6) +
        C(32, 52, 3.4, '#fff', 1.6),
    gourde: () =>
        SHADOW(32, 58, 14, 2.5) +
        R(22, 16, 20, 40, 8, '#6ba3d6', 2.6) +
        R(26, 6, 12, 10, 3, '#f6ecd2', 2.2) +
        R(22, 30, 20, 12, 0, '#f6ecd2', 0) +
        L('M22 30 L42 30 M22 42 L42 42', 2) +
        HL(28, 24, 3, 6, 0, 0.6),
    etape: () =>
        SHADOW(32, 58, 14, 2.5) +
        L('M20 56 L20 6', 4) +
        L('M20 56 L20 6', 1.8, '#f6ecd2') +
        P('M20 8 L52 8 L44 18 L52 28 L20 28Z', '#c8453a', 2.6) +
        HL(32, 14, 6, 2, 0, 0.55),
};
export const gaitSvg = k => svg(GAIT[k](), '0 0 64 64');

// ---------- les terrains du raid (vignettes de paysage 120 × 72) ----------
const tuft = (x, y, c = '#4f9a3c', k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k})">${L('M-4 0 Q-5 -7 -7 -9 M0 0 Q0 -8 0 -11 M4 0 Q5 -7 7 -9', 2.2, c)}</g>`;
const flower = (x, y, c) => L(`M${x} ${y} L${x} ${y + 5}`, 1.6, '#3f8f2e') + C(x, y, 2.3, c, 1.3) + FC(x, y, 0.8, '#ffd23f');
const rock = (x, y, w, h, f = '#a39a8a', d = '#7d7466') =>
    P(`M${x - w} ${y} Q${x - w} ${y - h * 0.8} ${x - w * 0.3} ${y - h} Q${x + w * 0.5} ${y - h * 1.05} ${x + w} ${y - h * 0.3} L${x + w} ${y}Z`, f, 2) +
    F(`M${x + w * 0.15} ${y - h * 0.95} Q${x + w} ${y - h * 0.7} ${x + w} ${y - h * 0.3} L${x + w} ${y} L${x + w * 0.2} ${y}Z`, d, 0.55) +
    HL(x - w * 0.4, y - h * 0.7, w * 0.3, h * 0.12, -25, 0.5);
const pine = (x, y, k = 1, c = '#3f8f5a') =>
    `<g transform="translate(${x} ${y}) scale(${k})">${R(-2, -6, 4, 7, 1, '#7a4a2a', 1.6)}${P('M-9 -5 L0 -20 L9 -5Z', c, 2)}${P('M-7 -13 L0 -27 L7 -13Z', '#4aa36a', 2)}</g>`;
export const TERRAIN = {
    plat: () =>
        R(0, 0, 120, 72, 0, '#bfe6f5', 0) +
        FE(96, 14, 12, 5, '#fff', 0.9) +
        FE(88, 17, 9, 4, '#fff', 0.9) +
        P('M0 36 Q22 24 46 32 Q72 22 98 30 Q112 28 120 32 L120 72 L0 72Z', '#8bc86b', 2.2) +
        P('M0 46 Q30 38 60 44 Q92 38 120 44 L120 72 L0 72Z', '#6cc04a', 2.2) +
        P('M0 58 Q40 52 70 57 Q100 53 120 56 L120 72 L0 72Z', '#d9b57a', 2.2) +
        L('M8 64 Q40 60 70 64 Q95 61 112 65', 2, 'rgba(255,255,255,.55)') +
        pine(20, 36, 0.9) +
        pine(34, 38, 0.7) +
        [
            [16, 50, '#e8364b'],
            [44, 52, '#ffd23f'],
            [76, 48, '#fff'],
            [102, 50, '#e8364b'],
            [58, 50, '#c07ae0'],
        ]
            .map(([x, y, c]) => flower(x, y, c))
            .join('') +
        tuft(30, 54) +
        tuft(88, 54) +
        tuft(66, 46, '#3f8f2e', 0.8),
    cote: () =>
        R(0, 0, 120, 72, 0, '#bfe6f5', 0) +
        FE(30, 12, 12, 5, '#fff', 0.9) +
        FE(40, 15, 9, 4, '#fff', 0.9) +
        P('M0 40 Q30 26 60 22 Q90 12 120 10 L120 72 L0 72Z', '#9b8a6a', 2.2) +
        P('M0 52 Q30 44 56 36 Q86 26 120 22 L120 72 L0 72Z', '#8bc86b', 2.2) +
        P('M0 66 Q34 58 60 50 Q90 40 120 36 L120 72 L0 72Z', '#c0793c', 2.2) +
        L('M4 62 Q36 56 62 48 Q92 38 118 34', 4, '#e0b27a') +
        L('M4 62 Q36 56 62 48 Q92 38 118 34', 1.6, 'rgba(255,255,255,.55)') +
        rock(84, 30, 9, 9) +
        rock(100, 24, 7, 7, '#b0a794') +
        pine(14, 50, 0.9) +
        pine(26, 54, 0.7) +
        pine(106, 20, 0.7) +
        tuft(44, 46) +
        tuft(70, 38, '#3f8f2e', 0.8) +
        flower(52, 44, '#ffd23f') +
        flower(78, 34, '#e8364b') +
        `<g transform="translate(60 64) rotate(-25)">${P('M0 0 L10 0 L10 -8 L0 -8Z', '#ffd23f', 1.8)}${L('M0 -4 L10 -4', 1.6)}</g>`.replace(/<g.*<\/g>/, ''),
    sable: () =>
        R(0, 0, 120, 72, 0, '#ffe9b0', 0) +
        C(98, 16, 9, '#ffd23f', 2) +
        FC(95, 13, 3, '#fff', 0.5) +
        P('M0 38 Q24 24 52 34 Q80 22 120 36 L120 72 L0 72Z', '#f4d58e', 2.2) +
        P('M0 50 Q30 42 62 50 Q92 40 120 48 L120 72 L0 72Z', '#efc673', 2.2) +
        P('M0 62 Q40 56 76 62 Q100 58 120 61 L120 72 L0 72Z', '#e6b65c', 2.2) +
        L('M10 42 Q18 40 26 43 M70 44 Q80 40 90 44 M20 56 Q30 53 40 56 M80 58 Q90 55 100 58', 1.8, 'rgba(150,100,40,.6)') +
        `<g transform="translate(24 40)">${R(-3, -16, 6, 20, 3, '#5fa84a', 2)}${R(-9, -12, 4, 8, 2, '#5fa84a', 1.8)}${R(5, -9, 4, 7, 2, '#5fa84a', 1.8)}${L('M-7 -8 L-3 -8 M7 -5 L3 -5', 2, '#5fa84a')}</g>` +
        rock(98, 54, 8, 7, '#c9a876', '#a8884e') +
        tuft(60, 52, '#a8a24a', 0.9) +
        tuft(52, 64, '#a8a24a', 0.7) +
        P('M84 34 L88 28 L92 34Z', '#c9a876', 1.6),
    gue: () =>
        R(0, 0, 120, 72, 0, '#bfe6f5', 0) +
        FE(20, 12, 12, 5, '#fff', 0.9) +
        P('M0 30 Q30 20 60 28 Q90 20 120 28 L120 72 L0 72Z', '#8bc86b', 2.2) +
        P('M0 34 Q30 30 60 36 Q90 30 120 34 L120 44 L0 44Z', '#d9b57a', 2.2) +
        P('M0 44 Q30 40 60 46 Q90 40 120 44 L120 72 L0 72Z', '#6ba3d6', 2.2) +
        P('M0 58 Q40 54 70 59 Q100 55 120 58 L120 72 L0 72Z', '#4f8ec4', 0) +
        L('M10 52 Q18 49 26 52 M52 56 Q60 53 68 56 M86 50 Q94 47 102 50 M30 64 Q38 61 46 64 M76 66 Q84 63 92 66', 2, 'rgba(255,255,255,.85)') +
        [
            [24, 46],
            [56, 49],
            [92, 46],
        ]
            .map(([x, y]) => E(x, y, 8, 3.4, '#9c8f7a', 0, 2) + HL(x - 2, y - 1, 3, 1, 0, 0.5))
            .join('') +
        [
            [104, 34],
            [110, 34],
            [98, 35],
        ]
            .map(([x, y]) => L(`M${x} ${y} L${x} ${y - 14}`, 1.8, '#7a8f3a') + E(x, y - 15, 2, 4, '#7a4a2a', 0, 1.4))
            .join('') +
        pine(14, 34, 0.8),
    rocaille: () =>
        R(0, 0, 120, 72, 0, '#cfe2ea', 0) +
        FE(94, 12, 12, 5, '#fff', 0.9) +
        P('M0 34 L16 14 L28 26 L46 8 L66 30 L84 16 L120 36 L120 72 L0 72Z', '#9aa3ad', 2.2) +
        F('M46 8 L38 20 L46 18 L52 24 L58 18 L66 30 L56 14Z', '#fff', 0.8) +
        P('M0 48 Q30 40 60 46 Q90 40 120 46 L120 72 L0 72Z', '#b9a888', 2.2) +
        P('M0 60 Q40 56 70 60 Q100 56 120 60 L120 72 L0 72Z', '#a39478', 2.2) +
        rock(18, 56, 12, 12) +
        rock(44, 50, 9, 8, '#b0a794') +
        rock(76, 58, 14, 15) +
        rock(104, 52, 8, 8, '#b0a794') +
        L('M6 66 l14 0 M54 68 l18 0 M90 66 l14 0', 2, 'rgba(255,255,255,.4)') +
        tuft(32, 54, '#6b8f3a', 0.8) +
        tuft(62, 46, '#6b8f3a', 0.7),
};
export const terrainSvg = k => svg(TERRAIN[k](), '0 0 120 72');
export const TCOL = { plat: '#6cc04a', cote: '#c0793c', sable: '#efc673', gue: '#6ba3d6', rocaille: '#a39478' };
