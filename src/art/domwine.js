// 1.200 : bouteilles, étiquettes et vignoble du Grand Domaine.
// 1.203 : tout est redessiné. Une seule fonction (labelArt) dessine l'étiquette, sur la bouteille comme en gros plan ;
// les vignes sont des rangs palissés qui changent avec la saison, l'âge et la maturité.
// Les identifiants SVG dépendent du contenu : un même dessin donne toujours le même texte, l'écran n'est pas refait pour rien.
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
// identifiant stable : même contenu, même identifiant
function uidOf(...parts) {
    let h = 5381;
    for (const c of parts.join('|')) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
    return h.toString(36);
}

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
    const clean = String(raw || '').trim().slice(0, 34);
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

// ---------------- Blasons ----------------
// a : couleur principale, b : couleur secondaire, line : contour. Dessinés dans un carré de 24 centré sur 0.
function crestInnerSvg(id, a, b, line = O) {
    const st = (w = 1.1) => `stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    if (id === 'chateau') {
        return (
            `<path d="M-10 9 V-2 H-4.6 V9Z M4.6 9 V-2 H10 V9Z" fill="${b}" ${st()}/>` +
            `<path d="M-5 9 V-5 H-3 V-3 H-1 V-5 H1 V-3 H3 V-5 H5 V9Z" fill="${b}" ${st()}/>` +
            `<path d="M-11 -2 L-7.3 -8.4 L-3.6 -2Z M3.6 -2 L7.3 -8.4 L11 -2Z" fill="${a}" ${st()}/>` +
            `<path d="M0 -5 V-11 L4.4 -9.4 L0 -7.8" fill="${a}" ${st(0.9)}/>` +
            `<path d="M-2.2 9 V4.4 Q0 1.6 2.2 4.4 V9Z" fill="${line}"/><path d="M-7.3 2 V4 M7.3 2 V4" fill="none" ${st(1.3)}/>`
        );
    }
    if (id === 'soleil') {
        let rays = '';
        for (let k = 0; k < 16; k++) {
            const t = (k * Math.PI) / 8;
            const r = k % 2 ? 8.6 : 11;
            const w = 0.17;
            const p = (ang, rad) => `${(Math.cos(ang) * rad).toFixed(1)} ${(Math.sin(ang) * rad).toFixed(1)}`;
            rays += `M${p(t - w, 5.8)} L${p(t, r)} L${p(t + w, 5.8)}Z `;
        }
        return `<path d="${rays}" fill="${a}" ${st(0.8)}/><circle r="5.6" fill="${b}" ${st()}/><circle r="3.1" fill="${a}"/>`;
    }
    if (id === 'couronne') {
        return (
            `<path d="M-9 5 L-10.6 -4.4 L-5 0 L0 -8 L5 0 L10.6 -4.4 L9 5Z" fill="${a}" ${st(1.2)}/>` +
            `<rect x="-9.2" y="4.4" width="18.4" height="4" rx="1.4" fill="${b}" ${st()}/>` +
            `<circle cx="0" cy="-8.6" r="1.9" fill="${b}" ${st(0.9)}/><circle cx="-10.6" cy="-5" r="1.6" fill="${b}" ${st(0.9)}/><circle cx="10.6" cy="-5" r="1.6" fill="${b}" ${st(0.9)}/>` +
            `<circle cx="0" cy="1.6" r="1.5" fill="${b}"/>`
        );
    }
    if (id === 'cerf') {
        const horn = 'M-2.4 -2.6 C-4 -5 -8.4 -4.6 -8.6 -10.4 M-7.9 -6.6 C-9.4 -6.4 -11 -7.4 -11.2 -9.2 M-5.2 -4.8 C-4.8 -7 -5.2 -8.4 -4.4 -10.6';
        return (
            `<g fill="none" ${st(3)}><path d="${horn}"/><path d="${horn}" transform="scale(-1 1)"/></g>` +
            `<g fill="none" stroke="${b}" stroke-width="1.5" stroke-linecap="round"><path d="${horn}"/><path d="${horn}" transform="scale(-1 1)"/></g>` +
            `<path d="M-4 -0.6 L-9 -2.2 Q-8 2 -4 2.2Z M4 -0.6 L9 -2.2 Q8 2 4 2.2Z" fill="${a}" ${st(0.9)}/>` +
            `<path d="M-4.4 -1.6 Q0 -4.6 4.4 -1.6 Q4.6 3 2.7 6.6 Q2.4 10 0 10 Q-2.4 10 -2.7 6.6 Q-4.6 3 -4.4 -1.6Z" fill="${a}" ${st()}/>` +
            `<ellipse cx="0" cy="8.2" rx="1.6" ry="1.1" fill="${line}"/><circle cx="-2.3" cy="1.8" r="0.85" fill="${line}"/><circle cx="2.3" cy="1.8" r="0.85" fill="${line}"/>`
        );
    }
    if (id === 'colline') {
        return (
            // le soleil se lève derrière deux coteaux plantés de rangs
            `<path d="M-8.6 -4.6 L-10.6 -5.8 M-5.6 -8 L-6.8 -10 M0 -9.4 V-11.6 M5.6 -8 L6.8 -10 M8.6 -4.6 L10.6 -5.8" fill="none" ${st(1.4)}/>` +
            `<circle cx="0" cy="-1.6" r="5.4" fill="${b}" ${st()}/>` +
            `<path d="M-1 9 Q1 0.4 6.4 -0.8 Q9.6 -1.2 11.4 0.8 V9Z" fill="${b}" ${st()}/>` +
            `<path d="M-11.4 9 V1.4 Q-7.6 -2.4 -2.6 0.6 Q3.4 4 6.4 9Z" fill="${a}" ${st()}/>` +
            `<path d="M-8.4 7.4 Q-8.6 3.6 -7.4 1.6 M-4.8 7.4 Q-5 4 -4.6 1.8 M-1 7.4 Q-1.2 5 -1.6 3.4" fill="none" stroke="${b}" stroke-width="1.4" stroke-linecap="round"/>` +
            `<path d="M8.6 7 Q9 4 8.6 1.8" fill="none" stroke="${a}" stroke-width="1.4" stroke-linecap="round"/>`
        );
    }
    if (id === 'etoile') {
        const pts = [];
        for (let k = 0; k < 10; k++) {
            const t = -Math.PI / 2 + (k * Math.PI) / 5;
            const r = k % 2 ? 4.5 : 11;
            pts.push([+(Math.cos(t) * r).toFixed(1), +(Math.sin(t) * r).toFixed(1)]);
        }
        const facets = pts.map((p, k) => (k % 2 ? '' : `M0 0 L${p[0]} ${p[1]} L${pts[(k + 1) % 10].join(' ')}Z`)).join(' ');
        return `<path d="M${pts.map(p => p.join(' ')).join(' L')}Z" fill="${a}" ${st()}/><path d="${facets}" fill="${b}" opacity="0.75"/>`;
    }
    // grappe par défaut : une feuille et dix grains
    const berries = [[-5.4, -2], [-1.8, -2.4], [1.8, -2.4], [5.4, -2], [-3.6, 1.2], [0, 1.2], [3.6, 1.2], [-1.8, 4.7], [1.8, 4.7], [0, 8.2]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.35" fill="${a}" ${st(0.85)}/>`)
        .join('');
    return (
        `<path d="M0 -4 Q0.4 -8.4 -2 -11" fill="none" stroke="${b}" stroke-width="1.7" stroke-linecap="round"/>` +
        berries +
        `<path d="M0.6 -5 L2 -8 L1.6 -10.8 L5 -10 L8.4 -11.4 L8.6 -8.2 L10.8 -6 L7.6 -4.6 L6 -2.8 L3.6 -4.4Z" fill="${b}" ${st(0.85)}/>`
    );
}

