// 1.200 : Moteur de La Haute Pâtisserie (6e atelier de Créations, niv. 42)
// 7 couches personnalisables (architecture, base, crème, 0-2 inserts empilables, glaçage style×couleur,
// 0-2 décors, présentoir), geste gratuit Glacer/Flamber, boucle auto (direct & hors-ligne),
// Commandes de Cérémonie à critères visuels + gustatifs, Livre de recettes sauvegardées,
// Vitrine du Salon (3 gâteaux exposés), Carnet 18 Grands Classiques et passerelles Table/Camping/Maison/Armand.

import { jeune } from '../core/ferme.js';
import { state, skill } from '../core/state.js';
import { ITEMS } from '../data/items.js';
import { bestKnown } from './bestknown.js';
import { now } from '../core/clock.js';
import { toast, sfx, emit, burst } from '../core/bus.js';
import { QUALITY } from '../data/farm.js';
import { VILLAGERS } from '../data/village.js';
import {
    PAT_LVL,
    PAT_MAX_CREATIONS,
    PAT_CARE_REDUCE,
    PAT_SHAPES,
    PAT_SHAPE_BY_ID,
    PAT_BASES,
    PAT_BASE_BY_ID,
    PAT_CREAMS,
    PAT_CREAM_BY_ID,
    PAT_INSERTS,
    PAT_INSERT_BY_ID,
    PAT_GLAZE_STYLES,
    PAT_GLAZE_STYLE_BY_ID,
    PAT_GLAZE_COLORS,
    PAT_GLAZE_COLOR_BY_ID,
    PAT_DECOR_BY_ID,
    PAT_STAND_BY_ID,
    PAT_CLASSICS,
    PAT_BOOK_TIERS,
    PAT_CEREMONIES,
} from '../data/patisserie.js';
import { earn, addXp } from './player.js';
import { clampQuality, qual } from './farm.js';
import { addFriendship } from './village.js';
import { addRenom } from './renom.js';
import { domLvl, domStepSum, workFx } from './estate.js';
import { presentVillagers } from './home.js';
import { plainRanks, QK } from './genetics.js';
import { ambOn } from './lantern.js';

const pickRand = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const ORDERS_EVERY = 900; // 15 min
const DEMAND_HALF = 1800;
const DEMAND_DROP = 0.035;
const DEMAND_FLOOR = 0.72;

export const patisserieOpen = () => state.level >= PAT_LVL;

export function patisserieSlotCap() {
    if (!patisserieOpen()) return 0;
    const k = domLvl('annex');
    return 2 + (state.level >= 52 || k >= 2 ? 1 : 0) + (state.level >= 64 || k >= 4 ? 1 : 0) + domStepSum('galerie', 'patSlot');
}

function defaultDraft() {
    return {
        shape: 'entremet',
        base: 'almond',
        cream: 'vanilla',
        inserts: ['strawberry'],
        glazeStyle: 'miroir',
        glazeCol: 'rubis',
        decors: ['fruits'],
        stand: 'porcelaine',
        name: '',
    };
}

