// Les casse-tête du jour (1.257 : Les Enclos ; 1.258 : Les Ruches et La Tournée) : ce qu'ils ont en commun.
// Chaque jeu range sa partie dans state.stats[jeu] : { day, g: { petite: { k, hints, won, got, …sa partie } }, n, streak, last }.
import { state } from '../core/state.js';
import { today } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { PUZZLES, PUZZLE_PAY, PUZZLE_SIZES } from '../data/puzzles.js';
import { addXp, earn } from './player.js';
import { orderTarget } from './orders.js';

export const puzzleRand = seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// make : fabrique une grille (taille, graine) ; blank : une partie vide sur cette grille
const GAMES = {};
export const definePuzzle = (kind, make, blank) => (GAMES[kind] = { make, blank });

export const puzzleOpen = kind => state.level >= PUZZLES[kind].lvl;
export function puzzleData(kind) {
    const D = (state.stats[kind] = state.stats[kind] || { day: '', g: {}, n: 0, streak: 0, last: '' });
    const d = dateKey(today());
    if (D.day !== d) Object.assign(D, { day: d, g: {} });
    return D;
}
const grids = new Map();
// k : 0 pour la grille du jour, la même chez tout le monde, puis les grilles en plus
export function puzzleGame(kind, size) {
    const D = puzzleData(kind),
        k = D.g[size] ? D.g[size].k : 0,
        key = `${kind === 'enclos' ? '' : kind + ':'}${D.day}:${size}:${k}`;
    if (!grids.has(key)) {
        if (grids.size > 24) grids.clear();
        let h = 2166136261;
        for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
        grids.set(key, GAMES[kind].make(size, h >>> 1));
    }
    const g = grids.get(key);
    D.g[size] = D.g[size] || { k: 0, hints: 0, won: false, ...GAMES[kind].blank(g) };
    return { p: D.g[size], g };
}
export const puzzleDone = (kind, size) => {
    const p = puzzleData(kind).g[size];
    return !!(p && (p.won || p.k));
};
export const puzzleTodo = kind => Object.keys(PUZZLE_SIZES).filter(s => !puzzleDone(kind, s)).length;
export function puzzlePay(kind, size) {
    const { p } = puzzleGame(kind, size);
    if (p.k) return { coins: 0, xp: 0 };
    const part = PUZZLE_SIZES[size].pay * Math.max(PUZZLE_PAY.min, 1 - PUZZLE_PAY.hint * p.hints);
    const coins = Math.max(5, Math.round((orderTarget() * part) / 5) * 5);
    return { coins, xp: Math.max(1, Math.round(coins * PUZZLE_PAY.xp)) };
}
// les jours de suite avec au moins une grille du jour finie
export const puzzleStreak = kind => {
    const D = puzzleData(kind),
        y = today();
    y.setDate(y.getDate() - 1);
    return D.last === D.day || D.last === dateKey(y) ? D.streak : 0;
};
export function puzzleWin(kind, size, at) {
    const { p } = puzzleGame(kind, size);
    if (p.won) return {};
    const D = puzzleData(kind),
        pay = puzzlePay(kind, size);
    p.won = true;
    D.n++;
    if (!p.k) {
        if (D.last !== D.day) {
            D.streak = puzzleStreak(kind) + 1;
            D.last = D.day;
        }
        p.got = pay;
        earn(pay.coins, at);
        addXp(pay.xp, at);
    }
    return { won: true, ...pay };
}
export function clearPuzzle(kind, size) {
    const { p, g } = puzzleGame(kind, size);
    if (!p.won) Object.assign(p, GAMES[kind].blank(g));
}
export function nextPuzzle(kind, size) {
    const { p } = puzzleGame(kind, size),
        D = puzzleData(kind);
    if (!p.won) return;
    D.g[size] = { k: p.k + 1 };
    const { g } = puzzleGame(kind, size);
    Object.assign(D.g[size], { hints: 0, won: false, ...GAMES[kind].blank(g) });
}
