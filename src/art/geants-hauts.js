// Les hauts : tournesol, maïs, asperge, artichaut et rhubarbe. Ils montent plus qu'ils ne s'étalent, et le vent les fait pencher.
// Coupés, on garde ce qui se mange : la fleur et ses graines, l'épi, la pointe, la tête ou les tiges.
import { C, E, F, FE, L, P } from './kit.js';
import { RANK_SKIN, glitter, mix, n1, parasol, slug, smooth, straw } from './geants-kit.js';
import { bigLeaf } from './geants-choux.js';

// skin par âge : clair, foncé, détail ; leaf : clair, foncé
export const TALLS = {
    sunflower: {
        leaf: ['#5cae48', '#3a8a36'],
        skin: [
            ['#f4e27a', '#d8b83c', '#8a9a3c'],
            ['#ffd62e', '#f59a18', '#8a4a20'],
            ['#ffc21c', '#e27c10', '#5a2c14'],
        ],
    },
    corn: {
        leaf: ['#62b84a', '#3c9038'],
        skin: [
            ['#f8f2b8', '#dccf74', '#c8b85a'],
            ['#ffdc42', '#eaa41c', '#c47e10'],
            ['#ffc42a', '#d8860e', '#a4600a'],
        ],
    },
    asparagus: {
        leaf: ['#74b84e', '#468e3a'],
        skin: [
            ['#c4e894', '#90c464', '#c8a4d4'],
            ['#86cc58', '#4e9a3c', '#7a4a8c'],
            ['#6cb048', '#3a7e34', '#5c3472'],
        ],
    },
    artichoke: {
        leaf: ['#8ab89a', '#5c9074'],
        skin: [
            ['#b8dca0', '#82b474', '#c0a0d0'],
            ['#80b870', '#4a8a50', '#8a5aa0'],
            ['#6a9c62', '#38704a', '#6c3c86'],
        ],
    },
    rhubarb: {
        leaf: ['#58ae44', '#338234'],
        skin: [
            ['#f0a0a0', '#d06c78', '#c4e08c'],
            ['#ee4a62', '#b81c3c', '#f49aa4'],
            ['#d42e4a', '#8e1230', '#ee8090'],
        ],
    },
};

const g = (x, y, rot, art, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})${s === 1 ? '' : ` scale(${s})`}">${art}</g>`;

