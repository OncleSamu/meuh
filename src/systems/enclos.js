// Les Enclos : un pré carré à partager en enclos rectangulaires, une bête par enclos.
// Une grille n'est gardée que si la déduction seule la résout : une solution unique, jamais de pari.
// La partie du jour (récompense, indices, série) est dans puzzles.js.
import { PEN_BEASTS, PEN_SIZES } from '../data/enclos.js';
import { definePuzzle, puzzleGame, puzzleRand, puzzleWin } from './puzzles.js';

export const penCells = (r, N) => {
    const o = [];
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) o.push(y * N + x);
    return o;
};

// ce qui ne va pas dans un enclos, ou null : { why, beast }
export function penFault(g, r) {
    const cells = new Set(penCells(r, g.N));
    const inside = g.beasts.filter(b => cells.has(b.c));
    if (!inside.length) return { why: 'empty' };
    if (inside.length > 1) return { why: 'many' };
    const b = inside[0],
        d = PEN_BEASTS[b.type];
    if (cells.size !== d.n) return { why: 'size', beast: b };
    const pond = g.ponds.some(c => cells.has(c));
    if (d.pond && !pond) return { why: 'noPond', beast: b };
    if (!d.pond && pond) return { why: 'pond', beast: b };
    if (d.noSalad && g.salads.some(c => cells.has(c))) return { why: 'salad', beast: b };
    return null;
}

// tous les enclos permis pour une bête
function options(g, b) {
    const { N } = g,
        { n } = PEN_BEASTS[b.type],
        bx = b.c % N,
        by = (b.c / N) | 0,
        out = [];
    for (let w = 1; w <= N; w++) {
        const h = n / w;
        if (h % 1 || h > N) continue;
        for (let x = Math.max(0, bx - w + 1); x <= Math.min(bx, N - w); x++)
            for (let y = Math.max(0, by - h + 1); y <= Math.min(by, N - h); y++) {
                const r = { x, y, w, h };
                if (!penFault(g, r)) out.push({ r, cells: penCells(r, N) });
            }
    }
    return out;
}

// la déduction : renvoie l'ordre dans lequel les enclos se trouvent, et le nombre de passes, ou null si elle cale
export function penSolve(g) {
    const opts = g.beasts.map(b => options(g, b)),
        order = [];
    const placed = new Set();
    for (let pass = 1; pass < 60; pass++) {
        let moved = false;
        const who = Array.from({ length: g.N * g.N }, () => new Set());
        opts.forEach((l, i) => l.forEach(o => o.cells.forEach(c => who[c].add(i))));
        if (who.some(s => !s.size)) return null;
        // une case qu'une seule bête peut atteindre lui revient
        who.forEach((s, c) => {
            if (s.size !== 1) return;
            const [i] = s,
                l = opts[i].filter(o => o.cells.includes(c));
            if (l.length < opts[i].length) (opts[i] = l), (moved = true);
        });
        // une case commune à tous les enclos possibles d'une bête est interdite aux autres
        for (let i = 0; i < opts.length; i++) {
            if (!opts[i].length) return null;
            const sure = opts[i][0].cells.filter(c => opts[i].every(o => o.cells.includes(c)));
            for (let j = 0; j < opts.length; j++) {
                if (j === i) continue;
                const l = opts[j].filter(o => !o.cells.some(c => sure.includes(c)));
                if (l.length < opts[j].length) (opts[j] = l), (moved = true);
            }
        }
        opts.forEach((l, i) => l.length === 1 && !placed.has(i) && (placed.add(i), order.push(i)));
        if (placed.size === opts.length) return { order, passes: pass, rects: opts.map(l => l[0].r) };
        if (!moved) return null;
    }
    return null;
}

