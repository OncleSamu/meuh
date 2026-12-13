// 1.188 : Moteur de L'Épicerie fine — Mélanges d'épices, Sels aromatisés, Vinaigres & Huiles parfumées.
// Exploite 60 ingrédients des 6 terroirs (+ variétés du Labo), bonus Terroirs croisés, 24 Grands Classiques,
// bocaux d'infusion actifs avec geste gratuit « Agiter » (Cuvée d'épicier), Comptoir, cadeaux et Carnet.

import { state, skill } from '../core/state.js';
import { kidFx } from './family.js';
import { now } from '../core/clock.js';
import { toast, sfx, emit } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { QUALITY, QX } from '../data/farm.js';
import { VILLAGERS } from '../data/village.js';
import {
    EPICERIE_LVL,
    EPICERIE_NOTES,
    EPICERIE_KINDS,
    EPICERIE_KIND_IDS,
    EPICERIE_INGS,
    EPICERIE_ING_IDS,
    EPICERIE_PAIRS,
    EPICERIE_CLASSICS,
    EPICERIE_CARNET,
    EPICERIE_DEMAND,
    EPICERIE_VILLAGERS,
    EPICERIE_PREFS,
} from '../data/epicerie.js';
import { earn, spend, addXp } from './player.js';
import { clampQuality, qual } from './farm.js';
import { addFriendship } from './village.js';
import { addRenom } from './renom.js';
import { domLvl, domStepSum, workFx } from './estate.js';
import { metierArtisan } from './metier.js';
import { varName, clampVarieties, takeVarUnits, varRanks, plainRanks, QK, vdef, vdefMult } from './genetics.js';

const pickRand = arr => arr[Math.floor(Math.random() * arr.length)];
const bestOn = () => !!(state.genetics && state.genetics.bestFirst);
const VAR = id => (state.genetics && (state.genetics.vars[id] || vdef(id))) || null;

const HARMONY_MULT = [1, 1.0, 1.18, 1.38];
const ORDERS_MAX = 3;
const ORDERS_EVERY = 900; // 15 min
const ORDERS_PAY_MULT = 1.75;

// ---------------- Ouverture & Bocaux ----------------
export const epicerieOpen = () => state.level >= EPICERIE_LVL;

export function epicerieJarCount() {
    if (!epicerieOpen()) return 0;
    const k = domLvl('kitchen');
    return 2 + (k >= 2 ? 1 : 0) + (k >= 5 ? 1 : 0);
}

// ---------------- Bases & Ingrédients ----------------
export function epicerieBaseDef(kind, baseId) {
    const k = EPICERIE_KINDS[kind];
    if (!k) return null;
    return k.bases.find(b => b.id === baseId) || k.bases[0];
}

export const epicerieBaseUnlocked = base => !base || !base.lvl || state.level >= base.lvl;

export function epicerieBaseHave(base) {
    if (!base) return 0;
    if (base.coins) return state.money >= base.coins ? 1 : 0;
    return state.inventory[base.item] || 0;
}

export const epicerieIngBase = id => {
    const v = VAR(id);
    return v ? v.base : id;
};

export const epicerieIngName = id => {
    const v = VAR(id);
    if (v) return varName(v);
    return ITEMS[id] ? ITEMS[id].name : 'ingrédient';
};

export const epicerieIngMeta = id => EPICERIE_INGS[epicerieIngBase(id)] || null;

export function epicerieIngHave(id) {
    const v = VAR(id);
    if (v) {
        clampVarieties();
        return Math.min((state.genetics && state.genetics.stock[id]) || 0, state.inventory[v.base] || 0);
    }
    return state.inventory[id] || 0;
}

export function epicerieAvailableIngs(terroir = 'all') {
    const out = [];
    for (const id of EPICERIE_ING_IDS) {
        const m = EPICERIE_INGS[id];
        if (!m || !ITEMS[id]) continue;
        if (terroir !== 'all' && m.terroir !== terroir) continue;
        out.push(id);
    }
    if (state.genetics && state.genetics.vars) {
        clampVarieties();
        for (const v of Object.values(state.genetics.vars)) {
            if (!v || !EPICERIE_INGS[v.base]) continue;
            const m = EPICERIE_INGS[v.base];
            if (terroir !== 'all' && m.terroir !== terroir) continue;
            if (epicerieIngHave(v.id) > 0) out.push(v.id);
        }
    }
    return out;
}

// ---------------- État & initialisation ----------------
function defaultDraft(kind) {
    const k = EPICERIE_KINDS[kind] || EPICERIE_KINDS.spices;
    return { base: k.bases[0].id, vessel: k.vessels[0], ings: [] };
}

