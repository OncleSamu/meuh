// Le verger : des arbres qui grandissent, laissent tomber leurs fruits, vieillissent puis meurent en donnant du bois.
// Un emplacement : { open, tree } ; un arbre : { id, age, drops, ground, prog, gq } où
//   age    = secondes de croissance (adulte quand age atteint le temps de culture),
//   drops  = fruits déjà tombés dans sa vie (vieux puis mort selon ORCHARD.life),
//   ground = fruits au pied de l'arbre, prog = avancée vers le fruit suivant, gq = fruits dorés au sol.
import { state, lvOk } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt, s } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, float, fly, squish, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { ORCHARD, treeWood } from '../data/farm.js';
import { ISLAND } from '../data/island.js';
import { OASIS_GROVE } from '../data/oasis.js';
import { NORD_GROVE } from '../data/nord.js';
import { ASIE_GROVE } from '../data/asie.js';
import { DAYS_PER_SEASON } from '../data/world.js';
import { BALANCE } from '../data/progress.js';
import { speedMult, addXp, spend, rank, rollYield, earn } from './player.js';
import { kidFx } from './family.js';
import { cropRate, season, weather, dayInSeason } from './world.js';
import { masterySpeed, addMastery } from './mastery.js';
import { barnBlocked, rollRare } from './barn.js';
import { storyOk } from './story.js';
import { preferSeed, harvestVariety, varRank, varExtra, varGrowth, useVarSeed } from './genetics.js';
import { collect, record } from './book.js';
import { addQuality, ascend } from './farm.js';
import { eventProgress } from './events.js';
import { tip } from './tips.js';
import { orchardLife, orchardRate, ladderBonus, basketBonus } from './buildings.js';
import { turnId, varOf, blendFx, branchLife, groundOf, branchFell, returnBranches } from './branches.js';
import { arbreRate, formeLife, formeOf } from './arboferme.js';
import { MATURE, GRAFTS, CARE, TREE_SEASON, SEASON_IN, SEASON_OUT, BLOOM, REMARK } from '../data/orchard.js';
import { fait } from './faits.js';

const COIN = ['ui', 'coin'];
const GROVE = { oasisV: OASIS_GROVE, nordV: NORD_GROVE, asieV: ASIE_GROVE };

// trois vergers : celui de la ferme ('farm'), celui de l'île ('island') et les arbres de l'oasis ('oasis', 1.48)
export const slotsOf = (z = 'farm') =>
    z === 'island'
        ? (state.island && state.island.orchard) || []
        : z === 'oasis'
          ? (state.oasis && state.oasis.orchard) || []
          : z === 'nord'
            ? (state.nord && state.nord.orchard) || []
            : z === 'asie'
              ? (state.asie && state.asie.orchard) || []
              : z === 'oasisV'
                ? (state.oasis && state.oasis.grove) || []
                : z === 'nordV'
                  ? (state.nord && state.nord.grove) || []
                  : z === 'asieV'
                    ? (state.asie && state.asie.grove) || []
                    : state.orchard.slots;
// sous les tropiques et à l'oasis : pas d'hiver
export const isIslandTree = id => !!ITEMS[id].island;
// 1.58 : les arbres de l'oasis, du Nord et d'Asie vivent dans leur verger ('oasisV', 'nordV', 'asieV'), à part des cases
export const treeZone = d =>
    d.asie && d.type === 'tree'
        ? 'asieV'
        : d.nord && d.type === 'tree'
          ? 'nordV'
          : d.oasis && d.type === 'tree'
            ? 'oasisV'
            : d.asie
              ? 'asie'
              : d.nord
                ? 'nord'
                : d.oasis
                  ? 'oasis'
                  : d.island
                    ? 'island'
                    : 'farm';