function crestSvg(id, cx, cy, a, b, s = 1, line = O) {
    return `<g transform="translate(${cx} ${cy}) scale(${s})">${crestInnerSvg(id, a, b, line)}</g>`;
}

// Un blason seul, pour les boutons du Chai
export function crestMiniSvg(id) {
    return `<svg class="dw-crest-ico" viewBox="-13 -13 26 26" width="34" height="34" aria-hidden="true">${crestInnerSvg(id, '#a8324a', '#dba63a')}</svg>`;
}

// ---------------- Étiquettes ----------------
// Repère de l'étiquette : 100 de large. Le bandeau est plus bas et fait le tour du verre.
const LABEL_H = { classique: 116, ecusson: 122, arche: 122, moderne: 82 };
const LABEL_PATH = {
    classique: 'M2 0 Q50 7 98 0 Q100 0 100 2 V109 Q100 111 98 111 Q50 118 2 111 Q0 111 0 109 V2 Q0 0 2 0Z',
    ecusson: 'M0 1 Q26 9 50 0 Q74 9 100 1 V72 Q99 104 50 122 Q1 104 0 72Z',
    arche: 'M0 116 V50 Q1 2 50 0 Q99 2 100 50 V116 Q50 123 0 116Z',
    moderne: 'M0 0 Q50 7 100 0 V76 Q50 83 0 76Z',
};

// Texte qui tient toujours : la police rétrécit d'abord, les lettres ne se serrent qu'en dernier recours
function fitText(x, y, str, maxW, fs, fill, extra = '', weight = 800, len = 0) {
    const own = Math.max(1, String(str || '').length);
    const n = len || own;
    const size = Math.max(fs * 0.68, Math.min(fs, maxW / (n * 0.56)));
    const squeeze = n * size * 0.56 > maxW + 0.5 ? ` textLength="${((maxW * own) / n).toFixed(1)}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<text x="${x}" y="${y}" font-family="Georgia,'Noto Serif','Times New Roman',serif" font-size="${size.toFixed(1)}" font-weight="${weight}" text-anchor="middle" fill="${fill}"${squeeze}${extra}>${xmlEsc(str)}</text>`;
}

// detail : 'zoom' (gros plan, tout écrit), 'full' (grande bouteille : nom et année), 'mid' (carte : blason et année), 'mini' (blason seul)
function labelArt(cfg, detail) {
    const shape = LABEL_SHAPE_BY_ID[cfg.labelShape] ? cfg.labelShape : 'classique';
    const paper = LABEL_PAPER_BY_ID[cfg.paper] || LABEL_PAPER_BY_ID.creme;
    const crest = cfg.crest || 'grappe';
    const fam = WINE_FAMILY_BY_ID[cfg.family] || WINE_FAMILY_BY_ID.red;
    const year = formatWineYear(cfg.year || 1, cfg.yearFmt || 'an', cfg.customYear || '');
    const dark = paper.id === 'velours';
    const line = dark ? '#120d0c' : O;
    const path = LABEL_PATH[shape];
    const H = LABEL_H[shape];
    const id = `dwl-${shape}`;
    const zoom = detail === 'zoom';
    const texts = zoom || detail === 'full';
    const lines = wrapLabelName(String(cfg.name || fam.name).trim(), 12);
    const longest = Math.max(...lines.map(l => l.length));
    const name = (y, fs, w, fill = paper.ink) =>
        lines.length > 1 ? fitText(50, y - fs * 0.48, lines[0], w, fs, fill, '', 800, longest) + fitText(50, y + fs * 0.6, lines[1], w, fs, fill, '', 800, longest) : fitText(50, y + 1, lines[0], w, fs * 1.18, fill);
    const small = cfg.bottle === 'magnum' ? 'MAGNUM' : cfg.classic ? 'GRAND CRU' : `CUVÉE · ${fam.short.toUpperCase()}`;
    const rule = (y, x0, x1) => `<path d="M${x0} ${y} H${x1}" stroke="${paper.border}" stroke-width="1.2"/>`;
    const gem = y => `<path d="M50 ${y - 2.6} L53 ${y} L50 ${y + 2.6} L47 ${y}Z" fill="${paper.accent}"/>`;
    const big = detail === 'mini' ? 3 : 2.3;

    let inside = '';
    if (shape === 'ecusson') {
        // le chef de couleur porte le blason, la pointe porte l'année
        const chiefInk = dark ? '#241e1d' : paper.bg;
        const chief = texts ? 42 : detail === 'mid' ? 70 : 78;
        inside =
            `<path d="M0 0 H100 V${chief} Q50 ${chief + 7} 0 ${chief}Z" fill="${paper.accent}"/>` +
            `<path d="M0 ${chief} Q50 ${chief + 7} 100 ${chief}" fill="none" stroke="${paper.border}" stroke-width="3"/>` +
            crestSvg(crest, 50, texts ? 24 : detail === 'mid' ? 38 : 42, chiefInk, dark ? '#8a6420' : '#f0c65a', texts ? 1.42 : detail === 'mid' ? 2.3 : 2.6, line) +
            (texts ? name(66, 14, 84) + rule(82, 24, 76) + fitText(50, zoom ? 96 : 99, year, 60, 14.5, paper.accent) + (zoom ? fitText(50, 106, small, 44, 6, paper.sub) : '') : '') +
            (detail === 'mid' ? fitText(50, 97, year, 70, 22, paper.ink) : '');
    } else if (shape === 'arche') {
        // la porte du château : le blason sous la voûte, l'année sur le seuil
        inside =
            `<path d="M6 112 V51 Q7 8 50 6 Q93 8 94 51 V112" fill="none" stroke="${paper.border}" stroke-width="1.8"/>` +
            (texts
                ? (zoom ? `<path id="${id}-arc" d="M15 54 Q17 17 50 15 Q83 17 85 54" fill="none" stroke="${paper.border}" stroke-width="0.9" stroke-dasharray="1.5 2.5"/>` : '') +
                  crestSvg(crest, 50, 35, paper.accent, paper.border, 1.6, line) +
                  name(zoom ? 71 : 74, 14.5, 80) +
                  (zoom ? fitText(50, 90.5, small, 70, 6.4, paper.sub, ' letter-spacing="0.6"') : '')
                : crestSvg(crest, 50, detail === 'mid' ? 48 : 60, paper.accent, paper.border, big, line)) +
            (detail === 'mini'
                ? ''
                : `<path d="M0 ${texts ? 94 : 82} Q50 ${texts ? 101 : 89} 100 ${texts ? 94 : 82} V124 H0Z" fill="${paper.accent}"/>` +
                  fitText(50, texts ? 113 : 111, year, 84, texts ? 14 : 23, dark ? '#241e1d' : '#fff6dc'));
    } else if (shape === 'moderne') {
        // bandeau : deux filets de couleur, le nom en grand
        inside =
            `<path d="M0 0 Q50 7 100 0 V7 Q50 14 0 7Z M0 69 Q50 76 100 69 V76 Q50 83 0 76Z" fill="${paper.accent}"/>` +
            (texts
                ? name(lines.length > 1 ? 34 : 39, lines.length > 1 ? 14.5 : 17, 90) + rule(60, 12, 28) + rule(60, 72, 88) + fitText(50, 64.5, year, 42, 11.5, paper.accent)
                : crestSvg(crest, 50, detail === 'mid' ? 30 : 41, paper.accent, paper.border, detail === 'mid' ? 1.5 : 2.3, line) + (detail === 'mid' ? fitText(50, 64, year, 84, 21, paper.ink) : ''));
    } else {
        // classique : double filet, blason, nom, année
        inside =
            `<path d="M6 6 Q50 13 94 6 V105 Q50 112 6 105Z" fill="none" stroke="${paper.border}" stroke-width="${texts ? 1.6 : 2.6}"/>` +
            (texts ? `<path d="M9.5 10 Q50 16.4 90.5 10 V101.6 Q50 108 9.5 101.6Z" fill="none" stroke="${paper.border}" stroke-width="0.7"/>` : '') +
            (texts
                ? (zoom ? fitText(50, 21.5, small, 70, 6.4, paper.sub, ' letter-spacing="0.6"') : '') +
                  crestSvg(crest, 50, zoom ? 36 : 31, paper.accent, paper.border, zoom ? 1.12 : 1.4, line) +
                  name(67, 14, 80) +
                  rule(84, 18, 43) + rule(84, 57, 82) + gem(84) +
                  fitText(50, 99.5, year, 72, 14, paper.accent)
                : crestSvg(crest, 50, detail === 'mid' ? 43 : 57, paper.accent, paper.border, big, line) + (detail === 'mid' ? fitText(50, 98, year, 78, 24, paper.ink) : ''));
    }
    const tag = (r, s) => `<g transform="translate(50 0)"><circle r="${r}" fill="${paper.bg}" stroke="${line}" stroke-width="2.6"/>${crestSvg(crest, 0, 0, paper.accent, paper.border, s, line)}</g>`;
    return {
        H,
        defs: `<clipPath id="${id}"><path d="${path}"/></clipPath>`,
        art:
            `<path d="${path}" fill="${paper.bg}"/><g clip-path="url(#${id})">${inside}` +
            // le papier tourne avec le verre
            `<path d="M86 0 H100 V124 H86 Q92 60 86 0Z" fill="#3a1f0c" opacity="${zoom ? 0.05 : 0.13}"/></g>` +
            `<path d="${path}" fill="none" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>` +
            (shape === 'moderne' && texts ? tag(15, 1.02) : ''),
    };
}

