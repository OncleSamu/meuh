// La ferme d'un jour : le code, la ferme qu'il décrit, les mariages impossibles et le robot qui la joue avant vous.
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { dateKey, pluralFr } from '../core/format.js';
import { today } from '../core/clock.js';
import { weekKey } from './events.js';
import {
    JOUR,
    JOUR_BEASTS,
    JOUR_BOOSTS,
    JOUR_CROPS,
    JOUR_DAILY,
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
import {
    jourRng,
    newJour,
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
} from './jour.js';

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
    let n = 0n;
    for (const [k, b] of FIELDS) n = (n << BigInt(b)) | BigInt(f[k]);
    n = ((n ^ mask(f.seed)) << 16n) | BigInt(f.seed);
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
    for (const [k, b] of [...FIELDS].reverse()) {
        f[k] = Number(n & ((1n << BigInt(b)) - 1n));
        n >>= BigInt(b);
    }
    if (f.v !== JOUR.version) return { why: 'Ce code vient d’une autre version du jeu : ses recettes ont changé.' };
    const ok =
        JOUR_DURATIONS[f.dur] &&
        JOUR_GOALS[f.goal] &&
        JOUR_PRODUCTS[f.prod] &&
        JOUR_TERRAINS[f.terrain] &&
        JOUR_STARTS[f.start] &&
        JOUR_WEATHERS[f.weather] &&
        JOUR_BOOSTS[f.boost];
    if (!ok || [f.r1, f.r2, f.r3].some(r => r > JOUR_RULES.length)) return { why: 'Ce code ne correspond à aucune ferme.' };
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
    const easy = JOUR_PRODUCTS.filter(id => {
        const n = jourNeeds(id);
        return (
            fits(id, T, D, 5) &&
            n.trees.every(t => trees.includes(t)) &&
            !(has('noMach') && n.machines.length) &&
            !(has('noBeast') && n.beasts.length) &&
            n.machines.length <= 2 &&
            !(n.beasts.length && n.machines.length > 1)
        );
    });
    const raw = easy.filter(id => !jourNeeds(id).machines.length && (JOUR_SOURCE[id].kind !== 'crop' || T.gh || ITEMS[id].seasons.includes(season)));
    let list = goal === 'fortune' || goal === 'variety' || goal === 'quality' ? [] : [prod],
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
    if (goal === 'orders') list = [prod, ...others(4, raw)];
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
    const need = merge(list);
    const beasts = need.beasts.length
        ? need.beasts
        : draw(
              rnd,
              JOUR_BEASTS.filter(a => a.time <= (D.sec * D.speed) / 6),
              2,
          ).map(a => a.id);
    const E = JOUR_EVENTS.filter(e => eventFits(e.id, T, rules, need));
    const cfg = {
        code,
        dur: D.id,
        goal,
        prod: list.length ? prod : null,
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
    const cook = Object.values(RECIPES).filter(r => JOUR_SOURCE[r.id] && Object.keys(r.ing).length <= 4);
    const leaves = Object.keys(JOUR_SOURCE).filter(id => JOUR_SOURCE[id].kind !== 'recipe');
    const inGoal = need.steps.filter(id => JOUR_SOURCE[id].kind !== 'recipe' && !list.includes(id));
    cfg.bulk = pick(rnd, inGoal.length ? inGoal : leaves.filter(id => ITEMS[id].sell <= 60));
    for (const r of draw(
        rnd,
        cook.filter(r => ITEMS[r.id].sell <= 900),
        20,
    ))
        cfg.mess.push(pick(rnd, Object.keys(r.ing)));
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
    if (D.events) {
        const part = D.sec / D.events;
        cfg.events = draw(rnd, E, D.events).map((e, k) => ({ id: e.id, at: Math.round(part * (k + 0.2 + rnd() * 0.55)) }));
        [cfg.event, cfg.eventAt] = [cfg.events[0].id, cfg.events[0].at];
    }
    if (D.days) {
        const ok = JOUR_DAILY.filter(id => !rules.includes(id) && !jourWhyNot({ ...cfg, rules: [...rules, id] }));
        cfg.daily = draw(rnd, ok, D.days);
    }
    return cfg;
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
const eventFits = (id, T, rules, need) => {
    if (['shower', 'dry', 'frost'].includes(id)) return !!T.plots && !T.gh;
    if (['thieves', 'wings', 'chest'].includes(id)) return !!T.plots;
    if (id === 'broken') return need.machines.length > 0;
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
    if (cfg.daily && cfg.daily.length < 2) return 'pas assez de contraintes pour changer chaque jour';
    if (new Set(cfg.rules).size !== cfg.rules.length) return 'la même contrainte deux fois';
    if (cfg.list.some(id => !id || !fits(id, T, D))) return 'un produit impossible sur ce terrain';
    if (cfg.goal === 'chain' && cfg.list.length < 3) return 'une suite trop courte';
    if (['basket', 'two'].includes(cfg.goal) && cfg.list.length < { basket: 3, two: 2 }[cfg.goal]) return 'pas assez de produits';
    if (cfg.goal === 'orders' && cfg.list.length < 4) return 'pas assez de produits';
    if (cfg.goal === 'bingo' && new Set(cfg.list).size < 9) return 'pas assez de produits';
    if (cfg.goal === 'bingo' && D.sec > 14400) return 'une grille trop vite remplie';
    if (cfg.goal === 'variety' && !T.plots) return 'un verger ne donne que quatre fruits';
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
    if (has('late') && ['fortune', 'race', 'bingo', 'variety'].includes(cfg.goal)) return 'un but qui compte du début à la fin';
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
    // la neige ne tombe pas l'été, la canicule n'arrive pas l'hiver
    if (cfg.weather === 'snow' && cfg.season !== 'hiver') return 'pas de neige en cette saison';
    if (cfg.weather === 'heat' && cfg.season !== 'ete') return 'pas de canicule en cette saison';
    return null;
}

// ---------------- le robot ----------------
// il joue la ferme sans se presser : environ 100 tours, quelques gestes par tour
export function jourRobot(cfg, wide = 2) {
    const R = newJour(cfg);
    R.wide = wide;
    const D = JOUR_DURATIONS.find(d => d.id === cfg.dur);
    // les longues durées se jouent en quelques visites : le robot ne reste pas devant l'écran
    const step = D.step || 1,
        turn = D.turns ? Math.round(D.sec / D.turns / step) * step : Math.max(3, Math.round(D.sec / 100));
    const reach = [...jourReach(R)];
    while (!R.done) {
        if (R.t % turn === 0) robotTurn(R, reach);
        jourStep(R, step);
    }
    return { score: jourScore(R), at: R.doneAt, R };
}
// ce qu'il veut faire : des produits et leur poids
function wants(R, reach) {
    const c = R.cfg,
        m = id => R.made[id] || 0;
    if (c.goal === 'most' || c.goal === 'race') return { [c.prod]: 1 };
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
function robotTurn(R, reach) {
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
    if (R.plots.some(p => p.ready) || R.trees.some(x => x.ready)) {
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
    // cuisiner, du plus abouti au plus simple
    const steps = Object.keys(ask)
        .filter(id => JOUR_SOURCE[id].kind === 'recipe')
        .sort((a, b) => jourNeeds(b).steps.length - jourNeeds(a).steps.length);
    let cooks = 0;
    for (const id of steps) {
        const k = R.machs.findIndex(m => m.type === JOUR_SOURCE[id].machine);
        if (k < 0) continue;
        const enough = (w[id] ? 1e9 : ask[id] * 3) - (R.stock[id] || 0);
        const most = D(R).turns ? jourSlots(R) : 4;
        for (let n = 0; n < Math.min(most, enough) && cooks < most * 2 && R.machs[k].q.length < jourSlots(R) && jourCanCook(R, id); n++, cooks++)
            if (!jourCook(R, k, id)) break;
    }
    // vendre le surplus
    if (jourCanSell(R)) {
        const poor = R.money < 150 || R.cfg.goal === 'fortune' || jourStock(R) > jourRoom(R) * 0.6;
        if (poor)
            Object.keys(R.stock)
                .filter(id => R.stock[id] > 0 && ITEMS[id].sell && JOUR_SOURCE[id])
                .map(id => {
                    const used = steps.some(x => JOUR_SOURCE[x].ing[id]);
                    return [
                        id,
                        used
                            ? R.stock[id] - Math.ceil(jourRoom(R) < 100 ? 12 : 30)
                            : R.cfg.goal === 'orders' && R.cfg.list.includes(id)
                              ? R.stock[id] - 6
                              : R.stock[id],
                    ];
                })
                .filter(x => x[1] > 0)
                .sort((a, b) => b[1] * jourSellPrice(R, b[0]) - a[1] * jourSellPrice(R, a[0]))
                .slice(0, 3)
                .forEach(([id, n]) => jourSell(R, id, n));
    }
    // semer ce qui manque le plus
    const left = (R.dur - R.t) * D(R).speed;
    let free = R.plots.map((p, i) => i).filter(i => jourPlotOpen(R, i) && !R.plots[i].id && !R.plots[i].wild && !R.plots[i].rest);
    const kinds = Object.keys(ask).filter(id => JOUR_SOURCE[id].kind === 'crop' && JOUR_SOURCE[id].time < left);
    const pool = kinds.length ? kinds : R.cfg.crops.filter(id => JOUR_SOURCE[id].time < left);
    if (free.length && R.mystery) {
        R.sel = '?';
        jourSowAll(R) || free.slice(0, 8).forEach(i => jourTap(R, i));
        free = [];
    }
    for (let k = 0; k < 4 && free.length && pool.length; k++) {
        const lack = id => (ask[id] || 1) / ((R.stock[id] || 0) + 1 + JOUR.yield * R.plots.filter(p => p.id === id).length);
        const id = pool.filter(x => R.seeds[x] > 0 || (R.money >= jourSeedPrice(R, x) && !jourHas(R, 'noBuy'))).sort((a, b) => lack(b) - lack(a))[0];
        if (!id) break;
        R.sel = id;
        const some = kinds.length < 2 && !noAll ? 0 : Math.ceil(free.length / Math.max(1, Math.min(4, pool.length) - k));
        if (!some) jourSowAll(R);
        else free.slice(0, noAll ? Math.min(6, some) : some).forEach(i => jourTap(R, i));
        free = free.filter(i => !R.plots[i].id);
    }
    if (R.plots.some(p => p.id && !p.wet && !p.ready))
        lots(R.plots.length, i => R.plots[i].id && !R.plots[i].wet && !R.plots[i].ready && jourTap(R, i), jourWaterAll, 10);
    if (R.beasts.some(b => !b.fed && !b.ready)) lots(R.beasts.length, k => !R.beasts[k].fed && !R.beasts[k].ready && jourBeast(R, k), jourFeedAll);
}

// ---------------- tirer une ferme ----------------
const LEAST = { most: 6, race: 6, basket: 3, two: 5, chain: 4, fortune: 800, orders: 5, variety: 6, quality: 20, bingo: 7 };
// une ferme jouable au hasard : { code, cfg, robot }. rnd vient du téléphone, tout le reste vient du code
export function jourRandom(dur, level, rnd = Math.random) {
    const d = JOUR_DURATIONS.findIndex(x => x.id === dur),
        int = n => Math.floor(rnd() * n);
    // le but et le terrain d'abord, à chances égales ; s'ils ne se marient pas, on en tire deux autres
    let goal, terrain, prods;
    for (let k = 0; k < 4000; k++) {
        if (k % 250 === 0) {
            goal = int(JOUR_GOALS.length);
            terrain = int(JOUR_TERRAINS.length);
            prods = JOUR_PRODUCTS.map((id, i) => i).filter(i => fits(JOUR_PRODUCTS[i], JOUR_TERRAINS[terrain], JOUR_DURATIONS[d]));
        }
        const rules = draw(
            rnd,
            JOUR_RULES.map((_, i) => i + 1),
            level,
        );
        const f = {
            v: JOUR.version,
            dur: d,
            goal,
            prod: pick(rnd, prods),
            terrain,
            start: int(JOUR_STARTS.length),
            season: int(4),
            weather: int(JOUR_WEATHERS.length),
            r1: rules[0] || 0,
            r2: rules[1] || 0,
            r3: rules[2] || 0,
            boost: int(JOUR_BOOSTS.length),
            seed: int(65536),
        };
        const cfg = jourCfg(f, '');
        if (jourWhyNot(cfg)) continue;
        const robot = jourPrepare(cfg);
        if (!robot) continue;
        cfg.code = jourEncode(f);
        return { code: cfg.code, cfg, robot };
    }
    return null;
}
// le robot fixe les médailles, et la quantité à atteindre pour la course. Renvoie 0 si la ferme ne donne rien
export function jourPrepare(cfg) {
    if (cfg.goal === 'race') {
        cfg.n = 1e9;
        const { score } = jourRobot(cfg);
        if (score < LEAST.race) return 0;
        const n = score * 0.6;
        cfg.n = n > 30 ? Math.round(n / 5) * 5 : Math.max(2, Math.round(n));
        return jourRobot(cfg).at;
    }
    // la fortune et la qualité se gagnent de plusieurs façons : il garde la meilleure de trois
    const ways = ['fortune', 'quality'].includes(cfg.goal) ? [1, 2, 5] : [2];
    const score = Math.max(...ways.map(n => jourRobot(cfg, n).score));
    return score < LEAST[cfg.goal] ? 0 : score;
}
// ---------------- les fermes du jour et de la semaine ----------------
// tirées de la date : les mêmes pour tout le monde
const drawn = {};
export const jourTodayKey = kind => `${kind}:${kind === 'week' ? weekKey() : dateKey(today())}`;
export function jourToday(kind) {
    const key = jourTodayKey(kind);
    if (drawn[key]) return drawn[key];
    let h = 5381;
    for (const ch of key) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
    const rnd = jourRng(h),
        dur = pick(rnd, JOUR.today.find(x => x.id === kind).durs);
    const x = jourRandom(dur, 1 + Math.floor(rnd() * 3), rnd);
    return (drawn[key] = { ...x, day: key });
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
const counted = id => low(pluralFr(ITEMS[id].name));
export const jourPlural = id => low(MASS.test(ITEMS[id].name) ? ITEMS[id].name : pluralFr(ITEMS[id].name));
// « Le plus de pains », « La course : 20 omelettes »
export function jourTitle(cfg) {
    const P = cfg.prod && jourPlural(cfg.prod);
    const de = P && (/^[aeiouyéèêàâîôûœh]/i.test(P) ? 'd’' : 'de ');
    switch (cfg.goal) {
        case 'most':
            return `Le plus ${de}${P}`;
        case 'race':
            return `La course : ${cfg.n} ${counted(cfg.prod)}`;
        case 'two':
            return `Deux plateaux : ${cfg.list.map(jourPlural).join(' et ')}`;
        default:
            return JOUR_GOALS.find(g => g.id === cfg.goal).name;
    }
}
export function jourGoalText(cfg) {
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
        case 'bingo':
            return 'Neuf produits à faire : 1 point par case, 3 par ligne complète.';
    }
    return '';
}
