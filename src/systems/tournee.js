// La Tournée : un seul trait qui passe par toutes les cases et s'arrête aux maisons dans l'ordre. Les haies ne se traversent pas.
import { TOUR_SIZES } from '../data/puzzles.js';
import { definePuzzle, puzzleGame, puzzleRand, puzzleWin } from './puzzles.js';

export const tourEdge = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const tourNext = (c, N) => {
    const x = c % N,
        y = (c / N) | 0,
        o = [];
    if (x) o.push(c - 1);
    if (x < N - 1) o.push(c + 1);
    if (y) o.push(c - N);
    if (y < N - 1) o.push(c + N);
    return o;
};
// cherche un trajet autre que `skip` ; rend le trajet, null s'il n'y en a pas, undefined si c'est trop long à savoir
export function otherTour(g, skip, budget = 60000) {
    const { N, stops, hedges } = g,
        all = N * N,
        walls = new Set(hedges),
        rank = new Array(all).fill(0);
    stops.forEach((c, i) => (rank[c] = i + 1));
    const nb = [...Array(all).keys()].map(c => tourNext(c, N).filter(k => !walls.has(tourEdge(c, k)))),
        end = stops[stops.length - 1];
    const seen = new Array(all).fill(false),
        path = [stops[0]];
    let nodes = 0,
        found = null;
    seen[stops[0]] = true;
    const fits = head => {
        // chaque case libre doit garder deux issues (une pour l'arrivée), et toutes rester reliées
        let free = 0,
            start = -1;
        for (let c = 0; c < all; c++) {
            if (seen[c]) continue;
            free++;
            start = c;
            let n = 0;
            for (const k of nb[c]) if (!seen[k] || k === head) n++;
            if (n < (c === end ? 1 : 2)) return false;
        }
        if (!free) return true;
        const st = [start],
            vis = new Set(st);
        while (st.length) for (const k of nb[st.pop()]) if (!seen[k] && !vis.has(k)) vis.add(k), st.push(k);
        return vis.size === free;
    };
    const go = (c, want) => {
        if (found || nodes > budget) return;
        nodes++;
        if (path.length === all) {
            if (!skip || path.some((v, i) => v !== skip[i])) found = path.slice();
            return;
        }
        if (!fits(c)) return;
        for (const k of nb[c]) {
            if (seen[k] || (rank[k] && rank[k] !== want) || (k === end && path.length !== all - 1)) continue;
            seen[k] = true;
            path.push(k);
            go(k, rank[k] ? want + 1 : want);
            path.pop();
            seen[k] = false;
        }
    };
    go(stops[0], 2);
    return found || (nodes > budget ? undefined : null);
}
export function makeTour(size, seed) {
    const { N, stops: S, hedges: H } = TOUR_SIZES[size],
        all = N * N,
        rand = puzzleRand(seed),
        int = n => Math.floor(rand() * n);
    for (let tries = 0; tries < 400; tries++) {
        // un trajet en lacets, brassé : on relie un bout à une case voisine et on retourne la boucle
        let p = [...Array(all).keys()].map(i => {
            const y = (i / N) | 0;
            return y * N + (y % 2 ? N - 1 - (i % N) : i % N);
        });
        for (let i = 0; i < all * 14; i++) {
            if (rand() < 0.5) p.reverse();
            const k = tourNext(p[0], N).filter(c => c !== p[1]),
                at = p.indexOf(k[int(k.length)]);
            p = [...p.slice(0, at).reverse(), ...p.slice(at)];
        }
        const cut = new Set([0, all - 1]);
        while (cut.size < S) {
            const i = 1 + int(all - 2);
            if (![...cut].some(k => Math.abs(k - i) < 2)) cut.add(i);
        }
        const g = { N, size, seed, path: p, stops: [...cut].sort((a, b) => a - b).map(i => p[i]), hedges: [] };
        const mine = new Set(p.slice(1).map((c, i) => tourEdge(p[i], c)));
        for (;;) {
            const o = otherTour(g, p);
            if (o === null) return g;
            if (o === undefined || g.hedges.length >= H) break;
            // une haie barre l'autre trajet
            const bad = o
                .slice(1)
                .map((c, i) => tourEdge(o[i], c))
                .filter(e => !mine.has(e));
            g.hedges.push(bad[int(bad.length)]);
        }
    }
    return null;
}

// ---------------- la partie ----------------
definePuzzle('tournee', makeTour, g => ({ path: [g.stops[0]] }));
// avance d'une case, ou recule si c'est la précédente ; rend { ok } ou { why }
export function tourStep(size, k) {
    const { p, g } = puzzleGame('tournee', size),
        { path } = p,
        head = path[path.length - 1];
    if (p.won || !tourNext(head, g.N).includes(k)) return {};
    if (g.hedges.includes(tourEdge(head, k))) return { why: 'hedge' };
    if (path[path.length - 2] === k) {
        path.pop();
        return { ok: true };
    }
    if (path.includes(k)) return { why: 'seen' };
    if (head === g.stops[g.stops.length - 1]) return { why: 'end' };
    const i = g.stops.indexOf(k),
        want = path.filter(c => g.stops.includes(c)).length;
    if (i >= 0 && i !== want) return { why: 'order', want: want + 1 };
    path.push(k);
    return { ok: true };
}
// le doigt va plus vite que les cases : le camion suit la ligne jusqu'à lui
export function tourTo(size, to, at) {
    const { p, g } = puzzleGame('tournee', size),
        N = g.N;
    let why = null;
    for (let i = 0; i < 2 * N; i++) {
        const h = p.path[p.path.length - 1],
            dx = (to % N) - (h % N),
            dy = Math.floor(to / N) - Math.floor(h / N);
        if (!dx && !dy) break;
        const across = dx ? h + Math.sign(dx) : null,
            down = dy ? h + Math.sign(dy) * N : null;
        const [one, two] = Math.abs(dx) >= Math.abs(dy) ? [across, down] : [down, across];
        let r = tourStep(size, one);
        if (!r.ok && two !== null) {
            const q = tourStep(size, two);
            if (q.ok) r = q;
        }
        if (!r.ok) {
            why = r.why ? r : null;
            break;
        }
    }
    if (p.path.length === N * N && !p.won) return puzzleWin('tournee', size, at);
    return why || {};
}
// toucher la route : le camion y revient
export function tourBack(size, k) {
    const { p } = puzzleGame('tournee', size),
        i = p.path.indexOf(k);
    if (p.won || i < 0) return false;
    p.path.length = i + 1;
    return true;
}
// un indice ramène le camion sur la bonne route, sinon il l'avance de quelques cases
export function tourHint(size, at) {
    const { p, g } = puzzleGame('tournee', size);
    if (p.won) return null;
    p.hints++;
    const i = p.path.findIndex((k, j) => k !== g.path[j]);
    if (i > 0) {
        p.path.length = i;
        return { bad: 1 };
    }
    const from = p.path.length,
        stop = g.path.findIndex((k, j) => j >= from && g.stops.includes(k));
    p.path = g.path.slice(0, Math.min(stop + 1, from + 4));
    return p.path.length === g.N ** 2 ? puzzleWin('tournee', size, at) : {};
}
