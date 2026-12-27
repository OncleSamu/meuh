// Les deux tables de dés (1.286) : les mises, les parties en cours et la bourse. Les règles sont dans des.js.
import { buzz } from '../core/bus.js';
import { CRAPS, DES, ODDS_TIMES, YAMS_RULES, YAMS_TABLES, YAMSMEN } from '../data/des.js';
import { casino, casinoGrade, casinoOpen, tableMax } from './casino.js';
import { bjLimit } from './cartes.js';
import { crapsRoll, die, yamsBox, yamsFree, yamsKeep, yamsScore, yamsTotal } from './des.js';
import { villagerHere } from './home.js';
import { projectDone } from './story.js';

export const desOpen = () => casinoOpen() && projectDone(DES.room);

// ======================= le craps =======================
// cr : { point, bets: ce qui est posé (déjà sorti de la bourse), dice, hist, last: les mises du dernier premier lancer, live }
export function crapsTable() {
    const c = casino();
    return (c.cr = c.cr || { point: 0, bets: {}, dice: [3, 4], hist: [], last: {}, live: false });
}
export const crapsStaked = () => Object.values(crapsTable().bets).reduce((a, x) => a + x, 0);
export function crapsMax(k) {
    const t = crapsTable();
    if (k === 'cotes') return (t.bets.passe || 0) * ODDS_TIMES;
    const [a, b] = CRAPS[k].pay;
    return Math.max(5, Math.floor(Math.min(bjLimit(), (tableMax() * 36) / (a / b + 1)) / 5) * 5);
}
// pourquoi une mise est refusée ; '' si elle est permise
export function crapsNo(k, v) {
    const t = crapsTable();
    if (!CRAPS[k] || !Number.isInteger(v) || v <= 0) return 'Mise impossible.';
    if ((k === 'passe' || k === 'contre') && t.point) return 'La passe et le contre se jouent avant que le point soit posé.';
    if (k === 'cotes' && (!t.point || !t.bets.passe)) return 'Les cotes se posent derrière la passe, une fois le point connu.';
    if (v > casino().purse) return 'Il vous manque des plaques pour cette mise.';
    if ((t.bets[k] || 0) + v > crapsMax(k)) return `${CRAPS[k].name} : ${crapsMax(k)} plaques au plus.`;
    return '';
}
export function crapsBet(k, v) {
    if (!desOpen() || crapsNo(k, v)) return false;
    const t = crapsTable();
    t.bets[k] = (t.bets[k] || 0) + v;
    casino().purse -= v;
    return true;
}
// une fois le point posé, la passe reste engagée ; tout le reste se reprend
export const crapsFreeBets = () => Object.keys(crapsTable().bets).filter(k => !(k === 'passe' && crapsTable().point));
export function crapsTake() {
    const t = crapsTable(),
        list = crapsFreeBets();
    for (const k of list) {
        casino().purse += t.bets[k];
        delete t.bets[k];
    }
    return list.length > 0;
}
export const crapsAgainCost = () => Object.values(crapsTable().last).reduce((a, x) => a + x, 0);
export function crapsAgain() {
    const t = crapsTable();
    if (t.point || crapsStaked() || !crapsAgainCost() || crapsAgainCost() > casino().purse) return false;
    for (const [k, v] of Object.entries(t.last)) crapsBet(k, Math.min(v, crapsMax(k)));
    return true;
}
// une mise de place dort au premier lancer : seule, elle ne suffit pas pour lancer
export const crapsReady = () => desOpen() && Object.keys(crapsTable().bets).some(k => crapsTable().point || !CRAPS[k].off);
// Lancer : tout est réglé et rangé ici, avant que les dés roulent.
export function crapsThrow(rand = Math.random) {
    if (!crapsReady()) return null;
    const t = crapsTable(),
        c = casino(),
        was = t.point,
        grade = casinoGrade(),
        dice = [die(rand), die(rand)];
    if (!was) t.last = { ...t.bets };
    const r = crapsRoll(t.bets, was, ...dice);
    const back = r.out.reduce((a, x) => a + x.ret, 0),
        lost = r.out.reduce((a, x) => a + x.stake, 0);
    t.bets = r.stay;
    t.point = r.point;
    t.dice = dice;
    t.hist = [r.n, ...t.hist].slice(0, 12);
    c.purse += back;
    c.staked += lost;
    c.won += back;
    c.best = Math.max(c.best, back - lost);
    if (r.over) c.n++;
    buzz(12);
    return { ...r, dice, was, back, net: back - lost, grade: casinoGrade() > grade ? casinoGrade() : 0 };
}