// ---------------- Bouteilles ----------------
// Repère 112 × 196, axe à x = 56. hw : demi-largeur du corps, nh : demi-largeur du col,
// top : bague, ne : fin du col, bs : début du corps, c : courbe de l'épaule, lbl : haut et largeur de l'étiquette
const CX = 56;
const BASE = 187;
const SHAPES_HD = {
    bordelaise: { hw: 34, nh: 11, top: 7, ne: 52, bs: 80, c: [62, 60], lbl: [92, 60] },
    bourguignonne: { hw: 37, nh: 11, top: 7, ne: 40, bs: 110, c: [68, 76], lbl: [104, 60] },
    champenoise: { hw: 38, nh: 12, top: 9, ne: 46, bs: 112, c: [76, 80], lbl: [106, 60] },
    alsace: { hw: 28, nh: 9.5, top: 3, ne: 30, bs: 122, c: [66, 88], lbl: [108, 50] },
    clavelin: { hw: 39, nh: 12, top: 28, ne: 66, bs: 88, c: [76, 70], lbl: [98, 64] },
    magnum: { hw: 46, nh: 14, top: 3, ne: 44, bs: 76, c: [56, 52], lbl: [88, 74] },
};

function bottlePath(s) {
    const L = CX - s.hw;
    const R = CX + s.hw;
    return (
        `M${CX - s.nh} ${s.top} H${CX + s.nh} V${s.ne} C${CX + s.nh} ${s.c[0]} ${R} ${s.c[1]} ${R} ${s.bs} V${BASE - 8} Q${R} ${BASE} ${R - 9} ${BASE}` +
        ` H${L + 9} Q${L} ${BASE} ${L} ${BASE - 8} V${s.bs} C${L} ${s.c[1]} ${CX - s.nh} ${s.c[0]} ${CX - s.nh} ${s.ne}Z`
    );
}