export const GROVE_ZONES = ['oasisV', 'nordV', 'asieV'];
export const ZONE_WHERE = {
    farm: 'au verger',
    island: 'sur l’île',
    oasis: 'à l’oasis',
    nord: 'au Grand Nord',
    asie: 'aux Terres d’Asie',
    oasisV: 'au verger de l’oasis',
    nordV: 'au verger du Grand Nord',
    asieV: 'au verger des Terres d’Asie',
};
export const treeList = (z = 'farm') => Object.values(ITEMS).filter(i => i.type === 'tree' && treeZone(i) === z);
export const orchardOpen = () => state.level >= ORCHARD.lvl || state.orchard.slots.some(x => x.open);
export const openSlots = z => slotsOf(z).filter(x => x.open).length;
export const slotCost = (z = 'farm') =>
    z === 'island'
        ? Math.floor(ISLAND.slotCost * Math.pow(ISLAND.slotMult, Math.max(0, openSlots(z) - ISLAND.slotsBase)))
        : GROVE[z]
          ? Math.floor(GROVE[z].cost * Math.pow(GROVE[z].mult, Math.max(0, openSlots(z) - GROVE[z].base)))
          : Math.floor(ORCHARD.cost * Math.pow(ORCHARD.mult, Math.max(0, openSlots(z) - ORCHARD.base)));
export const treeUnlocked = d => (lvOk(d) && storyOk(d)) || state.seeds[d.id] > 0;

// 1.12 : maturité, greffon et soins
export const matOf = t => (t.mat === undefined ? t.drops : t.mat);
export const maturity = t => Math.min(1, matOf(t) / MATURE.at);
export const matStars = t => {
    const m = maturity(t);
    return m < MATURE.stars[0] ? 1 : m < MATURE.stars[1] ? 2 : 3;
};
export const graftOf = t => (t.g && GRAFTS[t.g]) || null;
const isManured = t => !!t.mn && now() < t.mn;
const seasonIdx = () => Math.floor((state.day - 1) / DAYS_PER_SEASON);
export const isPruned = t => t.pr === seasonIdx();
// la vitesse gagnée par les soins, le greffon et l'échelle réunis (jamais plus de MATURE.cap)
export const careRate = t => {
    const g = graftOf(t);
    return Math.min(MATURE.cap, (g && g.rate ? g.rate : 1) * (isPruned(t) ? CARE.prune.rate : 1) * (isManured(t) ? CARE.manure.rate : 1) * ((blendFx(t) || {}).rate || 1));
};
const lifeOf = t => {
    const g = graftOf(t);
    if (g && g.eternal) return Infinity;
    return orchardLife(ORCHARD.life) * (g && g.life ? g.life : 1) * formeLife(t) + branchLife(t);
};
// 1.13 : la saison de l'espèce, la floraison et ses ruches
export const treeSeasonOf = id => TREE_SEASON[id] || null;
export const seasonMult = t => {
    const sid = treeSeasonOf(turnId(t));
    if (!sid || isIslandTree(t.id)) return 1;
    return season().id === sid ? SEASON_IN : SEASON_OUT;
};
export const bloomOn = () => state.level >= BLOOM.lvl && season().id === 'printemps' && dayInSeason() <= BLOOM.days;
export const hiveCount = () => state.grid.filter(p => p.deco === 'hive' && p.isUnlocked).length;
// la chance d'un fruit en plus donnée par les ruches : toute la saison du printemps, doublée pendant la floraison
export const pollination = () => {
    if (state.level < BLOOM.lvl || season().id !== 'printemps') return 0;
    return Math.min(BLOOM.cap, hiveCount() * BLOOM.perHive * (bloomOn() ? 2 : 1));
};
export const remOf = t => (t.rem && REMARK.kinds[t.rem]) || null;
export const groundMax = () => ORCHARD.groundMax + ladderBonus();
export const lifeMax = lifeOf;
// l'état d'un arbre : 'young', 'adult', 'old' ou 'dead'
export function treeStage(t) {
    const d = ITEMS[t.id];
    if (t.drops >= lifeOf(t)) return 'dead';
    if (t.age < d.time) return 'young';
    return t.drops >= lifeOf(t) * ORCHARD.oldAt ? 'old' : 'adult';
}
export const treeLife = t => (lifeOf(t) === Infinity ? 1 : Math.max(0, 1 - t.drops / lifeOf(t)));

// vitesse : saison (l'arbre dort à moitié en hiver), météo, compétences, thème, maîtrise, vieillesse
// sur l'île, pas d'hiver : toujours la même douceur (seule la météo du jour joue un peu)
export const treeRate = t =>
    (isIslandTree(t.id) ? ISLAND.rate * (1 + rank('green') * 0.05) * Math.max(0.9, weather().crop) : cropRate(turnId(t))) *
    masterySpeed(turnId(t)) *
    careRate(t) *
    arbreRate() *
    seasonMult(t) *
    (treeStage(t) === 'old' ? ORCHARD.oldRate : 1);
