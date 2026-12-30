// La ferme d'un jour : ce qui se choisit en cours de partie. Les avantages, les rencontres, l'établi, les défis et le rival.
import { JOUR_DAILY2, JOUR_DURATIONS, JOUR_TERRAINS, JOUR_WEATHERS } from '../data/jour.js';
import { JOUR_BENCH, JOUR_FAMS, JOUR_MEETS, JOUR_PERKS, JOUR_RIVALS, JOUR_STARS } from '../data/jour3.js';
import {
    bigPile,
    did,
    boostNow,
    jourAskMore,
    jourCashIn,
    jourFreeSow,
    jourGiftStock,
    jourGuest,
    jourSold,
    jourTale,
    jourGiveSeeds,
    jourGoalOf,
    jourHas,
    jourK,
    jourMedal,
    jourMoist,
    jourSellPrice,
    jourStock,
    jourTimed,
    jourPlotOpen,
    newJour,
    one,
    pay,
    plot,
    price,
    say,
} from './jour.js';
import { jourAddFx, jourFx } from './jourfx.js';
import { jourStageMark, jourBetEnd, jourElanOn, jourHour, jourHourStart } from './jour4.js';

const PERK = Object.fromEntries(JOUR_PERKS.map(x => [x.id, x]));
const MEET = Object.fromEntries(JOUR_MEETS.map(x => [x.id, x]));
export const jourPerk = id => PERK[id];
export const jourMeet = id => MEET[id];

// ---------------- ce qui a du sens dans une ferme ----------------
// need vient des listes de data/jour3.js ; ne dépend que du code, pour que tout le monde reçoive les mêmes propositions
export function jourSuits(cfg, need) {
    const T = JOUR_TERRAINS.find(t => t.id === cfg.terrain),
        D = JOUR_DURATIONS.find(d => d.id === cfg.dur),
        W = JOUR_WEATHERS.find(w => w.id === cfg.weather),
        has = id => cfg.rules.includes(id),
        goal = cfg.goal;
    const field = T.plots > 0,
        mach = cfg.need.machines.length > 0 && !has('noMach'),
        beast = !!T.pen && !has('noBeast') && (cfg.need.beasts.length > 0 || ['herd', 'pair'].includes(cfg.start)),
        sell = !has('noSell'),
        money = goal !== 'exact' && !has('cap');
    switch (need) {
        case 'field':
            return field;
        case 'water':
            return field && !T.gh && !T.moist && !W.waters;
        case 'fert':
            return field && !has('noFert');
        case 'seeds':
            return field && !has('noBuy');
        case 'sweep':
            return T.plots >= 12 && !has('noAll') && !has('bySix');
        case 'tree':
            return !!T.trees;
        case 'grow':
            return field || !!T.trees;
        case 'season':
            return field && !T.gh;
        case 'shine':
            return goal === 'quality';
        case 'mach':
            return mach;
        case 'queue':
            return mach && !has('oneLot');
        case 'post':
            return mach && !has('oneMach') && !has('oneQueue');
        case 'beast':
            return beast;
        case 'room':
            return beast && !has('five') && goal !== 'flock';
        case 'ration':
            return beast && !has('noBuy') && cfg.start !== 'pair';
        case 'sell':
            return sell && goal !== 'reserve';
        case 'sellCook':
            return sell && mach;
        case 'sellBeast':
            return sell && beast;
        case 'bulk':
            return sell && !has('small') && !has('byTen');
        case 'buy':
            return !has('noBuy');
        case 'money':
        case 'coins':
            return money && !has('noBuy');
        case 'clients':
            return money && !has('small') && !['orders', 'happy', 'race', 'menu', 'taps', 'frugal', 'zero', 'reserve', 'piles'].includes(goal);
        case 'orders':
            return ['orders', 'happy'].includes(goal);
        case 'bench':
            return !has('noBuy') && !has('noBench') && !has('tenBuys');
        case 'barn':
            return has('small') || !!D.turns || ['reserve', 'piles'].includes(goal);
        case 'time':
            return !jourTimed(cfg);
        case 'clerk':
            return field && !has('hundred') && cfg.start !== 'helper';
        case 'again':
            return !['swap', 'peek', 'hint', 'debtOff'].includes(cfg.boost);
        case 'lift':
            return JOUR_DAILY2.includes(cfg.rules[0]) && !['swing', 'debt'].includes(cfg.rules[0]);
        case 'loan':
            return money && sell && !has('noBuy') && !has('debt') && cfg.start !== 'credit' && !['fortune', 'thrift', 'flock'].includes(goal);
        case 'vow':
            return field && money && sell && !has('noBuy') && !['fortune', 'thrift', 'flock', 'deal'].includes(goal);
        case 'goal':
            return !['reserve', 'piles'].includes(goal) && !has('small');
        // 1.294
        case 'elan':
            return !!cfg.v4;
        case 'spring':
            return field && !has('noBuy') && !beast && !['flock', 'variety', 'ripe'].includes(goal) && !['rich', 'ingot', 'poor', 'one'].includes(cfg.start);
        case 'resow':
            return field && !has('rest') && !has('soil') && !['frugal', 'variety', 'ripe', 'bells'].includes(goal);
        case 'midas':
            return (
                sell &&
                money &&
                !has('noBuy') &&
                !['stages', 'sellers', 'deal', 'zero', 'five', 'raise', 'reserve', 'secret', 'purse'].includes(goal)
            );
        case 'pardon':
            return cfg.rules.some(id => !['noPerk', 'blind', 'once', 'short', 'veil'].includes(id));
        case 'king':
            return sell && money && !has('noBuy') && !['reserve', 'flock'].includes(goal);
    }
    return true;
}

