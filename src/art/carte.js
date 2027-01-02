// La carte blanche, suite : la grotte et ses reliques, la malle, les travaux, le feu de camp, le ciel et la carte du monde.
import { P, L, F, FC, FE, C, E, R, HL, SHADOW, ui } from './kit.js';
import { FIND, LOOK, TREE, hill, n1, peak } from './blanche.js';
import { SKYMAP, WORLD } from '../data/carte.js';

const INK = '#3a2618';

// ---------------- ce qu'on trouve sur la carte ----------------
Object.assign(FIND, {
    grotte: () =>
        SHADOW(32, 57, 27, 3.4) +
        P('M4 56 C3 38 12 26 19 22 C22 11 33 7 41 13 C52 15 60 32 60 56Z', '#a89c94', 2.6) +
        F('M41 14 C52 17 59 34 59 55 H47 C52 38 49 24 41 14Z', '#7f736d', 0.6) +
        P('M18 56 C17 38 22 28 32 28 C42 28 47 38 46 56Z', '#2b1c1a', 2.4) +
        F('M24 56 C24 43 27 36 32 36 C37 36 40 43 40 56Z', '#120b0c', 0.75) +
        P('M25 29.500 L28 38 L31 28.500Z M36 29 L38.500 36 L41 32Z', '#a89c94', 1.7) +
        HL(17, 32, 3, 7, 28) +
        P('M5 57 q4 -10 9 0 M50 57 q5 -9 9 0', '#6cc04a', 2) +
        L('M22 17 C24 13 28 11 31 11', 2, '#d6ccc4'),
    page: () =>
        SHADOW(32, 56, 20, 3) +
        P('M13 10 L44 7 L52 15 L50 55 L16 57Z', '#fff7e0', 2.5) +
        P('M44 7 L43 16 L52 15Z', '#e3c384', 2) +
        L('M20 20 L37 18.500 M20.500 27 L45 25 M21 34 L45 32', 2.1, '#a87b45') +
        P('M24 50 C23 43 28 40 33 41 L36 38 L39 41 C43 42 43 48 41 50Z', '#e8ded2', 1.8) +
        F('M29 43 C32 42 34 45 32 48 C29 48 28 45 29 43Z', '#6b4a32') +
        FC(37, 44, 1.1, INK) +
        P('M46 46 L58 28 L61 31 L49 48Z', '#8fc8e8', 1.8) +
        L('M46 47 l-2.500 4', 1.8),
    fanion: () =>
        FE(24, 56, 8, 2.4, '#000', 0.2) +
        L('M23 56 V9', 6.4) +
        L('M23 55 V10', 3, '#e3b477') +
        P('M25 10 C34 6 41 15 54 10 L48 20 L54 30 C41 34 34 26 25 31Z', '#e8596a', 2.5) +
        F('M28 26 C35 24 41 30 50 28 L54 30 C41 34 34 26 25 31Z', '#a52f45', 0.45),
    pont: () =>
        L('M6 24 C20 12 44 12 58 24 M6 46 C20 36 44 36 58 46', 5) +
        P('M5 30 C20 20 44 20 59 30 V44 C44 35 20 35 5 44Z', '#c68e50', 2.4) +
        L('M14 25.500 V39 M23 23 V36.500 M32 22.300 V35.800 M41 23 V36.500 M50 25.500 V39', 1.9, '#7a4a2a') +
        L('M6 24 C20 12 44 12 58 24', 2.4, '#e3b477') +
        L('M6 30 V21 M32 22 V14 M58 30 V21', 4) +
        L('M6 30 V21 M32 22 V14 M58 30 V21', 1.8, '#e3b477'),
    feu: () =>
        FE(32, 55, 25, 4.5, '#000', 0.18) +
        FC(32, 38, 22, '#ffd34d', 0.24) +
        '<g class="bl-m-glow">' +
        P('M32 6 C36 16 48 22 47 37 C46 48 39 52 32 52 C24 52 17 47 17 37 C17 29 23 27 24 18 C28 20 31 15 32 6Z', '#ff8a34', 2.4) +
        F('M32 20 C34 27 42 31 41 40 C40 47 36 50 32 50 C27 50 23 46 23 40 C23 34 28 33 28 28 C31 28 32 24 32 20Z', '#ffc23a') +
        F('M32 34 C34 38 37 40 36.500 44 C36 48 34 49 32 49 C29 49 27.500 47 27.500 44 C28 40 31 39 32 34Z', '#fff3b0') +
        '</g>' +
        L('M12 47 L49 56 M52 47 L15 56', 8) +
        L('M12 47 L49 56 M52 47 L15 56', 4.4, '#a8693a') +
        FC(12, 47, 2, '#e3b477') +
        FC(52, 47, 2, '#e3b477') +
        [8, 20, 32, 44, 56].map((x, i) => E(x, 58.5 - (i % 2), 4.6, 3.2, i % 2 ? '#a89c94' : '#c2b7ae', 0, 1.8)).join(''),
});

