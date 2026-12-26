// 1.257 : les dessins des Enclos : la mare, les salades, l'herbe et les clôtures posées sur le bord des cases.
import { P, L, F, FC, SHADOW, svg } from './kit.js';

const U = 60; // une case, en points de dessin
export const pondArt = () =>
    svg(
        P('M7 34 C6 20 20 13 34 15 C50 12 60 24 57 36 C56 49 42 52 31 50 C17 53 8 46 7 34Z', '#6bc1ea', 2.6) +
            F('M12 33 C12 23 22 18 34 20 C46 18 54 25 53 33 C48 26 40 24 33 25 C24 24 16 27 12 33Z', '#a6e0f7', 0.9) +
            L('M20 38 q4 -3 8 0 M34 43 q4 -3 8 0', 2, '#fff') +
            L('M50 17 V6 M55 20 V10', 2.4, '#3f8f2e') +
            P('M50 11 V3', '#8a5a32', 4.4) +
            P('M55 14 V8', '#8a5a32', 4.4) +
            P('M14 43 C16 39 24 39 25 43 C23 47 16 47 14 43Z', '#6cc04a', 1.8),
    );
export const saladArt = () => {
    const one = (x, y) =>
        P(`M${x - 10} ${y} C${x - 13} ${y - 6} ${x - 7} ${y - 10} ${x - 4} ${y - 9} C${x - 2} ${y - 14} ${x + 5} ${y - 13} ${x + 5} ${y - 9} C${x + 10} ${y - 10} ${x + 13} ${y - 4} ${x + 9} ${y} C${x + 6} ${y + 6} ${x - 6} ${y + 6} ${x - 10} ${y}Z`, '#8fd65f', 2.2) +
        L(`M${x} ${y + 3} V${y - 6} M${x} ${y} l-5 -4 M${x} ${y} l5 -4`, 1.7, '#3f8f2e');
    return svg(SHADOW(32, 50, 25, 4) + P('M7 41 Q32 25 57 41 Q56 52 32 53 Q8 52 7 41Z', '#8a5a32', 2.5) + one(20, 34) + one(44, 34) + one(32, 45));
};
const WOOD = '#e3b477';
const post = (x, y) => P(`M${x - 3.2} ${y + 5} V${y - 6} L${x} ${y - 9.5} L${x + 3.2} ${y - 6} V${y + 5}Z`, '#f0cb92', 1.8);
// une clôture sur le bord des cases : deux enclos voisins partagent la même
function fence(r) {
    const [x0, x1, y0, y1] = [r.x, r.x + r.w, r.y, r.y + r.h].map(v => v * U),
        d = `M${x0} ${y0} H${x1} V${y1} H${x0}Z`,
        at = new Map();
    for (let i = 0; i <= r.w * 2; i++) [y0, y1].forEach(y => at.set(`${x0 + (i * U) / 2},${y}`, [x0 + (i * U) / 2, y]));
    for (let i = 0; i <= r.h * 2; i++) [x0, x1].forEach(x => at.set(`${x},${y0 + (i * U) / 2}`, [x, y0 + (i * U) / 2]));
    return { rail: d, posts: [...at.values()] };
}
export function ground(g) {
    const W = g.N * U;
    let h = (g.seed % 9973) + 1,
        o = `<rect width="${W}" height="${W}" fill="#8ccf62"/>`;
    const rnd = () => (h = (h * 7919 + 1013) % 9973) / 9973;
    for (let y = 0; y < g.N; y++) for (let x = 0; x < g.N; x++) if ((x + y) % 2) o += `<rect x="${x * U}" y="${y * U}" width="${U}" height="${U}" fill="#98d86f"/>`;
    for (let i = 0; i < g.N * g.N; i++) {
        const x = 6 + rnd() * (W - 14),
            y = 10 + rnd() * (W - 16);
        o += i % 4 ? L(`M${x.toFixed(1)} ${y.toFixed(1)} l1.6 -6 l1.6 6 l1.8 -4.4`, 1.6, '#6fb84a') : FC(x, y, 2.4, ['#fff', '#ffd9e6', '#fff2b0'][i % 3]) + FC(x, y, 1, '#f4b92e');
    }
    return o;
}

// le pré entier : l'herbe, les enclos posés et leurs clôtures
export function penBoardArt(g, pens) {
    const W = g.N * U,
        list = pens.map(fence),
        posts = new Map(list.flatMap(p => p.posts).map(p => [p.join(), p])),
        d = list.map(p => p.rail).join('');
    const fences = d
        ? L(d, 7) +
          L(d, 3.4, WOOD) +
          [...posts.values()]
              .sort((a, b) => a[1] - b[1])
              .map(p => post(...p))
              .join('')
        : '';
    const grass = pens.map(r => `<rect x="${r.x * U}" y="${r.y * U}" width="${r.w * U}" height="${r.h * U}" fill="#c9f09a"/>`).join('');
    return `<svg class="pen-lay" viewBox="0 0 ${W} ${W}" aria-hidden="true">${ground(g)}${grass}${fences}</svg>`;
}
