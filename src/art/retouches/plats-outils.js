// 1.279 : de quoi composer un plat qu'on reconnaît en petit : une vaisselle vue d'un peu plus haut, et des ingrédients assez gros.
import { C, E, F, FC, HL, L, P, SHADOW, leaf } from '../kit.js';
import { at } from './revue-recoltes.js';

// pose un ingrédient (dessiné autour de 0,0) : q(crevette, x, y, taille, angle, ...options)
export const q = (fn, x, y, s = 1, r = 0, ...a) => at(x, y, s, r, fn(...a));
export const fumee = (x = 32, y = 0) => at(x, y, 1, 0, L('M-6 12 Q-9.4 8 -6 4 M4 10 Q0.6 6 4 2', 1.9, '#b9c4cc'));

// ---- la vaisselle
export const bol = (fond, garni, { c = '#fdf8ee', d = '#c9bb9f', bord = '#fffdf8', motif = '', pied = true } = {}) =>
    SHADOW(32, 58.6, 21, 2.8) +
    (pied ? P('M23 53 L41 53 L42.6 58.4 L21.4 58.4Z', c, 2) : '') +
    P('M6.6 30 Q7.6 46 19 53.4 Q32 58 45 53.4 Q56.4 46 57.4 30Z', c, 2.2) +
    F('M44 36 L56 32 Q54.6 46 44.6 52.4 Q38 55 31 55 Q43 48 44 36Z', d, 0.55) +
    motif +
    E(32, 30, 25.4, 10.8, bord, 0, 2.2) +
    E(32, 30.6, 21.4, 8.2, fond, 0, 1.6) +
    garni +
    HL(12.6, 42, 1.6, 4.6, -18, 0.6);
export const filet = (c, y = 43) => L(`M9.4 ${y - 2.6} Q32 ${y + 9} 54.6 ${y - 2.6}`, 2, c);
export const assiette = (garni, bord = '#fffdf8', fond = '#f0ebdf') =>
    SHADOW(32, 57.4, 27, 3) + E(32, 45.6, 29, 11.4, '#d9d2c2', 0, 2.1) + E(32, 43.6, 29, 11.4, bord, 0, 2.1) + E(32, 43.4, 21.4, 7.6, fond, 0, 1.2) + garni;
export const creuse = (fond, garni, bord = '#fffdf8') =>
    SHADOW(32, 58, 26, 3) +
    P('M8 42 Q12 57 26 57.6 L38 57.6 Q52 57 56 42Z', '#e2dac8', 2.1) +
    E(32, 39.6, 29.4, 13, bord, 0, 2.2) +
    E(32, 39.6, 21.6, 9, fond, 0, 1.6) +
    garni;
export const cocotte = (c, d, fond, garni) =>
    SHADOW(32, 59, 25, 3) +
    L('M10 35 Q2.6 33 3.4 39 Q4 43.6 11 42.6 M54 35 Q61.4 33 60.6 39 Q60 43.6 53 42.6', 5.6) +
    L('M10 35 Q2.6 33 3.4 39 Q4 43.6 11 42.6 M54 35 Q61.4 33 60.6 39 Q60 43.6 53 42.6', 2, c) +
    P('M8.6 31 L10.6 51 Q11.6 58.4 20 58.4 L44 58.4 Q52.4 58.4 53.4 51 L55.4 31Z', c, 2.2) +
    F('M45 36 L54.4 33 L52.4 50.6 Q51.4 57.4 44 57.4 L33 57.4 Q44 51 45 36Z', d, 0.6) +
    HL(15.4, 46, 1.8, 5.4, 4, 0.45) +
    E(32, 31, 23.6, 9.6, c, 0, 2.2) +
    E(32, 31.4, 20, 7.2, fond, 0, 1.6) +
    garni;