// ======================= le yams =======================
// ym : { g, n, wins, best } ; g : { stake, pl: [{ id, card }], turn, dice, keep, left, last: { i, box, pts }, done }
export function yamsTable() {
    const c = casino();
    return (c.ym = c.ym || { g: null, n: 0, wins: 0, best: 0 });
}
export const yamsGame = () => yamsTable().g;
export const yamsTableOpen = i => !!YAMS_TABLES[i] && casinoGrade() >= YAMS_TABLES[i].grade;
export const yamsPot = stake => Math.floor(stake * (YAMS_RULES.rivals + 1) * (1 - YAMS_RULES.rake));
export function yamsStart(i, rand = Math.random) {
    const c = casino(),
        t = YAMS_TABLES[i];
    if (!desOpen() || yamsGame() || !yamsTableOpen(i) || c.purse < t.stake) return false;
    const ids = Object.keys(YAMSMEN).filter(villagerHere),
        pl = [{ id: 'me', card: {} }];
    while (ids.length && pl.length <= YAMS_RULES.rivals) pl.push({ id: ids.splice(Math.floor(rand() * ids.length), 1)[0], card: {} });
    c.purse -= t.stake;
    yamsTable().g = { t: i, stake: t.stake, pl, turn: 0, dice: [1, 2, 3, 4, 5], keep: [false, false, false, false, false], left: YAMS_RULES.rolls, last: null, done: null };
    return true;
}
export const yamsMine = () => !!yamsGame() && !yamsGame().done && yamsGame().turn === 0;
function toss(g, rand) {
    g.dice = g.dice.map((x, i) => (g.keep[i] ? x : die(rand)));
    g.left--;
}
export function yamsThrow(rand = Math.random) {
    const g = yamsGame();
    if (!yamsMine() || !g.left || g.keep.every(Boolean)) return false;
    toss(g, rand);
    buzz(10);
    return true;
}
export function yamsHold(i) {
    const g = yamsGame();
    if (!yamsMine() || !g.left || g.left === YAMS_RULES.rolls || !(i in g.keep)) return false;
    g.keep[i] = !g.keep[i];
    return true;
}
function write(g, box) {
    const p = g.pl[g.turn],
        pts = yamsScore(box, g.dice);
    p.card[box] = pts;
    g.last = { i: g.turn, box, pts };
    g.turn = (g.turn + 1) % g.pl.length;
    g.keep = g.keep.map(() => false);
    g.left = YAMS_RULES.rolls;
    if (g.pl.every(x => !yamsFree(x.card).length)) settle(g);
}
export function yamsWrite(box) {
    const g = yamsGame();
    if (!yamsMine() || g.left === YAMS_RULES.rolls || !yamsFree(g.pl[0].card).includes(box)) return false;
    write(g, box);
    return true;
}
// un geste du villageois dont c'est le tour : 'roll', 'keep' ou 'write'
export function yamsStep(rand = Math.random) {
    const g = yamsGame();
    if (!g || g.done || g.turn === 0) return '';
    const p = g.pl[g.turn];
    if (g.left === YAMS_RULES.rolls || (g.left && g.held)) {
        g.held = false;
        toss(g, rand);
        return 'roll';
    }
    if (g.left) {
        g.keep = yamsKeep(p.id, p.card, g.dice, g.left, rand);
        if (!g.keep.every(Boolean)) {
            g.held = true;
            return 'keep';
        }
    }
    g.held = false;
    write(g, yamsBox(p.id, p.card, g.dice));
    return 'write';
}
// le meilleur total prend le pot ; à égalité, il se partage
function settle(g) {
    const c = casino(),
        y = yamsTable(),
        before = casinoGrade(),
        tot = g.pl.map(p => yamsTotal(p.card)),
        top = Math.max(...tot),
        first = tot.flatMap((x, i) => (x === top ? [i] : [])),
        pot = Math.floor(g.stake * g.pl.length * (1 - YAMS_RULES.rake)),
        ret = first.includes(0) ? Math.floor(pot / first.length) : 0;
    c.purse += ret;
    c.n += YAMS_RULES.games;
    c.staked += g.stake;
    c.won += ret;
    c.best = Math.max(c.best, ret - g.stake);
    y.n++;
    if (ret) y.wins++;
    const rec = tot[0] > y.best;
    y.best = Math.max(y.best, tot[0]);
    g.done = { tot, first, ret, net: ret - g.stake, rec, grade: casinoGrade() > before ? casinoGrade() : 0 };
}
export function yamsLeave() {
    const y = yamsTable();
    if (!y.g) return false;
    // une partie abandonnée laisse la mise sur la table
    if (!y.g.done) casino().staked += y.g.stake;
    y.g = null;
    return true;
}