// ---------------- les rendez-vous, écrits d'avance ----------------
// des avantages dont un second ne servirait à rien
const ONCE = ['water', 'fert', 'auto', 'herd', 'clients', 'offseason', 'ration', 'rations'];
const unique = x => !!x.risk || Object.keys(x.fx || {}).some(k => ONCE.includes(k));
const take = (rnd, list, weight) => {
    let x = rnd() * list.reduce((a, b) => a + weight(b), 0);
    return list.find(b => (x -= weight(b)) < 0) || list[list.length - 1];
};
const W = { 1: 6, 2: 3, 3: 1, 4: 1 };
export function jourDrawPerks(rnd, pool, n = 3) {
    const out = [];
    for (let left = [...pool]; out.length < n && left.length; ) {
        const x = take(rnd, left, p => W[p.rar]);
        out.push(x);
        // un seul marché risqué par tirage
        left = left.filter(p => p !== x && !(x.risk && p.risk));
    }
    return out.map(x => x.id);
}
const PERK_AT = { m5: [0, 0.33, 0.66], m3: [0, 0.35, 0.7] },
    MEET_AT = { m3: [0.2, 0.55], m5: [0.17, 0.5], h4: [0.12, 0.35, 0.6, 0.85], h8: [0.12, 0.35, 0.6, 0.85], h24: [0.12, 0.35, 0.6, 0.85] };
const DAYS = n => Array.from({ length: n }, (_, k) => (k + 0.55) / n);
// ce que la version 3 des codes ajoute à une ferme. sec : sa durée
export function jourPlan(rnd, cfg, sec) {
    const fit = x => (!x.v4 || cfg.v4) && (!x.need || jourSuits(cfg, x.need));
    const pool = JOUR_PERKS.filter(p => !p.legend && fit(p));
    let left = [...pool];
    const three = () => {
        if (left.length < 6) left = [...left, ...pool.filter(p => !unique(p) && !left.includes(p))];
        const ids = jourDrawPerks(rnd, left);
        left = left.filter(p => !ids.includes(p.id));
        return ids;
    };
    const none = cfg.rules.includes('noPerk');
    const asks = [];
    if (!none) {
        if (cfg.start === 'gift') asks.push({ at: 0, k: 'perk', ids: three(), alt: three() });
        for (const s of PERK_AT[cfg.dur] || [0, 0.25, 0.5, 0.75]) asks.push({ at: Math.round(sec * s), k: 'perk', ids: three(), alt: three() });
    }
    const who = JOUR_MEETS.filter(fit);
    const at = cfg.dur === 'd3' ? DAYS(6) : cfg.dur === 'd7' ? DAYS(10) : MEET_AT[cfg.dur] || [0.13, 0.38, 0.63];
    for (const s of at) {
        if (!who.length) break;
        const [m] = who.splice(Math.floor(rnd() * who.length), 1);
        asks.push({ at: Math.round(sec * (s + (rnd() - 0.5) * 0.06)), k: 'meet', id: m.id });
    }
    cfg.asks = asks.sort((a, b) => a.at - b.at);
    cfg.more = none ? [] : Array.from({ length: 5 }, () => ({ ids: three(), alt: three() }));
    cfg.rival = JOUR_RIVALS[Math.floor(rnd() * JOUR_RIVALS.length)];
    if (cfg.v4) plan4(rnd, cfg, sec, { pool, who, none, fit });
    if (cfg.start === 'bench') {
        const ok = JOUR_BENCH.filter(b => fit(b) && b.max > 1);
        cfg.tools = [0, 1, 2].map(() => ok[Math.floor(rnd() * ok.length)].id);
    }
}