// ---------------- ce qui se mange ----------------
// la fleur du tournesol : deux rangs de pétales et un cœur de graines en spirale
function sunHead(r, [hi, lo, dark], { closed = false, eaten = 0, sepal = '#5a9a40' } = {}) {
    const petal = (a, l, b, col) => `<g transform="rotate(${n1(a)})">${P(`M${n1(-b * 0.6)} ${n1(-r * 0.5)} C${n1(-b * 1.2)} ${n1(-l * 0.76)} ${n1(-b * 0.5)} ${n1(-l * 0.95)} 0 ${n1(-l)} C${n1(b * 0.5)} ${n1(-l * 0.95)} ${n1(b * 1.2)} ${n1(-l * 0.76)} ${n1(b * 0.6)} ${n1(-r * 0.5)}Z`, col, 1.9)}</g>`;
    const n = r > 34 ? 18 : 14;
    let out = '';
    if (closed) {
        // encore en bouton
        for (let i = 0; i < n; i++) out += petal((360 / n) * i + 9, r * 0.84, r * 0.14, hi);
        for (let i = 0; i < 9; i++) out += petal(40 * i, r * 0.78, r * 0.2, i % 2 ? sepal : mix(sepal, '#ffffff', 0.18));
        return out + C(0, 0, n1(r * 0.42), mix(sepal, hi, 0.4), 2);
    }
    for (let i = 0; i < n; i++) out += petal((360 / n) * (i + 0.5), r, r * 0.17, lo);
    for (let i = 0; i < n; i++) out += petal((360 / n) * i, r * 0.9, r * 0.17, i % 3 ? hi : mix(hi, '#ffffff', 0.22));
    out += C(0, 0, n1(r * 0.56), dark, 2.1) + C(0, 0, n1(r * 0.38), mix(dark, '#000000', 0.22), 0);
    const seeds = r > 24 ? Math.round(Math.min(90, r * 1.7)) : 16;
    for (let i = 1; i < seeds; i++) {
        const d = r * 0.51 * Math.sqrt(i / seeds),
            a = i * 2.39996;
        const x = Math.sin(a) * d,
            y = -Math.cos(a) * d;
        // les graines déjà prises laissent le cœur à nu
        const gone = eaten > 0 && i / seeds > 1 - eaten * 0.92;
        out += gone ? FE(n1(x), n1(y), n1(0.7 + r * 0.02), n1(0.7 + r * 0.02), '#f2dca4', 1) : FE(n1(x), n1(y), n1(0.6 + r * 0.013), n1(0.9 + r * 0.02), mix(dark, '#f0c070', 0.55), 1, (a * 180) / Math.PI);
    }
    return out;
}
// l'épi : des grains en rangs, tenus par ses feuilles
function cornEar(l, [hi, lo, line], husk, { eaten = 0, silk = true } = {}) {
    const b = l * 0.21;
    const half = t => b * Math.pow(Math.sin(Math.PI * Math.min(0.5, 0.18 + t * 0.55)), 0.6) * (t > 0.6 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.6) / 0.4, 2.2))) : 1);
    const ts = Array.from({ length: 12 }, (_, i) => 1 - Math.pow(1 - i / 11, 1.5));
    const side = s => ts.map(t => [half(t) * s, -l * t]);
    const shape = `M${n1(-half(0))} 0 ${smooth(side(-1))} ${smooth(side(1).reverse())}Z`;
    let out = '';
    if (silk) out += L([-0.7, -0.2, 0.3, 0.8].map(s => `M${n1(s * b * 0.3)} ${n1(-l * 0.96)} Q${n1(s * b * 0.6)} ${n1(-l * 1.08)} ${n1(s * b * 1.4)} ${n1(-l * (1.1 - Math.abs(s) * 0.05))}`).join(' '), 1.8, '#c8963a');
    out += P(shape, hi, 0);
    const rows = l > 60 ? 15 : l > 34 ? 10 : 7,
        cols = l > 34 ? 5 : 4;
    const grid = [];
    for (let i = 1; i < rows; i++) {
        const t = i / rows,
            h = half(t);
        grid.push(`M${n1(-h)} ${n1(-l * t)} Q0 ${n1(-l * t + b * 0.22)} ${n1(h)} ${n1(-l * t)}`);
    }
    for (let i = 1; i < cols; i++) {
        const s = Math.sin(((i / cols) * 2 - 1) * 1.25) / Math.sin(1.25);
        const q = side(s);
        grid.push(`M${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}`);
    }
    out += L(grid.join(' '), l > 60 ? 1.5 : 1.1, line);
    const cut = 1 - eaten * 0.62;
    if (eaten > 0) {
        // les rangs mangés, depuis la pointe
        const top = ts.filter(t => t > cut);
        const pts = [[-half(cut), -l * cut], ...top.map(t => [-half(t) * 0.9, -l * t]), ...top.map(t => [half(t) * 0.9, -l * t]).reverse(), [half(cut), -l * cut]];
        out += P(`M${n1(pts[0][0])} ${n1(pts[0][1])} ${smooth(pts)}Z`, '#f6ecc8', 0);
        for (let i = 0; i < 14; i++) {
            const t = cut + (0.94 - cut) * ((i * 0.618) % 1);
            out += FE(n1(half(t) * 0.75 * [-0.7, 0, 0.7, -0.35, 0.4][i % 5]), n1(-l * t), n1(l * 0.012 + 0.5), n1(l * 0.009 + 0.4), '#c9b27c', 1);
        }
    }
    const right = side(1),
        inner = side(0.45);
    out += F(`M${n1(inner[0][0])} 0 ${smooth(inner)} ${smooth([...right].reverse())}Z`, '#3a2618', 0.14);
    out += P(shape, 'none', 2.1);
    const leaf = (s, h, w, c) => P(`M0 ${n1(l * 0.07)} C${n1(s * w * 0.9)} ${n1(l * 0.05)} ${n1(s * w * 1.35)} ${n1(-h * 0.5)} ${n1(s * w * 1.2)} ${n1(-h)} C${n1(s * w * 0.7)} ${n1(-h * 0.72)} ${n1(s * w * 0.2)} ${n1(-h * 0.42)} ${n1(-s * w * 0.18)} ${n1(-l * 0.02)}Z`, c, 2) + L(`M${n1(s * w * 0.2)} ${n1(l * 0.02)} Q${n1(s * w * 0.95)} ${n1(-h * 0.3)} ${n1(s * w * 1.08)} ${n1(-h * 0.78)}`, 1.3, mix(c, '#f4fbdc', 0.5));
    return out + leaf(-1, l * 0.62, b * 1.18, husk[0]) + leaf(1, l * 0.5, b * 1.22, husk[1]) + P(`M${n1(-b * 0.28)} ${n1(l * 0.02)} L${n1(b * 0.28)} ${n1(l * 0.02)} L${n1(b * 0.22)} ${n1(l * 0.12)} L${n1(-b * 0.22)} ${n1(l * 0.12)}Z`, husk[1], 1.9);
}
// la pointe d'asperge et ses écailles
function spear(l, b, [hi, lo, tip], { eaten = 0 } = {}) {
    const low = -l * eaten * 0.6;
    let out = P(`M${n1(-b)} ${n1(low)} L${n1(-b * 0.94)} ${n1(-l * 0.7)} C${n1(-b * 1.2)} ${n1(-l * 0.82)} ${n1(-b * 0.6)} ${n1(-l * 0.95)} 0 ${n1(-l)} C${n1(b * 0.6)} ${n1(-l * 0.95)} ${n1(b * 1.2)} ${n1(-l * 0.82)} ${n1(b * 0.94)} ${n1(-l * 0.7)} L${n1(b)} ${n1(low)} Q0 ${n1(low + b * 0.5)} ${n1(-b)} ${n1(low)}Z`, hi, 2.1);
    out += F(`M${n1(b * 0.3)} ${n1(low + b * 0.2)} L${n1(b * 0.3)} ${n1(-l * 0.9)} Q${n1(b * 1.05)} ${n1(-l * 0.86)} ${n1(b * 0.9)} ${n1(-l * 0.7)} L${n1(b * 0.92)} ${n1(low)}Z`, lo, 0.55);
    const scale = (x, y, s, c) => P(`M${n1(x - b * 0.42 * s)} ${n1(y)} Q${n1(x - b * 0.4 * s)} ${n1(y - b * 0.9 * s)} ${n1(x)} ${n1(y - b * 1.5 * s)} Q${n1(x + b * 0.4 * s)} ${n1(y - b * 0.9 * s)} ${n1(x + b * 0.42 * s)} ${n1(y)} Q${n1(x)} ${n1(y + b * 0.3 * s)} ${n1(x - b * 0.42 * s)} ${n1(y)}Z`, c, 1.5);
    [
        [-0.3, 0.2],
        [0.36, 0.34],
        [-0.36, 0.48],
        [0.28, 0.6],
    ]
        .filter(([, t]) => t > eaten * 0.6 + 0.08)
        .forEach(([x, t]) => (out += scale(b * x, -l * t, 0.9, mix(lo, tip, 0.45))));
    // le bourgeon : des écailles serrées
    [
        [0, 0.9, 0.72],
        [-0.46, 0.83, 0.8],
        [0.46, 0.83, 0.8],
        [0, 0.78, 0.95],
        [-0.5, 0.72, 0.8],
        [0.5, 0.72, 0.8],
    ].forEach(([x, t, s], i) => (out += scale(b * x, -l * t, s, i % 2 ? tip : mix(tip, hi, 0.4))));
    if (eaten > 0) out += E(0, n1(low), n1(b), n1(b * 0.42), '#eef8d0', 0, 2) + FE(0, n1(low), n1(b * 0.55), n1(b * 0.2), '#c4e098', 1);
    return out + FE(n1(-b * 0.52), n1((low - l * 0.62) / 2), n1(0.8 + b * 0.1), n1(l * 0.1), '#fff', 0.45);
}
// la tête d'artichaut : des écailles qui se recouvrent
function chokeHead(r, [hi, lo, tip], { eaten = 0 } = {}) {
    let out = E(0, 0, n1(r * 0.93), n1(r), lo, 0, 2.1);
    const rows = r > 22 ? 5 : 4;
    for (let k = 0; k < rows; k++) {
        const v = -0.5 + (1.24 * k) / (rows - 1),
            n = [2, 3, 4, 3, 2][rows === 5 ? k : k + 1],
            wide = Math.sqrt(Math.max(0.12, 1 - v * v * 0.8)) * 0.92;
        const s = (r * wide * 1.24) / n;
        const list = Array.from({ length: n }, (_, i) => (n === 1 ? 0 : (i / (n - 1)) * 2 - 1)).sort((a, b) => Math.abs(b) - Math.abs(a));
        for (const u of list) {
            const x = u * (r * wide - s * 0.56),
                y = r * v + r * 0.2,
                h = r * 0.74;
            const c = mix(hi, lo, Math.min(1, Math.max(0, 0.28 + u * 0.4)));
            out += g(x, y, u * 14, P(`M${n1(-s * 0.72)} 0 C${n1(-s * 0.86)} ${n1(-h * 0.5)} ${n1(-s * 0.36)} ${n1(-h * 0.84)} 0 ${n1(-h)} C${n1(s * 0.36)} ${n1(-h * 0.84)} ${n1(s * 0.86)} ${n1(-h * 0.5)} ${n1(s * 0.72)} 0 Q0 ${n1(h * 0.24)} ${n1(-s * 0.72)} 0Z`, c, 1.9) + F(`M${n1(-s * 0.26)} ${n1(-h * 0.8)} Q0 ${n1(-h * 0.62)} ${n1(s * 0.26)} ${n1(-h * 0.8)} Q${n1(s * 0.1)} ${n1(-h * 0.92)} 0 ${n1(-h * 0.96)} Q${n1(-s * 0.1)} ${n1(-h * 0.92)} ${n1(-s * 0.26)} ${n1(-h * 0.8)}Z`, tip, 0.9) + L(`M0 ${n1(-h * 0.1)} L0 ${n1(-h * 0.5)}`, 1.1, mix(c, '#f4fbdc', 0.4)));
        }
    }
    if (eaten > 0) {
        const a = r * (0.3 + eaten * 0.36);
        out += E(n1(r * 0.08), n1(r * 0.12), n1(a), n1(a * 1.1), '#f2f6cc', 0, 2.1) + FE(n1(r * 0.08), n1(r * 0.32), n1(a * 0.62), n1(a * 0.42), '#d4e29a', 1) + L([-0.4, -0.13, 0.13, 0.4].map(s => `M${n1(r * 0.08 + a * s)} ${n1(r * 0.12)} L${n1(r * 0.08 + a * s * 1.1)} ${n1(r * 0.12 - a * 0.62)}`).join(' '), 1.5, '#c49ad0');
    }
    return out;
}
// une tige de rhubarbe et sa grande feuille
const stalk = (l, b, [hi, , mark], leafArt) =>
    P(`M${n1(-b)} 0 L${n1(-b * 0.7)} ${n1(-l)} L${n1(b * 0.7)} ${n1(-l)} L${n1(b)} 0 Q0 ${n1(b * 0.6)} ${n1(-b)} 0Z`, hi, 2.1) + L(`M${n1(-b * 0.36)} ${n1(-l * 0.05)} L${n1(-b * 0.26)} ${n1(-l * 0.94)} M${n1(b * 0.3)} ${n1(-l * 0.05)} L${n1(b * 0.22)} ${n1(-l * 0.94)}`, 1.4, mark) + leafArt;