export function ensurePatisserie() {
    if (!state.patisserie || typeof state.patisserie !== 'object') {
        state.patisserie = {
            draft: defaultDraft(),
            slots: [],
            creations: {},
            stock: {},
            q: {},
            saved: [],
            salonShowcase: [null, null, null],
            book: {},
            claimed: {},
            usedBases: {},
            usedCreams: {},
            usedInserts: {},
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
    const P = state.patisserie;
    P.draft = P.draft && typeof P.draft === 'object' ? P.draft : defaultDraft();
    sanitizeDraft(P.draft);
    P.slots = Array.isArray(P.slots) ? P.slots : [];
    const cap = patisserieSlotCap();
    while (P.slots.length < cap) P.slots.push(null);
    P.creations = P.creations && typeof P.creations === 'object' ? P.creations : {};
    P.stock = P.stock && typeof P.stock === 'object' ? P.stock : {};
    P.q = P.q && typeof P.q === 'object' ? P.q : {};
    P.saved = Array.isArray(P.saved) ? P.saved : [];
    P.salonShowcase = Array.isArray(P.salonShowcase) ? P.salonShowcase.slice(0, 3) : [null, null, null];
    while (P.salonShowcase.length < 3) P.salonShowcase.push(null);
    P.book = P.book && typeof P.book === 'object' ? P.book : {};
    P.claimed = P.claimed && typeof P.claimed === 'object' ? P.claimed : {};
    P.usedBases = P.usedBases && typeof P.usedBases === 'object' ? P.usedBases : {};
    P.usedCreams = P.usedCreams && typeof P.usedCreams === 'object' ? P.usedCreams : {};
    P.usedInserts = P.usedInserts && typeof P.usedInserts === 'object' ? P.usedInserts : {};
    P.usedShapes = P.usedShapes && typeof P.usedShapes === 'object' ? P.usedShapes : {};
    P.orders = Array.isArray(P.orders) ? P.orders : [];
    P.demand = P.demand && typeof P.demand === 'object' ? P.demand : {};
    const day = state.day || 1;
    if (!P.gifts || P.gifts.day !== day) P.gifts = { day, given: {} };
    if (!P.seq) P.seq = 1;
    if (!P.total) P.total = 0;
    if (!P.sold) P.sold = 0;
    if (!P.bestVal) P.bestVal = 0;
    return P;
}

export function patShapeUnlocked(id) {
    const sh = PAT_SHAPE_BY_ID[id];
    return !!sh && state.level >= sh.lvl;
}

function sanitizeDraft(d) {
    if (!PAT_SHAPE_BY_ID[d.shape] || !patShapeUnlocked(d.shape)) d.shape = 'entremet';
    if (!PAT_BASE_BY_ID[d.base]) d.base = 'flour';
    if (!PAT_CREAM_BY_ID[d.cream]) d.cream = 'vanilla';
    d.inserts = (Array.isArray(d.inserts) ? d.inserts : []).filter(id => PAT_INSERT_BY_ID[id]).slice(0, 2);
    if (!PAT_GLAZE_STYLE_BY_ID[d.glazeStyle]) d.glazeStyle = 'miroir';
    if (!PAT_GLAZE_COLOR_BY_ID[d.glazeCol]) d.glazeCol = 'ivoire';
    d.decors = (Array.isArray(d.decors) ? d.decors : []).filter(id => PAT_DECOR_BY_ID[id]).slice(0, 2);
    if (!PAT_STAND_BY_ID[d.stand]) d.stand = 'porcelaine';
    d.name = String(d.name || '').slice(0, 28);
}

// Coût réel en ingrédients de la ferme (100 % IDs vérifiés dans ITEMS)
export function patCost(draft) {
    const d = draft || ensurePatisserie().draft;
    const isPiece = d.shape === 'pieceMontee';
    const mult = isPiece ? 2 : 1;
    const cost = {
        egg: 2 * mult,
        cream: 2 * mult,
        butter: 1 * mult,
        sugar: 2 * mult,
    };
    const add = (id, n) => {
        if (!id) return;
        cost[id] = (cost[id] || 0) + n;
    };
    add(d.base, 2 * mult);
    add(d.cream, 2 * mult);
    for (const ins of d.inserts || []) add(ins, 2 * mult);
    for (const dec of d.decors || []) {
        const def = PAT_DECOR_BY_ID[dec];
        if (def && def.item) add(def.item, 1);
    }
    return cost;
}

// la valeur des ingrédients d'une fournée
const patRaw = d => Object.entries(patCost(d)).reduce((a, [id, n]) => a + ((ITEMS[id] && ITEMS[id].sell) || 0) * n, 0);
// 1.218 : une fournée se vend toujours au moins 35 % de plus que ses ingrédients
export const PAT_MARGIN = 1.35;

export function canCraftPat(draft) {
    if (!patisserieOpen()) return false;
    const cost = patCost(draft);
    for (const [id, n] of Object.entries(cost)) {
        if ((state.inventory[id] || 0) < n) return false;
    }
    return true;
}

export function matchPatClassic(d) {
    const ins = d.inserts || [];
    for (const cl of PAT_CLASSICS) {
        if (cl.shape && cl.shape !== d.shape) continue;
        if (cl.base && cl.base !== d.base) continue;
        if (cl.cream && cl.cream !== d.cream) continue;
        if (cl.insert && !ins.includes(cl.insert)) continue;
        return cl;
    }
    return null;
}

export function autoPatName(d, classic = null) {
    if (d.name && d.name.trim()) return d.name.trim().slice(0, 28);
    if (classic) return classic.name;
    const sh = PAT_SHAPE_BY_ID[d.shape] || PAT_SHAPES[0];
    const cr = PAT_CREAM_BY_ID[d.cream] || PAT_CREAMS[0];
    const ins1 = d.inserts && d.inserts[0] ? PAT_INSERT_BY_ID[d.inserts[0]] : null;
    return `${sh.short} ${cr.short}${ins1 ? ` et ${ins1.short}` : ''}`.slice(0, 40);
}

export function previewPat(rawDraft) {
    const P = ensurePatisserie();
    const d = {
        ...(rawDraft || P.draft),
        inserts: [...((rawDraft || P.draft).inserts || [])],
        decors: [...((rawDraft || P.draft).decors || [])],
    };
    sanitizeDraft(d);

    const sh = PAT_SHAPE_BY_ID[d.shape];
    const base = PAT_BASE_BY_ID[d.base];
    const cream = PAT_CREAM_BY_ID[d.cream];
    const glzSt = PAT_GLAZE_STYLE_BY_ID[d.glazeStyle];
    const stand = PAT_STAND_BY_ID[d.stand];

    let crisp = base.axes.crisp + (cream.axes.crisp || 0);
    let melt = Math.round((base.axes.melt + cream.axes.melt) / 1.4);
    let fresh = base.axes.fresh + cream.axes.fresh;
    let rich = Math.round((base.axes.rich + cream.axes.rich) / 1.5);
    let insMult = 1.0;

    for (const id of d.inserts) {
        const ins = PAT_INSERT_BY_ID[id];
        if (!ins) continue;
        insMult *= ins.mult;
        crisp += ins.axes.crisp || 0;
        melt += ins.axes.melt || 0;
        fresh += ins.axes.fresh || 0;
        rich += ins.axes.rich || 0;
    }
    if (d.inserts.length === 2) insMult *= 1.12; // double strate harmonieuse

    let decMult = 1.0;
    for (const id of d.decors) {
        const dec = PAT_DECOR_BY_ID[id];
        if (dec) decMult *= dec.mult;
    }

    const axes = {
        crisp: clamp(Math.round(crisp), 1, 5),
        melt: clamp(Math.round(melt), 1, 5),
        fresh: clamp(Math.round(fresh), 1, 5),
        rich: clamp(Math.round(rich), 1, 5),
    };

    // Équilibre des 4 textures (l'idéal en haute pâtisserie : au moins 3 sur chaque axe contrasté)
    const minAx = Math.min(axes.crisp, axes.melt, axes.fresh, axes.rich);
    const sumAx = axes.crisp + axes.melt + axes.fresh + axes.rich;
    const balance = clamp(Math.round(52 + minAx * 10 + Math.min(18, sumAx) * 0.7), 50, 100);
    const balMult = 0.92 + (balance / 100) * 0.36; // 1.10 à 1.28

    const classic = matchPatClassic(d);
    const classicMult = classic ? 1.3 : 1.0;
    const galMult = 1 + domStepSum('galerie', 'val');

    const crafted = sh.basePrice * base.mult * cream.mult * insMult * glzSt.mult * decMult * stand.mult * balMult * classicMult;
    const unitPrice = Math.round(Math.max(crafted, (patRaw(d) * PAT_MARGIN) / sh.batch) * galMult);
    const speedMult = Math.max(0.45, (1 - 0.05 * skill('baker')) * (1 - workFx('orangerie')));
    const timeSec = Math.max(90, Math.round(sh.time * speedMult));
    const stars = classic || balance >= 88 ? 3 : balance >= 74 || d.inserts.length === 2 ? 2 : 1;
    const reasons = [];
    if (classic) reasons.push(`Grand Classique : ${classic.name} (+30 %)`);
    if (d.inserts.length === 2) reasons.push('Double strate d’inserts (+12 %)');
    reasons.push(`Équilibre des 4 textures : ${balance} %`);

    return {
        ...d,
        name: autoPatName(d, classic),
        axes,
        balance,
        stars,
        reasons,
        classic,
        unitPrice,
        batch: sh.batch,
        timeSec,
        cost: patCost(d),
        canCraft: canCraftPat(d),
        freeSlot: P.slots.findIndex(s => !s),
    };
}

// ---------------- Manipulation du brouillon ----------------
export function setPatDraft(patch) {
    const P = ensurePatisserie();
    Object.assign(P.draft, patch);
    sanitizeDraft(P.draft);
    return P.draft;
}

export function togglePatInsert(id) {
    const P = ensurePatisserie();
    if (!PAT_INSERT_BY_ID[id]) return false;
    const idx = P.draft.inserts.indexOf(id);
    if (idx >= 0) {
        P.draft.inserts.splice(idx, 1);
    } else {
        if (P.draft.inserts.length >= 2) P.draft.inserts.shift();
        P.draft.inserts.push(id);
    }
    sfx('click');
    return true;
}

export function togglePatDecor(id) {
    const P = ensurePatisserie();
    if (!PAT_DECOR_BY_ID[id]) return false;
    const idx = P.draft.decors.indexOf(id);
    if (idx >= 0) {
        P.draft.decors.splice(idx, 1);
    } else {
        if (P.draft.decors.length >= 2) P.draft.decors.shift();
        P.draft.decors.push(id);
    }
    sfx('click');
    return true;
}

// 1.218 : le meilleur accord parmi les pâtisseries déjà faites et les Grands Classiques découverts, avec le stock
export function bestPatDraft() {
    const P = ensurePatisserie();
    const known = [
        ...Object.values(P.creations),
        ...PAT_CLASSICS.filter(c => P.book[c.id] && patShapeUnlocked(c.shape)).map(c => ({ ...c, inserts: c.insert ? [c.insert] : [] })),
    ];
    const best = bestKnown(known, c => {
        const pv = previewPat(c);
        return { can: pv.canCraft, stars: pv.stars, value: pv.unitPrice * pv.batch - patRaw(pv) };
    });
    if (!best) return false;
    return patOf(best.id) ? loadPatIntoDraft(best.id) : loadPatClassic(best.id);
}

// ---------------- Production (Vitrines de dressage) ----------------
function consumeForPat(d) {
    const cost = patCost(d);
    let qSum = 0,
        qCount = 0;
    const best = !!(state.genetics && state.genetics.bestFirst);
    for (const [id, n] of Object.entries(cost)) {
        if (best) {
            const ranks = plainRanks(id);
            let left = n;
            for (let rk = 4; rk >= 1 && left > 0; rk--) {
                const take = Math.min(left, ranks[rk]);
                if (take > 0) {
                    qual(id)[QK[rk]] -= take;
                    qSum += rk * take;
                    left -= take;
                }
            }
            qCount += n;
        }
        state.inventory[id] = Math.max(0, (state.inventory[id] || 0) - n);
        clampQuality(id);
    }
    const avg = qCount ? qSum / qCount : 0;
    return avg >= 2.2 ? 3 : avg >= 1.2 ? 2 : avg >= 0.4 ? 1 : 0;
}

function findOrCreatePat(pv) {
    const P = ensurePatisserie();
    const sig = `${pv.shape}|${pv.base}|${pv.cream}|${pv.inserts.join(',')}|${pv.glazeStyle}|${pv.glazeCol}|${pv.decors.join(',')}|${pv.stand}|${pv.name}`;
    for (const c of Object.values(P.creations)) {
        if (c && c.sig === sig) return c;
    }
    const keys = Object.keys(P.creations);
    if (keys.length >= PAT_MAX_CREATIONS) {
        const evict = keys.find(
            k => !(P.stock[k] > 0) && !P.slots.some(s => s && s.cid === k) && !P.salonShowcase.includes(k),
        );
        if (evict) {
            delete P.creations[evict];
            delete P.stock[evict];
            delete P.q[evict];
        }
    }
    const id = 'pt' + P.seq++;
    const c = {
        id,
        sig,
        name: pv.name,
        shape: pv.shape,
        base: pv.base,
        cream: pv.cream,
        inserts: [...pv.inserts],
        glazeStyle: pv.glazeStyle,
        glazeCol: pv.glazeCol,
        decors: [...pv.decors],
        stand: pv.stand,
        axes: { ...pv.axes },
        balance: pv.balance,
        stars: pv.stars || 1,
        classic: pv.classic ? pv.classic.id : null,
        unitPrice: pv.unitPrice,
        batch: pv.batch,
        timeSec: pv.timeSec,
        fav: false,
    };
    P.creations[id] = c;
    return c;
}

export function startPatSlot(slotIdx = -1, at, loop = false) {
    const P = ensurePatisserie();
    const idx = slotIdx >= 0 ? slotIdx : P.slots.findIndex(s => !s);
    if (idx < 0 || idx >= P.slots.length || P.slots[idx]) {
        toast('Toutes les vitrines de dressage sont occupées.', ['ui', 'patisserie']);
        sfx('error');
        return false;
    }
    const pv = previewPat(P.draft);
    if (!pv.canCraft) {
        toast('Il manque des ingrédients pour cette création pâtissière.', ['ui', 'patisserie']);
        sfx('error');
        return false;
    }
    const baseQ = consumeForPat(pv);
    const c = findOrCreatePat(pv);
    const t = now();
    P.slots[idx] = {
        cid: c.id,
        startedAt: t,
        endAt: t + pv.timeSec * 1000,
        dur: pv.timeSec * 1000,
        q: baseQ,
        cared: false,
        loop: !!loop,
    };
    sfx('machine');
    burst(at, 'sparkle', 6);
    toast(`« ${c.name} » en cours de dressage${loop ? ' (en boucle)' : ''} !`, ['ui', 'patisserie']);
    emit('patisserie');
    return true;
}

export function restartPatCreation(cid, at) {
    const c = patOf(cid);
    const P = ensurePatisserie();
    if (!c) return false;
    const idx = P.slots.findIndex(s => !s);
    if (idx < 0) {
        toast('Toutes les vitrines de dressage sont occupées.', ['ui', 'patisserie']);
        sfx('error');
        return false;
    }
    if (!canCraftPat(c)) {
        toast('Il manque des ingrédients pour refaire cette création.', ['ui', 'patisserie']);
        sfx('error');
        return false;
    }
    const baseQ = consumeForPat(c);
    const t = now();
    P.slots[idx] = {
        cid: c.id,
        startedAt: t,
        endAt: t + (c.timeSec || 300) * 1000,
        dur: (c.timeSec || 300) * 1000,
        q: baseQ,
        cared: false,
        loop: false,
    };
    sfx('machine');
    burst(at, 'sparkle', 6);
    toast(`« ${c.name} » relancée en vitrine de dressage !`, ['ui', 'patisserie']);
    emit('patisserie');
    return true;
}

export function carePatSlot(idx, at) {
    const P = ensurePatisserie();
    const s = P.slots[idx];
    if (!s || s.cared || now() >= s.endAt) return false;
    const left = Math.max(0, s.endAt - now());
    s.endAt = now() + Math.round(left * (1 - PAT_CARE_REDUCE));
    s.cared = true;
    s.q = Math.min(4, (s.q || 0) + 1);
    sfx('pop');
    burst(at, 'gold', 8);
    toast('Glaçage et finition réussis : −15 % de temps, +25 % de valeur et +1 qualité !', ['ui', 'patisserie']);
    emit('patisserie');
    return true;
}

export function togglePatLoop(idx) {
    const P = ensurePatisserie();
    const s = P.slots[idx];
    if (!s) return false;
    s.loop = !s.loop;
    sfx('click');
    return s.loop;
}

function finalizePatSlot(s, at, quiet = false) {
    const P = ensurePatisserie();
    const c = P.creations[s.cid];
    if (!c) return 0;
    c.unitPrice = Math.max(c.unitPrice, previewPat(c).unitPrice); // 1.218 : une ancienne recette prend le nouveau prix
    const qty = c.batch || 3;
    P.stock[c.id] = (P.stock[c.id] || 0) + qty;
    const fq = Math.min(4, s.q || 0);
    if (!P.q[c.id]) P.q[c.id] = [0, 0, 0, 0, 0];
    P.q[c.id][fq] = (P.q[c.id][fq] || 0) + qty;
    if (s.cared) c.cared = true;
    P.total = (P.total || 0) + qty;
    // Suivi du savoir-faire dans le Carnet du Maître Pâtissier
    if (c.base) P.usedBases[c.base] = true;
    if (c.cream) P.usedCreams[c.cream] = true;
    if (c.shape) P.usedShapes[c.shape] = true;
    for (const ins of c.inserts || []) {
        if (ins) P.usedInserts[ins] = true;
    }
    const val = patPrice(c.id);
    if (val > (P.bestVal || 0)) P.bestVal = val;
    if (c.classic && !P.book[c.classic]) {
        P.book[c.classic] = true;
        if (!quiet) toast(`Nouveau Grand Classique au Carnet : ${c.name} !`, ['ui', 'star']);
    }
    addXp(32 + qty * 8, at);
    if (!quiet) {
        sfx('collect');
        burst(at, 'gold', 10);
        toast(`+${qty} × ${c.name} prêt en vitrine !`, ['ui', 'patisserie']);
    }
    return qty;
}

export function collectPatSlot(idx, at) {
    const P = ensurePatisserie();
    const s = P.slots[idx];
    if (!s || now() < s.endAt) return 0;
    const c = P.creations[s.cid];
    const wasLoop = !!s.loop;
    const qty = finalizePatSlot(s, at, false);
    if (wasLoop && c && canCraftPat(c)) {
        const baseQ = consumeForPat(c);
        const t = now();
        P.slots[idx] = { cid: c.id, startedAt: t, endAt: t + c.timeSec * 1000, dur: c.timeSec * 1000, q: baseQ, cared: false, loop: true };
    } else {
        P.slots[idx] = null;
    }
    emit('patisserie');
    return qty;
}

export function collectAllPatSlots(at) {
    const P = ensurePatisserie();
    let total = 0;
    for (let i = 0; i < P.slots.length; i++) {
        if (P.slots[i] && now() >= P.slots[i].endAt) total += collectPatSlot(i, at);
    }
    return total;
}

export function patReadyCount() {
    if (!patisserieOpen() || !state.patisserie) return 0;
    const t = now();
    return (state.patisserie.slots || []).filter(s => s && t >= s.endAt).length;
}

export function patCareCount() {
    if (!patisserieOpen() || !state.patisserie) return 0;
    const t = now();
    return (state.patisserie.slots || []).filter(s => s && !s.cared && t < s.endAt).length;
}

export function togglePatFav(cid) {
    const c = patOf(cid);
    if (!c) return false;
    c.fav = !c.fav;
    sfx('click');
    return c.fav;
}

export function renamePat(cid, name) {
    const c = patOf(cid);
    const clean = String(name || '').trim().slice(0, 32);
    if (!c || !clean) return false;
    c.name = clean;
    sfx('click');
    emit('patisserie');
    return true;
}

export function deletePat(cid) {
    const P = ensurePatisserie();
    if (!P.creations[cid]) return false;
    if (P.slots.some(s => s && s.cid === cid)) {
        toast('Impossible de retirer une création en cours de dressage.', ['ui', 'patisserie']);
        sfx('error');
        return false;
    }
    delete P.creations[cid];
    delete P.stock[cid];
    delete P.q[cid];
    P.salonShowcase = P.salonShowcase.map(x => (x === cid ? null : x));
    sfx('click');
    emit('patisserie');
    return true;
}

export function loadPatClassic(clId) {
    const cl = PAT_CLASSICS.find(x => x.id === clId);
    if (!cl) return false;
    if (!patShapeUnlocked(cl.shape)) {
        const sh = PAT_SHAPE_BY_ID[cl.shape];
        toast(`Débloqué au niveau ${sh ? sh.lvl : 50} (${sh ? sh.name : cl.shape}).`, ['ui', 'patisserie']);
        sfx('error');
        return false;
    }
    setPatDraft({
        shape: cl.shape,
        base: cl.base,
        cream: cl.cream,
        inserts: cl.insert ? [cl.insert] : [],
        glazeStyle: cl.glazeStyle || 'miroir',
        glazeCol: cl.glazeCol || 'ivoire',
        decors: Array.isArray(cl.decors) ? [...cl.decors] : [],
        stand: cl.stand || 'porcelaine',
        name: '',
    });
    sfx('click');
    return true;
}

export function patSlotPct(idx) {
    const P = ensurePatisserie();
    const s = P.slots[idx];
    if (!s) return 0;
    return clamp(1 - Math.max(0, s.endAt - now()) / (s.dur || 1), 0, 1);
}

// ---------------- Stock, Prix, Livre de recettes & Vitrine du Salon ----------------
export const patOf = cid => (state.patisserie && state.patisserie.creations && state.patisserie.creations[cid]) || null;
export const patStock = cid => (state.patisserie && state.patisserie.stock && state.patisserie.stock[cid]) || 0;
export const myPatisseries = () => {
    const P = state.patisserie;
    if (!P || !P.creations) return [];
    return Object.values(P.creations).filter(Boolean);
};

export function patQual(cid) {
    const P = state.patisserie;
    const arr = (P && P.q && P.q[cid]) || [0, 0, 0, 0, 0];
    for (let r = 4; r >= 0; r--) if (arr[r] > 0) return r;
    return 0;
}

export function patDemandMult(cid) {
    const P = state.patisserie;
    const dm = P && P.demand && P.demand[cid];
    if (!dm) return 1;
    const elapsed = Math.max(0, (now() - dm.at) / 1000);
    const decay = Math.pow(0.5, elapsed / DEMAND_HALF);
    return Math.max(DEMAND_FLOOR, 1 - dm.drop * decay);
}

export function patPrice(cid) {
    const c = patOf(cid);
    if (!c) return 0;
    const q = patQual(cid);
    const careMult = c.cared ? 1.25 : 1.0;
    return Math.round(c.unitPrice * QUALITY[q].mult * careMult * patDemandMult(cid) * (ambOn('gouter') ? 1.05 : 1) * jeune('patisserie'));
}

export function takePatUnitsForUse(cid, n = 1) {
    const P = ensurePatisserie();
    if ((P.stock[cid] || 0) < n) return false;
    P.stock[cid] -= n;
    const arr = P.q[cid] || [0, 0, 0, 0, 0];
    let left = n;
    for (let r = 4; r >= 0 && left > 0; r--) {
        const take = Math.min(left, arr[r] || 0);
        arr[r] = (arr[r] || 0) - take;
        left -= take;
    }
    return true;
}

export function sellPat(cid, n = 1, at) {
    const c = patOf(cid);
    const P = ensurePatisserie();
    const qty = Math.min(n, patStock(cid));
    if (!c || qty <= 0) return 0;
    const unit = patPrice(cid);
    const gain = unit * qty;
    takePatUnitsForUse(cid, qty);
    earn(gain, at);
    state.income.patisserie = (state.income.patisserie || 0) + gain;
    P.sold = (P.sold || 0) + qty;
    const prev = P.demand[cid];
    const curDrop = prev ? 1 - patDemandMult(cid) : 0;
    P.demand[cid] = { drop: Math.min(1 - DEMAND_FLOOR, curDrop + DEMAND_DROP * qty), at: now() };
    sfx('coin');
    toast(`Vendu ${qty} × ${c.name} pour ${gain} pièces`, ['ui', 'coin']);
    emit('patisserie');
    return gain;
}

export function loadPatIntoDraft(cid) {
    const c = patOf(cid);
    const P = ensurePatisserie();
    if (!c) return false;
    P.draft = {
        shape: patShapeUnlocked(c.shape) ? c.shape : 'entremet',
        base: c.base,
        cream: c.cream,
        inserts: [...(c.inserts || [])],
        glazeStyle: c.glazeStyle,
        glazeCol: c.glazeCol,
        decors: [...(c.decors || [])],
        stand: c.stand,
        name: c.name,
    };
    sanitizeDraft(P.draft);
    sfx('click');
    return true;
}

export function saveCurrentPatRecipe() {
    const P = ensurePatisserie();
    const pv = previewPat(P.draft);
    if (P.saved.length >= 24) {
        toast('Votre livre de recettes est plein (24 créations).', ['ui', 'patisserie']);
        sfx('error');
        return false;
    }
    P.saved.unshift({
        rid: 'pr' + P.seq++,
        name: pv.name,
        shape: pv.shape,
        base: pv.base,
        cream: pv.cream,
        inserts: [...pv.inserts],
        glazeStyle: pv.glazeStyle,
        glazeCol: pv.glazeCol,
        decors: [...pv.decors],
        stand: pv.stand,
    });
    sfx('pop');
    toast(`« ${pv.name} » enregistrée dans votre livre de recettes !`, ['ui', 'patisserie']);
    return true;
}

export function loadSavedPatRecipe(rid) {
    const P = ensurePatisserie();
    const r = P.saved.find(x => x.rid === rid);
    if (!r) return false;
    P.draft = {
        shape: patShapeUnlocked(r.shape) ? r.shape : 'entremet',
        base: r.base,
        cream: r.cream,
        inserts: [...(r.inserts || [])],
        glazeStyle: r.glazeStyle,
        glazeCol: r.glazeCol,
        decors: [...(r.decors || [])],
        stand: r.stand,
        name: r.name,
    };
    sanitizeDraft(P.draft);
    sfx('click');
    return true;
}

export function deleteSavedPatRecipe(rid) {
    const P = ensurePatisserie();
    const i = P.saved.findIndex(x => x.rid === rid);
    if (i < 0) return false;
    P.saved.splice(i, 1);
    sfx('click');
    return true;
}

// Vitrine du Salon (jusqu'à 3 gâteaux exposés qui dopent les Pauses gourmandes du Salon)
export function setSalonPatSlot(slotIdx, cid) {
    const P = ensurePatisserie();
    if (slotIdx < 0 || slotIdx > 2) return false;
    if (!cid) {
        P.salonShowcase[slotIdx] = null;
        sfx('click');
        return true;
    }
    const c = patOf(cid);
    if (!c || patStock(cid) < 1) return false;
    P.salonShowcase[slotIdx] = cid;
    sfx('pop');
    toast(`« ${c.name} » exposée dans la vitrine du Salon !`, ['ui', 'patisserie']);
    emit('patisserie');
    return true;
}

export function salonPatShowcase() {
    if (!patisserieOpen() || !state.patisserie) return [];
    const P = state.patisserie;
    return (P.salonShowcase || []).map(cid => (cid && patOf(cid) && patStock(cid) > 0 ? patOf(cid) : null));
}

export function salonPatBonus() {
    const active = salonPatShowcase().filter(Boolean);
    if (!active.length) return 1.0;
    const unique = new Set(active.map(c => c.id)).size;
    // +12 % pour 1 gâteau, +22 % pour 2, +32 % pour 3 variés
    return 1 + (unique === 1 ? 0.12 : unique === 2 ? 0.22 : 0.32);
}

// ---------------- Commandes de Cérémonie (critères visuels + gustatifs) ----------------
function genPatOrder() {
    const P = ensurePatisserie();
    const vids = presentVillagers();
    const vid = vids.length ? pickRand(vids) : 'odette';
    const cer = pickRand(PAT_CEREMONIES);
    const unlockedShapes = PAT_SHAPES.filter(s => patShapeUnlocked(s.id));
    const sh = cer.id === 'mariage' && patShapeUnlocked('pieceMontee') ? PAT_SHAPE_BY_ID.pieceMontee : pickRand(unlockedShapes);
    const reqs = [{ kind: 'shape', val: sh.id, text: sh.short }];
    const col = pickRand(PAT_GLAZE_COLORS);
    reqs.push({ kind: 'glazeCol', val: col.id, text: `Teinte ${col.name}` });
    if (Math.random() < 0.55) {
        const ins = pickRand(PAT_INSERTS);
        reqs.push({ kind: 'insert', val: ins.id, text: `Insert ${ins.short}` });
    } else {
        const st = pickRand(PAT_GLAZE_STYLES);
        reqs.push({ kind: 'glazeStyle', val: st.id, text: st.short });
    }
    return {
        id: 'pto' + P.seq++,
        vid,
        ceremony: cer.id,
        title: cer.name,
        mult: cer.mult,
        renom: cer.renom,
        qty: sh.id === 'pieceMontee' ? 1 : 2,
        reqs,
        expiresAt: now() + 3600 * 1000 * 4,
    };
}

export function patOrderChecklist(c, order) {
    if (!c || !order) return [];
    return (order.reqs || []).map(r => {
        let ok = false;
        if (r.kind === 'shape') ok = c.shape === r.val;
        else if (r.kind === 'glazeCol') ok = c.glazeCol === r.val;
        else if (r.kind === 'glazeStyle') ok = c.glazeStyle === r.val;
        else if (r.kind === 'insert') ok = Array.isArray(c.inserts) && c.inserts.includes(r.val);
        return { ...r, ok };
    });
}

export function patMatchesOrder(c, order) {
    const list = patOrderChecklist(c, order);
    return list.length > 0 && list.every(x => x.ok);
}

export function patOrderMatches(order) {
    if (!order) return [];
    return myPatisseries()
        .filter(c => patStock(c.id) >= (order.qty || 1) && patMatchesOrder(c, order))
        .sort((a, b) => patPrice(b.id) - patPrice(a.id));
}

export function patOrderPay(order, cid) {
    if (!order || !patOf(cid)) return 0;
    return Math.round(patPrice(cid) * (order.qty || 1) * (order.mult || 1.9) * (1 + workFx('kiosque')));
}

export function patOrdersReady() {
    if (!patisserieOpen() || !state.patisserie) return 0;
    return (state.patisserie.orders || []).filter(o => patOrderMatches(o).length > 0).length;
}

export function deliverPatOrder(oid, cid, at) {
    const P = ensurePatisserie();
    const i = P.orders.findIndex(o => o.id === oid);
    const c = patOf(cid);
    if (i < 0 || !c) return false;
    const o = P.orders[i];
    if (!patMatchesOrder(c, o) || patStock(cid) < o.qty) return false;
    takePatUnitsForUse(cid, o.qty);
    const pay = patOrderPay(o, cid);
    earn(pay, at);
    state.income.patisserie = (state.income.patisserie || 0) + pay;
    addXp(65 + o.qty * 18, at);
    addFriendship(o.vid, 3);
    addRenom(o.renom || 1);
    P.orders.splice(i, 1);
    P.sold = (P.sold || 0) + o.qty;
    sfx('level');
    burst(at, 'gold', 12);
    toast(`${o.title} honoré (+${pay} pièces, +${o.renom || 1} de renom) !`, ['ui', 'patisserie']);
    emit('patisserie');
    return true;
}

export function patGiftPts(vid, cid) {
    const c = patOf(cid);
    if (!c) return 4;
    let pts = c.shape === 'pieceMontee' ? 7 : 4;
    if (c.classic) pts += 2;
    if (c.cared) pts += 1;
    // Affinités douces par villageois
    if ((vid === 'odette' || vid === 'clara') && c.shape === 'tarte') pts += 2;
    if ((vid === 'margaux' || vid === 'armand') && c.shape === 'pieceMontee') pts += 2;
    return pts;
}

export function giftPat(vid, cid, at) {
    const P = ensurePatisserie();
    const c = patOf(cid);
    if (!c || !VILLAGERS[vid] || patStock(cid) < 1 || P.gifts.given[vid]) return false;
    takePatUnitsForUse(cid, 1);
    P.gifts.given[vid] = true;
    const pts = patGiftPts(vid, cid);
    addFriendship(vid, pts);
    sfx('heart');
    burst(at, 'heart', 10);
    toast(`${VILLAGERS[vid].name} s’émerveille devant « ${c.name} » (+${pts} amitié) !`, ['ui', 'heart']);
    emit('patisserie');
    return true;
}

// ---------------- Carnet des 18 Grands Classiques & Savoir-faire ----------------
export function patIngredientProgress() {
    const P = ensurePatisserie();
    const basesDone = PAT_BASES.filter(b => P.usedBases[b.id]).length;
    const creamsDone = PAT_CREAMS.filter(c => P.usedCreams[c.id]).length;
    const insertsDone = PAT_INSERTS.filter(i => P.usedInserts[i.id]).length;
    const shapesDone = PAT_SHAPES.filter(s => P.usedShapes[s.id]).length;
    const basesTotal = PAT_BASES.length;
    const creamsTotal = PAT_CREAMS.length;
    const insertsTotal = PAT_INSERTS.length;
    const shapesTotal = PAT_SHAPES.length;
    return {
        basesDone,
        basesTotal,
        creamsDone,
        creamsTotal,
        insertsDone,
        insertsTotal,
        shapesDone,
        shapesTotal,
        totalDone: basesDone + creamsDone + insertsDone + shapesDone,
        totalAll: basesTotal + creamsTotal + insertsTotal + shapesTotal,
    };
}

export function patBookCount() {
    const P = state.patisserie;
    if (!P || !P.book) return 0;
    return PAT_CLASSICS.filter(c => P.book[c.id]).length;
}

export function patBookClaimable() {
    const P = state.patisserie;
    if (!P || !patisserieOpen()) return 0;
    const n = patBookCount();
    return PAT_BOOK_TIERS.filter(t => n >= t.n && !(P.claimed && (P.claimed[t.n] || P.claimed[t.id]))).length;
}

export function claimPatBookTier(tierKey, at) {
    const P = ensurePatisserie();
    const t = PAT_BOOK_TIERS.find(x => x.n === +tierKey || x.id === tierKey);
    if (!t || patBookCount() < t.n || P.claimed[t.n] || P.claimed[t.id]) return false;
    P.claimed[t.n] = true;
    P.claimed[t.id] = true;
    earn(t.coins, at);
    if (t.renom) addRenom(t.renom);
    if (t.rubans) state.prestige.rubans = (state.prestige.rubans || 0) + t.rubans;
    sfx('level');
    burst(at, 'gold', 12);
    toast(`Palier « ${t.title} » réclamé${t.rubans ? ` (+${t.rubans} Ruban !)` : ''} !`, ['ui', 'star']);
    emit('patisserie');
    return true;
}

// ---------------- Tick, Hors-ligne & Badge ----------------
export function patisserieTick() {
    if (!patisserieOpen()) return false;
    const P = ensurePatisserie();
    const t = now();
    let changed = false;
    const before = P.orders.length;
    P.orders = P.orders.filter(o => o.expiresAt > t);
    if (P.orders.length !== before) changed = true;
    if (P.orders.length < 3 && (!P.nextOrderAt || t >= P.nextOrderAt)) {
        P.orders.push(genPatOrder());
        P.nextOrderAt = t + ORDERS_EVERY * 1000;
        changed = true;
    }
    for (let i = 0; i < P.slots.length; i++) {
        const s = P.slots[i];
        if (!s || !s.loop || t < s.endAt) continue;
        const c = P.creations[s.cid];
        finalizePatSlot(s, null, true);
        if (c && canCraftPat(c)) {
            const baseQ = consumeForPat(c);
            P.slots[i] = { cid: c.id, startedAt: t, endAt: t + c.timeSec * 1000, dur: c.timeSec * 1000, q: baseQ, cared: false, loop: true };
        } else {
            P.slots[i] = null;
        }
        changed = true;
    }
    return changed;
}

export function patisserieOffline() {
    if (!patisserieOpen()) return 0;
    const P = ensurePatisserie();
    const t = now();
    let done = 0;
    for (let i = 0; i < P.slots.length; i++) {
        const s = P.slots[i];
        if (!s) continue;
        if (s.loop) {
            let guard = 0;
            while (P.slots[i] && t >= P.slots[i].endAt && guard++ < 24) {
                const cur = P.slots[i];
                const c = P.creations[cur.cid];
                const endT = cur.endAt;
                finalizePatSlot(cur, null, true);
                done++;
                if (c && canCraftPat(c)) {
                    const baseQ = consumeForPat(c);
                    P.slots[i] = { cid: c.id, startedAt: endT, endAt: endT + c.timeSec * 1000, dur: c.timeSec * 1000, q: baseQ, cared: false, loop: true };
                } else {
                    P.slots[i] = null;
                }
            }
        } else if (t >= s.endAt) {
            done++;
        }
    }
    return done;
}

export function patisserieBadge() {
    if (!patisserieOpen() || !state.patisserie) return 0;
    const P = ensurePatisserie();
    const t = now();
    const readySlots = P.slots.filter(s => s && !s.loop && t >= s.endAt).length;
    const readyOrders = P.orders.filter(o => myPatisseries().some(c => patStock(c.id) >= o.qty && patMatchesOrder(c, o))).length;
    return readySlots + readyOrders + patBookClaimable();
}

// ---------------- Intégration économique (Commandes villageois, Train, Cargo, Montgolfière, Bateau) ----------------
export const ptTransportOk = () =>
    patisserieOpen() &&
    !!state.patisserie &&
    ((state.patisserie.total || 0) > 0 || myPatisseries().some(c => patStock(c.id) > 0));

export function ptReq() {
    const made = myPatisseries();
    const madeShapes = [...new Set(made.map(c => c.shape).filter(s => PAT_SHAPE_BY_ID[s]))];
    const unlockedShapes = PAT_SHAPES.filter(s => patShapeUnlocked(s.id)).map(s => s.id);
    const pool = [...madeShapes, ...unlockedShapes, null, null];
    const shape = pickRand(pool);
    const minStars = Math.random() < 0.35 && made.some(c => (c.stars || 1) >= 2) ? 2 : 1;
    return { shape, minStars };
}

export const ptReqTxt = req => {
    const sh = req && req.shape && PAT_SHAPE_BY_ID[req.shape] ? PAT_SHAPE_BY_ID[req.shape].name : 'Gâteau de Haute Pâtisserie';
    const parts = [sh];
    if (req && req.minStars >= 2) parts.push(`${req.minStars}★+`);
    return parts.join(', ');
};

export const ptReqTag = req => {
    const parts = [];
    if (req && req.shape && PAT_SHAPE_BY_ID[req.shape]) parts.push(PAT_SHAPE_BY_ID[req.shape].short.toLowerCase());
    if (req && req.minStars >= 2) parts.push(`${req.minStars}★+`);
    return parts.join(' · ');
};

const ptFits = (c, req) =>
    !!c &&
    patStock(c.id) > 0 &&
    (!req || ((!req.shape || c.shape === req.shape) && (c.stars || 1) >= (req.minStars || 1)));

export function ptEstimate(req) {
    const all = myPatisseries();
    const matching = all.filter(c => !req || ((!req.shape || c.shape === req.shape) && (c.stars || 1) >= (req.minStars || 1)));
    const list = matching.length ? matching : all;
    if (!list.length) {
        const sh = (req && req.shape && PAT_SHAPE_BY_ID[req.shape]) || PAT_SHAPES[0];
        return Math.round(sh.basePrice * 1.35);
    }
    return Math.max(350, Math.round(list.reduce((a, c) => a + (patPrice(c.id) || c.unitPrice || 550), 0) / list.length));
}

export const ptHave = req =>
    myPatisseries()
        .filter(c => ptFits(c, req))
        .reduce((a, c) => a + patStock(c.id), 0);

export function pullPt(req, n) {
    if (ptHave(req) < n) return 0;
    const list = myPatisseries()
        .filter(c => ptFits(c, req))
        .sort((a, b) => (patPrice(a.id) || 0) - (patPrice(b.id) || 0));
    let left = n;
    let val = 0;
    for (const c of list) {
        if (left <= 0) break;
        const have = patStock(c.id);
        const take = Math.min(left, have);
        if (take <= 0) continue;
        const unit = patPrice(c.id) || c.unitPrice || 550;
        if (takePatUnitsForUse(c.id, take)) {
            val += unit * take;
            left -= take;
        }
    }
    return val;
}
