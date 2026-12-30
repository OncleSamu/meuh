// La ferme d'un jour : le code, la ferme qu'il décrit, les mariages impossibles et le robot qui la joue avant vous.
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { dateKey, fmt, pluralFr } from '../core/format.js';
import { today } from '../core/clock.js';
import { weekKey } from './events.js';
import {
    JOUR,
    JOUR_BEASTS,
    JOUR_BOOSTS,
    JOUR_CROPS,
    JOUR_COLORS,
    JOUR_DAILY,
    JOUR_DAILY2,
    JOUR_DAILY3,
    JOUR_DAILY4,
    JOUR_FAR,
    JOUR_LOTS,
    JOUR_DURATIONS,
    JOUR_EVENTS,
    JOUR_GOALS,
    JOUR_PRODUCTS,
    JOUR_RULES,
    JOUR_SOURCE,
    JOUR_STARTS,
    JOUR_TERRAINS,
    JOUR_TREES,
    JOUR_WEATHERS,
    jourNeeds,
} from '../data/jour.js';
import { BAD_EVENTS, BOOSTS4, DURATIONS4, ENDLESS, GOALS4, RULES4, STARTS4, TERRAINS4, WEATHERS4 } from '../data/jour4.js';
import { jourSkipLeft, jourStageSkip, jourStageWants, jourStages, jourTemperTrace } from './jour4.js';
import {
    jourRng,
    jourStep,
    jourScore,
    jourTap,
    jourSowAll,
    jourWaterAll,
    jourHarvestAll,
    jourPick,
    jourBeast,
    jourGatherAll,
    jourFeedAll,
    jourTake,
    jourTakeAll,
    jourRepair,
    jourCook,
    jourCanCook,
    jourSlots,
    jourSell,
    jourCanSell,
    jourRaiseMin,
    jourWorth,
    jourSellPrice,
    jourServe,
    jourCanServe,
    jourBuyBeast,
    jourBuyMach,
    jourBeastPrice,
    jourMachPrice,
    jourShopBeasts,
    jourPen,
    jourBoost,
    jourHas,
    jourInSeason,
    jourReach,
    jourPlotOpen,
    jourSeedPrice,
    jourStock,
    jourRoom,
    jourTimed,
    jourResult,
    jourReached,
    jourGoalOf,
    jourKnown,
    jourLeg,
    jourColor,
    jourSeeds,
    jourChoose,
    jourOwn,
    jourTurns,
} from './jour.js';
import { jourBegin, jourPlan, jourRobotAsk, jourRobotBench, jourSetStars, jourTrace } from './jourplus.js';

export const JOUR_SEASONS = ['printemps', 'ete', 'automne', 'hiver'];

// ---------------- le code : 16 signes, quatre groupes ----------------
const SIGNS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
// chaque champ et ses bits : 75 en tout, puis 5 de contrôle
const FIELDS = [
    ['v', 4],
    ['dur', 4],
    ['goal', 5],
    ['prod', 9],
    ['terrain', 4],
    ['start', 5],
    ['season', 2],
    ['weather', 3],
    ['r1', 6],
    ['r2', 6],
    ['r3', 6],
    ['boost', 5],
];
// depuis la version 4, les listes ne tiennent plus dans des bits ronds : chaque champ compte dans sa base.
// L'enveloppe ne change pas : 55 bits sous le masque, trois autres dans le haut des 16 bits du tirage, qui en garde 13
const BASES = [
    ['dur', 14],
    ['goal', 48],
    ['prod', 512],
    ['terrain', 24],
    ['start', 40],
    ['season', 4],
    ['weather', 12],
    ['r1', 76],
    ['r2', 76],
    ['r3', 76],
    ['boost', 40],
];
const LOW = (1n << 55n) - 1n;
const mask = seed => {
    const rnd = jourRng(seed + 991);
    let m = 0n;
    for (let k = 0; k < 4; k++) m = (m << 16n) | BigInt(Math.floor(rnd() * 65536));
    return m & ((1n << 59n) - 1n);
};
const check = n => {
    let c = 7n;
    for (let k = 0n; k < 75n; k += 5n) c = (c * 11n + ((n >> k) & 31n)) % 31n;
    return c;
};
export function jourEncode(f) {
    let n = 0n,
        raw = f.seed;
    if (f.v < 4) for (const [k, b] of FIELDS) n = (n << BigInt(b)) | BigInt(f[k]);
    else {
        for (const [k, b] of BASES) n = n * BigInt(b) + BigInt(f[k]);
        raw += Number(n >> 55n) * JOUR.seeds;
        n = (BigInt(f.v) << 55n) | (n & LOW);
    }
    n = ((n ^ mask(raw)) << 16n) | BigInt(raw);
    n = (n << 5n) | check(n);
    let out = '';
    for (let k = 75n; k >= 0n; k -= 5n) out += SIGNS[Number((n >> k) & 31n)];
    return out.match(/.{4}/g).join('-');
}
export const jourClean = text =>
    String(text || '')
        .toUpperCase()
        .replace(/[^0-9A-Z]/g, '');
// { f } si le code se lit, sinon { why }
export function jourDecode(text) {
    const s = jourClean(text);
    if (s.length !== 16) return { why: 'Un code compte 16 signes, en quatre groupes.' };
    let n = 0n;
    for (const c of s) {
        const v = SIGNS.indexOf(c);
        if (v < 0) return { why: `Le signe ${c} n’existe pas dans les codes.` };
        n = (n << 5n) | BigInt(v);
    }
    const c = n & 31n;
    n >>= 5n;
    if (check(n) !== c) return { why: 'Ce code comporte une erreur : vérifiez chaque signe.' };
    const f = { seed: Number(n & 65535n) };
    n = (n >> 16n) ^ mask(f.seed);
    f.v = Number(n >> 55n);
    let rest = 0n;
    if (f.v < 4)
        for (const [k, b] of [...FIELDS].reverse()) {
            f[k] = Number(n & ((1n << BigInt(b)) - 1n));
            n >>= BigInt(b);
        }
    else {
        rest = (n & LOW) | (BigInt(Math.floor(f.seed / JOUR.seeds)) << 55n);
        f.seed %= JOUR.seeds;
        for (const [k, b] of [...BASES].reverse()) {
            f[k] = Number(rest % BigInt(b));
            rest /= BigInt(b);
        }
    }
    if (!f.v || f.v > JOUR.version) return { why: 'Ce code vient d’une autre version du jeu : ses recettes ont changé.' };
    // un ancien code ne connaît que les listes de son temps
    const in4 = (list, more, k) => k < list.length - (f.v < 4 ? more.length : 0);
    const ok =
        !rest &&
        in4(JOUR_DURATIONS, DURATIONS4, f.dur) &&
        in4(JOUR_GOALS, GOALS4, f.goal) &&
        JOUR_PRODUCTS[f.prod] &&
        in4(JOUR_TERRAINS, TERRAINS4, f.terrain) &&
        in4(JOUR_STARTS, STARTS4, f.start) &&
        in4(JOUR_WEATHERS, WEATHERS4, f.weather) &&
        in4(JOUR_BOOSTS, BOOSTS4, f.boost);
    if (!ok || [f.r1, f.r2, f.r3].some(r => !in4(JOUR_RULES, RULES4, r - 1))) return { why: 'Ce code ne correspond à aucune ferme.' };
    return { f };
}

// ---------------- la ferme décrite par un code ----------------
const pick = (rnd, list) => list[Math.floor(rnd() * list.length)];
const draw = (rnd, list, n) => {
    const from = [...list],
        out = [];
    while (from.length && out.length < n) out.push(...from.splice(Math.floor(rnd() * from.length), 1));
    return out;
};
const merge = list => {
    const n = { crops: [], trees: [], beasts: [], machines: [], steps: [], first: 0 };
    for (const id of list) {
        const m = jourNeeds(id);
        n.first = Math.max(n.first, m.first);
        for (const f of ['crops', 'trees', 'beasts', 'machines', 'steps']) for (const v of m[f]) if (!n[f].includes(v)) n[f].push(v);
    }
    return n;
};
const fits = (id, T, D, k = 4) => {
    const n = jourNeeds(id);
    return n.first <= (D.sec * D.speed) / k && (!n.crops.length || T.plots) && (!n.trees.length || T.trees) && (!n.beasts.length || T.pen);
};
const NO_LIST = [
    ...['fortune', 'variety', 'quality', 'exact', 'zero', 'ripe', 'streak', 'flock', 'deal'],
    ...['harvest', 'reserve', 'piles', 'thrift', 'sellers'],
    ...['sweeps', 'five', 'raise', 'bells', 'purse'],
];
// les buts où trois autres produits, une dette ou une moitié de partie n'ont pas de sens
const WHOLE = [
    'reserve',
    'piles',
    'thrift',
    'wave',
    'steady',
    'fortune',
    'race',
    'bingo',
    'variety',
    'exact',
    'zero',
    'menu',
    'ripe',
    'flock',
    'deal',
    'taps',
    'frugal',
    'secret',
    'streak',
    'relay',
    'stages',
    'feast',
    'purse',
    'bells',
];
// ce qui ne dépend que du terrain et de la durée se calcule une fois
const fitting = {};
export const jourFits = (T, D) => (fitting[`${T.id}:${D.id}`] = fitting[`${T.id}:${D.id}`] || JOUR_PRODUCTS.filter(id => fits(id, T, D, 5)));
const COOK = Object.values(RECIPES).filter(r => JOUR_SOURCE[r.id] && Object.keys(r.ing).length <= 4),
    COOK_CHEAP = COOK.filter(r => ITEMS[r.id].sell <= 900),
    LEAVES = Object.keys(JOUR_SOURCE).filter(id => JOUR_SOURCE[id].kind !== 'recipe' && ITEMS[id].sell <= 60);