// ---------------- les reliques ----------------
const RELIC = {
    val: () =>
        SHADOW(32, 57, 20, 3) +
        C(20, 20, 13, '#d9a441', 2.6) +
        C(20, 20, 5.6, '#fff7e0', 2.2) +
        P('M28 26 L33 22 L55 46 L50 51Z', '#d9a441', 2.5) +
        P('M49 50 L42 57 L37 52 L41 48 L38 45 L42 41Z', '#b87f2a', 2.3) +
        F('M28 11 C34 17 33 26 26 31 C30 25 31 17 28 11Z', '#a06a1e', 0.5) +
        HL(14, 14, 3.6, 2, -40) +
        L('M35 29 L49 44', 1.6, '#f6d78a'),
    lande: () =>
        SHADOW(32, 57, 22, 3) +
        L('M10 51 L53 12', 13.4) +
        L('M10 51 L53 12', 8.6, '#d6a368') +
        L('M11 48 L51 11.500', 2, '#f0cd98') +
        [20, 28, 36].map((x, i) => E(x, 42.2 - i * 7.3, 2.3, 1.9, INK, -42, 0.5)).join('') +
        L('M43 14.500 L50 22 M14 41 L20.500 48.500', 3.8, '#7c5aa0') +
        P('M47 22 C56 24 58 33 53 41 C47 38 44 30 47 22Z', '#a865b0', 2) +
        L('M48 24 L52.500 37', 1.5, '#d69ad6'),
    cimes: () =>
        SHADOW(32, 58, 20, 3) +
        L('M32 5 V12', 5) +
        C(32, 9, 5, '#d9a441', 2.2) +
        P('M13 47 C19 42 17 15 32 15 C47 15 45 42 51 47Z', '#e8b64c', 2.6) +
        F('M36 16 C47 20 44 42 50 46 H40 C42 36 42 24 36 16Z', '#b07f28', 0.6) +
        P('M10 46 H54 V52 H10Z', '#d9a441', 2.4) +
        C(32, 55, 4.6, '#8a5a32', 2.2) +
        HL(24, 27, 2.8, 8, 10) +
        L('M20 38 C28 41 37 41 44.500 38', 1.9, '#9c6c1e') +
        F('M28 30 L32 24 L36 30 L32 28Z', '#9c6c1e', 0.8),
    cote: () =>
        SHADOW(32, 58, 21, 3) +
        C(32, 10, 5, '#d9a441', 2.2) +
        FC(32, 10, 2, '#fff7e0') +
        C(32, 35, 22, '#d9a441', 2.6) +
        C(32, 35, 16.5, '#fff7e0', 2) +
        L('M32 21 V24 M32 46 V49 M18 35 H21 M43 35 H46', 2, '#8a5a32') +
        P('M39 25 L35 37 L29 33Z', '#d9503f', 1.8) +
        P('M25 45 L29 33 L35 37Z', '#9fb2c4', 1.8) +
        FC(32, 35, 1.8, INK) +
        P('M26 52.500 h12 l-6 -4Z', '#8a5a32', 1.4) +
        HL(21, 23, 5, 2, -42),
    ocre: () =>
        SHADOW(32, 58, 20, 3) +
        P('M12 14 C22 6 42 6 52 14 C55 34 46 56 32 57 C18 56 9 34 12 14Z', '#d2583a', 2.6) +
        F('M34 8 C44 8 50 11 52 14 C55 34 46 55 33 56 C42 44 42 22 34 8Z', '#9a3423', 0.5) +
        P('M17 25 C21 20 27 21 29 26 C26 30 20 30 17 25Z M35 26 C37 21 43 20 47 25 C44 30 38 30 35 26Z', '#2b1c1a', 1.9) +
        P('M30 24 H34 L36 38 H28Z', '#f2c14e', 1.9) +
        L('M22 45 C25 50 30 49 32 46 C34 43 39 41 43 44', 3) +
        L('M17 15 L22 18 M25 12 L27 17 M39 12 L37 17 M47 15 L42 18', 2.2, '#f2c14e') +
        FC(18, 36, 2.2, '#fff0d0') +
        FC(46, 36, 2.2, '#fff0d0'),
    brumes: () =>
        SHADOW(32, 58, 18, 3) +
        L('M22 16 C22 2 42 2 42 16', 3) +
        P('M20 15 H44 L48 23 H16Z', '#7c6f86', 2.4) +
        FC(32, 36, 19, '#bfe9ff', 0.3) +
        P('M18 23 H46 L44 49 H20Z', '#dff3fb', 2.4) +
        F('M26 46 C20 40 27 36 25 31 C30 33 31 28 34 27 C33 32 40 34 38 40 C37 46 31 48 26 46Z', '#9fd0ea', 0.9) +
        F('M29 45 C27 41 31 39 31 36 C34 39 36 42 33 45Z', '#fff') +
        L('M32 23 V27 M25 23 L26 49 M39 23 L38 49', 1.7, '#7c6f86') +
        P('M16 49 H48 V55 H16Z', '#7c6f86', 2.4) +
        HL(22, 30, 1.6, 5, 0, 0.9),
    savane: () =>
        SHADOW(32, 58, 21, 3) +
        P('M13 18 L20 52 C26 57 38 57 44 52 L51 18Z', '#b5652f', 2.6) +
        F('M40 24 L51 18 L44 52 C41 55 38 55 36 55.500Z', '#7d3f1a', 0.55) +
        L('M14 22 L24 53 L32 24 L40 53 L50 22', 2, '#fff0d0') +
        E(32, 18, 20, 8, '#fbe6bd', 0, 2.6) +
        E(32, 18, 13, 4.6, '#f1cf95', 0, 1.4) +
        L('M47 6 L36 17', 5) +
        L('M47 6 L36 17', 2.4, '#e3b477') +
        C(35, 17, 3.2, '#d9503f', 1.9) +
        L('M20 47 C27 51 37 51 44 47', 2.4, '#f2c14e'),
    jungle: () =>
        SHADOW(32, 58, 19, 3) +
        P('M15 50 H49 V57 H15Z', '#8a9a86', 2.4) +
        P('M21 50 C18 38 19 30 24 26 C18 14 28 6 36 9 C45 11 46 20 41 26 C47 32 46 42 43 50Z', '#a9b8a2', 2.6) +
        F('M37 10 C45 13 45 21 40 26 C46 32 45 42 42 49 H35 C40 38 40 30 35 26 C40 20 40 14 37 10Z', '#6e8069', 0.55) +
        P('M36 13 C50 9 60 15 58 27 C52 21 45 22 38 23Z', '#e8b64c', 2.4) +
        L('M40 18 C47 16 53 18 57 25', 1.7, '#9c6c1e') +
        C(31, 16, 3.4, '#fff7e0', 1.8) +
        FC(31.5, 16, 1.5, INK) +
        L('M24 33 C28 37 36 37 40 33 M25 41 C29 45 36 45 40 41', 2, '#5d6e59') +
        F('M16 51 C20 47 24 53 28 50 L27 53 H16Z', '#5da84e', 0.9),
    banquise: () =>
        SHADOW(32, 52, 25, 3) +
        L('M8 30 C3 24 3 16 10 12 M56 30 C61 24 61 16 54 12', 4.8) +
        L('M8 30 C3 24 3 16 10 12 M56 30 C61 24 61 16 54 12', 2.2, '#d9503f') +
        P('M6 30 C8 20 24 19 32 25 C40 19 56 20 58 30 C59 42 44 49 36 40 C34 37 30 37 28 40 C20 49 5 42 6 30Z', '#d6a368', 2.6) +
        F('M7 34 C12 42 22 43 27 37 C31 33 35 34 38 38 C44 43 53 40 57 33 C57 43 44 49 36 40 C34 37 30 37 28 40 C20 48 8 43 7 34Z', '#9c6636', 0.6) +
        R(12, 29, 14, 3.6, 1.8, '#2b1c1a', 1.5) +
        R(38, 29, 14, 3.6, 1.8, '#2b1c1a', 1.5) +
        L('M12 25 C16 22.500 21 22.500 25 24.500', 1.9, '#f0cd98') +
        L('M30 30 l2 3 l2 -3', 1.7, '#7a4a2a'),
    volcan: () =>
        SHADOW(32, 58, 19, 3) +
        L('M27 24 L37 55', 10.5) +
        L('M27 24 L37 55', 6, '#a8693a') +
        L('M29 32 l5 -2 M31 38 l5 -2 M33 44 l5 -2', 2.2, '#e3b477') +
        P('M8 22 L38 9 C45 6 52 8 56 14 L48 20 L45 26 L16 37Z', '#6e6a78', 2.6) +
        F('M14 32 L45 19 L48 20 L45 26 L16 37Z', '#45414f', 0.8) +
        L('M17 23 L36 15', 2.4, '#a7a3b3') +
        L('M24 30 C27 26 31 30 34 25 C36 22 39 24 41 20', 2.3, '#ff8a34'),
    cristal: () =>
        SHADOW(32, 58, 19, 3) +
        P('M17 12 H47 C47 24 38 27 36 32 C38 37 47 40 47 52 H17 C17 40 26 37 28 32 C26 27 17 24 17 12Z', '#dff6fb', 2.5) +
        F('M21 15 H43 C42 22 35 25 33 30 H31 C29 25 22 22 21 15Z', '#a07ae0', 0.85) +
        F('M25 50 C27 46 37 46 39 50Z', '#a07ae0', 0.85) +
        L('M32 31 V46', 1.7, '#a07ae0') +
        P('M12 6 H52 V13 H12Z M12 51 H52 V58 H12Z', '#5c5aa8', 2.5) +
        L('M17 8.800 H46 M17 53.800 H46', 1.7, '#8f8de0') +
        HL(23, 45, 1.6, 4, 12, 0.9) +
        FC(28, 20, 1, '#fff') +
        FC(36, 18, 1, '#fff'),
    ciel: () =>
        SHADOW(30, 59, 13, 2.6) +
        L('M30 57 V14', 6) +
        L('M30 56 V14', 2.6, '#8390a5') +
        P('M8 30 L16 25 H44 V21 L56 28 L44 35 V31 H16Z', '#f2c14e', 2.3) +
        P('M18 20 C11 20 11 11 18 11 C19 4 31 2 34 9 C42 6 47 15 41 20Z', '#fff', 2.4) +
        F('M40 11 C44 14 43 19 40 20 H22 C32 19 38 16 40 11Z', '#cfe0f5') +
        L('M21 42 H39 M30 37 V47', 2.4, '#8390a5') +
        FC(18.5, 42, 2.6, '#d9503f') +
        FC(41.5, 42, 2.6, '#d9503f') +
        P('M22 57 H38 L35 51 H25Z', '#8390a5', 2.2),
};
for (const k in RELIC) ui['bl_r_' + k] = RELIC[k];
// un tiers de la relique par morceau trouvé : le reste n'est qu'une ombre
export const relicArt = (id, n) => {
    const cut = [0, 27, 42, 64][n],
        crack = y => `M-2 ${y} L10 ${y - 4} L20 ${y + 3} L31 ${y - 3} L42 ${y + 4} L53 ${y - 2} L66 ${y + 2}`;
    if (n >= 3) return `<svg class="spr" viewBox="0 0 64 64" aria-hidden="true">${RELIC[id]()}</svg>`;
    const uid = `rl${id}${n}`;
    return `<svg class="spr" viewBox="0 0 64 64" aria-hidden="true"><g class="bl-shade">${RELIC[id]()}</g>${
        n ? `<clipPath id="${uid}"><path d="${crack(cut)} V-2 H-2Z"/></clipPath><g clip-path="url(#${uid})">${RELIC[id]()}</g>` : ''
    }</svg>`;
};

