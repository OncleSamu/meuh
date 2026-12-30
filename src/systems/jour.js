// La ferme d'un jour : les règles de la partie. Tout est dans l'objet R (la partie en cours), jamais dans la vraie ferme :
// ni son stock, ni ses pièces, ni ses compétences n'y entrent.
import { ITEMS } from '../data/items.js';
import { MACHINES, RECIPES } from '../data/machines.js';
import { ANIMALS } from '../data/animals.js';
import { COLS } from '../data/farm.js';
import {
    JOUR,
    JOUR_BEASTS,
    JOUR_COLORS,
    JOUR_CROPS,
    JOUR_DURATIONS,
    JOUR_EVENTS,
    JOUR_GOALS,
    JOUR_SOURCE,
    JOUR_TERRAINS,
    JOUR_WEATHERS,
    jourPrice,
} from '../data/jour.js';
import { BAD_EVENTS, ENDLESS, LAST } from '../data/jour4.js';
import { jourExtra3, jourFx, jourMore } from './jourfx.js';
import { jourElanUp, jourHour, jourHourStart, jourLast, jourRivalAct, jourStage, jourStageCheck, jourSurplus } from './jour4.js';

const by = list => Object.fromEntries(list.map(x => [x.id, x]));
const DUR = by(JOUR_DURATIONS),
    GOAL = by(JOUR_GOALS),
    TERRAIN = by(JOUR_TERRAINS),
    WEATHER = by(JOUR_WEATHERS),
    EVENT = by(JOUR_EVENTS);

// ---------------- le hasard du code ----------------
// un tirage qui se poursuit d'un appui à l'autre : son état est gardé dans la partie
export function jourRng(seed) {
    const box = { s: seed >>> 0 };
    return Object.assign(() => draw(box), { box });
}
function draw(box) {
    box.s = (box.s + 0x6d2b79f5) >>> 0;
    let t = box.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];

// ---------------- la partie neuve ----------------
export const plot = x => ({ id: null, prog: 0, wet: false, dry: 0, fert: false, ready: false, rest: 0, ...x });
export const jourSpeed = R => DUR[R.cfg.dur].speed;
export const jourTerrain = R => TERRAIN[R.cfg.terrain];
// une contrainte tient, sauf la première quand le coup de pouce la lève
// un avantage légendaire en ajoute une, ou les efface toutes
export const jourHas = (R, id) =>
    (!!R.plus && R.plus.includes(id)) || (!R.pardon && ((jourRules(R).includes(id) && !(R.lift > R.t && jourRules(R)[0] === id)) || jourDayRule(R) === id));
// les contraintes de la partie : celles du code, sauf si le coup de pouce en a échangé une
export const jourRules = R => R.rules || R.cfg.rules;
// la durée du code : les quarts et les nuits s'y comptent, même si la partie s'allonge
export const base = R => DUR[R.cfg.dur].sec;
// combien de fois une horloge de n secondes a sonné entre deux instants
const rings = (R, from, n) => Math.floor(R.t / n) - Math.floor(from / n);
// sur trois ou sept jours, une contrainte de plus change chaque jour
const DAY = 86400;
export const jourK = R => DUR[R.cfg.dur].k || 1;
// les visites auxquelles la ferme est réglée : moins depuis la version 3 des codes
export const jourTurns = cfg => (cfg.v3 && DUR[cfg.dur].turns3) || DUR[cfg.dur].turns;
export const jourDay = R => Math.floor(R.t / DAY);
export const jourDayRule = R => (R.cfg.daily ? R.cfg.daily[jourDay(R) % R.cfg.daily.length] : null);

// 1.247 : ce que comptent les nouveaux buts, et ce que laissent les départs et les coups de pouce.
// Une partie commencée avant les reçoit en la relisant
export const jourExtra = () => ({
    used: 0,
    hearts: 0,
    sold: 0,
    best: 0,
    relay: 0,
    streak: 0,
    top: 0,
    recs: [],
    lastG: -9,
    debt: 0,
    hay: 0,
    golden: 0,
    hayGold: 0,
    less: 0,
    clerk: 0,
    extra: 0,
    half: false,
    last: false,
    peek: false,
    hint: false,
    choose: null,
    picks: [],
    ...jourExtra3(),
});

// cfg vient du code (systems/jourgen.js)
export function newJour(cfg) {
    const T = TERRAIN[cfg.terrain],
        rnd = jourRng(cfg.seed * 7919 + 17);
    const R = {
        cfg,
        t: 0,
        dur: DUR[cfg.dur].sec,
        money: 60,
        seeds: {},
        mystery: 0,
        stock: {},
        made: {},
        pts: 0,
        served: 0,
        plots: [],
        trees: [],
        beasts: [],
        machs: [],
        orders: [],
        orderAt: 0,
        gest: 0,
        buys: 0,
        rise: 0,
        lift: 0,
        rain: 0,
        sun: 0,
        double: 0,
        sale: false,
        boost: false,
        ev: newEvent({ id: cfg.event, at: cfg.eventAt }),
        evN: 1,
        sel: null,
        log: [],
        done: false,
        doneAt: 0,
        ...jourExtra(),
    };
    for (let i = 0; i < T.plots; i++) {
        const c = i % COLS,
            r = Math.floor(i / COLS);
        const off = (!!T.checker && (c + r) % 2 === 1) || (!!T.shape && T.shape.split(' ')[r][c] === 'o');
        R.plots.push(plot({ off, wild: !!T.wild }));
    }
    for (let i = 0; i < (T.trees || 0); i++) R.trees.push({ id: cfg.trees[i % cfg.trees.length], prog: 0, ready: false });
    const need = cfg.need;
    // les machines et les bêtes du but sont déjà là, sauf avec la bourse pleine : il faut alors les acheter
    const rich = cfg.start === 'rich';
    let bill = 0;
    for (const m of need.machines) rich ? (bill += jourPrice(MACHINES[m].cost)) : R.machs.push(newMach(m));
    for (const b of need.beasts) {
        if (rich) bill += 2 * jourPrice(ANIMALS[b].cost);
        else R.beasts.push(newBeast(b), newBeast(b));
    }
    const crops = need.crops.length ? need.crops : cfg.crops;
    if (T.plots) for (const id of crops.slice(0, 4)) R.seeds[id] = JOUR.sachet;
    if (rich) R.money = Math.round((bill * 1.3 + 250) / 10) * 10;
    if (cfg.start === 'poor') {
        R.money = 0;
        R.seeds = {};
        for (let k = 0; T.plots && k < 10; k++) add(R.seeds, crops[k % crops.length], 1);
    }
    if (cfg.start === 'mystery') {
        R.seeds = {};
        R.mystery = T.plots ? 20 : 0;
    }
    if (cfg.start === 'one') {
        R.money = 10;
        R.seeds = { [crops[0]]: 1 };
    }
    if (cfg.start === 'sown' || cfg.start === 'running') {
        const list = [...crops, ...cfg.crops];
        R.plots.forEach((p, i) => {
            if (p.off || !canPlot(R, i)) return;
            p.wild = false;
            const id = [0, 1, 2, 3, 4, 5].map(() => pick(rnd, list)).find(x => !cropWhy(R, i, x));
            if (id) Object.assign(p, { id, wet: true, prog: grow(R, id) * (0.3 + rnd() * 0.4) });
        });
        R.trees.forEach(x => (x.prog = grow(R, x.id) * (0.3 + rnd() * 0.4)));
    }
    if (cfg.start === 'full') R.stock[cfg.bulk] = jourHas(R, 'small') ? 24 : 40;
    if (cfg.start === 'messy') for (const id of cfg.mess) add(R.stock, id, 1);
    if (cfg.start === 'ready') {
        R.seeds = {};
        R.money = 120;
        for (const m of cfg.extra) if (!R.machs.some(x => x.type === m)) R.machs.push(newMach(m));
    }
    if (cfg.start === 'herd') while (R.beasts.length < 6) R.beasts.push(newBeast(cfg.beasts[R.beasts.length % cfg.beasts.length]));
    if (cfg.start === 'running') {
        // les erreurs de l'ancien fermier : la moitié du champ est sèche, la grange en désordre
        R.plots.forEach((p, i) => p.id && i % 2 && (p.wet = !!T.gh));
        R.money = 30;
        for (const id of cfg.mess.slice(0, 10)) add(R.stock, id, 1);
    }
    if (cfg.start === 'trunk') for (const id of cfg.far) add(R.stock, id, 2);
    if (cfg.start === 'heir') for (const m of cfg.extra) if (!R.machs.some(x => x.type === m)) R.machs.push(newMach(m));
    if (cfg.start === 'oldMach') R.machs[0].old = true;
    if (cfg.start === 'loan') R.machs[0].loan = true;
    if (cfg.start === 'pair') {
        for (let k = 0; k < 2; k++) R.beasts.push(newBeast(cfg.beasts[jourHas(R, 'oneKind') ? 0 : k % cfg.beasts.length]));
        R.hay = 20;
    }
    if (cfg.start === 'mamie') add(R.stock, 'fertilizer', 10);
    if (cfg.start === 'helper') R.clerk = FOREVER;
    if (cfg.start === 'choice') R.choose = cfg.lots;
    if (cfg.start === 'bag') {
        R.money = 0;
        R.seeds = {};
        for (let k = 0; T.plots && k < 60; k++) add(R.seeds, crops[k % Math.min(4, crops.length)], 1);
    }
    if (cfg.start === 'ingot') [R.money, R.seeds] = [500, {}];
    if (cfg.start === 'dawn') R.tmp.push({ until: Math.round(R.dur / 8), fx: { crop: 1, tree: 1, beast: 1, mach: 1 } });
    if (cfg.start === 'late') {
        R.dur = Math.round(R.dur * 0.9);
        R.money += 150;
    }
    if (cfg.start === 'twins') for (const m of need.machines) R.machs.push(newMach(m));
    if (cfg.start === 'credit') {
        R.money += 300;
        R.debt = 400;
    }
    if (cfg.start === 'rich2') R.fertFree = 20;
    if (cfg.start === 'dishes') for (const id of cfg.dishes) add(R.stock, id, 1);
    if (cfg.start === 'wreck') {
        R.money += 250;
        R.plots.forEach((p, i) => (p.wild = i % 2 === 0));
        R.machs.forEach(m => (m.broken = true));
    }
    if (cfg.start === 'hive') R.tmp.push({ until: Math.round(DUR[cfg.dur].sec / 2), fx: { crop: 0.4, tree: 0.4 } });
    if (cfg.start === 'piles3') for (const id of jourOwn(R).slice(0, 3)) add(R.stock, id, 15);
    if (cfg.start === 'market') R.tmp.push({ until: Math.round(DUR[cfg.dur].sec / 4), fx: { sell: 1 } });
    if (jourHas(R, 'short')) R.dur = Math.round(R.dur * 0.85);
    if (jourHas(R, 'debt')) R.debt += cfg.treasure * 2;
    if (jourHas(R, 'noBuy') && T.plots && cfg.start !== 'mystery') for (const id of crops.slice(0, 4)) R.seeds[id] = Math.max(R.seeds[id] || 0, JOUR.sachet);
    R.rng = rnd.box;
    R.sel = R.mystery ? '?' : crops[0] || null;
    if (queued(cfg)) for (let k = 0; k < 3; k++) R.orders.push(newOrder(R));
    if (cfg.start === 'queue') for (let k = 0; k < 3; k++) R.orders.push(newOrder(R, { mult: 2 }));
    asks(R);
    return R;
}
const FOREVER = 1e12;
// les buts où les clients se suivent
const queued = cfg => cfg.goal === 'orders' || cfg.goal === 'happy';
// la version 3 des codes : tout ce qui se choisit en cours de partie
// les rendez-vous arrivés à leur heure attendent une réponse
function asks(R) {
    const list = R.cfg.asks || [];
    let any = false;
    for (; R.askN < list.length && list[R.askN].at <= R.t; R.askN++) any = !!R.asks.push(list[R.askN]);
    return any;
}
// dans une partie qui s'arrête quand on ferme, le temps attend aussi la réponse
export const jourHeld = R => !!(R.asks && R.asks.length) && !!DUR[R.cfg.dur].pause;
export const newEvent = e => ({ at: e.at, id: e.id, until: 0, seen: false, item: null });
export const newMach = type => ({ type, q: [], prog: 0, out: {}, broken: false });
export const newBeast = id => ({ id, fed: false, prog: 0, ready: false });
const lotOut = (m, id) => {
    m.lots = (m.lots || 0) + 1;
    add(m.out, id, RECIPES[id].outQty || 1);
};
export const add = (o, id, n) => (o[id] = (o[id] || 0) + n);

