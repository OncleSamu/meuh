// 1.186 : Système de la Champignonnière (galerie souterraine dans Ferme › Nature).
// Substrat + humidité + volées successives (flushes) + améliorations + Carnet du myciculteur + aide de Milo.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { emit, toast, sfx, buzz, float, squish } from '../core/bus.js';
import {
    CHAMPI_LVL,
    CHAMPI_BUILD,
    CHAMPI_SLOTS,
    CHAMPI_UPGRADES,
    CHAMPI_SUBSTRATES,
    CHAMPI_BY_ID,
    CHAMPI_SPECIES,
    CHAMPI_CARNET_STEPS,
} from '../data/champi.js';
import { addQuality, clampQuality } from './farm.js';
import { barnSpace } from './barn.js';
import { earn, addXp } from './player.js';
import { hasCost, payCost } from './home.js';
import { tip } from './tips.js';
import { variety, varGrowth, varThirst, varExtra, varQuality, varLuck, varTraitOf, harvestVariety, preferSeed, useVarSeed } from './genetics.js';
import { fait } from './faits.js';

const HUMIDITY_DROP_PER_H = 12; // -12 % par heure

export const champiOpen = () => state.level >= CHAMPI_LVL;

export function ensureChampi() {
    if (!state.champi || typeof state.champi !== 'object') {
        state.champi = {
            built: false,
            tier: 0, // index dans CHAMPI_SLOTS (0 = 4 emplacements)
            beds: [],
            humidity: 100,
            lastMist: now(),
            up: {},
            book: {}, // { [spId]: { count, bestQ } }
            claimed: [], // indices réclamés dans CHAMPI_CARNET_STEPS
            lastPick: null, // { sp, sub }
        };
    }
    const c = state.champi;
    c.tier = Math.max(0, Math.min(CHAMPI_SLOTS.length - 1, c.tier | 0));
    c.up ||= {};
    c.book ||= {};
    c.claimed ||= [];
    c.beds ||= [];
    if (!c.lastMist) c.lastMist = now();
    if (typeof c.humidity !== 'number' || Number.isNaN(c.humidity)) c.humidity = 100;
    const cap = CHAMPI_SLOTS[c.tier].cap;
    if (c.built) {
        while (c.beds.length < cap) c.beds.push(null);
    }
    return c;
}

export const champiBuilt = () => !!(state.champi && state.champi.built);
export const champiSlotsCap = () => (champiBuilt() ? CHAMPI_SLOTS[ensureChampi().tier].cap : 0);
export const champiNextSlot = () => {
    const c = ensureChampi();
    return CHAMPI_SLOTS[c.tier + 1] || null;
};

export function champiHumidity(t = now()) {
    const c = ensureChampi();
    const hrs = Math.max(0, (t - (c.lastMist || t)) / 3600000);
    const cur = Math.max(0, Math.min(100, c.humidity - hrs * HUMIDITY_DROP_PER_H));
    return c.up.mist ? Math.max(85, cur) : cur;
}

export function champiMist(at, quiet = false) {
    if (!champiBuilt()) return false;
    const c = ensureChampi();
    c.humidity = 100;
    c.lastMist = now();
    if (!quiet) {
        sfx('water');
        buzz(8);
        squish(at);
        float(at, ['100 %', ['ui', 'mist']], 'good', -16);
    }
    emit('changed', 'champi');
    return true;
}

export function champiBuild(at) {
    if (!champiOpen() || champiBuilt()) return false;
    if (!hasCost(CHAMPI_BUILD)) {
        toast('Il manque des ressources pour creuser la champignonnière', ['ui', 'champi']);
        sfx('error');
        return false;
    }
    payCost(CHAMPI_BUILD);
    const c = ensureChampi();
    c.built = true;
    c.tier = 0;
    c.humidity = 100;
    c.lastMist = now();
    c.beds = Array.from({ length: CHAMPI_SLOTS[0].cap }, () => null);
    sfx('level');
    buzz(20);
    squish(at);
    toast('La Champignonnière est ouverte : 4 meules prêtes dans la galerie !', ['ui', 'champi']);
    tip('champi');
    emit('changed', 'champi');
    return true;
}

