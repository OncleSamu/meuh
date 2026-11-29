// 1.188 : dessins SVG de L'Épicerie fine — 12 contenants artisanaux (3 par métier) + icône d'onglet ui.epicerie.
import { C, E, F, HL, L, P, R, SHADOW, svg } from './kit.js';
import { EPICERIE_KINDS, EPICERIE_INGS } from '../data/epicerie.js';

const O = '#3a2618';

function mainCol(c) {
    const id = (c && c.bases && c.bases[0]) || (c && c.ings && c.ings[0]);
    if (id && EPICERIE_INGS[id]) return EPICERIE_INGS[id].col;
    const kd = EPICERIE_KINDS[c && c.kind];
    const b = kd && kd.bases.find(x => x.id === (c && c.base));
    return (b && b.col) || '#c88438';
}
function secCol(c) {
    const id = (c && c.bases && c.bases[1]) || (c && c.ings && c.ings[1]);
    if (id && EPICERIE_INGS[id]) return EPICERIE_INGS[id].col;
    const kd = EPICERIE_KINDS[c && c.kind];
    const b = kd && kd.bases.find(x => x.id === (c && c.base));
    return (b && b.col) || '#e8c47a';
}

const label = (y = 33, w = 22, h = 13, ribbon = false) =>
    R(32 - w / 2, y, w, h, 2.5, ribbon ? '#f8e6b4' : '#f6ecd4', 1.5) +
    L(`M${36 - w / 2} ${y + 5} L${28 + w / 2} ${y + 5}`, 1.4, '#8a5a30') +
    L(`M${38 - w / 2} ${y + 9} L${26 + w / 2} ${y + 9}`, 1.1, '#b88652');