// ---------------- mesures ----------------
export const jourLeft = R => Math.max(0, R.dur - R.t);
export const jourStock = R => Object.values(R.stock).reduce((a, b) => a + b, 0);
export const jourRoom = R => Math.floor((jourHas(R, 'small') ? 30 : DUR[R.cfg.dur].room || JOUR.room) * (1 + jourFx(R, 'room'))) + R.extra;
export const jourKinds = R => Object.values(R.stock).filter(n => n > 0).length;
// la place pour ce produit : la grange pleine, ou déjà cinq sortes dedans
const room = (R, id) => (jourHas(R, 'kinds') && !(R.stock[id] > 0) && jourKinds(R) >= 5 ? 0 : jourRoom(R) - jourStock(R));
const full = R => say(R, jourRoom(R) > jourStock(R) ? 'La grange a déjà ses cinq sortes de produits.' : 'La grange est pleine.');
// le temps d'une culture, d'un arbre, d'une bête ou d'un lot, en secondes de la ferme
const grow = (R, id) => Math.max(JOUR_SOURCE[id].time, JOUR.minGrow * jourSpeed(R));
const beastTime = (R, id) => Math.max(ANIMALS[id].time, JOUR.minGrow * jourSpeed(R));
export const jourLotTime = (R, id, m = {}) =>
    (Math.max(RECIPES[id].time, JOUR.minLot * jourSpeed(R)) * (jourHas(R, 'slow') ? 2 : 1) * (m.old && R.t < base(R) / 2 ? 2 : 1) * (m.cold && jourHas(R, 'cold') ? 2 : 1)) /
    ((m.fast ? 1.5 : 1) * (m.q && m.q.length >= 3 ? 1 + jourFx(R, 'pot') : 1) * (evIs(R, 'goldMach') ? 2 : 1) * pace(R, 'mach'));
// la vitesse que donnent les avantages : rush ne joue que dans le dernier quart
const pace = (R, k) =>
    (1 +
        jourFx(R, k) +
        (R.t >= R.dur * 0.75 ? jourFx(R, 'rush') : 0) +
        (R.t < base(R) / 2 ? jourFx(R, 'early') : 0) +
        (k === 'beast' ? jourFx(R, 'crowd') * Math.max(0, R.beasts.length - 1) : 0) +
        (jourLast(R) && (k === 'crop' || k === 'tree') ? LAST.fx : 0)) *
    (evIs(R, 'festival') ? 4 / 3 : 1);
// un pré, un verger ou un champ que rien ne demande d'arroser
export const jourMoist = R =>
    !!jourTerrain(R).gh || !!jourTerrain(R).moist || !!jourWeather(R).waters || R.rain > R.t || jourFx(R, 'water') > 0 || evIs(R, 'dew');
// une machine ferme à tour de rôle, douze tours dans la partie
export const jourShut = (R, k) => jourHas(R, 'shift') && R.machs.length > 1 && Math.floor((R.t / base(R)) * 12) % R.machs.length === k;
// la nuit tombe quatre fois ; les pauses reviennent sept fois
export const jourNight = R => jourHas(R, 'night') && Math.floor((R.t / base(R)) * 8) % 2 === 1;
export const jourBreak = R => jourHas(R, 'pause') && R.t >= base(R) / 8 && R.t % (base(R) / 8) < base(R) / 60;
export const jourAway = (R, b) => b.away > R.t;
const recipeOf = id => JOUR_SOURCE[id] && JOUR_SOURCE[id].kind === 'recipe';
export const jourGrowPct = (R, x) => (x.ready ? 1 : Math.min(1, x.prog / grow(R, x.id)));
export const jourBeastPct = (R, b) => (b.ready ? 1 : Math.min(1, b.prog / beastTime(R, b.id)));
export const jourMachPct = (R, m) => (m.q.length ? Math.min(1, m.prog / jourLotTime(R, m.q[0], m)) : 0);
export const quarter = R => Math.min(3, Math.floor((R.t / R.dur) * 4));
export const jourWeather = R => WEATHER[R.cfg.weather === 'mixed' ? R.cfg.skies[quarter(R)] : R.cfg.weather];
export const jourInSeason = (R, id) => !!jourTerrain(R).gh || jourFx(R, 'offseason') > 0 || !ITEMS[id].seasons || ITEMS[id].seasons.includes(R.cfg.season);
export const jourEventOn = R => (R.ev.until > R.t ? EVENT[R.ev.id] : null);
const evIs = (R, id) => R.ev.id === id && R.ev.until > R.t;

const canPlot = (R, i) => {
    const p = R.plots[i];
    if (!p || p.off || p.shut || jourAdrift(R, i)) return false;
    // une parcelle ajoutée en route est toujours ouverte, et ne déplace pas le tour du champ
    if (!R.cfg.rules.includes('edge') || !jourHas(R, 'edge') || i >= jourTerrain(R).plots) return true;
    const rows = Math.ceil(jourTerrain(R).plots / COLS),
        c = i % COLS,
        r = Math.floor(i / COLS);
    return c === 0 || r === 0 || c === COLS - 1 || r === rows - 1;
};
export const jourPlotOpen = canPlot;
// les jardins flottants : huit fois dans la partie, deux radeaux s'écartent un moment
export const jourAdrift = (R, i) => {
    if (!jourTerrain(R).drift || i >= jourTerrain(R).plots) return false;
    const k = Math.floor((R.t / base(R)) * 16);
    return k % 2 === 1 && Math.floor(i / 2) === ((k >> 1) * 5 + 1) % (jourTerrain(R).plots / 2);
};
const near = (R, i) => [i % COLS ? i - 1 : -1, i % COLS < COLS - 1 ? i + 1 : -1, i - COLS, i + COLS].map(k => R.plots[k]).filter(Boolean);
const sameNear = (R, i, id) => jourHas(R, 'noSame') && near(R, i).some(p => p.id === id);
// ce qui empêche une culture de pousser là, ou null
function cropWhy(R, i, id) {
    if (sameNear(R, i, id)) return 'Une voisine porte déjà la même culture.';
    if (jourHas(R, 'max3') && R.plots.filter(p => p.id === id).length >= 3) return 'Trois parcelles portent déjà cette culture.';
    if (jourHas(R, 'oneCrop') && R.plots.some(p => p.id && p.id !== id)) return 'Le champ porte déjà une autre culture.';
    if (jourHas(R, 'soil') && R.plots[i].last === id) return 'Cette parcelle vient de porter cette culture.';
    return null;
}