export function jourCfg(f, code = jourEncode(f)) {
    const rnd = jourRng(f.seed),
        D = JOUR_DURATIONS[f.dur],
        T = JOUR_TERRAINS[f.terrain],
        goal = JOUR_GOALS[f.goal].id,
        season = JOUR_SEASONS[f.season],
        prod = JOUR_PRODUCTS[f.prod];
    const rules = [f.r1, f.r2, f.r3].filter(Boolean).map(r => JOUR_RULES[r - 1].id);
    const has = id => rules.includes(id);
    // les cultures et les arbres du hasard : de saison, assez rapides
    const quick = JOUR_CROPS.filter(x => x.time <= (D.sec * D.speed) / 8 && (T.gh || x.seasons.includes(season)));
    const crops = draw(rnd, quick, 5).map(x => x.id);
    const mine = jourNeeds(prod).trees;
    const trees = T.trees
        ? [
              ...mine,
              ...draw(
                  rnd,
                  JOUR_TREES.filter(x => x.time <= (D.sec * D.speed) / 4 && !mine.includes(x.id)),
                  4 - mine.length,
              ).map(x => x.id),
          ]
        : mine;
    // les autres produits du but
    const easy = jourFits(T, D).filter(id => {
        const n = jourNeeds(id);
        return (
            n.trees.every(t => trees.includes(t)) &&
            !(has('noMach') && n.machines.length) &&
            !(has('noBeast') && n.beasts.length) &&
            n.machines.length <= 2 &&
            !(n.beasts.length && n.machines.length > 1)
        );
    });
    const raw = easy.filter(id => !jourNeeds(id).machines.length && (JOUR_SOURCE[id].kind !== 'crop' || T.gh || ITEMS[id].seasons.includes(season)));
    let list = NO_LIST.includes(goal) ? [] : [prod],
        qty = [];
    const others = (n, from) =>
        draw(
            rnd,
            from.filter(id => !list.includes(id)),
            n,
        );
    if (goal === 'basket') {
        list = [prod, ...others(2, raw)];
        qty = list.map((id, k) => (k ? 2 + 2 * Math.floor(rnd() * 3) : JOUR_SOURCE[id].kind === 'recipe' ? 1 : 2));
    }
    if (goal === 'two') list = [prod, ...others(1, raw)];
    if (goal === 'orders' || goal === 'happy') list = [prod, ...others(4, raw)];
    // le relais : quatre produits, chacun faisable en un quart de la partie
    if (goal === 'relay')
        list = [
            prod,
            ...others(
                3,
                raw.filter(id => jourNeeds(id).first <= (D.sec * D.speed) / 14),
            ),
        ];
    if (goal === 'rainbow') {
        const near = id => JOUR_SOURCE[id] && JOUR_SOURCE[id].time <= (D.sec * D.speed) / 6;
        const now = id => T.gh || ITEMS[id].seasons.includes(season);
        list = Object.values(JOUR_COLORS).map(c => {
            const ok = c.filter(near),
                here = ok.filter(now);
            return pick(rnd, here.length ? here : ok);
        });
    }
    if (goal === 'menu') {
        // un repas : quatre plats cuisinés, deux produits simples, trois machines au plus
        list = draw(rnd, raw, 2);
        const dishes = draw(
            rnd,
            easy.filter(id => jourNeeds(id).machines.length),
            80,
        );
        for (const id of dishes) if (list.length < 6 && merge([...list, id]).machines.length <= 3) list.push(id);
        list = draw(rnd, list, 6);
    }
    if (goal === 'chain') list = chainOf(prod);
    if (goal === 'bingo') {
        // quatre machines au plus : les cases se partagent les mêmes ateliers
        list = draw(rnd, raw, 5);
        const sweet = draw(
            rnd,
            easy.filter(id => jourNeeds(id).machines.length),
            60,
        );
        for (const id of sweet) if (list.length < 9 && merge([...list, id]).machines.length <= 3) list.push(id);
        list.push(...others(9 - list.length, raw));
        list = draw(rnd, list, 9);
    }
    // de but en but : de quoi varier les étapes
    if (goal === 'stages') list = [prod, ...others(2, raw)];
    // le banquet : des plats qui se partagent trois machines
    if (goal === 'feast') {
        const dishes = draw(
            rnd,
            easy.filter(id => jourNeeds(id).machines.length),
            60,
        );
        for (const id of dishes) if (list.length < 5 && !list.includes(id) && merge([...list, id]).machines.length <= 3) list.push(id);
    }
    const need = merge(list);
    const beasts = need.beasts.length
        ? need.beasts
        : draw(
              rnd,
              JOUR_BEASTS.filter(a => a.time <= (D.sec * D.speed) / 6),
              2,
          ).map(a => a.id);
    const E = JOUR_EVENTS.filter((e, k) => k < JOUR.vEvents[f.v] && eventFits(e.id, T, rules, need, goal, D));
    const cfg = {
        code,
        dur: D.id,
        goal,
        prod: list.length && !['menu', 'rainbow'].includes(goal) ? prod : null,
        list,
        qty,
        terrain: T.id,
        start: JOUR_STARTS[f.start].id,
        season,
        weather: JOUR_WEATHERS[f.weather].id,
        skies: [0, 1, 2, 3].map(() => pick(rnd, ['sun', 'cloud', 'rain', 'heat'])),
        rules,
        boost: JOUR_BOOSTS[f.boost].id,
        event: pick(rnd, E).id,
        eventAt: Math.round(D.sec * (0.2 + rnd() * 0.55)),
        treasure: 50 * Math.round(2 + rnd() * 6),
        crops,
        trees: [...new Set(trees)].slice(0, 4),
        beasts,
        need,
        bulk: null,
        mess: [],
        extra: [],
        seed: f.seed,
        n: 0,
    };
    if (f.v > 3) cfg.v4 = true;
    const inGoal = need.steps.filter(id => JOUR_SOURCE[id].kind !== 'recipe' && !list.includes(id));
    cfg.bulk = pick(rnd, inGoal.length ? inGoal : LEAVES);
    for (const r of draw(rnd, COOK_CHEAP, 20)) cfg.mess.push(pick(rnd, Object.keys(r.ing)));
    const reach = jourReach({ cfg });
    cfg.extra = draw(
        rnd,
        [
            ...new Set(
                [...reach].filter(id => JOUR_SOURCE[id].kind === 'recipe' && jourNeeds(id).first <= (D.sec * D.speed) / 5).map(id => JOUR_SOURCE[id].machine),
            ),
        ],
        3,
    );
    // les longues durées tirent tout ceci à la fin : les codes des courtes ne changent pas
    const many = D.events || (f.v > 1 && D.events2);
    if (many) {
        const part = D.sec / many;
        cfg.events = draw(rnd, E, many).map((e, k) => ({ id: e.id, at: Math.round(part * (k + 0.2 + rnd() * 0.55)) }));
        [cfg.event, cfg.eventAt] = [cfg.events[0].id, cfg.events[0].at];
    }
    if (D.days) {
        const ok = [null, JOUR_DAILY, JOUR_DAILY2, JOUR_DAILY3, JOUR_DAILY4][f.v].filter(id => !rules.includes(id) && !jourWhyNot({ ...cfg, rules: [...rules, id] }));
        cfg.daily = draw(rnd, ok, D.days);
    }
    if (f.v > 1) more(rnd, cfg, T, raw);
    if (f.v > 2) {
        cfg.v3 = true;
        if (cfg.start === 'dishes') cfg.dishes = draw(rnd, COOK_CHEAP, 8).map(r => r.id);
        jourPlan(rnd, cfg, D.sec);
        if (goal === 'stages') cfg.stages = jourStages(rnd, cfg);
    }
    return cfg;
}
// ce que la version 2 des codes ajoute
function more(rnd, cfg, T, raw) {
    const field = T.plots > 0;
    const plain = cfg.crops[0] || cfg.trees[0];
    if (cfg.start === 'trunk') cfg.far = draw(rnd, JOUR_FAR, 6);
    if (cfg.start === 'choice')
        cfg.lots = draw(
            rnd,
            JOUR_LOTS.filter(
                l =>
                    (field || !['seeds', 'plots', 'fert', 'clerk'].includes(l.id)) &&
                    (l.id !== 'mach' || cfg.extra.length) &&
                    (l.id !== 'beasts' || (T.pen && cfg.beasts.length)),
            ).map(l => l.id),
            6,
        );
    if (cfg.goal === 'secret') {
        cfg.trio = draw(rnd, ['most', 'fortune', 'variety', 'quality'], 3);
        cfg.real = Math.floor(rnd() * 3);
    }
    if (cfg.rules.includes('toll')) {
        const id = cfg.prod && !jourNeeds(cfg.prod).machines.length ? cfg.prod : plain;
        cfg.toll = { id, n: Math.max(4, Math.min(12, T.plots || 8)) };
    }
    cfg.barter = pick(rnd, cfg.need.crops.length ? cfg.need.crops : [plain]);
    cfg.bonus = { id: pick(rnd, raw.length ? raw : [plain]), n: 6 };
    if (cfg.boost === 'swap') {
        const ok = JOUR_DAILY2.filter(id => !cfg.rules.includes(id) && !jourWhyNot({ ...cfg, boost: 'peek', rules: [id, ...cfg.rules.slice(1)] }));
        cfg.swap = pick(rnd, ok) || null;
    }
}
// blé, farine, pain : du produit fini à sa matière première, par l'ingrédient le plus travaillé
function chainOf(id) {
    const out = [id];
    while (JOUR_SOURCE[out[0]].kind === 'recipe' && out.length < 4) {
        const ing = Object.keys(JOUR_SOURCE[out[0]].ing);
        out.unshift(ing.sort((a, b) => jourNeeds(b).steps.length - jourNeeds(a).steps.length)[0]);
    }
    return out;
}
export const jourEventFits = (id, cfg) =>
    eventFits(
        id,
        JOUR_TERRAINS.find(t => t.id === cfg.terrain),
        cfg.rules,
        cfg.need,
        cfg.goal,
        JOUR_DURATIONS.find(d => d.id === cfg.dur),
    );
