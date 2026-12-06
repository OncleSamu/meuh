// 1.186 : Dessins SVG de la Champignonnière (icônes galerie, 12 champignons nobles et 16 recettes).
import { items, ui, P, C, E, R, L, F, FC, FE, HL, SHADOW } from './kit.js';

const plate = () => SHADOW(32, 58, 25, 3) + E(32, 45, 25, 11, '#fffdf6') + E(32, 45, 19, 7, '#f2e8d4', 0, 1.4);
const bowl = col =>
    SHADOW(32, 58, 20, 3) +
    P('M12 34 Q12 56 32 56 Q52 56 52 34 Z', '#d98a4a') +
    E(32, 34, 20, 7, '#f6ebd4') +
    E(32, 35, 17, 5.5, col, 0, 1.5);
const jar = (fill, cap = '#c85a3a') =>
    SHADOW(32, 58, 15, 2.8) +
    P('M18 22 H46 V52 Q46 56 42 56 H22 Q18 56 18 52 Z', '#eef6f8') +
    P('M20 28 H44 V52 Q44 54 42 54 H22 Q20 54 20 52 Z', fill, 1.5) +
    R(17, 14, 30, 8, 3, cap) +
    HL(23, 30, 2.2, 8, 0, 0.55);

// Helpers de champignons distincts
const capStem = (x, y, s, capCol, stemCol = '#f7ebd6', spot = null) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    P('M-5 0 Q-6 12 -4 16 Q0 18 4 16 Q6 12 5 0 Z', stemCol, 2.2) +
    P('M-14 1 C-14 -13 14 -13 14 1 Q0 5 -14 1 Z', capCol, 2.3) +
    (spot || '') +
    HL(-6, -6, 3.5, 2, -20, 0.5) +
    '</g>';

