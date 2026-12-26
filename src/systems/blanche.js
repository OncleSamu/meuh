// La carte blanche : une terre par semaine, tirée au sort et la même chez tout le monde.
// Partie rangée dans state.blanche : { wk, seed, at, seen, peek, took, gave, boat, won, full, name, day, bag, trip, atlas }.
import { state } from '../core/state.js';
import { today } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { BLANCHE, FOODS, FOOD_TIERS, FORAGE, LANDS, MEETS, REGIONS } from '../data/blanche.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { addXp, earn } from './player.js';
import { orderTarget, payItems } from './orders.js';
import { puzzleRand } from './puzzles.js';

const { N } = BLANCHE;
const X = c => c % N,
    Y = c => Math.floor(c / N);
export const mapDist = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b));
export const mapNear = c => [Y(c) ? c - N : -1, X(c) < N - 1 ? c + 1 : -1, Y(c) < N - 1 ? c + N : -1, X(c) ? c - 1 : -1].filter(k => k >= 0);
const hash = t => {
    let h = 2166136261;
    for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
};

// ---------------- la terre ----------------
function tryLand(rnd) {
    const int = n => Math.floor(rnd() * n),
        pick = l => l[int(l.length)],
        region = pick(REGIONS),
        t = Array(N * N).fill('P');
    // les terrains, par taches
    const blob = (k, size) => {
        let edge = [int(N * N)];
        for (let i = 0; i < size && edge.length; i++) {
            const c = edge.splice(int(edge.length), 1)[0];
            t[c] = k;
            edge = edge.concat(mapNear(c).filter(n => t[n] !== k));
        }
    };
    for (const k of ['F', 'H', 'F', 'S', 'H', 'M', 'F', region.more, region.more]) blob(k, 5 + int(5));
    // la rivière descend de haut en bas et coupe la terre en deux
    let x = 4 + int(2);
    const banks = [];
    for (let y = 0; y < N; y++) {
        const to = Math.max(3, Math.min(N - 3, x + int(3) - 1));
        for (let k = Math.min(x, to); k <= Math.max(x, to); k++) t[y * N + k] = 'W';
        if (x === to && y && y < N - 1) banks.push(y * N + x);
        x = to;
    }
    const fords = banks.filter(c => t[c - 1] !== 'W' && t[c + 1] !== 'W');
    if (!fords.length) return null;
    const start = (2 + int(N - 4)) * N,
        ford = pick(fords);
    t[ford] = 'G';
    t[start] = 'P';
    // tout doit s'atteindre à pied, par le gué
    const reach = (from, ok) => {
        const got = new Set([from]);
        for (const c of got) for (const n of mapNear(c)) if (ok(t[n])) got.add(n);
        return got;
    };
    const all = reach(start, k => k !== 'W'),
        near = reach(start, k => k !== 'W' && k !== 'G');
    if (all.size !== t.filter(k => k !== 'W').length || near.size < 24 || mapDist(start, ford) < 4) return null;
    const obj = {},
        left = [...all].filter(c => c !== start && c !== ford && mapDist(c, start) > 1);
    const put = (o, ok) => {
        const l = left.filter(c => !obj[c] && ok(c));
        if (!l.length) return -1;
        const c = pick(l);
        obj[c] = o;
        return c;
    };
    const here = c => near.has(c),
        there = c => !near.has(c);
    // les pas qu'il faut, au mieux, pour aller jusqu'à chaque case : la merveille ne se trouve pas dès le premier matin
    const walk = { [start]: 0 };
    for (let go = true; go; ) {
        go = false;
        for (const c of all)
            for (const n of mapNear(c)) {
                const w = walk[c] + LANDS[t[n]].cost;
                if (t[n] !== 'W' && w < (walk[n] ?? 999)) {
                    walk[n] = w;
                    go = true;
                }
            }
    }
    const goal = put({ k: 'merveille', id: pick(region.wonders) }, c => there(c) && mapDist(c, start) > 6 && walk[c] >= BLANCHE.away);
    const far = c => mapDist(c, goal) > 2;
    const stones = [];
    const apart = c => far(c) && stones.every(s => mapDist(s, c) > 3);
    for (const side of [here, here, there]) stones.push(put({ k: 'borne' }, c => side(c) && apart(c)));
    const rest = [
        put({ k: 'passeuse' }, c => here(c) && mapNear(c).some(n => t[n] === 'W') && mapDist(c, start) > 2),
        put({ k: 'berger' }, c => here(c) && mapDist(c, start) > 2),
        put({ k: 'vue' }, c => far(c) && 'HM'.includes(t[c])),
        put({ k: 'coffre' }, here),
        put({ k: 'coffre' }, there),
        put({ k: 'coffre' }, there),
    ];
    if (goal < 0 || stones.includes(-1) || rest.includes(-1)) return null;
    for (let i = 0; i < 8; i++) {
        const c = put({ k: 'cueille' }, () => true);
        if (c >= 0) obj[c].id = pick(FORAGE[t[c]].filter(id => ITEMS[id]));
    }
    return { t, obj, start, goal, ford, region };
}
// une fois sur deux la terre est retournée : on n'arrive pas toujours du même côté
function turn(land, rnd) {
    const flip = rnd() < 0.5,
        swap = rnd() < 0.5;
    const to = c => {
        const x = flip ? N - 1 - X(c) : X(c);
        return swap ? x * N + Y(c) : Y(c) * N + x;
    };
    const t = [],
        obj = {};
    land.t.forEach((k, c) => (t[to(c)] = k));
    for (const c in land.obj) obj[to(+c)] = land.obj[c];
    return { ...land, t, obj, start: to(land.start), goal: to(land.goal), ford: to(land.ford) };
}
export function makeLand(seed) {
    const rnd = puzzleRand(hash('blanche:' + seed));
    for (;;) {
        const l = tryLand(rnd);
        if (l) return { ...turn(l, rnd), seed };
    }
}
let kept = null;
const landOf = seed => (kept && kept.seed === seed ? kept : (kept = makeLand(seed)));

