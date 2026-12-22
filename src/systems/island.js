// L'île : des parcelles tropicales (jamais à arroser, toujours de saison) et un verger des îles.
// Une parcelle : { open, id, prog, ready, last } ; le verger de l'île est géré par orchard.js (zone 'island').
import { state, lvOk } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt, s } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, float, fly, squish, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { ISLAND, SCHOONER, LAGOON } from '../data/island.js';
import { COVE, COVE_GOODS } from '../data/crique.js';
import { BALANCE } from '../data/progress.js';
import { speedMult, priceMult, earn, addXp, spend, rank, rollYield } from './player.js';
import { kidFx } from './family.js';
import { weather } from './world.js';
import { masterySpeed, addMastery } from './mastery.js';
import { barnBlocked, rollRare } from './barn.js';
import { projectDone, storyOk } from './story.js';
import { collect, record } from './book.js';
import { addQuality, ascend } from './farm.js';
import { inPasture, coveOpen } from './pastures.js';
import { hasCost, payCost } from './home.js';
import { eventProgress } from './events.js';
import { addRenom } from './renom.js';
import { museumOpen } from './museum.js';
import { tip } from './tips.js';
import { takeVarSeed, harvestVariety, varRank, varExtra, varGrowth } from './genetics.js';

const COIN = ['ui', 'coin'];

export const islandOpen = () => projectDone(ISLAND.project);
export const islandCrops = () => Object.values(ITEMS).filter(i => i.type === 'crop' && i.island && !i.oasis && !i.nord && !i.asie);
export const islandCropOk = d => (lvOk(d) && storyOk(d)) || state.seeds[d.id] > 0;
export const islandPlots = () => (state.island ? state.island.plots : []);
const openPlots = () => islandPlots().filter(p => p.open).length;
export const islandPlotCost = () => Math.floor(ISLAND.plotCost * Math.pow(ISLAND.plotMult, Math.max(0, openPlots() - ISLAND.plotsBase)));
export const islandRate = id => ISLAND.rate * (1 + rank('green') * 0.05 + rank('tropic') * 0.06) * Math.max(0.9, weather().crop) * masterySpeed(id);
export const islandGrowTime = id => ITEMS[id].time / (speedMult() * kidFx('voyages'));
export const islandPct = p => (p.ready ? 1 : p.id ? Math.min(1, p.prog / islandGrowTime(p.id)) : 0);
export const islandLeft = p => (p.id && !p.ready ? Math.max(0, (islandGrowTime(p.id) - p.prog) / islandRate(p.id)) : 0);

export function ensureIsland() {
    if (!state.island || !Array.isArray(state.island.plots)) state.island = { plots: [], orchard: [] };
    const I = state.island;
    if (!Array.isArray(I.orchard)) I.orchard = [];
    if (!I.schooner || typeof I.schooner !== 'object') I.schooner = { load: {}, out: null, trips: 0 };
    if (!I.schooner.load || typeof I.schooner.load !== 'object') I.schooner.load = {};
    if (typeof I.lagoonAt !== 'number') I.lagoonAt = 0;
    while (I.plots.length < ISLAND.plotsMax) I.plots.push({ open: false, id: null, prog: 0, ready: false, last: null });
    while (I.orchard.length < ISLAND.slotsMax) I.orchard.push({ open: false, tree: null });
    if (islandOpen()) {
        for (let k = 0; k < ISLAND.plotsBase; k++) I.plots[k].open = true;
        for (let k = 0; k < ISLAND.slotsBase; k++) I.orchard[k].open = true;
    }
}

export function buyIslandPlot(at) {
    const p = islandPlots().find(x => !x.open);
    if (!p) return false;
    const cost = islandPlotCost();
    if (state.money < cost) {
        toast(`Il faut ${fmt(cost)} pièces pour une nouvelle parcelle sur l’île`, COIN);
        sfx('error');
        return false;
    }
    spend(cost);
    p.open = true;
    sfx('buy');
    buzz(15);
    burst(at, 'sparkle', 10);
    float(at, [`-${fmt(cost)}`, COIN], 'bad', -14);
    changed('island');
    return true;
}

