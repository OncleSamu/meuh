// La conduite du troupeau (ferme de l'éleveur) : le chien avance d'une case, et toute bête à côté de lui s'écarte d'un pas,
// ou file sur le côté si elle est coincée. Une bête entrée au parc y reste. Que des règles, sans état : la grille, un pas, et la recherche du plus court chemin.
import { ELV_GRILLE } from '../data/eleveur.js';

const { w: W, h: H } = ELV_GRILLE,
    N = W * H;
const DIRS = { h: [0, -1], b: [0, 1], g: [-1, 0], d: [1, 0] };
export const CONDUITE_DIRS = Object.keys(DIRS);
// la case voisine, ou -1 au bord
const VOISIN = CONDUITE_DIRS.map(k =>
    Array.from({ length: N }, (_, i) => {
        const x = (i % W) + DIRS[k][0],
            y = Math.floor(i / W) + DIRS[k][1];
        return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
    }),
);
const COTES = [[2, 3], [2, 3], [0, 1], [0, 1]]; // haut et bas : gauche ou droite, et l'inverse
const loin = (g, i) => Math.min(...g.parc.map(p => Math.abs((p % W) - (i % W)) + Math.abs(Math.floor(p / W) - Math.floor(i / W))));
export const conduiteVoisin = (i, dir) => VOISIN[CONDUITE_DIRS.indexOf(dir)][i];

// un pas ; pos : { dog, betes } ; renvoie la nouvelle position, ou null si le chien ne peut pas y aller
export function conduitePas(g, pos, dir) {
    const to = conduiteVoisin(pos.dog, dir);
    if (to < 0 || g.rocs.includes(to) || g.parc.includes(to) || pos.betes.includes(to)) return null;
    const betes = [...pos.betes];
    for (let d = 0; d < 4; d++) {
        const c = VOISIN[d][to],
            k = c < 0 || g.parc.includes(c) ? -1 : betes.indexOf(c);
        if (k < 0) continue;
        const libre = i => i >= 0 && !g.rocs.includes(i) && !betes.includes(i) && i !== to;
        // tout droit ; coincée, elle file sur le côté, vers le parc si elle a le choix
        const f = libre(VOISIN[d][c])
            ? VOISIN[d][c]
            : COTES[d]
                  .map(j => VOISIN[j][c])
                  .filter(libre)
                  .sort((a, b) => loin(g, a) - loin(g, b))[0];
        if (f !== undefined) betes[k] = f;
    }
    return { dog: to, betes };
}
export const conduiteFinie = (g, pos) => pos.betes.every(b => g.parc.includes(b));
// rejoue une suite de pas (« hhdg ») depuis le départ
export function conduiteRejoue(g, pas) {
    let pos = { dog: g.dog, betes: [...g.betes] };
    for (const d of pas) pos = conduitePas(g, pos, d) || pos;
    return pos;
}

// le nombre de pas au plus court, ou 0 si le troupeau ne peut pas rentrer
export function conduiteCourt(g) {
    const n = g.betes.length,
        vu = new Uint8Array(N ** (n + 1));
    const cle = p => [...p.betes].sort((a, b) => a - b).reduce((a, b) => a * N + b, p.dog);
    let bord = [{ dog: g.dog, betes: g.betes }];
    vu[cle(bord[0])] = 1;
    for (let k = 1; bord.length; k++) {
        const suite = [];
        for (const p of bord)
            for (const d of CONDUITE_DIRS) {
                const q = conduitePas(g, p, d);
                if (!q) continue;
                const c = cle(q);
                if (vu[c]) continue;
                if (conduiteFinie(g, q)) return k;
                vu[c] = 1;
                suite.push(q);
            }
        bord = suite;
    }
    return 0;
}

const alea = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// une grille qui se rentre toujours, au plus près de la longueur voulue ; jeu : [bêtes, rochers, pas au moins, pas au plus]
export function conduiteGrille(seed, [nb, nr, min, max]) {
    const r = alea(seed);
    let best = null;
    for (let k = 0; k < 60; k++) {
        const x = Math.floor(r() * (W - 1)),
            y = r() < 0.7 ? 0 : H - 2;
        const parc = [y * W + x, y * W + x + 1, (y + 1) * W + x, (y + 1) * W + x + 1];
        const libres = Array.from({ length: N }, (_, i) => i).filter(i => !parc.includes(i));
        const tire = () => libres.splice(Math.floor(r() * libres.length), 1)[0];
        const g = { parc, rocs: Array.from({ length: nr }, tire), betes: Array.from({ length: nb }, tire), dog: tire() };
        const court = conduiteCourt(g);
        if (!court) continue;
        const ecart = court < min ? min - court : Math.max(0, court - max);
        if (!best || ecart < best.ecart) best = { ...g, court, ecart };
        if (!ecart) break;
    }
    if (!best) best = { parc: [0, 1, W, W + 1], rocs: [], betes: [W * 3], dog: W * 5, court: 0 };
    delete best.ecart;
    if (!best.court) best.court = conduiteCourt(best);
    return best;
}
