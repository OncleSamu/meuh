// Les dessins des Sentiers : le pré, les chemins de couleur, les mangeoires garnies, et l'icône du jeu.
import { P, L, F, C, FC, R, SHADOW, items, svg, ui } from './kit.js';
import { ground } from './enclos.js';

const U = 60; // une case, en points de dessin
const mid = (c, N) => [(c % N) * U + U / 2, Math.floor(c / N) * U + U / 2];

// la mangeoire de bois : la nourriture dépasse, la planche de devant porte la couleur du chemin
export const troughArt = (food, color) =>
    svg(
        SHADOW(32, 59, 25, 3) +
            P('M8 34 L12 29 H52 L56 34Z', '#7a4a24', 2.4) +
            [
                [2, 5],
                [28, 5],
                [15, 1],
            ]
                .map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.55)">${items[food]()}</g>`)
                .join('') +
            R(12, 50, 6, 9, 1.5, '#8a5a32', 2.2) +
            R(46, 50, 6, 9, 1.5, '#8a5a32', 2.2) +
            P('M6 34 H58 L53 53 H11Z', '#c98f55', 2.6) +
            P('M10.5 39 H53.5 L51 48.5 H13Z', color, 2) +
            L('M10 36.4 H52', 1.4, '#eec48d') +
            FC(16, 43.5, 1.3, '#3a2618') +
            FC(48, 43.5, 1.3, '#3a2618'),
    );

// le pré, les chemins et le rond de couleur sous chaque bout. list : { cells, color, ends, fixed }
export function trailBoardArt(g, list) {
    const { N } = g,
        W = N * U;
    const road = ({ cells, color, fixed }) => {
        if (!cells || cells.length < 2) return '';
        const pts = cells.map(c => mid(c, N));
        let d = `M${pts[0].join(' ')}`;
        for (let i = 1; i < pts.length - 1; i++) {
            const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]],
                to = q => [0, 1].map(k => b[k] + Math.sign(q[k] - b[k]) * 17).join(' ');
            d += ` L${to(a)} Q${b.join(' ')} ${to(c)}`;
        }
        d += ` L${pts[pts.length - 1].join(' ')}`;
        return (
            L(d, 29) +
            L(d, 23.5, color) +
            `<path d="${d}" fill="none" stroke="${fixed ? '#8a5a12' : '#3a2618'}" stroke-opacity="${fixed ? 1 : 0.28}" stroke-width="${fixed ? 8 : 5}" stroke-linecap="round" stroke-dasharray="0.1 15" stroke-dashoffset="-7"/>` +
            (fixed
                ? `<path d="${d}" fill="none" stroke="#ffd75a" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 15" stroke-dashoffset="-7"/>`
                : '')
        );
    };
    const pad = ({ ends, color }) => ends.map(c => C(...mid(c, N), 26, color, 2.8) + FC(...mid(c, N), 20.5, '#fff', 0.38)).join('');
    return `<svg class="pen-lay" viewBox="0 0 ${W} ${W}" aria-hidden="true">${ground(g)}${list.map(road).join('')}${list.map(pad).join('')}</svg>`;
}

// l'icône : un chemin qui monte vers un poteau indicateur
ui.sentiers = () =>
    SHADOW(32, 59, 25, 3) +
    P('M5 56 C4 40 14 33 32 32 C50 31 60 40 59 56 C48 61 16 61 5 56Z', '#8ccf62') +
    P('M16 58.5 C18 50 34 50 33 44 C32 40 24 41 25 34 L33 33 C32 38 43 38 42 45 C41 51 34 53 33 59.5Z', '#f0cb92', 2.2) +
    R(44, 10, 6, 40, 2, '#8a5a32', 2.3) +
    P('M28 12 H54 V23 H28 L21 17.5Z', '#e3b477', 2.4) +
    P('M38 26 H57 L63 31 L57 36 H38Z', '#f4b92e', 2.4) +
    L('M30 17.5 H48 M42 31 H54', 1.8, '#8a5a32') +
    F('M29 14 H52 V15.5 H28Z', '#fff', 0.5);
