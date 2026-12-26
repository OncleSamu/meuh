// Les Sentiers : relier chaque bête à sa mangeoire sans que deux chemins se croisent.
// Une grille n'est gardée que si elle n'a qu'une solution, même quand on laisse de l'herbe libre : la solution couvre alors tout le pré.
import { TRAIL_BEASTS, TRAIL_SIZES } from '../data/puzzles.js';
import { definePuzzle, puzzleGame, puzzleRand, puzzleWin } from './puzzles.js';
import { tourNext } from './tournee.js';

// compte les façons de relier les paires, jusqu'à deux. On avance case par case en ne retenant que ce qui sort vers le bas
// et vers la droite : 0 rien, k le chemin de la paire k, au-delà de K un bout de chemin encore sans bête (ses deux sorties ont le même numéro).
export function trailCount(N, ends) {
    const K = ends.length,
        mark = new Array(N * N).fill(0);
    ends.forEach((l, i) => l.forEach(c => (mark[c] = i + 1)));
    let now = new Map([[String.fromCharCode(...new Array(N + 1).fill(0)), 1]]);
    for (let c = 0; c < N * N; c++) {
        const x = c % N,
            right = x < N - 1,
            down = c < N * (N - 1),
            k = mark[c],
            next = new Map();
        for (const [key, n] of now) {
            const s = [...key].map(z => z.charCodeAt(0)),
                up = s[x],
                left = s[N];
            // d : ce qui sort vers le bas, r : vers la droite ; le bout sans bête `from` prend le numéro `to`
            const put = (d, r, from = -1, to = 0) => {
                const t = s.slice(),
                    names = {};
                t[x] = d;
                t[N] = r;
                let free = K,
                    o = '';
                for (let v of t) {
                    if (v === from) v = to;
                    o += String.fromCharCode(v <= K ? v : (names[v] = names[v] || ++free));
                }
                next.set(o, Math.min(2, (next.get(o) || 0) + n));
            };
            const out = v => {
                if (down) put(v, 0);
                if (right) put(0, v);
            };
            if (k) {
                const v = up || left;
                if (up && left) continue;
                if (!v) out(k);
                else if (v === k) put(0, 0);
                else if (v > K) put(0, 0, v, k);
            } else if (!up && !left) {
                put(0, 0);
                if (down && right) put(99, 99);
            } else if (!up || !left) out(up || left);
            else if (up === left) up <= K && put(0, 0);
            else if (up > K) put(0, 0, up, left);
            else if (left > K) put(0, 0, left, up);
        }
        now = next;
    }
    return Math.min(
        2,
        [...now.values()].reduce((a, b) => a + b, 0),
    );
}
export function makeTrails(size, seed) {
    const { N, pairs, long } = TRAIL_SIZES[size],
        rand = puzzleRand(seed),
        int = n => Math.floor(rand() * n);
    const mix = l => {
        for (let i = l.length - 1; i > 0; i--) {
            const j = int(i + 1);
            [l[i], l[j]] = [l[j], l[i]];
        }
        return l;
    };
    for (let tries = 0; tries < 5000; tries++) {
        // un chemin par rangée, puis chacun prend des cases au bout des autres, sans jamais se toucher lui-même
        let paths = [...Array(N).keys()].map(y => [...Array(N).keys()].map(x => y * N + x));
        const own = [];
        paths.forEach(p => p.forEach(c => (own[c] = p)));
        const touch = (c, p, but) => tourNext(c, N).some(k => own[k] === p && k !== but);
        for (let i = 0; i < N * N * 20; i++) {
            const p = paths[int(paths.length)];
            if (rand() < 0.5) p.reverse();
            const e = p[p.length - 1],
                near = tourNext(e, N),
                k = near[int(near.length)],
                q = own[k];
            if (q === p || touch(k, p, e)) continue;
            if (q[0] === k) q.reverse();
            if (q[q.length - 1] !== k) continue;
            if (q.length > 3) {
                q.pop();
                p.push(k);
                own[k] = p;
            } else if (paths.length > pairs) {
                // un petit chemin en trop : l'autre l'avale
                q.reverse();
                if (q.some(c => touch(c, p, c === k ? e : -1))) continue;
                for (const c of q) {
                    p.push(c);
                    own[c] = p;
                }
                paths = paths.filter(z => z !== q);
            }
        }
        // ni trop de sauts de puce, ni un chemin qui remplit tout, ni des lignes droites
        const turns = p => p.filter((c, i) => i && i < p.length - 1 && p[i + 1] - c !== c - p[i - 1]).length;
        if (paths.length !== pairs || paths.some(p => p.length > long) || paths.filter(p => p.length < 4).length > 1) continue;
        if (paths.filter(p => turns(p) > 1).length < pairs - 2) continue;
        const sol = mix(paths.map(p => (rand() < 0.5 ? p.slice().reverse() : p.slice())));
        if (
            trailCount(
                N,
                sol.map(p => [p[0], p[p.length - 1]]),
            ) !== 1
        )
            continue;
        return { N, size, seed, sol, beasts: mix(Object.keys(TRAIL_BEASTS)).slice(0, pairs) };
    }
    return null;
}

