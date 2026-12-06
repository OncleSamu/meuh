// 1.200 : Studio Bouteille & Étiquette Héraldique SVG du Grand Domaine Viticole + Scène du Vignoble.
// 0 émoji Unicode : 100 % vectoriel SVG, noms & millésimes échappés XML et auto-adaptés.
import {
    WINE_FAMILY_BY_ID,
    BOTTLE_SHAPE_BY_ID,
    BOTTLE_GLASS_BY_ID,
    BOTTLE_SEAL_BY_ID,
    LABEL_SHAPE_BY_ID,
    LABEL_PAPER_BY_ID,
    VINE_TERROIRS,
} from '../data/domwine.js';

const O = '#3a2618';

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

// Découpe un nom de cuvée sur 1 ou 2 lignes propres (sans dépasser l'étiquette)
function wrapLabelName(raw, maxChars = 14) {
    const clean = String(raw || '').trim().slice(0, 26);
    if (!clean) return ['Cuvée du Domaine'];
    if (clean.length <= maxChars) return [clean];
    const words = clean.split(/\s+/);
    let l1 = '',
        l2 = '';
    for (const w of words) {
        if (!l1) l1 = w;
        else if ((l1 + ' ' + w).length <= maxChars) l1 += ' ' + w;
        else l2 = l2 ? l2 + ' ' + w : w;
    }
    if (!l2) return [l1.slice(0, maxChars), l1.slice(maxChars, maxChars * 2)];
    return [l1.slice(0, maxChars + 2), l2.slice(0, maxChars + 2)];
}