const VESSELS = {
    // --- Épices ---
    spiceJar: (col, sec, ribbon) =>
        SHADOW(32, 57, 17, 3) +
        R(23, 12, 18, 7, 2.5, '#b67c44', 1.8) +
        R(21, 18, 22, 4, 1.5, '#d8e4ea', 1.6) +
        P('M18 22 Q16 24 16 32 L16 50 Q16 55 22 55 L42 55 Q48 55 48 50 L48 32 Q48 24 46 22Z', '#eaf4f8', 2) +
        P('M18 30 L46 30 L46 50 Q46 53 42 53 L22 53 Q18 53 18 50Z', col, 0) +
        F('M18 30 Q26 27 34 30 Q40 32 46 30 L46 35 L18 35Z', sec, 0.75) +
        label(34, 22, 13, ribbon) +
        HL(21, 28, 3, 7, 0, 0.45),
    spiceTin: (col, sec, ribbon) =>
        SHADOW(32, 57, 18, 3) +
        R(16, 18, 32, 36, 4, col, 2) +
        R(14, 14, 36, 7, 2.5, '#d8c49a', 1.8) +
        R(18, 23, 28, 26, 2, sec, 1.2) +
        label(29, 22, 14, ribbon) +
        HL(20, 26, 2.5, 10, 0, 0.35),
    spiceMill: (col, sec, ribbon) =>
        SHADOW(32, 57, 15, 3) +
        C(32, 11, 3.2, '#f2c14e', 1.5) +
        P('M21 18 Q24 13 32 13 Q40 13 43 18Z', '#b87a42', 1.8) +
        P('M22 18 L42 18 L39 28 L44 52 Q44 55 32 55 Q20 55 20 52 L25 28Z', '#9a6030', 2) +
        R(24, 34, 16, 13, 2, col, 1.5) +
        F('M25 36 L39 36 L39 40 L25 40Z', sec, 0.75) +
        label(36, 14, 9, ribbon),

    // --- Sels ---
    saltPot: (col, sec, ribbon) =>
        SHADOW(32, 57, 18, 3) +
        E(32, 16, 11, 3.5, '#b67c44', 1.8) +
        P('M19 20 Q15 30 16 44 Q18 55 32 55 Q46 55 48 44 Q49 30 45 20Z', '#e8dfd0', 2) +
        F('M18 32 Q32 28 46 32 Q46 48 32 53 Q18 48 18 32Z', col, 0.9) +
        C(25, 26, 2, sec, 0) +
        C(32, 24, 2.2, sec, 0) +
        C(39, 26, 2, sec, 0) +
        label(34, 22, 13, ribbon),
    saltCrock: (col, sec, ribbon) =>
        SHADOW(32, 57, 17, 3) +
        R(24, 13, 16, 6, 2, '#c89658', 1.6) +
        P('M20 19 L44 19 L47 51 Q47 55 32 55 Q17 55 17 51Z', '#eef6fa', 2) +
        P('M19 27 Q26 24 32 27 Q39 29 45 27 L46 51 Q46 53 32 53 Q18 53 18 51Z', col, 0) +
        C(25, 31, 1.8, sec, 0) +
        C(37, 32, 1.8, sec, 0) +
        C(31, 48, 2, sec, 0) +
        label(34, 20, 12, ribbon) +
        HL(21, 29, 2.5, 9, 0, 0.5),
    saltBox: (col, sec, ribbon) =>
        SHADOW(32, 57, 20, 3) +
        R(13, 24, 38, 29, 3, '#c8985a', 2) +
        P('M13 24 L20 15 L44 15 L51 24Z', '#dcb276', 1.8) +
        R(18, 28, 28, 21, 2, col, 1.4) +
        C(24, 31, 2, sec, 0) +
        C(40, 31, 2, sec, 0) +
        label(32, 22, 13, ribbon),

    // --- Vinaigres ---
    vinFlask: (col, sec, ribbon) =>
        SHADOW(32, 57, 16, 3) +
        R(28, 8, 8, 6, 1.5, '#b67c44', 1.6) +
        P('M27 14 L37 14 L37 22 Q48 28 48 42 Q48 55 32 55 Q16 55 16 42 Q16 28 27 22Z', '#eaf4f6', 2) +
        P('M18 34 Q32 30 46 34 Q47 53 32 53 Q17 53 18 34Z', col, 0) +
        C(24, 46, 3, sec, 1.1) +
        C(39, 44, 2.6, sec, 1.1) +
        label(34, 20, 12, ribbon) +
        HL(22, 33, 3, 7, -10, 0.45),
    vinWax: (col, sec, ribbon) =>
        SHADOW(32, 57, 14, 3) +
        P('M27 8 L37 8 L37 18 Q35 16 32 19 Q29 16 27 18Z', '#b82c2c', 1.6) +
        P('M27 16 L37 16 L38 24 Q44 28 44 35 L44 52 Q44 55 32 55 Q20 55 20 52 L20 35 Q20 28 26 24Z', col, 2) +
        F('M22 27 Q32 24 42 27 L42 33 L22 33Z', sec, 0.55) +
        label(34, 18, 13, ribbon) +
        HL(24, 32, 2.5, 10, 0, 0.4),
    vinCarafe: (col, sec, ribbon) =>
        SHADOW(32, 57, 17, 3) +
        C(32, 10, 4.5, '#e8f4fa', 1.6) +
        P('M27 14 L37 14 L36 24 L46 44 Q48 55 32 55 Q16 55 18 44 L28 24Z', '#eaf4f8', 2) +
        P('M22 36 L42 36 L45 45 Q46 53 32 53 Q18 53 19 45Z', col, 0) +
        C(32, 48, 3, sec, 1) +
        label(36, 20, 11, ribbon) +
        HL(23, 38, 2.5, 7, 10, 0.45),

    // --- Huiles ---
    oilCruet: (col, sec, ribbon) =>
        SHADOW(32, 57, 16, 3) +
        P('M27 10 L35 10 L39 7 L36 14 L27 14Z', '#b67c44', 1.6) +
        P('M41 26 Q52 28 50 40 Q48 47 42 46', 'none', 2.4) +
        P('M27 14 L36 14 L37 22 Q45 27 45 40 Q45 55 32 55 Q19 55 19 40 Q19 27 26 22Z', '#eaf2e2', 2) +
        P('M21 31 Q32 28 43 31 Q44 53 32 53 Q20 53 21 31Z', col, 0) +
        L('M26 48 Q30 38 34 45 M34 49 Q37 40 40 46', 1.8, sec) +
        label(34, 18, 12, ribbon) +
        HL(23, 32, 2.5, 8, -8, 0.45),
    oilAmphora: (col, sec, ribbon) =>
        SHADOW(32, 57, 16, 3) +
        P('M24 22 Q13 24 15 36 Q17 42 22 40 M40 22 Q51 24 49 36 Q47 42 42 40', 'none', 2.4) +
        R(27, 9, 10, 5, 1.5, '#c08448', 1.6) +
        P('M26 14 L38 14 L37 21 Q46 27 44 41 Q42 54 32 55 Q22 54 20 41 Q18 27 27 21Z', col, 2) +
        F('M22 28 Q32 24 42 28 L42 32 L22 32Z', sec, 0.7) +
        label(34, 18, 12, ribbon) +
        HL(24, 30, 2.5, 8, -10, 0.35),
    oilJug: (col, sec, ribbon) =>
        SHADOW(32, 57, 17, 3) +
        P('M43 24 Q53 26 51 39 Q49 46 43 45', 'none', 2.6) +
        R(26, 10, 12, 5, 1.5, '#8c562c', 1.6) +
        P('M25 15 L39 15 L39 22 Q47 28 46 44 Q45 55 32 55 Q19 55 18 44 Q17 28 25 22Z', '#c87e42', 2) +
        P('M20 30 Q32 26 44 30 Q45 45 43 51 Q32 54 21 51 Q19 45 20 30Z', col, 0) +
        C(27, 25, 2.2, sec, 0) +
        C(37, 25, 2.2, sec, 0) +
        label(35, 20, 12, ribbon),
};

