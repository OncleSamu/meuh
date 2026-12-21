// Phase 6 des produits transformés (1.202) : 17 plats redessinés. Les poissons de la Grande Pêche partageaient la même assiette ovale ;
// chacun a maintenant son support (ardoise, planche, fonte, panier…) et sa propre silhouette.
import { C, E, F, FC, FE, HL, L, P, R, SHADOW, items, leaf } from '../kit.js';

const at = (x, y, rot, s, inner) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
const steam = (y = 8) => L(`M24 ${y + 9} Q21 ${y + 5} 24 ${y} M33 ${y + 7} Q30 ${y + 3} 33 ${y - 2} M42 ${y + 9} Q39 ${y + 5} 42 ${y}`, 1.8, '#c9bda8');

// assiette creuse vue de trois quarts, bord fin
const dish = (rim = '#fffdf8', well = '#eef3f6') =>
    SHADOW(32, 57, 26, 3) + E(32, 46, 28, 11, rim, 0, 2.1) + F('M7 49 C14 57 50 57 57 49 C50 60 14 60 7 49Z', '#b9c4cd', 0.5) + E(32, 45, 21, 7.4, well, 0, 1.2);
const plank = () =>
    SHADOW(32, 58, 28, 3) +
    R(3, 46, 58, 10, 4, '#8c5a2c', 2.1) +
    R(3, 42, 58, 11, 4, '#c68e50', 2.1) +
    L('M9 46 L30 46 M36 49.5 L54 49.5', 1.1, '#9c6832');
const slate = () => SHADOW(32, 58, 28, 3) + P('M9 40 L55 40 L61 53 L3 53Z', '#59636e', 2.1) + P('M3 53 L61 53 L60 57 L4 57Z', '#3a424b', 1.8) + L('M14 43 L30 43', 1.2, '#8b97a3');

// quartier et rondelle d'agrume
const slice = (x, y, r = 6, rind = '#f0b51e', pulp = '#ffe873') =>
    C(x, y, r, rind, 1.7) +
    FC(x, y, r - 1.6, '#fffbe2') +
    FC(x, y, r - 2.3, pulp) +
    L(`M${x - r + 2.4} ${y} L${x + r - 2.4} ${y} M${x - r / 3} ${y - r / 2} L${x + r / 3} ${y + r / 2} M${x + r / 3} ${y - r / 2} L${x - r / 3} ${y + r / 2}`, 0.9, '#fffbe2');
const wedge = (x, y, rot = 0, rind = '#f0b51e', pulp = '#ffe873') =>
    at(x, y, rot, 1, P('M-7 0 Q0 9 7 0 Q0 -3 -7 0Z', rind, 1.6) + F('M-5 0.2 Q0 5.6 5 0.2 Q0 -1.6 -5 0.2Z', pulp) + L('M0 -0.6 L0 3.6 M-2.6 -0.2 L-1.2 2.8 M2.6 -0.2 L1.2 2.8', 0.8, '#fffbe2'));
const dill = (x, y, rot = 0, s = 1) => at(x, y, rot, s, L('M0 0 L0 -13 M0 -3 L-4 -7 M0 -3 L4 -7 M0 -7 L-3.6 -11 M0 -7 L3.6 -11', 1.7, '#3f8f2e'));
// noix de beurre qui fond
const pat = (x, y, w = 11) => FE(x, y + 3.6, w * 0.82, 2.8, '#ffe58a', 0.9) + P(`M${x - w / 2} ${y - 2} L${x + 1} ${y - 5} L${x + w / 2} ${y - 2.4} L${x + w / 2} ${y + 1.6} L${x - 0.5} ${y + 4} L${x - w / 2} ${y + 1.6}Z`, '#ffdf5e', 1.6) + L(`M${x - w / 2} ${y - 2} L${x - 0.5} ${y} L${x + w / 2} ${y - 2.4} M${x - 0.5} ${y} L${x - 0.5} ${y + 4}`, 1, '#c9952a');

// poisson entier, tête à gauche (52 de long, centré)
const wholeFish = (body, belly, fin) =>
    P('M17 0 L27 -8 L24.5 0 L27 8Z', fin, 1.9) +
    P('M-6 -7 Q2 -13 9 -6Z', fin, 1.7) +
    P('M-26 1 C-20 -9 2 -11 19 -1.6 L19 1.6 C2 11 -18 10 -26 1Z', body, 2.1) +
    F('M-23 2.4 C-14 8 4 8 17 1.8 C4 10 -16 10 -23 2.4Z', belly, 0.9) +
    L('M-15 -5.6 Q-11.6 0 -15 6', 1.5, 'rgba(58,38,24,.55)') +
    C(-19, -1.6, 1.9, '#fff7df', 1.1) +
    FC(-19, -1.6, 0.9, '#3a2618');