// ce que la version 4 ajoute : les légendaires, le pari, les invités de secours, les avantages tirés au sort
function plan4(rnd, cfg, sec, { pool, who, none, fit }) {
    const some = (list, n) => {
        const from = [...list],
            out = [];
        while (from.length && out.length < n) out.push(from.splice(Math.floor(rnd() * from.length), 1)[0].id);
        return out;
    };
    const tales = JOUR_PERKS.filter(p => p.legend && fit(p));
    // trois tirages de trois, sans jamais montrer deux fois le même
    const all = some(tales, 9);
    cfg.tales = none ? [] : [0, 1, 2].map(k => all.slice(k * 3, k * 3 + 3)).filter(l => l.length > 1);
    const tale = () => ({ k: 'perk', ids: cfg.tales.shift(), alt: null, legend: 1 });
    // une ferme sur trois : le troisième rendez-vous est légendaire
    const third = cfg.asks.filter(a => a.k === 'perk')[2];
    if (third && rnd() < 0.3 && cfg.tales.length > 1) Object.assign(third, tale());
    if (cfg.start === 'tale' && cfg.tales.length) cfg.asks.unshift({ at: 0, ...tale() });
    cfg.guests = some(who, 3);
    const plain = pool.filter(p => !p.now && !p.risk);
    cfg.lucks = none ? [] : some(plain, 6);
    if (cfg.start === 'dice') cfg.given = cfg.lucks.splice(0, 2);
    if (jourBetOn(cfg)) cfg.asks.push({ at: Math.round(sec / 2), k: 'bet' });
    cfg.asks.sort((a, b) => a.at - b.at);
}
// on ne parie pas sur un but qui s'arrête au compte, ni sur un but caché
export const jourBetOn = cfg => !!cfg.v4 && !jourTimed(cfg) && !['exact', 'secret'].includes(cfg.goal);

// ---------------- commencer ----------------
// perks : les avantages gardés des fermes d'avant (sept fermes d'affilée)
export function jourBegin(cfg, perks = []) {
    const R = newJour(cfg);
    for (const id of cfg.tools || [])
        benchUp(
            R,
            JOUR_BENCH.find(b => b.id === id),
        );
    for (const id of perks) {
        jourAddFx(R, PERK[id].fx);
        R.perks.push(id);
        family(R, PERK[id].fam);
    }
    for (const id of cfg.given || []) {
        jourAddFx(R, PERK[id].fx);
        R.perks.push(id);
        family(R, PERK[id].fam);
    }
    R.kept = perks.length + (cfg.given || []).length;
    if (cfg.stages) jourStageMark(R);
    return R;
}