export function epicerieSvg(c) {
    const col = mainCol(c);
    const sec = secCol(c);
    const v = (c && c.vessel) || (EPICERIE_KINDS[c && c.kind]?.vessels[0]) || 'spiceJar';
    const fn = VESSELS[v] || VESSELS.spiceJar;
    const badge = c && c.cuvee ? C(49, 15, 5.5, '#f2c14e', 1.4) + C(49, 15, 2, '#fff8d6', 0) : '';
    return svg(fn(col, sec, !!(c && (c.classic || c.cuvee))) + badge, '0 0 64 64', 'epicerie-spr');
}

// Icône d'onglet UI (ui.epicerie) : huilier doré + pot d'épices rouge + brin d'herbe
export function epicerieUiIcon() {
    return (
        SHADOW(32, 56, 23, 3.4) +
        // Huilier à gauche
        R(15, 10, 7, 5, 1.5, '#b67c44', 1.5) +
        P('M14 15 L23 15 L24 22 Q30 27 30 40 Q30 53 19 53 Q8 53 8 40 Q8 27 13 22Z', '#e4b838', 1.9) +
        R(12, 34, 14, 9, 2, '#fff5dc', 1.3) +
        HL(12, 29, 2, 6, -8, 0.5) +
        // Pot d'épices à droite
        R(36, 20, 16, 5, 2, '#9a6232', 1.6) +
        R(33, 25, 22, 27, 4, '#d84a32', 1.9) +
        R(36, 33, 16, 11, 2, '#f8ecd0', 1.3) +
        L('M39 38 L49 38 M40 41 L48 41', 1.2, O) +
        // Brin d'herbe devant
        P('M26 52 Q30 40 34 32', 'none', 1.8) +
        P('M30 42 Q24 38 23 44 Q27 45 30 42Z', '#54a84a', 1.2) +
        P('M32 37 Q38 33 39 39 Q35 40 32 37Z', '#54a84a', 1.2)
    );
}