// la poêle ou le wok, le manche vers la droite
export const poele = (fond, garni, c = '#4a4f5a', d = '#2c3038') =>
    SHADOW(30, 57.4, 24, 3) +
    P('M49 34 L60.4 22.4 Q63.4 22.6 63 26 L53.6 40Z', '#a8693a', 2.1) +
    P('M4.6 37 Q8 57 29 57 Q50 57 53.4 37Z', c, 2.2) +
    F('M44 42 L52 39 Q48 55.6 30 56 Q42 51 44 42Z', d, 0.7) +
    E(29, 37, 24.6, 11.6, c, 0, 2.2) +
    E(29, 37.4, 20.8, 8.8, fond, 0, 1.6) +
    HL(11.4, 47, 1.6, 3.6, -34, 0.4) +
    garni;
// la planche de bois, sa tranche et son trou
export const planche = garni =>
    SHADOW(32, 57.4, 28, 3) +
    P('M5 43 L5 50 Q5 54.6 10 54.6 L54 54.6 Q59 54.6 59 50 L59 43Z', '#94602e', 2.1) +
    P('M11 34.6 L53 34.6 Q59.6 41 59 44 Q58.6 48 54 48 L10 48 Q5.4 48 5 44 Q4.4 41 11 34.6Z', '#cd9552', 2.1) +
    L('M12 39 L22 39 M44 45 L53 45 M10 44.6 L17 44.6', 1.1, '#a8703a') +
    garni;
// le plat à tajine en terre vernissée, son couvercle posé derrière
export const tajine = (fond, garni, deco = '#f4d58a') =>
    SHADOW(32, 58, 27, 3) +
    P('M37 34 L49.6 8 Q49 3.6 52.4 3.4 Q56 3.8 55 8 L61 33 Q50 40 37 34Z', '#cf6a38', 2.1) +
    F('M54 10 L60 32.6 Q56 35.6 51 36 Q56 24 54 10Z', '#8a3c1c', 0.5) +
    L('M44 24 Q51 28 58 23.6', 1.8, deco) +
    P('M3.6 40 Q8 57.6 24 58 L40 58 Q56 57.6 60.4 40Z', '#c25f30', 2.2) +
    F('M50 45 L59 42 Q55 56 40 57 L32 57 Q46 54 50 45Z', '#7e3718', 0.55) +
    L('M9.4 48 L13 51.4 L17 49.6 L21 54 L25.6 51.6 L30 55.4 L34.6 52 L39 55 L43.4 51 L47.4 53', 1.7, deco) +
    E(32, 39, 28.6, 11.4, '#d97a46', 0, 2.2) +
    E(32, 39.4, 24, 8.6, fond, 0, 1.6) +
    garni;
// la tasse en bois du Nord, taillée dans une loupe de bouleau
export const kuksa = (fond, garni) =>
    SHADOW(30, 57.4, 23, 3) +
    P('M49 32 Q61 25.6 62 33 Q62.4 42 51 44Z', '#b9783e', 2.1) +
    E(56, 34.6, 2.6, 2, '#6a3d1a', -20, 1.5) +
    P('M4.6 33 Q6 56.6 29 57 Q51.6 56.6 53.4 33Z', '#c98a4a', 2.2) +
    F('M43 39 L52.4 35 Q50 55.6 30 56 Q42 51 43 39Z', '#7f4d20', 0.5) +
    L('M9.6 44 Q18 52 30 51 M12 50 Q18 54 25 54.4', 1.3, '#94602e') +
    E(29, 33, 24.6, 11, '#e0ab6a', 0, 2.2) +
    E(29, 33.6, 20.6, 8.2, fond, 0, 1.6) +
    garni;

// ---- les ingrédients
export const carotte = () => C(0, 0, 4.8, '#f08a2c', 1.7) + C(0, 0, 2.2, '#f9b866', 0.9);
export const pois = (c = '#7cc746') => C(0, 0, 2.7, c, 1.4) + FC(-0.8, -0.9, 0.8, '#fff', 0.7);
export const cajou = (c = '#f1d397') =>
    P('M-6.4 2.6 C-8 -4.6 0 -8.4 6 -4.4 C8.6 -2 6.4 2.4 3 0.6 C0 -1 -1.6 0.6 -1.6 3 C-1.8 7.2 -6 6.8 -6.4 2.6Z', c, 1.7) +
    L('M-3.8 0 Q-2 -3.6 2 -3.6', 1.2, '#fff6dc');