// ---------------- ce qui arrive ----------------
const coins = (R, n) => (R.money += n * jourK(R));
const HELP = 1e12; // jusqu'au bout
function apply(R, x) {
    if (x.coins) coins(R, x.coins);
    if (x.debt) R.debt += x.debt * jourK(R);
    if (x.tax) R.money = Math.floor(R.money * (1 - x.tax));
    if (x.fx) jourAddFx(R, x.fx);
    if (x.tmp) R.tmp.push({ until: R.t + Math.round(R.dur * x.tmp[0]), fx: x.tmp[1] });
    if (x.stock) {
        const [kind, n] = x.stock;
        if (kind === 'seeds') jourGiveSeeds(R, n);
        if (kind === 'mess') for (const id of R.cfg.mess.slice(0, n)) jourGiftStock(R, id, 1);
    }
    if (x.plots) for (let k = 0; k < x.plots; k++) R.plots.push(plot({}));
    if (x.lose)
        R.plots
            .filter(p => p.id)
            .slice(0, x.lose)
            .forEach(p => Object.assign(p, plot({ last: p.id })));
    if (x.clerk) R.clerk = HELP;
    if (x.broken && R.machs.length) R.machs[0].broken = !(jourFx(R, 'sure') > 0);
    if (x.broke) R.money = 0;
    // pas encore servi : le coup de pouce servira deux fois
    if (x.again) R.boost ? (R.boost = false) : R.boostN++;
    if (x.swapBoost) R.boostN > 0 ? R.boostN-- : (R.boost = true);
    if (x.bench) R.free += x.bench;
    // un vingtième de moins, mais jamais avant l'instant présent
    if (x.dur) R.dur = Math.max(R.t + 5, Math.round(R.dur * (1 + x.dur)));
    // un effet qui ne trouve rien à faire se change en pièces
    if (x.boost && !boostNow(R, x.boost)) coins(R, 60);
    if (x.perk && !jourAskMore(R)) coins(R, 80);
    // 1.294
    if (x.rule) R.plus.push(x.rule);
    if (x.pardon) [R.pardon, R.debt] = [true, 0];
    if (x.cash) R.money = Math.floor(R.money * (1 + x.cash));
    if (x.hour) jourHourStart(R);
    if (x.elan && jourElanOn(R) && !jourHour(R)) {
        R.elan += x.elan;
        if (R.elan >= 100) jourHourStart(R);
    }
    if (x.sown) {
        const from = R.plots.length;
        for (let k = 0; k < x.sown; k++) R.plots.push(plot({}));
        jourFreeSow(R, x.sown, true, from);
    }
    if (x.meet && !jourGuest(R)) coins(R, 60);
    if (x.legend && !jourTale(R)) coins(R, 150);
    if (x.lucky) {
        const id = (R.cfg.lucks || []).find((y, k) => k >= R.luckN && !R.perks.includes(y));
        if (!id) return coins(R, 80);
        R.luckN = R.cfg.lucks.indexOf(id) + 1;
        R.perks.push(id);
        jourAddFx(R, PERK[id].fx);
        R.note = `Le sort vous donne : ${PERK[id].name}.`;
        family(R, PERK[id].fam);
    }
}
function family(R, fam) {
    const F = JOUR_FAMS[fam],
        two = jourFx(R, 'fam2') > 0;
    if (R.fams.includes(fam) || R.perks.filter(id => PERK[id].fam === fam).length < (two ? 2 : 3)) return;
    R.fams.push(fam);
    jourAddFx(R, F.fx);
    R.note = `${two ? 'Deux' : 'Trois'} avantages de la famille ${F.name}. ${F.desc}`;
}