export const fruitTime = t =>
    (ITEMS[turnId(t)].time * ORCHARD.fruitRate * orchardRate() * (graftOf(t) && graftOf(t).slow ? graftOf(t).slow : 1)) /
    (speedMult() * (varOf(t, turnId(t)) ? varGrowth(varOf(t, turnId(t))) : 1) * kidFx('cave'));
export const treeGrowPct = t => Math.min(1, t.age / ITEMS[t.id].time);
export const treeFruitPct = t => Math.min(1, t.prog / fruitTime(t));
// secondes réelles avant le prochain événement (adulte, ou fruit suivant)
export function treeLeft(t) {
    const st = treeStage(t),
        r = treeRate(t) || 1;
    if (st === 'young') return Math.max(0, (ITEMS[t.id].time - t.age) / (r * speedMult()));
    if (st === 'dead') return 0;
    return Math.max(0, (fruitTime(t) - t.prog) / r);
}
// sol plein : l'arbre attend qu'on ramasse, et ses fruits pourrissent peu à peu
export const groundFull = t => t.ground >= groundMax();

export function newOrchard() {
    return { slots: Array.from({ length: ORCHARD.max }, () => ({ open: false, tree: null })), rotten: 0 };
}

// Ouvre le verger, et y déménage les arbres plantés dans le champ (anciennes sauvegardes)
export function ensureOrchard() {
    if (!state.orchard || !Array.isArray(state.orchard.slots)) state.orchard = newOrchard();
    const o = state.orchard;
    while (o.slots.length < ORCHARD.max) o.slots.push({ open: false, tree: null });
    const moved = [];
    state.grid.forEach(p => {
        if (!p.itemId || !ITEMS[p.itemId] || ITEMS[p.itemId].type !== 'tree') return;
        moved.push({ id: p.itemId, age: ITEMS[p.itemId].time, drops: 0, ground: p.isReady ? 1 : 0, prog: 0, gq: 0 });
        p.itemId = null;
        p.isReady = false;
        p.isWatered = false;
        p.growProgress = 0;
        p.fert = false;
        p.terrain = 'plowed';
    });
    (state.greenhouse.plots || []).forEach(p => {
        if (p.itemId && ITEMS[p.itemId] && ITEMS[p.itemId].type === 'tree') p.itemId = null;
    });
    if (state.level >= ORCHARD.lvl) for (let k = 0; k < ORCHARD.base; k++) o.slots[k].open = true;
    for (const t of moved) {
        const slot = o.slots.find(x => x.open && !x.tree) || o.slots.find(x => !x.open);
        if (!slot) break;
        slot.open = true;
        slot.tree = t;
    }
    return moved.length;
}

// branchés par orchardplus.js (Hortense, cueilleur) sans import circulaire
const pickHooks = [];
let pickerEveryHook = () => 0,
    autoPickHook = () => 0;
export const onTreePick = fn => pickHooks.push(fn);
export const onOrchardPicker = (every, pick) => {
    pickerEveryHook = every;
    autoPickHook = pick;
};

// ---------------- gestes ----------------
export function buySlot(at, z = 'farm') {
    const slot = slotsOf(z).find(x => !x.open);
    if (!slot) return false;
    const cost = slotCost(z);
    if (state.money < cost) {
        toast(`Il faut ${fmt(cost)} pièces pour un nouvel emplacement`, COIN);
        sfx('error');
        return false;
    }
    spend(cost);
    slot.open = true;
    sfx('buy');
    buzz(15);
    burst(at, 'sparkle', 10);
    float(at, [`-${fmt(cost)}`, COIN], 'bad', -14);
    changed('orchard');
    return true;
}