export function ensureEpicerie() {
    if (!state.epicerie || typeof state.epicerie !== 'object') {
        state.epicerie = {
            drafts: {
                spices: defaultDraft('spices'),
                salts: defaultDraft('salts'),
                vinegars: defaultDraft('vinegars'),
                oils: defaultDraft('oils'),
            },
            jars: [],
            creations: {},
            stock: {},
            q: {},
            carnet: {},
            claimedSteps: [],
            ribbonClaimed: false,
            usedIngs: {},
            orders: [],
            nextOrder: 0,
            demand: {},
            gifts: { day: state.day || 1, given: {} },
            nextId: 1,
        };
    }
    const E = state.epicerie;
    E.drafts = E.drafts || {};
    for (const k of EPICERIE_KIND_IDS) {
        if (!E.drafts[k]) E.drafts[k] = defaultDraft(k);
        if (!Array.isArray(E.drafts[k].ings)) E.drafts[k].ings = [];
        const kDef = EPICERIE_KINDS[k];
        if (!kDef.bases.some(b => b.id === E.drafts[k].base)) E.drafts[k].base = kDef.bases[0].id;
        if (!kDef.vessels.includes(E.drafts[k].vessel)) E.drafts[k].vessel = kDef.vessels[0];
    }
    E.jars = Array.isArray(E.jars) ? E.jars : [];
    const nJ = epicerieJarCount();
    while (E.jars.length < nJ) E.jars.push(null);
    E.creations = E.creations || {};
    E.stock = E.stock || {};
    E.q = E.q || {};
    E.carnet = E.carnet || {};
    E.claimedSteps = Array.isArray(E.claimedSteps) ? E.claimedSteps : [];
    E.usedIngs = E.usedIngs || {};
    E.orders = Array.isArray(E.orders) ? E.orders : [];
    E.demand = E.demand || {};
    const day = state.day || 1;
    if (!E.gifts || E.gifts.day !== day) E.gifts = { day, given: {} };
    if (!Number.isFinite(E.nextId)) E.nextId = 1;
    return E;
}

export const epicerieDraft = kind => ensureEpicerie().drafts[kind] || ensureEpicerie().drafts.spices;

export function setEpicerieBase(kind, baseId) {
    const k = EPICERIE_KINDS[kind];
    if (!k) return false;
    const b = k.bases.find(x => x.id === baseId);
    if (!b || !epicerieBaseUnlocked(b)) return false;
    epicerieDraft(kind).base = b.id;
    sfx('click');
    return true;
}

export function setEpicerieVessel(kind, vesselId) {
    const k = EPICERIE_KINDS[kind];
    if (!k || !k.vessels.includes(vesselId)) return false;
    epicerieDraft(kind).vessel = vesselId;
    sfx('click');
    return true;
}

export function toggleEpicerieIng(kind, ingId) {
    const k = EPICERIE_KINDS[kind];
    if (!k || !epicerieIngMeta(ingId)) return false;
    const d = epicerieDraft(kind);
    const idx = d.ings.indexOf(ingId);
    if (idx >= 0) {
        d.ings.splice(idx, 1);
    } else {
        if (d.ings.length >= k.maxIngs) d.ings.shift();
        d.ings.push(ingId);
    }
    sfx('click');
    return true;
}

export function clearEpicerieIngs(kind) {
    epicerieDraft(kind).ings = [];
    sfx('click');
    return true;
}

// ---------------- Harmonie, Terroirs croisés & Prévisualisation ----------------
export function epicerieClassicMatch(kind, ings) {
    const bases = ings.map(epicerieIngBase);
    return EPICERIE_CLASSICS.find(c => c.kind === kind && c.need.every(id => bases.includes(id))) || null;
}

export function epicerieTerroirsOf(ings) {
    const set = new Set();
    for (const id of ings) {
        const m = epicerieIngMeta(id);
        if (m && m.terroir) set.add(m.terroir);
    }
    return [...set];
}

export function epicerieTerroirMult(n) {
    if (n >= 3) return 1.3;
    if (n >= 2) return 1.15;
    return 1;
}

function hasHarmonicPair(notes) {
    for (let i = 0; i < notes.length; i++) {
        for (let j = i + 1; j < notes.length; j++) {
            const a = Math.min(notes[i], notes[j]);
            const b = Math.max(notes[i], notes[j]);
            if (EPICERIE_PAIRS.some(([x, y]) => x === a && y === b)) return [a, b];
        }
    }
    return null;
}

export function epicerieHarmony(kind, base, ings) {
    if (!ings.length) return { stars: 0, classic: null, terroirs: [], terroirMult: 1, reasons: ['Choisissez 1 à 3 aromates.'] };
    const reasons = [];
    const terroirs = epicerieTerroirsOf(ings);
    const terroirMult = epicerieTerroirMult(terroirs.length);
    const classic = epicerieClassicMatch(kind, ings);
    const notes = [base.note, ...ings.map(id => epicerieIngMeta(id)?.note ?? 0)];
    const pair = hasHarmonicPair(notes);
    let score = 1;
    if (pair) {
        score += 1;
        reasons.push(`Accord ${EPICERIE_NOTES[pair[0]].toLowerCase()} & ${EPICERIE_NOTES[pair[1]].toLowerCase()}.`);
    }
    if (terroirs.length >= 3) {
        score += 1;
        reasons.push(`Terroirs croisés (${terroirs.length} régions : +30 % valeur).`);
    } else if (terroirs.length === 2) {
        score += 1;
        reasons.push(`Terroirs croisés (2 régions : +15 % valeur).`);
    }
    if (ings.some(id => !!VAR(id))) {
        reasons.push('Variété du Laboratoire (+20 % valeur).');
    }
    if (classic) {
        score = 3;
        reasons.unshift(`Grand Classique : ${classic.name} (+20 % valeur).`);
    }
    return {
        stars: Math.max(1, Math.min(3, score)),
        classic,
        terroirs,
        terroirMult,
        reasons,
    };
}

export function epicerieCost(base, ings) {
    const items = {};
    const coins = base.coins || 0;
    if (base.item) items[base.item] = (items[base.item] || 0) + (base.qty || 1);
    for (const id of ings) {
        const m = epicerieIngMeta(id);
        const qty = (m && m.qty) || 1;
        items[id] = (items[id] || 0) + qty;
    }
    return { items, coins };
}