// ---------------- la seconde de jeu ----------------
// renvoie vrai si quelque chose a changé à l'écran. dt : les longues absences se rattrapent plusieurs secondes à la fois
export function jourStep(R, dt = 1) {
    if (R.done || R.choose || jourHeld(R)) return false;
    const from = R.t;
    R.t = Math.min(R.dur, R.t + dt);
    let changed = false;
    if (R.cfg.daily && jourDay(R) !== Math.floor(from / DAY)) changed = true;
    const next = R.cfg.events && R.cfg.events[R.evN];
    if (next && R.ev.seen && R.ev.until <= R.t && R.t >= next.at) {
        R.ev = newEvent(next);
        R.evN++;
    }
    if (R.ev.id && !R.ev.seen && R.t >= R.ev.at) changed = startEvent(R) || changed;
    if (R.ev.until > from && R.ev.until <= R.t) changed = true;
    if (clocks(R, from)) changed = true;
    if (R.cfg.v3 && clocks3(R, from, dt)) changed = true;
    if (growStep(R, dt)) changed = true;
    if ((queued(R.cfg) || jourFx(R, 'clients') > 0 || (jourStage(R) || {}).k === 'serve') && R.orders.length < 3 && R.t >= R.orderAt) {
        R.orders.push(newOrder(R));
        R.orderAt = R.t + orderGap(R);
        changed = true;
    }
    if (R.cfg.v4 && clocks4(R, from, dt)) changed = true;
    // une prime ou un trésor peut faire tomber le compte juste, ou finir la course aux pièces
    if ((R.cfg.goal === 'exact' && R.money === R.cfg.n) || (R.cfg.goal === 'purse' && jourReached(R))) finish(R);
    if (R.t >= R.dur && !R.done) finish(R);
    return changed || R.done;
}
// la version 4 : les cloches, les éclairs, les averses, ce qui s'enfuit ou se perd, et le but du moment
function clocks4(R, from, dt) {
    const D0 = base(R),
        W = jourWeather(R).id,
        goal = R.cfg.goal;
    let changed = false;
    if (from < R.hourEnd && R.t >= R.hourEnd) changed = true;
    if (jourTerrain(R).drift && rings(R, from, D0 / 16)) changed = true;
    if (from < R.dur * LAST.from && R.t >= R.dur * LAST.from) changed = true;
    for (let k = rings(R, from, D0 / 11); k > 0 && W === 'storms' && R.t < D0; k--) {
        const up = R.plots.filter(p => p.id && !p.ready);
        if (up.length) pick(() => draw(R.rng), up).ready = changed = true;
    }
    if (W === 'gusts' && R.t < D0 && rings(R, from, D0 / 9)) R.plots.forEach(p => p.id && !p.wet && (p.wet = changed = true));
    for (let k = rings(R, from, D0 / 9); k > 0 && jourHas(R, 'roam') && R.t < D0; k--) {
        const home = R.beasts.filter(b => !jourAway(R, b));
        if (home.length) changed = !!(pick(() => draw(R.rng), home).away = R.t + Math.round(D0 / 24));
    }
    if (jourHas(R, 'over'))
        R.plots.forEach(p => {
            p.late = p.ready ? (p.late || 0) + dt : 0;
            if (p.late > D0 / 20) {
                Object.assign(p, plot({ last: p.id, tired: p.tired }));
                changed = true;
            }
        });
    if (jourHas(R, 'fairDays') && rings(R, from, D0 / 8)) changed = true;
    if (jourHas(R, 'veil') && from < D0 / 2 && R.t >= D0 / 2) R.note = 'Les contraintes voilées se montrent.';
    if (goal === 'bells' && R.t < D0)
        for (let k = rings(R, from, D0 / 9); k > 0; k--) {
            const n = [...R.plots, ...R.trees].filter(x => x.ready).length;
            R.rung += n;
            changed = true;
            if (n) R.note = `La cloche sonne : ${n} de plus.`;
        }
    if (R.orders.some(o => o.until && o.until <= R.t)) {
        R.orders = R.orders.filter(o => !o.until || o.until > R.t);
        changed = true;
    }
    if (jourFx(R, 'pen') > 0 && !R.done) {
        const msg = R.msg;
        R.beasts.forEach((b, k) => b.ready && gatherQuiet(R, k) && (changed = true));
        R.msg = msg;
    }
    if (rings(R, from, R.dur / 3) && R.t < R.dur * 0.9 && R.cfg.trace && !jourTimed(R.cfg)) jourRivalAct(R, R.cfg.trace[Math.min(40, Math.floor((R.t / R.cfg.traceDur) * 40))]);
    if (jourStageCheck(R)) changed = true;
    return changed;
}
// la version 3 : les rendez-vous, les contraintes et les aides qui agissent toutes seules, et la courbe du score
function clocks3(R, from, dt) {
    const D0 = base(R);
    let changed = asks(R);
    if (R.tmp.some(x => x.until <= R.t)) {
        R.tmp = R.tmp.filter(x => x.until > R.t);
        changed = true;
    }
    for (let k = rings(R, from, D0 / 10); k > 0 && jourHas(R, 'weeds') && R.t < D0; k--) {
        const free = R.plots.filter((x, i) => canPlot(R, i) && !x.id && !x.wild),
            p = R.cfg.v4 ? pick(() => draw(R.rng), free) : free[0];
        if (p) p.wild = changed = true;
    }
    for (let k = rings(R, from, D0 / 4); k > 0 && jourHas(R, 'shrink') && R.t < D0; k--)
        for (let j = 0; j < 2; j++) {
            const open = R.plots.map((p, i) => i).filter(i => canPlot(R, i));
            if (open.length < 4) break;
            const i = [...open].reverse().find(x => !R.plots[x].id) ?? open[open.length - 1];
            Object.assign(R.plots[i], plot({ shut: true }));
            changed = true;
        }
    const share = jourFx(R, 'interest');
    for (let k = rings(R, from, D0 / 20); k > 0 && share > 0; k--) R.money = Math.floor(R.money * (1 + share));
    const msg = R.msg;
    if (jourFx(R, 'auto') > 0) R.machs.forEach((m, k) => Object.keys(m.out).length && takeQuiet(R, k) && (changed = true));
    if (jourFx(R, 'herd') > 0 && !R.done) R.beasts.forEach((b, k) => !b.fed && !b.ready && !(b.nap > 0) && feedQuiet(R, k) && (changed = true));
    R.msg = msg;
    purse(R);
    // le carnet de la partie : la courbe, et ce qui s'est perdu en route
    if (rings(R, from, R.dur / 40)) R.trace[Math.min(40, Math.floor((R.t / R.dur) * 40))] = jourScore(R);
    if (R.robot) return changed;
    // le rival a avancé : l'en-tête se redessine
    if (rings(R, from, base(R) / 40)) changed = true;
    const L = R.lost;
    R.plots.forEach((p, i) => {
        if (!canPlot(R, i)) return;
        L.all += dt;
        if (p.ready) L.ripe += dt;
        else if (!p.id) L.empty += dt;
        else if (!p.wet) L.dry += dt;
    });
    R.machs.forEach(m => {
        L.machAll += dt;
        if (!m.q.length) L.mach += dt;
    });
    return changed;
}
// la caisse : son plafond, son plus haut, et son plus bas après la mi-temps
function purse(R) {
    if (jourHas(R, 'cap')) R.money = Math.min(R.money, 600);
    R.peak = Math.max(R.peak, R.money);
    if (R.t >= base(R) / 2) R.low = R.low == null ? R.money : Math.min(R.low, R.money);
}
// ce qui arrive à heure fixe : mi-temps, quarts, vingtièmes de la partie, passages du commis
function clocks(R, from) {
    const D0 = base(R),
        half = from < D0 / 2 && R.t >= D0 / 2;
    let changed = half || rings(R, from, D0 / 4) > 0;
    if (half && jourHas(R, 'flush')) R.stock = {};
    const lent = half ? R.machs.findIndex(m => m.loan) : -1;
    if (lent >= 0) {
        const [m] = R.machs.splice(lent, 1);
        m.q.forEach(id => lotOut(m, id));
        for (const [id, n] of Object.entries(m.out)) gain(R, id, n);
        R.note = 'Le voisin a repris sa machine. Ses lots sont en grange.';
    }
    if (R.cfg.start === 'safe' && from < D0 / 4 && R.t >= D0 / 4) {
        R.money += jourSafe(R);
        R.note = 'Le coffre s’ouvre.';
    }
    for (let k = rings(R, from, D0 / 4); k > 0 && jourHas(R, 'toll') && R.t < D0; k--) {
        const { id, n } = R.cfg.toll;
        if ((R.stock[id] || 0) >= n) {
            R.stock[id] -= n;
            R.note = 'La livraison est partie.';
        } else {
            R.dur = Math.max(R.t + 1, Math.round(R.dur * 0.9));
            R.note = 'Livraison manquée : la partie raccourcit.';
        }
    }
    const twenty = rings(R, from, D0 / 20);
    for (let k = 0; k < twenty; k++) {
        if (jourHas(R, 'spoil')) for (const id of Object.keys(R.stock)) if (id !== 'fertilizer') R.stock[id] -= Math.floor(R.stock[id] * 0.1);
        if (jourHas(R, 'holed')) R.money = Math.floor(R.money * 0.95);
        if (jourHas(R, 'rent')) R.money = Math.max(0, R.money - Math.ceil(jourStock(R) / 5));
        if (jourHas(R, 'spoil') || jourHas(R, 'rent') || jourHas(R, 'swing') || jourHas(R, 'holed')) changed = true;
    }
    if (jourHas(R, 'shift') || jourHas(R, 'night') || jourHas(R, 'pause'))
        changed = changed || rings(R, from, D0 / 12) > 0 || rings(R, from, D0 / 8) > 0 || (from % (D0 / 8) < D0 / 60 && R.t % (D0 / 8) >= D0 / 60);
    if (R.clerk > R.t) {
        // Théo : une parcelle à la fois
        const msg = R.msg;
        for (let k = Math.min(30, rings(R, from, Math.max(3, Math.round(D0 / 200)))); k > 0 && !R.done; k--) {
            const ripe = R.plots.findIndex(p => p.ready),
                dry = R.plots.findIndex(p => p.id && !p.wet && !p.ready),
                tree = R.trees.findIndex(x => x.ready);
            if (ripe >= 0 ? harvestQuiet(R, ripe) : dry >= 0 ? water(R, dry) : tree >= 0 && pickQuiet(R, tree)) changed = true;
        }
        R.msg = msg;
    }
    return changed;
}
export const jourSafe = R => R.cfg.treasure * 3;
// ce qui pousse, mange et cuit pendant dt secondes
function growStep(R, dt) {
    const W = jourWeather(R),
        T = jourTerrain(R),
        sp = jourSpeed(R) * dt;
    let changed = false;
    const boost = (R.sun > R.t ? 2 : 1) * (evIs(R, 'wings') ? 1.5 : 1) * (evIs(R, 'swarm') ? 2 : 1);
    const field = pace(R, 'crop') * (jourHas(R, 'shade') ? 0.75 : 1),
        wood = pace(R, 'tree'),
        herd = pace(R, 'beast') * (W.beast || 1) * (evIs(R, 'swallows') ? 1.5 : 1);
    const frozen = evIs(R, 'frost'),
        night = jourNight(R);
    const grace = R.cfg.goal === 'streak' ? jourGrace(R) : 0;
    const wet = jourMoist(R);
    R.plots.forEach((p, i) => {
        if (p.rest > 0) {
            p.rest = Math.max(0, p.rest - dt);
            if (!p.rest) changed = true;
            return;
        }
        if (grace && !p.id && !p.wild && canPlot(R, i)) {
            p.void = (p.void || 0) + dt;
            if (p.void > grace && R.streak) {
                R.streak = 0;
                changed = true;
            }
        }
        if (!p.id || p.ready) return;
        if (wet && !p.wet) {
            p.wet = true;
            changed = true;
        }
        if (!p.wet || night || (frozen && !T.gh)) return;
        const all = grow(R, p.id),
            half = p.prog < all / 2,
            // les terrasses, et la terre qui se lasse
            own = (T.steps ? (T.steps[Math.floor(i / COLS)] ?? 1) : 1) * (p.tired && jourHas(R, 'weary') ? Math.max(0.5, 1 - 0.06 * p.tired) : 1);
        const step = sp * boost * field * own * (T.gh ? 1.2 : W.crop * (jourInSeason(R, p.id) ? 1.2 : 0.85)) * (p.fert ? 1.5 : 1);
        p.prog += step;
        // le reste d'une pousse se lit à sa vitesse du moment
        if (!R.robot) p.v = step / dt;
        if (half && p.prog >= all / 2 && !wet && !p.dry && (W.dries || jourHas(R, 'leak'))) {
            p.dry = 1;
            p.wet = false;
            if (dt > 1) p.prog = Math.min(p.prog, all * 0.6);
            changed = true;
        }
        if (p.prog >= all) {
            p.ready = true;
            changed = true;
        }
    });
    if (!frozen && !night)
        R.trees.forEach(x => {
            if (x.ready) return;
            x.prog += sp * boost * wood * W.crop;
            if (!R.robot) x.v = (sp * boost * wood * W.crop) / dt;
            if (x.prog >= grow(R, x.id)) x.ready = changed = true;
        });
    R.beasts.forEach(b => {
        if (b.nap > 0) {
            b.nap = Math.max(0, b.nap - sp);
            if (!b.nap) changed = true;
            return;
        }
        if (b.ready && jourHas(R, 'quick')) {
            b.late = (b.late || 0) + dt;
            if (b.late > 60) {
                Object.assign(b, { ready: false, fed: false, prog: 0, late: 0 });
                changed = true;
            }
            return;
        }
        if (!b.fed || b.ready || jourAway(R, b)) return;
        b.prog += sp * herd;
        if (!R.robot) b.v = (sp * herd) / dt;
        if (b.prog >= beastTime(R, b.id)) b.ready = changed = true;
    });
    R.machs.forEach((m, k) => {
        if (m.broken || !m.q.length || jourShut(R, k)) return;
        m.prog += sp;
        for (let all; m.q.length && !m.broken && m.prog >= (all = jourLotTime(R, m.q[0], m)); changed = true) {
            m.prog -= all;
            const id = m.q.shift();
            for (let n = 1 + jourMore(R, 'bake', 1, evIs(R, 'ember') ? 0.5 : 0); n > 0; n--) lotOut(m, id);
            m.n = (m.n || 0) + 1;
            m.cold = false;
            if (jourHas(R, 'wear') && m.n % 10 === 0) jourBreak1(R, m);
        }
        if (!m.q.length) [m.prog, m.cold] = [0, true];
    });
    // tout mûr : le plus de cultures différentes mûres au même moment, même si c'est un avantage qui les a mûries
    if (R.cfg.goal === 'ripe') R.top = Math.max(R.top, ripeKinds(R));
    return changed;
}
// dans combien de secondes la prochaine récolte, ou le prochain ramassage ; null si rien ne pousse
export function jourNextIn(R) {
    const left = [
        ...R.plots.filter(p => p.id && !p.ready && p.wet && p.v).map(p => (grow(R, p.id) - p.prog) / p.v),
        ...R.trees.filter(x => !x.ready && x.v).map(x => (grow(R, x.id) - x.prog) / x.v),
    ];
    return left.length ? Math.max(1, Math.ceil(Math.min(...left))) : null;
}
export function jourPenIn(R) {
    const left = R.beasts.filter(b => b.fed && !b.ready && b.v && !jourAway(R, b)).map(b => (beastTime(R, b.id) - b.prog) / b.v);
    return left.length ? Math.max(1, Math.ceil(Math.min(...left))) : null;
}
// ce que donneront ce ramassage et cette cueillette : les étiquettes le disent avant
export const jourBeastGives = R => JOUR.yield * (R.hayGold > 0 ? 2 : 1) * (jourHour(R) ? 2 : 1);
export const jourTreeGives = R => (JOUR.treeYield * (R.double > 0 ? 2 : 1) + (evIs(R, 'harvestMoon') ? 1 : 0)) * (jourHour(R) ? 2 : 1);
// une panne, sauf si plus rien ne les met en panne
export const jourBreak1 = (R, m) => (m.broken = !(jourFx(R, 'sure') > 0));
const ripeKinds = R => new Set([...R.plots, ...R.trees].filter(x => x.ready).map(x => x.id)).size;
// sans trou : une parcelle peut rester vide un petit moment
export const jourGrace = R => {
    const D = DUR[R.cfg.dur],
        turns = jourTurns(R.cfg);
    return turns ? Math.round(D.sec / turns / 4) : Math.max(15, Math.round(D.sec / 40));
};
// un nouveau client : toutes les 3 secondes à toutes les demi-heures
const orderGap = R => Math.min(1800, Math.max(3, Math.round(R.dur / (queued(R.cfg) ? 100 : 25))));
function finish(R) {
    R.done = true;
    R.doneAt = R.t;
}

