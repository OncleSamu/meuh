// 1.218 : ce qu'on met dans une création se voit sur son dessin. Chaque ingrédient apporte sa miniature et sa couleur.
import { items } from './kit.js';

// l'identifiant à dessiner : un miel de fleur a son pot, une variété du Labo prend le produit de son espèce
function artId(id, base) {
    if (!id) return null;
    if (items[id]) return id;
    const honey = 'honey_' + String(id).slice(1);
    if (/^H[a-z]/.test(id) && items[honey]) return honey;
    return base && items[base] ? base : null;
}

// les ingrédients d'une création, prêts à dessiner
export const artIds = c =>
    ((c && c.ings) || [])
        .map((id, k) => artId(id, c.bases && c.bases[k]))
        .filter(Boolean);

// la miniature d'un ingrédient, centrée en (x, y)
export const bit = (id, x, y, s, rot = 0) =>
    id && items[id] ? `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s / 64}) translate(-32 -32)">${items[id]()}</g>` : '';

// la couleur d'un ingrédient : la plus présente de son dessin, sans l'encre, les verts de feuillage ni les blancs
const TONES = { pistachio: '#8cba68', pear: '#c9d05a', raspberry: '#d43a62' };
export function tone(id, or = '#f5c842') {
    if (!id || !items[id]) return or;
    if (TONES[id]) return TONES[id];
    const seen = {};
    for (const [, hex] of items[id]().matchAll(/fill="(#[0-9a-f]{6})"/gi)) {
        const [r, g, b] = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16));
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        if (max < 70 || min > 235) continue;
        const green = g > r && g > b ? 0.35 : 1;
        seen[hex] = (seen[hex] || 0) + (0.25 + (max - min) / 255) * green;
    }
    const top = Object.entries(seen).sort((a, b) => b[1] - a[1])[0];
    return (TONES[id] = top ? top[0] : or);
}