const eventFits = (id, T, rules, need, goal, D) => {
    // 1.294
    const field = !!T.plots;
    if (id === 'geese') return field && !rules.includes('noBuy');
    if (id === 'belfry') return !JOUR_GOALS.find(g => g.id === goal).timed;
    if (id === 'inventor') return !rules.includes('noBuy') && !rules.includes('noBench');
    if (id === 'snails') return field && goal !== 'streak';
    if (id === 'ray') return field;
    if (id === 'crier') return JOUR_DAILY2.includes(rules[0]) && !['swing', 'debt'].includes(rules[0]);
    if (id === 'lullaby') return need.beasts.length > 0;
    if (id === 'slump') return !rules.includes('noSell');
    if (id === 'seedWind') return field && !rules.includes('rest') && !rules.includes('byRow');
    if (id === 'rushOrder') return !['orders', 'happy', 'exact'].includes(goal) && !!D && D.sec <= 14400;
    if (['shower', 'dry', 'frost'].includes(id)) return !!T.plots && !T.gh && !(T.moist && id !== 'frost');
    if (['thieves', 'wings', 'chest'].includes(id)) return !!T.plots;
    if (id === 'broken' || id === 'goldMach') return need.machines.length > 0;
    if (id === 'fog' || id === 'wind') return !!T.plots;
    if (id === 'noWater') return !!T.plots && !T.gh && !T.moist;
    if (['escape', 'birth', 'fox'].includes(id)) return need.beasts.length > 0 && !(id === 'birth' && (rules.includes('five') || goal === 'flock'));
    if (['fair', 'bulk', 'critic', 'school'].includes(id)) return !rules.includes('noSell') && !(id === 'critic' && !need.machines.length);
    if (id === 'peddler') return !rules.includes('noBuy');
    if (['parcel', 'barter'].includes(id)) return !rules.includes('small') && !rules.includes('kinds') && !(id === 'barter' && goal === 'zero');
    if (['hail', 'dew'].includes(id)) return !!T.plots && !T.gh && !(id === 'dew' && T.moist);
    if (['flour', 'mole', 'cousin'].includes(id)) return !!T.plots && !(id === 'mole' && ['ripe', 'streak'].includes(goal));
    if (id === 'harvestMoon') return !!T.plots || !!T.trees;
    if (id === 'swallows') return need.beasts.length > 0;
    if (id === 'ember' || id === 'storm') return need.machines.length > 0;
    if (id === 'taxman') return goal !== 'exact';
    if (id === 'wedding') return !['orders', 'happy', 'exact'].includes(goal);
    if (id === 'strikeEnd') return !rules.includes('noSell');
    if (id === 'bargain') return !rules.includes('noBuy') && !rules.includes('noBench');
    if (id === 'windfall') return !rules.includes('small') && !rules.includes('kinds') && !['reserve', 'piles', 'zero'].includes(goal);
    if (id === 'craze' || id === 'strike') return !rules.includes('noSell');
    return true;
};

// ---------------- les mariages impossibles ----------------
// renvoie la raison, ou null si la ferme se tient
export function jourWhyNot(cfg) {
    const T = JOUR_TERRAINS.find(t => t.id === cfg.terrain),
        D = JOUR_DURATIONS.find(d => d.id === cfg.dur),
        n = cfg.need,
        has = id => cfg.rules.includes(id);
    if (new Set(cfg.rules).size !== cfg.rules.length) return 'la même contrainte deux fois';
    if (cfg.list.some(id => !id || !fits(id, T, D))) return 'un produit impossible sur ce terrain';
    if (cfg.goal === 'chain' && cfg.list.length < 3) return 'une suite trop courte';
    if (['basket', 'two'].includes(cfg.goal) && cfg.list.length < { basket: 3, two: 2 }[cfg.goal]) return 'pas assez de produits';
    if (cfg.goal === 'orders' && cfg.list.length < 4) return 'pas assez de produits';
    if (cfg.goal === 'menu' && (new Set(cfg.list).size < 6 || D.sec > 14400)) return 'pas assez de plats';
    if (cfg.goal === 'happy' && cfg.list.length < 4) return 'pas assez de produits';
    if (cfg.goal === 'relay' && (cfg.list.length < 4 || n.first > (D.sec * D.speed) / 10)) return 'pas assez de produits';
    if (cfg.goal === 'bingo' && new Set(cfg.list).size < 9) return 'pas assez de produits';
    if (cfg.goal === 'bingo' && D.sec > 14400) return 'une grille trop vite remplie';
    if (cfg.goal === 'variety' && !T.plots) return 'un verger ne donne que quatre fruits';
    if (T.trees && !cfg.trees.length) return 'un arbre trop lent';
    if (T.plots && cfg.crops.length < 4) return 'trop peu de cultures dans cette saison';
    // du temps pour en faire : la moitié des lots d'une machine au plus
    if (n.machines.length && n.machines.some(m => n.steps.filter(id => JOUR_SOURCE[id].machine === m).length > 5)) return 'trop de recettes';
    const field = T.plots > 0;
    if (['noSame', 'rest', 'crows'].some(has) && !field && !(has('crows') && T.trees)) return 'une contrainte de champ sans champ';
    if (has('edge') && T.plots < 18) return 'un champ trop petit';
    if (has('edge') && T.checker) return 'un champ trop petit';
    if (has('leak') && (!field || T.gh || cfg.weather === 'rain' || cfg.weather === 'heat')) return 'un arrosage inutile';
    if (['noBeast', 'five', 'greedy'].some(has) && !T.pen) return 'une contrainte de pré sans pré';
    if (has('noBeast') && (n.beasts.length || cfg.start === 'herd' || has('five') || has('greedy'))) return 'des bêtes interdites';
    if (has('five') && (cfg.start === 'herd' || n.beasts.length > 2)) return 'trop de bêtes';
    if (has('noMach') && (n.machines.length || cfg.start === 'ready' || has('oneLot') || has('slow'))) return 'des machines interdites';
    if ((has('oneLot') || has('slow')) && !n.machines.length) return 'aucune machine';
    if (has('noSell') && ['fortune'].includes(cfg.goal)) return 'rien à vendre';
    if (has('noSell') && (has('tax') || has('small') || cfg.boost === 'sale' || cfg.start === 'messy' || cfg.start === 'poor')) return 'rien à vendre';
    if (has('noSell') && ((n.beasts.length && !has('noBuy')) || cfg.start === 'ready')) return 'plus de pièces';
    if (has('noBuy') && (has('rise') || has('tenBuys') || ['rich', 'ready', 'mystery'].includes(cfg.start))) return 'des achats nécessaires';
    if (has('tenBuys') && (has('rise') || cfg.start === 'rich' || D.sec > 1200)) return 'des achats nécessaires';
    if (has('small') && (['orders', 'bingo'].includes(cfg.goal) || cfg.start === 'messy')) return 'une grange trop petite';
    if (has('hundred') && (has('noAll') || D.sec > 1200 || T.wild)) return 'trop de gestes';
    if (has('noAll') && D.sec > 1200) return 'trop de gestes';
    if (has('late') && WHOLE.includes(cfg.goal)) return 'un but qui compte du début à la fin';
    if (cfg.start === 'herd' && !T.pen) return 'un troupeau sans pré';
    if (['mystery', 'sown'].includes(cfg.start) && !field) return 'des graines sans champ';
    if (cfg.start === 'poor' && (!field || n.beasts.length)) return 'pas une pièce';
    if (cfg.start === 'rich' && !n.machines.length && !n.beasts.length) return 'rien à acheter';
    if (cfg.start === 'ready' && !cfg.extra.length && !n.machines.length) return 'aucune machine';
    if (cfg.start === 'full' && (cfg.goal === 'quality' || !cfg.bulk)) return 'un stock inutile';
    if (['fert', 'plots'].includes(cfg.boost) && !field) return 'un coup de pouce inutile';
    if (cfg.boost === 'water' && (!field || T.gh || cfg.weather === 'rain')) return 'un coup de pouce inutile';
    if (cfg.boost === 'lot' && !n.machines.length) return 'un coup de pouce inutile';
    if (cfg.boost === 'lift' && ['late', 'tenBuys', 'hundred', 'small', 'noBuy'].includes(cfg.rules[0])) return 'un coup de pouce inutile';
    if (cfg.boost === 'sale' && has('hundred')) return 'un coup de pouce inutile';
    const why = whyNot2(cfg, T, D, n, has, field) || whyNot3(cfg, T, D, n, has, field) || whyNot4(cfg, T, D, n, has, field);
    if (why) return why;
    // la neige ne tombe pas l'été, la canicule n'arrive pas l'hiver
    if (cfg.weather === 'snow' && cfg.season !== 'hiver') return 'pas de neige en cette saison';
    if (cfg.weather === 'heat' && cfg.season !== 'ete') return 'pas de canicule en cette saison';
    if (cfg.daily && cfg.daily.length < 2) return 'pas assez de contraintes pour changer chaque jour';
    return null;
}