function epicerieIngQuality(costItems, ings) {
    let pts = 0;
    let units = 0;
    for (const [id, n] of Object.entries(costItems)) {
        units += n;
        const v = VAR(id);
        let left = n;
        const have = v ? varRanks(id) : bestOn() ? plainRanks(id) : null;
        if (have) {
            for (const r of [4, 3, 2, 1]) {
                const t = Math.min(left, have[r]);
                left -= t;
                pts += t * r;
            }
        }
    }
    if (!units || !ings.length) return 0;
    return Math.min(4, Math.floor(pts / units + 0.35));
}

function epicerieAutoName(kind, base, ings, classic) {
    if (classic) return classic.name;
    const kDef = EPICERIE_KINDS[kind];
    const main = ings.length ? epicerieIngName(ings[0]).toLowerCase() : '';
    const pref = kind === 'salts' ? base.name : kDef.full;
    return main ? `${pref} · ${main}` : pref;
}

export function epicerieSig(kind, baseId, vessel, ings) {
    return `${kind}|${baseId}|${vessel}|${[...ings].sort().join(',')}`;
}

export function epiceriePreview(kind, draftOverride = null) {
    const kDef = EPICERIE_KINDS[kind] || EPICERIE_KINDS.spices;
    const d = draftOverride || epicerieDraft(kind);
    const base = epicerieBaseDef(kind, d.base);
    const vessel = kDef.vessels.includes(d.vessel) ? d.vessel : kDef.vessels[0];
    const ings = (d.ings || []).filter(id => !!epicerieIngMeta(id)).slice(0, kDef.maxIngs);
    const h = epicerieHarmony(kind, base, ings);
    const cost = epicerieCost(base, ings);

    const byBase = {};
    for (const [id, n] of Object.entries(cost.items)) {
        const bi = epicerieIngBase(id);
        byBase[bi] = (byBase[bi] || 0) + n;
    }
    const missItems = Object.entries(cost.items).filter(
        ([id, n]) => epicerieIngHave(id) < n || (state.inventory[epicerieIngBase(id)] || 0) < byBase[epicerieIngBase(id)],
    );
    const missCoins = cost.coins > 0 && state.money < cost.coins;
    const lockedBase = !epicerieBaseUnlocked(base);

    let rawVal = base.coins ? base.coins : (ITEMS[base.item]?.sell || 40) * (base.qty || 1);
    for (const id of ings) {
        const m = epicerieIngMeta(id);
        const bi = epicerieIngBase(id);
        const v = VAR(id);
        const unitVal = (ITEMS[bi]?.sell || 35) * (v ? vdefMult(v) * 1.2 : 1);
        rawVal += unitVal * ((m && m.qty) || 1);
    }
    const classicMult = h.classic ? 1.2 : 1;
    const galerieMult = 1 + domStepSum('galerie', 'val');
    const value = Math.max(75, Math.round((rawVal * kDef.baseMult * HARMONY_MULT[h.stars] * classicMult * h.terroirMult * galerieMult) / kDef.batch / 5) * 5);
    const time = Math.max(60, Math.round(kDef.time * (1 - 0.05 * skill('quickHands')) * (1 - workFx('orangerie'))));
    const q = epicerieIngQuality(cost.items, ings);
    const E = ensureEpicerie();
    const freeJar = E.jars.findIndex(j => !j);
    const sig = epicerieSig(kind, base.id, vessel, ings);
    const known = Object.values(E.creations).some(c => c.sig === sig);

    return {
        kind,
        base: base.id,
        baseDef: base,
        vessel,
        ings,
        bases: ings.map(epicerieIngBase),
        harmony: h,
        cost,
        missItems,
        missCoins,
        lockedBase,
        can: ings.length > 0 && !lockedBase && !missCoins && missItems.length === 0,
        batch: kDef.batch,
        value,
        time,
        q,
        freeJar,
        sig,
        known,
        name: epicerieAutoName(kind, base, ings, h.classic),
    };
}

// Meilleur accord automatique avec le stock disponible (privilégie Classiques & Terroirs croisés)
export function epicerieBestAccord(kind) {
    const kDef = EPICERIE_KINDS[kind];
    if (!kDef) return false;
    const availBases = kDef.bases.filter(b => epicerieBaseUnlocked(b) && (b.coins ? state.money >= b.coins : (state.inventory[b.item] || 0) >= (b.qty || 1)));
    if (!availBases.length) {
        toast('Il manque une base disponible pour ce métier.', ['ui', 'epicerie']);
        return false;
    }
    const availIngs = epicerieAvailableIngs('all').filter(id => {
        const m = epicerieIngMeta(id);
        return epicerieIngHave(id) >= ((m && m.qty) || 1);
    });
    if (!availIngs.length) {
        toast('Aucun aromate de l’épicerie fine en stock.', ['ui', 'epicerie']);
        return false;
    }
    const d = epicerieDraft(kind);
    const base = availBases[0];
    // 1) Chercher d'abord un Grand Classique faisable (idéalement non encore découvert)
    const E = ensureEpicerie();
    const classics = EPICERIE_CLASSICS.filter(c => c.kind === kind).sort((a, b) => (E.carnet[a.id] ? 1 : 0) - (E.carnet[b.id] ? 1 : 0));
    for (const cl of classics) {
        const ok = cl.need.every(id => {
            const m = EPICERIE_INGS[id];
            const needQty = ((m && m.qty) || 1) + (base.item === id ? base.qty || 1 : 0);
            return (state.inventory[id] || 0) >= needQty;
        });
        if (ok) {
            d.base = base.id;
            d.ings = [...cl.need];
            sfx('pop');
            return true;
        }
    }
    // 2) Sinon, choisir jusqu'à 3 aromates de terroirs différents avec la plus haute valeur
    const byTerroir = {};
    for (const id of availIngs) {
        const bi = epicerieIngBase(id);
        const m = EPICERIE_INGS[bi];
        const needQty = ((m && m.qty) || 1) + (base.item === bi ? base.qty || 1 : 0);
        if (epicerieIngHave(id) < needQty) continue;
        const val = (ITEMS[bi]?.sell || 20) * (VAR(id) ? 1.5 : 1);
        if (!byTerroir[m.terroir] || val > byTerroir[m.terroir].val) byTerroir[m.terroir] = { id, val };
    }
    const picked = Object.values(byTerroir)
        .sort((a, b) => b.val - a.val)
        .slice(0, kDef.maxIngs)
        .map(x => x.id);
    if (!picked.length) {
        toast('Stock insuffisant pour composer une recette complète.', ['ui', 'epicerie']);
        return false;
    }
    d.base = base.id;
    d.ings = picked;
    sfx('pop');
    return true;
}

