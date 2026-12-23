// 1.188 : dessins SVG de L'Épicerie fine — 12 contenants artisanaux (3 par métier) avec étiquettes
// illustrées par les ingrédients (comme les bouteilles de la Brasserie) + icône d'onglet ui.epicerie.
import { C, E, F, HL, L, P, R, SHADOW, items, svg } from './kit.js';
import { EPICERIE_KINDS, EPICERIE_INGS } from '../data/epicerie.js';
import { artIds, bit, tone } from './garnir.js';

const O = '#3a2618';

const baseOf = c => {
    const kd = EPICERIE_KINDS[c && c.kind];
    return (kd && kd.bases.find(x => x.id === c.base)) || {};
};
const ingCol = id => (EPICERIE_INGS[id] ? EPICERIE_INGS[id].col : tone(id));

// mélange de couleurs : la base compte pour un quart, l'aromate principal pour moitié, les autres pour le reste
function blend(base, cols) {
    if (!cols.length) return base;
    const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
    const parts = [[base, 1], [cols[0], 2], ...cols.slice(1).map(h => [h, 1 / (cols.length - 1)])];
    const sum = parts.reduce((a, [, w]) => a + w, 0);
    const mix = [0, 1, 2].map(k => Math.round(parts.reduce((a, [h, w]) => a + rgb(h)[k] * w, 0) / sum));
    return '#' + mix.map(v => v.toString(16).padStart(2, '0')).join('');
}

// 1.218 : les épices et les sels se rangent en couches, une par aromate, au-dessus de la base : [contour, haut, bas]
const LAYERS = {
    spiceJar: ['M18 30 L46 30 L46 50 Q46 53 42 53 L22 53 Q18 53 18 50Z', 25, 53],
    spiceTin: ['M18 23 H46 V49 H18Z', 23, 49],
    spiceMill: ['M23 32 H41 V49 H23Z', 32, 49],
    saltPot: ['M18 25 Q32 20 46 25 L47.5 40 Q46 53 32 53.5 Q18 53 16.5 40Z', 22, 53],
    saltCrock: ['M19 27 Q26 24 32 27 Q39 29 45 27 L46 51 Q46 53 32 53 Q18 53 18 51Z', 25, 53],
    saltBox: ['M17 27 H47 V49 H17Z', 27, 49],
};
let seq = 0;
function layers(v, base, cols) {
    const [d, y0, y1] = LAYERS[v];
    const id = `ep-lay-${seq++}`;
    const all = [...cols, base];
    const h = (y1 - y0) / (all.length + 0.4);
    return (
        `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">` +
        all
            .map((c, k) => {
                const y = y0 + k * h;
                return F(`M14 ${y + (k ? 1 : -4)} Q23 ${y - 1.4} 32 ${y + 1} Q41 ${y + 3} 50 ${y + 0.4} L50 ${y1 + 2} L14 ${y1 + 2}Z`, c, 1);
            })
            .join('') +
        '</g>'
    );
}

// un ingrédient sur l'étiquette, sans l'ombre qu'il porte au sol
const net = (id, x, y, s) => bit(id, x, y, s).replace(/<ellipse[^>]*fill="#000"[^>]*\/>/, '');

// Étiquette crème : l'aromate principal devant, le 2e et le 3e de chaque côté ; elle s'élargit avec eux
function label(y = 33, w0 = 22, h0 = 16, col = '#8a5a30', ribbon = false, ids = []) {
    const own = ids.filter(id => items[id]);
    const w = Math.max(w0, own.length > 1 ? 28 : 0);
    const h = h0 + (own.length > 1 ? 1 : 0);
    const x = 32 - w / 2;
    const card =
        R(x, y, w, h, 3, ribbon ? '#ffe9a8' : '#fffaf0', 1.7) +
        `<rect x="${x + 1.7}" y="${y + 1.7}" width="${w - 3.4}" height="${h - 3.4}" rx="1.8" fill="none" stroke="${col}" stroke-width=".9" opacity=".75"/>`;
    if (!own.length) return card + L(`M${x + 5} ${y + 6} L${x + w - 5} ${y + 6}`, 1.3, '#8a5a30') + L(`M${x + 7} ${y + 10} L${x + w - 7} ${y + 10}`, 1.1, '#b88652');
    const cy = y + h / 2;
    if (own.length === 1) return card + net(own[0], 32, cy - 0.3, h - 1);
    if (own.length === 2) return card + net(own[1], 38.6, cy + 0.4, 13.4) + net(own[0], 26, cy - 0.2, 14.8);
    return card + net(own[1], 23.4, cy + 0.8, 11.2) + net(own[2], 40.6, cy + 0.8, 11.2) + net(own[0], 32, cy - 0.4, 13.8);
}