// planter : graines du stock, sinon achetées sur place
export function plantIsland(k, id, at, quiet) {
    const p = islandPlots()[k],
        d = ITEMS[id];
    if (!p || !p.open || p.id || p.giant || !d || !d.island || d.oasis || d.nord || d.asie || d.type !== 'crop') return false;
    if (!islandCropOk(d)) {
        if (!quiet) toast(`${d.seedName} : débloqué au niveau ${d.reqLvl}`, ['ui', 'lock']);
        return false;
    }
    if (state.seeds[id] > 0) state.seeds[id]--;
    else if (state.money >= d.cost) {
        spend(d.cost);
        if (!quiet) float(at, [`-${d.cost}`, COIN], 'bad', -14);
    } else {
        if (!quiet) {
            toast('Pas assez d’argent pour des graines', COIN);
            sfx('error');
        }
        return false;
    }
    Object.assign(p, { id, prog: 0, ready: false, last: id, v: null });
    if (!quiet) {
        sfx('plant');
        burst(at, 'dirt', 6, 6);
        buzz(6);
        tip('island');
    }
    changed('island');
    return true;
}

// semer une variété de l'île (labo)
export function plantIslandVar(k, vid, at) {
    const p = islandPlots()[k];
    const v = state.genetics && state.genetics.vars[vid];
    if (!p || !p.open || p.id || p.giant || !v || !ITEMS[v.base].island || ITEMS[v.base].oasis || ITEMS[v.base].nord || ITEMS[v.base].asie) return false;
    if (!takeVarSeed(vid)) {
        toast('Plus de graines de cette variété', ['ui', 'flowers']);
        return false;
    }
    Object.assign(p, { id: v.base, prog: 0, ready: false, last: v.base, v: vid });
    sfx('plant');
    burst(at, 'sparkle', 4, -4);
    changed('island');
    return true;
}

function rollIslandQuality(vid) {
    let x = 0.08 + 0.15 + 0.05;
    x += rank('expert') * 0.05;
    x += Math.min(0.1, state.prestige.rubans * 0.01);
    return varRank(vid, x);
}

export function harvestIsland(k, at, quiet) {
    const p = islandPlots()[k];
    if (!p || !p.ready) return null;
    if (barnBlocked()) return null;
    const d = ITEMS[p.id];
    const qty = rollYield('crop') + (p.v ? varExtra(p.v) : 0);
    state.inventory[d.id] += qty;
    state.stats.harvested += qty;
    state.stats.islandHarvest = (state.stats.islandHarvest || 0) + qty;
    addMastery(d.id, qty);
    const q = ascend(d.id, rollIslandQuality(p.v));
    if (p.v) harvestVariety(p.v, qty, q);
    if (q) addQuality(d.id, q, qty);
    if (q >= 2) {
        state.stats.goldQ += qty;
        collect('g_' + d.id);
    }
    eventProgress('harvest', d.id, qty);
    rollRare(BALANCE.rareDrop, at);
    Object.assign(p, { id: null, prog: 0, ready: false, v: null });
    if (!quiet) {
        sfx('harvest');
        buzz(12);
        burst(at, 'sparkle', 7, -6);
        burst(at, 'leaf', 5);
        float(at, [`+${qty}`, ['item', d.id], ['q', q]], q === 2 ? 'gold' : '', -18);
        fly(at, d.id, qty);
        addXp(d.xp, at);
    }
    changed('island');
    return { id: d.id, qty, xp: d.xp };
}

// tout récolter, puis replanter chaque parcelle avec sa dernière culture
export function harvestAllIsland(at) {
    const totals = {};
    let xp = 0,
        n = 0;
    islandPlots().forEach((p, k) => {
        if (!p.ready) return;
        const r = harvestIsland(k, at, true);
        if (!r) return;
        totals[r.id] = (totals[r.id] || 0) + r.qty;
        xp += r.xp;
        emit('islandFx', { k, delay: n * 50 });
        n++;
    });
    if (!n) {
        if (!barnBlocked(true)) toast('Rien à récolter sur l’île');
        squish(at);
        return 0;
    }
    sfx('harvest');
    buzz(15);
    float(
        at,
        Object.keys(totals).flatMap(id => [`+${totals[id]}`, ['item', id]]),
        '',
        -20,
    );
    addXp(xp, at);
    record(
        'harvest',
        Object.values(totals).reduce((a, b) => a + b, 0),
    );
    return n;
}