// les mariages de la 1.247
function whyNot2(cfg, T, D, n, has, field) {
    const g = cfg.goal,
        any = (...ids) => ids.some(has),
        st = (...ids) => ids.includes(cfg.start),
        bo = (...ids) => ids.includes(cfg.boost);
    const mach = n.machines.length,
        beasts = n.beasts.length > 0 || st('herd', 'pair') || g === 'flock';
    const cooked = n.steps.filter(id => JOUR_SOURCE[id].kind === 'recipe');
    // les buts
    if (['exact', 'zero', 'deal', 'flock', 'secret'].includes(g) && has('noSell')) return 'rien à vendre';
    if (['ripe', 'streak', 'secret'].includes(g) && !field) return 'pas de champ';
    if (g === 'ripe' && (T.plots < 12 || any('rest', 'edge', 'crows', 'noBuy', 'tenBuys', 'soil', 'oneCrop', 'byRow') || st('one', 'poor', 'running')))
        return 'trop peu de cultures';
    if (g === 'streak' && (any('rest', 'noBuy', 'tenBuys', 'soil', 'byRow', 'night', 'pause', 'wait') || T.wild || st('one', 'poor')))
        return 'des trous inévitables';
    if (g === 'rainbow' && (T.plots < 12 || cfg.list.some(x => !x))) return 'trop peu de cultures';
    if (g === 'flock' && (!T.pen || any('noBuy', 'tenBuys', 'five', 'noBeast') || st('herd', 'pair') || bo('beast'))) return 'pas de pré à remplir';
    if (g === 'frugal' && (!field || n.beasts.length || n.trees.length)) return 'aucune graine à compter';
    if (['taps', 'frugal', 'menu'].includes(g) && (D.sec > 14400 || any('hundred'))) return 'un but trop vite atteint';
    if (g === 'taps' && has('noAll')) return 'trop de gestes';
    if (g === 'doubles' && D.sec < 600) return 'trop peu de temps';
    if (g === 'exact' && (any('rent') || bo('goldBeast', 'gold'))) return 'une caisse impossible à tenir';
    if (g === 'secret' && has('threeRec')) return 'trop de recettes';
    // le champ
    if (any('max3', 'oneCrop', 'byRow', 'soil', 'noFert') && !field) return 'une contrainte de champ sans champ';
    if (
        has('oneCrop') &&
        (n.crops.length > 1 ||
            any('noSame', 'max3', 'soil') ||
            ['variety', 'bingo', 'rainbow', 'menu', 'relay', 'orders', 'happy', 'basket'].includes(g) ||
            st('sown', 'running', 'mystery'))
    )
        return 'plusieurs cultures nécessaires';
    if (has('byRow') && (any('noSame', 'edge', 'max3', 'small') || T.checker || T.wild || T.plots < 12 || st('one', 'poor') || bo('plots')))
        return 'des rangées impossibles';
    if (has('max3') && (T.plots > 12 || st('one'))) return 'un champ trop grand';
    if (has('soil') && (n.crops.length === 1 || st('one'))) return 'une seule culture utile';
    if (has('noFert') && (st('mamie') || bo('fert'))) return 'de l’engrais inutile';
    // le pré
    if (any('oneKind', 'nap', 'quick') && (!T.pen || !beasts || has('noBeast'))) return 'une contrainte de pré sans bête';
    if (has('oneKind') && (n.beasts.length > 1 || has('five') || (st('herd', 'pair') && new Set(cfg.beasts).size > 1))) return 'plusieurs espèces';
    if (has('quick') && D.sec > 1200) return 'trop peu de visites';
    // l'atelier
    const shop = any('oneMach', 'shift', 'noRepeat', 'threeRec', 'wear', 'twice', 'oneQueue');
    if (shop && (!mach || has('noMach'))) return 'aucune machine';
    if (has('oneMach') && (mach !== 1 || st('ready', 'heir', 'choice') || has('shift') || bo('post', 'lend'))) return 'plusieurs machines';
    if (any('shift', 'oneQueue') && (mach < 2 || has('oneLot') || (any('shift') && has('oneQueue')))) return 'une seule machine';
    if (has('noRepeat') && !n.machines.some(m => cooked.filter(id => JOUR_SOURCE[id].machine === m).length > 1)) return 'une seule recette par machine';
    if (has('threeRec') && (cooked.length > 3 || !cooked.length)) return 'trop de recettes';
    if (has('twice') && (has('small') || cooked.length > 3)) return 'trop d’ingrédients';
    // l'argent et la grange
    if (any('debt', 'byTen', 'swing', 'rent') && has('noSell')) return 'rien à vendre';
    if (has('debt') && has('noBuy') && !['fortune', 'exact', 'zero', 'deal'].includes(g)) return 'une dette sans conséquence';
    if (has('byTen') && (any('small', 'kinds') || st('messy', 'trunk', 'running'))) return 'des lots impossibles';
    if (
        has('kinds') &&
        (n.steps.length > 4 ||
            ['bingo', 'variety', 'orders', 'happy', 'menu', 'relay', 'rainbow', 'secret'].includes(g) ||
            st('messy', 'trunk', 'running', 'ready', 'choice'))
    )
        return 'trop de produits';
    if (has('rent') && (has('noSell') || st('poor', 'one'))) return 'plus de pièces';
    if (has('flush') && st('full')) return 'un stock perdu';
    // le rythme
    if (has('night') && !field && !T.trees) return 'rien qui pousse';
    if (has('lastQ') && (WHOLE.includes(g) || has('late'))) return 'un but qui compte du début à la fin';
    if (
        has('toll') &&
        (['zero', 'exact'].includes(g) ||
            has('small') ||
            (!cfg.crops.length && !cfg.trees.length) ||
            (n.crops.length && !n.crops.includes(cfg.toll && cfg.toll.id) && has('oneCrop')))
    )
        return 'une livraison impossible';
    if (has('wait') && (D.sec > 1200 || any('noAll', 'hundred', 'pause') || T.wild || st('helper'))) return 'trop de gestes';
    if (has('pause') && (has('hundred') || D.sec > 86400)) return 'trop de pauses';
    // les départs
    if (st('one') && (!field || n.beasts.length || mach > 1 || any('noBuy', 'noSell', 'tenBuys', 'debt', 'tax'))) return 'pas une pièce';
    if (st('trunk') && has('noSell')) return 'rien à vendre';
    if (st('trunk') && any('small', 'noBuy')) return 'une malle inutile';
    if (st('heir', 'choice') && has('noMach')) return 'des machines interdites';
    if (st('heir') && cfg.extra.length < 2) return 'pas assez de machines';
    if (st('oldMach') && (mach !== 1 || has('noMach') || has('slow'))) return 'aucune vieille machine';
    if (st('loan') && (!mach || any('noMach', 'noBuy', 'shift', 'oneMach') || g === 'bingo')) return 'aucune machine à rendre';
    if (st('pair') && (!T.pen || any('noBeast', 'five', 'noBuy'))) return 'pas de pré';
    if (st('mamie', 'helper') && !field) return 'pas de champ';
    if (st('helper') && any('hundred', 'noAll')) return 'un commis de trop';
    if (st('safe') && has('noBuy')) return 'un coffre inutile';
    if (st('queue') && ['orders', 'happy', 'exact'].includes(g)) return 'trop de clients';
    if (st('running') && (!field || has('small'))) return 'pas de champ';
    if (st('choice') && (any('small', 'oneKind', 'noBuy') || (cfg.lots && cfg.lots.length < 6))) return 'pas assez de lots';
    // les coups de pouce
    if (bo('gold') && !field && !T.trees) return 'un coup de pouce inutile';
    if (bo('beast') && (!T.pen || any('noBeast', 'five'))) return 'un coup de pouce inutile';
    if (bo('hay', 'goldBeast') && (!n.beasts.length || has('noBeast'))) return 'un coup de pouce inutile';
    if (bo('goldBeast') && has('noBuy') && g !== 'fortune') return 'un coup de pouce inutile';
    if (bo('post', 'faster', 'copy', 'less') && (!mach || has('noMach'))) return 'un coup de pouce inutile';
    if (bo('lend') && (!cfg.extra.length || has('noMach') || !['fortune', 'variety', 'secret', 'zero', 'deal'].includes(g))) return 'un coup de pouce inutile';
    if (bo('half') && has('noBuy')) return 'un coup de pouce inutile';
    if (bo('debtOff') !== has('debt') && bo('debtOff')) return 'un coup de pouce inutile';
    if (bo('room') && !has('small')) return 'un coup de pouce inutile';
    if (bo('swap') && (cfg.swap === null || !JOUR_DAILY2.includes(cfg.rules[0]))) return 'un coup de pouce inutile';
    if (bo('hint') && g !== 'secret') return 'un coup de pouce inutile';
    if (bo('packs', 'clerk') && !field) return 'un coup de pouce inutile';
    if (bo('clerk') && (st('helper') || any('hundred'))) return 'un coup de pouce inutile';
    if (bo('last') && !['most', 'basket', 'two', 'chain', 'relay', 'rainbow', 'doubles'].includes(g)) return 'un coup de pouce inutile';
    if (bo('lift') && ['flush', 'toll', 'debt', 'once', 'lastQ', 'kinds', 'pause', 'swing', 'threeRec', 'rent', 'spoil', 'oneMach'].includes(cfg.rules[0]))
        return 'un coup de pouce inutile';
    return null;
}

// les mariages de la 1.276
function whyNot3(cfg, T, D, n, has, field) {
    const g = cfg.goal,
        any = (...ids) => ids.some(has),
        goal = (...ids) => ids.includes(g),
        st = (...ids) => ids.includes(cfg.start),
        bo = (...ids) => ids.includes(cfg.boost);
    const mach = n.machines.length > 0,
        timed = !!jourTimed(cfg),
        // les cases qu'on cultive vraiment
        open = T.shape ? T.shape.split('x').length - 1 : T.checker ? T.plots / 2 : T.plots;
    // les terrains
    if ((T.moist || cfg.weather === 'mist') && (has('leak') || bo('water'))) return 'un arrosage inutile';
    if (T.shape && any('byRow', 'edge')) return 'des rangées impossibles';
    if (has('max3') && T.plots && T.plots <= 3) return 'un champ trop petit';
    if (cfg.weather === 'breeze' && !n.beasts.length) return 'une brise sans bête';
    // les buts
    if (g === 'cooks' && !mach) return 'aucune machine';
    if (g === 'harvest' && !field && !T.trees) return 'rien à récolter';
    if (goal('reserve', 'piles') && (any('small', 'flush', 'kinds', 'spoil', 'rent') || st('full', 'messy', 'trunk', 'dishes', 'running')))
        return 'une grange qui ne garde rien';
    if (g === 'piles' && open < 12) return 'trop peu de cultures';
    if (g === 'thrift' && (any('noSell', 'rent', 'debt', 'cap') || st('rich', 'ingot', 'credit'))) return 'une caisse impossible à tenir';
    if (g === 'steady' && (n.first > (D.sec * D.speed) / 10 || any('night', 'shrink'))) return 'trop peu de temps';
    if (g === 'sellers' && any('noSell', 'byTen')) return 'rien à vendre';
    // les contraintes
    if (any('weeds', 'shrink') && (open < 12 || T.wild || has('byRow') || goal('ripe', 'streak'))) return 'un champ trop petit';
    if (any('shade', 'lean') && !field) return 'une contrainte de champ sans champ';
    if (has('shade') && T.gh) return 'pas d’ombre sous verre';
    if (has('lean') && goal('frugal')) return 'des graines qui ne rendent rien';
    if (has('picky') && (!n.beasts.length || has('noBuy') || st('poor', 'one', 'bag'))) return 'aucune ration à payer';
    if (has('fuel') && (!mach || any('noBuy', 'noSell') || st('poor', 'one', 'bag'))) return 'pas de pièces pour le bois';
    if (has('cap') && (has('noSell') || goal('fortune', 'exact', 'thrift', 'flock', 'deal') || st('rich', 'ingot', 'safe') || D.sec > 14400))
        return 'une caisse trop petite';
    if (has('bored') && has('noSell')) return 'rien à vendre';
    if (has('noPerk') && (st('gift') || bo('perk'))) return 'des avantages interdits';
    if (has('noBench') && (any('noBuy', 'tenBuys') || st('bench') || bo('bench'))) return 'un établi fermé';
    if (has('short') && timed) return 'un but qui n’attend pas la fin';
    if (has('blind') && D.sec > 14400) return 'une montre inutile';
    if (has('bySix') && (any('noAll', 'byRow') || (open < 12 && T.trees !== 8))) return 'trop peu de parcelles';
    if (has('hundred') && has('bySix')) return 'trop de gestes';
    // les départs
    if (st('bag') && (!field || n.beasts.length || any('noSell', 'tenBuys'))) return 'pas une pièce';
    if (st('ingot') && (!field || any('noBuy', 'tenBuys') || goal('exact', 'frugal'))) return 'des achats nécessaires';
    if (st('late') && (timed || any('noBuy', 'short'))) return 'un but qui n’attend pas la fin';
    if (st('twins') && (!mach || any('noMach', 'oneMach', 'oneQueue', 'shift'))) return 'aucune machine';
    if (st('credit') && (any('noSell', 'debt', 'noBuy') || goal('fortune', 'exact', 'zero', 'deal'))) return 'une dette sans conséquence';
    if (st('rich2') && (!field || has('noFert'))) return 'de l’engrais inutile';
    if (st('dishes') && (any('noSell', 'small', 'kinds', 'byTen') || goal('zero', 'exact'))) return 'rien à vendre';
    if (st('bench') && any('noBuy')) return 'un établi fermé';
    return null;
}