function startEvent(R) {
    const E = EVENT[R.ev.id],
        T = jourTerrain(R);
    R.ev.seen = true;
    if (jourFx(R, 'guard') > 0 && BAD_EVENTS.includes(E.id)) return (R.ev.off = true);
    if (E.share) R.ev.until = R.t + Math.round(Math.min(R.dur, DAY) * E.share);
    if (E.id === 'shower') R.plots.forEach(p => p.id && (p.wet = true));
    if (E.id === 'dry' && !T.gh) R.plots.forEach(p => p.id && !p.ready && (p.wet = false));
    if (E.id === 'thieves') {
        const ripe = R.plots.filter(p => p.ready);
        // les anciennes fermes gardent leurs trois premières parcelles, les nouvelles les tirent au sort
        for (let k = 0; k < 3 && ripe.length; k++) clear(R, ripe.splice(R.cfg.v4 ? Math.floor(draw(R.rng) * ripe.length) : 0, 1)[0]);
    }
    if (E.id === 'broken' && R.machs.length) jourBreak1(R, R.machs.find(m => m.q.length) || R.machs[0]);
    if (E.id === 'chest') R.money += R.cfg.treasure;
    if (E.id === 'star') R.double += 6;
    if (E.id === 'rainbow') R.golden += 5;
    if (E.id === 'wind') {
        // chaque pousse glisse d'une parcelle
        const on = R.plots.filter(p => p.id),
            was = on.map(p => ({ ...p }));
        on.forEach((p, k) => Object.assign(p, was[(k + 1) % was.length], { last: p.last }));
    }
    if (E.id === 'escape' && R.beasts.length) R.beasts[0].away = R.ev.until;
    if (E.id === 'birth' && R.beasts.length && R.beasts.length < jourPen(R)) R.beasts.push(newBeast(R.beasts[0].id));
    if (E.id === 'fox')
        R.beasts
            .filter(b => b.ready)
            .slice(0, 3)
            .forEach(b => Object.assign(b, { ready: false, fed: false, prog: 0 }));
    if (E.id === 'buyer') R.orders.push(newOrder(R, { mult: 3 }));
    if (E.id === 'granny') R.orders.push(newOrder(R, { mult: 4 }));
    if (E.id === 'parcel') for (const id of R.cfg.mess.slice(0, 10)) jourGiftStock(R, id, 1);
    if (E.id === 'hail') R.plots.forEach(p => p.id && !p.ready && !T.gh && (p.prog /= 2));
    if (E.id === 'flour') jourGiveSeeds(R, 20);
    if (E.id === 'taxman') R.money = Math.floor(R.money * 0.9);
    if (E.id === 'wedding') for (let k = 0; k < 3; k++) R.orders.push(newOrder(R, { mult: 2 }));
    if (E.id === 'mole')
        R.plots
            .filter((p, i) => canPlot(R, i) && !p.ready)
            .slice(0, 2)
            .forEach(p => Object.assign(p, plot({ wild: true })));
    if (E.id === 'cousin') R.clerk = Math.max(R.clerk, R.ev.until);
    if (E.id === 'storm') {
        R.plots.forEach(p => p.id && (p.wet = true));
        if (R.machs.length) jourBreak1(R, R.machs[0]);
    }
    if (E.id === 'comet') jourHourStart(R);
    if (E.id === 'geese') for (const id of Object.keys(R.seeds)) R.seeds[id] = Math.ceil(R.seeds[id] / 2);
    if (E.id === 'belfry') R.dur = Math.round(R.dur * 1.05);
    if (E.id === 'inventor') R.free++;
    if (E.id === 'snails')
        R.plots
            .filter(p => p.id && !p.ready && p.prog < grow(R, p.id) / 2)
            .slice(0, 3)
            .forEach(p => Object.assign(p, plot({ last: p.id, tired: p.tired })));
    if (E.id === 'ray')
        R.plots
            .filter(p => p.id && !p.ready)
            .slice(0, 4)
            .forEach(p => (p.ready = true));
    if (E.id === 'crier') R.lift = Math.max(R.lift, R.ev.until);
    if (E.id === 'guest') jourGuest(R);
    if (E.id === 'lullaby') R.beasts.forEach(b => !b.fed && !b.ready && !(b.nap > 0) && Object.assign(b, { fed: true, prog: 0 }));
    if (E.id === 'seedWind') jourFreeSow(R, 6, true);
    if (E.id === 'rushOrder') R.orders.push({ ...newOrder(R, { mult: 5 }), until: R.ev.until });
    if (E.id === 'windfall') for (let k = 0; k < 10; k++) jourGiftStock(R, jourOwn(R)[k % jourOwn(R).length], 1);
    if (E.id === 'bonus') R.ev.item = R.cfg.bonus.id;
    if (E.id === 'barter') {
        const id = bigPile(R),
            to = R.cfg.barter;
        if (id && id !== to) {
            const n = Math.ceil(R.stock[id] / 2);
            R.stock[id] -= n;
            add(R.stock, to, n);
        }
    }
    if (E.id === 'craze') {
        const list = Object.keys(R.stock).filter(k => R.stock[k] > 0);
        R.ev.item = list.length ? pick(() => draw(R.rng), list) : R.cfg.prod || R.cfg.crops[0] || R.cfg.trees[0];
    }
    return true;
}

// les cultures de cette ferme : celles du but d'abord, ou ses fruits quand elle n'a pas de champ
export const jourOwn = R => (!R.plots.length ? R.cfg.trees : R.cfg.need.crops.length ? R.cfg.need.crops : R.cfg.crops);
export function jourGiveSeeds(R, n) {
    const list = jourOwn(R).slice(0, 4);
    for (let k = 0; R.plots.length && k < n; k++) add(R.seeds, list[k % list.length], 1);
}
// semer sans graine : les parcelles libres reçoivent la culture choisie, ou une au hasard
export function jourFreeSow(R, n, any = false, from = 0) {
    const list = jourOwn(R);
    let k = 0;
    R.plots.forEach((p, i) => {
        if (i < from || k >= n || p.id || p.wild || p.rest || !canPlot(R, i)) return;
        const want = any ? pick(() => draw(R.rng), list) : JOUR_CROPS.some(x => x.id === R.sel) ? R.sel : list[0],
            id = [want, ...list].find(x => !cropWhy(R, i, x));
        if (!id) return;
        Object.assign(p, plot({ id, last: p.last, tired: p.tired, wet: jourMoist(R) }));
        k++;
    });
    return k;
}
// un invité de plus, écrit d'avance dans la ferme
export function jourGuest(R) {
    const id = (R.cfg.guests || [])[R.guestN];
    if (!id) return false;
    R.guestN++;
    return !!R.asks.push({ at: R.t, k: 'meet', id });
}
export const bigPile = R =>
    Object.keys(R.stock)
        .filter(id => id !== 'fertilizer' && R.stock[id] > 0)
        .sort((a, b) => R.stock[b] - R.stock[a])[0];
export const jourNext = R => (R.ev.seen ? (R.cfg.events || [])[R.evN] : R.ev) || null;