export function champiExpand(at) {
    if (!champiBuilt()) return false;
    const nxt = champiNextSlot();
    if (!nxt || !nxt.cost) return false;
    if (!hasCost(nxt.cost)) {
        toast('Il manque des ressources pour agrandir la galerie', ['ui', 'champi']);
        sfx('error');
        return false;
    }
    payCost(nxt.cost);
    const c = ensureChampi();
    c.tier++;
    while (c.beds.length < nxt.cap) c.beds.push(null);
    sfx('buy');
    buzz(15);
    squish(at);
    toast(`Galerie agrandie : ${nxt.cap} emplacements de culture !`, ['ui', 'champi']);
    emit('changed', 'champi');
    return true;
}

export const champiUpgradeOpen = id => {
    const u = CHAMPI_UPGRADES[id];
    return !!(u && champiBuilt() && state.level >= u.lvl && !ensureChampi().up[id]);
};

export function champiBuyUpgrade(id, at) {
    const u = CHAMPI_UPGRADES[id];
    if (!u || !champiBuilt()) return false;
    const c = ensureChampi();
    if (c.up[id] || state.level < u.lvl) return false;
    if (!hasCost(u.cost)) {
        toast('Il manque des ressources pour cette amélioration', ['ui', u.icon]);
        sfx('error');
        return false;
    }
    payCost(u.cost);
    c.up[id] = true;
    if (id === 'mist') {
        c.humidity = 100;
        c.lastMist = now();
    }
    sfx('buy');
    buzz(15);
    squish(at);
    toast(`${u.name} installé dans la champignonnière !`, ['ui', u.icon]);
    emit('changed', 'champi');
    return true;
}

export const champiSpeciesUnlocked = id => {
    const sp = CHAMPI_BY_ID[id];
    return !!(sp && state.level >= sp.lvl);
};

export const champiCanSub = subId => {
    const sub = CHAMPI_SUBSTRATES[subId];
    if (!sub) return false;
    return Object.entries(sub.cost).every(([k, n]) => (state.inventory[k] || 0) >= n);
};

export function champiMaxFlushes(spId, subId, varId = null) {
    const sp = CHAMPI_BY_ID[spId];
    if (!sp) return 3;
    const c = ensureChampi();
    const regrowBonus = varId && varTraitOf(varId, 'regrow') >= 1 ? 1 : 0;
    return sp.flushes + (sp.fav === subId ? 1 : 0) + (c.up.lamp ? 1 : 0) + regrowBonus;
}

export function champiGrowMs(spId, subId, t = now(), varId = null) {
    const sp = CHAMPI_BY_ID[spId];
    const sub = CHAMPI_SUBSTRATES[subId] || CHAMPI_SUBSTRATES.compost;
    if (!sp) return 600000;
    const c = ensureChampi();
    const hum = champiHumidity(t);
    const dryPenalty = 0.5 * (varId ? varThirst(varId) : 1);
    const humMult = hum < 30 ? 1 + Math.max(0, dryPenalty) : hum >= 80 ? 0.9 : 1;
    const ventMult = c.up.vent ? 0.75 : 1;
    const speed = Math.max(0.5, (sub.speedMult || 1) * (varId ? varGrowth(varId) : 1));
    return Math.max(60000, Math.round((sp.time * 1000 * humMult * ventMult) / speed));
}

export function champiPlant(slotIdx, spId, subId, at, varId = null) {
    if (!champiBuilt()) return false;
    const c = ensureChampi();
    const sp = CHAMPI_BY_ID[spId];
    const sub = CHAMPI_SUBSTRATES[subId];
    if (!sp || !sub || slotIdx < 0 || slotIdx >= c.beds.length || c.beds[slotIdx]) return false;
    if (!champiSpeciesUnlocked(spId)) {
        toast(`${sp.name} se débloque au niveau ${sp.lvl}`, ['ui', 'lock']);
        sfx('error');
        return false;
    }
    if (!champiCanSub(subId)) {
        toast(`Il manque des ingrédients pour ${sub.name.toLowerCase()}`, ['ui', 'champi']);
        sfx('error');
        return false;
    }
    let vid = null;
    if (varId) {
        const v = variety(varId);
        if (!v || v.base !== spId || !useVarSeed(varId)) {
            toast('Il manque des spores de cette souche du laboratoire', ['ui', 'flowers']);
            sfx('error');
            return false;
        }
        vid = varId;
    } else {
        vid = preferSeed(spId);
    }
    for (const [k, n] of Object.entries(sub.cost)) {
        state.inventory[k] -= n;
        clampQuality(k);
    }
    const t = now();
    const maxF = champiMaxFlushes(spId, subId, vid);
    const dur = champiGrowMs(spId, subId, t, vid);
    c.beds[slotIdx] = {
        sp: spId,
        sub: subId,
        v: vid,
        flush: 1,
        maxFlushes: maxF,
        start: t,
        readyAt: t + dur,
    };
    c.lastPick = { sp: spId, sub: subId, v: vid };
    sfx('plant');
    buzz(8);
    squish(at);
    emit('changed', 'champi');
    return true;
}