function sealSvg(seal, s) {
    const l = CX - s.nh;
    const r = CX + s.nh;
    const w = s.nh * 2;
    const t = s.top;
    const st = `stroke="${O}" stroke-width="2.6" stroke-linejoin="round"`;
    const len = s.ne - t;
    if (seal.wax) {
        // cire trempée : le bord coule en gouttes inégales
        const y = t + len * 0.62;
        return (
            `<path d="M${l - 2} ${t + 3} Q${l - 2} ${t - 2} ${l + 3} ${t - 2} H${r - 3} Q${r + 2} ${t - 2} ${r + 2} ${t + 3} V${y + 4} Q${r - 0.5} ${y + 13} ${r - w * 0.2} ${y + 3} Q${r - w * 0.32} ${y - 1} ${r - w * 0.4} ${y + 8} Q${CX - 1} ${y + 21} ${l + w * 0.38} ${y + 6} Q${l + w * 0.26} ${y} ${l + w * 0.16} ${y + 5} Q${l - 1} ${y + 11} ${l - 2} ${y + 3}Z" fill="${seal.col}" ${st}/>` +
            `<path d="M${r - 5} ${t + 1} V${y - 2}" stroke="${seal.dark}" stroke-width="5" stroke-linecap="round" opacity="0.75"/>` +
            `<path d="M${l + 3.5} ${t + 4} V${y - 1}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.45"/>`
        );
    }
    if (seal.foil) {
        // coiffe froissée, bouchon champignon et fil du muselet
        const y = s.ne + 10;
        return (
            `<path d="M${l - 1} ${t + 9} H${r + 1} L${r + 4.5} ${y} L${r - 1} ${y + 5} L${CX + 4} ${y + 1} L${CX} ${y + 7} L${CX - 4} ${y + 1} L${l + 1} ${y + 5} L${l - 4.5} ${y}Z" fill="${seal.col}" ${st}/>` +
            `<path d="M${CX + 3} ${t + 11} H${r - 0.5} L${r + 2.6} ${y - 1} L${r - 1.4} ${y + 2} L${CX + 5} ${y - 1}Z" fill="${seal.dark}" opacity="0.6"/>` +
            `<path d="M${l + 1} ${t + 20} H${r - 1} M${l} ${t + 30} H${r}" stroke="${seal.dark}" stroke-width="1.6"/>` +
            `<path d="M${l - 3} ${t + 9} Q${l - 5} ${t - 3} ${CX} ${t - 4} Q${r + 5} ${t - 3} ${r + 3} ${t + 9}Z" fill="${seal.col}" ${st}/>` +
            `<path d="M${CX - 5} ${t - 2.6} L${CX - 7} ${t + 8} M${CX + 5} ${t - 2.6} L${CX + 7} ${t + 8}" stroke="${seal.dark}" stroke-width="1.5"/>` +
            `<path d="M${l + 3.5} ${t + 13} L${l + 1.5} ${y - 4}" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity="0.55"/>`
        );
    }
    const y = t + len * 0.72;
    return (
        `<path d="M${l - 1} ${t} Q${l - 1} ${t - 2.5} ${l + 2} ${t - 2.5} H${r - 2} Q${r + 1} ${t - 2.5} ${r + 1} ${t} V${y} Q${CX} ${y + 4} ${l - 1} ${y}Z" fill="${seal.col}" ${st}/>` +
        `<path d="M${CX + 3} ${t - 1} H${r - 0.3} V${y - 1} Q${CX + 6} ${y + 1} ${CX + 3} ${y + 1.2}Z" fill="${seal.dark}" opacity="0.8"/>` +
        `<path d="M${l} ${t + 6.5} H${r}" stroke="${O}" stroke-width="1.7"/><path d="M${l + 0.4} ${y - 5.5} Q${CX} ${y - 2} ${r - 0.4} ${y - 5.5}" fill="none" stroke="#f2c14e" stroke-width="2.4"/>` +
        `<path d="M${l + 3.2} ${t + 10} V${y - 9}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/>`
    );
}

// Une bouteille du Domaine (size : 'sm' | 'md' | 'lg' | 'xl')
export function domWineSvg(cfg = {}, size = 'lg', opts = {}) {
    const fam = WINE_FAMILY_BY_ID[cfg.family] || WINE_FAMILY_BY_ID.red;
    const shapeId = BOTTLE_SHAPE_BY_ID[cfg.bottle] ? cfg.bottle : fam.defaultBottle || 'bordelaise';
    const s = SHAPES_HD[shapeId];
    const glass = BOTTLE_GLASS_BY_ID[cfg.glass] || BOTTLE_GLASS_BY_ID.antique;
    const seal = BOTTLE_SEAL_BY_ID[cfg.seal] || BOTTLE_SEAL_BY_ID.capsule;
    const classic = !!(opts.classic || cfg.classic);
    const cared = !!(opts.cared || cfg.cared);
    const body = bottlePath(s);
    const L = CX - s.hw;
    const R = CX + s.hw;
    const clip = `dwb-${shapeId}`;
    const level = s.ne + (s.bs - s.ne) * 0.32;
    const wineShade = `<path d="M${CX + s.hw * 0.42} 0 H112 V196 H${CX + s.hw * 0.42} Q${CX + s.hw * 0.56} 130 ${CX + s.hw * 0.42} 0Z"`;

    const inside = glass.clear
        ? `<rect width="112" height="196" fill="#eef5f1"/><path d="M0 ${level} Q${CX} ${level + 5} 112 ${level} V196 H0Z" fill="${fam.wineCol}"/>` +
          `<ellipse cx="${CX}" cy="${level + 1.5}" rx="${s.hw * 0.62}" ry="3" fill="${fam.wineHi}"/>` +
          `${wineShade} fill="#5a1c08" opacity="0.16"/><path d="${body}" fill="none" stroke="#f6fbf8" stroke-width="10" opacity="0.92"/>`
        : `<rect width="112" height="196" fill="${glass.fill}"/><rect width="112" height="${level}" fill="${glass.hi}" opacity="0.28"/>` +
          `<path d="M0 ${level} Q${CX} ${level + 5} 112 ${level} V196 H0Z" fill="${fam.wineCol}" opacity="0.2"/>${wineShade} fill="${glass.shade}" opacity="0.85"/>`;
    const bubbles =
        fam.id === 'champagne'
            ? [[-0.5, 178, 1.7], [-0.1, 181, 1.3], [0.36, 177, 1.6], [0.1, 88, 1.4], [-0.28, 94, 1.8]]
                  .map(([x, y, r]) => `<circle cx="${(CX + x * s.hw).toFixed(1)}" cy="${y}" r="${r}" fill="${fam.wineHi}" opacity="0.85"/>`)
                  .join('')
            : '';

    // l'étiquette ; le bandeau fait le tour du verre
    const detail = size === 'sm' ? 'mini' : size === 'md' ? 'mid' : 'full';
    const lab = labelArt({ ...cfg, bottle: shapeId, classic }, detail);
    const band = cfg.labelShape === 'moderne';
    const lw = band ? s.hw * 2 : s.lbl[1];
    const k = lw / 100;
    const room = BASE - 9 - s.lbl[0];
    const ly = s.lbl[0] + Math.max(0, (room - lab.H * k) / 2);
    const sy = Math.min(k, room / lab.H);
    const label = `<g transform="translate(${CX - lw / 2} ${ly.toFixed(1)}) scale(${k.toFixed(3)} ${sy.toFixed(3)})">${lab.art}</g>`;

    // soutirage de maître : une collerette au col ; grand cru : une médaille d'or
    const cy = s.ne + 1;
    const collar =
        cared && !seal.foil && size !== 'sm'
            ? `<path d="M${CX - s.nh - 0.5} ${cy} Q${CX} ${cy + 4} ${CX + s.nh + 0.5} ${cy} L${CX + s.nh + 1.5} ${cy + 7} Q${CX} ${cy + 12} ${CX - s.nh - 1.5} ${cy + 7}Z" fill="#fbf3e0" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M${CX - s.nh + 1} ${cy + 4.2} Q${CX} ${cy + 8} ${CX + s.nh - 1} ${cy + 4.2}" fill="none" stroke="#c9972c" stroke-width="1.8"/>`
            : '';
    // la médaille s'accroche au coin haut de l'étiquette : en bas, elle cachait l'année
    const mx = CX + lw / 2 - 6;
    const medal = classic
        ? `<g transform="translate(${Math.min(mx, 98).toFixed(1)} ${(ly - 4).toFixed(1)}) scale(${size === 'sm' ? 1.35 : 1})"><path d="M-5 4 L-7.5 15 L-2.5 12.5 L0 16 L2.5 12.5 L7.5 15 L5 4Z" fill="#b3283a" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><circle r="9" fill="#f5c840" stroke="${O}" stroke-width="2.2"/><circle r="6" fill="none" stroke="#b07a14" stroke-width="1.1"/><path d="M0 -4.4 L1.3 -1.4 L4.4 -1.2 L2 0.9 L2.8 4 L0 2.3 L-2.8 4 L-2 0.9 L-4.4 -1.2 L-1.3 -1.4Z" fill="#fff6cf"/></g>`
        : '';

    const hPx = size === 'sm' ? 56 : size === 'md' ? 104 : size === 'xl' ? 218 : 176;
    const wPx = Math.round((hPx * 112) / 196);
    return (
        `<svg class="dw-svg dw-svg-${size}" viewBox="0 0 112 196" width="${wPx}" height="${hPx}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<defs><clipPath id="${clip}"><path d="${body}"/></clipPath>${lab.defs}</defs>` +
        `<ellipse cx="${CX}" cy="188" rx="${s.hw + 5}" ry="5" fill="#3a2618" opacity="0.18"/>` +
        `<g clip-path="url(#${clip})">${inside}${bubbles}</g>` +
        `<path d="M${L + 7.5} ${s.bs + 4} V${BASE - 13}" stroke="${glass.hi}" stroke-width="5" stroke-linecap="round" opacity="${glass.clear ? 0.9 : 0.55}"/>` +
        `<path d="M${L + 9} ${s.bs - 5} Q${L + 11} ${s.bs - 14} ${CX - s.nh - 2} ${(s.ne + s.bs) / 2 - 2}" fill="none" stroke="${glass.hi}" stroke-width="3.6" stroke-linecap="round" opacity="${glass.clear ? 0.9 : 0.55}"/>` +
        `<path d="${body}" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
        collar +
        sealSvg(seal, s) +
        label +
        `<path d="M${L} ${s.bs} V${BASE - 8} M${R} ${s.bs} V${BASE - 8}" stroke="${O}" stroke-width="3.4"/>` +
        medal +
        `</svg>`
    );
}

// L'étiquette en gros plan
export function domWineLabelSvg(cfg = {}, opts = {}) {
    const lab = labelArt({ ...cfg, classic: opts.classic || cfg.classic }, 'zoom');
    const top = cfg.labelShape === 'moderne' ? -17 : -4;
    return (
        `<svg class="dw-label-zoom" viewBox="-5 ${top} 110 ${lab.H + 6 - top}" width="150" height="${Math.round(((lab.H + 6 - top) * 150) / 110)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<defs>${lab.defs}</defs><g transform="translate(1.5 3)" opacity="0.18"><path d="${LABEL_PATH[LABEL_SHAPE_BY_ID[cfg.labelShape] ? cfg.labelShape : 'classique']}" fill="#3a2618"/></g>${lab.art}</svg>`
    );
}