export const champi = (c = '#a8683a', pied = '#f8ecd2') =>
    P('M-2.6 0 L-3.2 6.6 Q0 8.8 3.2 6.6 L2.6 0Z', pied, 1.7) + P('M-8 1.4 Q-8 -8 0 -8 Q8 -8 8 1.4 Q0 3.6 -8 1.4Z', c, 1.8) + HL(-3, -4.4, 2.2, 1.2, -28, 0.55);
export const oeufDur = () => E(0, 0, 6.6, 5.2, '#fffdf6', 0, 1.7) + C(0, 0.2, 2.9, '#f9b52a', 1.1) + FC(-0.9, -0.8, 0.8, '#fff', 0.7);
export const oeufPlat = () =>
    P('M-10 0 Q-11 -6 -4 -6 Q1 -9 6 -5.4 Q12 -4 10 1 Q9 6 3 5 Q-3 8 -7 4.6 Q-11 4 -10 0Z', '#fffdf6', 1.8) +
    C(0, -1, 3.7, '#f9b52a', 1.4) +
    FC(-1.2, -2.2, 1, '#fff', 0.75);
export const cube = (c = '#8a4a2c', d = '#5c2c18', h = '#b8704a') =>
    P('M-6 -2.4 L0 -5.8 L6.2 -2.6 L6 3.4 L0 6.4 L-6 3.2Z', c, 1.7) + F('M0 0.8 L5.4 -2 L5.2 3 L0 5.6Z', d, 0.75) + F('M-5 -2.4 L0 -5 L5 -2.6 L0 0.2Z', h, 0.95);
export const magret = () =>
    P('M-6 7 C-9 -2 -5 -9.6 1 -9.6 C7.4 -9.6 9 -1 6 7 Q0 9.6 -6 7Z', '#a4552c', 1.8) +
    F('M-4.6 6.4 C-6.6 -1 -3.4 -6.4 1 -6.4 C5.4 -6.4 6.4 -0.6 4.6 6 Q0 7.8 -4.6 6.4Z', '#e8737a') +
    L('M-2 -1.6 Q-1.4 2 -2 4.6 M2 -2.4 Q2.4 1 1.8 4.6', 1.1, '#f9b0b0');
export const crevette = () =>
    P('M-5 8 C-11 0 -5 -9 4 -8 C9 -7.4 10 -2.4 6 -1.4 C1 -3.6 -3 0 -1.4 5 L1 9 L-4 10.4Z', '#f78d66', 1.8) +
    L('M-4.8 -4.6 L-1.8 -2.2 M-7 0.6 L-2.8 0.8 M1 -7.6 L1.4 -4', 1.2, '#fff0e4') +
    FC(5.4, -5, 0.9, '#3a2618');
export const lotus = (c = '#f8e9cb') =>
    C(0, 0, 7.4, c, 1.8) +
    [0, 60, 120, 180, 240, 300]
        .map(a => E(+(4.2 * Math.cos((a * Math.PI) / 180)).toFixed(1), +(4.2 * Math.sin((a * Math.PI) / 180)).toFixed(1), 1.5, 1.2, '#a97b48', a, 0.8))
        .join('') +
    FC(0, 0, 1.1, '#a97b48');
export const rondelle = (peau = '#f3c72e', chair = '#fff3a8') =>
    C(0, 0, 5.6, peau, 1.7) + FC(0, 0, 4, chair) + L('M-3.4 0 L3.4 0 M-1.7 -3 L1.7 3 M1.7 -3 L-1.7 3', 0.9, peau);
export const olive = (c = '#4a3348') => E(0, 0, 3.2, 2.7, c, 0, 1.5) + FC(0.4, 0, 1, '#d8a0a0');
export const tomate = () => C(0, 0, 4.4, '#e8382f', 1.7) + HL(-1.5, -1.7, 1.3, 0.9, -30, 0.7);
export const patate = (c = '#f4d077') => E(0, 0, 6.2, 4.8, c, -12, 1.7) + HL(-2, -1.8, 2, 0.9, -20, 0.6);
export const pave = (chair = '#fffaf0', peau = '#8c9aa6') =>
    P('M-9 3 Q-10 -5 -3 -6 Q5 -8 9 -3.4 Q11 3 7 5.4 Q-2 8 -9 3Z', chair, 1.8) +
    P('M-9 3 Q-10 -5 -3 -6 Q5 -8 9 -3.4 Q0 -4.6 -9 3Z', peau, 1.5) +
    L('M-3 1 L-1 5 M2 -0.4 L4 4.6', 1.1, '#d9c8ae');