// ---------------- la partie ----------------
// paths : le chemin de chaque paire, depuis la bête ou depuis la mangeoire ; fix : ceux tracés par un indice
definePuzzle('sentiers', makeTrails, () => ({ paths: {}, fix: {} }));
// les deux bouts d'une paire : la bête, puis sa mangeoire
export const trailEnds = (g, i) => [g.sol[i][0], g.sol[i][g.sol[i].length - 1]];
const endAt = (g, c) => g.sol.findIndex((_, i) => trailEnds(g, i).includes(c));
const pathAt = (p, c) => +(Object.keys(p.paths).find(i => p.paths[i].includes(c)) ?? -1);
export const trailDone = (g, p, i) => {
    const l = p.paths[i];
    return !!l && trailEnds(g, i).every(c => l[0] === c || l[l.length - 1] === c) && l.length > 1;
};
const checkTrails = (size, at) => {
    const { p, g } = puzzleGame('sentiers', size);
    return g.sol.every((_, i) => trailDone(g, p, i)) ? puzzleWin('sentiers', size, at) : {};
};
// le doigt se pose : une bête ou une mangeoire recommence son chemin, un chemin reprend de la case touchée. Rend la paire tenue
export function trailTake(size, c) {
    const { p, g } = puzzleGame('sentiers', size),
        end = endAt(g, c),
        i = end >= 0 ? end : pathAt(p, c);
    if (p.won || i < 0) return {};
    if (p.fix[i]) return { fixed: true, i };
    const old = p.paths[i];
    p.paths[i] = end >= 0 ? [c] : old.slice(0, old.indexOf(c) + 1);
    return { i, changed: !!old && old.length !== p.paths[i].length };
}
// avance d'une case, ou revient sur son propre chemin ; rend { ok } ou { why }
function trailStep(p, g, i, k) {
    const l = p.paths[i],
        back = l.indexOf(k);
    if (back >= 0) {
        l.length = back + 1;
        return { ok: true };
    }
    if (l.length > 1 && trailEnds(g, i).includes(l[l.length - 1])) return { why: 'end' };
    const e = endAt(g, k);
    if (e >= 0 && e !== i) return { why: trailEnds(g, e)[0] === k ? 'beast' : 'trough', who: g.beasts[e] };
    if (pathAt(p, k) >= 0) return { why: 'cross' };
    l.push(k);
    return { ok: true };
}
// le doigt va plus vite que les cases : le chemin suit jusqu'à lui
export function trailTo(size, i, to, at) {
    const { p, g } = puzzleGame('sentiers', size),
        N = g.N,
        l = p.paths[i];
    if (p.won || !l || p.fix[i]) return {};
    if (l.includes(to)) trailStep(p, g, i, to);
    for (let n = 0; n < 2 * N; n++) {
        const h = l[l.length - 1],
            dx = (to % N) - (h % N),
            dy = Math.floor(to / N) - Math.floor(h / N);
        if (!dx && !dy) break;
        const ways = [dx && h + Math.sign(dx), dy && h + Math.sign(dy) * N];
        if (Math.abs(dy) > Math.abs(dx)) ways.reverse();
        const [one, two] = [dx || dy ? ways[0] : null, dx && dy ? ways[1] : null];
        let r = trailStep(p, g, i, one);
        if (!r.ok && two !== null) {
            const q = trailStep(p, g, i, two);
            if (q.ok) r = q;
        }
        if (!r.ok) return r;
    }
    return checkTrails(size, at);
}
// le doigt se lève : une bête touchée sans tracer n'a plus de chemin
export function trailDrop(size, i) {
    const { p } = puzzleGame('sentiers', size);
    if (!p.won && p.paths[i] && p.paths[i].length < 2) delete p.paths[i];
}
// un indice trace pour de bon un chemin qui n'est pas le bon, et coupe ceux qui le gênent
export function trailHint(size, at) {
    const { p, g } = puzzleGame('sentiers', size);
    if (p.won) return null;
    p.hints++;
    const flat = l => (l[0] > l[l.length - 1] ? l.slice().reverse() : l).join();
    const i = g.sol.findIndex((l, k) => !p.paths[k] || flat(p.paths[k]) !== flat(l));
    p.paths[i] = g.sol[i].slice();
    p.fix[i] = 1;
    for (const k in p.paths) {
        if (+k === i) continue;
        const cut = p.paths[k].findIndex(c => g.sol[i].includes(c));
        if (cut >= 0) p.paths[k].length = cut;
        trailDrop(size, k);
    }
    return { i, beast: g.beasts[i], ...checkTrails(size, at) };
}
