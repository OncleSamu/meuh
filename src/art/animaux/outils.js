// Les outils communs des bêtes redessinées : membres galbés, contours fondus, regard, queues, crinières et plumage selon les gènes.
// Cadre de 80 × 80, sol vers y = 72, tout le dessin entre 2 et 78 (gènes compris).
import { C, E, F, FC, FE, L, O, P, animals } from '../kit.js';

// les espèces qui dessinent elles-mêmes tous leurs traits de gènes (genes.js ne pose plus rien par-dessus)
export const NATIVE = new Set();
// les espèces dont le petit a son propre dessin
export const YOUNG = new Set();
// une espèce redessinée : l'adulte et son petit, chacun avec ses gènes
export const bete = (id, [adult, baby]) => {
    NATIVE.add(id);
    YOUNG.add(id);
    animals[id] = (o = {}) => (o.baby ? baby(o) : adult(o));
};

// ce qui reste net sous un motif de robe : yeux, museau, bec, sabots, cornes (voir genWrap dans ui/genlook.js)
export const N = s => (s ? `<!--n-->${s}<!--/n-->` : '');

// plusieurs formes d'une même couleur, fondues dans un seul contour
export const M = (ds, f, w = 2.3) =>
    ds.map(d => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w * 2}" stroke-linejoin="round" stroke-linecap="round"/>`).join('') +
    ds.map(d => `<path d="${d}" fill="${f}"/>`).join('');

// une patte galbée : large en haut, fine en bas ; b déplace le genou
export const lg = (x, top, bot, w, b = 0) => {
    const a = w / 2,
        k = w * 0.33,
        m = top + (bot - top) * 0.55;
    return `M${x - a} ${top} C${x - a} ${m - 4} ${x - k + b} ${m - 2} ${x - k + b} ${m} L${x - k} ${bot} L${x + k} ${bot} L${x + k + b} ${m} C${x + k + b} ${m - 2} ${x + a} ${m - 4} ${x + a} ${top}Z`;
};
export const hoof = (x, bot, w, c) =>
    N(P(`M${x - w * 0.4} ${bot - 3.2} L${x + w * 0.4} ${bot - 3.2} L${x + w * 0.52} ${bot + 1} L${x - w * 0.52} ${bot + 1}Z`, c, 1.9));

// un nuage de laine
export const wool = (pts, f, w = 2.3) => pts.map(([x, y, r]) => C(x, y, r, f, w * 2)).join('') + pts.map(([x, y, r]) => FC(x, y, r, f)).join('');

// le regard (gène « regard » : 1 vairons, 2 dorés)
export const eyes = (o, pts, r = 2.4) =>
    N(
        (o.eyes ? '<!--e-->' : '') +
            pts
                .map(([x, y], i) => {
                    const glint = FC(x + r * 0.32, y - r * 0.42, r * 0.36, '#fff');
                    if (!o.eyes) return FE(x, y, r, r * 1.18, O) + glint + FC(x - r * 0.3, y + r * 0.5, r * 0.18, '#fff', 0.8);
                    const R = r * 1.22;
                    if (o.eyes === 2) return E(x, y, R, R * 1.12, '#ffc928', 0, 1.3) + FE(x, y, R * 0.42, R * 0.62, O) + glint;
                    const half = pts.length === 1 ? F(`M${x} ${y - R * 1.12} A${R} ${R * 1.12} 0 0 1 ${x} ${y + R * 1.12}Z`, '#f59e0b') : '';
                    return E(x, y, R, R * 1.12, i ? '#f59e0b' : '#38bdf8', 0, 1.3) + half + FE(x, y, R * 0.46, R * 0.6, O) + glint;
                })
                .join('') +
            (o.eyes ? '<!--/e-->' : ''),
    );

// la queue (gène « queue » : 1 en panache, 2 bouclée) ; nat : le dessin naturel de l'espèce
export const tail = (o, x, y, c, d, nat, s = 1) =>
    !o.tail
        ? nat
        : `<g transform="translate(${x} ${y}) scale(${s})">` +
          (o.tail === 1
              ? P('M3 -3 C-5 -5 -11 2 -10 11 C-10 17 -8 21 -4 23 C-4 19 -1 18 0 14 C3 12 4 5 3 -3Z', c, 2.1) + L('M-1 2 Q-7 6 -6 15 M1 5 Q-3 9 -3 15', 1.3, d)
              : L('M2 1 C-4 -9 -12 -3 -9 2 C-6 7 1 3 -3 -1', 6.4) + L('M2 1 C-4 -9 -12 -3 -9 2 C-6 7 1 3 -3 -1', 2.8, c)) +
          '</g>';

// la crinière (gène « crinière » : 1 collerette, 2 ondulée), dessinée entre le corps et la tête
export const mane = (o, x, y, c, d, s = 1) =>
    !o.mane
        ? ''
        : `<g transform="translate(${x} ${y}) scale(${s})">` +
          (o.mane === 1
              ? P('M-12 -7 Q-15 -1 -11 2 Q-12 8 -6 8 Q-4 14 1 10 Q6 13 8 7 Q14 6 11 0 Q14 -5 10 -8Z', c, 2.1) +
                L('M-7 1 Q-6 4 -4 4 M0 3 Q1 6 3 6 M6 0 Q7 3 9 2', 1.3, d)
              : P('M2 -14 Q-9 -14 -9 -6 Q-15 -2 -10 4 Q-15 10 -8 15 Q0 14 0 7 Q5 0 4 -8Z', c, 2.1) + L('M-3 -10 Q-7 -4 -4 0 Q-9 5 -5 11', 1.3, d)) +
          '</g>';