// ---------------- répondre ----------------
// une réponse peut faire tomber le compte juste, ou finir un but à étapes
const settle = R => {
    if (R.robot) return true;
    return did(R);
};
export const jourAsk = R => (R.asks && R.asks[0]) || null;
export function jourTakePerk(R, id) {
    const a = jourAsk(R);
    if (!a || a.k !== 'perk' || !a.ids.includes(id) || R.done) return false;
    R.asks.shift();
    R.perks.push(id);
    const P = PERK[id];
    if (P.fx) jourAddFx(R, P.fx);
    if (P.now) apply(R, P.now);
    R.msg = null;
    family(R, P.fam);
    // deux suffisent désormais : les paires déjà prises comptent aussi
    if (P.fx && P.fx.fam2) for (const fam of Object.keys(JOUR_FAMS)) family(R, fam);
    return settle(R);
}
// trois autres avantages, une fois par ferme
export const jourCanFlip = R => !R.flip && !!(jourAsk(R) || {}).alt && jourAsk(R).alt.length > 0;
export function jourFlip(R) {
    if (!jourCanFlip(R)) return false;
    R.flip++;
    R.asks[0] = { ...R.asks[0], ids: R.asks[0].alt, alt: null };
    return true;
}
// une réponse coûte des pièces, ou une part du plus gros tas
export const jourAnswerCost = (R, x) => (x.cost || 0) * jourK(R);
export function jourAnswerWhy(R, x) {
    if (x.cost && R.money < jourAnswerCost(R, x)) return 'Pas assez de pièces.';
    if ((x.give || x.truck || x.truckHalf) && !bigPile(R)) return 'La grange est vide.';
    if (x.swapBoost && R.boost && !R.boostN) return 'Votre coup de pouce est déjà parti.';
    return null;
}
// rien n'est possible (la grange est vide, la caisse aussi) : la personne repassera une autre fois
export const jourNoAnswer = R => ['a', 'b'].every(k => jourAnswerWhy(R, MEET[jourAsk(R).id][k]));
export function jourAnswer(R, side) {
    const a = jourAsk(R);
    if (!a || a.k !== 'meet' || R.done) return false;
    if (side === 'no') return jourNoAnswer(R) && !!R.asks.shift();
    const x = MEET[a.id][side];
    const why = jourAnswerWhy(R, x);
    if (why) return say(R, why);
    R.asks.shift();
    R.money -= jourAnswerCost(R, x);
    if (x.give) {
        const id = bigPile(R);
        R.stock[id] -= Math.ceil(R.stock[id] * x.give);
    }
    if (x.truck || x.truckHalf) {
        const id = bigPile(R),
            n = x.truck ? R.stock[id] : Math.ceil(R.stock[id] / 2),
            cash = Math.floor(jourSellPrice(R, id, n) * n * (x.truck || x.truckHalf));
        R.stock[id] -= n;
        R.sale = false;
        jourCashIn(R, cash);
        jourSold(R, id, n, cash);
    }
    apply(R, x);
    if (x.odds) {
        // le hasard vient du code : la même réponse donne la même suite à tout le monde
        const win = (R.cfg.seed * 31 + a.at * 7 + a.id.length * 13) % 2 === 0;
        const y = x.odds[win ? 0 : 1];
        apply(R, y);
        R.note = y.say.replace(/(\d+)(?= pièces)/g, n => n * jourK(R));
    }
    R.msg = null;
    R.cnt.meets++;
    return settle(R);
}

// ---------------- l'établi ----------------
export const jourBenchLvl = (R, id) => (R.bench && R.bench[id]) || 0;
export const jourBenchPrice = (R, b) =>
    R.free > 0
        ? 0
        : price(
              R,
              Math.round(
                  (b.cost * Math.pow(1.5, jourBenchLvl(R, b.id)) * jourK(R) * (1 - Math.min(0.7, jourFx(R, 'benchOff'))) * (benchSale(R) ? 0.5 : 1)) / 5,
              ) * 5,
          );
const benchSale = R => R.ev.id === 'bargain' && R.ev.until > R.t;
export const jourBenchOpen = R => !!R.cfg.v3 && !jourHas(R, 'noBench') && (!jourHas(R, 'noBuy') || R.free > 0);
// ce qui sert dans la ferme telle qu'elle est : une machine ou une bête achetée en route compte aussi
export function jourBenchList(R) {
    const live = { mach: R.machs.length > 0, beast: R.beasts.length > 0, water: !jourMoist(R) || jourBenchLvl(R, 'drip') > 0, barn: true };
    return JOUR_BENCH.filter(b => (!b.v4 || R.cfg.v4) && (b.need in live ? live[b.need] && (b.need !== 'water' || jourSuits(R.cfg, 'water')) : jourSuits(R.cfg, b.need)));
}
function benchUp(R, b) {
    R.bench[b.id] = jourBenchLvl(R, b.id) + 1;
    if (b.fx) jourAddFx(R, b.fx);
    if (b.now) apply(R, b.now);
}
export const jourBenchBuy = (R, id) =>
    one(R, () => {
        const b = JOUR_BENCH.find(x => x.id === id);
        if (!jourBenchOpen(R)) return say(R, 'L’établi est fermé dans cette ferme.');
        if (jourBenchLvl(R, id) >= b.max) return say(R, 'C’est déjà au mieux.');
        if (R.free > 0) R.free--;
        else if (!pay(R, jourBenchPrice(R, b))) return false;
        R.cnt.bench++;
        benchUp(R, b);
        return true;
    });