// les mariages de la 1.294
function whyNot4(cfg, T, D, n, has, field) {
    if (!cfg.v4) return null;
    const g = cfg.goal,
        any = (...ids) => ids.some(has),
        goal = (...ids) => ids.includes(g),
        st = (...ids) => ids.includes(cfg.start),
        bo = (...ids) => ids.includes(cfg.boost);
    const mach = n.machines.length > 0,
        beasts = n.beasts.length > 0,
        open = T.shape ? T.shape.split('x').length - 1 : T.checker ? T.plots / 2 : T.plots;
    // les buts
    if (g === 'stages' && (cfg.list.length < 2 || any('kinds', 'blind'))) return 'pas assez de produits';
    if (g === 'sweeps' && (open < 12 || T.wild || any('noAll', 'bySix', 'byRow', 'rest', 'edge', 'shrink', 'max3', 'hundred', 'over')))
        return 'un champ trop petit';
    if (goal('five', 'raise', 'purse') && has('noSell')) return 'rien à vendre';
    if (goal('five', 'raise') && any('kinds', 'fairDays')) return 'trop peu de ventes';
    if (g === 'raise' && any('byTen', 'swing', 'bored', 'small', 'thirty', 'debt')) return 'des prix impossibles à tenir';
    if (g === 'purse' && (any('cap', 'rent', 'holed', 'debt', 'fairDays', 'thirty') || st('rich', 'ingot', 'credit', 'late', 'safe', 'wreck') || D.sec > 14400))
        return 'une caisse impossible à tenir';
    if (g === 'bells' && ((!field && !T.trees) || any('over', 'crows', 'night', 'small'))) return 'rien à faire sonner';
    if (g === 'feast' && (!mach || cfg.list.length < 4 || any('oneMach', 'threeRec', 'oneLot', 'kinds', 'small'))) return 'pas assez de plats';
    if (g === 'trades' && (!mach || !beasts || !field || any('kinds', 'oneLot', 'noBeast', 'noMach'))) return 'un métier de trop';
    // les contraintes
    if (has('veil') && (cfg.rules.length < 2 || cfg.rules[0] === 'veil' || D.sec > 14400)) return 'rien à voiler';
    if (has('veil') && any('once', 'noPerk', 'short', 'blind')) return 'rien à voiler';
    if (any('fairDays', 'thirty') && (any('noSell', 'byTen', 'rent') || st('poor', 'one', 'bag', 'market') || goal('sellers', 'zero', 'fortune', 'exact')))
        return 'un marché déjà fermé';
    if (has('fairDays') && has('thirty')) return 'un marché déjà fermé';
    if (has('thirty') && D.sec > 14400) return 'un marché déjà fermé';
    if (any('over', 'weary', 'pricey') && !field) return 'une contrainte de champ sans champ';
    if (has('over') && (goal('ripe', 'streak') || any('hundred', 'noAll', 'wait', 'pause') || D.turns)) return 'trop peu de visites';
    if (has('weary') && any('rest', 'noFert')) return 'une terre déjà fatiguée';
    if (has('pricey') && (any('noBuy', 'rise') || st('poor', 'one'))) return 'des graines hors de prix';
    if (any('lateShop', 'cold') && (!mach || has('noMach'))) return 'aucune machine';
    if (has('lateShop') && (goal('menu', 'relay', 'feast') || any('late', 'lastQ'))) return 'trop peu de temps';
    if (has('roam') && (!beasts || has('noBeast'))) return 'une contrainte de pré sans bête';
    if (has('holed') && (any('cap', 'rent', 'noSell', 'noBuy') || goal('fortune', 'exact', 'thrift', 'flock') || st('poor', 'one', 'ingot'))) return 'une caisse déjà vide';
    // les terrains et le ciel
    if (T.drift && goal('ripe', 'streak', 'sweeps', 'bells')) return 'des parcelles qui s’en vont';
    if (T.times && any('lean', 'weary')) return 'un champ trop petit';
    if (cfg.weather === 'stars' && has('noSell')) return 'rien à vendre';
    if (cfg.weather === 'storms' && (!field || T.gh || goal('ripe', 'streak'))) return 'pas d’éclair ici';
    if (cfg.weather === 'gusts' && (!field || T.gh || T.moist)) return 'un arrosage inutile';
    // les départs
    if (st('tale', 'dice') && has('noPerk')) return 'des avantages interdits';
    if (st('wreck') && (!field || T.wild || T.drift || any('noBuy', 'byRow', 'cap', 'edge') || goal('streak', 'exact', 'thrift', 'fortune', 'five'))) return 'trop de dégâts';
    if (st('hive') && !field && !T.trees) return 'rien qui pousse';
    if (st('piles3') && (!field || any('small', 'kinds', 'noBuy', 'flush') || goal('reserve', 'piles', 'zero', 'fortune', 'purse', 'five', 'sellers', 'exact')))
        return 'un stock inutile';
    if (st('market') && (has('noSell') || goal('exact'))) return 'rien à vendre';
    // les coups de pouce
    if (bo('legend') && has('noPerk')) return 'des avantages interdits';
    if (bo('replant') && (!field || any('byRow', 'rest', 'edge') || goal('frugal'))) return 'un coup de pouce inutile';
    if (bo('auction') && (any('noSell', 'byTen', 'small') || goal('exact', 'reserve', 'piles', 'raise', 'sellers'))) return 'un coup de pouce inutile';
    if (bo('umbrella') && cfg.v4 && !(cfg.events || [{ id: cfg.event }]).some(e => BAD_EVENTS.includes(e.id))) return 'un coup de pouce inutile';
    return null;
}

// ---------------- le robot ----------------
// il joue la ferme sans se presser : environ 100 tours, quelques gestes par tour
// les lots qu'il préfère au grand choix
const LOTS = ['coins', 'seeds', 'plots', 'clerk', 'beasts', 'mess', 'mach', 'fert'];
// part : il s'arrête en route, pour les essais
export function jourRobot(cfg, wide = 2, part = 1) {
    const R = jourBegin(cfg);
    R.wide = wide;
    R.robot = true;
    const D = JOUR_DURATIONS.find(d => d.id === cfg.dur);
    // les longues durées se jouent en quelques visites : le robot ne reste pas devant l'écran
    const step = D.step || 1,
        turns = jourTurns(cfg),
        turn = turns ? Math.round(D.sec / turns / step) * step : cfg.rules.includes('wait') ? 3 : Math.max(3, Math.round(D.sec / 100));
    R.turn = turn;
    if (R.choose) for (const id of LOTS.filter(x => R.choose.includes(x)).slice(0, 3)) jourChoose(R, id);
    const reach = [...jourReach(R)];
    while (!R.done && R.t < R.dur * part) {
        while (R.asks.length && (D.pause || R.t % turn === 0)) jourRobotAsk(R);
        if (R.t % turn === 0) robotTurn(R, reach);
        jourStep(R, step);
    }
    return { score: jourScore(R), at: jourResult(R), ok: jourTimed(cfg) ? jourReached(R) : true, R };
}
// des buts qui se jouent comme un autre
const ALIKE = { happy: 'orders', menu: 'bingo', exact: 'fortune', zero: 'fortune', flock: 'fortune', deal: 'fortune', reserve: 'fortune', thrift: 'fortune', five: 'fortune', purse: 'fortune', raise: 'fortune' };
// ce qu'il veut faire : des produits et leur poids
function wants(R, reach) {
    const m = id => R.made[id] || 0;
    // l'objectif secret : il touche un peu aux trois, puis suit le bon
    const goal = R.cfg.goal === 'secret' ? (jourKnown(R) ? jourGoalOf(R.cfg) : R.cfg.trio[Math.floor(R.t / R.turn) % 3]) : ALIKE[R.cfg.goal] || R.cfg.goal;
    const c = { ...R.cfg, goal };
    if (goal === 'stages') return jourStageWants(R);
    if (['harvest', 'sellers', 'sweeps', 'bells'].includes(goal)) {
        // ce qui pousse le plus vite, parmi tout ce qui se sème
        const slow = id => JOUR_SOURCE[id].time * (jourInSeason(R, id) ? 1 : 1.4);
        return Object.fromEntries(
            (jourHas(R, 'noBuy') || !R.plots.length ? jourOwn(R) : jourSeeds(R).map(x => x.id))
                .sort((x, y) => slow(x) - slow(y))
                .slice(0, 3)
                .map(id => [id, 1]),
        );
    }
    if (goal === 'trades') return { [c.prod]: 1 };
    if (goal === 'cooks' && R.wide > 1) {
        const lot = id => jourNeeds(id).first + JOUR_SOURCE[id].time;
        const quick = reach.filter(
            id =>
                JOUR_SOURCE[id].kind === 'recipe' &&
                jourNeeds(id).machines.every(x => R.machs.some(y => y.type === x)) &&
                !jourNeeds(id).beasts.some(x => !R.beasts.some(y => y.id === x)),
        );
        if (quick.length)
            return Object.fromEntries(
                quick
                    .sort((x, y) => lot(x) - lot(y))
                    .slice(0, 2)
                    .map(id => [id, 1]),
            );
    }
    if (goal === 'piles') return Object.fromEntries(R.cfg.crops.slice(0, 5).map(id => [id, 30 / (5 + (R.stock[id] || 0))]));
    if (['most', 'race', 'taps', 'frugal', 'doubles', 'cooks', 'wave', 'steady'].includes(goal)) return { [c.prod]: 1 };
    if (goal === 'relay') return { [jourLeg(R)]: 1 };
    if (goal === 'rainbow') {
        const n = c.list.map((_, k) => jourColor(R, k)),
            low = Math.min(...n);
        return Object.fromEntries(c.list.map((id, k) => [id, n[k] <= low + 1 ? 2 : 0.3]));
    }
    if (goal === 'ripe' || goal === 'streak') return {};
    if (c.goal === 'basket') {
        const low = Math.min(...c.list.map((id, k) => m(id) / c.qty[k]));
        return Object.fromEntries(c.list.map((id, k) => [id, c.qty[k] * (m(id) / c.qty[k] <= low + 0.5 ? 2 : 0.4)]));
    }
    if (c.goal === 'two' || c.goal === 'chain') {
        const low = Math.min(...c.list.map(m));
        return Object.fromEntries(c.list.map(id => [id, m(id) <= low + 1 ? 2 : 0.3]));
    }
    if (c.goal === 'orders') {
        const w = {};
        for (const o of R.orders) w[o.id] = (w[o.id] || 0) + Math.max(0, o.n - (R.stock[o.id] || 0));
        return w;
    }
    if (c.goal === 'bingo') return Object.fromEntries(c.list.filter(id => !m(id)).map(id => [id, 1]));
    const left = (R.dur - R.t) * D(R).speed;
    const can = reach.filter(
        id =>
            !jourNeeds(id).machines.some(x => !R.machs.some(y => y.type === x)) &&
            !jourNeeds(id).beasts.some(x => !R.beasts.some(y => y.id === x)) &&
            jourNeeds(id).first < left * 0.8,
    );
    if (c.goal === 'feast') {
        const next = [...new Set([...c.list, ...can])].filter(id => JOUR_SOURCE[id].kind === 'recipe' && !m(id)).sort((a, b) => jourNeeds(a).first - jourNeeds(b).first);
        return Object.fromEntries(next.slice(0, 5).map(id => [id, 1]));
    }
    if (c.goal === 'variety') {
        const next = can.filter(id => !m(id)).sort((a, b) => jourNeeds(a).first - jourNeeds(b).first);
        return Object.fromEntries(next.slice(0, 8).map(id => [id, 1]));
    }
    // fortune, qualité : ce qui rapporte le plus par seconde
    const val = id =>
        (c.goal === 'quality' ? (JOUR_SOURCE[id].kind === 'recipe' ? 0 : (1 + JOUR_SOURCE[id].time / 250) * (jourInSeason(R, id) ? 1.3 : 1)) : ITEMS[id].sell) /
        (jourNeeds(id).first + 20 * D(R).speed);
    return Object.fromEntries(
        can
            .sort((a, b) => val(b) - val(a))
            .slice(0, R.wide)
            .map((id, k) => [id, R.wide - k]),
    );
}
const D = R => JOUR_DURATIONS.find(d => d.id === R.cfg.dur);
const ripeSeeds = (R, left) =>
    jourSeeds(R)
        .filter(x => !R.plots.some(p => p.id === x.id) && x.time < left * 0.6)
        .filter(x => R.seeds[x.id] > 0 || (R.money >= jourSeedPrice(R, x.id) && !jourHas(R, 'noBuy')))
        .sort((a, b) => a.time - b.time)
        .map(x => x.id);