// ---------------- le score ----------------
const counts = R => (!jourHas(R, 'late') || R.t >= R.dur / 2) && (!jourHas(R, 'lastQ') || R.t >= R.dur * 0.75);
// l'objectif secret : trois buts, le bon se montre à mi-temps
export const jourKnown = R => R.cfg.goal !== 'secret' || R.hint || R.done || R.t >= base(R) / 2;
export const jourGoalOf = cfg => (cfg.goal === 'secret' ? cfg.trio[cfg.real] : cfg.goal);
export const jourTimed = cfg => (cfg.goal === 'race' ? 't' : GOAL[cfg.goal].timed || null);
export const jourLeg = R => R.cfg.list[quarter(R)];
// un produit entre en grange ; seul ce qu'on a fait soi-même compte pour le but
function gain(R, id, n) {
    add(R.stock, id, n);
    const k = n * (R.last && R.t >= R.dur * 0.9 ? 2 : 1);
    if (counts(R)) {
        add(R.made, id, k);
        if (R.cfg.goal === 'relay' && id === jourLeg(R)) R.relay += k;
        if (id === R.cfg.prod) R.qs[quarter(R)] += k;
    }
    prize(R, id, n);
    if (jourTimed(R.cfg) && jourReached(R)) finish(R);
}
// le concours éclair et le but bonus : une prime si le compte y est à temps
export const jourPrize = R => (R.ev.id === 'contest' ? 10 : R.cfg.bonus ? R.cfg.bonus.n : 0);
function prize(R, id, n) {
    if (R.ev.won || !(evIs(R, 'contest') || (evIs(R, 'bonus') && id === R.ev.item))) return;
    R.ev.n = (R.ev.n || 0) + n;
    if (R.ev.n < jourPrize(R)) return;
    R.ev.won = true;
    R.money += R.cfg.treasure;
    R.note = 'La prime est pour vous.';
}
// ce que vaut ce qui dort en grange
export const jourWorth = R => Object.entries(R.stock).reduce((a, [id, n]) => a + (ITEMS[id].sell || 0) * n, 0);
export const jourReached = R => (R.cfg.goal === 'purse' ? R.money >= R.cfg.n : R.cfg.goal === 'menu' ? R.cfg.list.every(id => made(R, id) > 0) : made(R, R.cfg.prod) >= R.cfg.n);
const made = (R, id) => R.made[id] || 0;
const LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];
export const jourCell = (R, k) => made(R, R.cfg.list[k]) > 0;
export const jourColor = (R, k) => Object.values(JOUR_COLORS)[k].reduce((a, id) => a + made(R, id), 0);
export function jourScore(R, goal = jourGoalOf(R.cfg)) {
    const L = R.cfg.list;
    switch (goal) {
        case 'taps':
        case 'frugal':
            return made(R, R.cfg.prod);
        case 'menu':
            return L.filter(id => made(R, id) > 0).length;
        case 'exact': {
            const off = Math.abs(R.money - R.cfg.n);
            return off ? Math.max(0, Math.min(99, Math.floor(100 - (100 * off) / R.cfg.n))) : 100;
        }
        case 'happy':
            return R.hearts;
        case 'zero':
            return Math.max(0, Math.floor(R.sold - jourWorth(R)));
        case 'relay':
            return R.relay;
        case 'rainbow':
            return Math.min(...Object.keys(JOUR_COLORS).map((_, k) => jourColor(R, k)));
        case 'doubles':
            return Math.floor(Math.log2(made(R, R.cfg.prod) + 1));
        case 'ripe':
            return R.top;
        case 'streak':
            return R.top;
        case 'flock':
            return R.beasts.length;
        case 'deal':
            return Math.floor(R.best);
        case 'most':
        case 'race':
            return made(R, R.cfg.prod);
        case 'basket':
            return Math.min(...L.map((id, k) => Math.floor(made(R, id) / R.cfg.qty[k])));
        case 'two':
        case 'chain':
            return Math.min(...L.map(id => made(R, id)));
        case 'fortune':
            return Math.floor(R.money);
        case 'orders':
            return R.served;
        case 'variety':
            return Object.values(R.made).filter(n => n > 0).length;
        case 'quality':
            return R.pts;
        case 'harvest':
            return R.cnt.harv + R.cnt.pick;
        case 'cooks':
            return R.cnt.lots;
        case 'reserve':
            return Math.floor(jourWorth(R));
        case 'piles': {
            const top = Object.keys(R.stock)
                .filter(id => id !== 'fertilizer')
                .map(id => R.stock[id])
                .sort((a, b) => b - a);
            return top[4] || 0;
        }
        case 'thrift':
            return R.low == null ? 0 : Math.floor(R.low);
        case 'wave':
            return Math.max(...R.qs);
        case 'steady':
            return Math.min(...R.qs.slice(1));
        case 'sellers':
            return R.cnt.items;
        case 'stages':
            return R.step;
        case 'sweeps':
            return R.cnt.sweeps || 0;
        case 'five':
            return Object.values(R.bests)
                .sort((a, b) => b - a)
                .slice(0, 5)
                .reduce((a, b) => a + b, 0);
        case 'feast':
            return Object.keys(R.made).filter(id => R.made[id] > 0 && recipeOf(id)).length;
        case 'trades':
            return Math.min(R.cnt.harv, R.cnt.gather, R.cnt.lots);
        case 'purse':
            return Math.max(0, Math.floor(R.money));
        case 'raise':
            return R.cnt.raise || 0;
        case 'bells':
            return R.rung;
        case 'bingo':
            return L.filter((_, k) => jourCell(R, k)).length + 3 * LINES.filter(l => l.every(k => jourCell(R, k))).length;
    }
    return 0;
}
// ce qui s'écrit au carnet : le score, ou le temps, les gestes, les graines pour les buts où l'on s'arrête au compte
export const jourResult = R => (jourTimed(R.cfg) ? { t: R.doneAt, gest: R.gest, used: R.used }[jourTimed(R.cfg)] : jourScore(R));
// les paliers : robot est le résultat du robot sur cette ferme. Depuis la version 3 des codes, un quatrième : le platine
export function jourSteps(cfg, robot) {
    if (cfg.endless) return ENDLESS.steps;
    const top = cfg.v3 ? JOUR.platine : 0;
    if (jourTimed(cfg)) return [Infinity, robot * 1.35, robot, ...(top ? [robot / top] : [])];
    const goal = jourGoalOf(cfg);
    // la somme exacte n'a pas de meilleur score : le platine se gagne en l'atteignant avant les deux tiers
    if (goal === 'exact') return [80, 95, 100];
    if (goal === 'doubles') return [robot - 2, robot - 1, robot, ...(top ? [robot + 1] : [])].map(n => Math.max(1, n));
    const steps = JOUR.medals.map(m => Math.max(1, Math.ceil(robot * m)));
    return top ? [...steps, Math.max(steps[2] + 1, Math.ceil(robot * top))] : steps;
}
// la médaille : 0 à 4
export function jourMedal(R, robot) {
    const steps = jourSteps(R.cfg, robot),
        n = jourResult(R);
    if (R.cfg.v3 && jourGoalOf(R.cfg) === 'exact' && n === 100 && R.done && R.t < (R.dur * 2) / 3) return 4;
    if (!jourTimed(R.cfg)) return steps.filter(m => n >= m).length;
    return jourReached(R) ? steps.filter(m => n <= m).length : 0;
}

// ---------------- les gestes ----------------
// cent gestes en tout : chaque appui passe ici
const act = R => {
    if (R.done) return false;
    if (R.choose) return say(R, 'Choisissez d’abord vos trois lots.');
    if (jourHeld(R)) return say(R, 'Le temps attend votre réponse.');
    if (jourHas(R, 'hundred') && R.gest >= 100) return say(R, 'Plus aucun geste : les cent sont faits.');
    if (jourBreak(R)) return say(R, 'C’est la pause : les outils sont posés.');
    if (jourHas(R, 'wait') && R.t - R.lastG < 2) return say(R, 'Un geste à la fois : attendez un instant.');
    R.gest++;
    R.was = R.lastG;
    R.lastG = R.t;
    return true;
};
const undo = (R, why) => {
    R.gest--;
    R.lastG = R.was;
    return say(R, why);
};
// après un geste réussi : le compte juste s'arrête quand la caisse tombe pile
export const did = R => {
    if (R.cfg.v3) purse(R);
    if ((R.cfg.goal === 'exact' && R.money === R.cfg.n) || (R.cfg.goal === 'purse' && jourReached(R))) finish(R);
    if (R.cfg.stages) jourStageCheck(R);
    return true;
};
// ce qui bloque, à montrer au joueur
export function say(R, text) {
    R.msg = text;
    return false;
}
export const jourMsg = R => {
    const m = R.msg;
    R.msg = null;
    return m;
};
// ce qui vient de se passer sans qu'on y touche : le coffre, la livraison, le voisin
export const jourNote = R => {
    const m = R.note;
    R.note = null;
    return m;
};

export const jourSeedPrice = (R, id) => price(R, ITEMS[id].cost * JOUR.sachet * (jourHas(R, 'pricey') ? 2 : 1));
export const price = (R, n) =>
    Math.max(1, Math.round(n * Math.pow(1.04, R.rise) * (R.half ? 0.5 : 1) * (evIs(R, 'peddler') ? 0.5 : 1) * (1 - Math.min(0.7, jourFx(R, 'off')))));
export function pay(R, n) {
    if (jourHas(R, 'noBuy')) return say(R, 'Rien à acheter dans cette ferme.');
    if (jourHas(R, 'tenBuys') && R.buys >= 10) return say(R, 'Les dix achats sont faits.');
    if (R.money < n) return say(R, 'Pas assez de pièces.');
    R.money -= n;
    R.half = false;
    R.buys++;
    if (jourHas(R, 'rise')) R.rise++;
    return true;
}
export const jourCanPay = (R, n) => !jourHas(R, 'noBuy') && !(jourHas(R, 'tenBuys') && R.buys >= 10) && R.money >= n;