// ---------------- Prélèvement, Bocaux d'infusion & Cuvée d'épicier ----------------
function takeEpicerieIng(id, n) {
    const v = VAR(id);
    const base = v ? v.base : id;
    let points = 0;
    if (v) {
        const got = takeVarUnits(id, n, true);
        points = got.reduce((a, c, r) => a + c * r, 0);
    } else if (bestOn() && state.quality[base]) {
        const q = qual(base);
        const free = plainRanks(base);
        let left = n;
        for (const r of [4, 3, 2, 1]) {
            const t = Math.min(left, free[r]);
            q[QK[r]] -= t;
            left -= t;
            points += t * r;
        }
    }
    state.inventory[base] -= n;
    clampQuality(base);
    return points;
}

function consumeEpicerieCost(cost) {
    if (cost.coins > 0) {
        if (state.money < cost.coins) return null;
        spend(cost.coins);
    }
    let pts = 0;
    let units = 0;
    for (const [id, n] of Object.entries(cost.items)) {
        units += n;
        pts += takeEpicerieIng(id, n);
    }
    return units ? Math.min(4, Math.floor(pts / units + 0.35)) : 0;
}

export function startEpicerie(kind, draftOverride = null, silent = false) {
    if (!epicerieOpen()) return false;
    const E = ensureEpicerie();
    const pv = epiceriePreview(kind, draftOverride);
    if (!pv.can || pv.freeJar < 0) return false;
    const baseQ = consumeEpicerieCost(pv.cost);
    if (baseQ === null) return false;
    const t = now();
    E.jars[pv.freeJar] = {
        kind,
        pv: {
            kind: pv.kind,
            base: pv.base,
            vessel: pv.vessel,
            ings: [...pv.ings],
            bases: [...pv.bases],
            terroirs: [...pv.harmony.terroirs],
            stars: pv.harmony.stars,
            classic: pv.harmony.classic ? pv.harmony.classic.id : null,
            batch: pv.batch,
            value: pv.value,
            sig: pv.sig,
            name: (draftOverride && draftOverride.name) || pv.name,
        },
        baseQ,
        start: t,
        until: t + Math.round((pv.time * 1000) / kidFx('creations')),
        cared: false,
        loop: !!(draftOverride && draftOverride.loop),
        ready: false,
    };
    if (!silent) {
        sfx('machine');
        emit('changed', 'epicerie');
    }
    return true;
}

export function startEpicerieById(cid) {
    const c = epicerieOf(cid);
    if (!c) return false;
    return startEpicerie(c.kind, c);
}

export function toggleEpicerieLoop(idx) {
    const E = ensureEpicerie();
    const j = E.jars[idx];
    if (!j) return false;
    j.loop = !j.loop;
    sfx('click');
    emit('changed', 'epicerie');
    return true;
}

export const epicerieJarReady = j => !!(j && (j.ready || now() >= j.until));
export const epicerieJarCanCare = j => !!(j && !epicerieJarReady(j) && !j.cared);

// Geste gratuit pendant l'infusion : « Agiter » → -15 % de temps restant, +25 % valeur & +1 qualité (Cuvée d'épicier)
export function careEpicerieJar(idx) {
    const E = ensureEpicerie();
    const j = E.jars[idx];
    if (!epicerieJarCanCare(j)) return false;
    const t = now();
    const rem = Math.max(0, j.until - t);
    j.cared = true;
    j.until = t + Math.round(rem * 0.85);
    if (j.until <= t) j.ready = true;
    addXp(18);
    sfx('pop');
    toast('Bocal agité : Cuvée d’épicier (+25 % valeur et +1 qualité) !', ['ui', 'epicerie']);
    emit('changed', 'epicerie');
    return true;
}

function addEpicerieQuality(E, cid, qRank, qty) {
    if (qRank <= 0 || qty <= 0) return;
    const k = QX.keys[qRank];
    if (!k) return;
    E.q[cid] = E.q[cid] || { s: 0, g: 0, p: 0, d: 0 };
    E.q[cid][k] = (E.q[cid][k] || 0) + qty;
}

