// 1.258 : les dessins des Ruches (parcelles de fleurs, croix) et de La Tournée (route, haies). La mare et les clôtures sont dans enclos.js.
import { L, FC, svg } from './kit.js';

const U = 60; // une case, en points de dessin
// fond, pétales, cœur, nombre de pétales : une parcelle par fleur
const FLOWERS = [
    ['#d6c0f0', '#9a6fd0', '#f7e08a', 4], // lavande
    ['#f7aa9e', '#d8443a', '#3a2618', 4], // coquelicot
    ['#f9de78', '#f0a81e', '#8a5a32', 8], // tournesol
    ['#a9caf5', '#4a7fd6', '#2c4f94', 6], // bleuet
    ['#aede92', '#5aa843', '#dff5c8', 3], // trèfle
    ['#fbf5e2', '#fff', '#f4b92e', 7], // marguerite
    ['#f9c3dc', '#e0669c', '#fbe3ee', 5], // rose
    ['#d9b48c', '#a8602c', '#f7d28a', 6], // souci
];
const bloom = (x, y, r, [, c, k, n]) => {
    let o = '';
    for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 - 1.57;
        o += `<circle cx="${(x + Math.cos(a) * r * 0.62).toFixed(1)}" cy="${(y + Math.sin(a) * r * 0.62).toFixed(1)}" r="${(r * (n > 5 ? 0.36 : 0.46)).toFixed(1)}" fill="${c}" stroke="#3a2618" stroke-opacity=".45" stroke-width="1"/>`;
    }
    return o + FC(x, y, r * 0.34, k);
};
// le champ de fleurs, une couleur par parcelle
export function hiveBoardArt(g) {
    const W = g.N * U;
    let o = '',
        lines = '',
        thick = '';
    g.zone.forEach((z, c) => {
        const x = (c % g.N) * U,
            y = ((c / g.N) | 0) * U,
            f = FLOWERS[z];
        o += `<rect x="${x}" y="${y}" width="${U + 0.5}" height="${U + 0.5}" fill="${f[0]}"/>` + bloom(x + 12, y + 13, 7, f) + bloom(x + 48, y + 47, 7, f);
        if (c % g.N < g.N - 1) g.zone[c + 1] === z ? (lines += `M${x + U} ${y}v${U}`) : (thick += `M${x + U} ${y}v${U}`);
        if (c < g.N * (g.N - 1)) g.zone[c + g.N] === z ? (lines += `M${x} ${y + U}h${U}`) : (thick += `M${x} ${y + U}h${U}`);
    });
    return `<svg class="pen-lay" viewBox="0 0 ${W} ${W}">${o}<path d="${lines}" stroke="#3a2618" stroke-opacity=".22" stroke-width="1.6" fill="none"/>${L(thick, 4)}</svg>`;
}
export const crossArt = () => svg(L('M24 24 L40 40 M40 24 L24 40', 9, '#fff7e0') + L('M24 24 L40 40 M40 24 L24 40', 4.5, '#7a4a2a'));
const hedge = (x, y, v) => {
    let o = '';
    for (let i = 0; i < 4; i++) {
        const t = 8 + i * 14.6;
        o += `<circle cx="${x + (v ? 0 : t)}" cy="${y + (v ? t : 0)}" r="9.4" fill="#3a2618"/>`;
    }
    for (let i = 0; i < 4; i++) {
        const t = 8 + i * 14.6,
            cx = x + (v ? 0 : t),
            cy = y + (v ? t : 0);
        o += FC(cx, cy, 7.2, '#3f8f2e') + FC(cx - 1.6, cy - 2, 3.8, '#6cc04a');
    }
    return o;
};
// l'herbe, la route déjà tracée et les haies
export function tourBoardArt(g, path) {
    const W = g.N * U,
        at = c => [(c % g.N) * U + U / 2, ((c / g.N) | 0) * U + U / 2];
    let h = (g.seed % 9973) + 1,
        o = `<rect width="${W}" height="${W}" fill="#8ccf62"/>`;
    const rnd = () => (h = (h * 7919 + 1013) % 9973) / 9973;
    for (let c = 0; c < g.N * g.N; c++)
        if (((c % g.N) + ((c / g.N) | 0)) % 2) o += `<rect x="${(c % g.N) * U}" y="${((c / g.N) | 0) * U}" width="${U}" height="${U}" fill="#98d86f"/>`;
    for (let i = 0; i < g.N * g.N; i++)
        o += L(`M${(6 + rnd() * (W - 14)).toFixed(1)} ${(10 + rnd() * (W - 16)).toFixed(1)} l1.6 -6 l1.6 6 l1.8 -4.4`, 1.6, '#6fb84a');
    const d = 'M' + path.map(c => at(c).join(' ')).join('L');
    if (path.length > 1)
        o +=
            L(d, 34, '#a37c43') +
            L(d, 29, '#e3cb93') +
            `<path d="${d}" fill="none" stroke="#fff7e0" stroke-width="2.6" stroke-dasharray="8 9" stroke-linecap="round"/>`;
    for (const e of g.hedges) {
        const [a, b] = e.split('-').map(Number),
            x = (b % g.N) * U,
            y = ((b / g.N) | 0) * U;
        o += hedge(x, y, b - a === 1);
    }
    return `<svg class="pen-lay" viewBox="0 0 ${W} ${W}">${o}</svg>`;
}
