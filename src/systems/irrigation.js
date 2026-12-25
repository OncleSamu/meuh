// L'Irrigation : chaque case porte un bout de tuyau qu'on tourne d'un quart. L'eau du puits doit arriver partout.
// Un tuyau est un nombre : 1 haut, 2 droite, 4 bas, 8 gauche. Une grille n'est gardée que si la déduction seule la résout.
import { PIPE_SIZES, PIPE_VEGS } from '../data/puzzles.js';
import { definePuzzle, puzzleGame, puzzleRand, puzzleWin } from './puzzles.js';

export const pipeTurn = (m, r = 1) => ((m << r) | (m >> (4 - r))) & 15;
const DIRS = [1, 2, 4, 8];
const pipeNext = (c, d, N) => {
    const x = c % N,
        y = Math.floor(c / N);
    if (d === 1) return y ? c - N : -1;
    if (d === 2) return x < N - 1 ? c + 1 : -1;
    if (d === 4) return y < N - 1 ? c + N : -1;
    return x ? c - 1 : -1;
};
const ends = m => DIRS.filter(d => m & d);
// la déduction : ce que les bords et les voisins permettent, sans boucle et sans morceau coupé du puits
export function pipeSolve(N, tiles) {
    const M = N * N,
        can = tiles.map(m => [...new Set([0, 1, 2, 3].map(r => pipeTurn(m, r)))]),
        order = [],
        done = new Set();
    // 1 : relié, 0 : fermé, -1 : pas encore su
    const side = (c, d) => (can[c].every(m => m & d) ? 1 : can[c].some(m => m & d) ? -1 : 0);
    const keep = (c, d, open) => {
        const l = can[c].filter(m => !!(m & d) === open);
        if (l.length === can[c].length) return false;
        can[c] = l;
        return true;
    };
    for (;;) {
        let moved = false;
        for (let c = 0; c < M; c++)
            for (const d of DIRS) {
                const k = pipeNext(c, d, N);
                if (k < 0) moved = keep(c, d, false) || moved;
                else {
                    const q = side(k, pipeTurn(d, 2));
                    if (q >= 0) moved = keep(c, d, !!q) || moved;
                }
                if (!can[c].length) return null;
            }
        for (let c = 0; c < M; c++)
            if (can[c].length === 1 && !done.has(c)) {
                done.add(c);
                order.push(c);
            }
        if (done.size === M) return { sol: can.map(l => l[0]), order };
        if (moved) continue;
        const up = [...Array(M).keys()],
            root = c => (up[c] === c ? c : (up[c] = root(up[c])));
        for (let c = 0; c < M; c++) for (const d of [2, 4]) if (side(c, d) === 1) up[root(c)] = root(pipeNext(c, d, N));
        const out = {};
        for (let c = 0; c < M; c++)
            for (const d of DIRS) {
                if (side(c, d) >= 0) continue;
                const k = pipeNext(c, d, N);
                if (root(c) === root(k)) moved = keep(c, d, false) || moved;
                else (out[root(c)] = out[root(c)] || []).push([c, d]);
            }
        if (!moved) for (const l of Object.values(out)) if (l.length === 1) moved = keep(...l[0], true) || moved;
        if (!moved) return null;
    }
}
export function makePipes(size, seed) {
    const { N } = PIPE_SIZES[size],
        M = N * N,
        rand = puzzleRand(seed),
        int = n => Math.floor(rand() * n);
    for (let tries = 0; tries < 20000; tries++) {
        // un arbre qui pousse depuis le puits, sans croisement à quatre branches
        const mid = () => 1 + int(N - 2),
            well = mid() * N + mid(),
            sol = new Array(M).fill(0),
            seen = new Set([well]);
        const edge = DIRS.map(d => [well, d]);
        while (edge.length) {
            // plutôt au bout qu'au hasard : les tuyaux serpentent
            const i = rand() < 0.55 ? edge.length - 1 - int(Math.min(3, edge.length)) : int(edge.length),
                [c, d] = edge.splice(i, 1)[0],
                k = pipeNext(c, d, N);
            if (k < 0 || seen.has(k) || ends(sol[c]).length === 3) continue;
            sol[c] |= d;
            sol[k] |= pipeTurn(d, 2);
            seen.add(k);
            edge.push(...DIRS.map(q => [k, q]));
        }
        if (seen.size < M || ends(sol[well]).length < 2) continue;
        const d = pipeSolve(N, sol);
        if (!d) continue;
        const start = sol.map(m => pipeTurn(m, int(4))),
            vegs = {};
        sol.forEach((m, c) => ends(m).length === 1 && (vegs[c] = PIPE_VEGS[int(PIPE_VEGS.length)]));
        if (start.filter((m, c) => m !== sol[c]).length < M * 0.6) continue;
        return { N, size, seed, well, sol, start, vegs, order: d.order };
    }
    return null;
}

// ---------------- la partie ----------------
// pipes : le tuyau de chaque case, comme il est tourné ; fix : les cases posées par un indice
definePuzzle('irrigation', makePipes, g => ({ pipes: g.start.slice(), fix: {} }));
// les cases où l'eau arrive
export function pipeWet(g, pipes) {
    const wet = new Set([g.well]);
    for (const c of wet)
        for (const d of ends(pipes[c])) {
            const k = pipeNext(c, d, g.N);
            if (k >= 0 && pipes[k] & pipeTurn(d, 2)) wet.add(k);
        }
    return wet;
}
const checkPipes = (size, at) => {
    const { p, g } = puzzleGame('irrigation', size);
    return pipeWet(g, p.pipes).size === g.N ** 2 ? puzzleWin('irrigation', size, at) : {};
};
export function turnPipe(size, c, at) {
    const { p } = puzzleGame('irrigation', size);
    if (p.won) return {};
    if (p.fix[c]) return { fixed: true };
    p.pipes[c] = pipeTurn(p.pipes[c]);
    return { turned: true, ...checkPipes(size, at) };
}
// un indice met en place, pour de bon, le premier tuyau mal tourné
export function pipeHint(size, at) {
    const { p, g } = puzzleGame('irrigation', size);
    if (p.won) return null;
    p.hints++;
    const cell = g.order.find(c => p.pipes[c] !== g.sol[c]);
    p.pipes[cell] = g.sol[cell];
    p.fix[cell] = 1;
    return { cell, ...checkPipes(size, at) };
}