export function champiClear(slotIdx) {
    if (!champiBuilt()) return false;
    const c = ensureChampi();
    if (!c.beds[slotIdx]) return false;
    c.beds[slotIdx] = null;
    sfx('click');
    emit('changed', 'champi');
    return true;
}

export const champiSlotReady = (sl, t = now()) => !!(sl && t >= sl.readyAt);

export function champiReadyCount(t = now()) {
    if (!champiBuilt()) return 0;
    return ensureChampi().beds.filter(sl => champiSlotReady(sl, t)).length;
}

function rollChampiQuality(sp, sub, flush, hum, hasLamp, vid = null) {
    const score =
        0.08 +
        (flush - 1) * 0.16 +
        (sub.qualBonus || 0) +
        (sp.fav === sub.id ? 0.25 : 0) +
        (hum >= 80 ? 0.12 : 0) +
        (hasLamp ? 0.18 : 0) +
        (vid ? varQuality(vid) : 0);
    const r = Math.random();
    if (flush >= 3 && hasLamp && r < Math.min(0.24, score * 0.22)) return 4; // diamant
    if (flush >= 2 && r < Math.min(0.38, score * 0.36)) return 3; // platine
    if (vid && Math.random() < varLuck(vid) * 4) return 2; // chance génétique -> or
    if (r < Math.min(0.55, score * 0.6)) return 2; // or
    if (r < Math.min(0.85, score)) return 1; // argent
    return 0;
}

export function champiHarvest(slotIdx, at, quiet = false) {
    if (!champiBuilt()) return null;
    const c = ensureChampi();
    const sl = c.beds[slotIdx];
    const t = now();
    if (!champiSlotReady(sl, t)) return null;
    const sp = CHAMPI_BY_ID[sl.sp];
    const sub = CHAMPI_SUBSTRATES[sl.sub] || CHAMPI_SUBSTRATES.compost;
    const qty = sp.qty[0] + Math.floor(Math.random() * (sp.qty[1] - sp.qty[0] + 1)) + (sub.qtyBonus || 0) + (sl.v ? varExtra(sl.v) : 0);
    if (barnSpace() < qty) {
        if (!quiet) {
            toast('La grange est pleine !', ['ui', 'barn']);
            sfx('error');
        }
        return null;
    }
    const hum = champiHumidity(t);
    const q = rollChampiQuality(sp, sub, sl.flush, hum, !!c.up.lamp, sl.v);
    state.inventory[sp.id] = (state.inventory[sp.id] || 0) + qty;
    if (q > 0) addQuality(sp.id, q, qty);
    if (sl.v) harvestVariety(sl.v, qty, q);
    addXp(sp.xp);
    fait('champi', qty);

    // Mise à jour du Carnet du myciculteur
    const rec = (c.book[sp.id] ||= { count: 0, bestQ: 0 });
    const first = rec.count === 0;
    rec.count += qty;
    if (q > rec.bestQ) rec.bestQ = q;

    // Avancement de la volée ou épuisement (+1 compost gratuit !)
    let compostBack = false;
    if (sl.flush < sl.maxFlushes) {
        sl.flush++;
        sl.start = t;
        sl.readyAt = t + champiGrowMs(sl.sp, sl.sub, t, sl.v);
    } else {
        c.beds[slotIdx] = null;
        state.inventory.fertilizer = (state.inventory.fertilizer || 0) + 1;
        compostBack = true;
    }

    if (!quiet) {
        sfx('harvest');
        buzz(10);
        squish(at);
        float(at, [`+${qty}`, ['item', sp.id]], q >= 2 ? 'gold' : 'good', -22);
        if (first) toast(`Nouvelle espèce au Carnet du myciculteur : ${sp.name} !`, ['item', sp.id]);
        else if (compostBack) toast('Meule épuisée : +1 compost récupéré !', ['item', 'fertilizer']);
    }
    emit('changed', 'champi');
    return { id: sp.id, qty, q, compostBack, v: sl.v || null };
}

