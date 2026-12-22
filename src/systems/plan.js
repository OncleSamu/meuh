// 1.133 : le plan de production. On choisit un plat (ou plusieurs avec le Tableau d'intendance du domaine,
// une bière maison, ou toute une commande en un clic) : le jeu calcule toute la chaîne (stock déduit),
// lance les étapes intermédiaires sur les machines libres, ramasse ce qu'elles font, et lance les produits finaux
// (ou les brassins en cuve) dès que leurs ingrédients sont prêts. Les produits bruts sont seulement signalés.
import { state, lvOk } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { toast, sfx, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { RECIPES, MACHINES } from '../data/machines.js';
import { PROJECTS, VILLAGERS, RIVALS } from '../data/village.js';
import { CONTRACT_LVL } from '../data/commerce.js';
import { recipeUnlocked, recipeTime, hasMachine, queueQuiet, collectMachine } from './workshop.js';
import { machineSlots } from './home.js';
import { planCap } from './estate.js';
import { brewOpen, ciderOpen, meadOpen, sakeOpen, beerOf, brewCost, brewTime, ingHave, ingBase, recipeOf, startBrew, vatReady, collectVat, ensureBrew, vatCount } from './brewery.js';
import { perfumeOpen, perfumeOf, perfumeCost, perfumeNoteHave, startPerfume, perfumeVatReady, bottlePerfume, ensurePerfume, perfumeVatCount } from './perfume.js';
import { confOpen, confOf, confCost, confIngHave, startConfById, collectConfKettle, ensureConf, confKettleCount } from './confiserie.js';
import {
    epicerieOpen,
    epicerieOf,
    epicerieBaseDef,
    epicerieCost,
    epicerieIngHave,
    startEpicerieById,
    collectEpicerieJar,
    epicerieJarReady,
    ensureEpicerie,
    epicerieJarCount,
} from './epicerie.js';
import { EPICERIE_KINDS } from '../data/epicerie.js';
import { projectOpen, projectDone, givenOf, storyOk } from './story.js';
import { isOpen } from './orders.js';
import { cargoHere } from './cargo.js';
import { armandHere, armandSlots, armandOrder, armandTalking, armandOff } from './armand.js';
import { nmarketOpen } from './nmarket.js';
import { specialOf } from './neighborspecial.js';
import { mamieInfo, mamieMade, mamieStock } from './mamie.js';
import { allPlots, plantSeed } from './farm.js';
import { slotsOf as orchardSlots } from './orchard.js';
import { islandOpen, islandCropOk, islandPlots, plantIsland } from './island.js';
import { oasisOpen, oasisCropOk, oasisPlots, plantOasis } from './oasis.js';
import { nordOpen, nordCropOk, nordPlots, plantNord, stoveAt } from './nord.js';
import { asieOpen, asieCropOk, asiePlots, plantAsie, canalAt } from './asie.js';

export const PLAN_QTYS = [1, 5, 10, 25, 50];
export const PLAN_MAX = 200;
export const PLAN_DEPTH = 8;
export const planOf = () => state.plan || null;
// les recettes qu'on peut mettre en plan : ouvertes, faites sur une machine qu'on possède
export const plannable = id => !!RECIPES[id] && recipeUnlocked(id) && hasMachine(RECIPES[id].machine);
// une boisson maison (bière, cidre, hydromel ou saké) non vieillie qu'on peut mettre en plan
export const brewPlannable = bid => {
    if (!brewOpen()) return false;
    const b = beerOf(bid);
    if (!b || b.aged || !b.ings || !b.ings.length) return false;
    if (b.mead && !meadOpen()) return false;
    if (b.cider && !ciderOpen()) return false;
    if (b.sake && !sakeOpen()) return false;
    return true;
};
// 1.186 → 1.189 : Parfums, Confiseries et Épicerie fine maison planifiables
export const perfumePlannable = pid => perfumeOpen() && !!perfumeOf(pid);
export const confPlannable = cid => confOpen() && !!confOf(cid);
export const epiceriePlannable = eid => epicerieOpen() && !!epicerieOf(eid);
const outQty = id => (RECIPES[id] && RECIPES[id].outQty) || 1;
const slotsOf = type => state.machines.filter(m => m.type === type).length * Math.max(1, Math.min(2, machineSlots(type)));

// normalise un plan (ancien format plat unique ou nouveau format multi-produits / bière / parfum / confiserie / épicerie) en liste d'entrées
export function planEntries(p = planOf()) {
    if (!p) return [];
    if (Array.isArray(p.items) && p.items.length) return p.items;
    return [p];
}
const isBeerEntry = e => e && e.kind === 'beer';
const isPerfumeEntry = e => e && e.kind === 'perfume';
const isConfEntry = e => e && e.kind === 'conf';
const isEpicerieEntry = e => e && e.kind === 'epicerie';
const isCustomEntry = e => isBeerEntry(e) || isPerfumeEntry(e) || isConfEntry(e) || isEpicerieEntry(e);
const beerCostOf = bid => {
    const b = beerOf(bid);
    return b ? brewCost(b.malt, b.hop, b.ings) : {};
};
const perfumeCostOf = pid => {
    const p = perfumeOf(pid);
    return p ? perfumeCost(p.head, p.heart, p.base, p.conc || 'fraiche') : {};
};
const confCostOf = cid => {
    const c = confOf(cid);
    return c ? confCost(c.base, c.ings || []) : {};
};
const epicerieCostOf = eid => {
    const ep = epicerieOf(eid);
    if (!ep) return {};
    const base = epicerieBaseDef(ep.kind, ep.base);
    return base ? epicerieCost(base, ep.ings || []).items : {};
};
const epicerieCoinsOf = eid => {
    const ep = epicerieOf(eid);
    if (!ep) return 0;
    const base = epicerieBaseDef(ep.kind, ep.base);
    return (base && base.coins) || 0;
};
// résumé sûr pour l'interface et le récapitulatif d'absence (plat unique, bière, parfum, confiserie, épicerie, ou commande multi-produits)
export function planInfo(p = planOf()) {
    if (!p) return null;
    const list = planEntries(p);
    if (p.label) return { icon: ['ui', 'loop'], title: p.label, multi: list.length > 1 || isCustomEntry(list[0]) };
    if (list.length === 1) {
        const e = list[0];
        if (isBeerEntry(e)) {
            const b = beerOf(e.bid);
            const fallback = b && b.sake ? 'saké maison' : b && b.cider ? 'cidre maison' : b && b.mead ? 'hydromel maison' : 'bière maison';
            return {
                icon: ['ui', 'beer'],
                title: `${e.n} brassin${e.n > 1 ? 's' : ''} · ${b ? b.name : fallback}`,
                multi: false,
                beer: b || null,
            };
        }
        if (isPerfumeEntry(e)) {
            const pf = perfumeOf(e.pid);
            return {
                icon: ['ui', 'perfume'],
                title: `${e.n} macération${e.n > 1 ? 's' : ''} · ${pf ? pf.name : 'parfum maison'}`,
                multi: false,
            };
        }
        if (isConfEntry(e)) {
            const cf = confOf(e.cid);
            return {
                icon: ['ui', 'confiserie'],
                title: `${e.n} chaudron${e.n > 1 ? 's' : ''} · ${cf ? cf.name : 'confiserie maison'}`,
                multi: false,
            };
        }
        if (isEpicerieEntry(e)) {
            const ep = epicerieOf(e.eid);
            return {
                icon: ['ui', 'epicerie'],
                title: `${e.n} ${e.n > 1 ? 'bocaux' : 'bocal'} · ${ep ? ep.name : 'épicerie fine'}`,
                multi: false,
            };
        }
        const name = ITEMS[e.id] ? ITEMS[e.id].name.toLowerCase() : e.id;
        return { icon: ['item', e.id], title: `${e.n} ${name}`, multi: false };
    }
    return { icon: ['ui', 'loop'], title: `Plan · ${list.length} produits`, multi: true };
}

// ce qui est en route sur les machines (en file ou prêt à ramasser)
export function coming(id) {
    let n = 0;
    for (const m of state.machines) {
        for (const q of m.queue) if (q === id) n += outQty(id);
        if (m.out && m.out[id]) n += m.out[id] * outQty(id);
    }
    return n;
}

// l'arbre d'un produit pour une quantité, stock et production en cours déduits
// noeud : { id, need, have, make (lancements à faire), raw, blocked, kids }
export function planTree(id, qty, pool = {}, depth = 0) {
    const avail = id in pool ? pool[id] : (ITEMS[id] ? (state.inventory[id] || 0) + coming(id) : ingHave(id));
    const have = Math.min(avail, qty);
    pool[id] = avail - have;
    const rest = qty - have;
    const r = RECIPES[id];
    const node = { id, need: qty, have, make: 0, raw: !r, blocked: null, kids: [] };
    if (!rest) return node;
    if (!r) return { ...node, missing: rest };
    if (!recipeUnlocked(id)) node.blocked = 'recipe';
    else if (!hasMachine(r.machine)) node.blocked = 'machine';
    node.make = Math.ceil(rest / outQty(id));
    if (depth < PLAN_DEPTH) node.kids = Object.entries(r.ing).map(([k, n]) => planTree(k, n * node.make, pool, depth + 1));
    return node;
}
// l'arbre d'un plat unique (ce qui reste à lancer)
export function rootFor(id, left) {
    const r = RECIPES[id];
    const root = { id, need: left, have: 0, make: left, raw: false, blocked: null, kids: [] };
    const pool = {};
    root.kids = Object.entries(r.ing).map(([k, n]) => planTree(k, n * left, pool, 1));
    return root;
}
// l'arbre unifié pour une liste d'entrées (plats, bières, parfums, confiseries) avec déduplication du stock partagé
export function treeForEntries(entries, extraRaws = []) {
    const pool = {};
    const kids = [];
    const targets = [];
    for (const e of entries) {
        const left = Math.max(0, (e.n || 0) - (e.queued || 0));
        if (!left) continue;
        if (isBeerEntry(e)) {
            const b = beerOf(e.bid);
            if (!b) continue;
            const cost = brewCost(b.malt, b.hop, b.ings);
            const ekids = Object.entries(cost).map(([k, q]) => planTree(k, q * left, pool, 1));
            kids.push(...ekids);
            targets.push({ kind: 'beer', bid: e.bid, make: left });
        } else if (isPerfumeEntry(e)) {
            const pf = perfumeOf(e.pid);
            if (!pf) continue;
            const cost = perfumeCostOf(e.pid);
            const ekids = Object.entries(cost).map(([k, q]) => planTree(k, q * left, pool, 1));
            kids.push(...ekids);
            targets.push({ kind: 'perfume', pid: e.pid, make: left });
        } else if (isConfEntry(e)) {
            const cf = confOf(e.cid);
            if (!cf) continue;
            const cost = confCostOf(e.cid);
            const ekids = Object.entries(cost).map(([k, q]) => planTree(k, q * left, pool, 1));
            kids.push(...ekids);
            targets.push({ kind: 'conf', cid: e.cid, make: left });
        } else if (isEpicerieEntry(e)) {
            const ep = epicerieOf(e.eid);
            if (!ep) continue;
            const cost = epicerieCostOf(e.eid);
            const ekids = Object.entries(cost).map(([k, q]) => planTree(k, q * left, pool, 1));
            kids.push(...ekids);
            targets.push({ kind: 'epicerie', eid: e.eid, make: left });
        } else if (RECIPES[e.id]) {
            const r = RECIPES[e.id];
            const ekids = Object.entries(r.ing).map(([k, q]) => planTree(k, q * left, pool, 1));
            kids.push(...ekids);
            targets.push({ kind: 'recipe', id: e.id, make: left });
        }
    }
    for (const x of extraRaws || []) {
        const miss = Math.max(0, x.n - (state.inventory[x.id] || 0));
        if (miss > 0) kids.push({ id: x.id, need: x.n, have: x.n - miss, make: 0, raw: true, missing: miss, blocked: null, kids: [] });
    }
    return { multi: true, targets, kids };
}
export function planNow() {
    const p = planOf();
    if (!p) return null;
    const list = planEntries(p);
    if (list.length === 1 && !isCustomEntry(list[0]) && !(p.raws && p.raws.length)) return rootFor(list[0].id, list[0].n - list[0].queued);
    return treeForEntries(list, p.raws);
}
// avant de lancer : ce que coûterait un plat, une bière, un parfum, une confiserie, une épicerie fine, ou une liste d'entrées
export const prodPreview = (id, n) => planSummary(rootFor(id, n));
export const beerPreview = (bid, n) => planSummary(treeForEntries([{ kind: 'beer', bid, n, queued: 0 }]));
export const perfumePlanPreview = (pid, n) => planSummary(treeForEntries([{ kind: 'perfume', pid, n, queued: 0 }]));
export const confPlanPreview = (cid, n) => planSummary(treeForEntries([{ kind: 'conf', cid, n, queued: 0 }]));
export const epiceriePlanPreview = (eid, n) => planSummary(treeForEntries([{ kind: 'epicerie', eid, n, queued: 0 }]));
export const prodMultiPreview = (entries, extraRaws = []) => planSummary(treeForEntries(entries, extraRaws));

const walk = (node, fn) => {
    fn(node);
    node.kids.forEach(k => walk(k, fn));
};
// la liste à plat : les étapes à lancer (par machine) et les produits bruts qui manquent
export function planSummary(tree = planNow()) {
    const steps = {},
        raws = {},
        blocked = [];
    if (!tree) return { steps: [], raws: [], blocked, time: 0 };
    tree.kids.forEach(k =>
        walk(k, x => {
            if (x.raw && x.missing) raws[x.id] = (raws[x.id] || 0) + x.missing;
            else if (!x.raw && x.make) {
                steps[x.id] = (steps[x.id] || 0) + x.make;
                if (x.blocked && !blocked.some(b => b.id === x.id)) blocked.push(x);
            }
        }),
    );
    const list = Object.entries(steps).map(([id, n]) => ({ id, n, machine: RECIPES[id].machine }));
    // une estimation : le temps de la machine la plus chargée, plus les produits finaux (ou cuves/chaudrons/bocaux)
    const load = {};
    list.forEach(s => (load[s.machine] = (load[s.machine] || 0) + (recipeTime(s.id) * s.n) / Math.max(1, slotsOf(s.machine))));
    let finTime = 0;
    if (tree.multi) {
        const finLoad = {};
        let vatTime = 0;
        let perfTime = 0;
        let confTime = 0;
        let epTime = 0;
        for (const t of tree.targets) {
            if (t.kind === 'beer') {
                const b = beerOf(t.bid);
                if (b) vatTime += (brewTime(b.ings, b.malt) * t.make) / Math.max(1, vatCount());
            } else if (t.kind === 'perfume') {
                perfTime += (3600 * t.make) / Math.max(1, perfumeVatCount());
            } else if (t.kind === 'conf') {
                confTime += (420 * t.make) / Math.max(1, confKettleCount());
            } else if (t.kind === 'epicerie') {
                const ep = epicerieOf(t.eid);
                const sec = ep && EPICERIE_KINDS[ep.kind] ? EPICERIE_KINDS[ep.kind].time / 1000 : 360;
                epTime += (sec * t.make) / Math.max(1, epicerieJarCount());
            } else {
                const fin = RECIPES[t.id];
                if (fin) finLoad[fin.machine] = (finLoad[fin.machine] || 0) + (recipeTime(t.id) * t.make) / Math.max(1, slotsOf(fin.machine));
            }
        }
        finTime = Math.max(vatTime, perfTime, confTime, epTime, 0, ...Object.values(finLoad));
    } else if (tree.id && RECIPES[tree.id]) {
        const fin = RECIPES[tree.id];
        finTime = (recipeTime(tree.id) * tree.make) / Math.max(1, slotsOf(fin.machine));
    }
    const time = Math.max(0, ...Object.values(load)) + finTime;
    return { steps: list, raws: Object.entries(raws).map(([id, n]) => ({ id, n })), blocked, time };
}

// ce que le plan garde de côté (pour qu'il ne parte pas au marché) ; calculé au plus une fois par demi-seconde
let resCache = null;
export function planReserve(id) {
    const p = planOf();
    if (!p) return 0;
    if (!resCache || resCache.p !== p || resCache.q !== p.queued || now() - resCache.t > 500) {
        const map = {};
        const t = planNow();
        if (t) {
            t.kids.forEach(k =>
                walk(k, x => {
                    const key = ITEMS[x.id] ? x.id : ingBase(x.id);
                    if (key) map[key] = (map[key] || 0) + x.have;
                }),
            );
        }
        resCache = { p, q: p.queued, t: now(), map };
    }
    return resCache.map[id] || 0;
}

// ---------------- les gestes ----------------
export function startPlan(id, n) {
    if (!plannable(id) || !(n > 0)) return false;
    state.plan = { id, n: Math.min(PLAN_MAX, Math.round(n)), queued: 0, at: now() };
    resCache = null;
    sfx('click');
    planTick(true);
    return true;
}
export function startBeerPlan(bid, n) {
    if (!brewPlannable(bid) || !(n > 0)) return false;
    const qty = Math.min(PLAN_MAX, Math.round(n));
    state.plan = {
        id: 'beer:' + bid,
        n: qty,
        queued: 0,
        at: now(),
        items: [{ kind: 'beer', bid, n: qty, queued: 0 }],
    };
    resCache = null;
    sfx('click');
    planTick(true);
    return true;
}
export function startPerfumePlan(pid, n) {
    if (!perfumePlannable(pid) || !(n > 0)) return false;
    const qty = Math.min(PLAN_MAX, Math.round(n));
    state.plan = {
        id: 'perfume:' + pid,
        n: qty,
        queued: 0,
        at: now(),
        items: [{ kind: 'perfume', pid, n: qty, queued: 0 }],
    };
    resCache = null;
    sfx('click');
    planTick(true);
    return true;
}
export function startConfPlan(cid, n) {
    if (!confPlannable(cid) || !(n > 0)) return false;
    const qty = Math.min(PLAN_MAX, Math.round(n));
    state.plan = {
        id: 'conf:' + cid,
        n: qty,
        queued: 0,
        at: now(),
        items: [{ kind: 'conf', cid, n: qty, queued: 0 }],
    };
    resCache = null;
    sfx('click');
    planTick(true);
    return true;
}
export function startEpiceriePlan(eid, n) {
    if (!epiceriePlannable(eid) || !(n > 0)) return false;
    const qty = Math.min(PLAN_MAX, Math.round(n));
    state.plan = {
        id: 'epicerie:' + eid,
        n: qty,
        queued: 0,
        at: now(),
        items: [{ kind: 'epicerie', eid, n: qty, queued: 0 }],
    };
    resCache = null;
    sfx('click');
    planTick(true);
    return true;
}
// lance un plan multi-produits (plats, bières, parfums, confiseries, épicerie fine) ; hors commande, limité par le Tableau d'intendance du domaine
export function startMultiPlan(entries, opts = {}) {
    if (!Array.isArray(entries) || !entries.length) return false;
    const merged = [];
    for (const raw of entries) {
        const qty = Math.min(PLAN_MAX, Math.round(raw.n || 0));
        if (!(qty > 0)) continue;
        if (raw.kind === 'beer' || raw.bid) {
            const bid = raw.bid || raw.id;
            if (!brewPlannable(bid)) continue;
            const prev = merged.find(x => x.kind === 'beer' && x.bid === bid);
            if (prev) prev.n = Math.min(PLAN_MAX, prev.n + qty);
            else merged.push({ kind: 'beer', bid, n: qty, queued: 0 });
        } else if (raw.kind === 'perfume' || raw.pid) {
            const pid = raw.pid || raw.id;
            if (!perfumePlannable(pid)) continue;
            const prev = merged.find(x => x.kind === 'perfume' && x.pid === pid);
            if (prev) prev.n = Math.min(PLAN_MAX, prev.n + qty);
            else merged.push({ kind: 'perfume', pid, n: qty, queued: 0 });
        } else if (raw.kind === 'conf' || raw.cid) {
            const cid = raw.cid || raw.id;
            if (!confPlannable(cid)) continue;
            const prev = merged.find(x => x.kind === 'conf' && x.cid === cid);
            if (prev) prev.n = Math.min(PLAN_MAX, prev.n + qty);
            else merged.push({ kind: 'conf', cid, n: qty, queued: 0 });
        } else if (raw.kind === 'epicerie' || raw.eid) {
            const eid = raw.eid || raw.id;
            if (!epiceriePlannable(eid)) continue;
            const prev = merged.find(x => x.kind === 'epicerie' && x.eid === eid);
            if (prev) prev.n = Math.min(PLAN_MAX, prev.n + qty);
            else merged.push({ kind: 'epicerie', eid, n: qty, queued: 0 });
        } else {
            if (!plannable(raw.id)) continue;
            const prev = merged.find(x => x.kind === 'recipe' && x.id === raw.id);
            if (prev) prev.n = Math.min(PLAN_MAX, prev.n + qty);
            else merged.push({ kind: 'recipe', id: raw.id, n: qty, queued: 0 });
        }
    }
    if (!merged.length) return false;
    const cap = opts.order ? merged.length : planCap();
    const items = merged.slice(0, cap);
    if (items.length === 1 && items[0].kind === 'recipe' && !opts.label && !(opts.raws && opts.raws.length)) {
        return startPlan(items[0].id, items[0].n);
    }
    const first = items[0];
    const total = items.reduce((a, x) => a + x.n, 0);
    state.plan = {
        id:
            first.kind === 'beer'
                ? 'beer:' + first.bid
                : first.kind === 'perfume'
                  ? 'perfume:' + first.pid
                  : first.kind === 'conf'
                    ? 'conf:' + first.cid
                    : first.kind === 'epicerie'
                      ? 'epicerie:' + first.eid
                      : first.id,
        n: total,
        queued: 0,
        at: now(),
        ...(opts.label ? { label: opts.label } : {}),
        ...(opts.raws && opts.raws.length ? { raws: opts.raws.map(r => ({ id: r.id, n: r.n })) } : {}),
        items,
    };
    resCache = null;
    sfx('click');
    planTick(true);
    return true;
}
export function stopPlan() {
    if (!state.plan) return false;
    state.plan = null;
    resCache = null;
    return true;
}

// ---------------- planifier toute une commande en 1 clic ----------------
function buildOrderPlan(label, lines) {
    const need = {};
    for (const x of lines) {
        if (!x || !x.id || !(x.qty > 0)) continue;
        need[x.id] = (need[x.id] || 0) + x.qty;
    }
    const items = [];
    const raws = [];
    const blocked = [];
    for (const [id, qty] of Object.entries(need)) {
        const miss = Math.max(0, qty - (state.inventory[id] || 0));
        if (!miss) continue;
        if (plannable(id)) {
            items.push({ kind: 'recipe', id, n: Math.min(PLAN_MAX, Math.ceil(miss / outQty(id))) });
        } else if (RECIPES[id]) {
            blocked.push({ id, n: miss });
        } else if (ITEMS[id]) {
            raws.push({ id, n: qty });
        }
    }
    return { label, items, raws, blocked };
}
export function orderPlanData(kind, ref) {
    if (kind === 'train') {
        const t = state.truck;
        if (!t || t.status !== 'here') return null;
        return buildOrderPlan(
            'Train de marchandises',
            t.slots.filter(sl => !sl.loaded && !sl.pk && !sl.pf && !sl.cf && !sl.br && !sl.ep && !sl.pt && !sl.dw).map(sl => ({ id: sl.id, qty: sl.qty })),
        );
    }
    if (kind === 'balloon') {
        const b = state.balloon;
        if (!b || b.status !== 'here') return null;
        return buildOrderPlan(
            'Montgolfière',
            (b.items || []).filter(x => !x.pk && !x.pf && !x.cf && !x.br && !x.ep && !x.pt && !x.dw),
        );
    }
    if (kind === 'boat') {
        const b = state.boat;
        if (!b || b.status !== 'here') return null;
        return buildOrderPlan(
            'Bateau de livraison',
            (b.items || []).filter(cr => !cr.loaded && !cr.pk && !cr.pf && !cr.cf && !cr.br && !cr.ep && !cr.pt && !cr.dw),
        );
    }
    if (kind === 'project') {
        const p = PROJECTS[ref];
        if (!p || !projectOpen(ref) || projectDone(ref)) return null;
        const lines = Object.entries(p.need)
            .map(([id, n]) => ({ id, qty: Math.max(0, n - givenOf(ref, id)) }))
            .filter(x => x.qty > 0);
        return buildOrderPlan(`Chantier · ${p.name}`, lines);
    }
    if (kind === 'quest') {
        const q = state.quests && state.quests[ref];
        if (!isOpen(q)) return null;
        const v = VILLAGERS[q.vid];
        return buildOrderPlan(`Commande de ${v ? v.name : 'villageois'}`, (q.items || []).filter(x => ITEMS[x.id]));
    }
    if (kind === 'cargo') {
        const c = state.cargo;
        if (!cargoHere() || !c || c.done || !c.holds || !c.holds.length) return null;
        return buildOrderPlan(
            'Avion-cargo',
            c.holds.filter(h => !h.pk && !h.pf && !h.cf && !h.br && !h.ep && !h.pt && !h.dw && h.got < h.qty).map(h => ({ id: h.id, qty: h.qty - h.got })),
        );
    }
    if (kind === 'armand') {
        if (!armandHere()) return null;
        if (ref !== undefined && ref !== null && ref !== '') {
            const o = armandOrder(+ref);
            if (!o || o.done || armandTalking(o) || armandOff(o) || !ITEMS[o.id]) return null;
            const left = Math.max(0, o.qty - o.got);
            return buildOrderPlan(`Armand · ${ITEMS[o.id].name}`, [{ id: o.id, qty: left }]);
        }
        const lines = [];
        for (let i = 0; i < armandSlots(); i++) {
            const o = armandOrder(i);
            if (o && !o.done && !armandTalking(o) && !armandOff(o) && ITEMS[o.id] && o.got < o.qty) lines.push({ id: o.id, qty: o.qty - o.got });
        }
        return lines.length ? buildOrderPlan('Armand, chef du Grand Hôtel', lines) : null;
    }
    if (kind === 'contract') {
        const c = state.contract;
        if (state.level < CONTRACT_LVL || !c || c.done) return null;
        const left = Math.max(0, c.qty - c.given);
        return buildOrderPlan('Contrat de saison', [{ id: c.item, qty: left }]);
    }
    if (kind === 'neighbor') {
        const k = +ref;
        const n = state.neighbors && state.neighbors[k];
        if (!n || !n.req) return null;
        const r = RIVALS[k];
        return buildOrderPlan(`Voisin · ${r ? r.owner : 'ferme voisine'}`, n.req.items || []);
    }
    if (kind === 'special') {
        const sp = nmarketOpen() ? specialOf() : null;
        if (!sp || sp.done) return null;
        const r = RIVALS[sp.k];
        return buildOrderPlan(`Commande spéciale · ${r ? r.owner : 'voisin'}`, sp.items || []);
    }
    if (kind === 'mamie') {
        const d = mamieInfo();
        if (!d || d.perf) return null;
        const label = `Mamie · ${d.name}`;
        if (d.beer) {
            const bid = d.id.slice(5);
            return brewPlannable(bid) ? { label, items: [{ kind: 'beer', bid, n: 3 }], raws: [], blocked: [] } : { label, items: [], raws: [], blocked: [] };
        }
        if (!plannable(d.id)) return { label, items: [], raws: [], blocked: [{ id: d.id, n: 10 }] };
        const made = mamieMade() + mamieStock();
        const want = made < 50 ? Math.min(25, Math.max(10, 50 - made)) : 10;
        return { label, items: [{ kind: 'recipe', id: d.id, n: Math.min(PLAN_MAX, Math.ceil(want / outQty(d.id))) }], raws: [], blocked: [] };
    }
    return null;
}
export const canPlanOrder = (kind, ref) => {
    const d = orderPlanData(kind, ref);
    return !!(d && d.items.length);
};
export function startOrderPlan(kind, ref) {
    const d = orderPlanData(kind, ref);
    if (!d || !d.items.length) return false;
    const ok = startMultiPlan(d.items, { label: d.label, raws: d.raws, order: true });
    if (ok && view.started) toast(`Plan lancé : ${d.label}`, ['ui', 'loop']);
    return ok;
}

// ---------------- 1.141 : semer directement les cultures manquantes depuis le plan ----------------
export function planSowInfo(id, need = 1) {
    const d = ITEMS[id];
    if (!d || d.type !== 'crop') return null;
    const want = Math.max(1, Math.round(need || 1));
    const seeds = state.seeds[id] || 0;
    const afford = d.exotic ? seeds : seeds + (d.cost > 0 ? Math.floor(state.money / d.cost) : want);
    if (d.asie) {
        if (!asieOpen() || !asieCropOk(d)) return { zone: 'asie', free: 0, count: 0 };
        const sl = orchardSlots('asie');
        const free = asiePlots().filter((p, k) => p && p.open && !p.id && !p.giant && !canalAt(k) && !(sl[k] && sl[k].tree)).length;
        return { zone: 'asie', free, count: Math.min(free, afford, want) };
    }
    if (d.nord) {
        if (!nordOpen() || !nordCropOk(d)) return { zone: 'nord', free: 0, count: 0 };
        const sl = orchardSlots('nord');
        const free = nordPlots().filter((p, k) => p && p.open && !p.id && !stoveAt(k) && !(sl[k] && sl[k].tree)).length;
        return { zone: 'nord', free, count: Math.min(free, afford, want) };
    }
    if (d.oasis) {
        if (!oasisOpen() || !oasisCropOk(d)) return { zone: 'oasis', free: 0, count: 0 };
        const sl = orchardSlots('oasis');
        const free = oasisPlots().filter((p, k) => p && p.open && !p.id && !(sl[k] && sl[k].tree)).length;
        return { zone: 'oasis', free, count: Math.min(free, afford, want) };
    }
    if (d.island) {
        if (!islandOpen() || !islandCropOk(d)) return { zone: 'island', free: 0, count: 0 };
        const free = islandPlots().filter(p => p && p.open && !p.id && !p.giant).length;
        return { zone: 'island', free, count: Math.min(free, afford, want) };
    }
    if (!((lvOk(d) && storyOk(d)) || seeds > 0)) return { zone: 'farm', free: 0, count: 0 };
    const free = allPlots().filter(([p, i]) => p.isUnlocked && !p.itemId && !p.giant && (!d.ghOnly || i >= 1000)).length;
    return { zone: 'farm', free, count: Math.min(free, afford, want) };
}
export function planSow(id, need = 1, at = null) {
    const info = planSowInfo(id, need);
    if (!info || !info.count) return 0;
    const d = ITEMS[id];
    const want = Math.max(1, Math.round(need || 1));
    let n = 0;
    if (info.zone === 'asie') {
        asiePlots().forEach((p, k) => {
            if (n < want && plantAsie(k, id, at, true)) n++;
        });
    } else if (info.zone === 'nord') {
        nordPlots().forEach((p, k) => {
            if (n < want && plantNord(k, id, at, true)) n++;
        });
    } else if (info.zone === 'oasis') {
        oasisPlots().forEach((p, k) => {
            if (n < want && plantOasis(k, id, at, true)) n++;
        });
    } else if (info.zone === 'island') {
        islandPlots().forEach((p, k) => {
            if (n < want && plantIsland(k, id, at, true)) n++;
        });
    } else {
        for (const [p, i] of allPlots()) {
            if (n >= want) break;
            if (!p.isUnlocked || p.itemId || p.giant || (d.ghOnly && i < 1000)) continue;
            if (p.terrain !== 'plowed') p.terrain = 'plowed';
            const res = plantSeed(p, id);
            if (!res) break;
            if (i >= 1000) p.isWatered = true;
            n++;
        }
    }
    if (n) {
        sfx('plant');
        changed(info.zone);
        if (view.started) {
            toast(`${n} parcelle${n > 1 ? 's' : ''} de ${d.name.toLowerCase()} semée${n > 1 ? 's' : ''}`, ['seed', id]);
        }
    }
    return n;
}

// une entrée du plan peut-elle partir maintenant ?
export function entryReady(e) {
    if (!e) return false;
    const left = (e.n || 0) - (e.queued || 0);
    if (left <= 0) return true;
    if (isBeerEntry(e)) {
        const cost = beerCostOf(e.bid);
        return Object.entries(cost).every(([k, q]) => ingHave(k) >= q);
    }
    if (isPerfumeEntry(e)) {
        const cost = perfumeCostOf(e.pid);
        return Object.entries(cost).every(([k, q]) => perfumeNoteHave(k) >= q);
    }
    if (isConfEntry(e)) {
        const cost = confCostOf(e.cid);
        return Object.entries(cost).every(([k, q]) => confIngHave(k) >= q);
    }
    if (isEpicerieEntry(e)) {
        const cost = epicerieCostOf(e.eid);
        const coins = epicerieCoinsOf(e.eid);
        return state.money >= coins && Object.entries(cost).every(([k, q]) => epicerieIngHave(k) >= q);
    }
    const r = RECIPES[e.id];
    return !!r && Object.entries(r.ing).every(([k, n]) => (state.inventory[k] || 0) >= n * left);
}
// le plat final peut-il partir en entier (compatibilité : vrai si au moins une cible en attente est prête) ?
export function finalReady() {
    const p = planOf();
    if (!p) return false;
    const list = planEntries(p);
    return list.some(e => e.queued < e.n && (e.go || entryReady(e)));
}

// ---------------- le tick (toutes les 3 secondes) ----------------
let last = 0;
export function planTick(force) {
    const p = planOf();
    if (!p) return false;
    if (!force && now() - last < 3000) return false;
    last = now();
    let ch = false;
    const list = planEntries(p);
    const tree = planNow();
    const parts = new Set();
    if (tree) tree.kids.forEach(k => walk(k, x => !x.raw && parts.add(x.id)));
    // 1. on ramasse ce que les machines ont fait pour le plan
    state.machines.forEach((m, i) => {
        if (m.out && Object.keys(m.out).some(k => m.out[k] > 0 && parts.has(k)) && collectMachine(i, null, true)) ch = true;
    });
    // 2. les produits finaux (brassins, macérations, chaudrons, bocaux) prêts à partir
    for (const e of list) {
        if (e.queued >= e.n) continue;
        if (isBeerEntry(e)) {
            if (!brewPlannable(e.bid)) continue;
            const B = ensureBrew();
            const rec = recipeOf(e.bid);
            while (e.queued < e.n && entryReady(e)) {
                if (!B.vats.some(v => !v)) {
                    const rdy = B.vats.findIndex(v => v && v.bid === e.bid && vatReady(v));
                    if (rdy >= 0 && collectVat(rdy)) ch = true;
                    else break;
                }
                if (startBrew(null, rec, true)) {
                    e.queued++;
                    ch = true;
                } else break;
            }
        } else if (isPerfumeEntry(e)) {
            if (!perfumePlannable(e.pid)) continue;
            const P = ensurePerfume();
            const pf = perfumeOf(e.pid);
            while (e.queued < e.n && entryReady(e)) {
                if (!P.vats.some(v => !v)) {
                    const rdy = P.vats.findIndex(v => v && v.pid === e.pid && perfumeVatReady(v));
                    if (rdy >= 0 && bottlePerfume(rdy)) ch = true;
                    else break;
                }
                if (startPerfume(null, pf)) {
                    e.queued++;
                    ch = true;
                } else break;
            }
        } else if (isConfEntry(e)) {
            if (!confPlannable(e.cid)) continue;
            const C = ensureConf();
            while (e.queued < e.n && entryReady(e)) {
                if (!C.kettles.some(k => !k)) {
                    const rdy = C.kettles.findIndex(k => k && (k.ready || now() >= k.until));
                    if (rdy >= 0 && collectConfKettle(rdy)) ch = true;
                    else break;
                }
                if (startConfById(e.cid)) {
                    e.queued++;
                    ch = true;
                } else break;
            }
        } else if (isEpicerieEntry(e)) {
            if (!epiceriePlannable(e.eid)) continue;
            const E = ensureEpicerie();
            while (e.queued < e.n && entryReady(e)) {
                if (!E.jars.some(j => !j)) {
                    const rdy = E.jars.findIndex(j => j && epicerieJarReady(j));
                    if (rdy >= 0 && collectEpicerieJar(rdy)) ch = true;
                    else break;
                }
                if (startEpicerieById(e.eid)) {
                    e.queued++;
                    ch = true;
                } else break;
            }
        } else {
            if (!e.go && entryReady(e)) e.go = true;
            if (e.go && RECIPES[e.id]) {
                state.machines.forEach((m, i) => {
                    while (e.queued < e.n && m.type === RECIPES[e.id].machine && queueQuiet(i, e.id)) {
                        e.queued++;
                        ch = true;
                    }
                });
                // 1.149 : si les ingrédients manquent (stock partagé ou consommé ailleurs), on relâche go pour relancer les étapes
                if (e.queued < e.n && !entryReady(e)) e.go = false;
            }
        }
    }
    if (Array.isArray(p.items)) p.queued = list.reduce((a, e) => a + e.queued, 0);
    if (list.every(e => e.queued >= e.n)) {
        const info = planInfo(p);
        state.stats.plans = (state.stats.plans || 0) + 1;
        if (view.started && info) toast(`Plan terminé : ${info.title}`, info.icon);
        sfx('level');
        state.plan = null;
        resCache = null;
        return true;
    }
    // si toutes les cibles restantes sont déjà en train d'être lancées (go), plus besoin de préparer d'étapes
    if (list.every(e => e.queued >= e.n || (!isCustomEntry(e) && e.go))) return ch;
    // 3. les étapes : du plus profond au plus proche, sur les machines libres
    const freshTree = planNow();
    const steps = [];
    const visit = (x, d) => {
        x.kids.forEach(k => visit(k, d + 1));
        if (!x.raw && x.make && !x.blocked) steps.push({ id: x.id, n: x.make, d });
    };
    if (freshTree) freshTree.kids.forEach(k => visit(k, 1));
    steps.sort((a, b) => b.d - a.d);
    for (const s of steps) {
        let left = s.n;
        state.machines.forEach((m, i) => {
            while (left > 0 && m.type === RECIPES[s.id].machine && queueQuiet(i, s.id)) {
                left--;
                ch = true;
            }
        });
    }
    return ch;
}
export const planMachineName = id => MACHINES[RECIPES[id].machine].name;