const VESSELS = {
    // --- Épices ---
    spiceJar: (col, sec, ribbon, ids, fill) =>
        SHADOW(32, 57, 17, 3) +
        R(23, 12, 18, 7, 2.5, '#b67c44', 1.8) +
        R(21, 18, 22, 4, 1.5, '#d8e4ea', 1.6) +
        P('M18 22 Q16 24 16 32 L16 50 Q16 55 22 55 L42 55 Q48 55 48 50 L48 32 Q48 24 46 22Z', '#eaf4f8', 2) +
        P('M18 30 L46 30 L46 50 Q46 53 42 53 L22 53 Q18 53 18 50Z', col, 0) +
        F('M18 30 Q26 27 34 30 Q40 32 46 30 L46 35 L18 35Z', sec, 0.75) +
        HL(20, 27, 2.5, 7, 0, 0.45) +
        fill +
        label(32, 24, 17, col, ribbon, ids),
    spiceTin: (col, sec, ribbon, ids, fill) =>
        SHADOW(32, 57, 18, 3) +
        R(16, 18, 32, 36, 4, col, 2) +
        R(14, 14, 36, 7, 2.5, '#d8c49a', 1.8) +
        R(18, 23, 28, 26, 2, sec, 1.2) +
        HL(19, 25, 2, 10, 0, 0.35) +
        fill +
        label(28, 24, 17, col, ribbon, ids),
    spiceMill: (col, sec, ribbon, ids, fill) =>
        SHADOW(32, 57, 15, 3) +
        C(32, 11, 3.2, '#f2c14e', 1.5) +
        P('M21 18 Q24 13 32 13 Q40 13 43 18Z', '#b87a42', 1.8) +
        P('M22 18 L42 18 L39 28 L44 52 Q44 55 32 55 Q20 55 20 52 L25 28Z', '#9a6030', 2) +
        R(23, 32, 18, 17, 2, col, 1.4) +
        F('M24 33 L40 33 L40 37 L24 37Z', sec, 0.7) +
        fill +
        label(34, 20, 15, col, ribbon, ids),

    // --- Sels ---
    saltPot: (col, sec, ribbon, ids, fill) =>
        SHADOW(32, 57, 18, 3) +
        E(32, 16, 11, 3.5, '#b67c44', 1.8) +
        P('M19 20 Q15 30 16 44 Q18 55 32 55 Q46 55 48 44 Q49 30 45 20Z', '#e8dfd0', 2) +
        F('M18 32 Q32 28 46 32 Q46 48 32 53 Q18 48 18 32Z', col, 0.9) +
        C(25, 26, 2, sec, 0) +
        C(32, 24, 2.2, sec, 0) +
        C(39, 26, 2, sec, 0) +
        fill +
        label(32, 24, 17, col, ribbon, ids),
    saltCrock: (col, sec, ribbon, ids, fill) =>
        SHADOW(32, 57, 17, 3) +
        R(24, 13, 16, 6, 2, '#c89658', 1.6) +
        P('M20 19 L44 19 L47 51 Q47 55 32 55 Q17 55 17 51Z', '#eef6fa', 2) +
        P('M19 27 Q26 24 32 27 Q39 29 45 27 L46 51 Q46 53 32 53 Q18 53 18 51Z', col, 0) +
        C(25, 30, 1.8, sec, 0) +
        C(37, 30, 1.8, sec, 0) +
        HL(20, 28, 2.2, 8, 0, 0.5) +
        fill +
        label(32, 22, 16, col, ribbon, ids),
    saltBox: (col, sec, ribbon, ids, fill) =>
        SHADOW(32, 57, 20, 3) +
        R(13, 24, 38, 29, 3, '#c8985a', 2) +
        P('M13 24 L20 15 L44 15 L51 24Z', '#dcb276', 1.8) +
        R(17, 27, 30, 22, 2, col, 1.4) +
        C(21, 30, 1.8, sec, 0) +
        C(43, 30, 1.8, sec, 0) +
        fill +
        label(30, 24, 17, col, ribbon, ids),

    // --- Vinaigres ---
    vinFlask: (col, sec, ribbon, ids) =>
        SHADOW(32, 57, 16, 3) +
        R(28, 8, 8, 6, 1.5, '#b67c44', 1.6) +
        P('M27 14 L37 14 L37 22 Q48 28 48 42 Q48 55 32 55 Q16 55 16 42 Q16 28 27 22Z', '#eaf4f6', 2) +
        P('M18 33 Q32 29 46 33 Q47 53 32 53 Q17 53 18 33Z', col, 0) +
        C(21, 46, 2.4, sec, 1) +
        C(43, 45, 2.2, sec, 1) +
        HL(21, 31, 2.5, 6, -10, 0.45) +
        label(34, 22, 16, col, ribbon, ids),
    vinWax: (col, sec, ribbon, ids) =>
        SHADOW(32, 57, 14, 3) +
        P('M27 8 L37 8 L37 18 Q35 16 32 19 Q29 16 27 18Z', '#b82c2c', 1.6) +
        P('M27 16 L37 16 L38 24 Q44 28 44 35 L44 52 Q44 55 32 55 Q20 55 20 52 L20 35 Q20 28 26 24Z', col, 2) +
        F('M22 27 Q32 24 42 27 L42 32 L22 32Z', sec, 0.55) +
        HL(23, 30, 2, 8, 0, 0.4) +
        label(33, 20, 16, col, ribbon, ids),
    vinCarafe: (col, sec, ribbon, ids) =>
        SHADOW(32, 57, 17, 3) +
        C(32, 10, 4.5, '#e8f4fa', 1.6) +
        P('M27 14 L37 14 L36 24 L46 44 Q48 55 32 55 Q16 55 18 44 L28 24Z', '#eaf4f8', 2) +
        P('M22 35 L42 35 L45 45 Q46 53 32 53 Q18 53 19 45Z', col, 0) +
        HL(22, 37, 2.2, 6, 10, 0.45) +
        label(36, 22, 15, col, ribbon, ids),

    // --- Huiles ---
    oilCruet: (col, sec, ribbon, ids) =>
        SHADOW(32, 57, 16, 3) +
        P('M27 10 L35 10 L39 7 L36 14 L27 14Z', '#b67c44', 1.6) +
        P('M41 26 Q52 28 50 40 Q48 47 42 46', 'none', 2.4) +
        P('M27 14 L36 14 L37 22 Q45 27 45 40 Q45 55 32 55 Q19 55 19 40 Q19 27 26 22Z', '#eaf2e2', 2) +
        P('M21 30 Q32 27 43 30 Q44 53 32 53 Q20 53 21 30Z', col, 0) +
        HL(22, 30, 2.2, 7, -8, 0.45) +
        label(33, 20, 16, col, ribbon, ids),
    oilAmphora: (col, sec, ribbon, ids) =>
        SHADOW(32, 57, 16, 3) +
        P('M24 22 Q13 24 15 36 Q17 42 22 40 M40 22 Q51 24 49 36 Q47 42 42 40', 'none', 2.4) +
        R(27, 9, 10, 5, 1.5, '#c08448', 1.6) +
        P('M26 14 L38 14 L37 21 Q46 27 44 41 Q42 54 32 55 Q22 54 20 41 Q18 27 27 21Z', col, 2) +
        F('M22 28 Q32 24 42 28 L42 32 L22 32Z', sec, 0.7) +
        HL(23, 29, 2, 7, -10, 0.35) +
        label(33, 20, 16, col, ribbon, ids),
    oilJug: (col, sec, ribbon, ids) =>
        SHADOW(32, 57, 17, 3) +
        P('M43 24 Q53 26 51 39 Q49 46 43 45', 'none', 2.6) +
        R(26, 10, 12, 5, 1.5, '#8c562c', 1.6) +
        P('M25 15 L39 15 L39 22 Q47 28 46 44 Q45 55 32 55 Q19 55 18 44 Q17 28 25 22Z', '#c87e42', 2) +
        P('M20 30 Q32 26 44 30 Q45 45 43 51 Q32 54 21 51 Q19 45 20 30Z', col, 0) +
        C(27, 25, 2, sec, 0) +
        C(37, 25, 2, sec, 0) +
        label(34, 22, 16, col, ribbon, ids),
};

