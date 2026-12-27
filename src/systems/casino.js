// Le casino du Trèfle d'or (1.280) : la bourse de plaques, la caisse et ses limites, la carte de membre, les lots, la table.
import { state } from '../core/state.js';
import { today } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { toast, sfx, burst, buzz } from '../core/bus.js';
import { CASINO, CHIPS, GRADES, LOTS, PLAQUE, REGULARS, WHEEL } from '../data/casino.js';
import { DECOS } from '../data/farm.js';
import { earn, spend } from './player.js';
import { orderTarget } from './orders.js';
import { projectDone } from './story.js';
import { villagerHere } from './home.js';
import { betMax, betValid, regularBets, returnOf, stakeOf } from './roulette.js';

export const newCasino = () => ({ purse: 0, day: '', bought: 0, sold: 0, gift: false, n: 0, staked: 0, won: 0, best: 0, lots: {}, rl: { hist: [], last: {}, hits: {}, seats: [], left: 0 } });
export function casino() {
    const c = (state.casino = state.casino || newCasino()),
        d = newCasino();
    for (const k of Object.keys(d)) if (c[k] === undefined || c[k] === null) c[k] = d[k];
    for (const k of Object.keys(d.rl)) if (c.rl[k] === undefined) c.rl[k] = d.rl[k];
    const day = dateKey(today());
    if (c.day !== day) Object.assign(c, { day, bought: 0, sold: 0, gift: false, plats: 0, platsWon: 0, gaged: false });
    return c;
}
export const casinoOpen = () => projectDone(CASINO.hall);
export const rouletteOpen = () => projectDone(CASINO.room);

// ---------------- la carte de membre ----------------
export const casinoGrade = () => GRADES.reduce((g, x, i) => (casino().n >= x.n ? i : g), 0);
export const casinoNext = () => GRADES[casinoGrade() + 1] || null;
export const tableMax = () => GRADES[casinoGrade()].max;

// ---------------- la caisse ----------------
const nice = n => Math.round(n / 100) * 100;
export const plaqueBuyLimit = () => Math.max(100, nice(orderTarget() * CASINO.buyOrders));
export const plaqueSellLimit = () => plaqueBuyLimit() * CASINO.sellTimes;
export const plaqueBuyMax = () => Math.max(0, Math.min(plaqueBuyLimit() - casino().bought, Math.floor(state.money / PLAQUE)));
// l'avance d'une vache en gage se joue, mais ne se revend pas et n'achète pas de lot (1.283)
export const purseFree = () => Math.max(0, casino().purse - (casino().gage ? casino().gage.n : 0));
export const plaqueSellMax = () => Math.max(0, Math.min(plaqueSellLimit() - casino().sold, purseFree()));

export function buyPlaques(n, at) {
    n = Math.floor(n);
    if (!casinoOpen() || !(n > 0) || n > plaqueBuyMax()) {
        sfx('error');
        return false;
    }
    const c = casino();
    spend(n * PLAQUE);
    c.purse += n;
    c.bought += n;
    sfx('chips');
    burst(at, 'sparkle', 8);
    return true;
}
export function sellPlaques(n, at) {
    n = Math.floor(n);
    if (!casinoOpen() || !(n > 0) || n > plaqueSellMax()) {
        sfx('error');
        return false;
    }
    const c = casino(),
        coins = n * PLAQUE;
    c.purse -= n;
    c.sold += n;
    state.income.casino = (state.income.casino || 0) + coins;
    earn(coins, at);
    sfx('coin');
    return true;
}
export const casinoGiftReady = () => casinoOpen() && !casino().gift;
export function casinoGift(at) {
    if (!casinoGiftReady()) return false;
    const c = casino(),
        n = GRADES[casinoGrade()].gift;
    c.gift = true;
    c.purse += n;
    toast(`La maison vous offre ${n} plaques`, ['ui', 'casPlaques']);
    sfx('chips');
    burst(at, 'sparkle', 12);
    return true;
}

// ---------------- les lots ----------------
export const casinoLotOpen = l => casinoGrade() >= l.grade;
export function takeCasinoLot(id, at) {
    const l = LOTS.find(x => x.id === id),
        c = casino();
    if (!l || c.lots[id] || !casinoLotOpen(l) || purseFree() < l.cost) {
        sfx('error');
        return false;
    }
    c.purse -= l.cost;
    c.lots[id] = true;
    state.decorInv = state.decorInv || {};
    state.decorInv[id] = (state.decorInv[id] || 0) + 1;
    toast(`${DECOS[id].name} : à poser au champ`, ['ui', id]);
    sfx('level');
    burst(at, 'sparkle', 18);
    return true;
}

// ---------------- la table de roulette ----------------
// trois habitués à la fois ; l'un d'eux laisse sa place de temps en temps
export function rouletteSeats(rand = Math.random) {
    const rl = casino().rl;
    rl.seats = rl.seats.filter(x => REGULARS[x.id]);
    const free = () => Object.keys(REGULARS).filter(id => villagerHere(id) && !rl.seats.some(x => x.id === id));
    if (rl.seats.length >= 3 && rl.left <= 0) rl.seats.splice(Math.floor(rand() * 3), 1);
    if (rl.left <= 0) rl.left = 5 + Math.floor(rand() * 5);
    while (rl.seats.length < 3 && free().length) {
        const f = free();
        rl.seats.push({ id: f[Math.floor(rand() * f.length)], run: 0 });
    }
    return rl.seats;
}
export const rouletteOthers = (rand = Math.random) => rouletteSeats(rand).map(x => ({ id: x.id, bets: regularBets(x, rand) }));

export function rouletteCan(bets) {
    const max = tableMax(),
        list = Object.entries(bets);
    return list.length > 0 && list.every(([k, v]) => betValid(k) && Number.isInteger(v) && v > 0 && v <= betMax(k, max)) && stakeOf(bets) <= casino().purse;
}
// Lancer la bille : tout est réglé et rangé ici, avant l'animation. Fermer le jeu pendant que la bille tourne ne change rien.
export function rouletteSpin(bets, others = [], rand = Math.random) {
    if (!rouletteOpen() || !rouletteCan(bets)) return null;
    const c = casino(),
        rl = c.rl,
        n = WHEEL[Math.floor(rand() * WHEEL.length)],
        stake = stakeOf(bets),
        ret = returnOf(bets, n),
        before = casinoGrade();
    c.purse += ret - stake;
    c.n++;
    c.staked += stake;
    c.won += ret;
    c.best = Math.max(c.best, ret - stake);
    rl.last = { ...bets };
    rl.hist = [n, ...rl.hist].slice(0, 40);
    rl.hits[n] = (rl.hits[n] || 0) + 1;
    rl.left--;
    const res = others.map(o => {
        const net = returnOf(o.bets, n) - stakeOf(o.bets),
            seat = rl.seats.find(x => x.id === o.id);
        if (seat) seat.run = net >= 0 ? 0 : seat.run >= 5 ? 0 : seat.run + 1;
        return { id: o.id, net };
    });
    buzz(12);
    return { n, stake, ret, net: ret - stake, others: res, grade: casinoGrade() > before ? casinoGrade() : 0 };
}
export const chipFor = v => [...CHIPS].reverse().find(c => c.v <= v) || CHIPS[0];
// la couleur d'un habitué, la même à toutes les tables
export const regularColor = id => REGULARS[id].col;