export function champiHarvestAll(at) {
    if (!champiBuilt()) return 0;
    const c = ensureChampi();
    let harvested = 0,
        totalQty = 0;
    for (let i = 0; i < c.beds.length; i++) {
        if (champiSlotReady(c.beds[i])) {
            const res = champiHarvest(i, null, true);
            if (!res) break;
            harvested++;
            totalQty += res.qty;
        }
    }
    if (!harvested) return 0;
    sfx('harvest');
    buzz(16);
    squish(at);
    float(at, [`+${totalQty}`, ['ui', 'champi']], 'gold', -22);
    toast(`${harvested} volée${harvested > 1 ? 's' : ''} récoltée${harvested > 1 ? 's' : ''} (+${totalQty} champignons)`, ['ui', 'champi']);
    emit('changed', 'champi');
    return harvested;
}

export const champiCarnetCount = () => {
    if (!state.champi || !state.champi.book) return 0;
    return CHAMPI_SPECIES.filter(s => (state.champi.book[s.id]?.count || 0) > 0).length;
};

export const champiCarnetClaimable = () => {
    if (!champiBuilt()) return 0;
    const c = ensureChampi();
    const got = champiCarnetCount();
    return CHAMPI_CARNET_STEPS.filter((st, idx) => got >= st.need && !c.claimed.includes(idx)).length;
};

export function champiClaimCarnet(stepIdx, at) {
    if (!champiBuilt()) return false;
    const c = ensureChampi();
    const st = CHAMPI_CARNET_STEPS[stepIdx];
    if (!st || c.claimed.includes(stepIdx) || champiCarnetCount() < st.need) return false;
    c.claimed.push(stepIdx);
    if (st.coins) earn(st.coins, at);
    if (st.fertilizer) state.inventory.fertilizer = (state.inventory.fertilizer || 0) + st.fertilizer;
    if (st.hardwood) state.inventory.hardwood = (state.inventory.hardwood || 0) + st.hardwood;
    if (st.quartz) state.inventory.quartz = (state.inventory.quartz || 0) + st.quartz;
    if (st.rubans) {
        state.prestige = state.prestige || { rubans: 0 };
        state.prestige.rubans = (state.prestige.rubans || 0) + st.rubans;
    }
    sfx('level');
    buzz(20);
    toast(
        `Carnet du myciculteur (${st.need}/12) : +${fmt(st.coins)} pièces${st.rubans ? ` + ${st.rubans} Ruban !` : ' !'}`,
        ['ui', 'champi'],
    );
    emit('changed', 'champi');
    return true;
}

export function champiTick(t = now()) {
    if (!champiBuilt()) return false;
    const c = ensureChampi();
    // Si brumisateur auto, garde l'horodatage propre
    if (c.up.mist && champiHumidity(t) < 90) {
        c.humidity = 100;
        c.lastMist = t;
    }
    return false;
}

// Aide de Milo : brumise sous 40 % et récolte les volées mûres s'il reste de la place en grange
export function champiMiloWork(t = now()) {
    if (!champiBuilt()) return null;
    const c = ensureChampi();
    let misted = false;
    if (!c.up.mist && champiHumidity(t) < 40) {
        champiMist(null, true);
        misted = true;
    }
    let harvested = 0;
    for (let i = 0; i < c.beds.length; i++) {
        if (champiSlotReady(c.beds[i], t)) {
            const res = champiHarvest(i, null, true);
            if (!res) break;
            harvested++;
        }
    }
    return harvested || misted ? { harvested, misted } : null;
}