function robotTurn(R, reach) {
    const goal = R.cfg.goal,
        // la course aux pièces se finit quand la grange vaut ce qui manque
        end = R.t > R.dur - 2 * R.turn || (goal === 'purse' && R.money + jourWorth(R) * 0.8 >= R.cfg.n);
    const noAll = jourHas(R, 'noAll'),
        lots = (n, fn, allFn, max = 8) => {
            if (!noAll) return allFn(R);
            for (let i = 0, k = 0; i < n && k < max; i++) if (fn(i)) k++;
        };
    if (!R.boost && (R.t > R.dur * 0.25 || R.cfg.boost === 'plots' || R.cfg.boost === 'fert') && !(R.cfg.boost === 'lot' && !R.machs.some(m => m.q.length > 1)))
        jourBoost(R);
    R.machs.forEach((m, k) => m.broken && jourRepair(R, k));
    if (R.machs.some(m => Object.keys(m.out).length)) lots(R.machs.length, k => Object.keys(R.machs[k].out).length && jourTake(R, k), jourTakeAll);
    if (R.done) return;
    if (R.beasts.some(b => b.ready)) lots(R.beasts.length, k => R.beasts[k].ready && jourBeast(R, k), jourGatherAll);
    if (R.done) return;
    // tout mûr : on ne récolte que quand plus rien ne pousse
    // à la cloche, on attend qu'elle sonne ; aux coups de faux, qu'il y ait huit parcelles mûres
    const D0 = D(R).sec,
        bell = goal === 'bells' && R.t < (D0 / 9) * 8 && D0 / 9 - (R.t % (D0 / 9)) < D0 / 28;
    const ripe = R.plots.filter(p => p.ready).length;
    const hold = (goal === 'ripe' && R.plots.some(p => p.id && !p.ready)) || bell || (goal === 'sweeps' && ripe < 8 && !end);
    // un but à étapes qui n'avance plus se passe
    if (R.cfg.stages) {
        if (R.stageAt !== R.step + R.skips) [R.stageAt, R.stageT] = [R.step + R.skips, R.t];
        else if (R.t - R.stageT > R.dur / 10 && jourSkipLeft(R) > 0) jourStageSkip(R);
    }
    if (!hold && (R.plots.some(p => p.ready) || R.trees.some(x => x.ready))) {
        lots(R.plots.length, i => R.plots[i].ready && jourTap(R, i), jourHarvestAll);
        if (noAll) R.trees.forEach((x, k) => x.ready && jourPick(R, k));
    }
    if (R.done) return;
    for (let k = R.orders.length - 1; k >= 0; k--) if (jourCanServe(R, k)) jourServe(R, k);
    R.plots.slice(0).some((p, i) => p.wild && (jourTap(R, i), R.plots.slice(0, i).filter(x => x.wild).length > 3));

    const w = wants(R, reach);
    // ce que chaque envie demande, jusqu'aux matières premières
    const ask = {};
    const down = (id, k, depth = 0) => {
        ask[id] = (ask[id] || 0) + k;
        const s = JOUR_SOURCE[id];
        if (s.kind === 'recipe' && depth < 6) for (const [i, n] of Object.entries(s.ing)) down(i, k * n, depth + 1);
    };
    for (const [id, k] of Object.entries(w)) down(id, k);
    // les achats du but : machines, bêtes
    for (const m of R.cfg.need.machines) if (!R.machs.some(x => x.type === m) && R.money >= jourMachPrice(R, m)) jourBuyMach(R, m);
    for (const b of R.cfg.need.beasts) {
        const own = R.beasts.filter(x => x.id === b).length;
        if (
            jourShopBeasts(R).length &&
            own < Math.min(4, Math.floor(jourPen(R) / R.cfg.need.beasts.length)) &&
            R.money > jourBeastPrice(R, b) * (own < 2 ? 1 : 2) + 40
        )
            jourBuyBeast(R, b);
    }
    if (goal === 'flock')
        for (let k = 0; k < 6; k++) {
            const a = jourShopBeasts(R).sort((x, y) => jourBeastPrice(R, x.id) - jourBeastPrice(R, y.id))[0];
            if (!a || R.money < jourBeastPrice(R, a.id) * (end ? 1 : 1.5) + (end ? 0 : 60) || !jourBuyBeast(R, a.id)) break;
        }
    // cuisiner, du plus abouti au plus simple
    const steps = Object.keys(ask)
        .filter(id => JOUR_SOURCE[id].kind === 'recipe')
        .sort((a, b) => jourNeeds(b).steps.length - jourNeeds(a).steps.length);
    let cooks = 0;
    for (const id of steps) {
        const k = R.machs.findIndex(m => m.type === JOUR_SOURCE[id].machine);
        if (k < 0) continue;
        if (goal === 'zero' && end) break;
        const enough = (w[id] ? 1e9 : ask[id] * 3) - (R.stock[id] || 0);
        const most = D(R).turns ? jourSlots(R) : 4;
        for (let n = 0; n < Math.min(most, enough) && cooks < most * 2 && R.machs[k].q.length < jourSlots(R) && jourCanCook(R, id); n++, cooks++)
            if (!jourCook(R, k, id)) break;
    }
    // la surenchère : juste assez de produits pour dépasser la dernière vente, du moins cher au plus cher
    if (goal === 'raise' && jourCanSell(R)) {
        const least = id => {
            const n = Math.ceil(jourRaiseMin(R) / Math.max(0.01, jourSellPrice(R, id, 1))) + 1;
            return n <= R.stock[id] ? n : 0;
        };
        for (let k = 0; k < 2; k++) {
            const id = Object.keys(R.stock)
                .filter(x => R.stock[x] > 0 && ITEMS[x].sell && JOUR_SOURCE[x] && least(x))
                .sort((a, b) => least(a) * jourSellPrice(R, a) - least(b) * jourSellPrice(R, b))[0];
            if (!id || !jourSell(R, id, least(id))) break;
        }
        if (R.done) return;
    }
    // vendre le surplus
    if (jourCanSell(R) && (goal !== 'raise' || jourStock(R) > jourRoom(R) * 0.85)) {
        const rich =
            ['fortune', 'zero', 'flock', 'exact', 'thrift', 'sellers', 'purse'].includes(goal) || (goal === 'secret' && jourKnown(R) && jourGoalOf(R.cfg) === 'fortune');
        const poor = ['reserve', 'piles'].includes(goal)
            ? R.money < 60 && !end
            : goal === 'deal' || goal === 'five'
              ? R.money < 80 || end || jourStock(R) > jourRoom(R) * 0.85
              : R.money < 150 || rich || jourStock(R) > jourRoom(R) * 0.6;
        if (poor)
            Object.keys(R.stock)
                .filter(id => R.stock[id] > 0 && ITEMS[id].sell && JOUR_SOURCE[id])
                .map(id => {
                    const used = !(end && rich) && steps.some(x => JOUR_SOURCE[x].ing[id]);
                    return [
                        id,
                        used
                            ? R.stock[id] - Math.ceil(jourRoom(R) < 100 ? 12 : 30)
                            : (goal === 'orders' || goal === 'happy') && R.cfg.list.includes(id)
                              ? R.stock[id] - 6
                              : R.stock[id],
                    ];
                })
                .filter(x => x[1] > 0)
                .sort((a, b) => b[1] * jourSellPrice(R, b[0]) - a[1] * jourSellPrice(R, a[0]))
                // la bonne affaire : le plus petit tas dépanne, le plus gros attend la fin
                .slice(...(['deal', 'five', 'reserve', 'piles'].includes(goal) && !end ? [-1] : [0, end ? 30 : 3]))
                .forEach(([id, n]) => jourSell(R, id, n));
    }
    if (R.cfg.v3) jourRobotBench(R);
    // semer ce qui manque le plus
    const left = (R.dur - R.t) * D(R).speed;
    let free = R.plots.map((p, i) => i).filter(i => jourPlotOpen(R, i) && !R.plots[i].id && !R.plots[i].wild && !R.plots[i].rest);
    const kinds = Object.keys(ask).filter(id => JOUR_SOURCE[id].kind === 'crop' && JOUR_SOURCE[id].time < left);
    const pool = goal === 'ripe' ? ripeSeeds(R, left) : kinds.length ? kinds : R.cfg.crops.filter(id => JOUR_SOURCE[id].time < left);
    // quand chaque geste coûte, tout le champ d'un coup
    const whole = R.cfg.v3 && (((R.wide > 1 && ['harvest', 'sellers'].includes(goal)) || goal === 'sweeps') || R.cfg.rules.includes('wait') || R.cfg.rules.includes('hundred'));
    if (free.length && R.mystery) {
        R.sel = '?';
        jourSowAll(R) || free.slice(0, 8).forEach(i => jourTap(R, i));
        free = [];
    }
    if (goal === 'ripe') {
        // une culture différente par parcelle, les moins chères d'abord
        for (const id of pool) {
            if (!free.length || R.gest > 5000) break;
            R.sel = id;
            if (jourTap(R, free[0])) free.shift();
        }
        free = [];
    }
    for (let k = 0; k < 4 && free.length && pool.length; k++) {
        const lack = id => (ask[id] || 1) / ((R.stock[id] || 0) + 1 + JOUR.yield * R.plots.filter(p => p.id === id).length);
        const id = pool.filter(x => R.seeds[x] > 0 || (R.money >= jourSeedPrice(R, x) && !jourHas(R, 'noBuy'))).sort((a, b) => lack(b) - lack(a))[0];
        if (!id) break;
        R.sel = id;
        const some = (kinds.length < 2 || whole) && !noAll ? 0 : Math.ceil(free.length / Math.max(1, Math.min(4, pool.length) - k));
        if (!some) jourSowAll(R);
        else free.slice(0, noAll ? Math.min(6, some) : some).forEach(i => jourTap(R, i));
        free = free.filter(i => !R.plots[i].id);
    }
    if (R.plots.some(p => p.id && !p.wet && !p.ready))
        lots(R.plots.length, i => R.plots[i].id && !R.plots[i].wet && !R.plots[i].ready && jourTap(R, i), jourWaterAll, 10);
    if (R.beasts.some(b => !b.fed && !b.ready)) lots(R.beasts.length, k => !R.beasts[k].fed && !R.beasts[k].ready && jourBeast(R, k), jourFeedAll);
}