export function collectEpicerieJar(idx, silent = false) {
    const E = ensureEpicerie();
    const j = E.jars[idx];
    if (!j || !epicerieJarReady(j)) return null;
    E.jars[idx] = null;
    const pv = j.pv;
    const cuvee = !!j.cared;
    const finalQ = Math.min(4, (j.baseQ || 0) + (cuvee ? 1 : 0));
    const finalVal = Math.round((pv.value * (cuvee ? 1.25 : 1)) / 5) * 5;
    let existing = Object.values(E.creations).find(x => x.sig === pv.sig);
    if (!existing) {
        const id = 'ep' + E.nextId++;
        existing = {
            id,
            sig: pv.sig,
            kind: pv.kind,
            base: pv.base,
            vessel: pv.vessel,
            ings: [...pv.ings],
            bases: [...(pv.bases || pv.ings.map(epicerieIngBase))],
            terroirs: [...(pv.terroirs || [])],
            name: pv.name,
            stars: pv.stars,
            classic: pv.classic || null,
            cuvee,
            value: finalVal,
            fav: false,
            made: 0,
        };
        E.creations[id] = existing;
    } else {
        if (finalVal > existing.value) existing.value = finalVal;
        if (cuvee) existing.cuvee = true;
    }
    existing.made = (existing.made || 0) + pv.batch;
    E.stock[existing.id] = (E.stock[existing.id] || 0) + pv.batch;
    addEpicerieQuality(E, existing.id, finalQ, pv.batch);

    state.stats.epiceries = (state.stats.epiceries || 0) + pv.batch;
    for (const bId of existing.bases) E.usedIngs[bId] = true;
    if (existing.classic && !E.carnet[existing.classic]) {
        E.carnet[existing.classic] = true;
        if (!silent) toast(`Grand Classique de l’Épicerie découvert : ${existing.name} !`, ['ui', 'epicerie']);
    }
    addXp(Math.round(40 + pv.stars * 20 + (cuvee ? 20 : 0) + (existing.terroirs.length >= 2 ? 15 : 0)));
    if (!silent) {
        sfx(cuvee ? 'level' : 'harvest');
        emit('changed', 'epicerie');
    }
    return { id: existing.id, qty: pv.batch, q: finalQ, cuvee };
}

export function collectAllEpicerieJars() {
    const E = ensureEpicerie();
    let count = 0;
    for (let i = 0; i < E.jars.length; i++) {
        if (E.jars[i] && epicerieJarReady(E.jars[i]) && collectEpicerieJar(i)) count++;
    }
    return count;
}

// ---------------- Stock, Qualités, Vente, Favoris, Renommage & Suppression ----------------
export const epicerieOf = id => (state.epicerie && state.epicerie.creations && state.epicerie.creations[id]) || null;
export const epicerieStock = id => (state.epicerie && state.epicerie.stock && state.epicerie.stock[id]) || 0;
export const epicerieQual = id => (state.epicerie && state.epicerie.q && state.epicerie.q[id]) || { s: 0, g: 0, p: 0, d: 0 };
export const myEpiceries = () => (state.epicerie && state.epicerie.creations ? Object.values(state.epicerie.creations) : []);

function pullEpicerieUnits(E, cid, qty, minQ = 0) {
    const total = E.stock[cid] || 0;
    if (total < qty) return null;
    const q = (E.q[cid] = E.q[cid] || { s: 0, g: 0, p: 0, d: 0 });
    const ord = Math.max(0, total - (q.s + q.g + q.p + q.d));
    const avail = [ord, q.s, q.g, q.p, q.d];
    const elig = avail.slice(minQ).reduce((a, b) => a + b, 0);
    if (elig < qty) return null;
    let left = qty;
    let multSum = 0;
    let topQ = 0;
    for (let r = minQ; r <= 4 && left > 0; r++) {
        const take = Math.min(left, avail[r]);
        if (take > 0) {
            if (r > 0) q[QX.keys[r]] -= take;
            left -= take;
            multSum += take * QUALITY[r].mult;
            if (r > topQ) topQ = r;
        }
    }
    E.stock[cid] = total - qty;
    return { multSum, topQ };
}

function epicerieDemandMult(E, cid) {
    const d = E.demand[cid];
    if (!d || !d.n) return 1;
    const elapsed = Math.max(0, (now() - d.at) / 1000);
    const eff = d.n * Math.pow(0.5, elapsed / EPICERIE_DEMAND.half);
    return Math.max(EPICERIE_DEMAND.floor, 1 - eff * EPICERIE_DEMAND.drop);
}

export function epiceriePrice(cid) {
    const c = epicerieOf(cid);
    if (!c) return 0;
    const E = ensureEpicerie();
    return Math.max(15, Math.round((c.value * epicerieDemandMult(E, cid) * metierArtisan()) / 5) * 5);
}

export function sellEpicerie(cid, qty = 1, at) {
    const E = ensureEpicerie();
    const c = epicerieOf(cid);
    if (!c || qty <= 0) return false;
    const pulled = pullEpicerieUnits(E, cid, qty, 0);
    if (!pulled) return false;
    const unit = epiceriePrice(cid);
    const total = Math.round(unit * pulled.multSum);
    const d = E.demand[cid] || { n: 0, at: now() };
    const elapsed = Math.max(0, (now() - d.at) / 1000);
    E.demand[cid] = { n: d.n * Math.pow(0.5, elapsed / EPICERIE_DEMAND.half) + qty, at: now() };
    state.income.epicerie = (state.income.epicerie || 0) + total;
    earn(total, at);
    addXp(Math.round(qty * 9));
    sfx('coin');
    emit('changed', 'epicerie');
    return true;
}

export function renameEpicerie(cid, name) {
    const c = epicerieOf(cid);
    const clean = String(name || '').trim().slice(0, 36);
    if (!c || !clean) return false;
    c.name = clean;
    return true;
}

export const isEpicerieFav = cid => !!(epicerieOf(cid) && epicerieOf(cid).fav);

export function toggleEpicerieFav(cid) {
    const c = epicerieOf(cid);
    if (!c) return false;
    c.fav = !c.fav;
    sfx('click');
    return true;
}

