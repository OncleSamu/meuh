// 1.200 : Moteur du Grand Domaine Viticole — Vignoble par terroirs, âge des vignes, vendanges,
// assemblage jusqu'à 3 composantes (terroirs + raisin + cépages du labo), vinification, fûts,
// Studio Bouteille & Étiquette SVG (nom & année personnalisables), Œnothèque permanente,
// Carnet des 18 Grands Crus, Commandes de Sommelier et passerelles Cave / Table / Maison / Armand.

import { maFerme } from '../core/ferme.js';
import { state, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { toast, sfx, emit, burst } from '../core/bus.js';
import { QUALITY } from '../data/farm.js';
import { DAYS_PER_SEASON } from '../data/world.js';
import { VILLAGERS } from '../data/village.js';
import {
    DOMWINE_LVL,
    DOMWINE_MAX_CREATIONS,
    DOMWINE_CARE_REDUCE,
    VINE_TERROIRS,
    VINE_TERROIR_BY_ID,
    VINE_AGES,
    HARVEST_STAGE_BY_ID,
    WINE_FAMILIES,
    WINE_FAMILY_BY_ID,
    WINE_TOUCHES,
    WINE_TOUCH_BY_ID,
    WINE_METHOD_BY_ID,
    WINE_VESSELS,
    WINE_VESSEL_BY_ID,
    WINE_TOAST_BY_ID,
    BOTTLE_SHAPES,
    BOTTLE_SHAPE_BY_ID,
    BOTTLE_GLASS_BY_ID,
    BOTTLE_SEAL_BY_ID,
    LABEL_SHAPE_BY_ID,
    LABEL_PAPER_BY_ID,
    LABEL_CREST_BY_ID,
    YEAR_FORMAT_BY_ID,
    VINTAGE_WEATHERS,
    DOMWINE_CLASSICS,
    classicLook,
    DOMWINE_BOOK_TIERS,
} from '../data/domwine.js';
import { earn, spend, addXp } from './player.js';
import { hasMats } from './market.js';
import { clampQuality, qual } from './farm.js';
import { addFriendship } from './village.js';
import { addRenom } from './renom.js';
import { domLvl, domStepSum, workLvl, workFx } from './estate.js';
import { metierCellar } from './metier.js';
import { kidFx } from './family.js';
import { presentVillagers } from './home.js';
import { vignoAnnee, vignoMarque, vignoMult } from './vignoferme.js';
import { plainRanks, QK, varName } from './genetics.js';

const pickRand = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const ORDERS_EVERY = 900; // 15 min
const ORDERS_PAY_MULT = 1.85;
const DEMAND_HALF = 1800;
const DEMAND_DROP = 0.035;
const DEMAND_FLOOR = 0.72;

// Année de jeu courante (sans importer cave.js pour éviter tout cycle)
const curYear = () => Math.floor(((state.day || 1) - 1) / (DAYS_PER_SEASON * 4)) + 1;

export const domWineOpen = () => state.level >= DOMWINE_LVL || !!(state.lvKeep && state.lvKeep.domwine);

export function domWineVatCap() {
    if (!domWineOpen()) return 0;
    const ton = workLvl('tonnellerie');
    const k = domLvl('annex');
    return 2 + (ton >= 1 ? 1 : 0) + (ton >= 2 || k >= 3 || state.level >= 55 ? 1 : 0) + domStepSum('galerie', 'chaiVat');
}

export function oenothequeCap() {
    return workLvl('oenotheque') >= 1 ? 24 : 12;
}

export function domWineOrdersMax() {
    return workLvl('oenotheque') >= 2 ? 4 : 3;
}

// une ferme de vigneron commence le vin bien plus tôt : ses premières bouteilles valent moins, puis le prix rejoint celui du jeu
function jeuneVin() {
    const v = maFerme() && maFerme().vin;
    return v ? clamp(v.min + ((1 - v.min) * (state.level - v.from)) / (v.to - v.from), v.min, 1) : 1;
}

export function vineAgeOf(harvests = 0) {
    let cur = VINE_AGES[0];
    for (const a of VINE_AGES) if (harvests >= a.min) cur = a;
    return cur;
}

export function vintageWeather(y = curYear()) {
    const mien = vignoAnnee(); // la ferme du vigneron fait ses millésimes elle-même
    if (mien) return mien;
    const h = Math.abs(Math.sin(y * 17.31 + 2.71) * 43758.5453) % 1;
    if (h < 0.14) return VINTAGE_WEATHERS[3]; // Millésime du Siècle
    if (h < 0.44) return VINTAGE_WEATHERS[0]; // Solaire
    if (h < 0.72) return VINTAGE_WEATHERS[1]; // Fraîche
    return VINTAGE_WEATHERS[2]; // Équilibrée
}

function defaultPlots() {
    const t = now();
    const out = {};
    for (const tr of VINE_TERROIRS) {
        out[tr.id] = {
            unlocked: tr.id === 'calcaire',
            plantedAt: tr.id === 'calcaire' ? t - tr.growSec * 1000 : 0, // 1re parcelle prête dès le début !
            harvests: 0,
        };
    }
    return out;
}

function defaultDraft() {
    return {
        family: 'red',
        blend: [{ src: 't:calcaire', pct: 100 }],
        harvest: 'maturite',
        touch: null,
        method: 'maceration',
        vessel: 'oak',
        toast: 'medium',
        bottle: 'bordelaise',
        glass: 'antique',
        seal: 'cireRouge',
        labelShape: 'classique',
        paper: 'creme',
        crest: 'grappe',
        yearFmt: 'an',
        customYear: '',
        name: '',
    };
}

export function ensureDomWine() {
    if (!state.domWine || typeof state.domWine !== 'object') {
        state.domWine = {
            plots: defaultPlots(),
            grapes: { calcaire: 6 },
            lots: {},
            draft: defaultDraft(),
            vats: [],
            creations: {},
            stock: {},
            q: {},
            oenotheque: [],
            book: {},
            claimed: {},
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
    const D = state.domWine;
    if (!D.plots || typeof D.plots !== 'object') D.plots = defaultPlots();
    for (const tr of VINE_TERROIRS) {
        if (!D.plots[tr.id]) D.plots[tr.id] = { unlocked: tr.id === 'calcaire', plantedAt: tr.id === 'calcaire' ? now() : 0, harvests: 0 };
        if (tr.id === 'calcaire' && !D.plots[tr.id].unlocked) {
            D.plots[tr.id].unlocked = true;
            if (!D.plots[tr.id].plantedAt) D.plots[tr.id].plantedAt = now();
        }
    }
    D.grapes = D.grapes && typeof D.grapes === 'object' ? D.grapes : {};
    D.draft = D.draft && typeof D.draft === 'object' ? D.draft : defaultDraft();
    sanitizeDraft(D.draft);
    D.vats = Array.isArray(D.vats) ? D.vats : [];
    ensureVineLots(D);
    const cap = domWineVatCap();
    while (D.vats.length < cap) D.vats.push(null);
    D.creations = D.creations && typeof D.creations === 'object' ? D.creations : {};
    D.stock = D.stock && typeof D.stock === 'object' ? D.stock : {};
    D.q = D.q && typeof D.q === 'object' ? D.q : {};
    D.oenotheque = Array.isArray(D.oenotheque) ? D.oenotheque : [];
    D.book = D.book && typeof D.book === 'object' ? D.book : {};
    D.claimed = D.claimed && typeof D.claimed === 'object' ? D.claimed : {};
    D.usedTerroirs = D.usedTerroirs && typeof D.usedTerroirs === 'object' ? D.usedTerroirs : {};
    D.usedFamilies = D.usedFamilies && typeof D.usedFamilies === 'object' ? D.usedFamilies : {};
    D.usedVessels = D.usedVessels && typeof D.usedVessels === 'object' ? D.usedVessels : {};
    D.usedBottles = D.usedBottles && typeof D.usedBottles === 'object' ? D.usedBottles : {};
    for (const c of Object.values(D.creations)) {
        if (!c) continue;
        if (c.family) D.usedFamilies[c.family] = true;
        if (c.vessel) D.usedVessels[c.vessel] = true;
        if (c.bottle) D.usedBottles[c.bottle] = true;
        for (const b of c.blend || []) {
            if (b && typeof b.src === 'string' && b.src.startsWith('t:')) D.usedTerroirs[b.src.slice(2)] = true;
        }
    }
    for (const tr of VINE_TERROIRS) {
        if ((D.plots[tr.id] && D.plots[tr.id].harvests > 0) || (D.grapes[tr.id] || 0) > 0) D.usedTerroirs[tr.id] = true;
    }
    D.orders = Array.isArray(D.orders) ? D.orders : [];
    D.demand = D.demand && typeof D.demand === 'object' ? D.demand : {};
    const day = state.day || 1;
    if (!D.gifts || D.gifts.day !== day) D.gifts = { day, given: {} };
    if (!D.seq) D.seq = 1;
    if (!D.total) D.total = 0;
    if (!D.sold) D.sold = 0;
    if (!D.bestVal) D.bestVal = 0;
    return D;
}

// 1.213 : D.grapes compte tout le raisin d'une parcelle, D.lots ce qui a été cueilli tôt ou tard ; le reste est à pleine maturité.
function ensureVineLots(D) {
    if (!D.lots || typeof D.lots !== 'object') {
        // ancienne partie : le raisin garde le stade de sa dernière vendange, ou celui de la cuvée qui tourne en boucle
        const last = D.harvestStages || {};
        D.lots = {};
        for (const [tid, n] of Object.entries(D.grapes)) {
            const loop = D.vats.find(v => v && v.loop && D.creations && D.creations[v.cid] && (D.creations[v.cid].blend || []).some(b => b.src === 't:' + tid));
            const stage = loop ? D.creations[loop.cid].harvest : last[tid];
            if (n > 0 && (stage === 'precoce' || stage === 'tardive')) D.lots[tid] = { [stage]: n };
        }
        delete D.harvestStages;
    }
    for (const [tid, lot] of Object.entries(D.lots)) {
        lot.tardive = clamp(lot.tardive || 0, 0, D.grapes[tid] || 0);
        lot.precoce = clamp(lot.precoce || 0, 0, (D.grapes[tid] || 0) - lot.tardive);
    }
}

// Le raisin d'une parcelle cueilli à ce stade
export function vineGrapes(tid, stage) {
    const D = ensureDomWine();
    const lot = D.lots[tid] || {};
    if (stage === 'precoce' || stage === 'tardive') return lot[stage] || 0;
    return (D.grapes[tid] || 0) - (lot.precoce || 0) - (lot.tardive || 0);
}

const blendTerroirs = blend => blend.filter(b => b.src.startsWith('t:'));

// Le meilleur stade pour lequel l'assemblage a assez de raisin, sinon celui déjà choisi
function bestHarvestFor(d) {
    const ok = ['tardive', 'maturite', 'precoce'].filter(h => canCraftDomWine({ ...d, harvest: h }));
    return ok[0] || d.harvest;
}

function sanitizeDraft(d) {
    if (!WINE_FAMILY_BY_ID[d.family]) d.family = 'red';
    if (!Array.isArray(d.blend) || !d.blend.length) d.blend = [{ src: 't:calcaire', pct: 100 }];
    d.blend = d.blend.slice(0, 3).map(b => ({ src: String(b.src || 't:calcaire'), pct: Math.max(10, Math.min(100, Math.round(+b.pct || 50))) }));
    normalizeBlend(d.blend);
    // le stade vient des parcelles : le raisin du verger et du labo est toujours mûr
    if (!HARVEST_STAGE_BY_ID[d.harvest] || !blendTerroirs(d.blend).length) d.harvest = 'maturite';
    if (d.touch && !WINE_TOUCH_BY_ID[d.touch]) d.touch = null;
    if (!WINE_METHOD_BY_ID[d.method]) d.method = 'direct';
    if (!WINE_VESSEL_BY_ID[d.vessel] || !domWineVesselUnlocked(d.vessel)) d.vessel = 'inox';
    if (!WINE_TOAST_BY_ID[d.toast]) d.toast = 'medium';
    if (!BOTTLE_SHAPE_BY_ID[d.bottle]) d.bottle = 'bordelaise';
    if (!BOTTLE_GLASS_BY_ID[d.glass]) d.glass = 'antique';
    if (!BOTTLE_SEAL_BY_ID[d.seal]) d.seal = 'capsule';
    if (!LABEL_SHAPE_BY_ID[d.labelShape]) d.labelShape = 'classique';
    if (!LABEL_PAPER_BY_ID[d.paper]) d.paper = 'creme';
    if (!LABEL_CREST_BY_ID[d.crest]) d.crest = 'grappe';
    if (!YEAR_FORMAT_BY_ID[d.yearFmt]) d.yearFmt = 'an';
    d.customYear = String(d.customYear || '').slice(0, 10);
    d.name = String(d.name || '').slice(0, 26);
}

function normalizeBlend(blend) {
    if (!blend.length) return;
    if (blend.length === 1) {
        blend[0].pct = 100;
        return;
    }
    const sum = blend.reduce((s, b) => s + b.pct, 0) || 100;
    let acc = 0;
    for (let i = 0; i < blend.length; i++) {
        if (i === blend.length - 1) blend[i].pct = Math.max(10, 100 - acc);
        else {
            blend[i].pct = Math.max(10, Math.round((blend[i].pct / sum) * 100 / 5) * 5);
            acc += blend[i].pct;
        }
    }
}

export function domWineVesselUnlocked(vid) {
    const v = WINE_VESSEL_BY_ID[vid];
    if (!v) return false;
    if (!v.needWork) return true;
    return workLvl('tonnellerie') >= v.needWork;
}

// ---------------- Vignoble du Domaine ----------------
export function vineGrowSec(tid) {
    const tr = VINE_TERROIR_BY_ID[tid];
    if (!tr) return 300;
    const speedBonus = domStepSum('treilles', 'speed');
    return Math.max(60, Math.round(tr.growSec / (1 + speedBonus)));
}

export function vinePlotPlanted(tid) {
    const D = ensureDomWine();
    const pl = D.plots[tid];
    return !!(pl && pl.unlocked && pl.plantedAt > 0);
}

export function vinePlotPct(tid) {
    const D = ensureDomWine();
    const tr = VINE_TERROIR_BY_ID[tid];
    const pl = D.plots[tid];
    if (!tr || !pl || !pl.unlocked || !pl.plantedAt) return 0;
    const elapsedSec = Math.max(0, (now() - pl.plantedAt) / 1000);
    return elapsedSec / vineGrowSec(tid);
}

export function vinePlotStage(tid) {
    if (!vinePlotPlanted(tid)) return null;
    const pct = vinePlotPct(tid);
    if (pct >= HARVEST_STAGE_BY_ID.tardive.pct) return 'tardive';
    if (pct >= HARVEST_STAGE_BY_ID.maturite.pct) return 'maturite';
    if (pct >= HARVEST_STAGE_BY_ID.precoce.pct) return 'precoce';
    return null;
}

export function vinePlotLeftSec(tid) {
    const D = ensureDomWine();
    const tr = VINE_TERROIR_BY_ID[tid];
    const pl = D.plots[tid];
    if (!tr || !pl || !pl.unlocked || !pl.plantedAt) return 0;
    const gSec = vineGrowSec(tid);
    const elapsedSec = Math.max(0, (now() - pl.plantedAt) / 1000);
    if (elapsedSec < gSec * HARVEST_STAGE_BY_ID.precoce.pct) return Math.ceil(gSec * HARVEST_STAGE_BY_ID.precoce.pct - elapsedSec);
    if (elapsedSec < gSec) return Math.ceil(gSec - elapsedSec);
    if (elapsedSec < gSec * HARVEST_STAGE_BY_ID.tardive.pct) return Math.ceil(gSec * HARVEST_STAGE_BY_ID.tardive.pct - elapsedSec);
    return 0;
}

export function canBuyVinePlot(tid) {
    const D = ensureDomWine();
    const tr = VINE_TERROIR_BY_ID[tid];
    const pl = D.plots[tid];
    if (!domWineOpen() || !tr || !pl || pl.unlocked) return false;
    if (state.level < tr.lvl) return false;
    if (state.money < tr.cost) return false;
    return !tr.mats || hasMats(tr.mats);
}

export function buyVinePlot(tid, at) {
    if (!canBuyVinePlot(tid)) {
        sfx('error');
        return false;
    }
    const D = ensureDomWine();
    const tr = VINE_TERROIR_BY_ID[tid];
    if (tr.cost) spend(tr.cost);
    if (tr.mats) {
        for (const [k, n] of Object.entries(tr.mats)) {
            state.inventory[k] -= n;
            clampQuality(k);
        }
    }
    D.plots[tid] = { unlocked: true, plantedAt: now() - vineGrowSec(tid) * 1000, harvests: 0 };
    sfx('level');
    burst(at, 'gold', 10);
    toast(`${tr.name} planté ! Première vendange prête.`, ['ui', 'domWine']);
    emit('domWine');
    return true;
}

export function uprootVinePlot(tid, at) {
    const D = ensureDomWine();
    const tr = VINE_TERROIR_BY_ID[tid];
    const pl = D.plots[tid];
    if (!tr || !pl || !pl.unlocked || !pl.plantedAt) return false;
    pl.plantedAt = 0;
    pl.harvests = 0;
    sfx('shovel');
    burst(at, 'leaf', 6);
    toast(`Ceps retirés sur ${tr.name} : la parcelle est en jachère.`, ['ui', 'shovel']);
    emit('domWine');
    return true;
}

export function replantVinePlot(tid, at) {
    const D = ensureDomWine();
    const tr = VINE_TERROIR_BY_ID[tid];
    const pl = D.plots[tid];
    if (!tr || !pl || !pl.unlocked || pl.plantedAt > 0) return false;
    pl.plantedAt = now();
    pl.harvests = 0;
    sfx('plant');
    burst(at, 'leaf', 8);
    toast(`Nouveaux ceps plantés sur ${tr.name} !`, ['ui', 'domWine']);
    emit('domWine');
    return true;
}

// Vendanges tardives = un raisin de moins, mais concentré ; Coteaux & treilles du Domaine = bonus de rendement
export function vineYield(tid, stage) {
    return Math.max(2, VINE_TERROIR_BY_ID[tid].yieldBase + domStepSum('treilles', 'yield') - (stage === 'tardive' ? 1 : 0));
}

export function harvestVinePlot(tid, at) {
    const D = ensureDomWine();
    const tr = VINE_TERROIR_BY_ID[tid];
    const pl = D.plots[tid];
    const stage = vinePlotStage(tid);
    if (!tr || !pl || !pl.unlocked || !stage) return 0;
    const age = vineAgeOf(pl.harvests || 0);
    const qty = vineYield(tid, stage);
    D.grapes[tid] = (D.grapes[tid] || 0) + qty;
    if (stage !== 'maturite') {
        const lot = (D.lots[tid] = D.lots[tid] || {});
        lot[stage] = (lot[stage] || 0) + qty;
    }
    D.usedTerroirs[tid] = true;
    pl.harvests = (pl.harvests || 0) + 1;
    pl.plantedAt = now();
    const newAge = vineAgeOf(pl.harvests);
    addXp(18 + qty * 3, at);
    sfx('harvest');
    burst(at, 'leaf', 8);
    const stName = HARVEST_STAGE_BY_ID[stage].short.toLowerCase();
    toast(`+${qty} ${tr.grapeName} (${stName})${newAge.min > age.min ? ` · ${newAge.name} !` : ''}`, ['ui', 'domWine']);
    emit('domWine');
    return qty;
}

// Mûre ou tardive : une vendange précoce est un choix, parcelle par parcelle
export const vinePlotRipe = tid => ['maturite', 'tardive'].includes(vinePlotStage(tid));

export function harvestAllVinePlots(at) {
    let total = 0;
    for (const tr of VINE_TERROIRS) {
        if (vinePlotRipe(tr.id)) total += harvestVinePlot(tr.id, at);
    }
    return total;
}

// ---------------- Sources d'assemblage disponibles ----------------
export function domWineSources() {
    const D = ensureDomWine();
    const list = [];
    for (const tr of VINE_TERROIRS) {
        const pl = D.plots[tr.id];
        if (!pl || !pl.unlocked) continue;
        const age = vineAgeOf(pl.harvests || 0);
        list.push({
            src: 't:' + tr.id,
            kind: 'terroir',
            terroir: tr.id,
            name: tr.grapeName,
            sub: `${tr.short} · ${age.name}`,
            have: D.grapes[tr.id] || 0,
            col: tr.grapeCol,
            axes: tr.axes,
            mult: age.mult,
        });
    }
    // Raisin classique de la ferme
    list.push({
        src: 'g:grape',
        kind: 'item',
        itemId: 'grape',
        name: 'Raisin de la ferme',
        sub: 'Récolte du verger',
        have: state.inventory.grape || 0,
        col: '#6d2b68',
        axes: { body: 2, fruit: 3, fresh: 2, oak: 1 },
        mult: 1.0,
    });
    // Cépages génétiques du Labo (variétés de raisin)
    if (state.genetics && state.genetics.vars) {
        for (const v of Object.values(state.genetics.vars)) {
            if (!v || v.base !== 'grape') continue;
            const have = (state.genetics.stock && state.genetics.stock[v.id]) || 0;
            if (!have) continue;
            list.push({
                src: 'v:' + v.id,
                kind: 'var',
                vid: v.id,
                name: varName(v),
                sub: 'Cépage du labo',
                have,
                col: '#8a2352',
                axes: { body: 3, fruit: 4, fresh: 3, oak: 2 },
                mult: 1.24,
            });
        }
    }
    return list;
}

function sourceInfo(src) {
    const list = domWineSources();
    const hit = list.find(x => x.src === src);
    if (hit) return hit;
    if (src.startsWith('t:')) {
        const tr = VINE_TERROIR_BY_ID[src.slice(2)];
        if (tr) return { src, kind: 'terroir', terroir: tr.id, name: tr.grapeName, sub: tr.short, have: 0, col: tr.grapeCol, axes: tr.axes, mult: 1.0 };
    }
    return { src: 'g:grape', kind: 'item', itemId: 'grape', name: 'Raisin de la ferme', sub: 'Verger', have: state.inventory.grape || 0, col: '#6d2b68', axes: { body: 2, fruit: 3, fresh: 2, oak: 1 }, mult: 1.0 };
}

// Coût total d'une cuvée (6 raisins répartis selon l'assemblage + 1 touche éventuelle + 1 bouteille en plus si Magnum = 8 raisins)
export function domWineCost(draft) {
    const d = draft || ensureDomWine().draft;
    const totalUnits = d.bottle === 'magnum' ? 8 : 6;
    const cost = { grapes: {}, items: {}, vars: {} };
    let used = 0;
    d.blend.forEach((b, idx) => {
        const qty = idx === d.blend.length - 1 ? Math.max(1, totalUnits - used) : Math.max(1, Math.round((totalUnits * b.pct) / 100));
        used += qty;
        if (b.src.startsWith('t:')) {
            const tid = b.src.slice(2);
            cost.grapes[tid] = (cost.grapes[tid] || 0) + qty;
        } else if (b.src.startsWith('v:')) {
            const vid = b.src.slice(2);
            cost.vars[vid] = (cost.vars[vid] || 0) + qty;
        } else {
            cost.items.grape = (cost.items.grape || 0) + qty;
        }
    });
    if (d.touch && WINE_TOUCH_BY_ID[d.touch]) {
        cost.items[d.touch] = (cost.items[d.touch] || 0) + 2;
    }
    return cost;
}

export function canCraftDomWine(draft) {
    if (!domWineOpen()) return false;
    const D = ensureDomWine();
    const cost = domWineCost(draft || D.draft);
    const stage = (draft || D.draft).harvest;
    for (const [tid, n] of Object.entries(cost.grapes)) {
        if (vineGrapes(tid, stage) < n) return false;
    }
    for (const [id, n] of Object.entries(cost.items)) {
        if ((state.inventory[id] || 0) < n) return false;
    }
    for (const [vid, n] of Object.entries(cost.vars)) {
        if (!state.genetics || !state.genetics.stock || (state.genetics.stock[vid] || 0) < n) return false;
    }
    return true;
}

// Détection automatique des 18 Grands Crus
export function matchDomWineClassic(d) {
    const mainSrc = d.blend[0] ? d.blend[0].src : '';
    const mainTerroir = mainSrc.startsWith('t:') ? mainSrc.slice(2) : null;
    for (const cl of DOMWINE_CLASSICS) {
        if (cl.family && cl.family !== d.family) continue;
        if (cl.terroir && cl.terroir !== mainTerroir) continue;
        if (cl.vessel && cl.vessel !== d.vessel) continue;
        if (cl.method && cl.method !== d.method) continue;
        if (cl.harvest && (cl.harvest !== d.harvest || !mainTerroir)) continue;
        if (cl.touch && cl.touch !== d.touch) continue;
        if (cl.bottle && cl.bottle !== d.bottle) continue;
        return cl;
    }
    return null;
}

export function autoDomWineName(d, classic = null) {
    if (d.name && d.name.trim()) return d.name.trim().slice(0, 26);
    if (classic) return classic.name;
    const fam = WINE_FAMILY_BY_ID[d.family] || WINE_FAMILY_BY_ID.red;
    const main = sourceInfo(d.blend[0] ? d.blend[0].src : 't:calcaire');
    const prefix = d.bottle === 'magnum' ? 'Magnum ' : d.blend.length >= 2 ? 'Assemblage ' : '';
    const suffix = main.terroir ? ` ${VINE_TERROIR_BY_ID[main.terroir].short}` : '';
    return `${prefix}${fam.short}${suffix}`.trim().slice(0, 26);
}

// Aperçu complet (4 axes, harmonie, durée, valeur, Grand Cru)
export function previewDomWine(rawDraft) {
    const D = ensureDomWine();
    const d = { ...(rawDraft || D.draft), blend: ((rawDraft || D.draft).blend || []).map(x => ({ ...x })) };
    sanitizeDraft(d);
    const fam = WINE_FAMILY_BY_ID[d.family];
    const meth = WINE_METHOD_BY_ID[d.method];
    const ves = WINE_VESSEL_BY_ID[d.vessel];
    const tst = WINE_TOAST_BY_ID[d.toast];
    const harv = HARVEST_STAGE_BY_ID[d.harvest];
    const bot = BOTTLE_SHAPE_BY_ID[d.bottle];
    const touch = d.touch ? WINE_TOUCH_BY_ID[d.touch] : null;

    // Calcul pondéré des 4 axes (1..5)
    let body = 0,
        fruit = 0,
        fresh = 0,
        oak = 0,
        srcMult = 0;
    const regions = new Set();
    let hasTerroir = false;
    for (const b of d.blend) {
        const info = sourceInfo(b.src);
        const w = b.pct / 100;
        body += info.axes.body * w;
        fruit += info.axes.fruit * w;
        fresh += info.axes.fresh * w;
        oak += info.axes.oak * w;
        srcMult += info.mult * w;
        if (info.terroir) {
            hasTerroir = true;
            regions.add(info.terroir);
        } else if (info.vid) regions.add('labo');
    }
    const usesWood = ['oak', 'acacia', 'foudre'].includes(ves.id);
    const addA = a => {
        if (!a) return;
        body += a.body || 0;
        fruit += a.fruit || 0;
        fresh += a.fresh || 0;
        oak += a.oak || 0;
    };
    // le stade de vendange pèse selon la part de raisin du Domaine ; le reste est à pleine maturité
    const own = blendTerroirs(d.blend).reduce((n, b) => n + b.pct, 0) / 100;
    const ripe = HARVEST_STAGE_BY_ID.maturite;
    const harvMult = harv.mult * own + ripe.mult * (1 - own);
    addA(Object.fromEntries(Object.keys(ripe.axes).map(k => [k, harv.axes[k] * own + ripe.axes[k] * (1 - own)])));
    addA(meth.axes);
    addA(ves.axes);
    if (usesWood) addA(tst.axes);
    if (touch) {
        addA(touch.axes);
        if (touch.region !== 'ferme') regions.add(touch.region);
    }

    const axes = {
        body: clamp(Math.round(body), 1, 5),
        fruit: clamp(Math.round(fruit), 1, 5),
        fresh: clamp(Math.round(fresh), 1, 5),
        oak: clamp(Math.round(oak), 1, 5),
    };

    // Harmonie par rapport aux axes cibles de la famille (0..100)
    const dist =
        Math.abs(axes.body - fam.target.body) +
        Math.abs(axes.fruit - fam.target.fruit) +
        Math.abs(axes.fresh - fam.target.fresh) +
        Math.abs(axes.oak - fam.target.oak);
    const harmony = clamp(Math.round(100 - dist * 8), 40, 100);
    const harmonyMult = 0.9 + (harmony / 100) * 0.35; // 1.04 à 1.25

    const wx = vintageWeather();
    const wxBonus = wx.fav.includes(d.family) ? wx.mult : 1.0;
    const crossBlend = d.blend.length >= 2 && regions.size >= 2;
    const crossMult = crossBlend ? 1.18 : 1.0;
    const classic = matchDomWineClassic(d);
    const classicMult = classic ? 1.3 : 1.0;

    // Bonus des dépendances viticoles et de la Galerie des artisans du Domaine
    const tonBonus = workLvl('tonnellerie') >= 3 ? 1.2 : 1.0;
    const oenoBonus = 1 + workFx('oenotheque');
    const galBonus = 1 + domStepSum('galerie', 'val');

    const unitPrice = Math.round(
        fam.basePrice *
            (srcMult || 1) *
            harvMult *
            meth.mult *
            ves.mult *
            (usesWood ? tst.mult : 1) *
            (touch ? touch.mult : 1) *
            bot.mult *
            harmonyMult *
            wxBonus *
            crossMult *
            classicMult *
            tonBonus *
            oenoBonus *
            galBonus *
            metierCellar() *
            vignoMult(d) *
            jeuneVin(),
    );

    const speedMult = (workLvl('tonnellerie') >= 3 ? 0.85 : 1) * (1 - 0.06 * skill('cellarMaster')) / kidFx('cave');
    const timeSec = Math.max(120, Math.round(fam.time * meth.timeMult * ves.timeMult * speedMult));
    const batch = bot.batch || 4;
    const year = curYear();
    const wxFav = wx.fav.includes(d.family);
    const stars = classic || harmony >= 88 ? 3 : harmony >= 72 || crossBlend ? 2 : 1;
    const reasons = [];
    if (classic) reasons.push(`Grand Cru : ${classic.name} (+30 %)`);
    if (crossBlend) reasons.push('Assemblage multi-terroirs (+18 %)');
    if (wxFav) reasons.push(`Millésime favorable (×${String(wx.mult).replace('.', ',')})`);
    reasons.push(`Harmonie des 4 notes : ${harmony} %`);

    return {
        ...d,
        year,
        ...(vignoMarque() ? { mil: vignoMarque() } : {}),
        name: autoDomWineName(d, classic),
        axes,
        harmony,
        stars,
        reasons,
        wx,
        wxFav,
        crossBlend,
        hasTerroir,
        classic,
        unitPrice,
        batch,
        timeSec,
        cost: domWineCost(d),
        canCraft: canCraftDomWine(d),
        freeVat: D.vats.findIndex(v => !v),
    };
}

// ---------------- Manipulation du brouillon du Studio ----------------
export function setDomWineDraft(patch) {
    const D = ensureDomWine();
    Object.assign(D.draft, patch);
    if (patch.family && WINE_FAMILY_BY_ID[patch.family]) {
        const f = WINE_FAMILY_BY_ID[patch.family];
        if (!patch.bottle) D.draft.bottle = f.defaultBottle;
        if (!patch.glass) D.draft.glass = f.defaultGlass;
        if (!patch.seal) D.draft.seal = f.defaultSeal;
        if (f.id === 'champagne') D.draft.method = 'lattes';
        else if (f.id === 'sweet') D.draft.method = 'passerillage';
    }
    sanitizeDraft(D.draft);
    return D.draft;
}

// Pose sur le brouillon le meilleur stade de vendange que le chai peut fournir
export function fitDomWineHarvest() {
    const D = ensureDomWine();
    D.draft.harvest = bestHarvestFor(D.draft);
    sanitizeDraft(D.draft);
}

export function addDomWineBlend(src) {
    const D = ensureDomWine();
    if (D.draft.blend.length >= 3) return false;
    if (D.draft.blend.some(b => b.src === src)) return false;
    D.draft.blend.push({ src, pct: 30 });
    normalizeBlend(D.draft.blend);
    return true;
}

export function removeDomWineBlend(idx) {
    const D = ensureDomWine();
    if (D.draft.blend.length <= 1) return false;
    D.draft.blend.splice(idx, 1);
    normalizeBlend(D.draft.blend);
    return true;
}

export function setDomWineBlendPct(idx, pct) {
    const D = ensureDomWine();
    if (!D.draft.blend[idx] || D.draft.blend.length <= 1) return false;
    const v = clamp(Math.round(+pct || 20), 10, 80);
    D.draft.blend[idx].pct = v;
    const others = D.draft.blend.filter((_, i) => i !== idx);
    const rem = 100 - v;
    const oSum = others.reduce((s, b) => s + b.pct, 0) || others.length * 10;
    let acc = 0;
    others.forEach((b, k) => {
        if (k === others.length - 1) b.pct = Math.max(10, rem - acc);
        else {
            b.pct = Math.max(10, Math.round((rem * b.pct) / oSum / 5) * 5);
            acc += b.pct;
        }
    });
    return true;
}

export function bestDomWineDraft() {
    const D = ensureDomWine();
    // les raisins disponibles à un stade donné, les plus précieux d'abord
    const at = h =>
        domWineSources()
            .map(s => (s.terroir ? { ...s, have: vineGrapes(s.terroir, h) } : s))
            .filter(s => s.have >= 2)
            .sort((a, b) => b.mult - a.mult || b.have - a.have);
    const stages = ['tardive', 'maturite', 'precoce'].filter(h => at(h).length);
    if (!stages.length) {
        toast('Vendangez d’abord une parcelle du vignoble ou récoltez du raisin.', ['ui', 'domWine']);
        return false;
    }
    const wx = vintageWeather();
    const famId = wx.fav[0] || 'red';
    const fam = WINE_FAMILY_BY_ID[famId];
    const blendOf = l => (l.length >= 2 ? [{ src: l[0].src, pct: 65 }, { src: l[1].src, pct: 35 }] : [{ src: l[0].src, pct: 100 }]);
    const bestVessel = ['foudre', 'amphora', 'oak', 'acacia', 'inox'].find(domWineVesselUnlocked) || 'oak';
    const availTouch = WINE_TOUCHES.find(t => (state.inventory[t.id] || 0) >= 2);
    const base = {
        family: famId,
        touch: availTouch ? availTouch.id : null,
        method: famId === 'champagne' ? 'lattes' : famId === 'sweet' ? 'passerillage' : famId === 'red' ? 'maceration' : 'direct',
        vessel: bestVessel,
        toast: famId === 'red' ? 'strong' : 'medium',
        bottle: fam.defaultBottle,
        glass: fam.defaultGlass,
        seal: fam.defaultSeal,
        name: '',
    };
    const tries = stages.map(h => ({ ...base, blend: blendOf(at(h)), harvest: h })).map(x => ({ x, pv: previewDomWine({ ...D.draft, ...x }) }));
    tries.sort((a, b) => b.pv.canCraft - a.pv.canCraft || b.pv.unitPrice * b.pv.batch - a.pv.unitPrice * a.pv.batch);
    setDomWineDraft(tries[0].x);
    sfx('pop');
    toast('Meilleur assemblage configuré selon le millésime et vos raisins !', ['ui', 'domWine']);
    return true;
}

// ---------------- Cuves / Barriques du Chai ----------------
function consumeForWine(d) {
    const D = ensureDomWine();
    const cost = domWineCost(d);
    let qSum = 0,
        qCount = 0;
    for (const [tid, n] of Object.entries(cost.grapes)) {
        D.grapes[tid] = Math.max(0, (D.grapes[tid] || 0) - n);
        if (d.harvest !== 'maturite' && D.lots[tid]) D.lots[tid][d.harvest] = Math.max(0, (D.lots[tid][d.harvest] || 0) - n);
        const age = vineAgeOf((D.plots[tid] && D.plots[tid].harvests) || 0);
        qSum += age.qBonus * n;
        qCount += n;
    }
    for (const [id, n] of Object.entries(cost.items)) {
        const best = !!(state.genetics && state.genetics.bestFirst);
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
    for (const [vid, n] of Object.entries(cost.vars)) {
        state.genetics.stock[vid] = Math.max(0, (state.genetics.stock[vid] || 0) - n);
        qSum += 2 * n;
        qCount += n;
    }
    const avg = qCount ? qSum / qCount : 0;
    return avg >= 2.2 ? 3 : avg >= 1.2 ? 2 : avg >= 0.4 ? 1 : 0;
}

function findOrCreateWine(pv) {
    const D = ensureDomWine();
    const sig = `${pv.family}|${pv.blend.map(b => `${b.src}:${b.pct}`).join(',')}|${pv.harvest}|${pv.touch || ''}|${pv.method}|${pv.vessel}|${pv.toast}|${pv.bottle}|${pv.glass}|${pv.seal}|${pv.labelShape}|${pv.paper}|${pv.crest}|${pv.yearFmt}|${pv.customYear}|${pv.name}${pv.mil ? `|m${pv.mil.n}` : ''}`;
    for (const c of Object.values(D.creations)) {
        if (c && c.sig === sig && c.year === pv.year) return c;
    }
    const keys = Object.keys(D.creations);
    if (keys.length >= DOMWINE_MAX_CREATIONS) {
        const evict = keys.find(k => !(D.stock[k] > 0) && !D.vats.some(v => v && v.cid === k));
        if (evict) {
            delete D.creations[evict];
            delete D.stock[evict];
            delete D.q[evict];
        }
    }
    const id = 'dw' + D.seq++;
    const c = {
        id,
        sig,
        name: pv.name,
        family: pv.family,
        blend: pv.blend.map(b => ({ ...b })),
        harvest: pv.harvest,
        touch: pv.touch,
        method: pv.method,
        vessel: pv.vessel,
        toast: pv.toast,
        bottle: pv.bottle,
        glass: pv.glass,
        seal: pv.seal,
        labelShape: pv.labelShape,
        paper: pv.paper,
        crest: pv.crest,
        yearFmt: pv.yearFmt,
        customYear: pv.customYear,
        year: pv.year,
        axes: { ...pv.axes },
        harmony: pv.harmony,
        stars: pv.stars || 1,
        classic: pv.classic ? pv.classic.id : null,
        unitPrice: pv.unitPrice,
        batch: pv.batch,
        timeSec: pv.timeSec,
        ...(pv.mil ? { mil: pv.mil } : {}),
    };
    D.creations[id] = c;
    return c;
}

export function startDomWineVat(slotIdx = -1, at, loop = false) {
    const D = ensureDomWine();
    const idx = slotIdx >= 0 ? slotIdx : D.vats.findIndex(v => !v);
    if (idx < 0 || idx >= D.vats.length || D.vats[idx]) {
        toast('Toutes les cuves du chai sont occupées.', ['ui', 'domWine']);
        sfx('error');
        return false;
    }
    const pv = previewDomWine(D.draft);
    if (!pv.canCraft) {
        toast('Il manque des raisins ou une touche de terroir pour cet assemblage.', ['ui', 'domWine']);
        sfx('error');
        return false;
    }
    const baseQ = consumeForWine(pv);
    const c = findOrCreateWine(pv);
    const t = now();
    D.vats[idx] = {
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
    toast(`Cuvée « ${c.name} » mise en élevage${loop ? ' (boucle active)' : ''} !`, ['ui', 'domWine']);
    emit('domWine');
    return true;
}

export function careDomWineVat(idx, at) {
    const D = ensureDomWine();
    const v = D.vats[idx];
    if (!v || v.cared || now() >= v.endAt) return false;
    const left = Math.max(0, v.endAt - now());
    v.endAt = now() + Math.round(left * (1 - DOMWINE_CARE_REDUCE));
    v.cared = true;
    v.q = Math.min(4, (v.q || 0) + 1);
    sfx('pop');
    burst(at, 'gold', 8);
    toast('Soutirage et bâtonnage effectués : −15 % de temps, +25 % de valeur et +1 qualité !', ['ui', 'domWine']);
    emit('domWine');
    return true;
}

export function toggleDomWineLoop(idx) {
    const D = ensureDomWine();
    const v = D.vats[idx];
    if (!v) return false;
    v.loop = !v.loop;
    sfx('click');
    return v.loop;
}

// une cuvée en boucle prend le millésime du moment
function memeCuvee(c) {
    const m = vignoMarque();
    return !m || (c.mil && c.mil.n === m.n) ? c : findOrCreateWine(previewDomWine(c));
}

function finalizeVat(v, at, quiet = false) {
    const D = ensureDomWine();
    const c = D.creations[v.cid];
    if (!c) return 0;
    const qty = c.batch || 4;
    D.stock[c.id] = (D.stock[c.id] || 0) + qty;
    const finalQ = Math.min(4, v.q || 0);
    if (!D.q[c.id]) D.q[c.id] = [0, 0, 0, 0, 0];
    D.q[c.id][finalQ] = (D.q[c.id][finalQ] || 0) + qty;
    if (v.cared) c.cared = true;
    if (c.family) D.usedFamilies[c.family] = true;
    if (c.vessel) D.usedVessels[c.vessel] = true;
    if (c.bottle) D.usedBottles[c.bottle] = true;
    for (const b of c.blend || []) {
        if (b && typeof b.src === 'string' && b.src.startsWith('t:')) D.usedTerroirs[b.src.slice(2)] = true;
    }
    D.total = (D.total || 0) + qty;
    const val = domWinePrice(c.id);
    if (val > (D.bestVal || 0)) D.bestVal = val;
    if (c.classic && !D.book[c.classic]) {
        D.book[c.classic] = true;
        if (!quiet) toast(`Nouveau Grand Cru au Carnet : ${c.name} !`, ['ui', 'star']);
    }
    addXp(30 + qty * 6, at);
    if (!quiet) {
        sfx('collect');
        burst(at, 'gold', 10);
        toast(`+${qty} × ${c.name} mis en bouteille !`, ['ui', 'domWine']);
    }
    return qty;
}

export function collectDomWineVat(idx, at) {
    const D = ensureDomWine();
    const v = D.vats[idx];
    if (!v || now() < v.endAt) return 0;
    const c = D.creations[v.cid];
    const wasLoop = !!v.loop;
    const qty = finalizeVat(v, at, false);
    if (wasLoop && c && canCraftDomWine(c)) {
        const baseQ = consumeForWine(c);
        const t = now();
        const m = memeCuvee(c);
        D.vats[idx] = { cid: m.id, startedAt: t, endAt: t + m.timeSec * 1000, dur: m.timeSec * 1000, q: baseQ, cared: false, loop: true };
    } else {
        D.vats[idx] = null;
    }
    emit('domWine');
    return qty;
}

export function collectAllDomWineVats(at) {
    const D = ensureDomWine();
    let total = 0;
    for (let i = 0; i < D.vats.length; i++) {
        if (D.vats[i] && now() >= D.vats[i].endAt) total += collectDomWineVat(i, at);
    }
    return total;
}

export function domWineReadyCount() {
    if (!domWineOpen() || !state.domWine) return 0;
    const t = now();
    return (state.domWine.vats || []).filter(v => v && t >= v.endAt).length;
}

export function domWineCareCount() {
    if (!domWineOpen() || !state.domWine) return 0;
    const t = now();
    return (state.domWine.vats || []).filter(v => v && !v.cared && t < v.endAt).length;
}

export function toggleDomWineFav(cid) {
    const c = domWineOf(cid);
    if (!c) return false;
    c.fav = !c.fav;
    sfx('click');
    return c.fav;
}

export function deleteDomWine(cid) {
    const D = ensureDomWine();
    if (!D.creations[cid]) return false;
    if (D.vats.some(v => v && v.cid === cid)) {
        toast('Impossible de retirer une cuvée actuellement en élevage.', ['ui', 'domWine']);
        sfx('error');
        return false;
    }
    delete D.creations[cid];
    delete D.stock[cid];
    delete D.q[cid];
    sfx('click');
    emit('domWine');
    return true;
}

export function domWineVatPct(idx) {
    const D = ensureDomWine();
    const v = D.vats[idx];
    if (!v) return 0;
    return clamp(1 - Math.max(0, v.endAt - now()) / (v.dur || 1), 0, 1);
}

// ---------------- Stock, Prix, Édition d'étiquette & Œnothèque ----------------
export const domWineOf = cid => {
    const D = state.domWine;
    return (D && D.creations && D.creations[cid]) || null;
};
export const domWineStock = cid => (state.domWine && state.domWine.stock && state.domWine.stock[cid]) || 0;
export const myDomWines = () => {
    const D = state.domWine;
    if (!D || !D.creations) return [];
    return Object.values(D.creations).filter(Boolean);
};

export function domWineQual(cid) {
    const D = state.domWine;
    const arr = (D && D.q && D.q[cid]) || [0, 0, 0, 0, 0];
    for (let r = 4; r >= 0; r--) if (arr[r] > 0) return r;
    return 0;
}

export function domWineDemandMult(cid) {
    const D = state.domWine;
    const dm = D && D.demand && D.demand[cid];
    if (!dm) return 1;
    const elapsed = Math.max(0, (now() - dm.at) / 1000);
    const decay = Math.pow(0.5, elapsed / DEMAND_HALF);
    return Math.max(DEMAND_FLOOR, 1 - dm.drop * decay);
}

export function domWinePrice(cid) {
    const c = domWineOf(cid);
    if (!c) return 0;
    const q = domWineQual(cid);
    const careMult = c.cared ? 1.25 : 1.0;
    return Math.round(c.unitPrice * QUALITY[q].mult * careMult * domWineDemandMult(cid));
}

export function takeDomWineUnitsForUse(cid, n = 1) {
    const D = ensureDomWine();
    if ((D.stock[cid] || 0) < n) return false;
    D.stock[cid] -= n;
    const arr = D.q[cid] || [0, 0, 0, 0, 0];
    let left = n;
    for (let r = 4; r >= 0 && left > 0; r--) {
        const take = Math.min(left, arr[r] || 0);
        arr[r] = (arr[r] || 0) - take;
        left -= take;
    }
    return true;
}

export function sellDomWine(cid, n = 1, at) {
    const c = domWineOf(cid);
    const D = ensureDomWine();
    const qty = Math.min(n, domWineStock(cid));
    if (!c || qty <= 0) return 0;
    const unit = domWinePrice(cid);
    const gain = unit * qty;
    takeDomWineUnitsForUse(cid, qty);
    earn(gain, at);
    state.income.domwine = (state.income.domwine || 0) + gain;
    D.sold = (D.sold || 0) + qty;
    state.stats.domWineSold = (state.stats.domWineSold || 0) + qty;
    const prev = D.demand[cid];
    const curDrop = prev ? (1 - domWineDemandMult(cid)) : 0;
    D.demand[cid] = { drop: Math.min(1 - DEMAND_FLOOR, curDrop + DEMAND_DROP * qty), at: now() };
    sfx('coin');
    toast(`Vendu ${qty} × ${c.name} pour ${gain} pièces`, ['ui', 'coin']);
    emit('domWine');
    return gain;
}

export function updateDomWineLabel(cid, patch = {}) {
    const c = domWineOf(cid);
    if (!c) return false;
    if (patch.name !== undefined) {
        const n = String(patch.name || '').trim().slice(0, 26);
        if (n) c.name = n;
    }
    if (patch.customYear !== undefined) c.customYear = String(patch.customYear || '').trim().slice(0, 10);
    if (patch.yearFmt && YEAR_FORMAT_BY_ID[patch.yearFmt]) c.yearFmt = patch.yearFmt;
    if (patch.labelShape && LABEL_SHAPE_BY_ID[patch.labelShape]) c.labelShape = patch.labelShape;
    if (patch.paper && LABEL_PAPER_BY_ID[patch.paper]) c.paper = patch.paper;
    if (patch.crest && LABEL_CREST_BY_ID[patch.crest]) c.crest = patch.crest;
    if (patch.seal && BOTTLE_SEAL_BY_ID[patch.seal]) c.seal = patch.seal;
    sfx('pop');
    emit('domWine');
    return true;
}

export function loadDomWineIntoDraft(cid) {
    const c = domWineOf(cid);
    const D = ensureDomWine();
    if (!c || c.siecle) return false;
    D.draft = {
        family: c.family,
        blend: c.blend.map(b => ({ ...b })),
        harvest: c.harvest,
        touch: c.touch || null,
        method: c.method,
        vessel: domWineVesselUnlocked(c.vessel) ? c.vessel : 'oak',
        toast: c.toast,
        bottle: c.bottle,
        glass: c.glass,
        seal: c.seal,
        labelShape: c.labelShape,
        paper: c.paper,
        crest: c.crest,
        yearFmt: c.yearFmt || 'an',
        customYear: c.customYear || '',
        name: c.name,
    };
    sanitizeDraft(D.draft);
    sfx('click');
    return true;
}

export function loadDomWineClassic(clId) {
    const cl = DOMWINE_CLASSICS.find(x => x.id === clId);
    if (!cl) return false;
    const D = ensureDomWine();
    const fam = WINE_FAMILY_BY_ID[cl.family || 'red'] || WINE_FAMILIES[0];
    const patch = {
        family: fam.id,
        bottle: cl.bottle || fam.defaultBottle,
        ...classicLook(cl.id),
        vessel: cl.vessel && domWineVesselUnlocked(cl.vessel) ? cl.vessel : D.draft.vessel || 'oak',
        method: cl.method || (fam.id === 'champagne' ? 'lattes' : fam.id === 'sweet' ? 'passerillage' : 'direct'),
        harvest: cl.harvest || 'maturite',
        touch: cl.touch || null,
        name: '',
    };
    if (cl.terroir) {
        patch.blend = [{ src: `t:${cl.terroir}`, pct: 100 }];
    } else if (cl.harvest && !D.draft.blend[0].src.startsWith('t:')) {
        // un stade de vendange demande du raisin du Domaine : la parcelle qui en a le plus
        const top = VINE_TERROIRS.filter(tr => D.plots[tr.id].unlocked).sort((a, b) => vineGrapes(b.id, cl.harvest) - vineGrapes(a.id, cl.harvest))[0];
        patch.blend = [{ src: `t:${top.id}`, pct: 100 }];
    }
    setDomWineDraft(patch);
    if (!cl.harvest) fitDomWineHarvest();
    sfx('click');
    return true;
}

// Exposer 1 bouteille souvenir dans l'Œnothèque permanente (conservée au Prestige)
export function addToOenotheque(cid, at) {
    const D = ensureDomWine();
    const c = domWineOf(cid);
    if (!c || domWineStock(cid) < 1) return false;
    if (D.oenotheque.length >= oenothequeCap()) {
        toast(`L’Œnothèque est pleine (${oenothequeCap()} places).`, ['ui', 'domWine']);
        sfx('error');
        return false;
    }
    takeDomWineUnitsForUse(cid, 1);
    D.oenotheque.push({
        oid: 'oe' + D.seq++,
        ...JSON.parse(JSON.stringify(c)),
        q: domWineQual(cid),
        val: domWinePrice(cid),
        savedAt: now(),
    });
    addRenom(1);
    sfx('level');
    burst(at, 'gold', 10);
    toast(`« ${c.name} » entre à l’Œnothèque du Domaine (+1 de renom) !`, ['ui', 'star']);
    emit('domWine');
    return true;
}

export function removeFromOenotheque(oid) {
    const D = ensureDomWine();
    const i = D.oenotheque.findIndex(x => x.oid === oid);
    if (i < 0) return false;
    D.oenotheque.splice(i, 1);
    sfx('click');
    return true;
}

// ---------------- Carnet des 18 Grands Crus & Savoir-faire ----------------
export function domWineProgress() {
    const D = ensureDomWine();
    const terroirsDone = VINE_TERROIRS.filter(t => D.usedTerroirs[t.id]).length;
    const familiesDone = WINE_FAMILIES.filter(f => D.usedFamilies[f.id]).length;
    const vesselsDone = WINE_VESSELS.filter(v => D.usedVessels[v.id]).length;
    const bottlesDone = BOTTLE_SHAPES.filter(b => D.usedBottles[b.id]).length;
    const terroirsTotal = VINE_TERROIRS.length;
    const familiesTotal = WINE_FAMILIES.length;
    const vesselsTotal = WINE_VESSELS.length;
    const bottlesTotal = BOTTLE_SHAPES.length;
    return {
        terroirsDone,
        terroirsTotal,
        familiesDone,
        familiesTotal,
        vesselsDone,
        vesselsTotal,
        bottlesDone,
        bottlesTotal,
        totalDone: terroirsDone + familiesDone + vesselsDone + bottlesDone,
        totalAll: terroirsTotal + familiesTotal + vesselsTotal + bottlesTotal,
    };
}

export function domWineBookCount() {
    const D = state.domWine;
    if (!D || !D.book) return 0;
    return DOMWINE_CLASSICS.filter(c => D.book[c.id]).length;
}

export function domWineBookClaimable() {
    const D = state.domWine;
    if (!D || !domWineOpen()) return 0;
    const n = domWineBookCount();
    return DOMWINE_BOOK_TIERS.filter(t => n >= t.n && !(D.claimed && D.claimed[t.n])).length;
}

export function claimDomWineBookTier(tierN, at) {
    const D = ensureDomWine();
    const t = DOMWINE_BOOK_TIERS.find(x => x.n === +tierN);
    if (!t || domWineBookCount() < t.n || D.claimed[t.n]) return false;
    D.claimed[t.n] = true;
    earn(t.coins, at);
    if (t.renom) addRenom(t.renom);
    if (t.rubans) state.prestige.rubans = (state.prestige.rubans || 0) + t.rubans;
    sfx('level');
    burst(at, 'gold', 12);
    toast(`Palier « ${t.title} » réclamé${t.rubans ? ` (+${t.rubans} Ruban !)` : ''} !`, ['ui', 'star']);
    emit('domWine');
    return true;
}

// ---------------- Commandes de Sommelier (profils précis) ----------------
function genDomWineOrder() {
    const D = ensureDomWine();
    const vids = presentVillagers();
    const vid = vids.length ? pickRand(vids) : 'octave';
    const fam = pickRand(WINE_FAMILIES);
    const reqs = [{ kind: 'family', val: fam.id, text: fam.name }];
    const r = Math.random();
    if (r < 0.35) reqs.push({ kind: 'axis', axis: 'oak', min: 3, text: 'Boisé ≥ 3' });
    else if (r < 0.7) reqs.push({ kind: 'axis', axis: 'fresh', min: 3, text: 'Fraîcheur ≥ 3' });
    else reqs.push({ kind: 'bottle', val: 'magnum', text: 'Format Magnum' });
    return {
        id: 'dwo' + D.seq++,
        vid,
        qty: reqs.some(x => x.val === 'magnum') ? 1 : 2,
        reqs,
        expiresAt: now() + 3600 * 1000 * 4,
    };
}

export function domWineMatchesOrder(c, order) {
    if (!c || !order) return false;
    for (const r of order.reqs || []) {
        if (r.kind === 'family' && c.family !== r.val) return false;
        if (r.kind === 'axis' && ((c.axes && c.axes[r.axis]) || 0) < r.min) return false;
        if (r.kind === 'bottle' && c.bottle !== r.val) return false;
    }
    return true;
}

export function domWineOrderPay(order, cid) {
    if (!order || !domWineOf(cid)) return 0;
    return Math.round(domWinePrice(cid) * (order.qty || 1) * ORDERS_PAY_MULT * (1 + workFx('kiosque')));
}

export function domWineOrdersReady() {
    if (!domWineOpen() || !state.domWine) return 0;
    const wines = myDomWines();
    return (state.domWine.orders || []).filter(o => wines.some(c => domWineStock(c.id) >= o.qty && domWineMatchesOrder(c, o))).length;
}

export function deliverDomWineOrder(oid, cid, at) {
    const D = ensureDomWine();
    const i = D.orders.findIndex(o => o.id === oid);
    const c = domWineOf(cid);
    if (i < 0 || !c) return false;
    const o = D.orders[i];
    if (!domWineMatchesOrder(c, o) || domWineStock(cid) < o.qty) return false;
    const pay = domWineOrderPay(o, cid);
    takeDomWineUnitsForUse(cid, o.qty);
    earn(pay, at);
    state.income.domwine = (state.income.domwine || 0) + pay;
    addXp(55 + o.qty * 15, at);
    addFriendship(o.vid, 2);
    addRenom(1);
    D.orders.splice(i, 1);
    D.sold = (D.sold || 0) + o.qty;
    state.stats.domWineSold = (state.stats.domWineSold || 0) + o.qty;
    sfx('coin');
    burst(at, 'gold', 10);
    toast(`Commande de sommelier livrée (+${pay} pièces, +1 de renom) !`, ['ui', 'domWine']);
    emit('domWine');
    return true;
}

export function giftDomWine(vid, cid, at) {
    const D = ensureDomWine();
    const c = domWineOf(cid);
    if (!c || !VILLAGERS[vid] || domWineStock(cid) < 1 || D.gifts.given[vid]) return false;
    takeDomWineUnitsForUse(cid, 1);
    D.gifts.given[vid] = true;
    const pts = c.bottle === 'magnum' ? 5 : 3;
    addFriendship(vid, pts);
    sfx('heart');
    burst(at, 'heart', 8);
    toast(`${VILLAGERS[vid].name} adore votre cuvée « ${c.name} » (+${pts} amitié) !`, ['ui', 'heart']);
    emit('domWine');
    return true;
}

// ---------------- Tick, Hors-ligne & Badge ----------------
export function domWineTick() {
    if (!domWineOpen()) return false;
    const D = ensureDomWine();
    const t = now();
    let changed = false;
    // Remplissage des commandes de sommelier
    const before = D.orders.length;
    D.orders = D.orders.filter(o => o.expiresAt > t);
    if (D.orders.length !== before) changed = true;
    if (D.orders.length < domWineOrdersMax() && (!D.nextOrderAt || t >= D.nextOrderAt)) {
        D.orders.push(genDomWineOrder());
        D.nextOrderAt = t + ORDERS_EVERY * 1000;
        changed = true;
    }
    // Boucle auto sur les cuves terminées
    for (let i = 0; i < D.vats.length; i++) {
        const v = D.vats[i];
        if (!v || !v.loop || t < v.endAt) continue;
        const c = D.creations[v.cid];
        finalizeVat(v, null, true);
        if (c && canCraftDomWine(c)) {
            const baseQ = consumeForWine(c);
            const m = memeCuvee(c);
            D.vats[i] = { cid: m.id, startedAt: t, endAt: t + m.timeSec * 1000, dur: m.timeSec * 1000, q: baseQ, cared: false, loop: true };
        } else {
            D.vats[i] = null;
        }
        changed = true;
    }
    return changed;
}

export function domWineOffline() {
    if (!domWineOpen()) return 0;
    const D = ensureDomWine();
    const t = now();
    let done = 0;
    for (let i = 0; i < D.vats.length; i++) {
        const v = D.vats[i];
        if (!v) continue;
        if (v.loop) {
            let guard = 0;
            while (D.vats[i] && t >= D.vats[i].endAt && guard++ < 24) {
                const cur = D.vats[i];
                const c = D.creations[cur.cid];
                const endT = cur.endAt;
                finalizeVat(cur, null, true);
                done++;
                if (c && canCraftDomWine(c)) {
                    const baseQ = consumeForWine(c);
                    const m = memeCuvee(c);
                    D.vats[i] = { cid: m.id, startedAt: endT, endAt: endT + m.timeSec * 1000, dur: m.timeSec * 1000, q: baseQ, cared: false, loop: true };
                } else {
                    D.vats[i] = null;
                }
            }
        } else if (t >= v.endAt) {
            done++;
        }
    }
    return done;
}

export function domWineBadge() {
    if (!domWineOpen() || !state.domWine) return 0;
    const D = ensureDomWine();
    const t = now();
    const readyVats = D.vats.filter(v => v && !v.loop && t >= v.endAt).length;
    const readyVines = VINE_TERROIRS.filter(tr => vinePlotRipe(tr.id)).length;
    const readyOrders = D.orders.filter(o => myDomWines().some(c => domWineStock(c.id) >= o.qty && domWineMatchesOrder(c, o))).length;
    return readyVats + (readyVines > 0 ? 1 : 0) + readyOrders + domWineBookClaimable();
}

// ---------------- Intégration économique (Commandes villageois, Train, Cargo, Montgolfière, Bateau) ----------------
export const dwTransportOk = () =>
    domWineOpen() &&
    !!state.domWine &&
    ((state.domWine.total || 0) > 0 || myDomWines().some(c => domWineStock(c.id) > 0));

export function dwReq() {
    const made = myDomWines();
    const madeFams = [...new Set(made.map(c => c.family).filter(f => WINE_FAMILY_BY_ID[f]))];
    const pool = [...madeFams, ...WINE_FAMILIES.map(f => f.id), null, null];
    const family = pickRand(pool);
    const minStars = Math.random() < 0.3 && made.some(c => (c.stars || 1) >= 2) ? 2 : 1;
    return { family, minStars };
}

export const dwReqTxt = req => {
    const f = req && req.family && WINE_FAMILY_BY_ID[req.family] ? `Cuvée ${WINE_FAMILY_BY_ID[req.family].name.toLowerCase()} du Domaine` : 'Bouteille du Domaine';
    const parts = [f];
    if (req && req.minStars >= 2) parts.push(`${req.minStars}★+`);
    return parts.join(', ');
};

export const dwReqTag = req => {
    const parts = [];
    if (req && req.family && WINE_FAMILY_BY_ID[req.family]) parts.push(WINE_FAMILY_BY_ID[req.family].short.toLowerCase());
    if (req && req.minStars >= 2) parts.push(`${req.minStars}★+`);
    return parts.join(' · ');
};

const dwFits = (c, req) =>
    !!c &&
    domWineStock(c.id) > 0 &&
    (!req || ((!req.family || c.family === req.family) && (c.stars || 1) >= (req.minStars || 1)));

export function dwEstimate(req) {
    const all = myDomWines();
    const matching = all.filter(c => !req || ((!req.family || c.family === req.family) && (c.stars || 1) >= (req.minStars || 1)));
    const list = matching.length ? matching : all;
    if (!list.length) {
        const f = (req && req.family && WINE_FAMILY_BY_ID[req.family]) || WINE_FAMILIES[0];
        return Math.round(f.basePrice * 1.35);
    }
    return Math.max(240, Math.round(list.reduce((a, c) => a + (domWinePrice(c.id) || c.unitPrice || 420), 0) / list.length));
}

export const dwHave = req =>
    myDomWines()
        .filter(c => dwFits(c, req))
        .reduce((a, c) => a + domWineStock(c.id), 0);

export function pullDw(req, n) {
    if (dwHave(req) < n) return 0;
    const list = myDomWines()
        .filter(c => dwFits(c, req))
        .sort((a, b) => (domWinePrice(a.id) || 0) - (domWinePrice(b.id) || 0));
    let left = n;
    let val = 0;
    for (const c of list) {
        if (left <= 0) break;
        const have = domWineStock(c.id);
        const take = Math.min(left, have);
        if (take <= 0) continue;
        const unit = domWinePrice(c.id) || c.unitPrice || 420;
        if (takeDomWineUnitsForUse(c.id, take)) {
            val += unit * take;
            left -= take;
        }
    }
    return val;
}
