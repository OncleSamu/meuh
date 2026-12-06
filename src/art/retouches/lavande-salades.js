// 1.8 : la lavande, les salades et les biscuits redessinés (validés le 18 octobre 2026).
// La lavande redessinée. De vrais épis serrés de petites fleurs violettes, des tiges gris-vert,
// un bouquet noué de raphia ; au champ, une touffe ronde d'où montent les épis.
import { E, FC, L, P, mound, youngExtra, readyExtra } from '../kit.js';

const STEM = '#7f9a6a';
const LEAFC = '#93ad8c';
const V1 = '#8a5cc4';
const V2 = '#a982de';
const TIP = '#c4a6ee';

// un épi : une tige, puis des rangs de deux fleurs qui rapetissent vers la pointe
function spike(x, y, h, rot = 0, s = 1) {
    let o = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`;
    o += L(`M0 0 L0 ${-h * 0.5}`, 3.6) + L(`M0 0 L0 ${-h * 0.5}`, 1.8, STEM);
    const n = 5;
    for (let k = 0; k < n; k++) {
        const yy = -h * (0.52 + (k / n) * 0.42);
        const r = 2.6 - k * 0.22;
        o += E(-1.7, yy, r, r * 1.3, V1, -12, 1.3) + E(1.7, yy - 0.8, r, r * 1.3, V2, 12, 1.3);
    }
    o += E(0, -h, 1.8, 2.5, TIP, 0, 1.2);
    o += FC(1.5, -h * 0.84, 0.8, '#fff', 0.75) + FC(1.6, -h * 0.66, 0.7, '#fff', 0.55);
    return o + '</g>';
}
// une feuille de lavande : fine, longue, gris-vert
const needle = (x, y, len, ang) => {
    const r = (ang * Math.PI) / 180;
    const x2 = x + Math.cos(r) * len,
        y2 = y + Math.sin(r) * len;
    return L(`M${x} ${y} L${x2.toFixed(1)} ${y2.toFixed(1)}`, 4) + L(`M${x} ${y} L${x2.toFixed(1)} ${y2.toFixed(1)}`, 2, LEAFC);
};

// ---------------- le produit : un bouquet noué ----------------

// ---------------- au champ ----------------
Object.assign(youngExtra, {
    lavender: () => mound() + [-150, -128, -108, -90, -72, -52, -30].map((a, k) => needle(32, 56, 9 + (k % 3) * 3, a)).join('') + spike(32, 50, 8, 0, 0.7),
});
Object.assign(readyExtra, {
});

// ---------------- 1.8 : salade, salade du jardin et biscuits redessinés ----------------
// une feuille frisée : un ovale au bord ondulé
function ruffle(cx, cy, rx, ry, rot, fill, w = 2, waves = 9, amp = 0.1) {
    const pts = [];
    const n = waves * 4;
    for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const r = 1 + amp * Math.sin(a * waves);
        pts.push([Math.cos(a) * rx * r, Math.sin(a) * ry * r]);
    }
    const c = Math.cos((rot * Math.PI) / 180),
        s = Math.sin((rot * Math.PI) / 180);
    const p = pts.map(([x, y]) => [(cx + x * c - y * s).toFixed(1), (cy + x * s + y * c).toFixed(1)]);
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let k = 1; k < p.length; k += 2) {
        const q = p[k],
            e = p[(k + 1) % p.length];
        d += ` Q${q[0]} ${q[1]} ${e[0]} ${e[1]}`;
    }
    return P(d + 'Z', fill, w);
}
const LET2 = '#7fcf55';
const LET3 = '#b6eb85';
// une laitue vue de trois quarts : des feuilles frisées autour d'un cœur clair

Object.assign(youngExtra, {
    lettuce: () => mound() + ruffle(26, 52, 7, 4.5, -25, LET2, 1.8, 7) + ruffle(38, 52, 7, 4.5, 25, LET2, 1.8, 7) + ruffle(32, 50, 6, 5, 0, LET3, 1.8, 7),
});
Object.assign(readyExtra, {
});

// la salade du jardin : un saladier, des feuilles qui débordent, tomates, concombre et radis

// les biscuits : deux à plat, un debout, des pépites de chocolat
