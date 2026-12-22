// Ce que tous les Géants partagent : couleurs, courbes, limaces, paille, ombrelle et éclat des rangs.
import { C, F, FC, FE, G, L, P } from './kit.js';

export const n1 = x => Math.round(x * 10) / 10;
export const mix = (a, b, t) =>
    '#' +
    [1, 3, 5]
        .map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t))
        .map(v => v.toString(16).padStart(2, '0'))
        .join('');

// une courbe souple qui passe par tous les points
export const smooth = pts =>
    pts
        .slice(1)
        .map((p, i) => {
            const a = pts[i - 1] || pts[i],
                b = pts[i],
                d = pts[i + 2] || p;
            return `C${n1(b[0] + (p[0] - a[0]) / 6)} ${n1(b[1] + (p[1] - a[1]) / 6)} ${n1(p[0] - (d[0] - b[0]) / 6)} ${n1(p[1] - (d[1] - b[1]) / 6)} ${n1(p[0])} ${n1(p[1])}`;
        })
        .join(' ');
export const slug = (x, y) =>
    `<g transform="translate(${n1(x)} ${n1(y)})">` +
    P('M-10 3 Q-8 -3 -1 -3 Q3 -8 8 -6 Q11 -3 8 2 Q7 4 3 4 L-9 4Z', '#c08a5c', 1.7) +
    L('M6 -6 L5 -11 M9 -5 L11 -10', 1.4) +
    FE(-2, -0.4, 3.4, 1.4, '#fff', 0.35) +
    `</g>`;
export const straw = (cx, y, w) =>
    Array.from({ length: Math.round(w / 7) }, (_, k) => {
        const x = cx - w / 2 + k * 7;
        const d = `M${n1(x)} ${n1(y + (k % 3) * 2)} L${n1(x + 13)} ${n1(y - 3 + ((k * 5) % 7))}`;
        return L(d, 4.4) + L(d, 2.2, k % 2 ? '#f2d27a' : '#e2b850');
    }).join('');
export const parasol = (x, y, s) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">` +
    L('M0 0 L0 58', 4.6 / s + 2) +
    L('M0 0 L0 58', 2.4 / s + 1, '#c99a5a') +
    P('M-42 6 C-36 -20 -16 -30 0 -30 C16 -30 36 -20 42 6 Q31 0 21 6 Q10 0 0 6 Q-10 0 -21 6 Q-31 0 -42 6Z', '#f6ecd2', 2.1 / s) +
    F('M0 -30 C16 -30 36 -20 42 6 Q31 0 21 6 C20 -10 12 -24 0 -30Z', '#d8c395', 0.6) +
    L('M0 -30 C-13 -22 -20 -8 -21 6 M0 -30 C13 -22 20 -8 21 6', 1.4 / s) +
    `</g>`;

// l'éclat du rang, une fois coupé
export const RANK = [null, '#ffffff', '#fff3b0', '#f2fffb', '#e6fbff'];
export const star = (x, y, r, col) =>
    P(`M${n1(x)} ${n1(y - r)} L${n1(x + r * 0.26)} ${n1(y - r * 0.26)} L${n1(x + r)} ${n1(y)} L${n1(x + r * 0.26)} ${n1(y + r * 0.26)} L${n1(x)} ${n1(y + r)} L${n1(x - r * 0.26)} ${n1(y + r * 0.26)} L${n1(x - r)} ${n1(y)} L${n1(x - r * 0.26)} ${n1(y - r * 0.26)}Z`, col, 1.5);
// un Géant de rang porte sa couleur sur toute sa peau : clair, foncé
export const RANK_SKIN = [null, ['#f4f7f9', '#aab7c3'], ['#ffe066', '#e0a010'], ['#e2f4ee', '#86b8b0'], ['#c4f4ff', '#4db4e4']];
export const glitter = (rank, at, cy, rw, rh) =>
    [
        [-0.72, -0.72, 1],
        [0.8, -0.5, 0.8],
        [0.62, 0.36, 0.62],
        [-0.5, 0.42, 0.62],
    ]
        .slice(0, rank)
        .map(([x, y, q]) => star(at(x, y), cy + rh * y, (5 + rw * 0.07) * q, RANK[rank]))
        .join('');
// la demi-largeur d'un contour à une hauteur donnée, de -1 à 1
export const halfAt = (o, y) => {
    const k = Math.max(
        1,
        o.findIndex(p => p[1] >= y),
    );
    const [a, b] = [o[k - 1], o[k]];
    return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1] || 1);
};
// les lignes et les bandes qui suivent un contour lisse : s vaut -1 au bord gauche, 0 au milieu et 1 au bord droit
export function meridians(pts, cx, cy, rw, rh) {
    const side = (s, from = -1, to = 1, jag = 0) =>
        pts.filter(p => p[1] >= from && p[1] <= to).map(([x, y], i) => [cx + rw * Math.max(-1, Math.min(1, s + (x > 0.3 ? (i % 2 ? jag : -jag) : 0))) * x, cy + rh * y]);
    const open = q => `M${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}`;
    const band = (a, b, o = {}) => {
        const q = side(b, o.from, o.to, o.jag).reverse();
        return `${open(side(a, o.from, o.to, o.jag))} L${n1(q[0][0])} ${n1(q[0][1])} ${smooth(q)}Z`;
    };
    return { side, open, band };
}
// Une feuille de courge : cinq lobes et ses nervures
export const vineLeaf = (x, y, s, rot, col, { droop = 0, holes = 0 } = {}) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${n1(s * 10) / 10} ${n1(s * (1 - droop * 0.42) * 10) / 10})">` +
    P('M0 0 C-5 1 -10 -2 -9 -7 C-13 -9 -12 -15 -7 -15 C-7 -20 -2 -22 0 -19 C2 -22 7 -20 7 -15 C12 -15 13 -9 9 -7 C10 -2 5 1 0 0Z', col, 2 / Math.max(1, s)) +
    L('M0 -1 L0 -15 M0 -5 L-6 -9 M0 -5 L6 -9 M0 -9 L-4 -14 M0 -9 L4 -14', 1.1 / Math.max(1, s), mix(col, '#1f4a18', 0.42)) +
    (holes ? C(-5, -11, 1.8, '#5b3719', 0.9) + C(4.6, -6.5, 1.5, '#5b3719', 0.9) + C(3, -15.5, 1.3, '#5b3719', 0.8) : '') +
    `</g>`;

export const vine = d => L(d, 5.4) + L(d, 2.7, G);
export const flower = (x, y, s) =>
    `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">` +
    [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})">${P('M0 0 C-5 -3 -5 -9 0 -12 C5 -9 5 -3 0 0Z', '#ffc93a', 1.5)}</g>`).join('') +
    FC(0, 0, 2.8, '#f08a1c') +
    `</g>`;
