// 1.262 : les dessins de Jour et Nuit (ciels, lune, signes) et de L'Irrigation (terre, tuyaux, eau).
import { P, L, F, C, FC, R, SHADOW, svg } from './kit.js';

const U = 60; // une case, en points de dessin
const board = (N, o) => `<svg class="pen-lay" viewBox="0 0 ${N * U} ${N * U}">${o}</svg>`;

export const moonArt = () =>
    svg(
        SHADOW(33, 57, 17, 3) +
            P('M41 8 C24 7 10 19 10 33 C10 47 22 57 36 56 C46 55 53 49 56 41 C47 46 34 42 31 31 C28 21 33 12 41 8Z', '#ffe9a0', 2.8) +
            F('M12 36 C14 48 24 55 36 54 C44 53 50 49 53 45 C44 49 32 47 27 38 C23 31 24 21 29 13 C18 17 11 26 12 36Z', '#f2c65a', 0.75) +
            FC(20, 30, 2.6, '#e0ad45') +
            FC(25, 43, 3.2, '#e0ad45') +
            FC(35, 50, 2, '#e0ad45') +
            L('M29 12 C21 16 16 22 15 29', 2.4, '#fff7d6'),
    );
const star = (x, y, r) =>
    F(
        `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3}Z`,
        '#fff2b0',
        0.95,
    );
// chaque case devient un ciel de jour ou de nuit ; les cases données ont un cadre cloué
export function nightBoardArt(g, at) {
    const { N } = g;
    let o = '';
    for (let c = 0; c < N * N; c++) {
        const x = (c % N) * U,
            y = Math.floor(c / N) * U,
            v = at(c);
        o += `<rect x="${x}" y="${y}" width="${U + 0.5}" height="${U + 0.5}" fill="${['#f6e7c1', '#a9dcf7', '#39457f'][v]}"/>`;
        if (v === 1) o += F(`M${x} ${y + U} v-9 q8 -8 16 -2 q8 -9 17 0 q9 -6 14 2 q7 -4 13 1 v8Z`, '#fff', 0.8);
        if (v === 2) o += star(x + 11, y + 12, 5) + star(x + 50, y + 20, 3.6) + star(x + 47, y + 50, 4.4) + FC(x + 12, y + 48, 1.6, '#fff2b0');
        if (g.start[c])
            o +=
                `<rect x="${x + 3.5}" y="${y + 3.5}" width="${U - 7}" height="${U - 7}" rx="7" fill="none" stroke="${v === 1 ? '#4f9fcb' : '#8b98dd'}" stroke-width="3.4"/>` +
                [7, U - 7].flatMap(a => [7, U - 7].map(b => C(x + a, y + b, 2.6, '#e3b477', 1.4))).join('');
    }
    let d = '';
    for (let i = 1; i < N; i++) d += `M${i * U} 0V${N * U}M0 ${i * U}H${N * U}`;
    return board(N, o + L(d, 2.6));
}
// les signes, à cheval sur deux cases
export const nightSignsArt = g =>
    board(
        g.N,
        g.signs
            .map(([a, b, same]) => {
                const x = (((a % g.N) + (b % g.N) + 1) * U) / 2,
                    y = ((Math.floor(a / g.N) + Math.floor(b / g.N) + 1) * U) / 2;
                return (
                    C(x, y, 11, '#fff7e0', 2.4) +
                    (same ? L(`M${x - 5} ${y - 3} h10 M${x - 5} ${y + 3} h10`, 2.8) : L(`M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8`, 2.8, '#c8453a'))
                );
            })
            .join(''),
    );

// la terre du potager : des sillons, plus sombres là où l'eau arrive
export function soilArt(g, wet) {
    const { N } = g;
    let o = '';
    for (let c = 0; c < N * N; c++) {
        const x = (c % N) * U,
            y = Math.floor(c / N) * U,
            w = wet.has(c),
            odd = ((c % N) + Math.floor(c / N)) % 2;
        o += `<rect x="${x}" y="${y}" width="${U + 0.5}" height="${U + 0.5}" fill="${w ? (odd ? '#96643a' : '#8f5e36') : odd ? '#d3a56c' : '#cb9c62'}"/>`;
        o += L(`M${x + 7} ${y + 13} h12 M${x + 40} ${y + 13} h11 M${x + 8} ${y + 49} h11 M${x + 41} ${y + 49} h12`, 2.4, w ? '#7a4d2a' : '#b98a52');
    }
    return board(N, o);
}
const ARM = { 1: [30, 0], 2: [60, 30], 4: [30, 60], 8: [0, 30] };
// un bout de tuyau : bleu quand l'eau passe, en tôle claire sinon, avec une bague à chaque bout
export function pipeArt(m, wet, fixed) {
    const dirs = [1, 2, 4, 8].filter(d => m & d),
        d =
            dirs.length === 2 && !(m === 5 || m === 10)
                ? `M${ARM[dirs[0]].join(' ')} Q30 30 ${ARM[dirs[1]].join(' ')}`
                : dirs.map(k => `M30 30 L${ARM[k].join(' ')}`).join('');
    const line = (w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
    const ring = k => {
        const v = k === 1 || k === 4,
            [x, y] = { 1: [30, 4.5], 2: [55.5, 30], 4: [30, 55.5], 8: [4.5, 30] }[k];
        return v ? R(x - 11, y - 3.5, 22, 7, 2.5, wet ? '#7fc4ea' : '#c9c2b4', 2) : R(x - 3.5, y - 11, 7, 22, 2.5, wet ? '#7fc4ea' : '#c9c2b4', 2);
    };
    const hub = dirs.length === 1 || dirs.length > 2 ? C(30, 30, 11, wet ? '#4aa8e0' : '#e4dfd3', 2.4) : '';
    return `<svg viewBox="0 0 60 60">${line(20, '#3a2618')}${hub}${line(15, wet ? '#4aa8e0' : '#e4dfd3')}${line(4, wet ? '#c4ebfb' : '#fff')}${dirs.map(ring).join('')}${fixed ? C(30, 30, 6.5, '#f4b92e', 2.2) + FC(28.5, 28.5, 2, '#fff2b0') : ''}</svg>`;
}
