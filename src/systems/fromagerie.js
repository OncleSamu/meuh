// 1.195 : Moteur de La Fromagerie d’Artisan (Atelier › Créations).
// 11 laits des 6 terroirs, 6 croûtes/affinages, 20 cœurs de terroir, 6 moules, 5 supports, 5 sceaux,
// 18 Grands Classiques, claies d'affinage avec geste gratuit « Retourner & Brosser » (Affinage Maître),
// mode Boucle hors-ligne, Commandes de la vallée, Cadeaux, Carnet (5 paliers, +2 Rubans) et passerelles Table/Maison.

import { state, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { toast, sfx, emit, burst } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { QUALITY, QX } from '../data/farm.js';
import { VILLAGERS } from '../data/village.js';
import {
    FROMAGE_LVL,
    FROMAGE_BATCH,
    FROMAGE_MAX_CREATIONS,
    FROMAGE_CARE_REDUCE,
    FROMAGE_SHAPES,
    FROMAGE_BOARDS,
    FROMAGE_SEALS,
    FROMAGE_MILKS,
    FROMAGE_RINDS,
    FROMAGE_HEARTS,
    FROMAGE_MILK_BY_ID,
    FROMAGE_RIND_BY_ID,
    FROMAGE_HEART_BY_ID,
    FROMAGE_SHAPE_BY_ID,
    FROMAGE_BOARD_BY_ID,
    FROMAGE_SEAL_BY_ID,
    FROMAGE_CLASSICS,
    FROMAGE_BOOK_TIERS,
} from '../data/fromagerie.js';
import { earn, addXp } from './player.js';
import { clampQuality, qual } from './farm.js';
import { addFriendship } from './village.js';
import { addRenom } from './renom.js';
import { domLvl, domStepSum } from './estate.js';
import { metierArtisan } from './metier.js';
import { kidFx } from './family.js';
import { presentVillagers } from './home.js';
import { plainRanks, QK } from './genetics.js';

const pickRand = arr => arr[Math.floor(Math.random() * arr.length)];
const bestOn = () => !!(state.genetics && state.genetics.bestFirst);

const ORDERS_MAX = 3;
const ORDERS_EVERY = 900; // 15 min
const ORDERS_PAY_MULT = 1.75;
const DEMAND_HALF = 1800; // 30 min
const DEMAND_DROP = 0.035;
const DEMAND_FLOOR = 0.72;

// Villagers qui aiment particulièrement les beaux plateaux de fromages (+2 amitié bonus)
const FROMAGE_RIND_PREFS = {
    claire: 'fleurie',
    bernard: 'lavee_biere',
    pierre: 'pressee',
    jeanne: 'cendree',
    celeste: 'lavee_vin',
    marcel: 'persillee',
    martin: 'pressee',
    sophie: 'fleurie',
    henri: 'lavee_vin',
    alice: 'cendree',
};

// ---------------- Ouverture & Claies d'affinage ----------------
export const fromageOpen = () => state.level >= FROMAGE_LVL;

export function fromageShelfCap() {
    if (!fromageOpen()) return 0;
    const k = domLvl('kitchen');
    return 2 + (k >= 2 ? 1 : 0) + (k >= 5 || state.level >= 55 ? 1 : 0);
}

function defaultDraft() {
    return {
        milk: 'milk',
        rind: 'fleurie',
        heart: null,
        shape: 'meule',
        board: 'planche',
        seal: 'vallee',
    };
}

export function ensureFromagerie() {
    if (!state.fromagerie || typeof state.fromagerie !== 'object') {
        state.fromagerie = {
            draft: defaultDraft(),
            shelves: [],
            creations: {},
            stock: {},
            q: {},
            book: {},
            claimed: {},
            usedMilks: {},
            usedRinds: {},
            usedHearts: {},
            usedShapes: {},
            orders: [],
            nextOrderAt: 0,
            demand: {},
            gifts: { day: state.day || 1, given: {} },
            total: 0,
            sold: 0,
            bestVal: 0,
            seq: 1,
        };
    }
    const F = state.fromagerie;
    F.draft = F.draft && typeof F.draft === 'object' ? F.draft : defaultDraft();
    if (!FROMAGE_MILK_BY_ID[F.draft.milk]) F.draft.milk = 'milk';
    if (!FROMAGE_RIND_BY_ID[F.draft.rind]) F.draft.rind = 'fleurie';
    if (F.draft.heart && !FROMAGE_HEART_BY_ID[F.draft.heart]) F.draft.heart = null;
    if (!FROMAGE_SHAPE_BY_ID[F.draft.shape]) F.draft.shape = 'meule';
    if (!FROMAGE_BOARD_BY_ID[F.draft.board]) F.draft.board = 'planche';
    if (!FROMAGE_SEAL_BY_ID[F.draft.seal]) F.draft.seal = 'vallee';
    F.shelves = Array.isArray(F.shelves) ? F.shelves : [];
    const cap = fromageShelfCap();
    while (F.shelves.length < cap) F.shelves.push(null);
    F.creations = F.creations && typeof F.creations === 'object' ? F.creations : {};
    F.stock = F.stock && typeof F.stock === 'object' ? F.stock : {};
    F.q = F.q && typeof F.q === 'object' ? F.q : {};
    F.book = F.book && typeof F.book === 'object' ? F.book : {};
    F.claimed = F.claimed && typeof F.claimed === 'object' ? F.claimed : {};
    F.usedMilks = F.usedMilks && typeof F.usedMilks === 'object' ? F.usedMilks : {};
    F.usedRinds = F.usedRinds && typeof F.usedRinds === 'object' ? F.usedRinds : {};
    F.usedHearts = F.usedHearts && typeof F.usedHearts === 'object' ? F.usedHearts : {};
    F.usedShapes = F.usedShapes && typeof F.usedShapes === 'object' ? F.usedShapes : {};
    for (const c of Object.values(F.creations)) {
        if (!c) continue;
        if (c.milk) F.usedMilks[c.milk] = true;
        if (c.rind) F.usedRinds[c.rind] = true;
        if (c.heart) F.usedHearts[c.heart] = true;
        if (c.shape) F.usedShapes[c.shape] = true;
    }
    F.orders = Array.isArray(F.orders) ? F.orders : [];
    F.demand = F.demand && typeof F.demand === 'object' ? F.demand : {};
    const day = state.day || 1;
    if (!F.gifts || F.gifts.day !== day) F.gifts = { day, given: {} };
    if (!Number.isFinite(F.total)) F.total = 0;
    if (!Number.isFinite(F.sold)) F.sold = 0;
    if (!Number.isFinite(F.bestVal)) F.bestVal = 0;
    if (!Number.isFinite(F.seq)) F.seq = 1;
    if (!Number.isFinite(F.nextOrderAt)) F.nextOrderAt = 0;
    return F;
}

export const fromageDraft = () => ensureFromagerie().draft;

// ---------------- Personnalisation du brouillon ----------------
export function setFromageMilk(id) {
    if (!FROMAGE_MILK_BY_ID[id]) return false;
    fromageDraft().milk = id;
    sfx('click');
    return true;
}

export function setFromageRind(id) {
    if (!FROMAGE_RIND_BY_ID[id]) return false;
    fromageDraft().rind = id;
    sfx('click');
    return true;
}

export function setFromageHeart(id) {
    if (id && !FROMAGE_HEART_BY_ID[id]) return false;
    fromageDraft().heart = id || null;
    sfx('click');
    return true;
}

export function setFromageShape(id) {
    if (!FROMAGE_SHAPE_BY_ID[id]) return false;
    fromageDraft().shape = id;
    sfx('click');
    return true;
}

export function setFromageBoard(id) {
    if (!FROMAGE_BOARD_BY_ID[id]) return false;
    fromageDraft().board = id;
    sfx('click');
    return true;
}

export function setFromageSeal(id) {
    if (!FROMAGE_SEAL_BY_ID[id]) return false;
    fromageDraft().seal = id;
    sfx('click');
    return true;
}

export function fromageLoadClassic(classicId) {
    const cl = FROMAGE_CLASSICS.find(c => c.id === classicId);
    if (!cl) return false;
    const d = fromageDraft();
    d.milk = cl.milk;
    d.rind = cl.rind;
    d.heart = cl.heart || null;
    d.shape = cl.shape || 'meule';
    d.board = cl.board || 'planche';
    d.seal = cl.seal || 'vallee';
    sfx('click');
    return true;
}

export function fromageLoadCreation(cid) {
    const c = fromageOf(cid);
    if (!c) return false;
    const d = fromageDraft();
    d.milk = c.milk;
    d.rind = c.rind;
    d.heart = c.heart || null;
    d.shape = c.shape || 'meule';
    d.board = c.board || 'planche';
    d.seal = c.seal || 'vallee';
    sfx('click');
    return true;
}

// ---------------- Harmonie, Grands Classiques & Prévisualisation ----------------
export function fromageClassicMatch(spec) {
    if (!spec) return null;
    const h = spec.heart || null;
    return FROMAGE_CLASSICS.find(c => c.milk === spec.milk && c.rind === spec.rind && (c.heart || null) === h) || null;
}

export function fromageCost(spec) {
    const milk = FROMAGE_MILK_BY_ID[spec?.milk] || FROMAGE_MILK_BY_ID.milk;
    const rind = FROMAGE_RIND_BY_ID[spec?.rind] || FROMAGE_RIND_BY_ID.fleurie;
    const heart = spec?.heart ? FROMAGE_HEART_BY_ID[spec.heart] || null : null;
    const items = { [milk.id]: milk.qty || 2 };
    if (rind.need) items[rind.need] = (items[rind.need] || 0) + 1;
    if (heart) items[heart.id] = (items[heart.id] || 0) + 1;
    return items;
}

export function fromageSig(spec) {
    return `${spec.milk}|${spec.rind}|${spec.heart || 'pur'}|${spec.shape}|${spec.board}|${spec.seal}`;
}

export function fromageAutoName(spec, classic = null) {
    if (classic) return classic.name;
    const shapeNames = {
        meule: 'Meule',
        tomme: 'Tomme',
        buche: 'Bûche',
        pyramide: 'Pyramide',
        coeur: 'Cœur',
        etoile: 'Étoile',
    };
    const rindAdj = {
        fleurie: 'fleurie',
        pressee: 'd’alpage',
        persillee: 'persillée',
        cendree: 'cendrée',
        lavee_vin: 'au vin',
        lavee_biere: 'd’abbaye',
    };
    const milk = FROMAGE_MILK_BY_ID[spec?.milk] || FROMAGE_MILK_BY_ID.milk;
    const heart = spec?.heart ? FROMAGE_HEART_BY_ID[spec.heart] : null;
    const base = `${shapeNames[spec?.shape] || 'Tomme'} ${rindAdj[spec?.rind] || ''}`.trim();
    const ofMilk = milk.id === 'milk' ? '' : ` · ${milk.short}`;
    const withHeart = heart ? ` (${heart.short})` : '';
    return `${base}${ofMilk}${withHeart}`.slice(0, 48);
}

function estimateBaseQuality(costItems) {
    let pts = 0;
    let units = 0;
    for (const [id, n] of Object.entries(costItems)) {
        units += n;
        if (!bestOn()) continue;
        const free = plainRanks(id);
        let left = n;
        for (const r of [4, 3, 2, 1]) {
            const t = Math.min(left, free[r]);
            left -= t;
            pts += t * r;
        }
    }
    return units ? Math.min(4, Math.floor(pts / units + 0.35)) : 0;
}

export function fromagePreview(draftOverride = null) {
    const F = ensureFromagerie();
    const d = draftOverride || F.draft;
    const milk = FROMAGE_MILK_BY_ID[d.milk] || FROMAGE_MILK_BY_ID.milk;
    const rind = FROMAGE_RIND_BY_ID[d.rind] || FROMAGE_RIND_BY_ID.fleurie;
    const heart = d.heart ? FROMAGE_HEART_BY_ID[d.heart] || null : null;
    const shape = FROMAGE_SHAPE_BY_ID[d.shape] || FROMAGE_SHAPES[0];
    const board = FROMAGE_BOARD_BY_ID[d.board] || FROMAGE_BOARDS[0];
    const seal = FROMAGE_SEAL_BY_ID[d.seal] || FROMAGE_SEALS[0];

    const spec = { milk: milk.id, rind: rind.id, heart: heart ? heart.id : null, shape: shape.id, board: board.id, seal: seal.id };
    const classic = fromageClassicMatch(spec);
    const crossTerroir = !!(heart && milk.region !== heart.region);
    const cost = fromageCost(spec);
    const missItems = Object.entries(cost).filter(([id, n]) => (state.inventory[id] || 0) < n);

    const reasons = [];
    let stars = 1;
    if (classic) {
        stars = 3;
        reasons.push(`Grand Classique : ${classic.name} (+30 % valeur)`);
    }
    if (crossTerroir) {
        stars = Math.min(3, stars + 1);
        reasons.push('Terroirs croisés : lait & cœur de deux régions (+20 %)');
    }
    if (rind.need) {
        stars = Math.min(3, stars + 1);
        reasons.push(`Affinage noble : ${rind.name.toLowerCase()}`);
    } else if (heart && !crossTerroir && !classic) {
        stars = Math.min(3, stars + 1);
        reasons.push(`Garniture : ${heart.name}`);
    }
    if (!reasons.length) reasons.push('Pur lait traditionnel : ajoutez un cœur ou une croûte lavée pour enrichir !');

    let raw = 0;
    for (const [id, n] of Object.entries(cost)) {
        raw += (ITEMS[id]?.sell || 50) * n;
    }
    const baseMult = 2.05 * milk.mult * rind.mult * (heart ? heart.mult : 1.0) * (shape.bonus || 1.0);
    const starBonus = stars === 3 ? 1.22 : stars === 2 ? 1.1 : 1.0;
    const classicMult = classic ? 1.3 : 1.0;
    const crossMult = crossTerroir ? 1.2 : 1.0;
    const galerieMult = 1 + domStepSum('galerie', 'val');
    const value = Math.max(120, Math.round((raw * baseMult * starBonus * classicMult * crossMult * galerieMult) / FROMAGE_BATCH / 5) * 5);

    const time = Math.max(
        180,
        Math.round(milk.time * rind.timeMult * (1 - 0.05 * skill('quickHands'))),
    );
    const q = estimateBaseQuality(cost);
    const freeShelf = F.shelves.findIndex(sh => !sh);
    const sig = fromageSig(spec);
    const known = Object.values(F.creations).some(c => c.sig === sig);
    const atCap = !known && Object.keys(F.creations).length >= FROMAGE_MAX_CREATIONS;

    return {
        ...spec,
        milkDef: milk,
        rindDef: rind,
        heartDef: heart,
        shapeDef: shape,
        boardDef: board,
        sealDef: seal,
        classic,
        crossTerroir,
        stars,
        reasons,
        cost,
        missItems,
        can: missItems.length === 0 && !atCap,
        atCap,
        batch: FROMAGE_BATCH,
        value,
        time,
        q,
        freeShelf,
        sig,
        known,
        name: fromageAutoName(spec, classic),
    };
}

// Meilleur accord faisable avec le stock actuel (privilégie un Grand Classique non découvert)
export function fromageBestAccord() {
    const F = ensureFromagerie();
    const sortedClassics = [...FROMAGE_CLASSICS].sort((a, b) => (F.book[a.id] ? 1 : 0) - (F.book[b.id] ? 1 : 0));
    for (const cl of sortedClassics) {
        const cost = fromageCost(cl);
        if (Object.entries(cost).every(([id, n]) => (state.inventory[id] || 0) >= n)) {
            fromageLoadClassic(cl.id);
            sfx('pop');
            return true;
        }
    }
    const availMilks = FROMAGE_MILKS.filter(m => (state.inventory[m.id] || 0) >= (m.qty || 2)).sort(
        (a, b) => (ITEMS[b.id]?.sell || 0) * b.mult - (ITEMS[a.id]?.sell || 0) * a.mult,
    );
    if (!availMilks.length) {
        toast('Aucun lait disponible en stock pour lancer une meule.', ['ui', 'fromagerie']);
        return false;
    }
    const milk = availMilks[0];
    const availRinds = FROMAGE_RINDS.filter(r => !r.need || (state.inventory[r.need] || 0) >= 1).sort((a, b) => b.mult - a.mult);
    const rind = availRinds[0] || FROMAGE_RINDS[0];
    const availHearts = FROMAGE_HEARTS.filter(h => (state.inventory[h.id] || 0) >= 1).sort((a, b) => {
        const scoreA = (ITEMS[a.id]?.sell || 0) * a.mult * (a.region !== milk.region ? 1.25 : 1);
        const scoreB = (ITEMS[b.id]?.sell || 0) * b.mult * (b.region !== milk.region ? 1.25 : 1);
        return scoreB - scoreA;
    });
    const d = fromageDraft();
    d.milk = milk.id;
    d.rind = rind.id;
    d.heart = availHearts.length ? availHearts[0].id : null;
    sfx('pop');
    return true;
}

// ---------------- Prélèvement, Claies & Geste « Retourner & Brosser » ----------------
function consumeCost(costItems) {
    for (const [id, n] of Object.entries(costItems)) {
        if ((state.inventory[id] || 0) < n) return null;
    }
    let pts = 0;
    let units = 0;
    for (const [id, n] of Object.entries(costItems)) {
        units += n;
        if (bestOn() && state.quality && state.quality[id]) {
            const q = qual(id);
            const free = plainRanks(id);
            let left = n;
            for (const r of [4, 3, 2, 1]) {
                const t = Math.min(left, free[r]);
                q[QK[r]] -= t;
                left -= t;
                pts += t * r;
            }
        }
        state.inventory[id] -= n;
        clampQuality(id);
    }
    return units ? Math.min(4, Math.floor(pts / units + 0.35)) : 0;
}

export function fromageStart(draftOverride = null, customName = '', loop = false, silent = false) {
    if (!fromageOpen()) return false;
    const F = ensureFromagerie();
    const pv = fromagePreview(draftOverride);
    if (!pv.can || pv.freeShelf < 0) return false;
    const baseQ = consumeCost(pv.cost);
    if (baseQ === null) return false;
    const cleanName = String(customName || '').trim().slice(0, 36);
    const t = now();
    const durMs = Math.round((pv.time * 1000) / kidFx('creations'));
    F.shelves[pv.freeShelf] = {
        pv: {
            milk: pv.milk,
            rind: pv.rind,
            heart: pv.heart,
            shape: pv.shape,
            board: pv.board,
            seal: pv.seal,
            stars: pv.stars,
            crossTerroir: pv.crossTerroir,
            classic: pv.classic ? pv.classic.id : null,
            batch: pv.batch,
            value: pv.value,
            sig: pv.sig,
            name: cleanName || (draftOverride && draftOverride.name) || pv.name,
        },
        baseQ,
        start: t,
        until: t + durMs,
        durMs,
        cared: false,
        loop: !!loop,
        ready: false,
    };
    if (!silent) {
        sfx('machine');
        emit('changed', 'fromagerie');
    }
    return true;
}

export function fromageRestart(cid, loop = false) {
    const c = fromageOf(cid);
    if (!c) return false;
    return fromageStart(c, c.name, loop, false);
}

export function fromageToggleLoop(idx) {
    const F = ensureFromagerie();
    const sh = F.shelves[idx];
    if (!sh) return false;
    sh.loop = !sh.loop;
    sfx('click');
    emit('changed', 'fromagerie');
    return true;
}

export const fromageShelfReady = sh => !!(sh && (sh.ready || now() >= sh.until));
export const fromageShelfCanCare = sh => !!(sh && !fromageShelfReady(sh) && !sh.cared);

// Geste gratuit pendant l'affinage : « Retourner & Brosser » → −15 % temps restant, +25 % valeur & +1 qualité (Affinage Maître)
export function fromageCare(idx) {
    const F = ensureFromagerie();
    const sh = F.shelves[idx];
    if (!fromageShelfCanCare(sh)) return false;
    const t = now();
    const rem = Math.max(0, sh.until - t);
    sh.cared = true;
    sh.until = t + Math.round(rem * (1 - FROMAGE_CARE_REDUCE));
    if (sh.until <= t) sh.ready = true;
    addXp(20);
    sfx('pop');
    toast('Meule retournée et brossée : Affinage Maître (+25 % valeur et +1 qualité) !', ['ui', 'fromagerie']);
    emit('changed', 'fromagerie');
    return true;
}

function addFromageQuality(F, cid, qRank, qty) {
    if (qRank <= 0 || qty <= 0) return;
    const k = QX.keys[qRank];
    if (!k) return;
    F.q[cid] = F.q[cid] || { s: 0, g: 0, p: 0, d: 0 };
    F.q[cid][k] = (F.q[cid][k] || 0) + qty;
}

export function fromageCollect(idx, silent = false) {
    const F = ensureFromagerie();
    const sh = F.shelves[idx];
    if (!sh || !fromageShelfReady(sh)) return null;
    const wasLoop = !!sh.loop;
    F.shelves[idx] = null;
    const pv = sh.pv;
    const cared = !!sh.cared;
    const finalQ = Math.min(4, (sh.baseQ || 0) + (cared ? 1 : 0));
    const finalVal = Math.round((pv.value * (cared ? 1.25 : 1)) / 5) * 5;

    let existing = Object.values(F.creations).find(x => x.sig === pv.sig);
    if (!existing) {
        const id = 'fm' + F.seq++;
        existing = {
            id,
            sig: pv.sig,
            milk: pv.milk,
            rind: pv.rind,
            heart: pv.heart || null,
            shape: pv.shape,
            board: pv.board,
            seal: pv.seal,
            name: pv.name,
            stars: pv.stars,
            crossTerroir: !!pv.crossTerroir,
            classic: pv.classic || null,
            cared,
            value: finalVal,
            fav: false,
            made: 0,
        };
        F.creations[id] = existing;
    } else {
        if (finalVal > existing.value) existing.value = finalVal;
        if (cared) existing.cared = true;
    }
    existing.made = (existing.made || 0) + pv.batch;
    F.stock[existing.id] = (F.stock[existing.id] || 0) + pv.batch;
    addFromageQuality(F, existing.id, finalQ, pv.batch);
    F.total = (F.total || 0) + pv.batch;
    if (finalVal > (F.bestVal || 0)) F.bestVal = finalVal;

    state.stats.fromages = (state.stats.fromages || 0) + pv.batch;
    if (existing.milk) F.usedMilks[existing.milk] = true;
    if (existing.rind) F.usedRinds[existing.rind] = true;
    if (existing.heart) F.usedHearts[existing.heart] = true;
    if (existing.shape) F.usedShapes[existing.shape] = true;
    if (existing.classic && !F.book[existing.classic]) {
        F.book[existing.classic] = true;
        if (!silent) toast(`Grand Classique fromager découvert : ${existing.name} !`, ['ui', 'fromagerie']);
    }
    addXp(Math.round(45 + pv.stars * 22 + (cared ? 24 : 0) + (pv.crossTerroir ? 18 : 0)));

    if (wasLoop) {
        fromageStart(existing, existing.name, true, true);
    }
    if (!silent) {
        sfx(cared ? 'level' : 'harvest');
        emit('changed', 'fromagerie');
    }
    return { id: existing.id, qty: pv.batch, q: finalQ, cared };
}

export function fromageCollectAll() {
    const F = ensureFromagerie();
    let count = 0;
    for (let i = 0; i < F.shelves.length; i++) {
        if (F.shelves[i] && fromageShelfReady(F.shelves[i]) && fromageCollect(i)) count++;
    }
    return count;
}

// ---------------- Stock, Qualités, Vente, Favoris, Renommage & Suppression ----------------
export const fromageOf = id => (state.fromagerie && state.fromagerie.creations && state.fromagerie.creations[id]) || null;
export const fromageStock = id => (state.fromagerie && state.fromagerie.stock && state.fromagerie.stock[id]) || 0;
export const fromageQual = id => (state.fromagerie && state.fromagerie.q && state.fromagerie.q[id]) || { s: 0, g: 0, p: 0, d: 0 };
export const myFromages = () => (state.fromagerie && state.fromagerie.creations ? Object.values(state.fromagerie.creations) : []);

function pullFromageUnits(F, cid, qty, minQ = 0) {
    const total = F.stock[cid] || 0;
    if (total < qty) return null;
    const q = (F.q[cid] = F.q[cid] || { s: 0, g: 0, p: 0, d: 0 });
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
    F.stock[cid] = total - qty;
    return { multSum, topQ };
}

export function takeFromageUnitsForUse(cid, n = 1) {
    const F = ensureFromagerie();
    return !!pullFromageUnits(F, cid, n, 0);
}

function fromageDemandMult(F, cid) {
    const d = F.demand[cid];
    if (!d || !d.n) return 1;
    const elapsed = Math.max(0, (now() - d.at) / 1000);
    const eff = d.n * Math.pow(0.5, elapsed / DEMAND_HALF);
    return Math.max(DEMAND_FLOOR, 1 - eff * DEMAND_DROP);
}

export function fromagePrice(cid) {
    const c = fromageOf(cid);
    if (!c) return 0;
    const F = ensureFromagerie();
    return Math.max(40, Math.round((c.value * fromageDemandMult(F, cid) * metierArtisan()) / 5) * 5);
}

export function fromageSell(cid, qty = 1, at) {
    const F = ensureFromagerie();
    const c = fromageOf(cid);
    if (!c || qty <= 0) return false;
    const pulled = pullFromageUnits(F, cid, qty, 0);
    if (!pulled) return false;
    const unit = fromagePrice(cid);
    const total = Math.round(unit * pulled.multSum);
    const d = F.demand[cid] || { n: 0, at: now() };
    const elapsed = Math.max(0, (now() - d.at) / 1000);
    F.demand[cid] = { n: d.n * Math.pow(0.5, elapsed / DEMAND_HALF) + qty, at: now() };
    F.sold = (F.sold || 0) + qty;
    state.income.fromagerie = (state.income.fromagerie || 0) + total;
    earn(total, at);
    addXp(Math.round(qty * 12));
    sfx('coin');
    emit('changed', 'fromagerie');
    return true;
}

export function fromageRename(cid, name) {
    const c = fromageOf(cid);
    const clean = String(name || '').trim().slice(0, 36);
    if (!c || !clean) return false;
    c.name = clean;
    return true;
}

export const isFromageFav = cid => !!(fromageOf(cid) && fromageOf(cid).fav);

export function fromageToggleFav(cid) {
    const c = fromageOf(cid);
    if (!c) return false;
    c.fav = !c.fav;
    sfx('click');
    return true;
}

export function fromageDelete(cid) {
    const F = ensureFromagerie();
    const c = F.creations[cid];
    if (!c) return false;
    if ((F.shelves || []).some(sh => sh && sh.pv && sh.pv.sig === c.sig)) {
        toast('Ce fromage s’affine encore sur une claie', ['ui', 'fromagerie']);
        sfx('error');
        return false;
    }
    delete F.creations[cid];
    delete F.stock[cid];
    if (F.q) delete F.q[cid];
    if (F.demand) delete F.demand[cid];
    sfx('click');
    toast(`Fromage « ${c.name} » retiré du plateau`, ['ui', 'fromagerie']);
    emit('changed', 'fromagerie');
    return true;
}

// ---------------- Cadeaux aux villageois ----------------
export function fromageGiftPts(vid, cid) {
    const c = fromageOf(cid);
    if (!c) return 0;
    let pts = 3 + (c.stars || 1);
    if (FROMAGE_RIND_PREFS[vid] === c.rind) pts += 2;
    if (c.cared) pts += 1;
    if (c.classic) pts += 2;
    return pts;
}

export function fromageGift(vid, cid) {
    const F = ensureFromagerie();
    const c = fromageOf(cid);
    if (!c || !VILLAGERS[vid] || F.gifts.given[vid]) return false;
    const pulled = pullFromageUnits(F, cid, 1, 0);
    if (!pulled) return false;
    F.gifts.given[vid] = true;
    const pts = fromageGiftPts(vid, cid);
    addFriendship(vid, pts);
    state.stats.fromageGifts = (state.stats.fromageGifts || 0) + 1;
    sfx('pop');
    toast(`${VILLAGERS[vid].name} se régale avec ${c.name} (+${pts} amitié) !`, ['ui', 'fromagerie']);
    emit('changed', 'fromagerie');
    return true;
}

// ---------------- Commandes de la Fromagerie ----------------
function makeFromageOrder(t) {
    const pool = presentVillagers().filter(v => VILLAGERS[v]);
    const vid = pool.length ? pickRand(pool) : 'claire';
    const prefRind = FROMAGE_RIND_PREFS[vid];
    const rind = Math.random() < 0.65 && prefRind ? prefRind : Math.random() < 0.55 ? pickRand(FROMAGE_RINDS).id : null;
    const needHeart = Math.random() < 0.45;
    const minStars = Math.random() < 0.45 ? 2 : 1;
    const minQ = Math.random() < 0.25 ? 1 : 0;
    const qty = 1 + Math.floor(Math.random() * 2);
    return {
        id: 'fo' + Math.floor(t) + Math.floor(Math.random() * 999),
        vid,
        rind,
        needHeart,
        minStars,
        minQ,
        qty,
    };
}

export function fromageOrderText(o) {
    const r = o.rind ? FROMAGE_RIND_BY_ID[o.rind]?.name.toLowerCase() : 'fromage d’artisan';
    const parts = [`${o.qty} × ${r}`];
    if (o.needHeart) parts.push('garni (avec cœur)');
    if (o.minStars >= 2) parts.push(`${o.minStars}★+`);
    if (o.minQ > 0) parts.push(`qualité ${QUALITY[o.minQ].name}+`);
    return parts.join(' · ');
}

export function fromageOrderMatches(o) {
    if (!o) return [];
    const F = ensureFromagerie();
    return myFromages().filter(c => {
        if (o.rind && c.rind !== o.rind) return false;
        if (o.needHeart && !c.heart) return false;
        if ((c.stars || 0) < (o.minStars || 0)) return false;
        const total = F.stock[c.id] || 0;
        if (total < o.qty) return false;
        if (!o.minQ) return true;
        const q = fromageQual(c.id);
        const ord = Math.max(0, total - (q.s + q.g + q.p + q.d));
        const avail = [ord, q.s, q.g, q.p, q.d];
        return avail.slice(o.minQ).reduce((a, b) => a + b, 0) >= o.qty;
    });
}

export function fromageOrderPay(o, cid) {
    const unit = fromagePrice(cid);
    return Math.max(150, Math.round((unit * o.qty * ORDERS_PAY_MULT) / 5) * 5);
}

export function fromageDeliverOrder(oid, cid, at) {
    const F = ensureFromagerie();
    const idx = F.orders.findIndex(o => o.id === oid);
    if (idx < 0) return false;
    const o = F.orders[idx];
    const c = fromageOf(cid);
    if (!c) return false;
    if (o.rind && c.rind !== o.rind) return false;
    if (o.needHeart && !c.heart) return false;
    if ((c.stars || 0) < (o.minStars || 0)) return false;
    const pulled = pullFromageUnits(F, cid, o.qty, o.minQ || 0);
    if (!pulled) return false;
    const baseUnit = fromagePrice(cid);
    const total = Math.max(150, Math.round((baseUnit * pulled.multSum * ORDERS_PAY_MULT) / 5) * 5);
    F.orders.splice(idx, 1);
    F.sold = (F.sold || 0) + o.qty;
    state.income.fromagerie = (state.income.fromagerie || 0) + total;
    earn(total, at);
    addXp(Math.round(55 + o.qty * 28));
    addRenom(1);
    if (VILLAGERS[o.vid]) addFriendship(o.vid, 4);
    state.stats.fromageOrders = (state.stats.fromageOrders || 0) + 1;
    sfx('level');
    burst(at, 'sparkle', 10);
    toast(`Commande fromagère livrée à ${VILLAGERS[o.vid]?.name || 'un client'} : +${total.toLocaleString('fr-FR')} pièces et +1 Renom !`, ['ui', 'fromagerie']);
    emit('changed', 'fromagerie');
    return true;
}

export function fromageOrdersReady() {
    if (!fromageOpen() || !state.fromagerie) return 0;
    return (state.fromagerie.orders || []).filter(o => fromageOrderMatches(o).length > 0).length;
}

// ---------------- Carnet du Maître Fromager (18 Grands Classiques + 5 paliers) ----------------
export function fromageBookCount() {
    if (!state.fromagerie || !state.fromagerie.book) return 0;
    return FROMAGE_CLASSICS.filter(c => state.fromagerie.book[c.id]).length;
}

export function fromageIngredientProgress() {
    const F = ensureFromagerie();
    const milksDone = FROMAGE_MILKS.filter(m => F.usedMilks[m.id]).length;
    const rindsDone = FROMAGE_RINDS.filter(r => F.usedRinds[r.id]).length;
    const heartsDone = FROMAGE_HEARTS.filter(h => F.usedHearts[h.id]).length;
    const shapesDone = FROMAGE_SHAPES.filter(s => F.usedShapes[s.id]).length;
    const milksTotal = FROMAGE_MILKS.length;
    const rindsTotal = FROMAGE_RINDS.length;
    const heartsTotal = FROMAGE_HEARTS.length;
    const shapesTotal = FROMAGE_SHAPES.length;
    return {
        milksDone,
        milksTotal,
        rindsDone,
        rindsTotal,
        heartsDone,
        heartsTotal,
        shapesDone,
        shapesTotal,
        totalDone: milksDone + rindsDone + heartsDone + shapesDone,
        totalAll: milksTotal + rindsTotal + heartsTotal + shapesTotal,
    };
}

export function fromageBookClaimable() {
    if (!fromageOpen() || !state.fromagerie) return 0;
    const n = fromageBookCount();
    const cl = state.fromagerie.claimed || {};
    return FROMAGE_BOOK_TIERS.filter(t => n >= t.need && !cl[t.id]).length;
}

export function fromageBookClaim(tierId, at) {
    if (!fromageOpen()) return false;
    const F = ensureFromagerie();
    const tier = FROMAGE_BOOK_TIERS.find(t => t.id === tierId);
    if (!tier || F.claimed[tier.id] || fromageBookCount() < tier.need) return false;
    F.claimed[tier.id] = true;
    earn(tier.coins, at);
    addRenom(tier.renom);
    if (tier.rubans > 0) {
        state.prestige.rubans = (state.prestige.rubans || 0) + tier.rubans;
    }
    sfx('level');
    burst(at, 'sparkle', 16);
    toast(
        `${tier.name} : +${tier.coins.toLocaleString('fr-FR')} pièces, +${tier.renom} Renom${tier.rubans ? ` et +${tier.rubans} Ruban` : ''} !`,
        ['ui', 'fromagerie'],
    );
    emit('changed', 'fromagerie');
    return true;
}

// ---------------- Boucle temps réel, Absence & Badges ----------------
export function fromagerieTick() {
    if (!fromageOpen()) return false;
    const F = ensureFromagerie();
    const t = now();
    let changed = false;
    for (let i = 0; i < F.shelves.length; i++) {
        const sh = F.shelves[i];
        if (!sh) continue;
        if (!sh.ready && t >= sh.until) {
            sh.ready = true;
            changed = true;
        }
        if (sh.ready && sh.loop) {
            fromageCollect(i, true);
            changed = true;
        }
    }
    if (F.orders.length < ORDERS_MAX && t >= F.nextOrderAt) {
        F.orders.push(makeFromageOrder(t));
        F.nextOrderAt = t + ORDERS_EVERY * 1000;
        changed = true;
    }
    return changed;
}

export function fromagerieOffline() {
    if (!fromageOpen() || !state.fromagerie) return 0;
    const F = ensureFromagerie();
    const t = now();
    let readyCount = 0;
    for (let i = 0; i < F.shelves.length; i++) {
        let guard = 0;
        while (F.shelves[i] && t >= F.shelves[i].until && guard < 24) {
            guard++;
            const sh = F.shelves[i];
            sh.ready = true;
            if (sh.loop) {
                const dur = sh.durMs || Math.max(180000, sh.until - sh.start);
                const finishAt = sh.until;
                const res = fromageCollect(i, true);
                if (res) readyCount++;
                // Si une nouvelle meule s'est relancée sur la même claie, recale ses horaires à partir de finishAt
                const nextSh = F.shelves[i];
                if (nextSh && nextSh.pv) {
                    nextSh.start = finishAt;
                    nextSh.until = finishAt + dur;
                    nextSh.durMs = dur;
                    nextSh.ready = t >= nextSh.until;
                } else {
                    break;
                }
            } else {
                readyCount++;
                break;
            }
        }
    }
    while (F.orders.length < ORDERS_MAX && t >= F.nextOrderAt) {
        F.orders.push(makeFromageOrder(t));
        F.nextOrderAt = t + ORDERS_EVERY * 1000;
    }
    return readyCount;
}

export function fromageReadyCount() {
    if (!fromageOpen() || !state.fromagerie) return 0;
    return (state.fromagerie.shelves || []).filter(sh => fromageShelfReady(sh) && !sh.loop).length;
}

export function fromageCareCount() {
    if (!fromageOpen() || !state.fromagerie) return 0;
    return (state.fromagerie.shelves || []).filter(sh => fromageShelfCanCare(sh)).length;
}

export function fromageBadge() {
    if (!fromageOpen() || !state.fromagerie) return 0;
    return fromageReadyCount() + fromageCareCount() + fromageOrdersReady() + fromageBookClaimable();
}
