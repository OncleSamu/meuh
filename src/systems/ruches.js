// Les Ruches : une ruche par rangée, par colonne et par parcelle de fleurs, sans que deux ruches se touchent.
// Comme pour Les Enclos, une grille n'est gardée que si la déduction seule la résout.
import { HIVE_SIZES } from '../data/puzzles.js';
import { definePuzzle, puzzleGame, puzzleRand, puzzleWin } from './puzzles.js';

const near = (c, N) => {
    const x = c % N,
        y = (c / N) | 0,
        o = [];
    if (x) o.push(c - 1);
    if (x < N - 1) o.push(c + 1);
    if (y) o.push(c - N);
    if (y < N - 1) o.push(c + N);
    return o;
};
// deux ruches se gênent : même rangée, même colonne, même parcelle ou cases voisines, en diagonale aussi
export function hiveClash(g, a, b) {
    const { N, zone } = g,
        ax = a % N,
        ay = (a / N) | 0,
        bx = b % N,
        by = (b / N) | 0;
    if (a === b) return null;
    if (Math.abs(ax - bx) <= 1 && Math.abs(ay - by) <= 1) return 'touch';
    return ay === by ? 'row' : ax === bx ? 'col' : zone[a] === zone[b] ? 'zone' : null;
}
// la déduction : une case est écartée si y poser une ruche ne laisse plus de place à une rangée, une colonne ou une parcelle
export function hiveSolve(g) {
    const { N, zone } = g,
        units = [];
    for (let i = 0; i < N; i++) {
        units.push(
            [...Array(N).keys()].map(k => i * N + k),
            [...Array(N).keys()].map(k => k * N + i),
            zone.flatMap((z, c) => (z === i ? [c] : [])),
        );
    }
    const open = new Array(N * N).fill(true),
        order = [];
    // blocked[a * M + b] : une ruche en a interdit la case b
    const M = N * N,
        blocked = new Uint8Array(M * M);
    for (let a = 0; a < M; a++) for (let b = a + 1; b < M; b++) if (hiveClash(g, a, b)) blocked[a * M + b] = blocked[b * M + a] = 1;
    let hard = 0;
    const done = new Set();
    for (;;) {
        let moved = false;
        for (const u of units) {
            const l = u.filter(c => open[c]);
            if (!l.length) return null;
            if (l.length === 1 && !done.has(l[0])) {
                done.add(l[0]);
                order.push(l[0]);
                for (let c = 0; c < M; c++) if (blocked[l[0] * M + c]) open[c] = false;
                moved = true;
            }
        }
        if (done.size === N) return { order, hard };
        if (moved) continue;
        const live = units.map(u => u.filter(c => open[c]));
        for (let c = 0; c < N * N; c++)
            if (open[c] && !done.has(c) && live.some(l => l.every(k => k !== c && blocked[c * M + k]))) {
                open[c] = false;
                moved = true;
            }
        hard++;
        if (!moved) return null;
    }
}
// une réponse différente de la bonne, ou null
function otherHives(g) {
    const { N, zone, sol } = g,
        l = [],
        cols = new Set(),
        zs = new Set();
    let out = null;
    const go = y => {
        if (y === N) return void (l.some((c, i) => c !== sol[i]) && (out = l.slice()));
        for (let x = 0; x < N && !out; x++) {
            const c = y * N + x;
            if (cols.has(x) || zs.has(zone[c]) || (y && Math.abs((l[y - 1] % N) - x) < 2)) continue;
            cols.add(x), zs.add(zone[c]), l.push(c);
            go(y + 1);
            cols.delete(x), zs.delete(zone[c]), l.pop();
        }
    };
    go(0);
    return out;
}
// la parcelle reste d'un seul tenant si on lui retire cette case
function holds(zone, c, N) {
    const rest = zone.flatMap((z, k) => (z === zone[c] && k !== c ? [k] : [])),
        seen = new Set([rest[0]]),
        st = [rest[0]];
    while (st.length) for (const k of near(st.pop(), N)) if (k !== c && zone[k] === zone[c] && !seen.has(k)) seen.add(k), st.push(k);
    return rest.length && seen.size === rest.length;
}
export function makeHives(size, seed) {
    const { N, hard } = HIVE_SIZES[size],
        rand = puzzleRand(seed),
        int = n => Math.floor(rand() * n);
    for (let tries = 0; tries < 40000; tries++) {
        const cols = [],
            left = [...Array(N).keys()];
        for (let y = 0; y < N; y++) {
            const ok = left.filter(x => !y || Math.abs(x - cols[y - 1]) > 1);
            if (!ok.length) break;
            const x = ok[int(ok.length)];
            cols.push(x);
            left.splice(left.indexOf(x), 1);
        }
        if (cols.length < N) continue;
        const zone = new Array(N * N).fill(-1),
            sol = cols.map((x, y) => y * N + x);
        sol.forEach((c, i) => (zone[c] = i));
        // des parcelles de tailles inégales : c'est ce qui donne prise à la logique
        const w = sol.map(() => 0.12 + rand() ** 2 * 2);
        let edge = sol.flatMap(c =>
            near(c, N)
                .filter(k => zone[k] < 0)
                .map(k => [c, k]),
        );
        while (edge.length) {
            let t = 0;
            for (const [c] of edge) t += w[zone[c]];
            t *= rand();
            const [c, k] = edge.find(([a]) => (t -= w[zone[a]]) <= 0) || edge[0];
            zone[k] = zone[c];
            edge = edge
                .filter(e => e[1] !== k)
                .concat(
                    near(k, N)
                        .filter(q => zone[q] < 0)
                        .map(q => [k, q]),
                );
        }
        const g = { N, size, seed, zone, sol };
        // tant qu'une autre réponse existe, une de ses cases change de parcelle
        let k = 0;
        for (; k < 60; k++) {
            const o = otherHives(g);
            if (!o) break;
            const moves = o
                .filter(c => !sol.includes(c))
                .flatMap(c =>
                    near(c, N)
                        .filter(q => zone[q] !== zone[c])
                        .map(q => [c, zone[q]]),
                )
                .filter(([c]) => holds(zone, c, N));
            if (!moves.length) break;
            const [c, z] = moves[int(moves.length)];
            zone[c] = z;
        }
        const count = new Array(N).fill(0);
        zone.forEach(z => count[z]++);
        if (count.filter(n => n === 1).length > (N > 6 ? 0 : 1) || Math.max(...count) > N * 2.6) continue;
        const d = hiveSolve(g);
        if (d && d.hard >= hard) return Object.assign(g, d);
    }
    return null;
}

