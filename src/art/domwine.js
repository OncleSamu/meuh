// 1.200 : Studio Bouteille HD, Étiquette Héraldique grand format & Vignoble illustré interactif du Grand Domaine.
// Direction artistique 100 % Meuh : contours chauds #3a2618, volumes lisibles, vraies treilles en bois et grappes grain par grain,
// étiquettes découpées par clipPath ultra-lisibles sur mobile comme sur PC, 0 émoji Unicode.
import {
    WINE_FAMILY_BY_ID,
    BOTTLE_SHAPE_BY_ID,
    BOTTLE_GLASS_BY_ID,
    BOTTLE_SEAL_BY_ID,
    LABEL_SHAPE_BY_ID,
    LABEL_PAPER_BY_ID,
    VINE_TERROIRS,
    VINE_TERROIR_BY_ID,
} from '../data/domwine.js';

const O = '#3a2618';
let _dwUid = 1;

function xmlEsc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function toRoman(num) {
    let n = Math.max(1, Math.min(3999, Math.floor(+num || 1)));
    const vals = [
        [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
        [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
        [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
    ];
    let out = '';
    for (const [v, s] of vals) {
        while (n >= v) {
            out += s;
            n -= v;
        }
    }
    return out;
}

export function formatWineYear(year, fmt = 'an', customYear = '') {
    if (year && typeof year === 'object') {
        const cfg = year;
        year = cfg.year;
        fmt = cfg.yearFmt || cfg.fmt || 'an';
        customYear = cfg.customYear || '';
    }
    const c = String(customYear || '').trim().slice(0, 10);
    if (c) return c;
    const y = Math.max(1, Math.floor(+year || 1));
    if (fmt === 'cal') return String(2025 + y);
    if (fmt === 'roman') return toRoman(y);
    return `AN ${y}`;
}

// Découpe propre d'un nom de cuvée sur 1 ou 2 lignes équilibrées
function wrapLabelName(raw, maxChars = 13) {
    const clean = String(raw || '').trim().slice(0, 26);
    if (!clean) return ['Cuvée du', 'Domaine'];
    if (clean.length <= maxChars) return [clean];
    const words = clean.split(/\s+/);
    if (words.length === 1) {
        const half = Math.ceil(clean.length / 2);
        return [clean.slice(0, half), clean.slice(half)];
    }
    let bestSplit = 1;
    let bestDiff = 999;
    for (let i = 1; i < words.length; i++) {
        const a = words.slice(0, i).join(' ');
        const b = words.slice(i).join(' ');
        const diff = Math.abs(a.length - b.length);
        if (diff < bestDiff) {
            bestDiff = diff;
            bestSplit = i;
        }
    }
    return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
}

// 7 blasons vectoriels Meuh dessinés autour de (cx, cy)
function crestInnerSvg(id, col, accent) {
    if (id === 'chateau') {
        return (
            `<path d="M-9 6.5 V-2.5 H-5.5 V-6.5 H-2 V-2.5 H2 V-6.5 H5.5 V-2.5 H9 V6.5Z" fill="${col}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>` +
            `<path d="M-6 -6.5 L-3.75 -10.5 L-1.5 -6.5Z M1.5 -6.5 L3.75 -10.5 L6 -6.5Z" fill="${accent}" stroke="${O}" stroke-width="0.95" stroke-linejoin="round"/>` +
            `<rect x="-2.2" y="1" width="4.4" height="5.5" rx="2" fill="${accent}" stroke="${O}" stroke-width="0.8"/>`
        );
    }
    if (id === 'soleil') {
        const rays = [0, 45, 90, 135, 180, 225, 270, 315]
            .map(a => {
                const rad = (a * Math.PI) / 180;
                return `<line x1="${(Math.cos(rad) * 5.2).toFixed(1)}" y1="${(Math.sin(rad) * 5.2).toFixed(1)}" x2="${(Math.cos(rad) * 9.2).toFixed(1)}" y2="${(Math.sin(rad) * 9.2).toFixed(1)}" stroke="${accent}" stroke-width="1.6" stroke-linecap="round"/>`;
            })
            .join('');
        return rays + `<circle cx="0" cy="0" r="4.3" fill="${accent}" stroke="${O}" stroke-width="1.1"/>`;
    }
    if (id === 'couronne') {
        return (
            `<path d="M-8.5 5 L-9.5 -3.5 L-4.2 1.2 L0 -6.5 L4.2 1.2 L9.5 -3.5 L8.5 5Z" fill="${accent}" stroke="${O}" stroke-width="1.15" stroke-linejoin="round"/>` +
            `<rect x="-8.5" y="4.5" width="17" height="2.6" rx="1.2" fill="${col}" stroke="${O}" stroke-width="0.95"/>` +
            `<circle cx="0" cy="-7.4" r="1.4" fill="${col}"/>`
        );
    }
    if (id === 'cerf') {
        return (
            `<path d="M-2.2 -2 L-6.8 -7.5 M-4.5 -4.8 L-7.8 -4.2 M2.2 -2 L6.8 -7.5 M4.5 -4.8 L7.8 -4.2" fill="none" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>` +
            `<path d="M-4 -1.2 L4 -1.2 L2.8 5.2 L0 7.5 L-2.8 5.2Z" fill="${accent}" stroke="${O}" stroke-width="1.05" stroke-linejoin="round"/>` +
            `<circle cx="-1.5" cy="1.3" r="0.8" fill="${O}"/><circle cx="1.5" cy="1.3" r="0.8" fill="${O}"/>`
        );
    }
    if (id === 'colline') {
        return (
            `<circle cx="5.2" cy="-4.8" r="2.8" fill="${col}"/>` +
            `<path d="M-9.5 6.5 Q-4 -3.5 2.2 2.8 Q6.2 -1.2 9.5 6.5Z" fill="${accent}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>` +
            `<path d="M-7 6.5 Q-1 1.5 7.5 6.5" fill="none" stroke="${col}" stroke-width="1.2"/>`
        );
    }
    if (id === 'etoile') {
        return `<path d="M0 -8.8 L2.5 -2.6 L8.8 -2.1 L3.8 2 L5.3 8.2 L0 4.6 L-5.3 8.2 L-3.8 2 L-8.8 -2.1 L-2.5 -2.6Z" fill="${accent}" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`;
    }
    // grappe par défaut
    const berries = [
        [-3.2, -2.8], [0, -2.8], [3.2, -2.8],
        [-4.6, 0.4], [-1.6, 0.4], [1.6, 0.4], [4.6, 0.4],
        [-1.8, 3.6], [1.8, 3.6], [0, 6.4],
    ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.1" fill="${accent}" stroke="${O}" stroke-width="0.8"/>`)
        .join('');
    return `<path d="M0 -5 Q1.2 -9 4.8 -9" fill="none" stroke="#4d9434" stroke-width="1.6" stroke-linecap="round"/>` + berries;
}

function crestSvg(id, cx, cy, col, accent, s = 1) {
    return `<g transform="translate(${cx} ${cy}) scale(${s})">${crestInnerSvg(id, col, accent)}</g>`;
}

// Mini-icône SVG d'un blason pour les puces du Studio Chai
export function crestMiniSvg(id) {
    return `<svg class="dw-crest-ico" viewBox="-12 -12 24 24" width="18" height="18" aria-hidden="true">${crestInnerSvg(id, '#7a5426', '#b8324f')}</svg>`;
}

// Géométrie généreuse des 6 formes de bouteille dans le repère 140 × 196 (étiquettes larges et lisibles !)
const SHAPES_HD = {
    bordelaise: {
        body: 'M57 12 H83 V46 Q83 55 96 62 Q108 68 108 84 V174 Q108 184 97 184 H43 Q32 184 32 174 V84 Q32 68 44 62 Q57 55 57 46Z',
        wine: 'M36 86 Q36 72 48 66 H92 Q104 72 104 86 V173 Q104 180 96 180 H44 Q36 180 36 173Z',
        neckX: [55.5, 84.5],
        topY: 10,
        neckY: 38,
        lbl: { x: 37, y: 84, w: 66, h: 80 },
        hi: 'M39 88 Q39 74 50 68 V170 Q39 170 39 162Z',
        shadowRx: 40,
    },
    bourguignonne: {
        body: 'M58 12 H82 V40 C82 60 111 74 111 106 V173 Q111 184 99 184 H41 Q29 184 29 173 V106 C29 74 58 60 58 40Z',
        wine: 'M33 106 C33 80 55 68 60 58 H80 C85 68 107 80 107 106 V172 Q107 180 98 180 H42 Q33 180 33 172Z',
        neckX: [56.5, 83.5],
        topY: 10,
        neckY: 37,
        lbl: { x: 35, y: 95, w: 70, h: 74 },
        hi: 'M37 108 C37 88 48 76 55 70 V170 Q37 170 37 160Z',
        shadowRx: 43,
    },
    champenoise: {
        body: 'M57 12 H83 V44 C83 64 112 78 112 108 V173 Q112 184 100 184 H40 Q28 184 28 173 V108 C28 78 57 64 57 44Z',
        wine: 'M32 108 C32 82 54 70 59 60 H81 C86 70 108 82 108 108 V172 Q108 180 99 180 H41 Q32 180 32 172Z',
        neckX: [55.5, 84.5],
        topY: 10,
        neckY: 46,
        lbl: { x: 34, y: 97, w: 72, h: 72 },
        hi: 'M36 110 C36 90 47 78 54 72 V170 Q36 170 36 160Z',
        shadowRx: 44,
    },
    alsace: {
        body: 'M59 8 H81 V44 C81 66 101 80 101 106 V175 Q101 184 91 184 H49 Q39 184 39 175 V106 C39 80 59 66 59 44Z',
        wine: 'M43 106 C43 84 57 70 61 58 H79 C83 70 97 84 97 106 V174 Q97 180 90 180 H50 Q43 180 43 174Z',
        neckX: [57.5, 82.5],
        topY: 6,
        neckY: 36,
        lbl: { x: 43, y: 92, w: 54, h: 78 },
        hi: 'M46 108 C46 88 54 76 58 68 V172 Q46 172 46 164Z',
        shadowRx: 33,
    },
    clavelin: {
        body: 'M57 22 H83 V52 Q83 60 99 67 Q114 74 114 94 V173 Q114 184 101 184 H39 Q26 184 26 173 V94 Q26 74 41 67 Q57 60 57 52Z',
        wine: 'M30 96 Q30 80 46 73 H94 Q110 80 110 96 V172 Q110 180 100 180 H40 Q30 180 30 172Z',
        neckX: [55.5, 84.5],
        topY: 20,
        neckY: 46,
        lbl: { x: 33, y: 90, w: 74, h: 78 },
        hi: 'M34 96 Q34 82 47 76 V170 Q34 170 34 162Z',
        shadowRx: 46,
    },
    magnum: {
        body: 'M54 8 H86 V40 Q86 50 102 58 Q118 66 118 86 V172 Q118 184 104 184 H36 Q22 184 22 172 V86 Q22 66 38 58 Q54 50 54 40Z',
        wine: 'M26 88 Q26 72 43 64 H97 Q114 72 114 88 V171 Q114 180 103 180 H37 Q26 180 26 171Z',
        neckX: [52.5, 87.5],
        topY: 6,
        neckY: 37,
        lbl: { x: 29, y: 80, w: 82, h: 88 },
        hi: 'M30 88 Q30 74 44 67 V170 Q30 170 30 160Z',
        shadowRx: 50,
    },
};

function labelPath(shape, { x, y, w, h }) {
    const r = x + w,
        b = y + h,
        cx = x + w / 2;
    if (shape === 'ecusson') {
        return `M${x} ${y + 7} Q${cx} ${y - 4} ${r} ${y + 7} L${r} ${b - 13} Q${cx} ${b + 5} ${x} ${b - 13}Z`;
    }
    if (shape === 'arche') {
        return `M${x} ${y + 15} Q${cx} ${y - 5} ${r} ${y + 15} L${r} ${b - 2} Q${r} ${b} ${r - 2} ${b} L${x + 2} ${b} Q${x} ${b} ${x} ${b - 2}Z`;
    }
    if (shape === 'moderne') {
        return `M${x - 1} ${y + 6} L${r + 1} ${y + 6} L${r + 1} ${b - 6} L${x - 1} ${b - 6}Z`;
    }
    return `M${x} ${y + 4} Q${x} ${y} ${x + 4} ${y} L${r - 4} ${y} Q${r} ${y} ${r} ${y + 4} L${r} ${b - 4} Q${r} ${b} ${r - 4} ${b} L${x + 4} ${b} Q${x} ${b} ${x} ${b - 4}Z`;
}

// Texte SVG auto-borné pour ne jamais déborder de l'étiquette
function fitText(x, y, str, maxW, fs, weight, fill, extra = '') {
    const safe = xmlEsc(str);
    const estW = String(str || '').length * fs * 0.56;
    const lenAttr = estW > maxW ? ` textLength="${maxW.toFixed(1)}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Georgia,'Times New Roman',serif" font-size="${fs}" font-weight="${weight}" text-anchor="middle" fill="${fill}"${lenAttr}${extra}>${safe}</text>`;
}

// Rendu principal d'une bouteille du Domaine (size: 'sm' | 'md' | 'lg' | 'xl')
export function domWineSvg(cfg = {}, size = 'lg', opts = {}) {
    const uid = _dwUid++;
    const fam = WINE_FAMILY_BY_ID[cfg.family] || WINE_FAMILY_BY_ID.red;
    const shapeId = BOTTLE_SHAPE_BY_ID[cfg.bottle] ? cfg.bottle : fam.defaultBottle || 'bordelaise';
    const sh = SHAPES_HD[shapeId] || SHAPES_HD.bordelaise;
    const glass = BOTTLE_GLASS_BY_ID[cfg.glass] || BOTTLE_GLASS_BY_ID.antique;
    const seal = BOTTLE_SEAL_BY_ID[cfg.seal] || BOTTLE_SEAL_BY_ID.capsule;
    const lblShape = LABEL_SHAPE_BY_ID[cfg.labelShape] ? cfg.labelShape : 'classique';
    const paper = LABEL_PAPER_BY_ID[cfg.paper] || LABEL_PAPER_BY_ID.creme;
    const crest = cfg.crest || 'grappe';
    const yearStr = formatWineYear(cfg.year || 1, cfg.yearFmt || 'an', cfg.customYear || '');
    const mini = size === 'sm';
    const cuveeName = String(cfg.name || fam.name).trim();
    const isClassic = !!(opts.classic || cfg.classic);
    const headerTxt = shapeId === 'magnum' ? 'MAGNUM' : isClassic ? 'GRAND CRU' : 'DOMAINE';

    const [nx1, nx2] = sh.neckX;
    const topY = sh.topY;
    const ny = sh.neckY;

    // Fermeture : cire coulée, coiffe plissée champagne ou capsule baguée d'or
    let capSvg = '';
    if (seal.wax) {
        const w = nx2 - nx1;
        capSvg =
            `<path d="M${nx1 - 1.5} ${topY} H${nx2 + 1.5} V${ny + 3} Q${nx2 - 2} ${ny + 12} ${nx2 - w * 0.25} ${ny + 4} Q${nx1 + w * 0.56} ${ny + 15} ${nx1 + w * 0.35} ${ny + 5} Q${nx1 + w * 0.14} ${ny + 11} ${nx1 - 1.5} ${ny + 3}Z" fill="${seal.col}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
            `<rect x="${nx1 - 2.5}" y="${topY}" width="${w + 5}" height="5.5" rx="2" fill="${seal.col}" stroke="${O}" stroke-width="2"/>` +
            `<path d="M${nx1 + 2.5} ${topY + 6} H${nx1 + 6} V${ny - 1} H${nx1 + 2.5}Z" fill="#fff" opacity="0.3"/>`;
    } else if (seal.foil) {
        capSvg =
            `<path d="M${nx1 - 1.5} ${topY} H${nx2 + 1.5} L${nx2 + 3.5} ${ny + 11} Q70 ${ny + 18} ${nx1 - 3.5} ${ny + 11}Z" fill="${seal.col}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
            `<line x1="${nx1}" y1="${topY + 9}" x2="${nx2}" y2="${topY + 9}" stroke="${seal.dark}" stroke-width="1.6"/>` +
            `<line x1="${nx1 - 1}" y1="${topY + 19}" x2="${nx2 + 1}" y2="${topY + 19}" stroke="${seal.dark}" stroke-width="1.6"/>` +
            `<circle cx="70" cy="${ny + 6.5}" r="4" fill="${seal.dark}" stroke="${O}" stroke-width="1.2"/>`;
    } else {
        capSvg =
            `<rect x="${nx1 - 1.5}" y="${topY}" width="${nx2 - nx1 + 3}" height="${ny - topY}" rx="3" fill="${seal.col}" stroke="${O}" stroke-width="2.4"/>` +
            `<rect x="${nx1 - 2.5}" y="${topY + 4}" width="${nx2 - nx1 + 5}" height="4.5" rx="1.5" fill="${seal.dark}" stroke="${O}" stroke-width="1.6"/>` +
            `<line x1="${nx1 + 1}" y1="${ny - 4.5}" x2="${nx2 - 1}" y2="${ny - 4.5}" stroke="#f5cf58" stroke-width="2"/>`;
    }

    // Étiquette large & nette, protégée par clipPath
    const lp = labelPath(lblShape, sh.lbl);
    const { x: lx, y: ly, w: lw, h: lh } = sh.lbl;
    const cx = lx + lw / 2;
    const maxTextW = lw - 11;
    const clipId = `dw-lbl-clip-${uid}`;

    let labelContent = '';
    if (mini) {
        labelContent =
            crestSvg(crest, cx, ly + lh * 0.34, paper.border, paper.accent, 1.05) +
            `<line x1="${lx + 9}" y1="${ly + lh * 0.59}" x2="${lx + lw - 9}" y2="${ly + lh * 0.59}" stroke="${paper.border}" stroke-width="1.6"/>` +
            fitText(cx, ly + lh * 0.84, yearStr.replace(/^AN /, ''), maxTextW, lw >= 64 ? 14 : 12, 800, paper.ink);
    } else {
        const lines = wrapLabelName(cuveeName, lw >= 74 ? 14 : lw <= 56 ? 10 : 12);
        const two = lines.length > 1;
        const nameFs = two ? (lw <= 56 ? 8.2 : 9.0) : lw >= 74 ? 11.6 : lw <= 56 ? 9.6 : 10.6;
        const headFs = lw <= 56 ? 5.6 : 6.2;
        const yearFs = lw >= 74 ? 10.8 : lw <= 56 ? 8.8 : 9.6;

        const topPad = lblShape === 'arche' ? (two ? 14 : 15.5) : two ? 10.5 : 12;
        const crestY = ly + topPad + (two ? 9.5 : 13.5);
        const crestSc = two ? 0.78 : 0.92;
        const nameY1 = two ? crestY + 13.2 : crestY + 20;
        const nameSvg = two
            ? fitText(cx, nameY1, lines[0], maxTextW, nameFs, 800, paper.ink) +
              fitText(cx, nameY1 + nameFs + 1.4, lines[1], maxTextW, nameFs, 800, paper.ink)
            : fitText(cx, nameY1, lines[0], maxTextW, nameFs, 800, paper.ink);

        const yearY = ly + lh - (lblShape === 'ecusson' ? 8.5 : 7.5);
        const ruleY = yearY - yearFs - 1.5;

        labelContent =
            `<rect x="${lx + 4}" y="${ly + (lblShape === 'arche' ? 13 : 4.5)}" width="${lw - 8}" height="${lh - (lblShape === 'ecusson' ? 15 : lblShape === 'arche' ? 17.5 : 9)}" rx="2" fill="none" stroke="${paper.border}" stroke-width="0.9" opacity="0.72"/>` +
            fitText(cx, ly + topPad, headerTxt, maxTextW - 6, headFs, 800, paper.sub, ' letter-spacing="0.7"') +
            crestSvg(crest, cx, crestY, paper.border, paper.accent, crestSc) +
            nameSvg +
            `<line x1="${lx + 10}" y1="${ruleY.toFixed(1)}" x2="${lx + lw - 10}" y2="${ruleY.toFixed(1)}" stroke="${paper.border}" stroke-width="0.9" opacity="0.75"/>` +
            fitText(cx, yearY, yearStr, maxTextW - 8, yearFs, 800, paper.accent, ' letter-spacing="0.5"');
    }

    const bubbles =
        fam.id === 'champagne'
            ? `<circle cx="56" cy="166" r="2" fill="${fam.wineHi}" opacity="0.72"/><circle cx="84" cy="170" r="1.6" fill="${fam.wineHi}" opacity="0.6"/><circle cx="70" cy="174" r="1.8" fill="${fam.wineHi}" opacity="0.55"/>`
            : '';

    const sparkle =
        isClassic || opts.cared || cfg.cared
            ? `<path d="M114 20 L117 27.5 L124.5 30.5 L117 33.5 L114 41 L111 33.5 L103.5 30.5 L111 27.5Z" fill="#ffd23f" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="123" cy="40" r="2" fill="#fff" opacity="0.92"/>`
            : '';

    const wPx = size === 'sm' ? 40 : size === 'md' ? 76 : size === 'xl' ? 136 : 114;
    const hPx = Math.round((wPx * 196) / 140);
    const inner =
        `<defs><clipPath id="${clipId}"><path d="${lp}"/></clipPath></defs>` +
        `<ellipse cx="70" cy="186" rx="${sh.shadowRx}" ry="5.5" fill="#000" opacity="0.18"/>` +
        `<path d="${sh.body}" fill="${glass.clear ? '#e7f0ea' : glass.fill}" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` +
        `<path d="${sh.wine}" fill="${glass.clear ? fam.wineCol : glass.shade}" opacity="${glass.clear ? 0.93 : 0.68}"/>` +
        (glass.clear ? `<path d="${sh.wine}" fill="${fam.wineHi}" opacity="0.24"/>` : `<path d="${sh.wine}" fill="${fam.wineCol}" opacity="0.35"/>`) +
        bubbles +
        `<path d="${sh.hi}" fill="${glass.hi}" opacity="${glass.clear ? 0.52 : 0.3}"/>` +
        `<ellipse cx="${nx2 + 7}" cy="${ny + 36}" rx="2.8" ry="9" transform="rotate(24 ${nx2 + 7} ${ny + 36})" fill="#fff" opacity="0.46"/>` +
        capSvg +
        `<path d="${lp}" fill="${paper.bg}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<g clip-path="url(#${clipId})">${labelContent}</g>` +
        `<path d="${sh.body}" fill="none" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` +
        sparkle;

    return `<svg class="dw-svg dw-${size}" viewBox="0 0 140 196" width="${wPx}" height="${hPx}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

// Vue gros plan « Étiquette Héraldique » sur le piédestal du Chai (ultra-lisible sur smartphone et PC)
export function domWineLabelSvg(cfg = {}, opts = {}) {
    const uid = _dwUid++;
    const fam = WINE_FAMILY_BY_ID[cfg.family] || WINE_FAMILY_BY_ID.red;
    const lblShape = LABEL_SHAPE_BY_ID[cfg.labelShape] ? cfg.labelShape : 'classique';
    const paper = LABEL_PAPER_BY_ID[cfg.paper] || LABEL_PAPER_BY_ID.creme;
    const crest = cfg.crest || 'grappe';
    const yearStr = formatWineYear(cfg.year || 1, cfg.yearFmt || 'an', cfg.customYear || '');
    const domName = String(opts.domaine || cfg.domaine || 'DOMAINE DE LA VALLÉE').trim().toUpperCase().slice(0, 24);
    const cuveeName = String(cfg.name || fam.name).trim();
    const isClassic = !!(opts.classic || cfg.classic);
    const classTxt = cfg.bottle === 'magnum' ? 'GRAND FORMAT MAGNUM' : isClassic ? 'GRAND CRU CLASSÉ' : `CUVÉE · ${fam.short.toUpperCase()}`;

    const box = { x: 14, y: 14, w: 152, h: 168 };
    const lp = labelPath(lblShape, box);
    const clipId = `dw-zoom-clip-${uid}`;
    const cx = 90;
    const maxW = 126;
    const lines = wrapLabelName(cuveeName, 15);
    const nameFs = lines.length > 1 ? 15 : 17.5;
    const nameY1 = lines.length > 1 ? 114 : 121;
    const nameSvg =
        lines.length > 1
            ? fitText(cx, nameY1, lines[0], maxW, nameFs, 800, paper.ink) +
              fitText(cx, nameY1 + 17.5, lines[1], maxW, nameFs, 800, paper.ink)
            : fitText(cx, nameY1, lines[0], maxW, nameFs, 800, paper.ink);

    const inner =
        `<defs><clipPath id="${clipId}"><path d="${lp}"/></clipPath></defs>` +
        `<ellipse cx="90" cy="187" rx="64" ry="5.5" fill="#000" opacity="0.15"/>` +
        `<path d="${lp}" fill="${paper.bg}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
        `<g clip-path="url(#${clipId})">` +
        `<rect x="22" y="${lblShape === 'arche' ? 30 : 22}" width="136" height="${lblShape === 'ecusson' ? 142 : lblShape === 'arche' ? 144 : 152}" rx="4" fill="none" stroke="${paper.border}" stroke-width="1.5" opacity="0.8"/>` +
        `<rect x="26" y="${lblShape === 'arche' ? 34 : 26}" width="128" height="${lblShape === 'ecusson' ? 134 : lblShape === 'arche' ? 136 : 144}" rx="2.5" fill="none" stroke="${paper.border}" stroke-width="0.7" opacity="0.55"/>` +
        fitText(cx, lblShape === 'arche' ? 45 : 39, domName, 118, 8.6, 800, paper.sub, ' letter-spacing="0.9"') +
        `<line x1="42" y1="${lblShape === 'arche' ? 50 : 45}" x2="138" y2="${lblShape === 'arche' ? 50 : 45}" stroke="${paper.border}" stroke-width="0.9" opacity="0.65"/>` +
        crestSvg(crest, cx, 75, paper.border, paper.accent, 1.95) +
        nameSvg +
        `<line x1="38" y1="142" x2="142" y2="142" stroke="${paper.border}" stroke-width="1.1" opacity="0.75"/>` +
        fitText(cx, 159, yearStr, 112, 16, 800, paper.accent, ' letter-spacing="0.8"') +
        fitText(cx, 172, classTxt, 116, 7.8, 800, paper.sub, ' letter-spacing="0.7"') +
        `</g>` +
        `<path d="${lp}" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;

    return `<svg class="dw-label-zoom" viewBox="0 0 180 196" width="144" height="157" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

// ---------------- Sprites Meuh des ceps sur treilles en bois, grappes perlées et terroirs ----------------
function grapeBunchSvg(x, y, col, scale = 1, tardive = false) {
    const pts = [
        [-2.8, 0], [0, 0], [2.8, 0],
        [-1.5, 2.4], [1.5, 2.4],
        [0, 4.8],
    ];
    const berries = pts
        .map(
            ([dx, dy]) =>
                `<circle cx="${dx}" cy="${dy}" r="1.95" fill="${col}" stroke="${O}" stroke-width="0.85"/>` +
                `<circle cx="${(dx - 0.55).toFixed(2)}" cy="${(dy - 0.55).toFixed(2)}" r="0.55" fill="#fff" opacity="0.55"/>`,
        )
        .join('');
    const star = tardive
        ? `<path d="M5.2 -2.5 L6 -0.8 L7.7 0 L6 0.8 L5.2 2.5 L4.4 0.8 L2.7 0 L4.4 -0.8Z" fill="#ffd23f" stroke="${O}" stroke-width="0.6"/>`
        : '';
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})">${berries}${star}</g>`;
}

// Un cep de vigne Meuh palissé (inspiré du sprite `grape` modernisé du Verger)
function meuhVineStock(x, y, { leaf, leafDark, leafHi, grapeCol, stage, planted, harvests = 0, scale = 1 }) {
    const trunkW = harvests >= 30 ? 3.8 : harvests >= 15 ? 3.1 : harvests >= 5 ? 2.6 : 2.1;
    let body =
        `<ellipse cx="0" cy="12" rx="14" ry="3.2" fill="#000" opacity="0.16"/>` +
        // Poteaux de treille en bois rond
        `<rect x="-15" y="-8" width="3.6" height="20" rx="1.6" fill="#8b5a2b" stroke="${O}" stroke-width="1.5"/>` +
        `<rect x="11.4" y="-8" width="3.6" height="20" rx="1.6" fill="#8b5a2b" stroke="${O}" stroke-width="1.5"/>` +
        `<line x1="-13" y1="-2" x2="13" y2="-2" stroke="#6b5d4d" stroke-width="1.2"/>` +
        `<line x1="-13" y1="4" x2="13" y2="4" stroke="#6b5d4d" stroke-width="1.2"/>`;

    if (!planted) {
        // Jachère : treille nue prête à replanter
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})">${body}</g>`;
    }

    // Souche noueuse & bras sur le fil
    body +=
        `<path d="M${(-trunkW / 2).toFixed(1)} 11.5 Q-1 4 0 -1 M0 1 Q-7 -2 -11 -2 M0 1 Q7 -2 11 -2" fill="none" stroke="#6b3e1f" stroke-width="${trunkW}" stroke-linecap="round"/>` +
        `<path d="M${(-trunkW / 2 - 0.6).toFixed(1)} 11.5 Q-1 4 0 -1" fill="none" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/>`;

    // Couronne de feuillage généreux style Meuh (3 lobes + ombres + reflets doux)
    const canopyScale = stage ? 1 : 0.84;
    body +=
        `<g transform="translate(0 -4) scale(${canopyScale})">` +
        `<path d="M-15 3 C-17 -4 -11 -10 -5 -9 C-2 -14 5 -14 7 -9 C13 -10 17 -4 15 3 C12 7 -12 7 -15 3Z" fill="${leafDark}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
        `<circle cx="-7.5" cy="-1.5" r="6.2" fill="${leaf}"/>` +
        `<circle cx="7.5" cy="-1.5" r="6.2" fill="${leaf}"/>` +
        `<circle cx="0" cy="-4.5" r="6.8" fill="${leaf}"/>` +
        `<ellipse cx="-5.5" cy="-5.5" rx="3.4" ry="1.8" fill="${leafHi}" opacity="0.72"/>` +
        `<ellipse cx="4.5" cy="-6" rx="3" ry="1.6" fill="${leafHi}" opacity="0.6"/>` +
        `</g>`;

    // Grappes visibles sous la treille selon le stade de maturité
    if (!stage) {
        // Jeunes bourgeons verts en maturation
        body +=
            `<circle cx="-6" cy="3.5" r="1.6" fill="#9cd95b" stroke="${O}" stroke-width="0.8"/>` +
            `<circle cx="6" cy="3.5" r="1.6" fill="#9cd95b" stroke="${O}" stroke-width="0.8"/>`;
    } else if (stage === 'precoce') {
        body += grapeBunchSvg(-6.2, 2.2, grapeCol, 0.78, false) + grapeBunchSvg(6.2, 2.2, grapeCol, 0.78, false);
    } else if (stage === 'maturite') {
        body +=
            grapeBunchSvg(-7, 1.8, grapeCol, 0.96, false) +
            grapeBunchSvg(0.5, 2.8, grapeCol, 0.88, false) +
            grapeBunchSvg(7.2, 1.8, grapeCol, 0.96, false);
    } else if (stage === 'tardive') {
        body +=
            grapeBunchSvg(-7.2, 1.6, grapeCol, 1.04, true) +
            grapeBunchSvg(0.4, 2.6, grapeCol, 0.96, false) +
            grapeBunchSvg(7.4, 1.6, grapeCol, 1.04, false);
    }

    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})">${body}</g>`;
}

function seasonLeafPalette(seasonId = 'ete', tardive = false) {
    if (tardive || seasonId === 'automne') {
        return { leaf: '#d97a28', leafDark: '#a65318', leafHi: '#f7b84b', sky: '#fce2b6', hill: '#a3c965' };
    }
    if (seasonId === 'hiver') {
        return { leaf: '#749e68', leafDark: '#4f7346', leafHi: '#a9cca0', sky: '#d4eaf7', hill: '#93c26d' };
    }
    if (seasonId === 'printemps') {
        return { leaf: '#6ec445', leafDark: '#48962a', leafHi: '#a6eb71', sky: '#bfe8fc', hill: '#95d468' };
    }
    return { leaf: '#55ab3b', leafDark: '#387d24', leafHi: '#90df64', sky: '#a9dff9', hill: '#8dcf5e' };
}

// Vignette illustrée 132 × 92 propre à chacun des 5 terroirs (affichée sur chaque carte de parcelle !)
export function vinePlotSvg(terroirId, plotState = {}, seasonId = 'ete') {
    const tr = VINE_TERROIR_BY_ID[terroirId] || VINE_TERROIRS[0];
    const unlocked = !!plotState.unlocked;
    const planted = !!(unlocked && plotState.plantedAt > 0);
    const stage = plotState.stage || null;
    const harvests = plotState.harvests || 0;
    const pal = seasonLeafPalette(seasonId, stage === 'tardive');

    let bg = `<rect width="132" height="92" rx="12" fill="${pal.sky}"/>` + `<circle cx="110" cy="17" r="9" fill="#ffe169" opacity="0.9"/>`;

    // Décor géologique distinctif des 5 terroirs
    if (terroirId === 'altitude') {
        bg +=
            `<path d="M-4 54 L24 20 L48 42 L78 12 L106 38 L136 22 V92 H-4Z" fill="#7c98b4"/>` +
            `<path d="M17 28 L24 20 L31 28 L27 26 L24 30 L21 26Z M70 21 L78 12 L86 21 L82 18 L78 23 L74 18Z" fill="#fff"/>` +
            `<path d="M0 54 Q66 44 132 52 V92 H0Z" fill="#82929e"/>` +
            `<path d="M0 61 Q66 53 132 60 V92 H0Z" fill="#9fb0bd"/>`;
    } else if (terroirId === 'volcan') {
        bg +=
            `<path d="M54 52 L78 20 L90 20 L114 52Z" fill="#5e5466"/>` +
            `<ellipse cx="84" cy="15" rx="8" ry="3.2" fill="#fff" opacity="0.6"/>` +
            `<path d="M0 52 Q66 42 132 50 V92 H0Z" fill="#6d625d"/>` +
            `<path d="M0 60 Q66 52 132 60 V92 H0Z" fill="#534946"/>`;
    } else if (terroirId === 'argile') {
        bg +=
            `<path d="M0 48 Q45 36 132 46 V92 H0Z" fill="#95cf65"/>` +
            `<path d="M0 58 Q66 50 132 58 V92 H0Z" fill="#c97e48"/>` +
            `<path d="M8 74 Q66 68 124 74" fill="none" stroke="#ab6332" stroke-width="2" stroke-linecap="round" opacity="0.55"/>`;
    } else if (terroirId === 'galets') {
        bg +=
            `<path d="M0 48 Q55 38 132 48 V92 H0Z" fill="#9bd468"/>` +
            `<path d="M0 58 Q66 51 132 58 V92 H0Z" fill="#dfbe82"/>` +
            [18, 36, 56, 78, 98, 114]
                .map((gx, k) => `<ellipse cx="${gx}" cy="${82 + (k % 2) * 3}" rx="5" ry="2.6" fill="${k % 2 ? '#c9a66b' : '#ead3a3'}" stroke="${O}" stroke-width="0.9"/>`)
                .join('');
    } else {
        // calcaire : muret en pierres sèches blanches & sol crayeux clair
        bg +=
            `<path d="M0 46 Q56 35 132 45 V92 H0Z" fill="#98d468"/>` +
            `<path d="M0 58 Q66 50 132 58 V92 H0Z" fill="#e8dec4"/>` +
            [10, 28, 46, 64, 82, 100, 118]
                .map(wx => `<rect x="${wx}" y="53" width="15" height="5.5" rx="2" fill="#f5efe0" stroke="${O}" stroke-width="1"/>`)
                .join('');
    }

    if (!unlocked) {
        // Parcelle à conquérir : piquets de bois et pancarte Meuh
        const stake =
            `<ellipse cx="66" cy="76" rx="34" ry="6" fill="#000" opacity="0.12"/>` +
            `<line x1="34" y1="76" x2="34" y2="56" stroke="#7c4d26" stroke-width="3" stroke-linecap="round"/>` +
            `<line x1="98" y1="76" x2="98" y2="56" stroke="#7c4d26" stroke-width="3" stroke-linecap="round"/>` +
            `<path d="M34 60 Q66 66 98 60" fill="none" stroke="#f5efe0" stroke-width="1.6" stroke-dasharray="4 3"/>` +
            `<rect x="46" y="42" width="40" height="16" rx="3" fill="#fff7e2" stroke="${O}" stroke-width="1.8"/>` +
            `<line x1="66" y1="58" x2="66" y2="74" stroke="${O}" stroke-width="2.2"/>` +
            `<circle cx="66" cy="50" r="3.5" fill="${tr.grapeCol}" stroke="${O}" stroke-width="1"/>`;
        return `<svg class="dw-plot-svg" viewBox="0 0 132 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${bg}${stake}</svg>`;
    }

    const stocks =
        meuhVineStock(40, 64, { ...pal, grapeCol: tr.grapeCol, stage, planted, harvests, scale: 1.02 }) +
        meuhVineStock(92, 64, { ...pal, grapeCol: tr.grapeCol, stage, planted, harvests, scale: 1.02 });

    return `<svg class="dw-plot-svg" viewBox="0 0 132 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${bg}${stocks}</svg>`;
}

// Petit arbre Meuh pour encadrer le Mas Viticole du Coteau
function sceneTree(x, y, s = 1) {
    return (
        `<g transform="translate(${x} ${y}) scale(${s})">` +
        `<ellipse cx="0" cy="2" rx="11" ry="3.2" fill="#3a6b24" opacity="0.28"/>` +
        `<path d="M-3.2 2 Q-2 -5 -1.8 -11 H1.8 Q2 -5 3.2 2Z" fill="#7c4d26" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<path d="M-12 -13 C-14 -20 -8 -26 -2 -25 C1 -30 9 -29 11 -23 C15 -21 15 -13 10 -10 C6 -8 -8 -8 -12 -13Z" fill="#468f34" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>` +
        `<circle cx="-4.5" cy="-18" r="5.6" fill="#63b548"/>` +
        `<circle cx="4.5" cy="-19" r="5.4" fill="#6ec052"/>` +
        `<ellipse cx="-3.8" cy="-22.5" rx="3.2" ry="1.8" fill="#a2e472" opacity="0.75"/>` +
        `</g>`
    );
}

// Grande scène panoramique INTERACTIVE du Coteau Viticole (chaque terrasse est cliquable et reflète l'état réel de ses ceps)
export function vignobleScene(plots = {}, seasonId = 'ete', opts = {}) {
    const pal = seasonLeafPalette(seasonId, false);
    const stages = opts.stages || {};
    const selectedId = opts.selectedId || null;

    // Mas viticole en pierre blonde au sommet du coteau
    const mas =
        `<g transform="translate(136 10)">` +
        `<ellipse cx="44" cy="44" rx="46" ry="4.5" fill="#3a6b24" opacity="0.25"/>` +
        `<rect x="10" y="18" width="68" height="25" rx="2.5" fill="#f6e7c8" stroke="${O}" stroke-width="2.2"/>` +
        `<polygon points="4,19 44,2 84,19" fill="#c44b35" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<line x1="18" y1="13" x2="70" y2="13" stroke="#e37359" stroke-width="1.4" opacity="0.65"/>` +
        `<path d="M36 43 V29 Q44 23 52 29 V43Z" fill="#6e4222" stroke="${O}" stroke-width="1.8"/>` +
        `<rect x="17" y="24" width="10" height="9" rx="1.5" fill="#cbeaf9" stroke="${O}" stroke-width="1.6"/>` +
        `<rect x="61" y="24" width="10" height="9" rx="1.5" fill="#cbeaf9" stroke="${O}" stroke-width="1.6"/>` +
        // Deux petites barriques devant le chai
        `<rect x="1" y="33" width="8" height="10" rx="2.5" fill="#a8693a" stroke="${O}" stroke-width="1.5"/>` +
        `<rect x="79" y="33" width="8" height="10" rx="2.5" fill="#a8693a" stroke="${O}" stroke-width="1.5"/>` +
        `</g>`;

    let terraces = '';
    VINE_TERROIRS.forEach((t, idx) => {
        const pl = plots[t.id] || {};
        const unlocked = !!pl.unlocked;
        const planted = !!(unlocked && pl.plantedAt > 0);
        const stage = stages[t.id] || null;
        const isSel = selectedId === t.id;
        const y = 66 + idx * 23;
        const x0 = 18 + (idx % 2) * 6;
        const x1 = 342 - (idx % 2) * 6;
        const rowPal = seasonLeafPalette(seasonId, stage === 'tardive');

        const hitCls = `dw-row-hit${isSel ? ' is-sel' : ''}${stage ? ' is-ready' : ''}${!unlocked ? ' is-locked' : ''}`;
        let rowSvg =
            // Zone tactile généreuse pour mobile & survol PC
            `<rect x="${x0 - 6}" y="${y - 16}" width="${x1 - x0 + 12}" height="23" rx="9" fill="${isSel ? 'rgba(255, 244, 198, 0.38)' : 'transparent'}" stroke="${isSel ? '#ffd23f' : 'none'}" stroke-width="${isSel ? 2 : 0}"/>`;

        if (!unlocked) {
            rowSvg +=
                `<path d="M${x0} ${y + 2} Q180 ${y - 4} ${x1} ${y + 2}" fill="none" stroke="#6c5d49" stroke-width="2.2" stroke-dasharray="5 5" opacity="0.55"/>` +
                `<rect x="122" y="${y - 11}" width="116" height="17" rx="8.5" fill="#f5ebd6" stroke="${O}" stroke-width="1.2" opacity="0.9"/>` +
                `<text x="180" y="${y + 1.4}" font-family="Nunito,sans-serif" font-size="11" font-weight="800" text-anchor="middle" fill="#6b543c">${xmlEsc(t.short)} · ${(opts.level || 0) >= t.lvl ? 'À planter' : `Niv. ${t.lvl}`}</text>`;
        } else {
            // Bande de terre du terroir + muret de pierres sèches
            rowSvg +=
                `<path d="M${x0} ${y + 3} Q180 ${y - 3} ${x1} ${y + 3}" fill="none" stroke="${O}" stroke-width="9.5" stroke-linecap="round" opacity="0.28"/>` +
                `<path d="M${x0} ${y + 2.5} Q180 ${y - 3.5} ${x1} ${y + 2.5}" fill="none" stroke="${t.col}" stroke-width="7" stroke-linecap="round"/>`;

            const count = 5;
            for (let k = 0; k < count; k++) {
                const bx = x0 + 28 + ((x1 - x0 - 56) * k) / (count - 1);
                const arch = Math.sin((k / (count - 1)) * Math.PI) * 3;
                const by = y - 5 - arch;
                rowSvg += meuhVineStock(bx, by, {
                    ...rowPal,
                    grapeCol: t.grapeCol,
                    stage,
                    planted,
                    harvests: pl.harvests || 0,
                    scale: 0.68,
                });
            }

            // Étiquette latérale discrète de la parcelle (ou pastille Prêt !)
            const badgeBg = stage === 'tardive' ? '#ffd23f' : stage ? '#76c442' : !planted ? '#d9c8a9' : '#fff6df';
            const badgeFg = stage && stage !== 'tardive' ? '#ffffff' : O;
            const badgeTxt = stage ? `${t.short} · Prêt` : !planted ? `${t.short} · Jachère` : t.short;
            rowSvg +=
                `<rect x="${x0}" y="${y - 14}" width="${stage || !planted ? 94 : 62}" height="16" rx="8" fill="${badgeBg}" stroke="${O}" stroke-width="1.2"/>` +
                `<text x="${x0 + (stage || !planted ? 47 : 31)}" y="${y - 2.4}" font-family="Nunito,sans-serif" font-size="10.5" font-weight="800" text-anchor="middle" fill="${badgeFg}">${xmlEsc(badgeTxt)}</text>`;
        }

        terraces += `<g class="${hitCls}" data-act="dwSelectPlot" data-id="${t.id}" role="button" tabindex="0" aria-label="${xmlEsc(t.name)}"><title>${xmlEsc(t.name)}</title>${rowSvg}</g>`;
    });

    return `<svg class="dw-scene dw-interactive-scene" viewBox="0 0 360 182" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Coteau interactif du vignoble">
        <rect width="360" height="182" rx="14" fill="${pal.sky}"/>
        <circle cx="316" cy="24" r="14" fill="#ffe066" opacity="0.92"/>
        <g fill="#ffffff" opacity="0.85">
            <ellipse cx="58" cy="22" rx="18" ry="5.5"/><circle cx="51" cy="18.5" r="6"/><circle cx="62" cy="17.5" r="7"/>
        </g>
        <path d="M0 54 Q90 28 180 40 Q270 28 360 52 V182 H0Z" fill="${pal.hill}" stroke="${O}" stroke-width="2"/>
        <path d="M0 78 Q180 62 360 78 V182 H0Z" fill="#7ec24f"/>
        ${sceneTree(46, 48, 0.85)}
        ${sceneTree(92, 43, 0.72)}
        ${sceneTree(268, 43, 0.72)}
        ${sceneTree(314, 49, 0.85)}
        ${mas}
        ${terraces}
    </svg>`;
}