// ---------------- le rival ----------------
// son score à l'instant de la partie ; null quand il n'y en a pas
export function jourRivalScore(R) {
    const c = R.cfg;
    if (!c.trace) return null;
    return c.trace[Math.min(40, Math.floor((R.t / c.traceDur) * 40))];
}
// la courbe d'une partie, sans trous
export function jourTrace(R, end) {
    const out = [];
    for (let k = 0, last = 0; k <= 40; k++) out.push((last = R.trace[k] ?? last));
    out[40] = end;
    return out;
}

// ---------------- les défis ----------------
const nice = n => (n >= 1000 ? Math.round(n / 100) * 100 : n >= 100 ? Math.round(n / 10) * 10 : n >= 30 ? Math.round(n / 5) * 5 : Math.round(n));
const kindsMade = R => Object.values(R.made).filter(n => n > 0).length;
const value = {
    harv: R => R.cnt.harv,
    pick: R => R.cnt.pick,
    gather: R => R.cnt.gather,
    lots: R => R.cnt.lots,
    kinds: kindsMade,
    sold: R => Math.floor(R.sold),
    rich: R => Math.floor(R.peak),
    bench: R => R.cnt.bench,
    big: R => R.cnt.big,
    hours: R => R.cnt.hours || 0,
};
// trois défis tirés du code, réglés sur la partie du robot
export function jourSetStars(cfg, R, rnd) {
    const timed = !!jourTimed(cfg),
        has = id => cfg.rules.includes(id);
    // compter chaque geste ou chaque graine ne va pas avec récolter beaucoup ; sans « Tout », le doigt a ses limites
    const few = ['taps', 'frugal'].includes(cfg.goal),
        hand = has('noAll') ? JOUR_DURATIONS.find(d => d.id === cfg.dur).sec / 8 : Infinity;
    const count = (k, low, share) => !few && R.cnt[k] >= low && Math.min(R.cnt[k] * share, hand);
    const n = {
        harv: count('harv', 8, 1.05),
        pick: count('pick', 6, 0.95),
        gather: count('gather', 6, 1),
        lots: count('lots', 5, 1),
        kinds: !timed && kindsMade(R) + 2,
        sold: !timed && !has('noSell') && cfg.goal !== 'reserve' && Math.max(200, R.sold * 0.9),
        rich: !timed && !has('noSell') && !has('cap') && !['fortune', 'exact', 'thrift'].includes(cfg.goal) && Math.max(300, R.peak * 1.1),
        bench: !timed && jourSuits(cfg, 'bench') && !['exact', 'fortune', 'thrift'].includes(cfg.goal) && Math.max(3, Math.min(8, R.cnt.bench + 2)),
        big: !timed && jourSuits(cfg, 'sweep') && !has('oneYield') && Math.min(20, Math.floor(R.plots.filter((p, i) => jourPlotOpen(R, i)).length * 0.8)),
        early: !timed && !['exact', 'late', 'steady', 'thrift', 'zero', 'secret'].includes(cfg.goal) && !has('late') && !has('lastQ'),
        lead: !timed && !!cfg.trace && !['secret', 'steady', 'thrift', 'exact'].includes(cfg.goal) && cfg.trace[18] >= 4,
        fam: (cfg.asks || []).filter(a => a.k === 'perk').length >= 4,
        pure: true,
        tidy: !timed && !has('noSell') && !['reserve', 'piles', 'zero'].includes(cfg.goal),
        ...(cfg.v4 && stars4(cfg, R, timed, has)),
    };
    const pool = JOUR_STARS.filter(s => (!s.v4 || cfg.v4) && n[s.id]);
    const out = [];
    while (out.length < 3 && pool.length) {
        const [s] = pool.splice(Math.floor(rnd() * pool.length), 1);
        out.push({ id: s.id, n: typeof n[s.id] === 'number' ? Math.max(2, nice(n[s.id])) : 0 });
    }
    return out;
}
const stars4 = (cfg, R, timed, has) => ({
    hours: !timed && Math.max(1, R.cnt.hours || 0),
    legendary: cfg.start === 'tale' || cfg.boost === 'legend' || cfg.asks.some(a => a.legend),
    bet: cfg.asks.some(a => a.k === 'bet'),
    swift: !timed && !['exact', 'late', 'steady', 'thrift', 'zero', 'secret', 'reserve', 'piles', 'fortune', 'five'].includes(cfg.goal) && !has('late') && !has('lastQ'),
    mixed: cfg.asks.filter(a => a.k === 'perk').length >= 4,
    sown:
        R.plots.length >= 6 &&
        cfg.goal !== 'frugal' &&
        cfg.goal !== 'taps' &&
        !['rest', 'max3', 'noBuy', 'noSame', 'soil', 'weeds', 'noAll', 'byRow', 'hundred'].some(has),
});
export function jourStarDone(R, star, robot) {
    if (value[star.id]) return value[star.id](R) >= star.n;
    const half = R.t <= R.dur / 2;
    switch (star.id) {
        case 'early':
            return half && !R.done && jourMedal(R, robot) >= 1;
        case 'lead':
            return half && !R.done && R.lead === true;
        case 'fam':
            return R.fams.length > 0;
        case 'pure':
            return R.done && !R.boosted;
        case 'tidy':
            return R.done && jourStock(R) < 10;
        case 'legendary':
            return R.perks.some(id => PERK[id].legend);
        case 'bet':
            return R.done && !!(jourBetEnd(R, jourMedal(R, robot)) || {}).ok;
        case 'swift':
            return !R.done && R.t <= R.dur * 0.75 && jourMedal(R, robot) >= 2;
        case 'mixed':
            return new Set(R.perks.slice(R.kept || 0).map(id => PERK[id].fam)).size >= 4;
        case 'sown': {
            const open = R.plots.filter((p, i) => jourPlotOpen(R, i));
            return open.length > 0 && open.every(p => p.id);
        }
    }
    return false;
}
export const jourStarText = s => JOUR_STARS.find(x => x.id === s.id).text(s.n >= 1000 ? String(s.n).replace(/(\d)(?=(\d{3})+$)/g, '$1 ') : s.n);
export const jourStarNow = (R, s) => (value[s.id] ? Math.min(s.n, value[s.id](R)) : null);

