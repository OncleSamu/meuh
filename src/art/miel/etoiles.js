// L'étiquette et les étoiles communes aux bouteilles de la brasserie : bière, hydromel, cidre et saké.
import { C, L, P, R, sub } from '../kit.js';

// l'ingrédient principal en grand ; les autres, plus petits, rangés dessous sur la même étiquette
export function etiquetteBrassin(main, others, x, y, w, h, col) {
    const rest = others.slice(0, 3);
    const big = rest.length ? h - 9 : h - 3;
    const cx = x + w / 2;
    const small = rest.length > 2 ? 7.4 : 8.6;
    return (
        R(x, y, w, h, 3.4, '#fffaf0', 1.6) +
        `<rect x="${x + 1.8}" y="${y + 1.8}" width="${w - 3.6}" height="${h - 3.6}" rx="2" fill="none" stroke="${col}" stroke-width="1"/>` +
        sub(main, cx - big / 2, y + 1.6, big) +
        rest.map((id, k) => sub(id, cx - small / 2 + (k - (rest.length - 1) / 2) * (small + 0.4), y + h - small - 1.7, small)).join('')
    );
}

// les étoiles de l'accord, posées sur l'épaule de la bouteille
export const etoilesBrassin = (n, cx, cy, step = 5.8) =>
    Array.from({ length: Math.min(3, n || 0) }, (_, k) => {
        const x = cx + (k - (Math.min(3, n) - 1) / 2) * step;
        return P(`M${x} ${cy - 2.9} l.95 1.9 2.1 .3 -1.5 1.5 .35 2.1 -1.9 -1 -1.9 1 .35 -2.1 -1.5 -1.5 2.1 -.3Z`, '#ffd23f', 0.9);
    }).join('');

// une bouteille vieillie porte un cordon doré et son cachet au col
export const cordonVieilli = (cx, y, w) => L(`M${cx - w} ${y} Q${cx} ${y + 2.2} ${cx + w} ${y}`, 2.4, '#e0b04a') + C(cx, y + 1.6, 2.3, '#c8453a', 1.1);