export function deleteEpicerie(cid) {
    const E = ensureEpicerie();
    const c = E.creations[cid];
    if (!c) return false;
    if ((E.jars || []).some(j => j && j.pv && j.pv.sig === c.sig)) {
        toast('Cette création infuse encore dans un bocal', ['ui', 'epicerie']);
        sfx('error');
        return false;
    }
    delete E.creations[cid];
    delete E.stock[cid];
    if (E.q) delete E.q[cid];
    if (E.demand) delete E.demand[cid];
    sfx('click');
    toast(`Création « ${c.name} » supprimée`, ['ui', 'epicerie']);
    emit('changed', 'epicerie');
    return true;
}

export function loadEpicerieDraft(cid) {
    const c = epicerieOf(cid);
    if (!c) return false;
    const kDef = EPICERIE_KINDS[c.kind];
    if (!kDef) return false;
    const d = epicerieDraft(c.kind);
    d.base = kDef.bases.some(b => b.id === c.base) ? c.base : kDef.bases[0].id;
    d.vessel = kDef.vessels.includes(c.vessel) ? c.vessel : kDef.vessels[0];
    d.ings = [...(c.ings || [])];
    sfx('click');
    return c.kind;
}

// ---------------- Cadeaux aux villageois ----------------
export function epicerieGiftPts(vid, cid) {
    const c = epicerieOf(cid);
    if (!c) return 0;
    let pts = 2 + (c.stars || 1);
    if (EPICERIE_PREFS[vid] === c.kind) pts += 2;
    if (c.cuvee) pts += 1;
    if ((c.terroirs || []).length >= 2) pts += 1;
    return pts;
}

export function giftEpicerie(vid, cid) {
    const E = ensureEpicerie();
    const c = epicerieOf(cid);
    if (!c || !VILLAGERS[vid] || E.gifts.given[vid]) return false;
    const pulled = pullEpicerieUnits(E, cid, 1, 0);
    if (!pulled) return false;
    E.gifts.given[vid] = true;
    const pts = epicerieGiftPts(vid, cid);
    addFriendship(vid, pts);
    state.stats.epicerieGifts = (state.stats.epicerieGifts || 0) + 1;
    sfx('pop');
    toast(`${VILLAGERS[vid].name} adore ${c.name} (+${pts} amitié) !`, ['ui', 'epicerie']);
    emit('changed', 'epicerie');
    return true;
}

// ---------------- Commandes du Comptoir ----------------
function makeEpicerieOrder(t) {
    const vid = pickRand(EPICERIE_VILLAGERS);
    const kind = Math.random() < 0.6 && EPICERIE_PREFS[vid] ? EPICERIE_PREFS[vid] : pickRand(EPICERIE_KIND_IDS);
    const minStars = Math.random() < 0.4 ? 2 : 1;
    const minTerroirs = Math.random() < 0.35 ? 2 : 1;
    const minQ = Math.random() < 0.25 ? 1 : 0;
    const qty = 2 + Math.floor(Math.random() * 3);
    return {
        id: 'eo' + Math.floor(t) + Math.floor(Math.random() * 999),
        vid,
        kind,
        minStars,
        minTerroirs,
        minQ,
        qty,
    };
}

export function epicerieOrderText(o) {
    const k = EPICERIE_KINDS[o.kind]?.full.toLowerCase() || 'épicerie fine';
    const parts = [`${o.qty} × ${k}`];
    if (o.minStars >= 2) parts.push(`${o.minStars}★+`);
    if (o.minTerroirs >= 2) parts.push(`${o.minTerroirs} terroirs+`);
    if (o.minQ > 0) parts.push(`qualité ${QUALITY[o.minQ].name}+`);
    return parts.join(' · ');
}

export function epicerieOrderMatches(o) {
    if (!o) return [];
    const E = ensureEpicerie();
    return myEpiceries().filter(c => {
        if (c.kind !== o.kind) return false;
        if ((c.stars || 0) < (o.minStars || 0)) return false;
        if ((c.terroirs || []).length < (o.minTerroirs || 1)) return false;
        const total = E.stock[c.id] || 0;
        if (total < o.qty) return false;
        if (!o.minQ) return true;
        const q = epicerieQual(c.id);
        const ord = Math.max(0, total - (q.s + q.g + q.p + q.d));
        const avail = [ord, q.s, q.g, q.p, q.d];
        return avail.slice(o.minQ).reduce((a, b) => a + b, 0) >= o.qty;
    });
}

function peekEpicerieMultSum(E, cid, qty, minQ = 0) {
    const total = E.stock[cid] || 0;
    const q = (E.q && E.q[cid]) || { s: 0, g: 0, p: 0, d: 0 };
    const ord = Math.max(0, total - (q.s + q.g + q.p + q.d));
    const avail = [ord, q.s, q.g, q.p, q.d];
    let left = qty;
    let multSum = 0;
    for (let r = minQ; r <= 4 && left > 0; r++) {
        const take = Math.min(left, avail[r]);
        if (take > 0) {
            left -= take;
            multSum += take * QUALITY[r].mult;
        }
    }
    if (left > 0) multSum += left * (QUALITY[minQ]?.mult || 1);
    return multSum;
}

export function epicerieOrderPay(o, cid) {
    const c = epicerieOf(cid);
    if (!c) return 0;
    const E = ensureEpicerie();
    const multSum = peekEpicerieMultSum(E, cid, o.qty, o.minQ || 0);
    return Math.round((c.value * multSum * ORDERS_PAY_MULT * (1 + 0.06 * skill('hospitality'))) / 5) * 5;
}