const oysterFan = (x, y, s, col, dark, flip = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">` +
    P('M-4 6 Q0 14 4 16 Q6 10 3 4 Z', '#efe3cc', 2) +
    P('M-16 0 C-18 -11 2 -14 10 -4 C14 1 8 8 -4 6 C-12 5 -15 4 -16 0 Z', col, 2.2) +
    L('M-11 1 Q-2 -2 5 -1 M-8 3 Q-1 1 5 2', 1.3, dark) +
    '</g>';

const chanterelleUnit = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    P('M-4 4 Q-5 15 -2 19 Q2 20 4 17 Q5 12 4 4 Z', '#f3b73a', 2.1) +
    P('M-14 -4 Q-12 -10 -4 -6 Q0 -11 5 -6 Q12 -10 14 -4 Q11 4 4 5 Q0 6 -4 5 Q-11 4 -14 -4 Z', '#f7c948', 2.2) +
    L('M-9 -1 L-4 7 M0 -2 L0 8 M9 -1 L4 7', 1.3, '#c88318') +
    '</g>';

// --- Icônes UI de la Champignonnière ---
Object.assign(ui, {
    champi: () =>
        SHADOW(32, 58, 24, 3) +
        P('M8 54 V30 C8 12 56 12 56 30 V54 Z', '#78685c') +
        P('M15 54 V32 C15 19 49 19 49 32 V54 Z', '#342720', 2) +
        FE(32, 46, 14, 5, '#6a4b32', 0.9) +
        capStem(24, 42, 0.58, '#f5c74c', '#fff3d6') +
        capStem(38, 40, 0.68, '#d97a4a', '#fff3d6') +
        FC(20, 26, 2, '#a7f3d0', 0.85) +
        FC(43, 24, 1.7, '#fde68a', 0.85),
    mist: () =>
        SHADOW(32, 58, 16, 2.8) +
        P('M20 30 Q18 52 24 55 H40 Q46 52 44 30 Q40 24 32 24 Q24 24 20 30 Z', '#e2b548') +
        R(28, 18, 8, 7, 2, '#c89228') +
        P('M28 18 H44 L48 14 H36 Z', '#b07b1e', 2) +
        L('M24 24 Q14 26 16 38 Q18 44 22 42', 2.6, '#b07b1e') +
        FC(52, 12, 2.1, '#6ec5f5') +
        FC(56, 17, 1.8, '#6ec5f5') +
        FC(51, 20, 1.5, '#9ad9fb') +
        HL(26, 36, 2.5, 6, 10, 0.55),
    spore: () =>
        SHADOW(32, 58, 16, 2.5) +
        FE(32, 34, 18, 18, '#fef08a', 0.35) +
        C(32, 34, 9, '#f6c84c') +
        C(20, 22, 4.2, '#fde68a', 1.8) +
        C(46, 24, 3.6, '#a7f3d0', 1.8) +
        C(44, 46, 4.5, '#fcd34d', 1.8) +
        C(20, 44, 3.2, '#fde68a', 1.8) +
        HL(29, 30, 3, 2, -25, 0.65),
});

// --- Les 12 Champignons nobles ---
Object.assign(items, {












    // --- Les 16 Recettes de la Champignonnière ---
    parisGratin: () =>
        SHADOW(32, 58, 24, 3) +
        R(10, 26, 44, 24, 10, '#c8683a') +
        R(14, 29, 36, 17, 7, '#f7d88a', 1.8) +
        FE(24, 36, 5, 3, '#c9883a', 0.7) +
        FE(38, 38, 5, 3, '#c9883a', 0.7) +
        capStem(26, 36, 0.38, '#faf5ea') +
        capStem(37, 36, 0.38, '#faf5ea'),

    oysterToast: () =>
        plate() +
        P('M14 44 Q14 28 32 28 Q50 28 50 44 Q50 48 32 48 Q14 48 14 44 Z', '#d6974f') +
        oysterFan(26, 38, 0.55, '#c2c9d0', '#737d87', 1) +
        oysterFan(38, 37, 0.55, '#a8b0b8', '#68727c', -1) +
        FC(32, 34, 1.8, '#6cc04a'),

    oysterGoldSaute: () =>
        SHADOW(32, 58, 24, 3) +
        L('M48 36 L60 28', 4.5, '#4a3d36') +
        C(28, 38, 17, '#4a3d36') +
        C(28, 38, 13.5, '#6a5b52', 1.5) +
        oysterFan(23, 38, 0.52, '#f9d448', '#c48d18', 1) +
        oysterFan(33, 35, 0.52, '#f2b82e', '#b57b12', -1) +
        FC(27, 42, 1.6, '#6cc04a'),

    oysterPinkPasta: () =>
        bowl('#f7e3a1') +
        L('M20 34 Q26 28 32 34 Q38 40 44 34 M22 38 Q32 32 42 38', 2.4, '#e8b84b') +
        oysterFan(26, 31, 0.45, '#f79ab0', '#bf5268', 1) +
        oysterFan(38, 31, 0.45, '#f0788c', '#b5455b', -1),

    chanterellePan: () =>
        plate() +
        chanterelleUnit(23, 39, 0.58) +
        chanterelleUnit(33, 36, 0.62) +
        chanterelleUnit(42, 40, 0.54) +
        FC(29, 44, 1.7, '#6cc04a') +
        FC(37, 44, 1.5, '#6cc04a'),

    chanterelleJar: () => jar('#f5cf58', '#d97a2b') + chanterelleUnit(27, 41, 0.42) + chanterelleUnit(37, 43, 0.42),

    trompetteTerrine: () =>
        plate() +
        R(16, 30, 32, 18, 4, '#a87d56') +
        P('M16 34 Q32 31 48 34 V30 Q32 27 16 30 Z', '#e2b878', 1.6) +
        FE(24, 39, 3, 2, '#3a353e', 0.9) +
        FE(33, 41, 3.5, 2, '#3a353e', 0.9) +
        FE(40, 38, 2.8, 2, '#3a353e', 0.9),

    piedMoutonPie: () =>
        SHADOW(32, 58, 24, 3) +
        P('M10 40 L14 54 H50 L54 40 Z', '#c9883a') +
        P('M8 40 C8 22 56 22 56 40 Z', '#e8b35a') +
        L('M24 30 L32 36 M40 30 L32 36', 1.8, '#a86924') +
        capStem(32, 26, 0.36, '#f2d8a7'),

    cepeRisotto: () =>
        bowl('#f4e6be') +
        capStem(25, 31, 0.42, '#8c5328') +
        capStem(37, 30, 0.45, '#8c5328') +
        FC(31, 35, 1.7, '#6cc04a'),

    driedCepes: () =>
        SHADOW(32, 58, 20, 2.8) +
        L('M12 22 Q32 30 52 22', 2, '#a88454') +
        capStem(20, 33, 0.55, '#6e401d', '#d9c29c') +
        capStem(32, 36, 0.6, '#7a4822', '#d9c29c') +
        capStem(44, 33, 0.55, '#6e401d', '#d9c29c'),

    forestPizza: () =>
        SHADOW(32, 58, 24, 3) +
        C(32, 36, 22, '#d99a4a') +
        C(32, 36, 18, '#e65a3a', 1.5) +
        C(32, 36, 16, '#fae08a', 1.2) +
        chanterelleUnit(25, 34, 0.4) +
        oysterFan(38, 36, 0.42, '#c2c9d0', '#737d87', -1) +
        FC(31, 44, 2.2, '#6cc04a') +
        FC(24, 42, 1.8, '#6cc04a'),

    enokiBroth: () =>
        bowl('#c88a42') +
        L('M22 36 Q26 24 28 22 M30 36 Q32 23 33 21 M38 36 Q37 25 39 23', 2, '#fffdf6') +
        C(28, 21, 2.2, '#ffffff', 1.3) +
        C(33, 20, 2.2, '#ffffff', 1.3) +
        C(39, 22, 2.2, '#ffffff', 1.3) +
        FC(23, 35, 1.6, '#6cc04a'),

    morilleSoup: () =>
        bowl('#cbb088') +
        FE(32, 34, 9, 3, '#f7eedc', 0.85) +
        P('M28 32 C27 26 30 22 32 22 C34 22 37 26 36 32 Z', '#7d5530', 1.5) +
        FC(31, 27, 1.1, '#4a3118') +
        FC(33, 29, 1.1, '#4a3118'),

    morillePasta: () =>
        plate() +
        P('M16 44 Q24 30 32 34 Q40 30 48 44 Q32 48 16 44 Z', '#f3d478', 2) +
        P('M23 36 C22 30 25 27 27 27 C29 27 31 30 30 36 Z', '#7d5530', 1.5) +
        P('M36 37 C35 31 38 28 40 28 C42 28 44 31 43 37 Z', '#7d5530', 1.5) +
        FC(32, 39, 1.7, '#6cc04a'),

    lionManeSteak: () =>
        plate() +
        E(32, 40, 15, 9, '#d9984a') +
        L('M23 36 L27 44 M30 34 L34 45 M37 36 L41 43', 1.8, '#8c5320') +
        L('M28 31 Q34 27 40 31', 2, '#5a9e3e') +
        FC(32, 29, 1.8, '#6cc04a') +
        FC(36, 29, 1.8, '#6cc04a'),

    reishiElixir: () =>
        jar('#b83228', '#d99b26') +
        F('M21 30 H43 V38 H21 Z', '#f5b83d', 0.55) +
        E(32, 44, 7, 4, '#f7cf54', 0, 1.5) +
        HL(24, 34, 2, 7, 0, 0.55),

    reishiBroth: () =>
        bowl('#8f2f24') +
        FE(32, 34, 10, 3.2, '#e2a43b', 0.85) +
        E(26, 33, 5, 3, '#b83228', 0, 1.4) +
        C(37, 32, 4.2, '#fbf7ee', 1.4) +
        L('M31 35 Q32 24 34 22', 1.8, '#fffdf6') +
        C(34, 21, 1.8, '#ffffff', 1.2),

    royalMushMix: () =>
        SHADOW(32, 58, 21, 3) +
        R(17, 22, 30, 34, 6, '#e7d6b5') +
        P('M17 26 Q32 30 47 26', '#c9a66b', 2) +
        R(22, 33, 20, 16, 4, '#fdf7ea', 1.5) +
        E(27, 41, 4.5, 3, '#b83228', 0, 1.3) +
        P('M32 45 C31 39 33 36 35 36 C37 36 39 39 38 45 Z', '#7d5530', 1.3) +
        C(38, 42, 3, '#fbf7ee', 1.2),
});