// ---------------- tirer une ferme ----------------
const LEAST = {
    stages: 5,
    sweeps: 3,
    five: 300,
    feast: 4,
    trades: 6,
    purse: 300,
    raise: 5,
    bells: 16,
    harvest: 15,
    cooks: 6,
    reserve: 400,
    piles: 5,
    thrift: 150,
    wave: 6,
    steady: 3,
    sellers: 20,
    taps: 6,
    frugal: 6,
    menu: 6,
    zero: 400,
    happy: 12,
    relay: 12,
    rainbow: 3,
    doubles: 4,
    ripe: 4,
    streak: 20,
    flock: 5,
    deal: 200,
    most: 6,
    race: 6,
    basket: 3,
    two: 5,
    chain: 4,
    fortune: 800,
    orders: 5,
    variety: 6,
    quality: 20,
    bingo: 7,
};
// une ferme jouable au hasard : { code, cfg, robot }. rnd vient du téléphone, tout le reste vient du code
export function jourRandom(dur, level, rnd = Math.random, daily = false, only = null) {
    const d = JOUR_DURATIONS.findIndex(x => x.id === dur),
        int = n => Math.floor(rnd() * n);
    // le but et le terrain d'abord, à chances égales ; s'ils ne se marient pas, on en tire deux autres
    let goal, terrain, prods, herd;
    for (let k = 0; k < 4000; k++) {
        if (k % 250 === 0) {
            goal = only ? JOUR_GOALS.findIndex(g => g.id === only) : int(JOUR_GOALS.length);
            terrain = int(JOUR_TERRAINS.length);
            // les trois métiers demandent un champ et un pré
            if (JOUR_GOALS[goal].id === 'trades') terrain = pick(rnd, JOUR_TERRAINS.map((t, i) => (t.pen && t.plots ? i : -1)).filter(i => i >= 0));
            // les courtes demandent un produit qui revient plusieurs fois dans la partie, quand le terrain en a un
            prods = [];
            for (const n of JOUR_DURATIONS[d].pause ? [7, 5, 4] : [5, 4])
                if (prods.length < 4) prods = JOUR_PRODUCTS.map((id, i) => i).filter(i => fits(JOUR_PRODUCTS[i], JOUR_TERRAINS[terrain], JOUR_DURATIONS[d], n));
            // le banquet demande un atelier, les trois métiers une bête en plus
            const g0 = JOUR_GOALS[goal].id;
            if (['feast', 'trades'].includes(g0))
                prods = prods.filter(i => jourNeeds(JOUR_PRODUCTS[i]).machines.length && (g0 === 'feast' || jourNeeds(JOUR_PRODUCTS[i]).beasts.length));
            herd = prods.filter(i => jourNeeds(JOUR_PRODUCTS[i]).beasts.length);
        }
        if (!prods.length) continue;
        const T = JOUR_TERRAINS[terrain],
            g = JOUR_GOALS[goal].id;
        // un pré appelle des bêtes, un atelier ses contraintes : sans ce coup de main, on ne les verrait presque jamais
        const prod = T.pen && rnd() < 0.65 ? pick(rnd, herd.length ? herd : prods) : pick(rnd, prods);
        const rules = draw(
            rnd,
            JOUR_RULES.map((_, i) => i + 1),
            level,
        );
        const own = T.pen && rnd() < 0.4 ? 'pen' : jourNeeds(JOUR_PRODUCTS[prod]).machines.length && rnd() < 0.25 ? 'shop' : null;
        if (own)
            rules[0] =
                1 +
                JOUR_RULES.indexOf(
                    pick(
                        rnd,
                        JOUR_RULES.filter(r => r.dom === own && !rules.includes(1 + JOUR_RULES.indexOf(r))),
                    ),
                );
        const has = id => rules.some(i => JOUR_RULES[i - 1].id === id);
        const apt = [g === 'secret' && 'hint', has('small') && 'room', has('debt') && 'debtOff', ...(T.pen ? ['beast', 'hay', 'goldBeast'] : [])].filter(
            Boolean,
        );
        const liked = apt.length && rnd() < 0.3 ? pick(rnd, apt) : null;
        const boost = liked ? JOUR_BOOSTS.findIndex(b => b.id === liked) : int(JOUR_BOOSTS.length);
        const f = {
            v: JOUR.version,
            dur: d,
            goal,
            prod,
            terrain,
            start: int(JOUR_STARTS.length),
            season: int(4),
            weather: int(JOUR_WEATHERS.length),
            r1: rules[0] || 0,
            r2: rules[1] || 0,
            r3: rules[2] || 0,
            boost,
            seed: int(JOUR.seeds),
        };
        const cfg = jourCfg(f, '');
        if (jourWhyNot(cfg) || (daily && rules.some(i => JOUR_RULES[i - 1].id === 'once'))) continue;
        const robot = jourPrepare(cfg);
        if (!robot) continue;
        cfg.code = jourEncode(f);
        return { code: cfg.code, cfg, robot };
    }
    return null;
}
// le robot fixe les médailles, et la quantité à atteindre pour la course. Renvoie 0 si la ferme ne donne rien.
// sa partie sert aussi de rival, et règle les trois défis
export function jourPrepare(cfg) {
    const keep = x => {
        if (!cfg.v3) return;
        if (cfg.goal !== 'exact') [cfg.trace, cfg.traceDur] = [jourTemperTrace(cfg, jourTrace(x.R, x.score)), x.R.dur];
        cfg.stars = jourSetStars(cfg, x.R, jourRng(cfg.seed * 13 + 5));
    };
    if (cfg.goal === 'exact') {
        // une somme qu'il sait atteindre, jamais ronde ; les médailles sont fixes
        const all = [1, 2, 5].map(n => jourRobot({ ...cfg, goal: 'fortune' }, n)),
            gold = Math.max(...all.map(x => x.score));
        if (gold < 400) return 0;
        cfg.n = Math.round((gold * 0.6) / 10) * 10 + 1 + (cfg.seed % 9);
        keep(all[0]);
        return 100;
    }
    if (cfg.goal === 'menu') {
        const x = jourRobot(cfg);
        if (x.ok) keep(x);
        return x.ok ? x.at : 0;
    }
    if (jourTimed(cfg)) {
        cfg.n = 1e9;
        // la course aux pièces se gagne de plusieurs façons, comme la fortune : la plus rapide des trois
        const ways = cfg.goal === 'purse' ? [1, 2, 5] : [2];
        const score = Math.max(...ways.map(w => jourRobot(cfg, w).score));
        if (score < LEAST[cfg.goal]) return 0;
        const n = score * (cfg.goal === 'purse' ? 0.35 : 0.6);
        cfg.n = cfg.goal === 'purse' ? Math.round(n / 50) * 50 : n > 30 ? Math.round(n / 5) * 5 : Math.max(2, Math.round(n));
        const x = ways.map(w => jourRobot(cfg, w)).reduce((a, b) => (b.ok && (!a.ok || b.at < a.at) ? b : a));
        // la version 3 a des avantages : arrivé au but, il n'est pas toujours au bout
        if (cfg.v3 && !x.ok) return 0;
        // le bronze doit rester possible avant la fin
        if (cfg.goal === 'purse' && x.at * 1.15 > JOUR_DURATIONS.find(d => d.id === cfg.dur).sec) return 0;
        keep(x);
        return x.at;
    }
    // la fortune et la qualité se gagnent de plusieurs façons : il garde la meilleure de trois
    const ways = ['fortune', 'quality', 'zero', 'deal', 'flock', 'secret', 'reserve', 'thrift', 'cooks', 'harvest', 'sellers', 'five', 'raise', 'sweeps'].includes(cfg.goal)
        ? [1, 2, 5]
        : [2];
    const best = ways.map(n => jourRobot(cfg, n)).reduce((a, b) => (b.score > a.score ? b : a));
    if (best.score < LEAST[jourGoalOf(cfg)]) return 0;
    keep(best);
    return best.score;
}
// ---------------- les fermes du jour et de la semaine ----------------
// tirées de la date : les mêmes pour tout le monde
const drawn = {};
// la grande et le champion gardent la même ferme toute la semaine
export const jourTodayKey = kind => `${kind}:${kind === 'week' || kind === 'champ' ? weekKey() : dateKey(today())}`;
// le champion ne vient que le samedi et le dimanche
export const jourTodayList = () => JOUR.today.filter(t => !t.weekend || [0, 6].includes(today().getDay()));
export function jourToday(kind) {
    const key = jourTodayKey(kind);
    if (drawn[key]) return drawn[key];
    let h = 5381;
    for (const ch of key) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
    const rnd = jourRng(h),
        T = JOUR.today.find(x => x.id === kind),
        dur = pick(rnd, T.durs);
    const x = jourRandom(dur, T.level || 1 + Math.floor(rnd() * 3), rnd, true);
    return (drawn[key] = { ...x, day: key });
}
// la ferme sans fin : trois minutes de but en but, où chaque but rend du temps. Elle se joue contre des paliers, pas contre le robot
export function jourEndless(rnd = Math.random) {
    const x = jourRandom(ENDLESS.dur, 1, rnd, true, 'stages');
    Object.assign(x.cfg, { endless: true, stars: [], trace: null, asks: x.cfg.asks.filter(a => a.k !== 'bet') });
    return x;
}
export function jourFromCode(text) {
    const { f, why } = jourDecode(text);
    if (!f) return { why };
    const cfg = jourCfg(f, jourEncode(f));
    if (jourWhyNot(cfg)) return { why: 'Ce code ne correspond à aucune ferme jouable.' };
    const robot = jourPrepare(cfg);
    if (!robot) return { why: 'Ce code ne correspond à aucune ferme jouable.' };
    return { code: cfg.code, cfg, robot };
}