export function deliverEpicerieOrder(oid, cid, at) {
    const E = ensureEpicerie();
    const idx = E.orders.findIndex(o => o.id === oid);
    if (idx < 0) return false;
    const o = E.orders[idx];
    const c = epicerieOf(cid);
    if (!c || c.kind !== o.kind || (c.stars || 0) < (o.minStars || 0) || (c.terroirs || []).length < (o.minTerroirs || 1)) return false;
    const pulled = pullEpicerieUnits(E, cid, o.qty, o.minQ || 0);
    if (!pulled) return false;
    const pay = Math.round((c.value * pulled.multSum * ORDERS_PAY_MULT * (1 + 0.06 * skill('hospitality'))) / 5) * 5;
    E.orders.splice(idx, 1);
    state.income.epicerie = (state.income.epicerie || 0) + pay;
    earn(pay, at);
    addXp(95 + o.qty * 18);
    if (VILLAGERS[o.vid]) addFriendship(o.vid, 3);
    addRenom(1, 'epicerie');
    state.stats.epicerieOrders = (state.stats.epicerieOrders || 0) + 1;
    sfx('coin');
    toast(`Commande d’épicerie livrée : +${pay} pièces !`, ['ui', 'epicerie']);
    emit('changed', 'epicerie');
    return true;
}

export function dismissEpicerieOrder(oid) {
    const E = ensureEpicerie();
    const idx = E.orders.findIndex(o => o.id === oid);
    if (idx < 0) return false;
    E.orders.splice(idx, 1);
    sfx('click');
    emit('changed', 'epicerie');
    return true;
}

// ---------------- Carnet de l'Épicier (24 Grands Classiques) ----------------
export const epicerieCarnetCount = () => Object.keys((state.epicerie && state.epicerie.carnet) || {}).length;
export const epicerieCarnetTotal = () => EPICERIE_CLASSICS.length;

export function epicerieCarnetClaimableSteps() {
    const E = state.epicerie;
    if (!E) return [];
    const cnt = epicerieCarnetCount();
    const claimed = E.claimedSteps || [];
    return EPICERIE_CARNET.steps.filter(s => cnt >= s && !claimed.includes(s));
}

export const epicerieCarnetClaimable = () => epicerieCarnetClaimableSteps().length;

export function claimEpicerieCarnet(step, at) {
    const E = ensureEpicerie();
    const avail = epicerieCarnetClaimableSteps();
    const target = step && avail.includes(step) ? step : avail[0];
    if (!target) return false;
    E.claimedSteps.push(target);
    const coins = EPICERIE_CARNET.coins(target);
    const renom = EPICERIE_CARNET.renom(target);
    state.income.epicerie = (state.income.epicerie || 0) + coins;
    earn(coins, at);
    addXp(target * 45);
    addRenom(renom, 'epicerie');
    let extra = '';
    if (target >= EPICERIE_CARNET.ribbonAt && !E.ribbonClaimed) {
        E.ribbonClaimed = true;
        state.prestige.rubans = (state.prestige.rubans || 0) + 1;
        extra = ' + 1 ruban de Prestige';
    }
    sfx('level');
    toast(`Carnet de l’Épicier (${target}/${epicerieCarnetTotal()}) : +${coins} pièces, +${renom} Renom${extra} !`, ['ui', 'epicerie']);
    emit('changed', 'epicerie');
    return true;
}

// ---------------- Tick, Hors-ligne & Pastilles ----------------
export function epicerieReadyCount() {
    const E = state.epicerie;
    if (!E || !Array.isArray(E.jars)) return 0;
    return E.jars.filter(epicerieJarReady).length;
}

export function epicerieCareCount() {
    const E = state.epicerie;
    if (!E || !Array.isArray(E.jars)) return 0;
    return E.jars.filter(epicerieJarCanCare).length;
}

export function epicerieOrdersReadyCount() {
    const E = state.epicerie;
    if (!E || !Array.isArray(E.orders)) return 0;
    return E.orders.filter(o => epicerieOrderMatches(o).length > 0).length;
}

export function epicerieBadge() {
    if (!epicerieOpen()) return 0;
    return epicerieReadyCount() + epicerieOrdersReadyCount() + (epicerieCarnetClaimable() > 0 ? 1 : 0);
}

export function epicerieTick() {
    if (!epicerieOpen()) return false;
    const E = ensureEpicerie();
    const t = now();
    let dirty = false;
    for (let i = 0; i < E.jars.length; i++) {
        const j = E.jars[i];
        if (!j) continue;
        if (!j.ready && t >= j.until) {
            j.ready = true;
            dirty = true;
        }
        if (j.loop && j.ready) {
            const pv = j.pv;
            const kind = j.kind;
            collectEpicerieJar(i, true);
            startEpicerie(kind, { ...pv, loop: true }, true);
            dirty = true;
        }
    }
    if (E.orders.length < ORDERS_MAX && t >= (E.nextOrder || 0)) {
        E.orders.push(makeEpicerieOrder(t));
        E.nextOrder = t + ORDERS_EVERY * 1000;
        dirty = true;
    }
    return dirty;
}