// ---------------- la malle ----------------
const GEARS = {
    bottes: () =>
        SHADOW(32, 57, 24, 3.2) +
        P('M30 8 H46 V33 C52 36 60 38 60 47 V52 H30Z', '#8a5a32', 2.4) +
        P('M12 10 H30 V34 C37 37 46 39 46 49 V54 H12Z', '#b87538', 2.6) +
        P('M10 8 H32 V16 H10Z', '#e8bd7e', 2.3) +
        P('M12 50 H46 V56 H12Z', '#8d98a5', 2.2) +
        L('M18 56 v2.500 M25 56 v2.500 M32 56 v2.500 M39 56 v2.500', 2.4) +
        L('M24 24 h7 M24 30 h7 M27 36 l6 -2', 2, '#fff0d0') +
        HL(16, 26, 1.8, 7, 0, 0.45),
    vue: () =>
        SHADOW(32, 57, 22, 3) +
        P('M5 41 L12 52 L28 43 L21 31Z', '#b87538', 2.5) +
        P('M21 30 L29 43 L45 34 L37 20Z', '#d9a441', 2.5) +
        P('M36 18 L46 35 L60 26 L51 9Z', '#b87538', 2.5) +
        L('M19 33 L27 45 M36 21 L45 35 M49 11 L58 27', 4.4) +
        L('M19 33 L27 45 M36 21 L45 35 M49 11 L58 27', 2, '#f6d78a') +
        E(55.5, 17.5, 3.6, 9.6, '#bfe9ff', -31, 2.2) +
        HL(54, 13, 1.2, 3, -31, 0.9) +
        L('M10 42 L20 36 M28 31 L36 26 M42 21 L48 17', 1.8, '#ffffff90'),
    corde: () =>
        SHADOW(32, 56, 24, 3.2) +
        E(32, 38, 23, 16, '#d6a368', 0, 2.6) +
        E(32, 36, 23, 14, '#e3b477', 0, 2.4) +
        E(32, 34, 23, 12.5, '#edc78f', 0, 2.2) +
        E(32, 34, 11.5, 5.6, '#6b4426', 0, 2.2) +
        L('M12 32 l5 4 M17 26 l5 4 M26 22.500 l4 4.500 M37 22 l2 5 M47 25 l-1 5 M52 32 l-4 3 M14 41 l4 3 M26 46 l3 4 M40 46 l1 4 M50 41 l1 4', 1.8, '#9c6636') +
        L('M49 41 C58 44 60 50 54 55 C50 57 47 54 50 51', 6.4) +
        L('M49 41 C58 44 60 50 54 55 C50 57 47 54 50 51', 3.2, '#edc78f') +
        C(55, 47, 4, '#d6a368', 2),
    gourde: () =>
        SHADOW(32, 58, 18, 3) +
        L('M20 14 C2 20 6 44 16 50 M44 14 C62 20 58 44 48 50', 4.8) +
        L('M20 14 C2 20 6 44 16 50 M44 14 C62 20 58 44 48 50', 2, '#8a5a32') +
        P('M27 5 H37 V13 H27Z', '#8a5a32', 2.3) +
        P('M26 13 H38 V18 C50 20 53 31 51 41 C49 52 42 57 32 57 C22 57 15 52 13 41 C11 31 14 20 26 18Z', '#5f9ac0', 2.6) +
        F('M40 19 C50 23 52 33 50 42 C48 52 42 56 34 56 C44 48 46 32 40 19Z', '#35688c', 0.55) +
        P('M13 34 H51 C51.500 38 51 41 50.500 43 H13.500 C12.800 40 12.700 37 13 34Z', '#e8bd7e', 2) +
        F('M32 35 C35 38.500 35 42 32 42 C29 42 29 38.500 32 35Z', '#5f9ac0') +
        HL(21, 26, 2.4, 5, 22),
    pelle: () =>
        SHADOW(32, 58, 19, 3) +
        L('M47 11 L27 36', 7) +
        L('M47 11 L27 36', 3.6, '#d8a35e') +
        P('M39 4 L54 15 L51 19 L36 8Z', '#d9503f', 2.4) +
        P('M19 30 L33 42 C34 52 25 60 10 58 C7 46 11 36 19 30Z', '#d3dce4', 2.6) +
        F('M33 42 C34 52 25 60 10 58 C22 56 29 50 29 39Z', '#8a97a3', 0.7) +
        L('M21 37 L15 52', 2.2, '#8a97a3') +
        L('M24 33 L31 39', 4, '#f2c14e'),
    boite: () =>
        SHADOW(32, 57, 24, 3.2) +
        L('M12 28 C8 2 56 2 52 28', 4.6) +
        L('M12 28 C8 2 56 2 52 28', 2, '#8a5a32') +
        P('M7 27 C7 21 12 19 16 19 H48 C52 19 57 21 57 27 V48 C57 54 52 56 48 56 H16 C12 56 7 54 7 48Z', '#6fa55a', 2.6) +
        F('M49 20 C55 21 57 24 57 28 V48 C57 53 52 56 48 56 H40 C50 50 53 34 49 20Z', '#43743a', 0.55) +
        L('M8 33 H56', 2.4) +
        R(27, 29, 10, 9, 2.5, '#f2c14e', 2) +
        P('M20 51 C17 45 20 41 25 40 C27 45 25 50 20 51Z', '#dff0c8', 1.7) +
        P('M44 51 C47 45 44 41 39 40 C37 45 39 50 44 51Z', '#dff0c8', 1.7) +
        HL(16, 26, 5, 1.8, 0),
};
for (const k in GEARS) ui['bl_g_' + k] = GEARS[k];
ui.bl_g_malle = () =>
    SHADOW(32, 57, 26, 3.4) +
    P('M6 26 C6 15 14 13 20 13 H44 C50 13 58 15 58 26 V30 H6Z', '#a8693a', 2.6) +
    P('M6 30 H58 V52 Q58 56 54 56 H10 Q6 56 6 52Z', '#b87538', 2.6) +
    L('M6 30 H58', 2.6) +
    P('M15 13 H22 V56 H15Z M42 13 H49 V56 H42Z', '#7a4a2a', 2) +
    R(27, 26, 10, 11, 2.5, '#f2c14e', 2.2) +
    R(26, 41, 13, 9, 1.5, '#fff7e0', 1.8) +
    L('M28.500 47 l3 -3 l2 2 l3 -3', 1.5, '#c8453a') +
    HL(31, 18, 7, 1.7, 0);