// ---------------- les mots ----------------
const low = s => s.charAt(0).toLowerCase() + s.slice(1);
// ce qui ne se compte pas reste au singulier : « le plus de thym », « le plus de lait »
const MASS =
    /^(Blé|Chou-fleur|Riz|Thym|Chanvre|Lin|Coton|Soja|Thé|Maïs|Orge|Avoine|Menthe|Basilic|Ail|Lavande|Houblon|Sarrasin|Rhubarbe|Moutarde|Camomille|Génépi|Wasabi|Cassis|Lait|Laine|Angora|Duvet|Farine|Sucre|Huile|Beurre|Crème|Malt|Semoule|Amidon|Miel|Mohair|Harissa|Pop-corn|Tofu|Ricotta|Mozzarella)(?=$|[ ’,-])/;
// avec un nombre devant, tout se compte : « 12 thés noirs »
export const jourCounted = id => low(pluralFr(ITEMS[id].name));
export const jourPlural = id => low(MASS.test(ITEMS[id].name) ? ITEMS[id].name : pluralFr(ITEMS[id].name));
// « Le plus de pains », « La course : 20 omelettes »
export function jourTitle(cfg) {
    if (cfg.endless) return 'La ferme sans fin';
    const P = cfg.prod && jourPlural(cfg.prod);
    const de = P && (/^[aeiouyéèêàâîôûœh]/i.test(P) ? 'd’' : 'de ');
    switch (cfg.goal) {
        case 'most':
            return `Le plus ${de}${P}`;
        case 'race':
            return `La course : ${cfg.n} ${jourCounted(cfg.prod)}`;
        case 'purse':
            return `La course : ${fmt(cfg.n)} pièces`;
        case 'taps':
            return `Peu de gestes : ${cfg.n} ${jourCounted(cfg.prod)}`;
        case 'frugal':
            return `Rien de trop : ${cfg.n} ${jourCounted(cfg.prod)}`;
        case 'exact':
            return `Le compte juste : ${fmt(cfg.n)} pièces`;
        case 'doubles':
            return `Le double, en ${P}`;
        case 'two':
            return `Deux plateaux : ${cfg.list.map(jourPlural).join(' et ')}`;
        default:
            return JOUR_GOALS.find(g => g.id === cfg.goal).name;
    }
}
export function jourGoalText(cfg) {
    if (cfg.endless) return 'De petits buts s’enchaînent, et chacun rend du temps. La partie s’arrête quand il n’en reste plus.';
    const L = cfg.list.map(jourPlural);
    switch (cfg.goal) {
        case 'most':
            return 'Chaque pièce sortie de votre ferme compte, même vendue ensuite.';
        case 'basket':
            return `Un panier : ${cfg.list.map((id, k) => `${low(ITEMS[id].name)} ×${cfg.qty[k]}`).join(', ')}.`;
        case 'two':
            return 'Seul le plus petit des deux totaux compte : il faut équilibrer.';
        case 'race':
            return 'Le plus vite possible. La partie s’arrête dès que le compte y est.';
        case 'fortune':
            return 'Les pièces en caisse à la fin.';
        case 'orders':
            return `Servez le plus de clients. Ils demandent : ${L.join(', ')}.`;
        case 'variety':
            return 'Le nombre de produits différents sortis de votre ferme.';
        case 'quality':
            return 'Chaque récolte donne 1 point, 3 en argent, 6 en or. Les cultures longues, de saison ou avec de l’engrais brillent plus souvent.';
        case 'chain':
            return `Une suite complète : ${cfg.list.map(id => low(ITEMS[id].name)).join(', puis ')}. Le plus petit total compte.`;
        case 'exact':
            return 'Finir avec cette somme exacte en caisse. La partie s’arrête dès qu’elle tombe pile.';
        case 'happy':
            return `Chaque client donne jusqu’à 5 cœurs, un de moins par tranche d’attente. Ils demandent : ${L.join(', ')}.`;
        case 'zero':
            return 'La valeur vendue, moins ce qui dort encore en grange à la fin.';
        case 'relay':
            return `Un produit par quart de la partie : ${L.join(', puis ')}. Seul le produit du moment compte.`;
        case 'menu':
            return `Un repas de six produits, un de chaque, le plus vite possible : ${cfg.list.map(id => low(ITEMS[id].name)).join(', ')}.`;
        case 'rainbow':
            return 'Une culture rouge, une orange, une jaune, une verte, une violette. La couleur la moins récoltée fait le score.';
        case 'doubles':
            return 'Un pour le premier palier, puis 2, puis 4, puis 8 : chaque palier demande le double du précédent.';
        case 'ripe':
            return 'Le plus de cultures différentes mûres au même moment. Attendez avant de récolter.';
        case 'streak':
            return 'La plus longue série de récoltes sans laisser une parcelle vide trop longtemps.';
        case 'flock':
            return 'Le nombre de bêtes au pré à la fin. Chacune coûte plus cher que la précédente.';
        case 'deal':
            return 'La meilleure vente en une seule fois : un gros tas vaut mieux que dix petits.';
        case 'taps':
            return 'Avec le moins d’appuis possible. La partie s’arrête dès que le compte y est.';
        case 'frugal':
            return 'Avec le moins de graines semées. La partie s’arrête dès que le compte y est.';
        case 'secret':
            return `Un de ces trois buts sera le bon, et il se montre à mi-temps : ${cfg.trio.map(g => (g === 'most' ? `le plus de ${L[0]}` : low(JOUR_GOALS.find(x => x.id === g).name))).join(', ')}.`;
        case 'harvest':
            return 'Le nombre de récoltes, au champ et au verger. Ce qui pousse importe peu.';
        case 'cooks':
            return 'Le nombre de lots sortis de l’atelier, quelle que soit la recette.';
        case 'reserve':
            return 'La valeur de ce qui dort en grange à la fin. Ce qui est vendu ne compte plus.';
        case 'piles':
            return 'Cinq produits en grange à la fin : le plus petit des cinq tas fait le score.';
        case 'thrift':
            return 'Le plus bas de la caisse après la mi-temps. Chaque achat tardif se paie.';
        case 'wave':
            return `Seul votre meilleur quart de partie compte, en ${L[0]}.`;
        case 'steady':
            return `Des ${L[0]} à chaque quart : le plus faible des trois derniers fait le score.`;
        case 'sellers':
            return 'Le nombre de produits vendus au marché, au prix que vous voulez.';
        case 'stages':
            return 'De petits buts s’enchaînent. Chacun laisse des pièces et de l’élan, et un avantage tous les cinq.';
        case 'sweeps':
            return 'Un coup de faux : au moins huit parcelles récoltées d’un seul geste.';
        case 'five':
            return 'Votre meilleure vente de cinq produits différents, additionnées.';
        case 'feast':
            return 'Le nombre de plats différents sortis de l’atelier.';
        case 'trades':
            return 'Des récoltes, des ramassages au pré et des lots d’atelier : le plus petit des trois totaux fait le score.';
        case 'purse':
            return 'Avoir cette somme en caisse le plus vite possible. La partie s’arrête dès que le compte y est.';
        case 'raise':
            return 'Une vente compte quand elle rapporte moitié plus que la dernière comptée. Commencez petit.';
        case 'bells':
            return 'La cloche sonne huit fois : chaque parcelle et chaque arbre mûrs à ce moment-là donnent un point.';
        case 'bingo':
            return 'Neuf produits à faire : 1 point par case, 3 par ligne complète.';
    }
    return '';
}