export function epicerieOffline() {
    if (!epicerieOpen() || !state.epicerie) return 0;
    const E = ensureEpicerie();
    const t = now();
    let done = 0;
    for (let i = 0; i < E.jars.length; i++) {
        let j = E.jars[i];
        if (!j) continue;
        if (j.loop) {
            let guard = 0;
            while (j && j.loop && t >= j.until && guard < 48) {
                guard++;
                const pv = j.pv;
                const kind = j.kind;
                const finishedAt = j.until;
                j.ready = true;
                collectEpicerieJar(i, true);
                done++;
                if (startEpicerie(kind, { ...pv, loop: true }, true)) {
                    const dur = E.jars[i].until - E.jars[i].start;
                    E.jars[i].start = finishedAt;
                    E.jars[i].until = finishedAt + dur;
                    j = E.jars[i];
                } else {
                    j = null;
                }
            }
        } else if (!j.ready && t >= j.until) {
            j.ready = true;
            done++;
        }
    }
    while (E.orders.length < ORDERS_MAX && t >= (E.nextOrder || 0)) {
        E.orders.push(makeEpicerieOrder(t));
        E.nextOrder = t + ORDERS_EVERY * 1000;
    }
    return done;
}

// ---------------- 1.189 : Coffre-fort, Cave, Comptoir & Transports ----------------
export function epicerieBestQuality(cid) {
    const q = epicerieQual(cid);
    if (q.d > 0) return 4;
    if (q.p > 0) return 3;
    if (q.g > 0) return 2;
    if (q.s > 0) return 1;
    return 0;
}

export function takeEpicerieUnitsForUse(cid, qty, minQ = 0) {
    const E = ensureEpicerie();
    const c = epicerieOf(cid);
    if (!c || qty <= 0) return null;
    const pulled = pullEpicerieUnits(E, cid, qty, minQ);
    if (!pulled) return null;
    emit('changed', 'epicerie');
    return pulled;
}

export function takeEpicerieForVault(cid) {
    const E = ensureEpicerie();
    const c = epicerieOf(cid);
    if (!c || epicerieStock(cid) < 1) return null;
    const topQ = epicerieBestQuality(cid);
    const pulled = pullEpicerieUnits(E, cid, 1, topQ);
    if (!pulled) return null;
    emit('changed', 'epicerie');
    return {
        cid: c.id,
        name: c.name,
        kind: c.kind,
        base: c.base,
        vessel: c.vessel,
        ings: [...(c.ings || [])],
        bases: [...(c.bases || [])],
        terroirs: [...(c.terroirs || [])],
        stars: c.stars || 1,
        classic: c.classic || null,
        cuvee: !!c.cuvee,
        q: topQ,
        value: Math.round(c.value * QUALITY[topQ].mult),
    };
}

export function restoreEpicerieFromVault(ep) {
    if (!ep || !ep.cid) return false;
    const E = ensureEpicerie();
    E.stock[ep.cid] = (E.stock[ep.cid] || 0) + 1;
    if (ep.q) addEpicerieQuality(E, ep.cid, ep.q, 1);
    emit('changed', 'epicerie');
    return true;
}

export const epTransportOk = () => epicerieOpen() && myEpiceries().some(c => (c.made || 0) > 0);

export function epReq() {
    const madeKinds = [...new Set(myEpiceries().filter(c => (c.made || 0) > 0).map(c => c.kind))];
    const pool = [...madeKinds, ...EPICERIE_KIND_IDS, null, null];
    const kind = pickRand(pool);
    const minStars = Math.random() < 0.4 ? 2 : 1;
    const minTerroirs = Math.random() < 0.35 ? 2 : 1;
    return { kind, minStars, minTerroirs };
}

export const epReqTxt = req => {
    const k = req && req.kind && EPICERIE_KINDS[req.kind] ? EPICERIE_KINDS[req.kind].full : 'Épicerie fine';
    const parts = [k];
    if (req && req.minStars >= 2) parts.push(`${req.minStars}★+`);
    if (req && req.minTerroirs >= 2) parts.push(`${req.minTerroirs} terroirs+`);
    return parts.join(', ');
};

export const epReqTag = req => {
    const parts = [];
    if (req && req.kind && EPICERIE_KINDS[req.kind]) parts.push(EPICERIE_KINDS[req.kind].name.toLowerCase());
    if (req && req.minStars >= 2) parts.push(`${req.minStars}★+`);
    if (req && req.minTerroirs >= 2) parts.push(`${req.minTerroirs} terr.`);
    return parts.join(' · ');
};

const epFits = (c, req) =>
    !!c &&
    epicerieStock(c.id) > 0 &&
    (!req || ((!req.kind || c.kind === req.kind) && (c.stars || 0) >= (req.minStars || 0) && (c.terroirs || []).length >= (req.minTerroirs || 1)));

export function epEstimate(req) {
    const all = myEpiceries().filter(c => (c.made || 0) > 0);
    const matching = all.filter(
        c => !req || ((!req.kind || c.kind === req.kind) && (c.stars || 0) >= (req.minStars || 0) && (c.terroirs || []).length >= (req.minTerroirs || 1)),
    );
    const list = matching.length ? matching : all;
    if (!list.length) return 320;
    return Math.max(200, Math.round(list.reduce((a, c) => a + (c.value || 320), 0) / list.length));
}

export const epHave = req =>
    myEpiceries()
        .filter(c => epFits(c, req))
        .reduce((a, c) => a + epicerieStock(c.id), 0);

export function pullEp(req, n) {
    if (epHave(req) < n) return 0;
    const E = ensureEpicerie();
    const list = myEpiceries()
        .filter(c => epFits(c, req))
        .sort((a, b) => (a.value || 0) - (b.value || 0));
    let left = n;
    let val = 0;
    for (const c of list) {
        if (left <= 0) break;
        const have = epicerieStock(c.id);
        const take = Math.min(left, have);
        if (take <= 0) continue;
        const pulled = pullEpicerieUnits(E, c.id, take, 0);
        if (!pulled) continue;
        val += Math.round((c.value || 320) * pulled.multSum);
        left -= take;
    }
    emit('changed', 'epicerie');
    return val;
}