// Une étiquette réduite, pour les boutons de forme et de papier
export function labelMiniSvg(cfg = {}) {
    const lab = labelArt(cfg, 'mini');
    return `<svg class="dw-label-mini" viewBox="-4 ${(lab.H - 122) / 2 - 4} 108 131" width="40" height="48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${lab.defs}</defs>${lab.art}</svg>`;
}

// ---------------- Vignes ----------------
const LEAF = 'M0 -7 L2 -3.6 L6.4 -4.6 L5 -0.6 L7 3 L2.8 3.2 L0 7 L-2.8 3.2 L-7 3 L-5 -0.6 L-6.4 -4.6 L-2 -3.6Z';

// une grappe conique, grain par grain
function grapeBunchSvg(x, y, col, scale, { gold = false } = {}) {
    const pts = [[-3.7, 0], [0, -0.4], [3.7, 0], [-1.9, 3.1], [1.9, 3.1], [0, 6.2]];
    const berries = pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.3"/>`).join('');
    const hi = pts.map(([a, b]) => `<circle cx="${a - 0.7}" cy="${b - 0.7}" r="0.65"/>`).join('');
    return `<g transform="translate(${x} ${y}) scale(${scale})"><g fill="${col}" stroke="${O}" stroke-width="1">${berries}</g><g fill="${gold ? '#ffe9a0' : '#fff'}" opacity="0.7">${hi}</g></g>`;
}