export function replantIsland(at) {
    let n = 0;
    islandPlots().forEach((p, k) => {
        if (p.open && !p.id && p.last && plantIsland(k, p.last, at, true)) n++;
    });
    if (n) {
        sfx('plant');
        toast(`${n} parcelle${s(n)} replantée${s(n)} sur l’île`, ['item', 'pineapple']);
    } else {
        toast('Aucune parcelle à replanter (graines ou pièces manquantes ?)');
        squish(at);
    }
    return n;
}

// ---------------- le temps qui passe ----------------
function grow(p, dt) {
    if (!p.id || p.ready) return false;
    p.prog += dt * islandRate(p.id) * (p.v ? varGrowth(p.v) : 1);
    if (p.prog >= islandGrowTime(p.id)) {
        p.prog = islandGrowTime(p.id);
        p.ready = true;
        return true;
    }
    return false;
}

export function islandTick() {
    if (!state.island) return false;
    let ch = false;
    islandPlots().forEach(p => {
        if (grow(p, 1)) {
            ch = true;
            emit('ripe', 'island');
        }
    });
    return ch;
}

export function islandOffline(elapsed) {
    let n = 0;
    islandPlots().forEach(p => grow(p, elapsed) && n++);
    return n;
}

export const islandReady = () => islandPlots().filter(p => p.ready).length;

// ---------------- 1.186 : Île 2.0 — Goélette des îles ----------------
export const isIslandGood = id => {
    const it = ITEMS[id];
    if (!it) return false;
    return !!(it.island && !it.oasis && !it.nord && !it.asie) || it.type === 'fish' || COVE_GOODS.includes(id);
};
export const schoonerOpen = () => islandOpen();
export const schoonerState = () => {
    ensureIsland();
    return state.island.schooner;
};
export const schoonerLoads = () => Object.values(schoonerState().load).reduce((a, n) => a + n, 0);
export const schoonerMult = id => (isIslandGood(id) ? SCHOONER.mult : SCHOONER.otherMult);
export const schoonerValue = (load = schoonerState().load) =>
    Object.entries(load).reduce((a, [id, n]) => a + Math.round((ITEMS[id]?.sell || 0) * schoonerMult(id) * priceMult()) * n, 0);
export const schoonerGoods = () =>
    Object.keys(ITEMS)
        .filter(id => (state.inventory[id] || 0) > 0 && ITEMS[id].sell > 0 && !['junk', 'material', 'rare'].includes(ITEMS[id].type))
        .sort((a, b) => (isIslandGood(b) ? 1 : 0) - (isIslandGood(a) ? 1 : 0) || ITEMS[b].sell * schoonerMult(b) - ITEMS[a].sell * schoonerMult(a));

export function schoonerAdd(id, n = 1) {
    if (!schoonerOpen()) return false;
    const sc = schoonerState();
    if (sc.out) return false;
    const room = SCHOONER.cap - schoonerLoads();
    const take = Math.min(n, room, state.inventory[id] || 0);
    if (take <= 0 || !ITEMS[id] || !ITEMS[id].sell) return false;
    state.inventory[id] -= take;
    sc.load[id] = (sc.load[id] || 0) + take;
    sfx('load');
    changed('island');
    return true;
}

export function schoonerRemove(id) {
    const sc = schoonerState();
    if (sc.out || !sc.load[id]) return false;
    state.inventory[id] = (state.inventory[id] || 0) + sc.load[id];
    delete sc.load[id];
    sfx('click');
    changed('island');
    return true;
}

export function schoonerSend(at) {
    if (!schoonerOpen()) return false;
    const sc = schoonerState();
    const total = schoonerLoads();
    if (sc.out || total < SCHOONER.minLoad) return false;
    const gold = schoonerValue(sc.load);
    const xp = total * SCHOONER.xpPerUnit;
    const rewardId = SCHOONER.rewards[Math.floor(Math.random() * SCHOONER.rewards.length)];
    const rewardQty = total >= 14 ? 2 : 1;
    sc.out = { back: now() + SCHOONER.time * 1000, gold, xp, total, reward: { id: rewardId, qty: rewardQty } };
    sc.load = {};
    sfx('boat');
    buzz(18);
    burst(at, 'sparkle', 10);
    toast('La goélette des îles a hissé les voiles !', ['ui', 'schooner']);
    changed('island');
    return true;
}