// ---------------- les travaux ----------------
const WORKART = {
    sentier: () =>
        SHADOW(32, 58, 25, 3) +
        P('M4 54 C6 44 22 42 32 42 C44 42 58 44 60 54 C52 60 12 60 4 54Z', '#a9db7b', 2.3) +
        F('M24 57.500 C26 50 40 50 34 42.200 L40 42.500 C46 50 36 51 38 57.500Z', '#f0dfae') +
        L('M19 52 V13', 6.8) +
        L('M19 51 V13', 3.4, '#a8693a') +
        P('M9 14 H40 L48 20.500 L40 27 H9Z', '#e3b477', 2.4) +
        P('M14 18 h8 v5 h-8Z', '#fff7e0', 1.3) +
        P('M14 20.500 h8 v2.500 h-8Z', '#d9503f', 1) +
        L('M27 20.500 H39', 2.2, '#8a5a32') +
        L('M49 52 V36', 5.4) +
        L('M49 51 V36', 2.4, '#a8693a') +
        L('M46.500 40 h5', 2.6, '#d9503f'),
    refuge: () =>
        SHADOW(32, 58, 26, 3.2) +
        P('M12 30 H52 V56 H12Z', '#b87538', 2.5) +
        L('M12 37 H52 M12 43.500 H52 M12 50 H52', 1.8, '#8a5a32') +
        P('M42 8 H49 V22 H42Z', '#a89c94', 2.2) +
        P('M5 32 L32 9 L59 32 L54 36 L32 18 L10 36Z', '#c8453a', 2.5) +
        P('M11 33 L32 15.500 L53 33Z', '#d08f4c', 2.3) +
        R(26, 39, 12, 17, 2, '#6b4426', 2.2) +
        FC(35, 48, 1.3, '#f2c14e') +
        C(32, 27, 4, '#ffe27a', 1.9) +
        R(15, 40, 8, 8, 1.5, '#ffe27a', 1.8) +
        R(41, 40, 8, 8, 1.5, '#ffe27a', 1.8) +
        L('M45 6 C42 2 49 1 47 -2', 2.2, '#d9d3cc'),
    jardin: () =>
        SHADOW(32, 58, 27, 3) +
        P('M5 44 C12 38 52 38 59 44 L56 56 C44 60 20 60 8 56Z', '#8a5a32', 2.4) +
        F('M9 45 C18 41 46 41 55 45 C46 49 18 49 9 45Z', '#6a4222') +
        L('M17 46 V28 M32 47 V20 M47 46 V29', 4.8) +
        L('M17 46 V28 M32 47 V20 M47 46 V29', 2.2, '#57a849') +
        P(
            'M17 39 C9 39 8 33 9 31 C15 31 18 34 17 39Z M32 38 C42 38 43 31 42 28 C35 29 31 32 32 38Z M47 40 C55 40 56 34 55 32 C49 32 46 35 47 40Z',
            '#6bb857',
            1.9,
        ) +
        [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a} 32 15)">${E(32, 9.5, 3.3, 4.6, '#ff9fb8', 0, 1.6)}</g>`).join('') +
        C(32, 15, 3, '#f2c14e', 1.5) +
        P('M10 25 C11 17 14 20 17 15 C20 20 23 17 24 25 C21 30 13 30 10 25Z', '#a07ae0', 2) +
        C(47, 24, 6.5, '#ffe27a', 2) +
        FC(47, 24, 2.5, '#e08a2a'),
};
for (const k in WORKART) ui['bl_w_' + k] = WORKART[k];
for (const k of ['grotte', 'page', 'fanion', 'pont', 'feu']) ui['bl_' + k] = FIND[k];