/** Un légume haut ; mêmes réglages que les autres Géants, et le tuteur en plus parmi les outils. */
export function tallArt({ sp, w = 1, h = 1, fill = 1, age = 1, sign = '', scar = false, tool = '', rank = 0, cut = false, eaten = 0 }) {
    const W = w * 64,
        H = h * 64,
        S = TALLS[sp],
        big = Math.min(w, h),
        base = H - 7,
        cx = W / 2;
    const k = 0.5 + 0.5 * fill;
    const dull = c => (sign === 'soleil' ? mix(c, '#cdb48c', 0.42) : c);
    const [s0, s1, s2] = S.skin[age];
    const skin = (rank ? [...RANK_SKIN[rank], mix(RANK_SKIN[rank][1], '#3a2618', 0.3)] : [s0, s1, s2]).map(dull);
    const tint = c => (rank ? mix(c, RANK_SKIN[rank][1], 0.75) : sign === 'faim' ? mix(c, '#efd048', 0.75) : sign === 'soif' ? mix(c, '#8d8f4a', 0.55) : dull(age ? c : mix(c, '#c0e47c', 0.35)));
    const leafHi = tint(S.leaf[0]),
        leafLo = tint(S.leaf[1]);
    const limp = sign === 'soif',
        opt = { dry: sign === 'soleil' ? 1 : 0, holes: sign === 'limaces' ? 1 : 0, ruffle: 0.05 };
    const stemCol = rank ? leafLo : dull(age ? mix(S.leaf[0], '#cfe08a', 0.25) : '#a4d070');

    if (cut) {
        const u = Math.min(W, H);
        let art = '';
        if (sp === 'sunflower') art = g(cx, base - u * 0.44, 0, sunHead(u * 0.43, skin, { eaten }));
        else if (sp === 'corn') art = g(cx - u * 0.08, base - u * 0.08, 12, cornEar(u * 0.78, skin, [leafHi, leafLo], { eaten }));
        else if (sp === 'asparagus') art = g(cx - u * 0.17, base - 2, 16, g(0, u * 0.5 * eaten, 0, spear(u * 0.86, u * 0.105, skin, { eaten })));
        else if (sp === 'artichoke') {
            const b = u * 0.075;
            art = P(`M${n1(cx - b)} ${n1(base - u * 0.22)} L${n1(cx - b)} ${n1(base - 1)} Q${n1(cx)} ${n1(base + 2)} ${n1(cx + b)} ${n1(base - 1)} L${n1(cx + b)} ${n1(base - u * 0.22)}Z`, leafHi, 2.1) + g(cx, base - u * 0.5, 0, chokeHead(u * 0.37, skin, { eaten }));
        } else {
            // une brassée de tiges : il en reste moins à chaque plat
            const all = [-20, 20, -10, 10, 0],
                left = Math.max(1, Math.ceil(5 * (1 - eaten)));
            art = all
                .slice(5 - left)
                .map((r, i) => g(cx + r * u * 0.007, base - 1, r, stalk(u * 0.56, u * 0.062, i % 2 ? [mix(skin[0], skin[1], 0.4), skin[1], skin[2]] : skin, bigLeaf(0, -u * 0.53, u * 0.3, u * 0.14, r * 0.5, i % 2 ? leafHi : leafLo, opt))))
                .join('');
        }
        const shine = rank ? glitter(rank, x => cx + u * 0.36 * x, base - u * 0.44, u * 0.4, u * 0.4) : '';
        return FE(n1(cx), n1(base), n1(u * 0.32), n1(3 + big), '#000', 0.22) + art + shine;
    }

    // sur le champ : la hauteur suit la place, et dépasse un peu en haut
    const ht = (base - 4) * (h > w ? 1 : 1.04) * (0.42 + 0.58 * fill),
        rw = (W / 2 - 3) * k,
        gy = base - 3 - big;
    const thick = 2.6 + Math.min(ht * 0.022, 3.4) + big;
    let plant = '';
    const stem = (l, b = thick) => P(`M${n1(-b)} 0 L${n1(-b * 0.7)} ${n1(-l)} L${n1(b * 0.7)} ${n1(-l)} L${n1(b)} 0Z`, stemCol, 2.1) + F(`M${n1(b * 0.2)} 0 L${n1(b * 0.14)} ${n1(-l)} L${n1(b * 0.68)} ${n1(-l)} L${n1(b * 0.95)} 0Z`, '#2c5a24', 0.25);
    const pair = (y, l, fat, a, i = 0) => {
        const r = limp ? 104 : a;
        return bigLeaf(0, y, l, l * fat, -r, i % 2 ? leafHi : leafLo, opt) + bigLeaf(0, y, l, l * fat, r, i % 2 ? leafLo : leafHi, opt);
    };
    const extra = (y, l, fat) => (sign === 'tiges' ? [-38, 34, -74, 70, 10].map((a, i) => bigLeaf(0, y - (i % 3) * l * 0.34, l, l * fat, a, i % 2 ? leafHi : leafLo, opt)).join('') : '');
    if (sp === 'sunflower') {
        const r = Math.min(rw * 0.86, ht * 0.27),
            l = ht - r * 0.96;
        const n = h > w ? 4 : 2 + (big > 1);
        // les feuilles s'ouvrent de part et d'autre, la tige reste visible
        for (let i = 0; i < n; i++) plant += pair(-l * (0.13 + (0.62 * i) / n), Math.min(rw * 0.96, ht * 0.44) * (1 - i * 0.1), 0.27, 70 - i * 5, i);
        plant += stem(l);
        plant += extra(-l * 0.2, Math.min(rw * 0.9, ht * 0.34), 0.36);
        plant += g(0, -l, limp ? 24 : age === 2 ? 5 : 0, g(0, limp ? r * 0.2 : 0, 0, sunHead(r, skin, { closed: age === 0, sepal: leafLo })));
    } else if (sp === 'corn') {
        const l = ht * 0.86;
        // de longues feuilles qui s'arquent
        const blade = (y, s, len, c) => {
            const d = limp ? 0.62 : 0.12,
                x1 = s * len,
                y1 = y - len * (0.34 - d);
            return P(`M0 ${n1(y + 3)} C${n1(s * len * 0.3)} ${n1(y - len * 0.62)} ${n1(s * len * 0.7)} ${n1(y - len * 0.7)} ${n1(x1)} ${n1(y1)} C${n1(s * len * 0.7)} ${n1(y - len * 0.42)} ${n1(s * len * 0.36)} ${n1(y - len * 0.26)} 0 ${n1(y - len * 0.16)}Z`, c, 2) + L(`M${n1(s * 2)} ${n1(y - len * 0.08)} Q${n1(s * len * 0.42)} ${n1(y - len * 0.52)} ${n1(s * len * 0.86)} ${n1(y1 - len * 0.08)}`, 1.3, mix(c, '#f4fbdc', 0.5)) + (opt.dry ? F(`M${n1(x1)} ${n1(y1)} L${n1(s * len * 0.72)} ${n1(y - len * 0.64)} L${n1(s * len * 0.7)} ${n1(y - len * 0.45)}Z`, '#b98d5a', 1) : '') + (opt.holes ? C(n1(s * len * 0.42), n1(y - len * 0.44), n1(1.3 + len * 0.025), '#5b3719', 1) + C(n1(s * len * 0.66), n1(y - len * 0.52), n1(1.1 + len * 0.02), '#5b3719', 1) : '');
        };
        plant += L([-0.9, -0.45, 0, 0.45, 0.9].map(s => `M0 ${n1(-l * 0.94)} Q${n1(s * ht * 0.05)} ${n1(-l * 1.06)} ${n1(s * ht * 0.11)} ${n1(-ht * (1.03 - Math.abs(s) * 0.06))}`).join(' '), 4.2) + L([-0.9, -0.45, 0, 0.45, 0.9].map(s => `M0 ${n1(-l * 0.94)} Q${n1(s * ht * 0.05)} ${n1(-l * 1.06)} ${n1(s * ht * 0.11)} ${n1(-ht * (1.03 - Math.abs(s) * 0.06))}`).join(' '), 2, '#e0b84a');
        const n = h > w ? 5 : 3 + (big > 1),
            len = Math.min(rw * 0.98, ht * 0.44);
        const blades = Array.from({ length: n }, (_, i) => blade(-l * (0.1 + (0.78 * i) / n), i % 2 ? 1 : -1, len * (1 - i * 0.07), i % 2 ? leafHi : leafLo) + blade(-l * (0.14 + (0.78 * i) / n), i % 2 ? -1 : 1, len * (0.94 - i * 0.07), i % 2 ? leafLo : leafHi));
        plant += blades.join('') + stem(l);
        const el = ht * (big > 1 ? 0.42 : h > w ? 0.34 : 0.42) * (age ? 1 : 0.6);
        plant += g(-thick * 0.4, -l * 0.34, -17, cornEar(el, skin, [leafHi, leafLo]));
        if (big > 1 || h > w) plant += g(thick * 0.6, -l * (h > w ? 0.56 : 0.44), 21, cornEar(el * 0.82, skin, [leafHi, leafLo]));
        if (sign === 'tiges') plant += [0.12, 0.34, 0.5].map((t, i) => blade(-l * t, i % 2 ? 1 : -1, len * 0.86, i % 2 ? leafLo : leafHi) + blade(-l * (t + 0.06), i % 2 ? -1 : 1, len * 0.7, leafHi)).join('');
    } else if (sp === 'asparagus') {
        // des turions serrés ; le feuillage est une fougère légère, derrière
        const fern = (a, l, c) => g(0, -4, limp ? a * 1.5 : a, L(`M0 0 L0 ${n1(-l)}`, 3.4) + L(Array.from({ length: 7 }, (_, i) => `M0 ${n1(-l * (0.28 + i * 0.1))} l${n1(-l * 0.17 * (1 - i * 0.09))} ${n1(-l * 0.11)} M0 ${n1(-l * (0.28 + i * 0.1))} l${n1(l * 0.17 * (1 - i * 0.09))} ${n1(-l * 0.11)}`).join(' '), 4) + L(`M0 0 L0 ${n1(-l)} ` + Array.from({ length: 7 }, (_, i) => `M0 ${n1(-l * (0.28 + i * 0.1))} l${n1(-l * 0.17 * (1 - i * 0.09))} ${n1(-l * 0.11)} M0 ${n1(-l * (0.28 + i * 0.1))} l${n1(l * 0.17 * (1 - i * 0.09))} ${n1(-l * 0.11)}`).join(' '), 1.9, opt.dry ? '#c09a5e' : c) + (opt.holes ? C(0, n1(-l * 0.5), 2, '#5b3719', 1) + C(n1(l * 0.08), n1(-l * 0.72), 1.7, '#5b3719', 1) : ''));
        const fl = Math.min(ht * 0.72, rw * 1.6);
        plant += (sign === 'tiges' ? [-62, 62, -44, 44, -28, 28] : [-48, 48, -30, 30]).map((a, i) => fern(a, fl * (i < 2 ? 0.86 : 1), i % 2 ? leafHi : leafLo)).join('');
        const b = Math.min(rw * 0.2, ht * 0.1),
            list = [
                [-0.62, 0.52, 0.74],
                [0.62, 0.6, 0.74],
                [-0.32, 0.74, 0.88],
                [0.33, 0.68, 0.88],
                [0, 1, 1.12],
            ];
        plant += list.map(([x, t, s]) => g(rw * x * 0.95, 0, x * 7 + (limp ? x * 14 : 0), spear(ht * t, b * s, skin))).join('');
        if (sign === 'tiges') plant += fern(-14, fl * 0.7, leafHi) + fern(20, fl * 0.62, leafLo);
    } else if (sp === 'artichoke') {
        const r = Math.min(rw * 0.62, ht * 0.27),
            l = ht - r * 1.1,
            ll = Math.min(rw * 1.02, ht * 0.46);
        const rough = { ...opt, ruffle: 0.2 };
        const leaves = [-78, 78, -52, 52, -28, 28].map((a, i) => bigLeaf(0, -2 - ll * 0.16 * Math.abs(Math.sin((a * Math.PI) / 180)), ll * (limp ? 0.86 : 1), ll * 0.24, limp ? a * 1.24 : a, i % 2 ? leafHi : leafLo, rough)).join('');
        plant += leaves;
        if (big > 1 || h > w) {
            // deux têtes plus petites, sur les côtés
            const q = r * 0.52;
            for (const s of [-1, 1]) plant += L(`M0 ${n1(-l * 0.34)} Q${n1(s * rw * 0.42)} ${n1(-l * 0.46)} ${n1(s * rw * 0.62)} ${n1(-l * 0.66)}`, thick * 1.5 + 2.4) + L(`M0 ${n1(-l * 0.34)} Q${n1(s * rw * 0.42)} ${n1(-l * 0.46)} ${n1(s * rw * 0.62)} ${n1(-l * 0.66)}`, thick * 1.5 - 1.6, stemCol) + g(s * rw * 0.64, -l * 0.7 - q * 0.6, s * 12, chokeHead(q, skin));
        }
        plant += stem(l, thick * 1.25);
        plant += [-64, 62].map((a, i) => bigLeaf(0, -l * 0.12, ll * 0.62, ll * 0.16, limp ? a * 1.6 : a, i ? leafLo : leafHi, rough)).join('') + extra(-l * 0.2, ll * 0.72, 0.24);
        plant += g(0, -l - r * 0.06, limp ? 10 : 0, chokeHead(r, skin));
    } else {
        const rots = big > 1 || w > 1 ? [-46, 46, -26, 26, -9, 10] : [-40, 40, -20, 20, 0];
        const b = Math.min(rw * 0.12, ht * 0.05) + 1.2;
        plant += rots
            .map((a, i) => {
                const r = limp ? a * 1.35 + Math.sign(a) * 8 : a,
                    q = (Math.abs(r) * Math.PI) / 180;
                const l = 1 / Math.hypot(Math.sin(q) / (rw * 0.84), Math.cos(q) / ht);
                return g(a * rw * 0.004, 0, r, stalk(l * 0.62, b, i % 2 ? [mix(skin[0], skin[1], 0.35), skin[1], skin[2]] : skin, bigLeaf(0, -l * 0.56, l * 0.46, Math.min(l * 0.24, rw * 0.36), limp ? a * 0.9 : a * 0.12, i % 2 ? leafHi : leafLo, opt)));
            })
            .join('');
        plant += extra(-ht * 0.14, ht * 0.4, 0.4);
    }
    // le vent fait pencher toute la plante ; mal soutenue, elle garde ce pli
    const lean = sign === 'vent' ? 15 : scar ? 8 : 0;
    const drawn = g(cx - (lean ? rw * 0.16 : 0), gy, lean, plant);

    const wet = sign === 'humide',
        soil = wet ? '#4a2a18' : limp || sign === 'soleil' ? '#9a6a40' : '#6e4326',
        mw = Math.min(rw * 0.84, ht * 0.5),
        mh = 5 + big * 3;
    const mound = P(`M${n1(cx - mw)} ${n1(base + 2)} Q${n1(cx - mw * 0.6)} ${n1(base - mh)} ${n1(cx)} ${n1(base - mh)} T${n1(cx + mw)} ${n1(base + 2)} Q${n1(cx)} ${n1(base + 5)} ${n1(cx - mw)} ${n1(base + 2)}Z`, soil, 2.1) + [-0.5, -0.12, 0.3, 0.58].map((x, i) => FE(n1(cx + mw * x), n1(base - mh * (0.2 + (i % 2) * 0.26)), n1(1.6 + big), n1(1 + big * 0.3), mix(soil, '#d8a870', 0.4), 0.8)).join('');
    let front = mound;
    let stakes = '';
    if (tool === 'tuteur') {
        // deux piquets et leurs liens
        const top = base - ht * 0.7,
            dx = rw * 0.56;
        const post = x => L(`M${n1(x)} ${n1(base)} L${n1(x)} ${n1(top)}`, 6.4) + L(`M${n1(x)} ${n1(base)} L${n1(x)} ${n1(top)}`, 3, '#b98d5a');
        stakes = post(cx - dx) + post(cx + dx);
        const tie = y => L(`M${n1(cx - dx - 2)} ${n1(y)} Q${n1(cx)} ${n1(y + 4)} ${n1(cx + dx + 2)} ${n1(y)}`, 4.4) + L(`M${n1(cx - dx - 2)} ${n1(y)} Q${n1(cx)} ${n1(y + 4)} ${n1(cx + dx + 2)} ${n1(y)}`, 2, '#f2dca4');
        stakes += tie(top + ht * 0.14) + (h > 1 ? tie(top + ht * 0.4) : '');
    }
    if (sign === 'vent') front += L([0.2, 0.42, 0.62].map((t, i) => `M${n1(W * 0.02)} ${n1(gy - ht * t)} q${n1(W * 0.1)} -4 ${n1(W * (0.17 + (i % 2) * 0.07))} 0 q${n1(W * 0.04)} 4 ${n1(W * 0.01)} 6`).join(' '), 2.2, '#eaf6ff');
    if (wet) front += [-0.7, 0.1, 0.72].map(x => FE(n1(cx + rw * x), n1(base + 2), n1(6 + big * 3), 2.4, '#bfe6ff', 0.8)).join('');
    if (sign === 'limaces') front += slug(cx - rw * 0.5, base - 1) + (h > 1 ? slug(cx + thick, gy - ht * 0.3) : '');
    if (tool === 'paille') front = straw(cx - 5, base + 1, rw * 1.8) + front;
    const over = tool === 'ombrelle' ? parasol(cx + rw * 0.4, gy - ht * 0.9, 0.6 + big * 0.36) : '';
    return FE(n1(cx), n1(base + 1), n1(rw * 0.94), n1(4 + big * 1.6), '#000', 0.24) + over + drawn + stakes + front;
}