// planter un arbre : un plant du stock, sinon acheté sur place
export function plantTree(k, id, at, z = 'farm', forcedVid = null) {
    const slot = slotsOf(z)[k],
        d = ITEMS[id];
    if (!slot || !slot.open || slot.tree || !d || d.type !== 'tree' || (z === 'asie' && state.asie.plots[k].giant)) return false;
    if (treeZone(d) !== z) {
        toast(treeZone(d) !== 'farm' ? `Le ${d.seedName.toLowerCase()} ne pousse que ${ZONE_WHERE[treeZone(d)]}` : 'Cet arbre préfère le verger de la ferme', [
            'item',
            id,
        ]);
        sfx('error');
        return false;
    }
    if (!treeUnlocked(d)) {
        toast(`${d.seedName} : débloqué au niveau ${d.reqLvl}`, ['ui', 'lock']);
        sfx('error');
        return false;
    }
    let vid = null;
    if (forcedVid) {
        if (!useVarSeed(forcedVid)) {
            toast('Il manque une graine de cette variété du laboratoire', ['ui', 'flowers']);
            sfx('error');
            return false;
        }
        vid = forcedVid;
    } else if (state.seeds[id] > 0) state.seeds[id]--;
    else if (state.money >= d.cost) {
        spend(d.cost);
        float(at, [`-${fmt(d.cost)}`, COIN], 'bad', -14);
    } else {
        toast(`Il faut ${fmt(d.cost)} pièces pour un ${d.seedName.toLowerCase()}`, COIN);
        sfx('error');
        return false;
    }
    slot.tree = { id, age: 0, drops: 0, ground: 0, prog: 0, gq: 0 };
    if (!vid) vid = preferSeed(id);
    if (vid) {
        slot.tree.v = vid;
        toast(id === 'grape' ? 'Un cépage de votre labo !' : 'Une variété de votre labo !', ['item', id]);
    }
    if (z === 'farm' && state.level >= REMARK.lvl && Math.random() < REMARK.chance) {
        slot.tree.rem = Math.random() < 0.5 ? 'gold' : 'twin';
        toast(`Un jeune plant étrange : ${REMARK.kinds[slot.tree.rem].name.toLowerCase()} !`, ['item', id]);
        state.stats.remarkable = (state.stats.remarkable || 0) + 1;
    }
    sfx('plant');
    burst(at, 'dirt', 8, 6);
    burst(at, 'leaf', 5);
    buzz(8);
    tip('orchard');
    if (z === 'oasisV') tip('oasisGrove');
    if (z === 'nordV') tip('nordGrove');
    if (z === 'asieV') tip('asieGrove');
    changed('orchard');
    return true;
}

// qualité d'un fruit tombé : saison, compétences, rubans
function rollTreeQuality(id, t) {
    const g = graftOf(t);
    let x = 0.08 + 0.15 + MATURE.quality * maturity(t) + ((blendFx(t) || {}).quality || 0) + ((formeOf(t) || {}).quality || 0);
    if (state.weather === 'sun' || state.weather === 'rain') x += 0.05;
    x += rank('expert') * 0.05;
    x += rank('goldFruit') * 0.12;
    x += Math.min(0.1, state.prestige.rubans * 0.01);
    if (season().id === 'hiver' && !isIslandTree(t.id)) x -= 0.1;
    if (g && g.gold && Math.random() < g.gold) return 2;
    if (remOf(t) && remOf(t).gold && Math.random() < remOf(t).gold) return 2;
    return varRank(varOf(t, id), x);
}