// Un cep palissé. Pied à (0, 0), feuillage de -24 à -48. phase : ce que montre la vigne
// 'bourgeon' (après la vendange), 'fleur', 'vert' (grains verts), puis 'precoce', 'maturite', 'tardive'
export function vineStock({ pal, grapeCol, phase, harvests = 0, fine = false }) {
    const w = harvests >= 35 ? 6.4 : harvests >= 15 ? 5 : harvests >= 5 ? 3.9 : 2.8;
    const trunk = harvests >= 15 ? 'M1 0 C-5 -7 6 -12 -1 -20 Q-2 -24 0 -27' : 'M0 0 C-3 -8 3 -14 0 -26';
    const arms = 'M0 -25 Q-8 -29 -20 -27 M0 -25 Q8 -29 20 -27';
    let out =
        `<g fill="none" stroke-linecap="round"><path d="${trunk}" stroke="${O}" stroke-width="${w + 2.6}"/><path d="${arms}" stroke="${O}" stroke-width="${w * 0.6 + 2.2}"/>` +
        `<path d="${trunk}" stroke="#7d5230" stroke-width="${w}"/><path d="${arms}" stroke="#7d5230" stroke-width="${w * 0.6}"/>` +
        (harvests >= 15 ? `<path d="M0.4 -4 Q-2 -8 1 -12" stroke="#a87a4c" stroke-width="1.3"/>` : '') +
        `</g>`;
    const leaf = (x, y, r, s, col) => `<path d="${LEAF}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${col}"${fine ? ` stroke="${pal.leafDark}" stroke-width="0.9"` : ''}/>`;
    if (phase === 'bourgeon') {
        // la taille : quelques jeunes pousses sur les bras
        return out + [[-17, -32, -20], [-9, -34, 8], [0, -33, -6], [9, -35, 14], [17, -32, 24]].map(([x, y, r]) => `<path d="M${x} -27 V${y + 2}" stroke="${pal.leafDark}" stroke-width="1.6"/>${leaf(x, y, r, 0.72, pal.leafHi)}`).join('');
    }
    // la haie de feuilles, continue d'un cep à l'autre
    out +=
        `<path d="M-23 -27 Q-27 -33 -23 -38 Q-23 -45 -15 -45 Q-10 -51 -3 -47 Q4 -52 10 -47 Q19 -48 21 -41 Q27 -36 23 -28 Q18 -23 11 -26 Q5 -21 -1 -25 Q-7 -21 -12 -25 Q-19 -22 -23 -27Z" fill="${pal.leafDark}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
        [[-16, -38, -18, 1], [-5, -41, 12, 1.08], [7, -40, -10, 1.05], [17, -36, 22, 0.95]].map(([x, y, r, s]) => leaf(x, y, r, s, pal.leaf)).join('') +
        [[-10, -32, 30, 0.85], [2, -32, -24, 0.9], [13, -30, 14, 0.8]].map(([x, y, r, s]) => leaf(x, y, r, s, pal.leafHi)).join('');
    if (pal.snow) out += `<path d="M-21 -41 Q-18 -47 -13 -46 Q-9 -51 -3 -48 Q4 -53 10 -48 Q18 -49 20 -42 Q14 -45 9 -43 Q3 -47 -3 -43 Q-10 -46 -21 -41Z" fill="#fff" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>`;
    if (phase === 'fleur') {
        out += [[-14, -25], [-2, -23], [11, -25]].map(([x, y]) => `<path d="M${x - 2} ${y} h0.1 M${x + 2} ${y} h0.1 M${x} ${y + 3} h0.1 M${x} ${y - 2.6} h0.1" stroke="#fffbe2" stroke-width="3" stroke-linecap="round"/>`).join('');
    } else {
        const ripe = phase === 'precoce' || phase === 'maturite' || phase === 'tardive';
        const s = phase === 'vert' ? 0.72 : phase === 'precoce' ? 0.92 : 1.16;
        const col = ripe ? grapeCol : '#a9d468';
        const at = phase === 'maturite' || phase === 'tardive' ? [[-16, -23], [-5.4, -20], [5.8, -21], [16.4, -23]] : [[-13, -22], [0.5, -20], [13, -22]];
        out += at.map(([x, y]) => grapeBunchSvg(x, y, col, s, { gold: phase === 'tardive' })).join('');
    }
    return out;
}

function phaseOf(stage, pct) {
    if (stage) return stage;
    return pct === undefined ? 'vert' : pct < 0.2 ? 'bourgeon' : pct < 0.42 ? 'fleur' : 'vert';
}

// piquets et fils de palissage derrière un rang
export function trellis(x0, x1, y, s, posts) {
    let out = '';
    for (const h of [27, 42]) out += `<path d="M${x0} ${(y - h * s).toFixed(1)} H${x1}" stroke="#6b5d4d" stroke-width="${(1.5 * s).toFixed(2)}"/>`;
    for (let k = 0; k < posts; k++) {
        const x = x0 + ((x1 - x0) * k) / (posts - 1);
        out += `<rect x="${(x - 2.2 * s).toFixed(1)}" y="${(y - 50 * s).toFixed(1)}" width="${(4.4 * s).toFixed(1)}" height="${(52 * s).toFixed(1)}" rx="${(1.4 * s).toFixed(1)}" fill="#a87340" stroke="${O}" stroke-width="${Math.max(1, 1.8 * s).toFixed(1)}"/>`;
    }
    return out;
}

export function seasonLeafPalette(seasonId = 'ete', tardive = false) {
    if (seasonId === 'hiver') return { leaf: '#8a9f72', leafDark: '#5d7350', leafHi: '#b3bf92', sky: '#cfe6f3', far: '#b9cfd6', hill: '#dfeaec', grass: '#cfdfe0', snow: true };
    if (tardive || seasonId === 'automne') return { leaf: '#e08a2c', leafDark: '#a84a1c', leafHi: '#f8bf4e', sky: '#fbdcae', far: '#c9a578', hill: '#c8b85a', grass: '#a9a848' };
    if (seasonId === 'printemps') return { leaf: '#79c94c', leafDark: '#469430', leafHi: '#b2ec7c', sky: '#bfe8fc', far: '#9ccfb4', hill: '#a3dc74', grass: '#86cb58' };
    return { leaf: '#58ab3e', leafDark: '#34782a', leafHi: '#93d965', sky: '#a9dff9', far: '#8cc3a2', hill: '#93cf60', grass: '#78bb4c' };
}

// le sol de chaque terroir : couleur, ombre, et ce qu'on y voit
const SOIL = {
    calcaire: { top: '#efe6cd', low: '#cfc09a' },
    argile: { top: '#d08a55', low: '#a55f33' },
    galets: { top: '#dcbc85', low: '#b08d58' },
    altitude: { top: '#a9b8ab', low: '#7d9086' },
    volcan: { top: '#6a5f68', low: '#453c46' },
};
function soilMarks(id, x0, x1, y, h, step) {
    let out = '';
    let k = 0;
    for (let x = x0; x < x1; x += step, k++) {
        const yy = (y + (((k * 7) % 5) / 4) * h).toFixed(1);
        if (id === 'galets') out += `<ellipse cx="${x}" cy="${yy}" rx="4.4" ry="2.5" fill="${k % 2 ? '#c69f66' : '#f2deb4'}" stroke="${O}" stroke-width="0.9"/>`;
        else if (id === 'calcaire') out += `<path d="M${x - 3.6} ${+yy + 1.6} L${x - 1.6} ${+yy - 2} L${x + 3} ${+yy - 1.2} L${x + 3.8} ${+yy + 1.6}Z" fill="#fffdf4" stroke="${O}" stroke-width="0.9" stroke-linejoin="round"/>`;
        else if (id === 'argile') out += `<path d="M${x - 5} ${yy} q5 -2 10 0" fill="none" stroke="#a55f33" stroke-width="1.5" stroke-linecap="round"/>`;
        else if (id === 'altitude') out += k % 2 ? `<path d="M${x - 2} ${yy} l-1.4 -4 M${x} ${yy} v-5 M${x + 2} ${yy} l1.4 -4" stroke="#5d8a4c" stroke-width="1.3" stroke-linecap="round"/>` : `<path d="M${x - 4} ${+yy + 1.5} L${x - 1} ${+yy - 3} L${x + 4} ${+yy + 1.5}Z" fill="#cfd8d6" stroke="${O}" stroke-width="0.9" stroke-linejoin="round"/>`;
        else out += `<path d="M${x - 3.4} ${+yy + 1.4} L${x - 1} ${+yy - 2.4} L${x + 3} ${+yy + 1.4}Z" fill="${k % 3 ? '#3a323c' : '#d9663a'}" stroke="${O}" stroke-width="0.8" stroke-linejoin="round"/>`;
    }
    return out;
}

// le paysage derrière chaque terroir
function terroirBackdrop(id, pal) {
    const hill = `<path d="M0 50 Q46 34 92 44 T160 40 V96 H0Z" fill="${pal.hill}"/>`;
    if (id === 'altitude')
        return `<path d="M-4 58 L26 16 L50 40 L84 6 L116 38 L134 22 L166 56 V96 H-4Z" fill="#8ba5bd"/><path d="M84 6 L116 38 L134 22 L166 56 V96 H92 Z" fill="#7490ab"/><path d="M15 31 L26 16 L36 27 L31 26 L27 31 L22 27Z M71 19 L84 6 L98 20 L91 18 L85 25 L79 19Z M125 30 L134 22 L142 30 L134 29Z" fill="#fff"/><path d="M0 56 Q80 44 160 54 V96 H0Z" fill="${pal.hill}"/>`;
    if (id === 'volcan')
        return `<path d="M42 58 L76 16 Q86 12 96 16 L134 58Z" fill="#6c5c6d"/><path d="M96 16 L134 58 H92 Q100 34 88 14Z" fill="#564859"/><path d="M76 16 Q86 12 96 16 L93 21 L89 18 L85 25 L81 18Z" fill="#e8703a"/><path d="M84 10 q-7 -4 -1 -8 q8 -4 11 1 q8 1 4 6 q-6 4 -14 1Z" fill="#fff" opacity="0.75"/><path d="M0 56 Q80 46 160 55 V96 H0Z" fill="${pal.hill}"/>`;
    if (id === 'calcaire')
        return hill + `<path d="M112 40 L120 24 L134 22 L142 30 L156 29 L164 42Z" fill="#fbf6e6"/><path d="M120 24 L124 40 M134 22 L133 40 M142 30 L146 41" stroke="#d8cba8" stroke-width="1.6"/>`;
    if (id === 'argile') return hill + cypress(26, 47, 0.62) + cypress(38, 46, 0.5) + cypress(134, 43, 0.6);
    return hill + `<path d="M-4 54 Q30 40 78 50 T164 48 V96 H-4Z" fill="${pal.grass}"/>` + cypress(130, 50, 0.55);
}

const cypress = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1.6 2 V-5 H1.6 V2Z" fill="#7c4d26"/><path d="M0 -42 Q10 -20 7 -7 Q0 -1 -7 -7 Q-10 -20 0 -42Z" fill="#3f7d3a" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-1.6 -31 Q-6 -18 -3.4 -9" fill="none" stroke="#74b45a" stroke-width="2.6" stroke-linecap="round"/></g>`;

// La vignette d'une parcelle : son sol, son paysage et ses ceps en gros plan
export function vinePlotSvg(terroirId, plotState = {}, seasonId = 'ete') {
    const tr = VINE_TERROIR_BY_ID[terroirId] || VINE_TERROIRS[0];
    const planted = !!(plotState.unlocked && plotState.plantedAt > 0);
    const stage = plotState.stage || null;
    const pal = seasonLeafPalette(seasonId, stage === 'tardive');
    const soil = SOIL[tr.id];
    const wrap = body =>
        `<svg class="dw-plot-svg" viewBox="0 0 240 96" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<rect width="240" height="96" fill="${pal.sky}"/><g transform="translate(0 -7) scale(1.5 1.2)">${terroirBackdrop(tr.id, pal)}</g>` +
        `<path d="M0 68 Q120 58 240 68 V96 H0Z" fill="${soil.top}"/><path d="M0 68 Q120 58 240 68" fill="none" stroke="${O}" stroke-width="1.8"/><path d="M0 91 Q120 86 240 91 V96 H0Z" fill="${soil.low}"/>` +
        `${body}${soilMarks(tr.id, 10, 236, 89, 4, 22)}</svg>`;
    if (!plotState.unlocked) {
        return wrap(
            `<g transform="translate(40 0)"><path d="M20 84 V66 M140 84 V66 M50 82 V64 M110 82 V64" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M20 84 V66 M140 84 V66 M50 82 V64 M110 82 V64" stroke="#a87340" stroke-width="2.8" stroke-linecap="round"/>` +
                `<path d="M20 69 Q35 75 50 67 Q80 77 110 67 Q125 75 140 69" fill="none" stroke="#fff6df" stroke-width="2"/>` +
                `<path d="M80 86 V56" stroke="${O}" stroke-width="6"/><rect x="58" y="30" width="44" height="30" rx="4" fill="#c98d51" stroke="${O}" stroke-width="2.4"/><path d="M62 40 H98 M62 50 H98" stroke="#a66e38" stroke-width="1.2"/>${grapeBunchSvg(80, 40, tr.grapeCol, 1.7)}</g>`,
        );
    }
    if (!planted) return wrap(trellis(18, 222, 86, 0.92, 4) + `<path d="M44 87 q8 -3 16 0 M112 87 q8 -3 16 0 M180 87 q8 -3 16 0" fill="none" stroke="${soil.low}" stroke-width="2.4" stroke-linecap="round"/>`);
    const phase = phaseOf(stage, plotState.pct);
    const plant = vineStock({ pal, grapeCol: tr.grapeCol, phase, harvests: plotState.harvests || 0, fine: true });
    const at = [31, 75.5, 120, 164.5, 209].map(x => `<ellipse cx="${x}" cy="87" rx="15" ry="2.8" fill="#3a2618" opacity="0.2"/><g transform="translate(${x} 87) scale(0.94)">${plant}</g>`).join('');
    return wrap(trellis(8, 232, 87, 0.94, 6) + at);
}

// Le coteau entier : cinq terrasses à toucher, chacune avec son sol, ses ceps et sa pancarte
export function vignobleScene(plots = {}, seasonId = 'ete', opts = {}) {
    const pal = seasonLeafPalette(seasonId, false);
    const stages = opts.stages || {};
    const pcts = opts.pcts || {};
    const selectedId = opts.selectedId || null;
    const TOP = 84;
    const STEP = 41;
    const H = TOP + STEP * VINE_TERROIRS.length + 6;
    let defs = '';
    let terraces = '';
    let signs = '';

    VINE_TERROIRS.forEach((t, idx) => {
        const pl = plots[t.id] || {};
        const unlocked = !!pl.unlocked;
        const planted = !!(unlocked && pl.plantedAt > 0);
        const stage = stages[t.id] || null;
        const sel = selectedId === t.id;
        const soil = SOIL[t.id];
        const y = TOP + idx * STEP;
        const foot = y + STEP - 9;
        // la terrasse, tenue par un muret
        let row =
            `<path d="M0 ${y + 5} Q180 ${y - 5} 360 ${y + 5} V${y + STEP + 6} H0Z" fill="${unlocked ? soil.top : pal.grass}"/>` +
            `<path d="M0 ${y + 5} Q180 ${y - 5} 360 ${y + 5}" fill="none" stroke="${O}" stroke-width="1.8"/>` +
            `<path d="M0 ${y + STEP - 1} Q180 ${y + STEP - 11} 360 ${y + STEP - 1} V${y + STEP + 6} H0Z" fill="${unlocked ? soil.low : pal.leafDark}" opacity="${unlocked ? 1 : 0.35}"/>`;
        if (sel) row += `<path d="M2 ${y + 6.5} Q180 ${y - 3.5} 358 ${y + 6.5} V${y + STEP - 0.5} Q180 ${y + STEP - 10.5} 2 ${y + STEP - 0.5}Z" fill="none" stroke="#ffd23f" stroke-width="3.4" stroke-linejoin="round"/>`;
        if (unlocked) row += soilMarks(t.id, 112, 356, foot + 1, 3, 29);
        if (planted) {
            const tp = seasonLeafPalette(seasonId, stage === 'tardive');
            const phase = phaseOf(stage, pcts[t.id]);
            const id = `dwv-${uidOf(t.id, seasonId, phase, pl.harvests >= 35 ? 3 : pl.harvests >= 15 ? 2 : pl.harvests >= 5 ? 1 : 0)}`;
            defs += `<g id="${id}">${vineStock({ pal: tp, grapeCol: t.grapeCol, phase, harvests: pl.harvests || 0 })}</g>`;
            row += trellis(112, 350, foot - 1, 0.72, 5);
            for (let k = 0; k < 7; k++) row += `<use href="#${id}" transform="translate(${129 + k * 34} ${(foot - Math.sin(((129 + k * 34) / 360) * Math.PI) * 2).toFixed(1)}) scale(0.74)"/>`;
        } else if (unlocked) {
            row += trellis(112, 350, foot - 1, 0.72, 5);
        } else {
            row += `<path d="M118 ${foot} V${foot - 13} M196 ${foot - 2} V${foot - 15} M274 ${foot - 2} V${foot - 15} M346 ${foot} V${foot - 13}" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M118 ${foot - 10} Q157 ${foot - 4} 196 ${foot - 12} Q235 ${foot - 4} 274 ${foot - 12} Q310 ${foot - 4} 346 ${foot - 10}" fill="none" stroke="#fff6df" stroke-width="1.8"/>`;
        }

        // la pancarte, à gauche des ceps, au-dessus du voile de nuit
        const sub = !unlocked ? ((opts.level || 0) >= t.lvl ? 'À planter' : `Niveau ${t.lvl}`) : !planted ? 'Jachère' : stage ? { precoce: 'Précoce', maturite: 'Mûr', tardive: 'Tardif' }[stage] : 'En pousse';
        const bg = stage === 'tardive' ? '#ffd23f' : stage === 'maturite' ? '#7cc748' : stage === 'precoce' ? '#d3e88a' : unlocked ? '#fff3d6' : '#e6d6b6';
        const sy = y + 5;
        signs +=
            `<g pointer-events="none"><path d="M24 ${sy + 24} V${sy + 33} M82 ${sy + 24} V${sy + 33}" stroke="${O}" stroke-width="4"/>` +
            `<rect x="8" y="${sy}" width="92" height="27" rx="6" fill="${bg}" stroke="${O}" stroke-width="${sel ? 2.6 : 1.8}"/><circle cx="20" cy="${sy + 13.5}" r="5" fill="${t.grapeCol}" stroke="${O}" stroke-width="1.5"/>` +
            `<g font-family="Nunito,sans-serif" fill="${O}"><text x="30" y="${sy + 12}" font-size="11.5" font-weight="900">${xmlEsc(t.short)}</text><text x="30" y="${sy + 22.5}" font-size="9.6" font-weight="800">${sub}</text></g></g>`;
        terraces += `<g class="dw-row-hit${sel ? ' is-sel' : ''}${stage ? ' is-ready' : ''}${unlocked ? '' : ' is-locked'}" data-act="dwSelectPlot" data-id="${t.id}" role="button" tabindex="0" aria-label="${xmlEsc(`${t.name} : ${sub.toLowerCase()}`)}">${row}</g>`;
    });

    // le mas, en haut du coteau
    const mas =
        `<g stroke="${O}" stroke-width="2" stroke-linejoin="round">` +
        `<path d="M142 74 V44 H226 V74Z" fill="#f6e4c0"/><path d="M200 44 H226 V74 H200Z" fill="#e2c794" stroke="none"/><path d="M142 74 V44 H226 V74" fill="none"/>` +
        `<path d="M134 46 L148 27 H220 L234 46Z" fill="#cf5a3c"/><path d="M144 40 H224 M149 33.5 H219" stroke="#a63f29" stroke-width="1.6"/>` +
        `<path d="M226 74 V34 H250 V74Z" fill="#f6e4c0"/><path d="M222 36 L238 18 L254 36Z" fill="#cf5a3c"/>` +
        `<path d="M173 74 V60 Q183 50 193 60 V74Z" fill="#7a4a26"/><path d="M183 56 V74" stroke-width="1.4"/>` +
        `<rect x="151" y="54" width="11" height="10" rx="1.5" fill="#bfe3f2"/><rect x="205" y="54" width="11" height="10" rx="1.5" fill="#bfe3f2"/><rect x="233" y="43" width="10" height="12" rx="4.5" fill="#bfe3f2"/>` +
        `<path d="M127 75 q-3 -7 0 -14 h11 q3 7 0 14Z" fill="#b3743f"/><path d="M126 65 H139 M126 71 H139" stroke-width="1.6"/></g>` +
        (pal.snow ? `<path d="M147 28 H221 L226 35 Q214 32 204 36 Q190 31 176 36 Q160 31 142 35Z M238 18 L247 28 Q238 26 229 28Z" fill="#fff" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` : '');
    const glow = `<g class="dw-glow" fill="#ffd97a"><rect x="152" y="55" width="9" height="8" rx="1"/><rect x="206" y="55" width="9" height="8" rx="1"/><rect x="234" y="44" width="8" height="10" rx="3.6"/></g>`;

    return (
        `<svg class="dw-scene dw-interactive-scene" viewBox="0 0 360 ${H}" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Coteau du vignoble">` +
        `<defs>${defs}</defs><rect width="360" height="${H}" fill="${pal.sky}"/><circle cx="312" cy="24" r="13" fill="#ffe27a"/>` +
        `<path d="M40 27 q-9 0 -8 -7 q2 -6 9 -4 q4 -8 13 -5 q6 -3 10 4 q9 0 8 7 q-1 5 -8 5Z M266 17 q-6 0 -5 -4 q2 -4 6 -3 q4 -5 9 -2 q7 0 6 5 q-1 4 -5 4Z" fill="#fff" opacity="0.9"/>` +
        `<path d="M0 58 Q60 36 120 50 T250 44 T360 48 V90 H0Z" fill="${pal.far}"/>` +
        `<path d="M0 80 Q180 60 360 80 V${H} H0Z" fill="${pal.hill}"/>` +
        cypress(30, 72, 0.86) + cypress(48, 70, 0.68) + cypress(106, 72, 0.92) + cypress(276, 72, 0.96) + cypress(296, 73, 0.72) + cypress(338, 74, 0.86) +
        mas +
        terraces +
        `<rect class="dw-night" width="360" height="${H}" fill="#181a46" opacity="0.42" pointer-events="none"/>` +
        glow +
        signs +
        `</svg>`
    );
}