export const schoonerBack = () => !!(state.island && state.island.schooner && state.island.schooner.out && now() >= state.island.schooner.out.back);

export function schoonerClaim(at) {
    if (!schoonerBack()) return false;
    const sc = schoonerState();
    const o = sc.out;
    sc.out = null;
    sc.trips = (sc.trips || 0) + 1;
    earn(o.gold, at);
    addXp(o.xp, at);
    if (o.reward && ITEMS[o.reward.id]) state.inventory[o.reward.id] = (state.inventory[o.reward.id] || 0) + o.reward.qty;
    addRenom(1);
    state.stats.schoonerTrips = (state.stats.schoonerTrips || 0) + 1;
    sfx('level');
    buzz(24);
    burst(at, 'sparkle', 16);
    toast(
        `Goélette déchargée : +${fmt(o.gold)} pièces${o.reward && ITEMS[o.reward.id] ? `, +${o.reward.qty} ${ITEMS[o.reward.id].name.toLowerCase()}` : ''} et +1 Renom !`,
        ['ui', 'schooner'],
    );
    changed('island');
    return true;
}

// ---------------- 1.186 : Île 2.0 — Lagon aux perles ----------------
export const lagoonReady = () => islandOpen() && now() >= ((state.island && state.island.lagoonAt) || 0);
export const lagoonLeft = () => (state.island && state.island.lagoonAt ? Math.max(0, state.island.lagoonAt - now()) : 0);

export function harvestLagoon(at) {
    if (!lagoonReady() || barnBlocked()) return null;
    ensureIsland();
    const got = {};
    const count = 2 + (Math.random() < 0.5 ? 1 : 0);
    for (let k = 0; k < count; k++) {
        const id = LAGOON.pool[Math.floor(Math.random() * LAGOON.pool.length)];
        if (ITEMS[id]) {
            state.inventory[id] = (state.inventory[id] || 0) + 1;
            got[id] = (got[id] || 0) + 1;
        }
    }
    let pearl = false;
    if (covePearls() && Math.random() < COVE.pearlChance) {
        state.inventory.culturedPearl = (state.inventory.culturedPearl || 0) + 1;
        pearl = true;
    }
    let geode = false;
    if (museumOpen() && Math.random() < 0.35) {
        if (!state.mineDeep) state.mineDeep = { geodes: {} };
        state.mineDeep.geodes = state.mineDeep.geodes || {};
        state.mineDeep.geodes.geodeCrystal = (state.mineDeep.geodes.geodeCrystal || 0) + 1;
        geode = true;
    }
    state.island.lagoonAt = now() + LAGOON.cooldown * 1000;
    state.stats.lagoonDives = (state.stats.lagoonDives || 0) + 1;
    addXp(LAGOON.xp, at);
    sfx('harvest');
    buzz(14);
    burst(at, 'sparkle', 10);
    const names = Object.entries(got).map(([id, n]) => `${n} ${ITEMS[id].name.toLowerCase()}`);
    if (pearl) names.push('1 perle de culture');
    if (geode) names.push('1 géode de cristal');
    toast(`Lagon aux perles : ${names.join(', ')} !`, ['ui', 'lagoon']);
    changed('island');
    return { got, geode, pearl };
}

// ---------------- 1.217 : la crique aux Alizés (flamants, crabes de cocotier, huîtres perlières) ----------------
export const coveBeasts = () => (coveOpen() ? inPasture(COVE.key) : []);
// une huître perlière adulte et en bonne santé porte chance au lagon
export const covePearls = () => coveBeasts().some(a => a.type === 'pearlOyster' && a.adult !== false && !a.sick);
export function upCove(at) {
    if (!coveOpen() || state.island.coveBig || !hasCost(COVE.upCost)) return false;
    payCost(COVE.upCost);
    state.island.coveBig = true;
    sfx('level');
    burst(at, 'sparkle', 12);
    toast(`${COVE.name} s’agrandit : ${COVE.cap[1]} places`, ['ui', 'cove']);
    changed('animals');
    return true;
}