// ---------------- le robot répond ----------------
const MONEY = ['fortune', 'zero', 'deal', 'flock', 'thrift', 'exact', 'sellers', 'five', 'purse', 'raise'];
export function jourRobotAsk(R) {
    const a = jourAsk(R),
        goal = jourGoalOf(R.cfg),
        n = R.cfg.need;
    if (a.k === 'bet') return !!R.asks.shift();
    if (a.k === 'perk') {
        const liked = p =>
            (p.risk ? -4 : 0) +
            (p.now && p.now.rule ? -2 : 0) +
            p.rar * 0.5 +
            (MONEY.includes(goal)
                ? { sou: 2, main: 1 }[p.fam] || 0
                : { main: 1.5, feu: n.machines.length ? 2 : 0, laine: n.beasts.length ? 2 : 0 }[p.fam] || 0) +
            (R.perks.some(id => PERK[id].fam === p.fam) ? 0.6 : 0);
        return jourTakePerk(R, [...a.ids].sort((x, y) => liked(PERK[y]) - liked(PERK[x]))[0]);
    }
    const M = MEET[a.id],
        good = x => !jourAnswerWhy(R, x) && !x.odds && !x.debt && !(x.dur < 0) && jourAnswerCost(R, x) * 2.5 <= R.money;
    const side = good(M.a) ? 'a' : 'b';
    return jourAnswer(R, side) || jourAnswer(R, side === 'a' ? 'b' : 'a') || !!R.asks.shift();
}
// il garde de quoi semer, et n'achète plus rien quand la fin approche
export function jourRobotBench(R) {
    const goal = jourGoalOf(R.cfg);
    if (!jourBenchOpen(R) || goal === 'exact' || goal === 'flock' || jourHas(R, 'tenBuys') || jourHas(R, 'hundred')) return;
    if (R.t > R.dur * (MONEY.includes(goal) ? 0.45 : 0.7)) return;
    const skip = [...(MONEY.includes(goal) ? [] : ['sign']), 'queue', 'gate', ...(jourStock(R) > 250 ? [] : ['loft'])];
    for (let k = 0; k < 2; k++) {
        const b = jourBenchList(R)
            .filter(x => !skip.includes(x.id) && jourBenchLvl(R, x.id) < x.max)
            .sort((x, y) => jourBenchPrice(R, x) - jourBenchPrice(R, y))[0];
        if (!b || R.money < jourBenchPrice(R, b) * 1.7 + 80 || !jourBenchBuy(R, b.id)) return;
    }
}