// le plumage (gène « plumage » : 1 huppé, 2 frisé, 3 queue en éventail, 4 collerette)
// p : { c, d couleurs ; a couleur vive ; head, neck, tail : [x, y, angle, taille] ; wing : [x, y, taille], le milieu de l'aile }
const plumeF = (len, w, c) => P(`M-1.5 0 C${-w * 1.6} ${-len * 0.5} ${-w} ${-len} 0 ${-len} C${w} ${-len} ${w * 1.6} ${-len * 0.5} 1.5 0Z`, c, 1.8);
const at = ([x, y, a = 0, s = 1], inner) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${inner}</g>`;
const turn = (angles, f) => angles.map((a, i) => `<g transform="rotate(${a})">${f(i)}</g>`).join('');
export const plumeBack = (o, p) =>
    o.plume === 3
        ? at(
              p.tail,
              turn([-62, -40, -18, 4, 26, 48], i => plumeF(21, 3.6, i % 2 ? p.a || p.c : p.c) + L('M0 -4 L0 -15', 1.1, p.d)),
          )
        : o.plume === 1
          ? at(
                p.head,
                turn([-44, -18, 8, 34], i => plumeF(12, 2.7, i % 2 ? p.a || p.c : p.c) + L('M0 -3 L0 -8', 1, p.d)),
            )
          : '';
// frisé : l'aile et le dos en plumes enroulées, du ventre vers le dos ; chaque rang recouvre le précédent
const curl = (x, y, c, d) =>
    `<g transform="translate(${x} ${y})">${P('M7 4.6 C4 7 -3 6.6 -5.6 3 C-8 -1 -5 -6 -0.6 -6 C3.4 -6 5 -2.4 3 -0.2 C4.6 1.8 5.6 3.2 7 4.6Z', c, 1.7)}${L('M3.4 3.4 C-0.4 4.4 -3.8 2 -3.4 -1 C-3 -3.6 0.6 -4 1 -1.8 C1.2 -0.6 -0.2 -0.2 -0.8 -0.8', 1.1, d)}</g>`;
const FRISE = [
    [10, 5],
    [1, 7],
    [-8, 5],
    [14, -2],
    [5.5, -1],
    [-3, -1],
    [-12, -2],
    [8, -8],
    [-0.5, -9],
    [-9, -8],
];
// collerette : un rang de plumes tout autour du cou, large de p.neck[4]
export const plumeFront = (o, p) => {
    if (o.plume === 2) return at([...p.wing.slice(0, 2), 0, p.wing[2] || 1], FRISE.map(([x, y]) => curl(x, y, p.c, p.d)).join(''));
    if (o.plume !== 4) return '';
    const w = p.neck[4] || 9;
    return at(
        p.neck,
        [-1, -0.62, 0.62, 1, -0.22, 0.22]
            .map(
                (k, i) =>
                    `<g transform="translate(${k * w} ${2 - 2.4 * k * k}) rotate(${180 - k * 34})">${plumeF(10.5, 2.9, i % 2 ? p.c : p.a || p.c)}${L('M0 -3 L0 -6.5', 1, p.d)}</g>`,
            )
            .join('') + P(`M${-w - 1.6} -2 Q0 5 ${w + 1.6} -2 Q${w + 2} 2 ${w} 2.6 Q0 8 ${-w} 2.6 Q${-w - 2} 2 ${-w - 1.6} -2Z`, p.a || p.c, 1.8),
    );
};
// les pattes d'un oiseau : [x du haut, x du pied], palmées ou à doigts
export const feet = (list, top, c, web, y = 71) => {
    const d = list.map(([a, b]) => `M${a} ${top} L${b} ${y - 1}`).join(' ');
    const toes = list
        .map(([, b]) =>
            web
                ? `M${b - 1.6} ${y - 3.4} Q${b + 5} ${y - 2.4} ${b + 7.6} ${y + 0.8} L${b - 3.4} ${y + 0.8}Z`
                : `M${b - 3.5} ${y + 0.4} L${b} ${y - 1.4} L${b + 5} ${y + 0.4} M${b} ${y - 1.4} L${b + 1.6} ${y + 0.8}`,
        )
        .join(' ');
    return N(L(d, 4.2) + (web ? P(toes, c, 1.7) : L(toes, 4)) + L(d, 1.9, c) + (web ? '' : L(toes, 1.8, c)));
};
// cornes et bourgeons
export const horn = (d, c = '#f3e2b8', w = 5) => N(L(d, w) + L(d, w * 0.48, c));
export const cheek = (x, y, r = 2.6, c = '#f58f9c', op = 0.5) => N(FE(x, y, r, r * 0.62, c, op));