function sowQuiet(R, i) {
    const p = R.plots[i];
    if (!canPlot(R, i) || p.id || p.wild || p.rest) return false;
    let id = R.sel;
    if (!id) return say(R, 'Choisissez une graine.');
    if (id === '?') {
        if (!R.mystery) return say(R, 'Plus de graines mystère.');
        id = R.cfg.crops[Math.floor(draw(R.rng) * R.cfg.crops.length)];
        if (cropWhy(R, i, id)) id = R.cfg.crops.find(x => !cropWhy(R, i, x)) || id;
        if (cropWhy(R, i, id) && !jourHas(R, 'noSame')) return say(R, cropWhy(R, i, id));
        R.mystery--;
    } else {
        const why = cropWhy(R, i, id);
        if (why) return say(R, why);
        if (!(R.seeds[id] > 0) && !(!jourHas(R, 'tenBuys') && buySeedsQuiet(R, id))) return say(R, R.msg || 'Plus de graines.');
        R.seeds[id]--;
    }
    Object.assign(p, plot({ id, last: p.last, tired: p.tired, wet: jourMoist(R) }));
    if (R.cfg.v3) {
        p.prog = grow(R, id) * Math.min(0.6, jourFx(R, 'dew'));
        if (!jourHas(R, 'noFert') && (jourFx(R, 'fert') > 0 || (R.fertFree > 0 && R.fertFree--))) p.fert = true;
        if (p.fert) p.tired = 0;
    }
    R.used++;
    return true;
}
// semer par rangée entière : la rangée doit être libre d'un bout à l'autre
function sowRow(R, row) {
    const list = R.plots.map((p, i) => i).filter(i => Math.floor(i / COLS) === row && canPlot(R, i));
    if (!list.length || list.some(i => R.plots[i].id || R.plots[i].rest || R.plots[i].wild)) return say(R, 'La rangée doit être vide d’un bout à l’autre.');
    return list.filter(i => sowQuiet(R, i)).length > 0;
}
function buySeedsQuiet(R, id) {
    if (!pay(R, jourSeedPrice(R, id))) return false;
    add(R.seeds, id, JOUR.sachet + jourFx(R, 'sachet'));
    return true;
}
const clear = (R, p) => {
    const id = p.id;
    Object.assign(p, plot({ last: id, void: 0, tired: (p.tired || 0) + 1, begun: p.begun }));
    if (jourHas(R, 'rest')) p.rest = Math.min(900, Math.max(8, Math.round(R.dur / 40)));
    return id;
};
// l'heure dorée double, le trèfle triple, dans la limite de la grange ; et la main d'or paie
function lucky(R, id, n) {
    if (!R.cfg.v4) return n;
    let k = n * (jourHour(R) ? 2 : 1);
    if (jourFx(R, 'clover') > 0 && draw(R.rng) < jourFx(R, 'clover')) k *= 3;
    k = Math.min(k, room(R, id));
    if (jourFx(R, 'midas') > 0) R.money += Math.floor((ITEMS[id].sell || 0) * k * jourFx(R, 'midas'));
    return k;
}
function harvestQuiet(R, i) {
    const p = R.plots[i];
    if (!p || !p.ready) return false;
    if (jourAdrift(R, i)) return say(R, 'Ce radeau s’est écarté : il va revenir.');
    const one = (jourHas(R, 'lean') ? 1 : JOUR.yield) * (jourTerrain(R).times && i < jourTerrain(R).plots ? jourTerrain(R).times : 1);
    let n = one * (R.double > 0 ? 2 : 1) + (evIs(R, 'harvestMoon') ? 1 : 0);
    if (room(R, p.id) < n) return full(R);
    const id = p.id,
        fert = p.fert;
    const first = jourFx(R, 'first') > 0 && !p.begun;
    if (first) p.begun = true;
    clear(R, p);
    if (jourHas(R, 'noBuy')) add(R.seeds, id, 1);
    else if (jourMore(R, 'back', 1)) add(R.seeds, id, 1);
    if (jourFx(R, 'resow') > 0 && !p.rest && !cropWhy(R, i, id)) {
        Object.assign(p, plot({ id, last: id, tired: p.tired, begun: p.begun, wet: jourMoist(R), prog: grow(R, id) * Math.min(0.6, jourFx(R, 'dew')) }));
        R.used++;
    }
    if (jourHas(R, 'crows') && draw(R.rng) < 0.2) return say(R, 'Un corbeau est passé avant vous.') || true;
    if (R.double > 0) R.double--;
    if (R.cfg.goal === 'streak') R.top = Math.max(R.top, ++R.streak);
    n = lucky(R, id, first ? n * 2 : n);
    n += Math.min(room(R, id) - n, jourMore(R, 'more', n, R.sweep ? jourFx(R, 'sweep') : 0));
    R.money += jourFx(R, 'tip');
    if (counts(R)) R.cnt.harv++;
    jourElanUp(R);
    if (jourFx(R, 'vein') > 0 && ++R.vein % 10 === 0) R.money += jourFx(R, 'vein') * jourK(R);
    const gold = shine(R, id, n);
    gain(R, id, n);
    points(R, id, n, fert, gold);
    return true;
}
// belle qualité : les cultures longues, de saison ou avec de l'engrais donnent plus d'argent et d'or
// une récolte en or rapporte aussi son prix
function shine(R, id, n) {
    if (!(R.golden > 0)) return false;
    R.golden--;
    R.money += (ITEMS[id].sell || 0) * n;
    return true;
}
function points(R, id, n, fert, all) {
    if (!counts(R)) return;
    if (all) return void (R.pts += 6 * n);
    const k = (fert ? 2 : 1) * (1 + jourFx(R, 'luck')) * (jourInSeason(R, id) ? 1.3 : 1),
        t = JOUR_SOURCE[id].time;
    for (let j = 0; j < n; j++) {
        const x = draw(R.rng),
            gold = Math.min(0.5, k * (0.03 + t / 2400)),
            silver = Math.min(0.5, k * (0.1 + t / 1200));
        R.pts += x < gold ? 6 : x < gold + silver ? 3 : 1;
    }
}
function pickQuiet(R, k) {
    const x = R.trees[k];
    if (!x || !x.ready) return false;
    let n = JOUR.treeYield * (R.double > 0 ? 2 : 1) + (evIs(R, 'harvestMoon') ? 1 : 0);
    if (room(R, x.id) < n) return full(R);
    x.ready = false;
    x.prog = 0;
    if (jourHas(R, 'crows') && draw(R.rng) < 0.2) return say(R, 'Un corbeau est passé avant vous.') || true;
    if (R.double > 0) R.double--;
    if (R.cfg.goal === 'streak') R.top = Math.max(R.top, ++R.streak);
    n = lucky(R, x.id, n);
    n += Math.min(room(R, x.id) - n, jourMore(R, 'moreTree', n));
    if (counts(R)) R.cnt.pick++;
    jourElanUp(R);
    const gold = shine(R, x.id, n);
    gain(R, x.id, n);
    points(R, x.id, n, false, gold);
    return true;
}
export const jourRation = R => (jourHas(R, 'greedy') ? 2 : 1);
export const jourFeedPrice = R => Math.round(JOUR.feed * jourRation(R) * (jourHas(R, 'picky') ? 3 : 1) * (1 + jourFx(R, 'rations')));
function feedQuiet(R, k) {
    const b = R.beasts[k];
    if (!b || b.fed || b.ready) return false;
    if (jourAway(R, b)) return say(R, 'Cette bête se promène : elle reviendra.');
    if (b.nap > 0) return say(R, 'Cette bête se repose encore.');
    const gift = R.hay >= jourRation(R),
        cost = jourHas(R, 'noBuy') || gift || jourFx(R, 'ration') > 0 ? 0 : jourFeedPrice(R);
    if (R.money < cost) return say(R, 'Pas assez de pièces pour la ration.');
    if (gift) R.hay -= jourRation(R);
    R.money -= cost;
    R.used += jourRation(R);
    b.fed = true;
    b.prog = 0;
    return true;
}
function gatherQuiet(R, k) {
    const b = R.beasts[k];
    if (!b || !b.ready) return false;
    if (jourAway(R, b)) return say(R, 'Cette bête se promène : elle reviendra.');
    const id = ANIMALS[b.id].prodId;
    let n = JOUR.yield * (R.hayGold > 0 ? 2 : 1);
    if (room(R, id) < n) return full(R);
    Object.assign(b, { fed: false, ready: false, prog: 0, late: 0, nap: jourHas(R, 'nap') ? beastTime(R, b.id) : 0 });
    if (R.hayGold > 0) R.hayGold--;
    if (b.gold) R.money += 40;
    R.money += jourFx(R, 'hen');
    n = lucky(R, id, n);
    n += Math.min(room(R, id) - n, jourMore(R, 'moreBeast', n));
    if (counts(R)) R.cnt.gather++;
    jourElanUp(R);
    gain(R, id, n);
    points(R, id, n, false);
    return true;
}
function takeQuiet(R, k) {
    const m = R.machs[k];
    let any = false;
    for (const id of Object.keys(m.out)) {
        const n = Math.min(m.out[id], room(R, id));
        if (n <= 0) {
            full(R);
            continue;
        }
        gain(R, id, lucky(R, id, n));
        m.out[id] -= n;
        if (!m.out[id]) delete m.out[id];
        any = true;
    }
    if (any && m.lots) {
        if (counts(R)) R.cnt.lots += m.lots;
        R.money += jourFx(R, 'tipCook') * m.lots;
        m.lots = 0;
        jourElanUp(R);
    }
    return any;
}
export const one = (R, fn) => {
    if (!act(R)) return false;
    R.msg = null;
    return fn() ? did(R) : undo(R, R.msg);
};
const all = (R, n, fn) => {
    if (jourHas(R, 'noAll') || !act(R)) return 0;
    R.msg = null;
    let k = 0;
    const most = jourHas(R, 'bySix') ? 6 : n;
    for (let i = 0; i < n && k < most && !R.done; i++) if (fn(R, i)) k++;
    if (!k) undo(R, R.msg);
    else {
        R.msg = null;
        did(R);
    }
    return k;
};
// un appui sur une parcelle : dégager, récolter, arroser ou semer
export const jourTap = (R, i) =>
    one(R, () => {
        const p = R.plots[i];
        if (!canPlot(R, i)) return say(R, jourAdrift(R, i) ? 'Ce radeau s’est écarté : il va revenir.' : p && p.shut ? 'Cette parcelle est fermée.' : p && !p.off ? 'Seul le tour du champ se cultive ici.' : jourTerrain(R).hole ? 'Rien ne pousse dans l’étang.' : 'Rien ne pousse sur la pierre.');
        if (p.wild) return !(p.wild = false);
        if (p.rest) return say(R, 'La terre se repose encore.');
        if (p.ready) return harvestQuiet(R, i);
        if (p.id && !p.wet) return water(R, i);
        if (p.id) {
            if (R.sel === 'fert' && jourHas(R, 'noFert')) return say(R, 'Aucun engrais dans cette ferme.');
            if (R.sel === 'fert' && !p.fert && R.stock.fertilizer > 0) {
                R.stock.fertilizer--;
                p.tired = 0;
                return (p.fert = true);
            }
            return false;
        }
        if (R.sel === 'fert') return say(R, 'Semez d’abord, l’engrais se met sur une pousse.');
        return jourHas(R, 'byRow') ? sowRow(R, Math.floor(i / COLS)) : sowQuiet(R, i);
    });
const water = (R, i) => {
    const p = R.plots[i];
    if (evIs(R, 'noWater')) return say(R, 'L’eau est coupée pour le moment.');
    return p.id && !p.ready && !p.wet ? (p.wet = true) : false;
};
export const jourSowAll = R =>
    R.sel === 'fert' ? 0 : jourHas(R, 'byRow') ? all(R, Math.ceil(R.plots.length / COLS), sowRow) : all(R, R.plots.length, sowQuiet);