// ---------------- le ciel du feu de camp ----------------
export function skyArt(id, known = true) {
    let d = '',
        up = true;
    const S = SKYMAP[id];
    for (const p of S.pts) {
        if (!p) up = true;
        else {
            d += `${up ? 'M' : 'L'}${p[0]} ${p[1]}`;
            up = false;
        }
    }
    const small = Array.from({ length: 16 }, (_, i) =>
        FC((i * 37 + id.length * 11) % 100, (i * 23 + id.charCodeAt(0)) % 60, i % 3 ? 0.5 : 0.8, '#fff', 0.65),
    ).join('');
    return `<svg class="bl-skymap" viewBox="0 0 100 60" aria-hidden="true"><rect width="100" height="60" fill="#25335f"/>${small}${
        known
            ? `<path d="${d}" fill="none" stroke="#ffe9a8" stroke-width=".8" stroke-dasharray="1.6 1.6" opacity=".85"/>${S.pts
                  .filter(Boolean)
                  .map(([x, y]) => FC(x, y, 3, '#ffe9a8', 0.25) + FC(x, y, 1.5, '#fff6d0'))
                  .join('')}`
            : ''
    }</svg>`;
}

// ---------------- la carte du monde ----------------
// chaque contrée est une tache de papier ; elle prend ses couleurs à mesure qu'on la connaît
const wob = (n, k) => (((n * 7919 + k * 1013 + n * k * 37) % 97) / 97 - 0.5) * 2;
function island([cx, cy, rx, ry], n, grow = 0) {
    const N = 11,
        pt = i => {
            const a = ((i % N) / N) * Math.PI * 2,
                w = 1 + wob(n + 3, (i % N) + 2) * 0.12;
            return [cx + Math.cos(a) * (rx * w + grow), cy + Math.sin(a) * (ry * w + grow)];
        };
    let d = '';
    for (let i = 0; i < N; i++) {
        const [a, b, c, e] = [pt(i + N - 1), pt(i), pt(i + 1), pt(i + 2)];
        if (!i) d += `M${n1(b[0])} ${n1(b[1])}`;
        d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
    }
    return d + 'Z';
}
const ROCKY = ['cimes', 'ocre', 'banquise', 'volcan', 'cristal', 'ciel', 'savane'];
// part : ce qu'on sait de chaque contrée, de 0 à 1 ; here : celle de la semaine ; next : celle de lundi
export function worldArt(part, here, next) {
    const ids = Object.keys(WORLD.at),
        { w, h, farm } = WORLD,
        land = ids.filter(id => id !== 'ciel' && id !== 'cristal' && id !== 'volcan');
    const wave = Array.from({ length: 26 }, (_, i) => {
        const x = (i * 83 + 17) % w,
            y = (i * 131 + 29) % h;
        return `M${x} ${y}q4 -3.500 8 0t8 0`;
    }).join('');
    const blob = (id, g) => island(WORLD.at[id], ids.indexOf(id), g);
    let out =
        `<rect width="${w}" height="${h}" fill="#dcebe8"/>` +
        L(wave, 1.3, '#a9c9cb') +
        // la côte du continent : un seul trait autour de toutes les terres
        land.map(id => `<path d="${blob(id, 9)}" fill="#c3dcdc"/>`).join('') +
        ids.map(id => `<path d="${blob(id, 1)}" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`).join('') +
        `<path d="${island([farm[0], farm[1], 54, 50], 20)}" fill="${INK}" stroke="${INK}" stroke-width="5"/>` +
        `<path d="${island([farm[0], farm[1], 54, 50], 20)}" fill="#bfe38f"/>` +
        ids.map(id => `<path d="${blob(id)}" fill="#fbf1d8"/>`).join('');
    // les chemins, de la ferme vers chaque contrée
    const road = ids.map(id => {
        const [x, y] = WORLD.at[id],
            mx = (x + farm[0]) / 2 + wob(x, 3) * 10,
            my = (y + farm[1]) / 2 + wob(y, 5) * 10;
        return part[id] ? `M${farm[0]} ${farm[1] + 4}Q${n1(mx)} ${n1(my)} ${x} ${y + 8}` : '';
    });
    for (const id of ids) {
        const T = LOOK[id],
            [x, y, rx, ry] = WORLD.at[id],
            p = part[id],
            k = Math.sqrt(p),
            put = (dx, dy, s, o) => `<g transform="translate(${n1(x + dx * rx)} ${n1(y + dy * ry)}) scale(${s})">${o}</g>`,
            uid = 'wm' + id;
        out += `<clipPath id="${uid}"><path d="${blob(id)}"/></clipPath>`;
        const things =
            put(-0.52, 0.18, 0.78, TREE[T.tree](T.leaf[0], T.cap || id === 'cimes', 0)) +
            put(-0.24, -0.12, 0.62, TREE[T.tree](T.leaf[1], T.cap || id === 'cimes', 1)) +
            put(0.3, 0.16, 0.66, ROCKY.includes(id) ? peak(T, 1, 1, id) : hill(T, 0.9, 1, id)) +
            put(0.62, 0.3, 0.55, TREE[T.tree](T.leaf[2], T.cap || id === 'cimes', 2));
        out += p
            ? `<g clip-path="url(#${uid})" opacity="${n1(0.35 + k * 0.65)}"><path d="${blob(id)}" fill="${T.P}"/>${FE(x - rx * 0.3, y + ry * 0.45, rx * 0.5, ry * 0.3, T.P2, 0.9)}${FE(x + rx * 0.45, y + ry * 0.55, rx * 0.34, ry * 0.2, T.W)}${things}</g>`
            : `<g clip-path="url(#${uid})"><g class="bl-pencil">${things}</g></g>`;
        // un nuage porte les îles du ciel
        if (id === 'ciel')
            out += `<path d="M${x - 46} ${y + 33}c-9 0 -8 -12 2 -11c3 -9 16 -8 19 -1c8 -6 20 -4 22 4c6 -7 20 -6 22 2c9 -3 20 1 17 7z" fill="#fff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    }
    out += `<path d="${road.join('')}" fill="none" stroke="#9a5b34" stroke-width="2.600" stroke-linecap="round" stroke-dasharray=".8 6"/>`;
    // la ferme
    out += `<g transform="translate(${farm[0] - 17} ${farm[1] - 22}) scale(.54)">${P('M12 30 H52 V56 H12Z', '#d9503f', 3.2)}${P('M6 32 L32 9 L58 32 L53 36 L32 18 L11 36Z', '#fff7e0', 3.2)}${R(25, 39, 14, 17, 1, '#fff7e0', 3)}${L('M25 39 L39 56 M39 39 L25 56', 2.6)}</g>`;
    // la rose des vents
    out += `<g transform="translate(36 372)">${C(0, 0, 14, '#fff7e0', 2)}${P('M0 -19 L4 0 L0 19 L-4 0Z', '#d9503f', 1.6)}${P('M-19 0 L0 -4 L19 0 L0 4Z', '#f2c14e', 1.6)}</g>`;
    const flag = (id, o) => {
        const [x, y, , ry] = WORLD.at[id];
        return `<g transform="translate(${x - 5} ${n1(y - ry - 11)}) scale(.5)"${o < 1 ? ` opacity="${o}"` : ''}>${FIND.fanion()}</g>`;
    };
    if (next && next !== here) out += flag(next, 0.45);
    out += flag(here, 1);
    return `<svg class="bl-world-art" viewBox="0 0 ${w} ${h}" aria-hidden="true">${out}</svg>`;
}