// ramasser les fruits au pied d'un arbre ; renvoie { id, qty, xp, got } ou null (got : le détail par fruit)
export function pickTree(k, at, quiet, z = 'farm') {
    const slot = slotsOf(z)[k],
        t = slot && slot.tree;
    if (!t || !t.ground) return null;
    if (barnBlocked(quiet)) return null;
    const got = {};
    let qty = 0,
        xp = 0,
        best = 0;
    groundOf(t).forEach(([id, n], j) => {
        // le panier compte une fois par arbre, sur le premier fruit
        const r = pickFruit(t, id, n + (j ? 0 : basketBonus(t.ground)), z);
        got[id] = r.qty;
        qty += r.qty;
        xp += ITEMS[id].xp * r.qty;
        best = Math.max(best, r.gold ? 2 : r.silver ? 1 : 0);
    });
    t.ground = 0;
    t.gq = 0;
    delete t.gl;
    rollRare(BALANCE.rareDrop, at);
    if (!quiet) {
        sfx('harvest');
        buzz(12);
        burst(at, 'sparkle', 7, -6);
        burst(at, 'leaf', 5);
        float(at, [...Object.keys(got).flatMap(id => [`+${got[id]}`, ['item', id]]), ['q', best]], best === 2 ? 'gold' : '', -18);
        for (const id in got) fly(at, id, Math.min(got[id], 3));
        addXp(xp, at);
    }
    changed('orchard');
    return { id: t.id, qty, xp, got };
}
const HARVEST_STAT = { farm: 'orchardFruits', island: 'islandHarvest', oasis: 'oasisHarvest', oasisV: 'oasisHarvest', nord: 'nordHarvest', nordV: 'nordHarvest', asie: 'asieHarvest', asieV: 'asieHarvest' };
function pickFruit(t, id, n, z) {
    // 1.62 : une variété d'arbre donne aussi ses fruits en plus (rendement, calibre)
    const v = varOf(t, id),
        qty = n + (v ? varExtra(v) : 0);
    state.inventory[id] += qty;
    state.stats.harvested += qty;
    fait('verger', qty);
    const sk = HARVEST_STAT[z];
    state.stats[sk] = (state.stats[sk] || 0) + qty;
    addMastery(id, qty);
    collect('o_' + id);
    const ranks = [0, 0, 0, 0, 0];
    for (let j = 0; j < qty; j++) ranks[ascend(id, rollTreeQuality(id, t))]++;
    const silver = ranks[1],
        gold = ranks[2] + ranks[3] + ranks[4];
    if (z === 'farm' && silver + gold) state.stats.orchardQual = (state.stats.orchardQual || 0) + silver + gold;
    for (let r = 1; r <= 4; r++) if (ranks[r]) addQuality(id, r, ranks[r]);
    if (gold) {
        state.stats.goldQ += gold;
        collect('g_' + id);
    }
    if (v) harvestVariety(v, qty, ranks);
    eventProgress('harvest', id, qty);
    pickHooks.forEach(fn => fn(id === t.id ? t : { ...t, id }, qty, silver, gold));
    return { qty, silver, gold };
}