export const jourWaterAll = R => all(R, R.plots.length, water);
export function jourHarvestAll(R) {
    R.sweep = R.plots.filter(p => p.ready).length >= 8;
    R.mixed = new Set([...R.plots, ...R.trees].filter(x => x.ready).map(x => x.id)).size >= 3;
    const was = R.cnt.harv,
        k = all(R, R.plots.length + R.trees.length, (r, i) => (i < r.plots.length ? harvestQuiet(r, i) : pickQuiet(r, i - r.plots.length)));
    R.sweep = R.mixed = false;
    if (R.cnt.harv - was >= 8) R.cnt.sweeps = (R.cnt.sweeps || 0) + 1;
    R.cnt.big = Math.max(R.cnt.big, R.cnt.harv - was);
    return k;
}
export const jourPick = (R, k) => one(R, () => pickQuiet(R, k));
export const jourBeast = (R, k) => one(R, () => (R.beasts[k].ready ? gatherQuiet(R, k) : feedQuiet(R, k)));
export const jourGatherAll = R => all(R, R.beasts.length, gatherQuiet);
export const jourFeedAll = R => all(R, R.beasts.length, feedQuiet);
export const jourTake = (R, k) => one(R, () => takeQuiet(R, k));
export const jourTakeAll = R => all(R, R.machs.length, takeQuiet);
export const jourRepair = (R, k) => one(R, () => R.machs[k].broken && !(R.machs[k].broken = false));

// ---------------- l'atelier ----------------
export const jourSlots = R => (jourHas(R, 'oneLot') ? 1 : (DUR[R.cfg.dur].slots || JOUR.slots) + jourFx(R, 'slots'));
// les ingrédients d'un lot dans cette ferme : doublés par une contrainte, un de moins avec le coup de pouce
export function jourIng(R, id) {
    const k = jourHas(R, 'twice') ? 2 : 1,
        list = Object.entries(RECIPES[id].ing).map(([i, n]) => [i, n * k]);
    if (R.less > R.t) {
        const big = list.reduce((a, b) => (b[1] > a[1] ? b : a));
        if (big[1] > 1 || list.length > 1) big[1]--;
    }
    return Object.fromEntries(list.filter(x => x[1] > 0));
}
export const jourCanCook = (R, id) => Object.entries(jourIng(R, id)).every(([k, n]) => (R.stock[k] || 0) >= n);
// ce qui empêche une recette, hors ingrédients, ou null
export function jourCookWhy(R, k, id) {
    const m = R.machs[k];
    if (m.broken) return 'Cette machine est en panne.';
    if (jourHas(R, 'lateShop') && R.t < base(R) / 4) return 'L’atelier ouvre après le premier quart.';
    if (m.q.length >= jourSlots(R)) return 'La file est pleine.';
    if (jourHas(R, 'oneQueue') && R.machs.reduce((a, x) => a + x.q.length, 0) >= jourSlots(R)) return 'La file commune est pleine.';
    if (jourHas(R, 'noRepeat') && m.last === id) return 'Cette machine vient de recevoir la même recette.';
    if (jourHas(R, 'threeRec') && R.recs.length >= 3 && !R.recs.includes(id)) return 'Les trois recettes de cette ferme sont déjà choisies.';
    return null;
}
export const jourCook = (R, k, id) =>
    one(R, () => {
        const m = R.machs[k];
        if (jourHas(R, 'noMach')) return say(R, 'L’atelier est fermé dans cette ferme.');
        if (!m || RECIPES[id].machine !== m.type) return false;
        const why = jourCookWhy(R, k, id);
        if (why) return say(R, why);
        if (!jourCanCook(R, id)) return say(R, 'Il manque des ingrédients.');
        if (jourHas(R, 'fuel')) {
            if (R.money < 5) return say(R, 'Il faut 5 pièces de bois pour ce lot.');
            R.money -= 5;
        }
        for (const [i, n] of Object.entries(jourIng(R, id))) R.stock[i] -= n - jourMore(R, 'spare', n);
        if (!R.recs.includes(id)) R.recs.push(id);
        m.last = id;
        m.q.push(id);
        return true;
    });
// la file d'une machine se remplit avec la même recette qu'avant
export const jourRefillOk = (R, k) => {
    const m = R.machs[k];
    return !!m && !!m.last && !jourHas(R, 'noMach') && !jourCookWhy(R, k, m.last) && jourCanCook(R, m.last);
};
export function jourRefill(R, k) {
    let n = 0;
    while (jourRefillOk(R, k) && jourCook(R, k, R.machs[k].last)) n++;
    return n;
}
// toutes les machines à tour de rôle, un lot chacune, pour que les ingrédients se partagent
export function jourRefillAll(R) {
    let n = 0;
    for (let go = true; go; ) {
        go = false;
        for (let k = 0; k < R.machs.length; k++) if (jourRefillOk(R, k) && jourCook(R, k, R.machs[k].last)) go = !!++n;
    }
    return n;
}
// ce que cette ferme permet de faire : ses cultures, ses arbres, ses bêtes, et tout ce qui s'en cuisine
const COOKED = Object.entries(JOUR_SOURCE)
    .filter(x => x[1].kind === 'recipe')
    .map(([id, s]) => [id, Object.keys(s.ing)]);
export function jourReach(R) {
    if (R.cfg.reach) return new Set(R.cfg.reach);
    const T = jourTerrain(R),
        set = new Set();
    if (T.plots) JOUR_CROPS.forEach(x => set.add(x.id));
    R.cfg.trees.forEach(id => T.trees && set.add(id));
    if (T.pen && !R.cfg.rules.includes('noBeast') && !(R.cfg.rules.includes('oneKind') && !R.cfg.need.beasts.length))
        JOUR_BEASTS.forEach(a => set.add(a.prodId));
    for (const [id, ing] of COOKED) if (ing.every(k => set.has(k))) set.add(id);
    return set;
}
export const jourRecipes = (R, type) => {
    const reach = jourReach(R);
    return Object.values(RECIPES).filter(r => r.machine === type && JOUR_SOURCE[r.id] && (reach.has(r.id) || jourCanCook(R, r.id)));
};

// ---------------- le marché ----------------
// des prix qui dansent : vingt fois dans la partie, de moitié prix à une fois et demie
const dance = (R, id) => {
    let h = Math.floor((R.t / base(R)) * 20) * 7919 + R.cfg.seed;
    for (const ch of id) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
    return 0.5 + jourRng(h)();
};
export const jourSellPrice = (R, id, n = R.stock[id] || 0) => {
    const cooked = recipeOf(id),
        s = JOUR_SOURCE[id];
    return (
        ITEMS[id].sell *
        (jourHas(R, 'tax') ? 0.75 : 1) *
        (evIs(R, 'craze') && R.ev.item === id ? 3 : 1) *
        (R.sale ? 2 : 1) *
        (jourHas(R, 'swing') ? dance(R, id) : 1) *
        (evIs(R, 'fair') ? 1.5 : 1) *
        (evIs(R, 'bulk') && n >= 20 ? 2 : 1) *
        (evIs(R, 'critic') && cooked ? 2 : 1) *
        (evIs(R, 'school') && ['crop', 'tree'].includes(ITEMS[id].type) ? 2 : 1) *
        (evIs(R, 'strikeEnd') ? 1.4 : 1) *
        (evIs(R, 'slump') ? 0.7 : 1) *
        (jourWeather(R).sell || 1) *
        (jourHas(R, 'bored') ? Math.pow(0.94, R.tired[id] || 0) : 1) *
        Math.max(
            0.2,
            1 +
                jourFx(R, 'sell') +
                (cooked ? jourFx(R, 'sellCook') : 0) +
                (s && s.kind === 'beast' ? jourFx(R, 'sellBeast') : 0) +
                Math.min(0.45, jourFx(R, 'loyal') * ((R.known || {})[id] || 0)) +
                (n >= 20 ? jourFx(R, 'bulk') : 0),
        )
    );
};
// pourquoi le marché n'achète pas, ou null
export const jourSellWhy = R =>
    jourHas(R, 'noSell')
        ? 'Le marché n’achète rien dans cette ferme.'
        : evIs(R, 'strike')
          ? 'Le marché est en grève.'
          : jourHas(R, 'thirty') && R.sells >= 30
            ? 'Vos trente ventes sont faites.'
            : jourHas(R, 'fairDays') && Math.floor((R.t / base(R)) * 8) % 2
              ? 'Le marché est fermé : il rouvre bientôt.'
              : null;
export const jourCanSell = R => !jourSellWhy(R);
// la moitié d'une vente rembourse la dette
export function jourCashIn(R, cash) {
    const back = Math.min(R.debt, Math.floor(cash / 2));
    R.debt -= back;
    R.money += cash - back;
}
// un cadeau remplit la grange, sans la faire déborder
export const jourGiftStock = (R, id, n) => {
    const k = Math.max(0, Math.min(n, room(R, id)));
    if (k) add(R.stock, id, k);
    return k;
};
// la surenchère : la prochaine vente qui comptera
export const jourRaiseMin = R => Math.max(1, Math.ceil(R.lastSale * 1.5));
// ce qu'une vente compte pour les buts, au marché comme sur le camion d'un visiteur
export function jourSold(R, id, n, cash) {
    R.sold += cash;
    if (!counts(R)) return;
    R.best = Math.max(R.best, cash);
    R.cnt.items += n;
    R.bests[id] = Math.max(R.bests[id] || 0, cash);
    if (cash > 0 && cash >= jourRaiseMin(R)) {
        R.lastSale = cash;
        R.cnt.raise = (R.cnt.raise || 0) + 1;
    }
}
export const jourSell = (R, id, n) =>
    one(R, () => {
        const why = jourSellWhy(R);
        if (why) return say(R, why);
        n = Math.min(n, R.stock[id] || 0);
        if (jourHas(R, 'byTen') && (n = Math.floor(n / 10) * 10) < 10) return say(R, 'Le marché n’achète que par lots de dix.');
        if (n <= 0 || !ITEMS[id].sell) return false;
        const cash = Math.floor(jourSellPrice(R, id, n) * n);
        jourCashIn(R, cash);
        jourSold(R, id, n, cash);
        R.sells++;
        if (n >= 5) R.known[id] = (R.known[id] || 0) + 1;
        R.tired[id] = (R.tired[id] || 0) + 1;
        R.stock[id] -= n;
        R.sale = false;
        return true;
    });
export const jourBuySeeds = (R, id) => one(R, () => buySeedsQuiet(R, id));
// au grand troupeau, chaque bête coûte plus cher que la précédente
export const jourBeastPrice = (R, id) => price(R, jourPrice(ANIMALS[id].cost) * (R.cfg.goal === 'flock' ? Math.pow(1.12, R.beasts.length) : 1));
export const jourMachPrice = (R, id) => price(R, jourPrice(MACHINES[id].cost));
export const jourPen = R => (jourHas(R, 'five') ? 5 : R.cfg.goal === 'flock' ? 40 : jourTerrain(R).herd || JOUR.pen);
export const jourBuyBeast = (R, id) =>
    one(R, () => {
        if (!jourTerrain(R).pen || jourHas(R, 'noBeast')) return false;
        if (R.beasts.length >= jourPen(R)) return say(R, 'Le pré est complet.');
        if (jourHas(R, 'oneKind') && R.beasts.some(b => b.id !== id)) return say(R, 'Une seule espèce dans ce pré.');
        if (!pay(R, jourBeastPrice(R, id))) return false;
        return R.beasts.push(newBeast(id));
    });