// ---------------- la partie ----------------
export const blancheOpen = () => state.level >= BLANCHE.lvl;
export function mapWeek() {
    const d = today();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return dateKey(d);
}
export const mapDaysLeft = () => 7 - ((today().getDay() + 6) % 7);
const giveBack = D => {
    for (const id of (D.trip && D.trip.bag) || []) state.inventory[id] = (state.inventory[id] || 0) + 1;
};
export function newLand(seed, wk = mapWeek()) {
    const old = state.blanche || {};
    giveBack(old);
    const land = landOf(seed);
    const atlas = old.atlas || [];
    if (old.won) atlas.unshift({ wk: old.wk, name: old.name || '', id: old.won, full: !!old.full });
    state.blanche = {
        wk,
        seed,
        at: land.start,
        seen: [land.start],
        peek: [],
        took: [],
        gave: [],
        boat: false,
        won: '',
        full: false,
        name: '',
        day: '',
        bag: [],
        trip: null,
        atlas,
    };
}
export function mapGame() {
    const wk = mapWeek();
    if (!state.blanche || state.blanche.wk !== wk) newLand(wk, wk);
    const D = state.blanche;
    return { D, land: landOf(D.seed) };
}
export const mapObj = c => {
    const { D, land } = mapGame();
    return D.took.includes(c) ? null : land.obj[c] || null;
};
export function mapCost(c) {
    const { D, land } = mapGame(),
        k = land.t[c];
    if (k === 'W' && !D.boat) return 0;
    return D.trip && D.trip.easy ? 1 : LANDS[k].cost;
}
// les cases au bord de ce qu'on connaît
export function mapEdge() {
    const { D } = mapGame(),
        seen = new Set(D.seen);
    return [...new Set(D.seen.flatMap(mapNear))].filter(c => !seen.has(c));
}
const landCells = land => land.t.filter(k => k !== 'W').length;
export function mapPart() {
    const { D, land } = mapGame();
    return D.seen.filter(c => land.t[c] !== 'W').length / landCells(land);
}
// ce que les bornes trouvées laissent possible pour la merveille
export function mapGuess() {
    const { D, land } = mapGame();
    if (D.won) return [];
    const stones = D.seen.filter(c => land.obj[c] && land.obj[c].k === 'borne');
    if (!stones.length) return [];
    const known = new Set([...D.seen, ...D.peek, ...mapEdge().filter(c => !land.obj[c])]);
    if (D.peek.includes(land.goal)) return [land.goal];
    return land.t.map((k, c) => c).filter(c => !known.has(c) && stones.every(s => mapDist(s, c) === mapDist(s, land.goal)));
}

// ---------------- les provisions ----------------
const KIND = {};
for (const k in FOODS) for (const m of FOODS[k].by) KIND[m] = k;
export function foodKind(id) {
    const r = RECIPES[id],
        it = ITEMS[id];
    if (!r || !it || it.type !== 'artisan') return null;
    const k = KIND[r.machine];
    // une confiture sort de la cuisine, mais ce n'est pas un plat ; une sauce seule ne se mange pas en route
    if (k === 'plat' && /^(Confiture|Gelée|Marmelade)/.test(it.name)) return 'pain';
    if (k === 'plat' && /^(Sauce|Pistou)/.test(it.name)) return null;
    return k || null;
}
export const foodSteps = id => FOODS[foodKind(id)].steps + FOOD_TIERS.filter(l => (RECIPES[id].lvl || 1) >= l).length;
const inBag = id => mapGame().D.bag.filter(k => k === id).length;
export const bagLeft = id => Math.floor(state.inventory[id] || 0) - inBag(id);
export const mapFoods = () =>
    Object.keys(RECIPES)
        .filter(id => foodKind(id) && (state.inventory[id] || 0) >= 1)
        .sort((a, b) => foodSteps(b) - foodSteps(a) || state.inventory[b] - state.inventory[a]);