export function pickAllTrees(at, z = 'farm') {
    const totals = {};
    let xp = 0,
        n = 0;
    slotsOf(z).forEach((slot, k) => {
        if (!slot.tree || !slot.tree.ground) return;
        const r = pickTree(k, at, true, z);
        if (!r) return;
        for (const id in r.got) totals[id] = (totals[id] || 0) + r.got[id];
        xp += r.xp;
        emit('treeFx', { k, z, item: r.id, delay: n * 60 });
        n++;
    });
    if (!n) {
        if (!barnBlocked(true)) toast('Aucun fruit à ramasser');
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

// un arbre mort se débite en bois ; un arbre vivant peut être abattu (moins de bois, fruits ramassés d'abord)
// un arbre mûr (50 fruits donnés) laisse une bouture : son greffon et un tiers de sa maturité
export function leaveCutting(t) {
    if (matOf(t) < MATURE.cutMin) return false;
    const o = state.orchard;
    o.cuttings = o.cuttings || [];
    o.cuttings.push({ id: t.id, g: t.g || null, rem: t.rem || null, v: t.v || null, mat: Math.floor(matOf(t) * MATURE.cutKeep) });
    toast(`Une bouture de ${ITEMS[t.id].seedName.toLowerCase()} garde la lignée de l’arbre`, ['item', 'cutting']);
    return true;
}
// 1.110 : vendre une bouture. La moitié du prix du jeune arbre, moitié plus si elle porte un greffon, un remède ou une variété
export const cuttingPlain = c => !c.g && !c.rem && !c.v;
export const cuttingPrice = c => Math.round((ITEMS[c.id].cost * (cuttingPlain(c) ? 0.5 : 0.75)) / 5) * 5;
export function sellCutting(ci, at) {
    const list = state.orchard.cuttings || [],
        c = list[ci];
    if (!c) return false;
    list.splice(ci, 1);
    earn(cuttingPrice(c), at);
    sfx('coin');
    changed('orchard');
    return true;
}
// toutes les boutures simples d'une espèce (ou de toutes) : celles qui portent un greffon se vendent une par une, exprès
export function sellPlainCuttings(id, at) {
    const list = state.orchard.cuttings || [];
    const out = list.filter(c => cuttingPlain(c) && (!id || c.id === id));
    if (!out.length) return 0;
    state.orchard.cuttings = list.filter(c => !out.includes(c));
    const gain = out.reduce((a, c) => a + cuttingPrice(c), 0);
    earn(gain, at);
    sfx('coin');
    toast(`${out.length} bouture${out.length > 1 ? 's' : ''} vendue${out.length > 1 ? 's' : ''} : ${gain} pièces`, ['item', 'cutting']);
    changed('orchard');
    return out.length;
}
// replanter une bouture sur une place libre
export function plantCutting(k, ci, at, z = 'farm') {
    const slot = slotsOf(z)[k],
        c = (state.orchard.cuttings || [])[ci];
    if (!slot || !slot.open || slot.tree || !c) return false;
    if (treeZone(ITEMS[c.id]) !== z) {
        toast(
            treeZone(ITEMS[c.id]) !== 'farm'
                ? `Cette bouture ne pousse que ${ZONE_WHERE[treeZone(ITEMS[c.id])]}`
                : 'Cette bouture préfère le verger de la ferme',
            ['item', 'cutting'],
        );
        return false;
    }
    state.orchard.cuttings.splice(ci, 1);
    slot.tree = { id: c.id, age: 0, drops: 0, ground: 0, prog: 0, gq: 0, mat: c.mat, g: c.g || null, rem: c.rem || null, v: c.v || null };
    sfx('plant');
    burst(at, 'dirt', 8, 6);
    burst(at, 'leaf', 5);
    changed('orchard');
    return true;
}

export function fellTree(k, at, z = 'farm', quiet = false) {
    const slot = slotsOf(z)[k],
        t = slot && slot.tree;
    if (!t) return false;
    if (t.ground && !pickTree(k, at, true, z)) return false;
    const d = ITEMS[t.id];
    const dead = treeStage(t) === 'dead';
    leaveCutting(t);
    returnBranches(t);
    const wood = dead ? treeWood(d) : treeStage(t) === 'young' ? 0 : Math.round(treeWood(d) * ORCHARD.felledWood * treeLife(t));
    if (wood) state.inventory.wood += wood;
    // 1.14 : un arbre adulte laisse aussi du bois fruitier, qui parfume le fumoir
    const fw = treeStage(t) === 'young' ? 0 : Math.max(1, Math.round(wood / 10));
    if (fw) state.inventory.fruitWood = (state.inventory.fruitWood || 0) + fw;
    slot.tree = null;
    state.stats.felled = (state.stats.felled || 0) + 1;
    if (quiet) {
        changed('orchard');
        return { wood, fw };
    }
    sfx('chop');
    buzz(20);
    burst(at, 'leaf', 10);
    burst(at, 'dirt', 6);
    if (wood) {
        float(at, [`+${wood}`, ['item', 'wood']], '', -22);
        fly(at, 'wood', Math.min(3, wood));
    }
    toast(
        dead
            ? `Le vieux ${d.seedName.toLowerCase()} donne ${wood} bois et ${fw} bois fruitier. La place est libre.`
            : `${d.seedName} abattu${wood ? ` : ${wood} bois` : ''}`,
        ['item', 'wood'],
    );
    changed('orchard');
    return true;
}

// 1.15.4 : débiter d'un coup tous les arbres morts d'un verger
export function fellDeadTrees(at, z = 'farm') {
    let n = 0,
        wood = 0,
        fw = 0;
    slotsOf(z).forEach((slot, k) => {
        if (!slot.tree || treeStage(slot.tree) !== 'dead') return;
        const r = fellTree(k, at, z, true);
        if (!r) return;
        n++;
        wood += r.wood;
        fw += r.fw;
    });
    if (!n) return 0;
    sfx('chop');
    buzz(20);
    burst(at, 'leaf', 10);
    float(at, [`+${wood}`, ['item', 'wood']], '', -22);
    toast(`${n} vieux arbre${n > 1 ? 's' : ''} débité${n > 1 ? 's' : ''} : ${wood} bois et ${fw} bois fruitier. Les places sont libres.`, ['item', 'wood']);
    return n;
}

// ---------------- le temps qui passe ----------------
// avance un arbre de dt secondes ; renvoie le nombre de fruits tombés (et de fruits pourris)
// 1.219 : pendant l'absence du joueur, les arbres donnent leurs fruits sans vieillir (offlineProgress)
let resting = false;
export const restTrees = v => (resting = v);
export function advanceTree(t, dt) {
    let fell = 0,
        rot = 0;
    const d = ITEMS[t.id],
        sm = speedMult();
    // croissance du jeune plant
    if (t.age < d.time) {
        const need = (d.time - t.age) / (treeRate(t) * sm || 1);
        if (dt < need) {
            t.age += dt * treeRate(t) * sm;
            return { fell, rot };
        }
        dt -= need;
        t.age = d.time;
    }
    // fruits ; quand le sol est plein l'arbre attend, et de temps en temps un fruit au sol pourrit
    let guard = 0;
    while (dt > 0 && t.drops < lifeOf(t) && guard++ < 500) {
        const r = treeRate(t) || 0.0001;
        if (groundFull(t)) {
            const need = (fruitTime(t) * ORCHARD.rotEvery - (t.rot || 0)) / r;
            if (dt < need) {
                t.rot = (t.rot || 0) + dt * r;
                break;
            }
            dt -= need;
            t.rot = 0;
            t.ground--;
            rot++;
            state.orchard.rotten = (state.orchard.rotten || 0) + 1;
            if (Math.random() < 0.5) state.inventory.fertilizer = (state.inventory.fertilizer || 0) + 1;
            continue;
        }
        const need = (fruitTime(t) - t.prog) / r;
        if (dt < need) {
            t.prog += dt * r;
            break;
        }
        dt -= need;
        t.prog = 0;
        t.mat = matOf(t) + 1;
        if (!resting) t.drops++;
        const g = graftOf(t);
        const was = t.ground,
            id = turnId(t);
        t.ground = Math.min(
            groundMax(),
            t.ground +
                rollYield('crop') +
                ((g && g.double) || (remOf(t) && remOf(t).double) ? 1 : 0) +
                (Math.random() < MATURE.extra * maturity(t) + pollination() + ((blendFx(t) || {}).extra || 0) + ((formeOf(t) || {}).extra || 0) ? 1 : 0),
        );
        branchFell(t, id, t.ground - was);
        fell++;
    }
    return { fell, rot };
}

// les arbres de l'oasis avancent avec l'eau (oasis.js) : orchardTick ne s'en occupe pas
const tickSlots = () => [...state.orchard.slots, ...slotsOf('island')];
const allSlots = () => [...tickSlots(), ...slotsOf('oasis'), ...slotsOf('nord'), ...slotsOf('asie'), ...slotsOf('oasisV'), ...slotsOf('nordV'), ...slotsOf('asieV')];

export function orchardTick() {
    let ch = false;
    for (const slot of tickSlots()) {
        const t = slot.tree;
        if (!t) continue;
        const before = treeStage(t);
        const r = advanceTree(t, 1);
        const after = treeStage(t);
        if (r.fell || r.rot || before !== after) ch = true;
        if (r.fell) emit('ripe', 'orchard');
        if (before !== 'dead' && after === 'dead')
            toast(`Un ${ITEMS[t.id].seedName.toLowerCase()} est mort de vieillesse : débitez-le en bois ${ZONE_WHERE[treeZone(ITEMS[t.id])]}`, [
                'item',
                'wood',
            ]);
    }
    return ch;
}

export function orchardOffline(elapsed) {
    let fell = 0,
        dead = 0,
        picked = 0;
    // avec un cueilleur, le temps passe par tranches : il ramasse entre deux (plafonné pour éviter tout gel)
    const every = pickerEveryHook() / 1000;
    let left = Math.min(elapsed, 14 * 86400);
    let guard = 0;
    while (left > 0 && guard++ < 500) {
        const dt = every > 0 ? Math.min(every, left) : left;
        left -= dt;
        for (const slot of tickSlots()) {
            if (!slot.tree) continue;
            const was = treeStage(slot.tree);
            fell += advanceTree(slot.tree, dt).fell;
            if (was !== 'dead' && treeStage(slot.tree) === 'dead') dead++;
        }
        if (every > 0) picked += autoPickHook();
    }
    return { fell, dead, picked };
}

// ---------------- résumés ----------------
export const fruitsOnGround = z => slotsOf(z).reduce((a, x) => a + (x.tree ? x.tree.ground : 0), 0);
export const deadTrees = z => slotsOf(z).filter(x => x.tree && treeStage(x.tree) === 'dead').length;
export const livingTrees = id => allSlots().filter(x => x.tree && x.tree.id === id && treeStage(x.tree) !== 'dead').length;
export const treeCountText = z => {
    const n = slotsOf(z).filter(x => x.tree).length;
    return `${n} arbre${s(n)} · ${openSlots(z)} place${s(openSlots(z))}`;
};