export const pince = () =>
    L('M-1 9 L-1 3', 6.8) +
    L('M-1 9 L-1 3', 3.2, '#e2432c') +
    P('M-6 3 C-10 -4 -6 -11 -1 -12 L-1.6 -5 L3 -11 C8 -7 7 1 3 4 Q-2 6 -6 3Z', '#ee5236', 1.9) +
    HL(-4.6, -4, 1.3, 3, 14, 0.5);
export const tentacule = (c = '#b45c9e') =>
    L('M-12 7 C-4 9 7 8 9 0 C10 -7 1 -9 0 -3 C0 0 4 0 4 -2', 7.4) +
    L('M-12 7 C-4 9 7 8 9 0 C10 -7 1 -9 0 -3 C0 0 4 0 4 -2', 4, c) +
    [
        [-8, 8.8],
        [-3, 8.9],
        [2, 7.6],
        [6, 4.8],
    ]
        .map(([x, y]) => FC(x, y, 1.1, '#f7d8ea'))
        .join('');
export const baies = (c = '#d8263c') =>
    C(-3, 1.6, 3, c, 1.5) + C(3, 1.6, 3, c, 1.5) + C(0, -2.6, 3, c, 1.5) + FC(-0.9, -3.6, 0.8, '#fff', 0.8) + FC(-3.9, 0.6, 0.7, '#fff', 0.7);
export const persil = (s = 1) => P('M0 4 Q-5 4 -5 0 Q-7 -4 -3 -5 Q0 -9 3 -5 Q7 -4 5 0 Q5 4 0 4Z', '#5cb84a', 1.6 / s) + L('M0 4 L0 -3', 1, '#2f7a2c');
export const menthe = () => leaf(0, 0, 11, -150, '#3fa24a', 0.55) + leaf(0, 0, 11, -30, '#5cb84a', 0.55) + leaf(0, 0, 10, -90, '#79cc5e', 0.55);
export const riz = (l = 17) =>
    P(`M${-l} 6 C${-l - 2} -6 ${-l / 2} -13 0 -13 C${l / 2} -13 ${l + 2} -6 ${l} 6 Q0 11 ${-l} 6Z`, '#fffdf4', 1.9) +
    L(
        `M${-l * 0.6} 0 l2.4 -1.6 M${-l * 0.3} -6 l2.6 0.6 M0 -1 l2.6 -1 M${l * 0.3} -7 l2.2 1.4 M${l * 0.55} -1 l2.4 1 M-3 4.6 l2.8 0.4 M${l * 0.4} 4.6 l2.4 -1`,
        1.4,
        '#d6ccb4',
    );
export const datte = () => E(0, 0, 6.4, 3.6, '#7c3f20', 0, 1.7) + L('M-3.4 0.6 L3 0.8', 1, '#4c2210') + HL(-2, -1.4, 2.4, 0.8, 0, 0.5);
export const pruneau = (c = '#3d2440') => E(0, 0, 5.4, 4.4, c, 0, 1.7) + L('M-2.6 1 Q0 -1.4 2.6 1.2 M-1 -2.2 Q1 -3 2.4 -1.8', 1.1, '#8a6090');
export const abricot = () => E(0, 0, 5.6, 4.4, '#f59a2e', 0, 1.7) + L('M0 -4 Q2 0 0 4', 1.2, '#c76a14') + HL(-2.4, -1.6, 1.5, 0.9, -20, 0.6);
export const amande = () => P('M-5 0 Q-1 -4.6 5.6 0 Q-1 4.6 -5 0Z', '#f3dcae', 1.5) + L('M-2.4 0 L2.4 0', 0.9, '#c79a58');
export const haricot = (c = '#a5272c') =>
    P('M-4.6 0.6 Q-4.6 -3.8 0 -3.6 Q4.8 -3.6 4.6 0.8 Q4 3.8 1.6 2 Q0 0.8 -1.6 2.2 Q-4.4 3.8 -4.6 0.6Z', c, 1.5) + FC(-1.8, -1.6, 0.9, '#fff', 0.55);