export const jourBuyMach = (R, id) =>
    one(R, () => {
        if (jourHas(R, 'oneMach') && R.machs.length) return say(R, 'L’atelier n’a de place que pour une machine.');
        if (jourHas(R, 'noMach') || R.machs.some(m => m.type === id) || !pay(R, jourMachPrice(R, id))) return false;
        return R.machs.push(newMach(id));
    });
export const jourFertPrice = R => price(R, JOUR.fert.cost);
export const jourBuyFert = R => one(R, () => !jourHas(R, 'noFert') && pay(R, jourFertPrice(R)) && add(R.stock, 'fertilizer', JOUR.fert.n));
// les machines à vendre : celles du but d'abord, puis celles qui servent à quelque chose ici
export function jourShopMachs(R) {
    if (jourHas(R, 'noMach') || (jourHas(R, 'oneMach') && R.machs.length)) return [];
    const reach = jourReach(R),
        own = R.machs.map(m => m.type);
    const useful = new Set(
        Object.entries(JOUR_SOURCE)
            .filter(([id, s]) => s.kind === 'recipe' && reach.has(id))
            .map(([, s]) => s.machine),
    );
    const need = R.cfg.need.machines;
    return Object.values(MACHINES)
        .filter(m => useful.has(m.id) && !own.includes(m.id))
        .sort((a, b) => need.includes(b.id) - need.includes(a.id) || a.cost - b.cost);
}
export const jourShopBeasts = R =>
    jourTerrain(R).pen && !jourHas(R, 'noBeast')
        ? [...JOUR_BEASTS].sort((a, b) => R.cfg.need.beasts.includes(b.id) - R.cfg.need.beasts.includes(a.id) || a.cost - b.cost)
        : [];
// les graines à portée : celles du but, celles en poche, puis les autres, de saison d'abord
export function jourSeeds(R) {
    if (!R.plots.length) return [];
    const need = R.cfg.need.crops,
        rank = x => (need.includes(x.id) ? 0 : R.seeds[x.id] > 0 ? 1 : jourInSeason(R, x.id) ? 2 : 3);
    const max = (R.dur * jourSpeed(R)) / 3;
    return JOUR_CROPS.filter(x => x.time <= max || need.includes(x.id)).sort((a, b) => rank(a) - rank(b) || a.time - b.time);
}

// ---------------- les clients ----------------
function newOrder(R, { mult = 1 } = {}) {
    const id = pick(() => draw(R.rng), R.cfg.list.length ? R.cfg.list : R.cfg.crops.length ? R.cfg.crops : R.cfg.trees),
        s = JOUR_SOURCE[id];
    const n = s.kind === 'recipe' ? 1 + Math.floor(draw(R.rng) * 2) : 2 + Math.floor(draw(R.rng) * 5);
    return { id, n, who: Math.floor(draw(R.rng) * 1000), pay: Math.max(5, Math.round((ITEMS[id].sell * n * 1.5 * mult) / 5) * 5), at: R.t };
}
// clients contents : cinq cœurs, un de moins à chaque tranche d'attente
export const jourMood = (R, o) => {
    const D = DUR[R.cfg.dur],
        turns = jourTurns(R.cfg),
        slice = turns ? D.sec / turns : Math.max(15, D.sec / 25);
    return Math.max(1, 5 - Math.floor((R.t - (o.at || 0)) / slice));
};
export const jourCanServe = (R, k) => !!R.orders[k] && (R.stock[R.orders[k].id] || 0) >= R.orders[k].n;
export const jourServe = (R, k) =>
    one(R, () => {
        if (!jourCanServe(R, k)) return say(R, 'Il n’y en a pas assez en grange.');
        const [o] = R.orders.splice(k, 1);
        R.stock[o.id] -= o.n;
        const cash = Math.round(o.pay * (1 + jourFx(R, 'pay')));
        R.money += cash;
        R.sold += cash;
        if (counts(R)) {
            R.served++;
            R.hearts += jourMood(R, o);
        }
        R.orderAt = R.t + orderGap(R);
        return true;
    });

// ---------------- le coup de pouce ----------------
export function jourBoost(R) {
    if (R.boost || R.done) return false;
    if (R.choose) return say(R, 'Choisissez d’abord vos trois lots.');
    if (jourHeld(R)) return say(R, 'Le temps attend votre réponse.');
    if (!boostNow(R, R.cfg.boost)) return false;
    R.boosted = true;
    // un avantage a pu l'offrir une fois de plus
    if (R.boostN > 0) R.boostN--;
    else R.boost = true;
    return true;
}
// l'effet d'un coup de pouce ; les avantages et les rencontres s'en servent aussi
export function boostNow(R, id) {
    const share = k => R.t + Math.round(R.dur * k);
    switch (id) {
        case 'fert':
            add(R.stock, 'fertilizer', 10);
            break;
        case 'plots':
            for (let k = 0; k < 4; k++) R.plots.push(plot({}));
            break;
        case 'water':
            R.rain = share(0.25);
            break;
        case 'ripe':
            R.plots.forEach(p => p.id && ((p.ready = true), (p.wet = true)));
            R.trees.forEach(x => (x.ready = true));
            break;
        case 'double':
            R.double += 12;
            break;
        case 'sun':
            R.sun = share(1 / 6);
            break;
        case 'lot':
            R.machs.forEach(m => {
                m.q.forEach(id => lotOut(m, id));
                Object.assign(m, { q: [], prog: 0 });
            });
            break;
        case 'sale':
            R.sale = true;
            break;
        case 'time':
            R.dur = Math.round(R.dur * 1.1);
            break;
        case 'lift':
            R.lift = share(0.25);
            break;
        case 'gold':
            R.golden += 12;
            break;
        case 'beast':
            if (R.beasts.length >= jourPen(R) && R.cfg.v3) return say(R, 'Le pré est complet.');
            R.beasts.push(newBeast(R.beasts.length ? R.beasts[0].id : R.cfg.beasts[0]));
            break;
        case 'hay':
            R.hayGold += 8;
            break;
        case 'goldBeast':
            if (!R.beasts.length) return say(R, 'Il faut d’abord une bête au pré.');
            R.beasts[0].gold = true;
            break;
        case 'post':
            if (!R.machs.length) return say(R, 'Il faut d’abord une machine.');
            R.machs.push(newMach(R.machs[0].type));
            break;
        case 'faster':
            if (!R.machs.length) return say(R, 'Il faut d’abord une machine.');
            R.machs[0].fast = true;
            break;
        case 'lend':
            R.machs.push(newMach(R.cfg.extra.find(m => !R.machs.some(x => x.type === m)) || R.cfg.extra[0]));
            break;
        case 'copy': {
            const id = bigPile(R);
            if (!id) return say(R, 'La grange est vide : rien à faire grandir.');
            jourGiftStock(R, id, Math.ceil(R.stock[id] / 2));
            break;
        }
        case 'less':
            R.less = share(0.25);
            break;
        case 'half':
            R.half = true;
            break;
        case 'debtOff':
            R.debt = 0;
            break;
        case 'client':
            R.orders.push(newOrder(R, { mult: 3 }));
            break;
        case 'room':
            R.extra += 10;
            break;
        case 'swap':
            R.rules = [R.cfg.swap, ...R.cfg.rules.slice(1)];
            break;
        case 'peek':
            R.peek = true;
            break;
        case 'hint':
            R.hint = true;
            break;
        case 'leap': {
            const D = DUR[R.cfg.dur],
                dt = D.step || 1;
            for (let k = Math.round(D.sec / 12); k > 0; k -= dt) growStep(R, dt);
            break;
        }
        case 'packs':
            for (const id of R.cfg.crops) add(R.seeds, id, JOUR.sachet);
            break;
        case 'clerk':
            R.clerk = share(0.25);
            break;
        case 'last':
            R.last = true;
            break;
        case 'perk':
            jourAskMore(R);
            break;
        case 'bench':
            R.free += 2;
            break;
        case 'legend':
            if (!jourTale(R)) return say(R, 'Le livre est déjà refermé.');
            break;
        case 'hour':
            jourHourStart(R);
            break;
        case 'umbrella':
            R.fx.guard = (R.fx.guard || 0) + 1;
            break;
        case 'replant':
            if (!jourFreeSow(R, 99)) return say(R, 'Aucune parcelle libre à semer.');
            break;
        case 'auction': {
            const list = jourSurplus(R);
            if (!list.length) return say(R, 'Rien à vendre : tout ce qui est en grange sert à votre but.');
            for (const id of list) {
                const n = R.stock[id],
                    cash = Math.floor(jourSellPrice(R, id, n) * n * 1.5);
                R.stock[id] = 0;
                jourCashIn(R, cash);
                jourSold(R, id, n, cash);
            }
            R.sale = false;
            break;
        }
    }
    return true;
}
// trois avantages légendaires, écrits d'avance eux aussi
export function jourTale(R) {
    const ids = ((R.cfg.tales || [])[R.taleN] || []).filter(id => !R.perks.includes(id));
    R.taleN++;
    return !!ids.length && !!R.asks.push({ at: R.t, k: 'perk', ids, alt: null, legend: 1 });
}
// un tirage d'avantages en plus : ils sont écrits d'avance dans la ferme
export function jourAskMore(R) {
    const x = (R.cfg.more || [])[R.askX];
    if (!x) return false;
    R.askX++;
    return !!R.asks.push({ k: 'perk', ...x });
}
export const jourGoal = R => GOAL[R.cfg.goal];
// combien de fois le coup de pouce peut encore servir
export const jourBoostLeft = R => (R.boost ? 0 : 1) + R.boostN;

// ---------------- le grand choix ----------------
// trois lots parmi six ; le temps ne part qu'au troisième
export function jourChoose(R, id) {
    if (!R.choose || !R.choose.includes(id)) return false;
    if (R.picks.includes(id)) R.picks = R.picks.filter(x => x !== id);
    else R.picks.push(id);
    if (R.picks.length < 3) return true;
    R.choose = null;
    for (const lot of R.picks) {
        if (lot === 'coins') R.money += 200;
        if (lot === 'seeds') for (const x of R.cfg.crops) add(R.seeds, x, JOUR.sachet);
        if (lot === 'mach') R.machs.push(newMach(R.cfg.extra.find(m => !R.machs.some(x => x.type === m)) || R.cfg.extra[0]));
        if (lot === 'beasts') for (let k = 0; k < 2; k++) R.beasts.push(newBeast(R.cfg.beasts[k % R.cfg.beasts.length]));
        if (lot === 'plots') for (let k = 0; k < 4; k++) R.plots.push(plot({}));
        if (lot === 'clerk') R.clerk = Math.round(R.dur / 4);
        if (lot === 'fert') add(R.stock, 'fertilizer', 10);
        if (lot === 'mess') for (const x of R.cfg.mess.slice(0, 12)) add(R.stock, x, 1);
    }
    return true;
}