function tiling(N, areas, rand) {
    const at = new Array(N * N).fill(-1),
        out = [];
    for (;;) {
        const c = at.indexOf(-1);
        if (c < 0) return out;
        const x = c % N,
            y = (c / N) | 0,
            fit = [];
        for (const n of areas)
            for (let w = 1; w <= n; w++) {
                const r = { x, y, w, h: n / w };
                if (r.h % 1 || x + w > N || y + r.h > N) continue;
                // les longs couloirs sont rares
                if (penCells(r, N).every(k => at[k] < 0)) for (let k = Math.min(w, r.h) > 1 || n < 4 ? 3 : 1; k; k--) fit.push(r);
            }
        if (!fit.length) return null;
        const r = fit[Math.floor(rand() * fit.length)];
        penCells(r, N).forEach(k => (at[k] = out.length));
        out.push(r);
    }
}

export function makePens(size, seed) {
    const { N, salads, kinds } = PEN_SIZES[size],
        rand = puzzleRand(seed),
        pick = l => l[Math.floor(rand() * l.length)];
    const areas = [...new Set(kinds.map(k => PEN_BEASTS[k].n))];
    for (let k = 0; k < 60000; k++) {
        const rects = tiling(N, areas, rand);
        if (!rects) continue;
        const g = { N, size, seed, beasts: [], ponds: [], salads: [] },
            free = [];
        for (const r of rects) {
            const cells = penCells(r, N),
                type = pick(kinds.filter(t => PEN_BEASTS[t].n === cells.length)),
                c = pick(cells),
                rest = cells.filter(x => x !== c);
            g.beasts.push({ type, c });
            if (PEN_BEASTS[type].pond) g.ponds.push(pick(rest));
            else if (!PEN_BEASTS[type].noSalad) free.push(...rest);
        }
        const count = t => g.beasts.filter(b => b.type === t).length;
        if (!count('duck') || !count('goat') || count('duck') > 3 || new Set(g.beasts.map(b => b.type)).size < (N > 5 ? 5 : 4)) continue;
        for (let i = 0; i < salads && free.length; i++) g.salads.push(...free.splice(Math.floor(rand() * free.length), 1));
        const d = penSolve(g);
        if (d && d.passes >= (N > 5 ? 4 : 3)) return Object.assign(g, { rects: d.rects, order: d.order, passes: d.passes });
    }
    return null;
}

// ---------------- la partie ----------------
definePuzzle('enclos', makePens, () => ({ pens: [] }));
export const penLeft = size => {
    const { p, g } = puzzleGame('enclos', size);
    return g.N ** 2 - p.pens.reduce((n, r) => n + r.w * r.h, 0);
};
const clash = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const same = (a, b) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

// pose un enclos permis ; rend { fault } s'il ne va pas, { won, coins, xp } quand le pré est complet
export function placePen(size, r, at) {
    const { p, g } = puzzleGame('enclos', size);
    if (p.won) return {};
    const fault = penFault(g, r);
    if (fault) return { fault };
    p.pens = p.pens.filter(x => !clash(x, r));
    p.pens.push({ x: r.x, y: r.y, w: r.w, h: r.h });
    return penLeft(size) ? {} : puzzleWin('enclos', size, at);
}
export function removePen(size, x, y) {
    const { p } = puzzleGame('enclos', size),
        i = p.pens.findIndex(r => clash(r, { x, y, w: 1, h: 1 }));
    if (p.won || i < 0) return false;
    p.pens.splice(i, 1);
    return true;
}
// un indice retire d'abord ce qui bloque, sinon il pose l'enclos que la déduction trouve en premier
export function penHint(size, at) {
    const { p, g } = puzzleGame('enclos', size);
    if (p.won) return null;
    p.hints++;
    const keep = p.pens.filter(x => g.rects.some(r => same(r, x))),
        bad = p.pens.length - keep.length;
    if (bad) {
        p.pens = keep;
        return { bad };
    }
    const i = g.order.find(k => !p.pens.some(x => same(x, g.rects[k])));
    return { type: g.beasts[i].type, ...placePen(size, g.rects[i], at) };
}