export const tofu = () =>
    P('M-6 -2.4 L0 -5.8 L6.2 -2.6 L6 3.4 L0 6.4 L-6 3.2Z', '#fffaea', 1.7) +
    F('M0 0.8 L5.4 -2 L5.2 3 L0 5.6Z', '#dfd2b2', 0.9) +
    L('M-5 -2 L0 0.6 L5.2 -2 M0 0.6 L0 5.4', 1, '#cbbb94');
export const avocat = () => P('M-7 3 Q-6 -6 2 -7 Q8 -6 7 2 Q2 -2 -7 3Z', '#cfe27a', 1.7) + L('M-5.6 -0.4 Q-3 -5.4 2.4 -5.6 Q6 -5 6 -1', 1.6, '#4f9a3c');
export const concombre = () =>
    C(0, 0, 5, '#3f9a3c', 1.7) + FC(0, 0, 3.7, '#d8f0b4') + FC(-1.3, 0.6, 0.6, '#9ac86a') + FC(1.3, 0.6, 0.6, '#9ac86a') + FC(0, -1.6, 0.6, '#9ac86a');
export const bambou = () => P('M-7 4 L-2 -6 Q0 -8 2 -6 L7 4 Q0 7 -7 4Z', '#f2dc94', 1.7) + L('M-3.4 1.6 Q0 3 3.4 1.6 M-2 -2 Q0 -1 2 -2', 1.1, '#c49a48');
export const bokchoy = () =>
    P('M-3 6 Q-5 0 -2 -2 L3 -2 Q5 1 3 6Z', '#f4faea', 1.6) +
    P('M-2 -1 Q-9 -4 -6 -10 Q0 -13 5 -9 Q8 -3 3 -1Z', '#3f9a4a', 1.7) +
    L('M0 -2 L-0.4 -8', 1.1, '#a8dc8a');
export const ginkgo = () => E(0, 0, 3.8, 3.1, '#f0dc84', 0, 1.5) + FC(-1.2, -1, 0.9, '#fff', 0.75);
export const pates = (l = 18, c = '#f6d27c', d = '#c98f2e') =>
    P(`M${-l} 5 Q${-l - 1} -5 ${-l * 0.45} -8 Q0 -14 ${l * 0.45} -8 Q${l + 1} -5 ${l} 5 Q0 11 ${-l} 5Z`, c, 1.9) +
    L(
        `M${-l * 0.8} 3 Q${-l * 0.6} -6 0 -7 Q${l * 0.5} -7 ${l * 0.7} -1 M${-l * 0.5} 5 Q${-l * 0.4} -3 ${l * 0.1} -3 Q${l * 0.5} -2 ${l * 0.4} 5 M${-l * 0.1} 7 Q${-l * 0.1} 1 ${l * 0.16} 2`,
        1.5,
        d,
    );
// une petite volaille rôtie, la cuisse vers nous
export const volaille = (c = '#d98a3a', d = '#96521a') =>
    L('M14 0 L21 -5', 5.4) +
    L('M14 0 L21 -5', 2.2, '#fffaf0') +
    C(21.6, -6.4, 2.1, '#fffaf0', 1.5) +
    C(23, -4, 2.1, '#fffaf0', 1.5) +
    P('M-18 3 C-20 -9 -8 -16 3 -14 C13 -12 18 -5 16 3 C14 10 -15 11 -18 3Z', c, 2.1) +
    F('M9 -11 C17 -6 17 6 8 8 C2 9.4 -8 9 -13 7 C2 7 11 0 9 -11Z', d, 0.45) +
    P('M0 1 C-1 -7 9 -9 14 -4 C18 0 14 7 7 7 C3 7 0 5 0 1Z', c, 1.9) +
    HL(-7, -8, 5, 2, -22, 0.55);