// 7 blasons vectoriels dessinés autour de (cx, cy) dans un rayon ~9
function crestSvg(id, cx, cy, col, accent) {
    const g = `<g transform="translate(${cx} ${cy})">`;
    if (id === 'chateau') {
        return (
            g +
            `<path d="M-8 6 L-8 -2 L-5 -2 L-5 -6 L-2 -6 L-2 -2 L2 -2 L2 -6 L5 -6 L5 -2 L8 -2 L8 6Z" fill="${col}" stroke="${O}" stroke-width="0.9" stroke-linejoin="round"/>` +
            `<path d="M-5 -6 L-3.5 -9.5 L-2 -6 M2 -6 L3.5 -9.5 L5 -6" fill="${accent}" stroke="${O}" stroke-width="0.8"/>` +
            `<rect x="-2" y="1" width="4" height="5" rx="1.5" fill="${accent}"/></g>`
        );
    }
    if (id === 'soleil') {
        const rays = [0, 45, 90, 135, 180, 225, 270, 315]
            .map(a => {
                const rad = (a * Math.PI) / 180;
                return `<line x1="${(Math.cos(rad) * 4.5).toFixed(1)}" y1="${(Math.sin(rad) * 4.5).toFixed(1)}" x2="${(Math.cos(rad) * 8.2).toFixed(1)}" y2="${(Math.sin(rad) * 8.2).toFixed(1)}" stroke="${accent}" stroke-width="1.3" stroke-linecap="round"/>`;
            })
            .join('');
        return g + rays + `<circle cx="0" cy="0" r="3.8" fill="${accent}" stroke="${O}" stroke-width="0.9"/></g>`;
    }
    if (id === 'couronne') {
        return (
            g +
            `<path d="M-8 5 L-9 -3 L-4 1 L0 -6 L4 1 L9 -3 L8 5Z" fill="${accent}" stroke="${O}" stroke-width="1" stroke-linejoin="round"/>` +
            `<rect x="-8" y="4.5" width="16" height="2.4" rx="1" fill="${col}" stroke="${O}" stroke-width="0.8"/>` +
            `<circle cx="0" cy="-6.8" r="1.2" fill="${col}"/></g>`
        );
    }
    if (id === 'cerf') {
        return (
            g +
            `<path d="M-2 -2 L-6 -7 M-4 -4.5 L-7 -4 M2 -2 L6 -7 M4 -4.5 L7 -4" fill="none" stroke="${col}" stroke-width="1.2" stroke-linecap="round"/>` +
            `<path d="M-3.5 -1 L3.5 -1 L2.5 5 L0 7 L-2.5 5Z" fill="${accent}" stroke="${O}" stroke-width="0.9" stroke-linejoin="round"/>` +
            `<circle cx="-1.3" cy="1.2" r="0.7" fill="${O}"/><circle cx="1.3" cy="1.2" r="0.7" fill="${O}"/></g>`
        );
    }
    if (id === 'colline') {
        return (
            g +
            `<path d="M-9 6 Q-4 -3 2 3 Q6 -1 9 6Z" fill="${accent}" opacity="0.85" stroke="${O}" stroke-width="0.9"/>` +
            `<path d="M-7 6 Q-1 1 7 6" fill="none" stroke="${col}" stroke-width="1.1"/>` +
            `<circle cx="5" cy="-4.5" r="2.3" fill="${col}"/></g>`
        );
    }
    if (id === 'etoile') {
        return (
            g +
            `<path d="M0 -8 L2.2 -2.4 L8 -2 L3.4 1.8 L4.8 7.5 L0 4.2 L-4.8 7.5 L-3.4 1.8 L-8 -2 L-2.2 -2.4Z" fill="${accent}" stroke="${O}" stroke-width="0.9" stroke-linejoin="round"/></g>`
        );
    }
    // grappe par défaut
    const berries = [
        [0, -3], [-3, -3], [3, -3],
        [-1.6, 0], [1.6, 0], [-4.2, 0], [4.2, 0],
        [-1.6, 3], [1.6, 3], [0, 5.8],
    ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="${accent}" stroke="${O}" stroke-width="0.6"/>`)
        .join('');
    return g + `<path d="M0 -5 Q1 -8.5 4.2 -8.5" fill="none" stroke="#4d8a32" stroke-width="1.3" stroke-linecap="round"/>` + berries + '</g>';
}

// Géométrie des 6 formes de bouteille dans le repère HD 120 × 180
const SHAPES_HD = {
    bordelaise: {
        body: 'M51 12 L69 12 L69 44 Q69 52 78 57 Q89 63 89 78 L89 162 Q89 170 80 170 L40 170 Q31 170 31 162 L31 78 Q31 63 42 57 Q51 52 51 44Z',
        wine: 'M34 80 Q34 68 44 62 L76 62 Q86 68 86 80 L86 161 Q86 167 80 167 L40 167 Q34 167 34 161Z',
        neckX: [49.5, 70.5],
        neckY: 36,
        lbl: { x: 35, y: 80, w: 50, h: 68 },
        hi: 'M37 82 Q37 68 46 63 L46 158 Q37 158 37 152Z',
        shadowRx: 32,
    },
    bourguignonne: {
        body: 'M52 12 L68 12 L68 40 C68 58 92 70 92 98 L92 161 Q92 170 82 170 L38 170 Q28 170 28 161 L28 98 C28 70 52 58 52 40Z',
        wine: 'M31 100 C31 76 50 66 54 58 L66 58 C70 66 89 76 89 100 L89 160 Q89 167 82 167 L38 167 Q31 167 31 160Z',
        neckX: [50.5, 69.5],
        neckY: 35,
        lbl: { x: 33, y: 92, w: 54, h: 62 },
        hi: 'M35 102 C35 84 44 74 49 69 L49 158 Q35 158 35 150Z',
        shadowRx: 34,
    },
    champenoise: {
        body: 'M51 12 L69 12 L69 44 C69 62 93 74 93 102 L93 161 Q93 170 83 170 L37 170 Q27 170 27 161 L27 102 C27 74 51 62 51 44Z',
        wine: 'M30 104 C30 80 48 68 53 60 L67 60 C72 68 90 80 90 104 L90 160 Q90 167 83 167 L37 167 Q30 167 30 160Z',
        neckX: [49.5, 70.5],
        neckY: 44,
        lbl: { x: 33, y: 94, w: 54, h: 60 },
        hi: 'M34 104 C34 86 43 76 48 70 L48 158 Q34 158 34 150Z',
        shadowRx: 35,
    },
    alsace: {
        body: 'M54 8 L66 8 L66 44 C66 64 82 78 82 104 L82 163 Q82 170 74 170 L46 170 Q38 170 38 163 L38 104 C38 78 54 64 54 44Z',
        wine: 'M41 106 C41 84 53 72 56 60 L64 60 C67 72 79 84 79 106 L79 162 Q79 167 74 167 L46 167 Q41 167 41 162Z',
        neckX: [52.5, 67.5],
        neckY: 34,
        lbl: { x: 40, y: 90, w: 40, h: 66 },
        hi: 'M43 106 C43 88 50 78 53 70 L53 160 Q43 160 43 154Z',
        shadowRx: 25,
    },
    clavelin: {
        body: 'M51 24 L69 24 L69 54 Q69 62 82 68 Q95 74 95 92 L95 161 Q95 170 84 170 L36 170 Q25 170 25 161 L25 92 Q25 74 38 68 Q51 62 51 54Z',
        wine: 'M28 94 Q28 80 42 74 L78 74 Q92 80 92 94 L92 160 Q92 167 84 167 L36 167 Q28 167 28 160Z',
        neckX: [49.5, 70.5],
        neckY: 46,
        lbl: { x: 31, y: 88, w: 58, h: 66 },
        hi: 'M32 94 Q32 82 43 76 L43 158 Q32 158 32 150Z',
        shadowRx: 36,
    },
    magnum: {
        body: 'M48 8 L72 8 L72 40 Q72 50 86 57 Q102 65 102 84 L102 160 Q102 170 90 170 L30 170 Q18 170 18 160 L18 84 Q18 65 34 57 Q48 50 48 40Z',
        wine: 'M22 86 Q22 70 38 63 L82 63 Q98 70 98 86 L98 159 Q98 166 90 166 L30 166 Q22 166 22 159Z',
        neckX: [46.5, 73.5],
        neckY: 36,
        lbl: { x: 25, y: 78, w: 70, h: 74 },
        hi: 'M25 86 Q25 72 38 66 L38 158 Q25 158 25 150Z',
        shadowRx: 44,
    },
};

function labelPath(shape, { x, y, w, h }) {
    const r = x + w,
        b = y + h,
        cx = x + w / 2;
    if (shape === 'ecusson') {
        return `M${x} ${y + 6} Q${cx} ${y - 3} ${r} ${y + 6} L${r} ${b - 14} Q${cx} ${b + 5} ${x} ${b - 14}Z`;
    }
    if (shape === 'arche') {
        return `M${x} ${y + 14} Q${cx} ${y - 4} ${r} ${y + 14} L${r} ${b} L${x} ${b}Z`;
    }
    if (shape === 'moderne') {
        return `M${x - 1} ${y + 8} L${r + 1} ${y + 8} L${r + 1} ${b - 8} L${x - 1} ${b - 8}Z`;
    }
    return `M${x} ${y + 3} Q${x} ${y} ${x + 3} ${y} L${r - 3} ${y} Q${r} ${y} ${r} ${y + 3} L${r} ${b - 3} Q${r} ${b} ${r - 3} ${b} L${x + 3} ${b} Q${x} ${b} ${x} ${b - 3}Z`;
}

// Rendu principal d'une bouteille du Domaine (size: 'sm' | 'md' | 'lg' | 'xl')
export function domWineSvg(cfg = {}, size = 'lg', opts = {}) {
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
    const domName = String(opts.domaine || cfg.domaine || 'DOMAINE DE LA VALLÉE').trim().toUpperCase().slice(0, 22);
    const cuveeName = String(cfg.name || fam.name).trim();
    const classTxt = opts.className || cfg.className || (cfg.bottle === 'magnum' ? 'MAGNUM' : 'CRU DU DOMAINE');

    const [nx1, nx2] = sh.neckX;
    const topY = shapeId === 'clavelin' ? 22 : shapeId === 'alsace' || shapeId === 'magnum' ? 6 : 10;
    const ny = sh.neckY;

    // Fermeture : capsule, cire coulée ou coiffe champagne
    let capSvg = '';
    if (seal.wax) {
        const w = nx2 - nx1;
        capSvg =
            `<path d="M${nx1 - 1} ${topY} L${nx2 + 1} ${topY} L${nx2 + 1} ${ny + 2} Q${nx2 - 2} ${ny + 10} ${nx2 - w * 0.25} ${ny + 3} Q${nx1 + w * 0.55} ${ny + 13} ${nx1 + w * 0.35} ${ny + 4} Q${nx1 + w * 0.12} ${ny + 9} ${nx1 - 1} ${ny + 2}Z" fill="${seal.col}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
            `<path d="M${nx1 + 2} ${topY + 4} L${nx1 + 5} ${topY + 4} L${nx1 + 5} ${ny - 2} L${nx1 + 2} ${ny - 2}Z" fill="#fff" opacity="0.28"/>`;
    } else if (seal.foil) {
        capSvg =
            `<path d="M${nx1 - 1.5} ${topY} L${nx2 + 1.5} ${topY} L${nx2 + 3} ${ny + 10} Q60 ${ny + 17} ${nx1 - 3} ${ny + 10}Z" fill="${seal.col}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
            `<line x1="${nx1}" y1="${topY + 9}" x2="${nx2}" y2="${topY + 9}" stroke="${seal.dark}" stroke-width="1.4"/>` +
            `<line x1="${nx1 - 1}" y1="${topY + 18}" x2="${nx2 + 1}" y2="${topY + 18}" stroke="${seal.dark}" stroke-width="1.4"/>` +
            `<circle cx="60" cy="${ny + 6}" r="3.4" fill="${seal.dark}" opacity="0.5"/>`;
    } else {
        capSvg =
            `<rect x="${nx1 - 1}" y="${topY}" width="${nx2 - nx1 + 2}" height="${ny - topY}" rx="2.5" fill="${seal.col}" stroke="${O}" stroke-width="2.2"/>` +
            `<line x1="${nx1}" y1="${topY + 7}" x2="${nx2}" y2="${topY + 7}" stroke="${seal.dark}" stroke-width="1.6"/>` +
            `<line x1="${nx1 + 1}" y1="${ny - 4}" x2="${nx2 - 1}" y2="${ny - 4}" stroke="#f2c95a" stroke-width="1.4"/>`;
    }

    // Étiquette & textes
    const lp = labelPath(lblShape, sh.lbl);
    const lx = sh.lbl.x,
        ly = sh.lbl.y,
        lw = sh.lbl.w,
        lh = sh.lbl.h,
        cx = lx + lw / 2;

    let labelContent = '';
    if (mini) {
        // Version miniature ultra-lisible : blason + bandeau + année lisible
        labelContent =
            crestSvg(crest, cx, ly + lh * 0.34, paper.border, paper.accent) +
            `<line x1="${lx + 8}" y1="${ly + lh * 0.6}" x2="${lx + lw - 8}" y2="${ly + lh * 0.6}" stroke="${paper.border}" stroke-width="1.4"/>` +
            `<text x="${cx}" y="${ly + lh * 0.84}" font-family="Georgia,serif" font-size="${lw >= 58 ? 13 : 11.5}" font-weight="700" text-anchor="middle" fill="${paper.ink}">${xmlEsc(yearStr.replace(/^AN /, ''))}</text>`;
    } else {
        const lines = wrapLabelName(cuveeName, lw >= 64 ? 16 : lw <= 42 ? 11 : 13);
        const nameFs = lines.length > 1 ? (lw <= 42 ? 5.8 : 6.8) : lw >= 64 ? 9 : lw <= 42 ? 6.8 : 7.8;
        const domFs = lw <= 42 ? 3.8 : 4.4;
        const yearFs = lw >= 64 ? 10.5 : lw <= 42 ? 8 : 9;
        const subFs = lw <= 42 ? 3.7 : 4.2;

        const nameY1 = lines.length > 1 ? ly + lh * 0.56 : ly + lh * 0.61;
        const nameSvg =
            lines.length > 1
                ? `<text x="${cx}" y="${nameY1}" font-family="Georgia,serif" font-size="${nameFs}" font-weight="700" text-anchor="middle" fill="${paper.ink}">${xmlEsc(lines[0])}</text>` +
                  `<text x="${cx}" y="${nameY1 + nameFs + 1.4}" font-family="Georgia,serif" font-size="${nameFs}" font-weight="700" text-anchor="middle" fill="${paper.ink}">${xmlEsc(lines[1])}</text>`
                : `<text x="${cx}" y="${nameY1}" font-family="Georgia,serif" font-size="${nameFs}" font-weight="700" text-anchor="middle" fill="${paper.ink}">${xmlEsc(lines[0])}</text>`;

        labelContent =
            // filet doré décoratif
            `<rect x="${lx + 3.5}" y="${ly + (lblShape === 'arche' ? 14 : 4)}" width="${lw - 7}" height="${lh - (lblShape === 'ecusson' ? 16 : lblShape === 'arche' ? 18 : 8)}" rx="1.5" fill="none" stroke="${paper.border}" stroke-width="0.7" opacity="0.65"/>` +
            // nom du domaine en haut
            `<text x="${cx}" y="${ly + (lblShape === 'arche' ? 13 : 11)}" font-family="Georgia,serif" font-size="${domFs}" font-weight="700" letter-spacing="0.4" text-anchor="middle" fill="${paper.sub}">${xmlEsc(domName)}</text>` +
            // blason central
            crestSvg(crest, cx, ly + lh * 0.34, paper.border, paper.accent) +
            // nom de la cuvée (1 ou 2 lignes)
            nameSvg +
            // année / millésime
            `<text x="${cx}" y="${ly + lh * 0.84}" font-family="Georgia,serif" font-size="${yearFs}" font-weight="700" letter-spacing="0.5" text-anchor="middle" fill="${paper.accent}">${xmlEsc(yearStr)}</text>` +
            // mention de classement
            `<text x="${cx}" y="${ly + lh * 0.94}" font-family="Georgia,serif" font-size="${subFs}" font-weight="700" letter-spacing="0.4" text-anchor="middle" fill="${paper.sub}">${xmlEsc(classTxt.toUpperCase().slice(0, 18))}</text>`;
    }

    // Bulles discrètes si champagne sur verre clair/émeraude
    const bubbles =
        fam.id === 'champagne'
            ? `<circle cx="48" cy="154" r="1.8" fill="${fam.wineHi}" opacity="0.65"/><circle cx="72" cy="158" r="1.4" fill="${fam.wineHi}" opacity="0.55"/><circle cx="60" cy="162" r="1.5" fill="${fam.wineHi}" opacity="0.5"/>`
            : '';

    // Étoile de prestige si Grand Cru / Classique / Soigné
    const sparkle =
        opts.classic || cfg.classic || opts.cared || cfg.cared
            ? `<path d="M96 20 L98.5 26.5 L105 29 L98.5 31.5 L96 38 L93.5 31.5 L87 29 L93.5 26.5Z" fill="#ffd23f" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="104" cy="37" r="1.8" fill="#fff" opacity="0.9"/>`
            : '';

    const wPx = size === 'sm' ? 38 : size === 'md' ? 68 : size === 'xl' ? 148 : 112;
    const hPx = Math.round(wPx * 1.5);
    const inner =
        `<ellipse cx="60" cy="172" rx="${sh.shadowRx}" ry="5" fill="#000" opacity="0.18"/>` +
        `<path d="${sh.body}" fill="${glass.clear ? '#e6efe9' : glass.fill}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="${sh.wine}" fill="${glass.clear ? fam.wineCol : glass.shade}" opacity="${glass.clear ? 0.92 : 0.65}"/>` +
        (glass.clear ? `<path d="${sh.wine}" fill="${fam.wineHi}" opacity="0.22"/>` : `<path d="${sh.wine}" fill="${fam.wineCol}" opacity="0.32"/>`) +
        bubbles +
        `<path d="${sh.hi}" fill="${glass.hi}" opacity="${glass.clear ? 0.5 : 0.28}"/>` +
        `<ellipse cx="${nx2 + 6}" cy="${ny + 36}" rx="2.4" ry="8" transform="rotate(24 ${nx2 + 6} ${ny + 36})" fill="#fff" opacity="0.45"/>` +
        capSvg +
        `<path d="${lp}" fill="${paper.bg}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
        labelContent +
        `<path d="${sh.body}" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
        sparkle;

    return `<svg class="dw-svg dw-${size}" viewBox="0 0 120 180" width="${wPx}" height="${hPx}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

// Scène panoramique SVG du Coteau du Domaine (évolue selon les parcelles débloquées & saison)
export function vignobleScene(plots = {}, seasonId = 'ete') {
    const sky =
        seasonId === 'automne'
            ? '#f3cfa0'
            : seasonId === 'hiver'
              ? '#c9dff0'
              : seasonId === 'printemps'
                ? '#a8dff7'
                : '#8cd3f5';
    const leaf =
        seasonId === 'automne'
            ? '#c96f28'
            : seasonId === 'hiver'
              ? '#7a6450'
              : seasonId === 'printemps'
                ? '#78c448'
                : '#4e9634';
    const leafHi =
        seasonId === 'automne'
            ? '#e8a23a'
            : seasonId === 'hiver'
              ? '#9a846e'
              : '#94db5c';

    let rows = '';
    VINE_TERROIRS.forEach((t, idx) => {
        const pl = plots[t.id];
        const unlocked = !!(pl && pl.unlocked);
        const y = 62 + idx * 11;
        const x0 = 16 + idx * 8;
        const x1 = 304 - idx * 8;
        if (!unlocked) {
            rows += `<path d="M${x0} ${y} Q160 ${y - 6} ${x1} ${y}" fill="none" stroke="#8a7c68" stroke-width="2" stroke-dasharray="4 5" opacity="0.45"/>`;
        } else {
            rows += `<path d="M${x0} ${y} Q160 ${y - 7} ${x1} ${y}" fill="none" stroke="${t.col}" stroke-width="6" stroke-linecap="round" opacity="0.65"/>`;
            for (let k = 0; k < 7; k++) {
                const bx = x0 + 18 + ((x1 - x0 - 36) * k) / 6;
                const by = y - 4 - Math.sin((k / 6) * Math.PI) * 5;
                rows +=
                    `<line x1="${bx.toFixed(1)}" y1="${(by + 5).toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(by - 3).toFixed(1)}" stroke="#6e4a2a" stroke-width="1.8"/>` +
                    `<ellipse cx="${bx.toFixed(1)}" cy="${(by - 4).toFixed(1)}" rx="7.5" ry="4.6" fill="${leaf}" stroke="${O}" stroke-width="1.2"/>` +
                    `<ellipse cx="${(bx - 2).toFixed(1)}" cy="${(by - 5.2).toFixed(1)}" rx="3" ry="1.6" fill="${leafHi}" opacity="0.6"/>` +
                    `<circle cx="${(bx + 1.5).toFixed(1)}" cy="${(by - 1.5).toFixed(1)}" r="2" fill="${t.grapeCol}" stroke="${O}" stroke-width="0.6"/>`;
            }
        }
    });

    return `<svg class="dw-scene" viewBox="0 0 320 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="120" rx="14" fill="${sky}"/>
        <circle cx="274" cy="24" r="14" fill="#ffe066" opacity="0.9"/>
        <path d="M0 64 Q80 34 168 48 Q245 32 320 56 L320 120 L0 120Z" fill="#7cb856" stroke="${O}" stroke-width="2"/>
        <path d="M0 78 Q160 54 320 78 L320 120 L0 120Z" fill="#639c42"/>
        <!-- petit chai du domaine sur la crête -->
        <g transform="translate(132 18)">
            <rect x="4" y="16" width="48" height="22" rx="2" fill="#f2e2c2" stroke="${O}" stroke-width="2"/>
            <polygon points="0,18 28,2 56,18" fill="#b44232" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
            <rect x="22" y="24" width="12" height="14" rx="5" fill="#7a4a2a" stroke="${O}" stroke-width="1.6"/>
            <rect x="9" y="22" width="7" height="7" rx="1" fill="#8fd0f7" stroke="${O}" stroke-width="1.4"/>
            <rect x="40" y="22" width="7" height="7" rx="1" fill="#8fd0f7" stroke="${O}" stroke-width="1.4"/>
        </g>
        ${rows}
    </svg>`;
}
