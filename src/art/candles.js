// 1.236 : les bougies (six moules, trois mèches, couches qui fondent, flamme) et la lanterne du champ.
import { WAXES } from '../data/candles.js';

const O = '#3a2618';
const rgb = hex => {
    const n = parseInt(String(hex).slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const blend = (a, b, t) => {
    const x = rgb(a),
        y = rgb(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

// chaque moule : sa silhouette, le haut et le bas de la cire, ses détails (dessous et dessus la cire)
const flower = (() => {
    const p = [];
    for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k - Math.PI / 2,
            b = a + Math.PI / 3;
        const at = (r, t) => `${(32 + Math.cos(t) * r).toFixed(1)} ${(35 + Math.sin(t) * r).toFixed(1)}`;
        p.push(`${k ? 'L' : 'M'}${at(12, a - Math.PI / 6)} C${at(25, a - 0.42)} ${at(25, a + 0.42)} ${at(12, b - Math.PI / 6)}`);
    }
    return p.join(' ') + 'Z';
})();
const SHAPES = {
    pilier: { d: 'M20 18 H44 V56 Q32 60 20 56 Z', top: 18, bottom: 58, over: '<path d="M24 22 V55" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".32"/>' },
    pot: {
        d: 'M21 15 H43 V52 H21 Z',
        top: 15,
        bottom: 41,
        fixed: `<path d="M17 42 H47 L44 57 Q32 60 20 57 Z" fill="#c9713d" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 38 H49 V44 H15 Z" fill="#dd8a52" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M21 48 L22.5 55" stroke="#f0b184" stroke-width="2.4" stroke-linecap="round"/><path d="M18 41 H30" stroke="#f0b184" stroke-width="1.6" stroke-linecap="round"/>`,
        over: '<path d="M25 19 V36" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".32"/>',
    },
    ruche: {
        d: 'M32 15 C40 15 42 20 43 25 C47 27 47 31 46 34 C49 37 49 41 47.5 44 C50 48 49 54 46 57 H18 C15 54 14 48 16.5 44 C15 41 15 37 18 34 C17 31 17 27 21 25 C22 20 24 15 32 15 Z',
        top: 15,
        bottom: 57,
        over: `<path d="M22 26 Q32 30 42 26 M19 35 Q32 39.5 45 35 M17.5 45 Q32 50 46.5 45" fill="none" stroke="${O}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/><path d="M27.5 57 V54 A4.5 4.5 0 0 1 36.5 54 V57 Z" fill="${O}"/><path d="M24 21 Q22 27 21 32" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".35"/>`,
    },
    etoile: {
        d: 'M32 13 L38.5 26.5 L53 28.5 L42.5 39 L45.5 55 Q46 58 43 57 L32 51 L21 57 Q18 58 18.5 55 L21.5 39 L11 28.5 L25.5 26.5 Z',
        low: 0.16,
        top: 13,
        bottom: 57,
        over: '<path d="M32 19 L36 28 L32 39 Z M50 30 L41 38 L32 39 Z M43 54 L38 42 L32 39 Z" fill="#fff" opacity=".2"/><path d="M27 28 L18 29.5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>',
    },
    fleur: {
        low: 0.34, // la fleur garde toujours un peu de pied
        d: flower,
        top: 15,
        bottom: 56,
        over: `<path d="M32 27 V18 M39 31 L46.5 26.5 M39 39 L46.5 43.5 M32 43 V52 M25 39 L17.5 43.5 M25 31 L17.5 26.5" stroke="${O}" stroke-width="1.3" stroke-linecap="round" opacity=".28"/><circle cx="32" cy="35" r="6.5" fill="#ffe08a" stroke="${O}" stroke-width="1.8"/><circle cx="30" cy="33" r="1.7" fill="#fff" opacity=".8"/>`,
    },
    vache: {
        // une vache assise, de face
        d: 'M23 17 Q32 13 41 17 L43 19.5 Q50 17 52 20.5 Q51 26 43.5 26 Q43 32 40.5 35 Q48 40 47.5 50 Q47.5 57 42 57 H22 Q16.5 57 16.5 50 Q16 40 23.5 35 Q21 32 20.5 26 Q13 26 12 20.5 Q14 17 21 19.5 Z',
        top: 15,
        bottom: 57,
        over: `<path d="M36 17 Q42 17.5 41.5 24 Q36.5 25 35.5 21 Z" fill="${O}" opacity=".72"/><path d="M18.5 45 Q24 43 25 48 Q24 53 18 51.5 Z M41 39 Q46 41 46.5 46 Q41 46 40 42.5 Z" fill="${O}" opacity=".72"/><ellipse cx="32" cy="30.5" rx="8" ry="5.2" fill="#f7b9b4" stroke="${O}" stroke-width="1.7"/><circle cx="29.3" cy="30.5" r="1.1" fill="${O}"/><circle cx="34.7" cy="30.5" r="1.1" fill="${O}"/><circle cx="27" cy="22.5" r="1.7" fill="${O}"/><circle cx="37" cy="22.5" r="1.7" fill="${O}"/><path d="M27.5 57 V52 M36.5 57 V52" stroke="${O}" stroke-width="1.7" stroke-linecap="round"/>`,
    },
};
const WICK_LOOK = {
    coton: { w: 2, col: '#6b4a2f', h: 6, flame: 1 },
    lin: { w: 3, col: '#a58a5c', h: 5, flame: 0.8 },
    chanvre: { w: 2.6, col: '#7d5a2c', h: 7, flame: 1.25 },
};

// le même dessin donne toujours les mêmes identifiants : l'écran ne se redessine pas pour rien
const idOf = s => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return 'cd' + h.toString(36);
};

export function flame(x, y, size = 1, col = '#f2b830') {
    const s = v => (v * size).toFixed(1);
    const path = k => `M${x} ${(y - 15 * size * k).toFixed(1)} C${(x + 2 * size * k).toFixed(1)} ${(y - 10 * size * k).toFixed(1)} ${(x + 5.5 * size * k).toFixed(1)} ${(y - 7 * size * k).toFixed(1)} ${(x + 5 * size * k).toFixed(1)} ${(y - 3 * size * k).toFixed(1)} C${(x + 4 * size * k).toFixed(1)} ${(y + 1.5 * size * k).toFixed(1)} ${(x - 4 * size * k).toFixed(1)} ${(y + 1.5 * size * k).toFixed(1)} ${(x - 5 * size * k).toFixed(1)} ${(y - 3 * size * k).toFixed(1)} C${(x - 5.5 * size * k).toFixed(1)} ${(y - 7 * size * k).toFixed(1)} ${(x - 2 * size * k).toFixed(1)} ${(y - 10 * size * k).toFixed(1)} ${x} ${(y - 15 * size * k).toFixed(1)}Z`;
    return `<g class="cd-flame"><path d="${path(1)}" fill="${blend(col, '#ff9d2e', 0.55)}" stroke="${O}" stroke-width="${s(1.5)}" stroke-linejoin="round"/><path d="${path(0.6)}" fill="#ffe27a"/><path d="${path(0.3)}" fill="#fffbe0"/></g>`;
}

// c : { mould, wax, wick, layers: [{ col }], joints } ; left : la part de cire qui reste ; lit : la couleur de la flamme
export function candleInner(c, { left = 1, lit = null } = {}) {
    const S = SHAPES[c.mould] || SHAPES.pilier,
        W = WICK_LOOK[c.wick] || WICK_LOOK.coton,
        wax = (WAXES[c.wax] || WAXES.abeille).col;
    const n = c.layers.length,
        H = S.bottom - S.top,
        low = S.low || 0.08,
        x = low + (1 - low) * Math.max(0, Math.min(1, left)),
        y = +(S.top + H * (1 - x)).toFixed(1);
    const id = idOf(JSON.stringify([c.mould, c.wax, c.wick, c.layers.map(l => l.col), c.joints, y, lit]));
    const cols = c.layers.map(l => blend(l.col, wax, 0.28));
    const yk = k => +(S.top + (H * k) / n).toFixed(1);
    let bands = cols.map((col, k) => `<rect x="8" y="${k ? yk(k) : 0}" width="48" height="${(k === n - 1 ? 64 : yk(k + 1)) - (k ? yk(k) : 0)}" fill="${col}"/>`).join('');
    for (let k = 1; k < n; k++) {
        const j = (c.joints || [])[k - 1],
            b = yk(k);
        if (j === 'mix')
            bands += `<rect x="8" y="${b - 5}" width="48" height="10" fill="${blend(cols[k - 1], cols[k], 0.5)}"/><path d="M8 ${b - 5} q4 5 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 V${b - 8} H8Z" fill="${cols[k - 1]}"/><path d="M8 ${b + 5} q4 -5 8 0 t8 0 t8 0 t8 0 t8 0 t8 0 V${b + 8} H8Z" fill="${cols[k]}"/>`;
        else if (j === 'line') bands += `<path d="M8 ${b} H56" stroke="${O}" stroke-width="1.4" stroke-dasharray="5 2" opacity=".55"/>`;
        else bands += `<path d="M8 ${b} H56" stroke="#fff" stroke-width="1" opacity=".4"/>`;
    }
    const melted = x < 0.995;
    const pool = melted ? `<path d="M8 ${y} Q32 ${y + 3} 56 ${y} V${y + 4.6} Q32 ${y + 7} 8 ${y + 4.6}Z" fill="#fff" opacity=".42"/><path d="M8 ${y} Q32 ${y + 3} 56 ${y}" fill="none" stroke="${O}" stroke-width="2.2"/>` : '';
    const wy = melted ? y + 1.5 : y;
    return `<defs><clipPath id="${id}"><path d="${S.d}"/></clipPath><clipPath id="${id}b"><rect x="0" y="${melted ? y : 0}" width="64" height="64"/></clipPath></defs>
        <ellipse cx="32" cy="59" rx="17" ry="2.6" fill="rgba(58,38,24,0.18)"/>
        <path d="M32 ${wy + 1} V${wy - W.h}" stroke="${lit ? O : W.col}" stroke-width="${W.w}" stroke-linecap="round"/>
        <g clip-path="url(#${id}b)"><g clip-path="url(#${id})">${bands}<rect x="44" y="0" width="12" height="64" fill="${O}" opacity=".1"/>${S.over}</g><path d="${S.d}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/></g>
        <g clip-path="url(#${id})">${pool}</g>${S.fixed || ''}
        ${lit ? flame(32, wy - W.h + 3, W.flame, lit) : ''}`;
}
export const candleSvg = (c, o) => `<svg viewBox="0 ${o && o.lit ? '-10 64 74' : '0 64 64'}" aria-hidden="true">${candleInner(c, o)}</svg>`;

// la lanterne accrochée à la clôture : vide, ou avec la vraie bougie à l'intérieur
export function lanternSvg(c = null, o = {}) {
    const lit = !!(c && o.lit);
    return `<svg viewBox="0 0 48 62" aria-hidden="true">
        <path d="M24 9 V3 H37" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="24" cy="9.5" r="3.2" fill="none" stroke="${O}" stroke-width="2.2"/>
        <path d="M11 21 L18 12.5 H30 L37 21 Z" fill="#7a5638" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M17 17 L20 14.5" stroke="#b98a5e" stroke-width="2" stroke-linecap="round"/>
        <rect x="9.5" y="21" width="29" height="33" rx="3" fill="${lit ? '#ffe9a8' : '#dcecee'}" stroke="${O}" stroke-width="2.4"/>
        ${lit ? '<ellipse class="cd-glow" cx="24" cy="33" rx="12.5" ry="11" fill="#fff6cf"/>' : ''}
        ${c ? `<svg x="8" y="${lit ? 16.5 : 21}" width="32" height="${lit ? 37 : 32}" viewBox="0 ${lit ? '-10 64 74' : '0 64 64'}">${candleInner(c, o)}</svg>` : `<ellipse cx="24" cy="50" rx="7" ry="2" fill="#b7c6c4"/><path d="M24 50 V46.5" stroke="${O}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>`}
        <path d="M14 25 V38" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
        <path d="M24 21 V21" stroke="${O}"/>
        <rect x="7" y="53" width="34" height="6.5" rx="2.5" fill="#7a5638" stroke="${O}" stroke-width="2.4"/>
        <path d="M11 55.5 H20" stroke="#b98a5e" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
}

export const bougieIcon = () =>
    candleInner({ mould: 'pilier', wax: 'abeille', wick: 'coton', layers: [{ col: '#e3a6c6' }, { col: '#f2b830' }], joints: ['net'] }, { left: 0.82, lit: '#f2b830' });

// l'enseigne de l'atelier : un flacon et une bougie côte à côte
export const senteursIcon = flacon => `<g transform="translate(-6 5) scale(.82)">${flacon}</g><g transform="translate(23 13) scale(.7)">${candleInner({ mould: 'pilier', wax: 'abeille', wick: 'coton', layers: [{ col: '#e3a6c6' }, { col: '#f2b830' }], joints: ['net'] }, { lit: '#f2b830' })}</g>`;