// ---------------- la partie ----------------
// marks : { case: 1 (écartée) ou 2 (une ruche) }
definePuzzle('ruches', makeHives, () => ({ marks: {} }));
export const hivesOf = p =>
    Object.keys(p.marks)
        .filter(k => p.marks[k] === 2)
        .map(Number);
// les ruches qui se gênent, et la première raison
export function hiveFaults(g, p) {
    const l = hivesOf(p),
        bad = new Set();
    let why = null;
    l.forEach((a, i) =>
        l.slice(i + 1).forEach(b => {
            const w = hiveClash(g, a, b);
            if (!w) return;
            bad.add(a).add(b);
            why = why || w;
        }),
    );
    return { bad, why };
}
export function markHive(size, c, v, at) {
    const { p, g } = puzzleGame('ruches', size);
    if (p.won) return {};
    if (v) p.marks[c] = v;
    else delete p.marks[c];
    return hivesOf(p).length === g.N && !hiveFaults(g, p).why ? puzzleWin('ruches', size, at) : {};
}
// un indice retire les marques fausses, sinon il pose la ruche que la déduction trouve en premier
export function hiveHint(size, at) {
    const { p, g } = puzzleGame('ruches', size);
    if (p.won) return null;
    p.hints++;
    const bad = Object.keys(p.marks).filter(k => (p.marks[k] === 2) !== g.sol.includes(+k));
    if (bad.length) {
        bad.forEach(k => delete p.marks[k]);
        return { bad: bad.length };
    }
    return markHive(
        size,
        g.order.find(k => p.marks[k] !== 2),
        2,
        at,
    );
}
