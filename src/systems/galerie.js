// La galerie des machines (1.282) : la mise, le tour, les tours gratuits en cours et le jackpot, rangés dans la bourse du casino.
import { now } from '../core/clock.js';
import { GALERIE, SLOTS } from '../data/galerie.js';
import { casino, casinoGrade, casinoOpen, tableMax } from './casino.js';
import { projectDone } from './story.js';
import { drawStops, payStops, stakeAt } from './rouleaux.js';

const HOUR = 3600e3;
export function galerie() {
    const c = casino(),
        g = (c.mach = c.mach || {}),
        j = SLOTS.trefle.jackpot;
    if (!Number.isFinite(g.pot)) Object.assign(g, { pot: j.seed, potAt: now(), jack: 0 });
    g.k = g.k || 0;
    g.m = g.m || {};
    for (const [id, m] of Object.entries(SLOTS)) {
        const s = (g.m[id] = g.m[id] || { coin: m.coins[Math.min(2, m.coins.length - 1)], stops: m.strips.map((_, i) => i * 3 + 2), n: 0, best: 0, free: null });
        if (!m.coins.includes(s.coin)) s.coin = m.coins[0];
        if (!Array.isArray(s.stops) || s.stops.length !== m.strips.length) s.stops = m.strips.map(() => 0);
    }
    // les villageois jouent aussi : le jackpot monte pendant l'absence
    const t = now();
    if (t > g.potAt) {
        g.pot = Math.min(j.cap, g.pot + ((t - g.potAt) / HOUR) * j.hour);
        g.potAt = t;
    } else if (t < g.potAt - HOUR) g.potAt = t;
    return g;
}
export const galerieOpen = () => casinoOpen() && projectDone(GALERIE.room);
export const reelOpen = id => casinoOpen() && projectDone(SLOTS[id].project);
export const reelState = id => galerie().m[id];
export const jackpotNow = () => Math.floor(galerie().pot);

// ---------------- la mise ----------------
export const coinsAllowed = id => SLOTS[id].coins.filter(v => stakeAt(SLOTS[id], v) <= tableMax());
export function setCoin(id, v) {
    const s = reelState(id);
    if (s.free || !coinsAllowed(id).includes(v)) return false;
    s.coin = v;
    return true;
}
export const reelStake = id => stakeAt(SLOTS[id], reelState(id).coin);
export const reelCan = id => reelOpen(id) && (!!reelState(id).free || (coinsAllowed(id).includes(reelState(id).coin) && casino().purse >= reelStake(id)));

// ---------------- un tour ----------------
// Tout est réglé et rangé ici, avant que les rouleaux tournent. Quitter la machine pendant le tour ne change rien.
export function reelSpin(id, rand = Math.random) {
    if (!reelCan(id)) return null;
    const m = SLOTS[id],
        c = casino(),
        g = galerie(),
        s = g.m[id],
        free = s.free,
        stake = free ? 0 : reelStake(id),
        before = casinoGrade(),
        coin = free ? free.coin : s.coin;
    c.purse -= stake;
    if (m.jackpot) g.pot = Math.min(m.jackpot.cap, g.pot + stake * m.jackpot.part);
    const from = s.stops,
        stops = drawStops(m, rand),
        pot = Math.floor(g.pot),
        res = payStops(m, stops, coin, { mul: free ? m.freeMul : 1, pot });
    s.stops = stops;
    s.n++;
    c.purse += res.pay;
    c.staked += stake;
    c.won += res.pay;
    s.best = Math.max(s.best, res.pay);
    c.best = Math.max(c.best, res.pay - stake);
    const jackpot = res.hits.some(h => h.jackpot);
    if (jackpot) {
        g.pot = m.jackpot.seed;
        g.jack++;
    }
    let done = null;
    if (free) {
        free.left--;
        free.won += res.pay;
        free.n++;
    }
    if (res.free) {
        s.free = s.free || { left: 0, coin, won: 0, n: 0 };
        s.free.left = Math.min(m.freeMax, s.free.left + res.free);
    }
    if (s.free && s.free.left <= 0) {
        done = { won: s.free.won, n: s.free.n };
        s.free = null;
    }
    // quatre tours payés comptent pour une partie sur la carte de membre : ils passent plus vite qu'un lancer de roulette
    if (stake && ++g.k >= GALERIE.perGame) {
        g.k = 0;
        c.n++;
    }
    return { ...res, id, from, stops, stake, coin, pot, jackpot, wasFree: !!free, left: s.free ? s.free.left : 0, done, net: res.pay - stake, grade: casinoGrade() > before ? casinoGrade() : 0 };
}