export function epicerieSvg(c) {
    const own = artIds(c).slice(0, 3);
    const base = baseOf(c);
    const cols = own.map(ingCol);
    const v = VESSELS[c && c.vessel] ? c.vessel : EPICERIE_KINDS[c && c.kind]?.vessels[0] || 'spiceJar';
    const dry = !!LAYERS[v];
    const col = dry ? base.col || '#c88438' : blend(base.col || '#c88438', cols);
    const ids = own.length ? own : [base.item].filter(Boolean);
    const fill = dry && own.length ? layers(v, col, cols) : '';
    // la médaille des cuvées, accrochée à l'épaule du contenant
    const badge =
        c && c.cuvee
            ? P('M42.6 24 L41 32 L44.4 30 L47 32.4 L48.4 24Z', '#c8453a', 1.3) + C(45.5, 23.5, 5, '#f2c14e', 1.6) + C(45.5, 23.5, 2.1, '#fff8d6', 0)
            : '';
    // les étoiles sur un petit cartouche posé au pied, à la même place quel que soit le contenant
    const n = Math.min(3, (c && c.stars) || 0);
    const stars = n
        ? R(32 - n * 3.5 - 2, 51.4, n * 7 + 4, 8.2, 2.6, '#8a4b2a', 1.5) +
          Array.from({ length: n }, (_, k) =>
              P(`M${32 + (k - (n - 1) / 2) * 7} 52.7 l.95 1.8 2 .3 -1.45 1.4 .35 2 -1.85 -.95 -1.85 .95 .35 -2 -1.45 -1.4 2 -.3Z`, '#ffd23f', 0.6),
          ).join('')
        : '';
    return svg(VESSELS[v](col, cols[0] || col, !!(c && (c.classic || c.cuvee)), ids, fill) + badge + stars, '0 0 64 64', 'epicerie-spr');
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