export function bagAdd(id) {
    const { D } = mapGame();
    if (D.trip || D.bag.length >= BLANCHE.bag || !foodKind(id) || bagLeft(id) < 1) return false;
    D.bag.push(id);
    return true;
}
export function bagDrop(i) {
    const { D } = mapGame();
    if (!D.trip) D.bag.splice(i, 1);
}
// deux pains, un plat, une boisson : ce dont on a le plus
export function bagFill() {
    const { D } = mapGame(),
        list = mapFoods();
    const best = k => list.filter(id => (!k || foodKind(id) === k) && bagLeft(id) > 0).sort((a, b) => bagLeft(b) - bagLeft(a))[0];
    for (const k of ['pain', 'plat', 'boisson', 'pain', '', '', '', '']) {
        if (D.bag.length >= BLANCHE.bag) break;
        if (k && D.bag.filter(id => foodKind(id) === k).length >= (k === 'pain' ? 2 : 1)) continue;
        const id = best(k);
        if (id) bagAdd(id);
    }
}

// ---------------- l'expédition ----------------
export const mapCanGo = () => {
    const { D } = mapGame();
    return !D.trip && D.day !== dateKey(today());
};
export function mapGo() {
    const { D } = mapGame();
    if (!mapCanGo()) return false;
    const bag = [];
    for (const id of D.bag) {
        if ((state.inventory[id] || 0) < 1) continue;
        payItems([{ id, qty: 1 }]);
        bag.push(id);
    }
    D.trip = { steps: BLANCHE.walk, easy: 0, bag, found: 0 };
    D.bag = [];
    D.day = dateKey(today());
    return true;
}
export function mapBack() {
    const { D } = mapGame();
    if (!D.trip) return null;
    giveBack(D);
    const r = { left: D.trip.bag.length, found: D.trip.found };
    D.trip = null;
    return r;
}
const peek = (c, d) => {
    const { D, land } = mapGame();
    const add = land.t.map((k, n) => n).filter(n => mapDist(n, c) <= d && !D.peek.includes(n));
    D.peek.push(...add);
    return add.filter(n => !D.seen.includes(n)).length;
};
export function mapEat(i) {
    const { D } = mapGame(),
        id = D.trip && D.trip.bag[i];
    if (!id) return null;
    const k = foodKind(id);
    D.trip.bag.splice(i, 1);
    D.trip.steps += foodSteps(id);
    if (k === 'plat') D.trip.easy = BLANCHE.easy;
    return { id, k, steps: foodSteps(id), saw: k === 'boisson' ? peek(D.at, BLANCHE.see) : 0 };
}
const pay = (part, at) => {
    const coins = Math.max(20, Math.round((orderTarget() * part) / 10) * 10),
        xp = Math.round(coins * BLANCHE.xp);
    earn(coins, at);
    addXp(xp, at);
    return { coins, xp };
};
// entrer dans une case : on y va, on regarde, on ramasse
export function mapStep(c, at) {
    const { D, land } = mapGame();
    if (D.seen.includes(c)) {
        D.at = c;
        return { again: true, obj: mapObj(c) };
    }
    if (!D.trip || !mapEdge().includes(c)) return { why: D.trip ? 'far' : 'home' };
    const cost = mapCost(c);
    if (!cost) return { why: 'water' };
    if (D.trip.steps < cost) return { why: 'steps', need: cost };
    D.trip.steps -= cost;
    if (D.trip.easy) D.trip.easy--;
    D.seen.push(c);
    D.at = c;
    const o = land.obj[c],
        r = { cost, obj: o || null };
    if (o) {
        const take = { coffre: 'coffre', merveille: 'merveille' }[o.k];
        if (take) Object.assign(r, pay(BLANCHE.pay[take], at));
        if (o.k === 'merveille') D.won = o.id;
        if (o.k === 'borne') r.dist = mapDist(c, land.goal);
        if (o.k === 'vue') r.saw = peek(c, BLANCHE.far);
        if (o.k === 'cueille') {
            r.qty = o.id === 'amethyst' || o.id === 'quartz' ? 1 : 3;
            state.inventory[o.id] = (state.inventory[o.id] || 0) + r.qty;
        }
        if (!MEETS[o.k] && o.k !== 'borne' && o.k !== 'merveille') D.took.push(c);
        if (!MEETS[o.k]) D.trip.found++;
    }
    if (!D.full && mapPart() === 1) {
        D.full = true;
        r.full = pay(BLANCHE.pay.carte, at);
    }
    return r;
}
// donner une provision à la personne de la case
export function mapGive(i) {
    const { D, land } = mapGame(),
        o = land.obj[D.at],
        M = o && MEETS[o.k],
        id = D.trip && D.trip.bag[i];
    if (!M || !id || D.gave.includes(o.k) || foodKind(id) !== M.wants) return null;
    D.trip.bag.splice(i, 1);
    D.gave.push(o.k);
    if (o.k === 'passeuse') D.boat = true;
    else D.peek.push(...land.t.map((k, c) => c).filter(c => land.obj[c] && land.obj[c].k === 'coffre' && !D.peek.includes(c)));
    return { who: o.k, id };
}
export function nameLand(n) {
    const { D } = mapGame(),
        name = String(n).replace(/\s+/g, ' ').trim().slice(0, BLANCHE.nameMax);
    if (!name || !D.won) return false;
    D.name = name;
    return true;
}