const tile = (x, y, r, fill = '#fbdc74') => {
    // ravioli carré à bord cranté, bombé au centre
    const n = 5,
        s = 9,
        k = (s * 2) / n;
    let d = `M${-s} ${-s}`;
    for (let i = 0; i < n; i++) d += ` q${k / 2} -2.2 ${k} 0`;
    for (let i = 0; i < n; i++) d += ` q2.2 ${k / 2} 0 ${k}`;
    for (let i = 0; i < n; i++) d += ` q${-k / 2} 2.2 ${-k} 0`;
    for (let i = 0; i < n; i++) d += ` q-2.2 ${-k / 2} 0 ${-k}`;
    return at(x, y, r, 1, `<g transform="scale(1 .78)">${P(d + 'Z', fill, 1.9)}${C(0, 0, 5.6, '#ffe99c', 1.2)}${FE(-1.6, -2, 2.4, 1.4, '#fff', 0.65, -20)}</g>`);
};

Object.assign(items, {
    // =============== PÂTES ===============
    ravioli: () =>
        dish('#fffdf8', '#f6ecd2') +
        // crème de courgette, trois raviolis crantés, rondelles et basilic
        E(32, 44.5, 19, 6.4, '#cfe3a0', 0, 0) +
        tile(20.5, 39, -10) +
        tile(43.5, 39, 10) +
        tile(32, 31.5, 0, '#ffe384') +
        C(32, 45.5, 4.4, '#4f9a3a', 1.5) +
        FC(32, 45.5, 3, '#dff0b0') +
        FC(31, 45, 0.6, '#8fb45a') +
        FC(33.2, 46, 0.6, '#8fb45a') +
        leaf(31, 24, 11, -35, '#4a9e42', 0.5) +
        leaf(32, 24, 9, -140, '#5cb350', 0.5),

    lambLasagna: () =>
        SHADOW(32, 58, 28, 3) +
        // plat à gratin en terre cuite, part découpée qui montre les couches, os de gigot et romarin
        R(2, 37, 8, 7, 3, '#a8482a', 1.9) +
        R(54, 37, 8, 7, 3, '#a8482a', 1.9) +
        P('M7 32 L57 32 L53 55 Q32 58.5 11 55Z', '#cf6238', 2.1) +
        F('M42 34 L55.6 34 L52 54 Q46 56 38 56Z', '#8e3a1e', 0.4) +
        P('M15 38 L41 38 L40 51 Q28 53 16 51Z', '#fbe3a0', 1.6) +
        F('M15.4 41 L40.8 41 L40.6 44 L15.7 44Z', '#c23a22') +
        F('M16 46.4 L40.4 46.4 L40.2 49.4 L16.3 49.4Z', '#8c3f22') +
        E(32, 32, 25, 8.4, '#e07a48', 0, 2) +
        E(32, 31, 21.5, 6.4, '#f6c64a', 0, 1.4) +
        FE(23, 30, 5, 2, '#d8842a', 0.9, -8) +
        FE(40, 33, 5.5, 1.8, '#d8842a', 0.9, 6) +
        FE(33, 28, 4, 1.4, '#fff0b8', 0.9) +
        // manche de gigot planté au milieu
        P('M29 32 Q27 22 34 19 L41 24 Q41 32 36 34 Q31 34.6 29 32Z', '#a65330', 1.9) +
        F('M36 21 L41 24.4 Q41 31.4 36 33.6 Q39 27 36 21Z', '#6e2e18', 0.45) +
        P('M36 20 L43 11 Q42 6.6 46 7 Q48 5 50 8 Q53 10 50 12.4 Q50 15.4 46.4 14.4 L40 23Z', '#fff6e2', 1.8) +
        L('M20 29 L12 20 M17.6 26.4 L18 21.6 M15.6 24 L11 24.6 M14 22 L14.6 18', 1.8, '#3f7f35'),

    lotusDimSum: () =>
        SHADOW(32, 58, 25, 3) +
        // panier de bambou tressé, trois raviolis pincés, fleur de lotus, vapeur
        steam(5) +
        P('M7 37 L57 37 L55 53 Q32 59 9 53Z', '#d9a558', 2.1) +
        L('M14 41 L14 54 M23 43 L23 56 M32 43 L32 56.5 M41 43 L41 56 M50 41 L50 54', 1.4, '#a87430') +
        L('M8.4 46.5 Q32 52 55.6 46.5', 2.4, '#8a5a22') +
        E(32, 37, 26, 8, '#f0d59c', 0, 2.1) +
        E(32, 37, 21.6, 5.8, '#8fbf5c', 0, 1.2) +
        [
            [18.5, 34, 0.92],
            [45.5, 34, 0.92],
            [32, 37, 1.08],
        ]
            .map(([x, y, s]) =>
                at(x, y, 0, s, P('M-10.5 2 Q-11 -6 -3 -9 L0 -13 L3 -9 Q11 -6 10.5 2 Q0 6 -10.5 2Z', '#fff8ea', 1.8) + F('M3 -8.4 Q10 -5.6 9.8 1.8 Q6 3.6 2 4 Q7 -2 3 -8.4Z', '#e2d2b4', 0.7) + L('M0 -11 L0 -2.6 M-2 -8 Q-5 -5 -6 -1.6 M2 -8 Q5 -5 6 -1.6', 1.1, '#c4ad86')),
            )
            .join('') +
        at(50, 50, 0, 0.8, P('M0 5 Q-10 3 -10 -4 Q-5 -4 -3 -1 Q-4 -7 0 -10 Q4 -7 3 -1 Q5 -4 10 -4 Q10 3 0 5Z', '#f59ab8', 1.9) + F('M0 4 Q-3.4 -2 0 -8 Q3.4 -2 0 4Z', '#ffd0de')),

    // =============== LOTTE DE MER ===============
    monkfishSaffron: () =>
        dish('#fffdf8', '#ffe9a0') +
        // médaillons de lotte nappés de beurre blanc, ciboulette, citron
        E(32, 45, 20, 6.4, '#ffdf78', 0, 0) +
        [
            [20, 40],
            [44, 40],
            [32, 35.5],
        ]
            .map(([x, y]) => P(`M${x - 9} ${y - 3} L${x - 9} ${y + 3.6} Q${x} ${y + 9} ${x + 9} ${y + 3.6} L${x + 9} ${y - 3}Z`, '#e8d6bc', 1.8) + E(x, y - 3, 9, 4.6, '#fffaf0', 0, 1.7) + F(`M${x - 6} ${y - 4} Q${x} ${y - 8} ${x + 7} ${y - 3} Q${x + 6} ${y + 3} ${x + 3} ${y + 2.6} Q${x + 1.6} ${y - 0.6} ${x - 2} ${y - 0.8} Q${x - 6} ${y - 1} ${x - 6} ${y - 4}Z`, '#ffd95c'))
            .join('') +
        slice(51, 48.5, 6) +
        L('M27 31 L31 26 M31 32 L36 27 M35 31.6 L38 29', 1.6, '#3f8f2e'),

    monkfishTartare: () =>
        slate() +
        // tartare moulé au cercle, avocat dessous, œuf de caille et basilic dessus
        P('M17 41 L17 48 Q31 54.6 45 48 L45 41Z', '#8fc458', 1.9) +
        P('M17 27 L17 41.4 Q31 48 45 41.4 L45 27Z', '#fbe9e0', 2) +
        F('M36 30 L45 28 L45 41.4 Q41 43.6 35 44.4Z', '#d9b3a4', 0.55) +
        [
            [21, 36],
            [27, 40],
            [33, 37],
            [39, 40],
            [25, 34.4],
            [41, 34.6],
        ]
            .map(([x, y], i) => R(x - 1.8, y - 1.6, 3.6, 3.2, 0.9, i % 2 ? '#e8705c' : '#f7b9a6', 0.9))
            .join('') +
        E(31, 27, 14, 5.4, '#fff4ec', 0, 1.9) +
        C(31, 24.6, 5, '#f7a81c', 1.7) +
        HL(29.4, 22.8, 1.7, 1.1, -25, 0.8) +
        leaf(35, 24, 12, -38, '#4a9e42', 0.5) +
        leaf(27, 23, 10, -150, '#5cb350', 0.5) +
        wedge(53, 47, -12),

    // =============== ESPADON ===============
    grilledSwordfish: () =>
        SHADOW(32, 58, 28, 3) +
        // darne épaisse quadrillée dans une poêle-gril en fonte
        P('M50 40 L60.4 31.6 Q63 33 62 36.4 L53 46Z', '#33383e', 2) +
        P('M5 40 Q5 55 30 55.6 Q55 55 55 40Z', '#33383e', 2.1) +
        E(30, 40, 25, 10, '#4d555d', 0, 2) +
        L('M10 38 L50 38 M9 42 L51 42 M14 46 L46 46', 1.1, '#2a2e33') +
        P('M12 35 Q12 25 27 23.6 Q45 23 47 32 Q48 36 43 41 Q33 47 20 43.6 Q12 41 12 35Z', '#c98a56', 2) +
        P('M12 31.6 Q12 22 27 20.6 Q45 20 47 29 Q47.6 33 42 37 Q32 42.4 20 39.4 Q12 37 12 31.6Z', '#f3cfa0', 2) +
        E(29.5, 30, 3.6, 2.4, '#fff1d6', 0, 1.3) +
        L('M17 25.6 L25 39 M24 22.4 L33 39.6 M34 21.6 L41 36 M41 22.6 L20 38 M32 21.4 L14 34', 1.9, '#8a4f28') +
        slice(45, 43, 6.6) +
        dill(14, 28, -30, 0.9),

    smokedSwordfish: () =>
        plank() +
        // pavé fumé à peau sombre, tranches qui tombent, volutes
        steam(5) +
        P('M7 43 L7 28 Q17 20 30 25 L33 43Z', '#7a3f26', 2.1) +
        P('M30 25 Q37 27 37 35 Q37 42 33 43.6 L28 43.6 Q31 34 30 25Z', '#ef9272', 1.9) +
        L('M12 28.6 Q19 24.6 27 27.4', 1.6, '#a86444') +
        [38, 45, 52]
            .map((x, i) => P(`M${x - 3} 45 Q${x - 4} ${31 + i * 2} ${x + 3} ${31.4 + i * 2} Q${x + 8} ${35 + i * 2} ${x + 5} 45.6Z`, '#f29c7c', 1.8) + L(`M${x} 42.6 Q${x - 0.4} ${36 + i * 2} ${x + 3} ${35 + i * 2}`, 1.3, '#ffd2bd') + L(`M${x + 3} ${31.4 + i * 2} Q${x + 8} ${35 + i * 2} ${x + 5} 45.6`, 2.6, '#8a4a2e'))
            .join(''),

    swordfishCarpaccio: () =>
        SHADOW(32, 58, 27, 3) +
        // grande assiette ronde vue de haut, rosace de tranches fines, roquette et citron vert
        C(32, 32, 26, '#fffdf8', 2.1) +
        C(32, 32, 21.6, '#e9f0f4', 1.1) +
        Array.from({ length: 8 }, (_, i) => at(32, 32, i * 45, 1, P('M0 -4 Q-9 -9 -7 -17 Q0 -22 7 -17 Q9 -9 0 -4Z', i % 2 ? '#f9c2ae' : '#f4a890', 1.5) + L('M-3 -9 Q0 -11 0 -16.6', 1.1, '#fff0e8'))).join('') +
        at(32, 33, 0, 1, leaf(0, 0, 11, -70, '#4a9e42', 0.45) + leaf(0, 0, 11, 40, '#5cb350', 0.45) + leaf(0, 0, 11, 170, '#4a9e42', 0.45)) +
        FC(24, 22, 1, '#3a2618') +
        FC(41, 25, 1, '#3a2618') +
        FC(23, 42, 1, '#3a2618') +
        FC(41, 43, 1, '#3a2618') +
        slice(50, 50, 7, '#4f9a2e', '#c5e87a'),

    // =============== OMBLE CHEVALIER ===============
    arcticCharGravlax: () =>
        slate() +
        // cœur de filet mariné, croûte d'aneth, airelles
        P('M6 45 L10 30 Q26 21 48 25 L58 33 L55 46 Q30 52 6 45Z', '#f0703c', 2.1) +
        P('M10 30 Q26 21 48 25 L58 33 Q34 31 10 30Z', '#5f9c3c', 1.9) +
        L('M14 40 Q18 36 15 33 M23 43 Q27 38 24 33 M32 44.4 Q37 39 34 34 M41 45 Q47 40 44 34.6 M50 44.6 Q54 40 52 36', 1.6, '#ffc49a') +
        L('M17 28 L20 25 M25 27 L28 23.6 M33 27 L36 23.6 M42 28 L44 25', 1.4, '#2f6a24') +
        C(14, 50, 3.3, '#d3213a', 1.5) +
        C(20.6, 52, 3.3, '#e8364b', 1.5) +
        C(18, 47, 3, '#d3213a', 1.5) +
        FC(13, 49, 0.9, '#fff', 0.8) +
        FC(19.8, 51, 0.9, '#fff', 0.8) +
        dill(50, 55, 38, 1.05),

    smokedArcticChar: () =>
        SHADOW(32, 59, 22, 3) +
        // deux ombles entiers pendus au fumoir, dorés
        R(5, 7, 54, 5.4, 2.4, '#8c5a2c', 2) +
        L('M20 12 L20 17 M44 12 L44 17', 2, '#d8c29e') +
        at(20, 36, -90, 0.8, `<g transform="scale(-1 1)">${wholeFish('#c4682c', '#f2a24e', '#8a431c')}</g>`) +
        at(44, 36, -90, 0.8, `<g transform="scale(-1 1)">${wholeFish('#d67a34', '#f7b463', '#9a4d20')}</g>`) +
        L('M32 54 Q28 48 32 43 Q36 38 32 32', 2.2, '#cfc4b2') +
        L('M8 52 Q5 47 8 42', 1.8, '#cfc4b2') +
        L('M56 52 Q59 47 56 42', 1.8, '#cfc4b2'),

    arcticCharBaked: () =>
        SHADOW(32, 58, 28, 3) +
        // omble entier dans un plat ovale émaillé, rondelles de citron et beurre
        E(32, 44, 29, 13, '#2f6f9c', 0, 2.1) +
        E(32, 41.6, 29, 12.4, '#4f9acb', 0, 2) +
        E(32, 41.6, 24.4, 9.4, '#f8dc8a', 0, 1.4) +
        at(32, 38.6, -4, 0.98, wholeFish('#e08a44', '#ffc27a', '#b05c26') + L('M-6 -6 L-9 4 M1 -7 L-2 6 M8 -5 L6 5', 1.6, '#8e4a1e')) +
        pat(34, 33, 10) +
        slice(15, 48, 5) +
        slice(47, 48.4, 5) +
        dill(28, 52, 70, 0.8),

    // =============== MORUE ARCTIQUE ===============
    bakedArcticCod: () =>
        SHADOW(32, 58, 26, 3) +
        // tranche de seigle épaisse, dos de morue nacré qui s'effeuille, crème et épi
        P('M6 45 Q6 38 14 38 L51 38 Q59 38 58 45 L57 52 Q56 56 51 56 L13 56 Q8 56 7 52Z', '#6e4226', 2.1) +
        P('M7 44 Q7 38.6 14 38.6 L50 38.6 Q57.6 38.6 57 44 Q56 48 50 48 L14 48 Q8 48 7 44Z', '#a8703e', 1.6) +
        FC(14, 52, 1.1, '#3e2210') +
        FC(26, 53, 1.1, '#3e2210') +
        FC(40, 52, 1.1, '#3e2210') +
        FC(51, 51.6, 1.1, '#3e2210') +
        P('M11 41 Q9 29 20 25 Q34 20 47 26 Q56 31 53 41 Q32 46 11 41Z', '#fdfaf2', 2) +
        L('M20 26 Q17 34 21 41.4 M29 23.6 Q25 33 30 43 M38 23.8 Q35 33 39 42.6 M46 26 Q44 34 47 41.4', 1.4, '#cfc3ac') +
        F('M15 29 Q26 21 44 25.4 Q30 25 15 29Z', '#e8a94c', 0.8) +
        pat(33, 25, 11) +
        dill(47, 26, 40, 0.9),

    smokedArcticCod: () =>
        plank() +
        // filets fumés empilés et ficelés, étiquette de papier
        P('M6 42 Q8 33 22 32.6 L50 33.6 Q58 36 57 42 Q32 46.6 6 42Z', '#cf9a48', 2) +
        P('M8 36 Q10 27 24 25.6 L50 27.4 Q57 30 55 36 Q32 40 8 36Z', '#e6b75e', 2) +
        P('M12 29.6 Q15 20 28 19 L48 21.6 Q54 25 51 30 Q32 34 12 29.6Z', '#f5d488', 2) +
        L('M19 23.6 Q23 26.4 21 30.6 M29 20.4 Q33 25 31 31.6 M40 21.8 Q43.6 26 42 31', 1.4, '#c8923e') +
        L('M25 19.4 Q21 31 24 44 M36 19.8 Q34 31 36 44.4', 2.2, '#fff3d6') +
        L('M25 19 Q18 12 23 11 Q28 11 26 19 Q31 11 34 13 Q35 17 26 19', 1.9, '#b89058') +
        at(48, 40, 12, 1, P('M-7 -5 L5 -5 L9 0 L5 5 L-7 5Z', '#fffdf6', 1.6) + L('M-4 -1.6 L3 -1.6 M-4 1.6 L1 1.6', 1.1, '#a8937a') + FC(5.6, 0, 1, '#3a2618')),

    // =============== FLÉTAN, CRABE ROYAL ===============
    halibutButter: () =>
        dish('#fffdf8', '#f3ead6') +
        // pavé haut et carré à croûte dorée, beurre fondu, branche d'épicéa
        P('M15 30 L15 42 L34 49 L52 41 L52 29 L33 34Z', '#fdf8ea', 2) +
        P('M15 30 L15 42 L34 49 L33 35Z', '#e9dcc0', 1.8) +
        L('M20 34 L21 43 M26 36 L28 45.6 M39 35 L40 45.6 M46 32 L46.4 42.8', 1.3, '#cdbb96') +
        P('M15 30 L33 22 L52 29 L33 36Z', '#e2a146', 2) +
        L('M22 29.4 L33 25 M27 32 L40 26.6 M33 33.6 L45 28.4', 1.6, '#a8661e') +
        F('M28 29 Q33 26 40 29 L41 38 Q39 41 38 37 L37 32 L32 33 L31 40 Q29 42 29 37Z', '#ffdf5e', 0.95) +
        pat(34, 26.6, 11) +
        at(12, 50, 62, 1, L('M0 0 L0 -20', 2, '#7a4e28') + L('M0 -3 L-5 -7 M0 -3 L5 -7 M0 -8 L-5 -12 M0 -8 L5 -12 M0 -13 L-4 -17 M0 -13 L4 -17', 2.2, '#3d8040')),

    kingCrabButter: () =>
        SHADOW(32, 59, 27, 3) +
        // une pince et deux pattes à piquants en éventail, coupelle de beurre à l'ail
        [-50, 22, -13]
            .map((r, i) =>
                at(
                    29,
                    52,
                    r,
                    i === 2 ? 1.02 : 0.84,
                    P('M-4.6 0 L-5.4 -19 L5 -20 L4.4 0Z', '#e2492c', 2) +
                        (i === 2
                            ? P('M-5 -20 Q-14 -27 -11 -38 Q-9 -45 -3 -47 Q-5 -40 -1.4 -34 Q3 -39 3.6 -45 Q11 -40 9.6 -30 Q8.6 -23 5 -20 Q0 -17 -5 -20Z', '#ee6238', 2) + L('M-7.6 -30 Q-8 -36 -6 -40', 1.8, '#ffb08c')
                            : P('M-5 -20 L-1 -39 Q3 -46 5 -38 L5.4 -20 Q0 -17 -5 -20Z', '#ee6238', 2) + L('M-3.6 -27 L-7 -28.4 M-2.2 -33 L-5.2 -35', 2, '#3a2618') + L('M2 -25 L2.6 -36', 1.8, '#ffb08c')) +
                        E(0, -20, 5.8, 3, '#c8361e', 0, 1.7) +
                        L('M-5 -8 L-8 -10 M-5.2 -14 L-8.4 -16', 2, '#3a2618') +
                        L('M1.6 -4 L2 -15', 1.8, '#ffb08c') +
                        E(0, 0, 5, 3.4, '#fff4ea', 0, 1.8) +
                        FE(0, 0, 2.4, 1.4, '#f6b7a0'),
                ),
            )
            .join('') +
        P('M34 46 L60 46 Q60 58 47 58 Q34 58 34 46Z', '#fffdf8', 2.1) +
        F('M50 47 L59 47 Q58.4 56.6 47 57 Q52 53 50 47Z', '#c3cdd5', 0.6) +
        E(47, 46, 13, 4.4, '#fffdf8', 0, 1.9) +
        E(47, 46, 10.4, 3, '#ffd64a', 0, 1.2) +
        FC(43.6, 46, 1, '#fff6d8') +
        FC(48, 47, 1, '#3f8f2e') +
        FC(51, 45.4, 1, '#3f8f2e'),

    // =============== AYU ===============
    grilledAyu: () =>
        SHADOW(32, 59, 24, 3) +
        // deux ayus ondulés sur leur brochette, piqués dans les braises
        L('M20 4 L20 54 M42 4 L42 54', 3.6, '#3a2618') +
        L('M20 4.6 L20 54 M42 4.6 L42 54', 1.6, '#e8c07a') +
        [
            [20, '#c9a55a'],
            [42, '#d8b566'],
        ]
            .map(
                ([x, c]) =>
                    P(`M${x} 44 L${x - 7} 51 L${x} 48.6 L${x + 7} 51Z`, '#9a7436', 1.8) +
                    P(`M${x} 8 Q${x + 9} 14 ${x + 6} 24 Q${x + 3} 32 ${x + 5} 38 Q${x + 4} 44 ${x + 1} 46 L${x - 2} 46 Q${x - 7} 40 ${x - 6} 32 Q${x - 4} 24 ${x - 7} 17 Q${x - 6} 11 ${x} 8Z`, c, 2) +
                    L(`M${x - 5} 20 L${x + 5} 24 M${x - 5} 27 L${x + 3} 31 M${x - 5} 34 L${x + 4} 38`, 1.8, '#7a4a1e') +
                    L(`M${x - 6} 16.4 Q${x} 19 ${x + 7} 16`, 1.4, 'rgba(58,38,24,.6)') +
                    C(x + 2.4, 13, 1.7, '#fff7df', 1.1) +
                    FC(x + 2.4, 13, 0.8, '#3a2618') +
                    [
                        [x - 3, 12],
                        [x + 1, 27],
                        [x - 2, 38],
                    ]
                        .map(([a, b]) => FC(a, b, 0.9, '#ffffff'))
                        .join(''),
            )
            .join('') +
        P('M8 55 Q12 48 19 51 Q25 47 32 51 Q39 47 45 51 Q53 48 56 55 Q32 61 8 55Z', '#4a4440', 2) +
        FE(19, 54.4, 4, 1.4, '#ff8a2e') +
        FE(33, 55, 5, 1.5, '#ffb340') +
        FE(46, 54.4, 3.6, 1.3, '#ff8a2e') +
        wedge(54, 46, -20, '#e0b420', '#fff08a'),

    ayuTempura: () =>
        SHADOW(32, 59, 27, 3) +
        // cornet de papier dans une vannerie, trois ayus en beignet, sauce tentsuyu
        P('M6 36 L20 27 L48 26 L46 42 L10 44Z', '#fffaf0', 1.8) +
        [
            [17, 33, -20],
            [27, 30, 0],
            [37, 33, 18],
        ]
            .map(([x, y, r]) =>
                at(
                    x,
                    y,
                    r,
                    1,
                    P('M-2 -14 L-7 -22 L0 -19.6 L7 -22 L2 -14Z', '#c08a34', 1.8) +
                        P('M0 -16 Q4 -15 4.6 -11 Q8.6 -8 6.6 -3 Q9 1 6 5 Q6 11 0 12 Q-6 11 -6 5 Q-9 1 -6.6 -3 Q-8.6 -8 -4.6 -11 Q-4 -15 0 -16Z', '#f3bf52', 2) +
                        L('M-3 -7 Q0 -5 -1 -2 M3 -1 Q1 2 3 4', 1.5, '#fff0b0') +
                        FC(2.6, -8, 1.1, '#fff0b0') +
                        FC(-3, 3, 1.1, '#c98a2a'),
                ),
            )
            .join('') +
        P('M4 40 L46 40 Q45 56 25 57 Q5 56 4 40Z', '#c98f4a', 2.1) +
        L('M8 46 Q25 50 43 46 M10 52 Q25 56 40 52 M14 41 L16 54 M25 42 L25 56 M36 41 L34 54', 1.4, '#8a5a26') +
        P('M41 47 L61 47 Q60 58 51 58 Q42 58 41 47Z', '#3d5f7e', 2) +
        E(51, 47, 10, 3.6, '#5d85a8', 0, 1.8) +
        E(51, 47, 7.6, 2.3, '#6b3414', 0, 1.1) +
        FE(49, 46.6, 2, 0.8, '#fffdf6', 0.9),
});
