// Jour et Nuit : autant de soleils que de lunes sur chaque rangée et chaque colonne, jamais trois pareils à la suite.
// Entre deux cases, « = » les veut pareilles et « × » différentes. Une grille n'est gardée que si la déduction seule la résout.
import { NIGHT_SIZES } from '../data/puzzles.js';
import { definePuzzle, puzzleGame, puzzleRand, puzzleWin } from './puzzles.js';

// les rangées puis les colonnes, chacune par ses cases
const linesOf = N => [...Array(N).keys()].flatMap(i => [[...Array(N).keys()].map(k => i * N + k), [...Array(N).keys()].map(k => k * N + i)]);
// toutes les façons de remplir une ligne de N cases (1 soleil, 2 lune)
const FILLS = {};
function fillsOf(N) {
    if (FILLS[N]) return FILLS[N];
    const out = [];
    const go = l => {
        const k = l.length;
        if (k > 2 && l[k - 1] === l[k - 2] && l[k - 2] === l[k - 3]) return;
        if (l.filter(v => v === 1).length > N / 2 || l.filter(v => v === 2).length > N / 2) return;
        if (k === N) return void out.push(l);
        go([...l, 1]);
        go([...l, 2]);
    };
    go([]);
    return (FILLS[N] = out);
}
// la déduction. Facile : une paire, un trou entre deux pareils, une moitié déjà complète, un signe. Sinon : la ligne entière.
export function nightSolve(g, start, hard = true) {
    const { N, signs } = g,
        v = new Array(N * N).fill(0),
        order = [],
        lines = linesOf(N);
    let need = false;
    const set = (c, x) => {
        if (v[c]) return false;
        v[c] = x;
        if (!start[c]) order.push(c);
        return true;
    };
    for (const c in start) set(+c, start[c]);
    for (;;) {
        let moved = false;
        for (const [a, b, same] of signs) {
            if (v[a] && !v[b]) moved = set(b, same ? v[a] : 3 - v[a]) || moved;
            else if (v[b] && !v[a]) moved = set(a, same ? v[b] : 3 - v[b]) || moved;
        }
        for (const l of lines) {
            for (let i = 0; i + 2 < N; i++) {
                const t = [l[i], l[i + 1], l[i + 2]],
                    hole = t.filter(c => !v[c]),
                    full = t.filter(c => v[c]);
                if (hole.length === 1 && v[full[0]] === v[full[1]]) moved = set(hole[0], 3 - v[full[0]]) || moved;
            }
            for (const x of [1, 2]) if (l.filter(c => v[c] === x).length === N / 2) for (const c of l) if (!v[c]) moved = set(c, 3 - x) || moved;
        }
        if (v.every(Boolean)) return { v, order, need };
        if (moved) continue;
        if (!hard) return null;
        for (const l of lines) {
            const rel = signs.flatMap(([a, b, same]) => (l.includes(a) && l.includes(b) ? [[l.indexOf(a), l.indexOf(b), same]] : []));
            const ok = fillsOf(N).filter(f => f.every((x, i) => !v[l[i]] || v[l[i]] === x) && rel.every(([a, b, same]) => (f[a] === f[b]) === same));
            if (!ok.length) return null;
            const i = l.findIndex((c, k) => !v[c] && ok.every(f => f[k] === ok[0][k]));
            if (i < 0) continue;
            moved = set(l[i], ok[0][i]);
            need = true;
            break;
        }
        if (!moved) return null;
    }
}
export function makeNight(size, seed) {
    const { N, signs: most, hard } = NIGHT_SIZES[size],
        rand = puzzleRand(seed),
        mix = l => {
            for (let i = l.length - 1; i > 0; i--) {
                const k = Math.floor(rand() * (i + 1));
                [l[i], l[k]] = [l[k], l[i]];
            }
            return l;
        };
    for (let tries = 0; tries < 400; tries++) {
        // une grille pleine, rangée par rangée
        const rows = [];
        const go = () => {
            if (rows.length === N) return true;
            for (const f of mix(fillsOf(N).slice())) {
                const k = rows.length;
                if (f.some((x, i) => (k > 1 && rows[k - 1][i] === x && rows[k - 2][i] === x) || rows.filter(r => r[i] === x).length === N / 2)) continue;
                rows.push(f);
                if (go()) return true;
                rows.pop();
            }
            return false;
        };
        go();
        const sol = rows.flat(),
            pairs = [];
        for (let c = 0; c < N * N; c++) {
            if (c % N < N - 1) pairs.push([c, c + 1]);
            if (c < N * (N - 1)) pairs.push([c, c + N]);
        }
        const g = {
            N,
            size,
            seed,
            sol,
            signs: mix(pairs)
                .slice(0, most)
                .map(([a, b]) => [a, b, sol[a] === sol[b]]),
        };
        // on retire les cases données une à une, tant que la grille se déduit encore
        const start = Object.fromEntries(sol.map((x, c) => [c, x]));
        for (const c of mix([...sol.keys()])) {
            delete start[c];
            if (!nightSolve(g, start, hard)) start[c] = sol[c];
        }
        const d = nightSolve(g, start, hard);
        if (d.need === hard && Object.keys(start).length) return Object.assign(g, { start, order: d.order });
    }
    return null;
}

// ---------------- la partie ----------------
// marks : { case: 1 (soleil) ou 2 (lune) }, sans les cases données
definePuzzle('nuit', makeNight, () => ({ marks: {} }));
export const nightAt = (g, p, c) => g.start[c] || p.marks[c] || 0;
// les cases qui se contredisent, et la première raison : { t: 'three' | 'many' | 'sign', v, row, same }
export function nightFaults(g, p) {
    const { N, signs } = g,
        at = c => nightAt(g, p, c),
        bad = new Set();
    let why = null;
    const say = (cells, w) => {
        cells.forEach(c => bad.add(c));
        why = why || w;
    };
    linesOf(N).forEach((l, n) => {
        for (let i = 0; i + 2 < N; i++)
            if (at(l[i]) && at(l[i]) === at(l[i + 1]) && at(l[i]) === at(l[i + 2])) say([l[i], l[i + 1], l[i + 2]], { t: 'three', v: at(l[i]) });
        for (const x of [1, 2]) {
            const k = l.filter(c => at(c) === x);
            if (k.length > N / 2) say(k, { t: 'many', v: x, row: !(n % 2) });
        }
    });
    for (const [a, b, same] of signs) if (at(a) && at(b) && (at(a) === at(b)) !== same) say([a, b], { t: 'sign', same });
    return { bad, why };
}
export const nightLeft = (g, p) => g.N ** 2 - Object.keys(g.start).length - Object.keys(p.marks).length;
export function markNight(size, c, v, at) {
    const { p, g } = puzzleGame('nuit', size);
    if (p.won || g.start[c]) return {};
    if (v) p.marks[c] = v;
    else delete p.marks[c];
    return !nightLeft(g, p) && !nightFaults(g, p).why ? puzzleWin('nuit', size, at) : {};
}
// un indice retire les cases fausses, sinon il remplit la première que la déduction trouve
export function nightHint(size, at) {
    const { p, g } = puzzleGame('nuit', size);
    if (p.won) return null;
    p.hints++;
    const bad = Object.keys(p.marks).filter(c => p.marks[c] !== g.sol[c]);
    if (bad.length) {
        bad.forEach(c => delete p.marks[c]);
        return { bad: bad.length };
    }
    const cell = g.order.find(c => !p.marks[c]);
    return { cell, v: g.sol[cell], ...markNight(size, cell, g.sol[cell], at) };
}
