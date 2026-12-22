// La ferme d'un jour : les règles de la partie. Tout est dans l'objet R (la partie en cours), jamais dans la vraie ferme :
// ni son stock, ni ses pièces, ni ses compétences n'y entrent.
import { ITEMS } from '../data/items.js';
import { MACHINES, RECIPES } from '../data/machines.js';
import { ANIMALS } from '../data/animals.js';
import { COLS } from '../data/farm.js';
import { JOUR, JOUR_BEASTS, JOUR_CROPS, JOUR_DURATIONS, JOUR_EVENTS, JOUR_GOALS, JOUR_SOURCE, JOUR_TERRAINS, JOUR_WEATHERS, jourPrice } from '../data/jour.js';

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
const plot = x => ({ id: null, prog: 0, wet: false, dry: 0, fert: false, ready: false, rest: 0, ...x });
export const jourSpeed = R => DUR[R.cfg.dur].speed;
export const jourTerrain = R => TERRAIN[R.cfg.terrain];
// une contrainte tient, sauf la première quand le coup de pouce la lève
export const jourHas = (R, id) => (R.cfg.rules.includes(id) && !(R.lift > R.t && R.cfg.rules[0] === id)) || jourDayRule(R) === id;
// sur trois ou sept jours, une contrainte de plus change chaque jour
const DAY = 86400;
export const jourDay = R => Math.floor(R.t / DAY);
export const jourDayRule = R => (R.cfg.daily ? R.cfg.daily[jourDay(R) % R.cfg.daily.length] : null);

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
    };
    for (let i = 0; i < T.plots; i++) {
        const c = i % COLS,
            r = Math.floor(i / COLS);
        const off = !!T.checker && (c + r) % 2 === 1;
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
    if (cfg.start === 'sown') {
        const list = [...crops, ...cfg.crops];
        R.plots.forEach((p, i) => {
            if (p.off || !canPlot(R, i)) return;
            p.wild = false;
            const id = [0, 1, 2, 3, 4, 5].map(() => pick(rnd, list)).find(x => !sameNear(R, i, x));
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
    if (jourHas(R, 'noBuy') && T.plots && cfg.start !== 'mystery') for (const id of crops.slice(0, 4)) R.seeds[id] = Math.max(R.seeds[id] || 0, JOUR.sachet);
    R.rng = rnd.box;
    R.sel = R.mystery ? '?' : crops[0] || null;
    if (cfg.goal === 'orders') for (let k = 0; k < 3; k++) R.orders.push(newOrder(R));
    return R;
}
const newEvent = e => ({ at: e.at, id: e.id, until: 0, seen: false, item: null });
const newMach = type => ({ type, q: [], prog: 0, out: {}, broken: false });
const newBeast = id => ({ id, fed: false, prog: 0, ready: false });
const lotOut = (m, id) => add(m.out, id, RECIPES[id].outQty || 1);
const add = (o, id, n) => (o[id] = (o[id] || 0) + n);

// ---------------- mesures ----------------
export const jourLeft = R => Math.max(0, R.dur - R.t);
export const jourStock = R => Object.values(R.stock).reduce((a, b) => a + b, 0);
export const jourRoom = R => (jourHas(R, 'small') ? 30 : DUR[R.cfg.dur].room || JOUR.room);
const room = R => jourRoom(R) - jourStock(R);
// le temps d'une culture, d'un arbre, d'une bête ou d'un lot, en secondes de la ferme
const grow = (R, id) => Math.max(JOUR_SOURCE[id].time, JOUR.minGrow * jourSpeed(R));
const beastTime = (R, id) => Math.max(ANIMALS[id].time, JOUR.minGrow * jourSpeed(R));
export const jourLotTime = (R, id) => Math.max(RECIPES[id].time, JOUR.minLot * jourSpeed(R)) * (jourHas(R, 'slow') ? 2 : 1);
export const jourGrowPct = (R, x) => (x.ready ? 1 : Math.min(1, x.prog / grow(R, x.id)));
export const jourBeastPct = (R, b) => (b.ready ? 1 : Math.min(1, b.prog / beastTime(R, b.id)));
export const jourMachPct = (R, m) => (m.q.length ? Math.min(1, m.prog / jourLotTime(R, m.q[0])) : 0);
const quarter = R => Math.min(3, Math.floor((R.t / R.dur) * 4));
export const jourWeather = R => WEATHER[R.cfg.weather === 'mixed' ? R.cfg.skies[quarter(R)] : R.cfg.weather];
export const jourInSeason = (R, id) => !!jourTerrain(R).gh || !ITEMS[id].seasons || ITEMS[id].seasons.includes(R.cfg.season);
export const jourEventOn = R => (R.ev.until > R.t ? EVENT[R.ev.id] : null);
const evIs = (R, id) => R.ev.id === id && R.ev.until > R.t;

const canPlot = (R, i) => {
    const p = R.plots[i];
    if (!p || p.off) return false;
    if (!jourHas(R, 'edge')) return true;
    const rows = Math.ceil(R.plots.length / COLS),
        c = i % COLS,
        r = Math.floor(i / COLS);
    return c === 0 || r === 0 || c === COLS - 1 || r === rows - 1;
};
export const jourPlotOpen = canPlot;
const near = (R, i) => [i % COLS ? i - 1 : -1, i % COLS < COLS - 1 ? i + 1 : -1, i - COLS, i + COLS].map(k => R.plots[k]).filter(Boolean);
const sameNear = (R, i, id) => jourHas(R, 'noSame') && near(R, i).some(p => p.id === id);

// ---------------- la seconde de jeu ----------------
// renvoie vrai si quelque chose a changé à l'écran. dt : les longues absences se rattrapent plusieurs secondes à la fois
export function jourStep(R, dt = 1) {
    if (R.done) return false;
    const from = R.t;
    R.t = Math.min(R.dur, R.t + dt);
    const W = jourWeather(R),
        T = jourTerrain(R),
        sp = jourSpeed(R) * dt;
    let changed = false;
    if (R.cfg.daily && jourDay(R) !== Math.floor(from / DAY)) changed = true;
    const next = R.cfg.events && R.cfg.events[R.evN];
    if (next && R.ev.seen && R.ev.until <= R.t && R.t >= next.at) {
        R.ev = newEvent(next);
        R.evN++;
    }
    if (R.ev.id && !R.ev.seen && R.t >= R.ev.at) changed = startEvent(R) || changed;
    if (R.ev.until > from && R.ev.until <= R.t) changed = true;
    const boost = (R.sun > R.t ? 2 : 1) * (evIs(R, 'wings') ? 1.5 : 1);
    const frozen = evIs(R, 'frost');
    const wet = T.gh || W.waters || R.rain > R.t;
    R.plots.forEach(p => {
        if (p.rest > 0) {
            p.rest = Math.max(0, p.rest - dt);
            if (!p.rest) changed = true;
            return;
        }
        if (!p.id || p.ready) return;
        if (wet && !p.wet) {
            p.wet = true;
            changed = true;
        }
        if (!p.wet || (frozen && !T.gh)) return;
        const all = grow(R, p.id),
            half = p.prog < all / 2;
        p.prog += sp * boost * (T.gh ? 1.2 : W.crop * (jourInSeason(R, p.id) ? 1.2 : 0.85)) * (p.fert ? 1.5 : 1);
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
    if (!frozen)
        R.trees.forEach(x => {
            if (x.ready) return;
            x.prog += sp * boost * W.crop;
            if (x.prog >= grow(R, x.id)) x.ready = changed = true;
        });
    R.beasts.forEach(b => {
        if (!b.fed || b.ready) return;
        b.prog += sp;
        if (b.prog >= beastTime(R, b.id)) b.ready = changed = true;
    });
    R.machs.forEach(m => {
        if (m.broken || !m.q.length) return;
        m.prog += sp;
        for (let all; m.q.length && m.prog >= (all = jourLotTime(R, m.q[0])); changed = true) {
            m.prog -= all;
            lotOut(m, m.q.shift());
        }
        if (!m.q.length) m.prog = 0;
    });
    if (R.cfg.goal === 'orders' && R.orders.length < 3 && R.t >= R.orderAt) {
        R.orders.push(newOrder(R));
        R.orderAt = R.t + orderGap(R);
        changed = true;
    }
    if (R.t >= R.dur) {
        finish(R);
        changed = true;
    }
    return changed;
}
// un nouveau client : toutes les 3 secondes à toutes les demi-heures
const orderGap = R => Math.min(1800, Math.max(3, Math.round(R.dur / 100)));
function finish(R) {
    R.done = true;
    R.doneAt = R.t;
}

function startEvent(R) {
    const E = EVENT[R.ev.id],
        T = jourTerrain(R);
    R.ev.seen = true;
    if (E.share) R.ev.until = R.t + Math.round(Math.min(R.dur, DAY) * E.share);
    if (E.id === 'shower') R.plots.forEach(p => p.id && (p.wet = true));
    if (E.id === 'dry' && !T.gh) R.plots.forEach(p => p.id && !p.ready && (p.wet = false));
    if (E.id === 'thieves') {
        const ripe = R.plots.filter(p => p.ready).slice(0, 3);
        ripe.forEach(p => clear(R, p));
    }
    if (E.id === 'broken' && R.machs.length) (R.machs.find(m => m.q.length) || R.machs[0]).broken = true;
    if (E.id === 'chest') R.money += R.cfg.treasure;
    if (E.id === 'star') R.double += 6;
    if (E.id === 'craze') {
        const list = Object.keys(R.stock).filter(k => R.stock[k] > 0);
        R.ev.item = list.length ? pick(() => draw(R.rng), list) : R.cfg.prod || R.cfg.crops[0] || R.cfg.trees[0];
    }
    return true;
}

// ---------------- le score ----------------
const counts = R => !jourHas(R, 'late') || R.t >= R.dur / 2;
// un produit entre en grange ; seul ce qu'on a fait soi-même compte pour le but
function gain(R, id, n) {
    add(R.stock, id, n);
    if (counts(R)) add(R.made, id, n);
    if (R.cfg.goal === 'race' && (R.made[id] || 0) >= R.cfg.n && id === R.cfg.prod) finish(R);
}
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
export function jourScore(R) {
    const L = R.cfg.list;
    switch (R.cfg.goal) {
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
        case 'bingo':
            return L.filter((_, k) => jourCell(R, k)).length + 3 * LINES.filter(l => l.every(k => jourCell(R, k))).length;
    }
    return 0;
}
// la médaille : 0 à 3. goal : le score du robot sur cette ferme (à la course : son temps)
export function jourMedal(R, robot) {
    if (R.cfg.goal === 'race') {
        if (jourScore(R) < R.cfg.n) return 0;
        return R.doneAt <= robot ? 3 : R.doneAt <= robot * 1.35 ? 2 : 1;
    }
    const s = jourScore(R);
    return JOUR.medals.filter(m => s >= Math.max(1, Math.ceil(robot * m))).length;
}

// ---------------- les gestes ----------------
// cent gestes en tout : chaque appui passe ici
const act = R => {
    if (R.done) return false;
    if (jourHas(R, 'hundred') && R.gest >= 100) return say(R, 'Plus aucun geste : les cent sont faits.');
    R.gest++;
    return true;
};
const undo = (R, why) => {
    R.gest--;
    return say(R, why);
};
// ce qui bloque, à montrer au joueur
function say(R, text) {
    R.msg = text;
    return false;
}
export const jourMsg = R => {
    const m = R.msg;
    R.msg = null;
    return m;
};

export const jourSeedPrice = (R, id) => price(R, ITEMS[id].cost * JOUR.sachet);
const price = (R, n) => Math.max(1, Math.round(n * Math.pow(1.04, R.rise)));
function pay(R, n) {
    if (jourHas(R, 'noBuy')) return say(R, 'Rien à acheter dans cette ferme.');
    if (jourHas(R, 'tenBuys') && R.buys >= 10) return say(R, 'Les dix achats sont faits.');
    if (R.money < n) return say(R, 'Pas assez de pièces.');
    R.money -= n;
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
        if (sameNear(R, i, id)) id = R.cfg.crops.find(x => !sameNear(R, i, x)) || id;
        R.mystery--;
    } else {
        if (sameNear(R, i, id)) return say(R, `Une voisine porte déjà la même culture.`);
        if (!(R.seeds[id] > 0) && !(!jourHas(R, 'tenBuys') && buySeedsQuiet(R, id))) return say(R, R.msg || 'Plus de graines.');
        R.seeds[id]--;
    }
    Object.assign(p, plot({ id, wet: !!jourTerrain(R).gh || !!jourWeather(R).waters || R.rain > R.t }));
    return true;
}
function buySeedsQuiet(R, id) {
    if (!pay(R, jourSeedPrice(R, id))) return false;
    add(R.seeds, id, JOUR.sachet);
    return true;
}
const clear = (R, p) => {
    const id = p.id;
    Object.assign(p, plot({}));
    if (jourHas(R, 'rest')) p.rest = Math.min(900, Math.max(8, Math.round(R.dur / 40)));
    return id;
};
function harvestQuiet(R, i) {
    const p = R.plots[i];
    if (!p || !p.ready) return false;
    const n = JOUR.yield * (R.double > 0 ? 2 : 1);
    if (room(R) < n) return say(R, 'La grange est pleine.');
    const id = p.id,
        fert = p.fert;
    clear(R, p);
    if (jourHas(R, 'noBuy')) add(R.seeds, id, 1);
    if (jourHas(R, 'crows') && draw(R.rng) < 0.2) return say(R, 'Un corbeau est passé avant vous.') || true;
    if (R.double > 0) R.double--;
    gain(R, id, n);
    points(R, id, n, fert);
    return true;
}
// belle qualité : les cultures longues, de saison ou avec de l'engrais donnent plus d'argent et d'or
function points(R, id, n, fert) {
    if (!counts(R)) return;
    const k = (fert ? 2 : 1) * (jourInSeason(R, id) ? 1.3 : 1),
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
    const n = JOUR.treeYield * (R.double > 0 ? 2 : 1);
    if (room(R) < n) return say(R, 'La grange est pleine.');
    x.ready = false;
    x.prog = 0;
    if (jourHas(R, 'crows') && draw(R.rng) < 0.2) return say(R, 'Un corbeau est passé avant vous.') || true;
    if (R.double > 0) R.double--;
    gain(R, x.id, n);
    points(R, x.id, n, false);
    return true;
}
export const jourRation = R => (jourHas(R, 'greedy') ? 2 : 1);
function feedQuiet(R, k) {
    const b = R.beasts[k];
    if (!b || b.fed || b.ready) return false;
    const cost = jourHas(R, 'noBuy') ? 0 : JOUR.feed * jourRation(R);
    if (R.money < cost) return say(R, 'Pas assez de pièces pour la ration.');
    R.money -= cost;
    b.fed = true;
    b.prog = 0;
    return true;
}
function gatherQuiet(R, k) {
    const b = R.beasts[k];
    if (!b || !b.ready) return false;
    const id = ANIMALS[b.id].prodId;
    if (room(R) < JOUR.yield) return say(R, 'La grange est pleine.');
    Object.assign(b, { fed: false, ready: false, prog: 0 });
    gain(R, id, JOUR.yield);
    points(R, id, JOUR.yield, false);
    return true;
}
function takeQuiet(R, k) {
    const m = R.machs[k];
    let any = false;
    for (const id of Object.keys(m.out)) {
        const n = Math.min(m.out[id], room(R));
        if (n <= 0) {
            say(R, 'La grange est pleine.');
            break;
        }
        gain(R, id, n);
        m.out[id] -= n;
        if (!m.out[id]) delete m.out[id];
        any = true;
    }
    return any;
}
const one = (R, fn) => {
    if (!act(R)) return false;
    R.msg = null;
    return fn() || undo(R, R.msg);
};
const all = (R, n, fn) => {
    if (jourHas(R, 'noAll') || !act(R)) return 0;
    R.msg = null;
    let k = 0;
    for (let i = 0; i < n && !R.done; i++) if (fn(R, i)) k++;
    if (!k) undo(R, R.msg);
    else R.msg = null;
    return k;
};
// un appui sur une parcelle : dégager, récolter, arroser ou semer
export const jourTap = (R, i) =>
    one(R, () => {
        const p = R.plots[i];
        if (!canPlot(R, i)) return say(R, p && !p.off ? 'Seul le tour du champ se cultive ici.' : 'Rien ne pousse sur la pierre.');
        if (p.wild) return !(p.wild = false);
        if (p.rest) return say(R, 'La terre se repose encore.');
        if (p.ready) return harvestQuiet(R, i);
        if (p.id && !p.wet) return (p.wet = true);
        if (p.id) {
            if (R.sel === 'fert' && !p.fert && R.stock.fertilizer > 0) {
                R.stock.fertilizer--;
                return (p.fert = true);
            }
            return false;
        }
        return R.sel === 'fert' ? say(R, 'Semez d’abord, l’engrais se met sur une pousse.') : sowQuiet(R, i);
    });
const water = (R, i) => {
    const p = R.plots[i];
    return p.id && !p.ready && !p.wet ? (p.wet = true) : false;
};
export const jourSowAll = R => (R.sel === 'fert' ? 0 : all(R, R.plots.length, sowQuiet));
export const jourWaterAll = R => all(R, R.plots.length, water);
export const jourHarvestAll = R =>
    all(R, R.plots.length + R.trees.length, (r, i) => (i < r.plots.length ? harvestQuiet(r, i) : pickQuiet(r, i - r.plots.length)));
export const jourPick = (R, k) => one(R, () => pickQuiet(R, k));
export const jourBeast = (R, k) => one(R, () => (R.beasts[k].ready ? gatherQuiet(R, k) : feedQuiet(R, k)));
export const jourGatherAll = R => all(R, R.beasts.length, gatherQuiet);
export const jourFeedAll = R => all(R, R.beasts.length, feedQuiet);
export const jourTake = (R, k) => one(R, () => takeQuiet(R, k));
export const jourTakeAll = R => all(R, R.machs.length, takeQuiet);
export const jourRepair = (R, k) => one(R, () => R.machs[k].broken && !(R.machs[k].broken = false));

// ---------------- l'atelier ----------------
export const jourSlots = R => (jourHas(R, 'oneLot') ? 1 : DUR[R.cfg.dur].slots || JOUR.slots);
export const jourCanCook = (R, id) => Object.entries(RECIPES[id].ing).every(([k, n]) => (R.stock[k] || 0) >= n);
export const jourCook = (R, k, id) =>
    one(R, () => {
        const m = R.machs[k];
        if (jourHas(R, 'noMach')) return say(R, 'L’atelier est fermé dans cette ferme.');
        if (!m || RECIPES[id].machine !== m.type) return false;
        if (m.broken) return say(R, 'Cette machine est en panne.');
        if (m.q.length >= jourSlots(R)) return say(R, 'La file est pleine.');
        if (!jourCanCook(R, id)) return say(R, 'Il manque des ingrédients.');
        for (const [i, n] of Object.entries(RECIPES[id].ing)) R.stock[i] -= n;
        m.q.push(id);
        return true;
    });
// ce que cette ferme permet de faire : ses cultures, ses arbres, ses bêtes, et tout ce qui s'en cuisine
export function jourReach(R) {
    if (R.cfg.reach) return new Set(R.cfg.reach);
    const T = jourTerrain(R),
        set = new Set();
    if (T.plots) JOUR_CROPS.forEach(x => set.add(x.id));
    R.cfg.trees.forEach(id => T.trees && set.add(id));
    if (T.pen && !R.cfg.rules.includes('noBeast')) JOUR_BEASTS.forEach(a => set.add(a.prodId));
    for (const [id, s] of Object.entries(JOUR_SOURCE)) if (s.kind === 'recipe' && Object.keys(s.ing).every(k => set.has(k))) set.add(id);
    return set;
}
export const jourRecipes = (R, type) => {
    const reach = jourReach(R);
    return Object.values(RECIPES).filter(r => r.machine === type && JOUR_SOURCE[r.id] && (reach.has(r.id) || jourCanCook(R, r.id)));
};

// ---------------- le marché ----------------
export const jourSellPrice = (R, id) => ITEMS[id].sell * (jourHas(R, 'tax') ? 0.75 : 1) * (evIs(R, 'craze') && R.ev.item === id ? 3 : 1) * (R.sale ? 2 : 1);
export const jourCanSell = R => !jourHas(R, 'noSell') && !evIs(R, 'strike');
export const jourSell = (R, id, n) =>
    one(R, () => {
        if (jourHas(R, 'noSell')) return say(R, 'Le marché n’achète rien dans cette ferme.');
        if (evIs(R, 'strike')) return say(R, 'Le marché est en grève.');
        n = Math.min(n, R.stock[id] || 0);
        if (n <= 0 || !ITEMS[id].sell) return false;
        R.money += Math.floor(jourSellPrice(R, id) * n);
        R.stock[id] -= n;
        R.sale = false;
        return true;
    });
export const jourBuySeeds = (R, id) => one(R, () => buySeedsQuiet(R, id));
export const jourBeastPrice = (R, id) => price(R, jourPrice(ANIMALS[id].cost));
export const jourMachPrice = (R, id) => price(R, jourPrice(MACHINES[id].cost));
export const jourPen = R => (jourHas(R, 'five') ? 5 : JOUR.pen);
export const jourBuyBeast = (R, id) =>
    one(R, () => {
        if (!jourTerrain(R).pen || jourHas(R, 'noBeast')) return false;
        if (R.beasts.length >= jourPen(R)) return say(R, 'Le pré est complet.');
        if (!pay(R, jourBeastPrice(R, id))) return false;
        return R.beasts.push(newBeast(id));
    });
export const jourBuyMach = (R, id) =>
    one(R, () => {
        if (jourHas(R, 'noMach') || R.machs.some(m => m.type === id) || !pay(R, jourMachPrice(R, id))) return false;
        return R.machs.push(newMach(id));
    });
export const jourFertPrice = R => price(R, JOUR.fert.cost);
export const jourBuyFert = R => one(R, () => pay(R, jourFertPrice(R)) && add(R.stock, 'fertilizer', JOUR.fert.n));
// les machines à vendre : celles du but d'abord, puis celles qui servent à quelque chose ici
export function jourShopMachs(R) {
    if (jourHas(R, 'noMach')) return [];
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
function newOrder(R) {
    const id = pick(() => draw(R.rng), R.cfg.list),
        s = JOUR_SOURCE[id];
    const n = s.kind === 'recipe' ? 1 + Math.floor(draw(R.rng) * 2) : 2 + Math.floor(draw(R.rng) * 5);
    return { id, n, who: Math.floor(draw(R.rng) * 1000), pay: Math.max(5, Math.round((ITEMS[id].sell * n * 1.5) / 5) * 5) };
}
export const jourCanServe = (R, k) => !!R.orders[k] && (R.stock[R.orders[k].id] || 0) >= R.orders[k].n;
export const jourServe = (R, k) =>
    one(R, () => {
        if (!jourCanServe(R, k)) return say(R, 'Il n’y en a pas assez en grange.');
        const [o] = R.orders.splice(k, 1);
        R.stock[o.id] -= o.n;
        R.money += o.pay;
        if (counts(R)) R.served++;
        R.orderAt = R.t + orderGap(R);
        return true;
    });

// ---------------- le coup de pouce ----------------
export function jourBoost(R) {
    if (R.boost || R.done) return false;
    const share = k => R.t + Math.round(R.dur * k);
    switch (R.cfg.boost) {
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
    }
    R.boost = true;
    return true;
}
export const jourGoal = R => GOAL[R.cfg.goal];
