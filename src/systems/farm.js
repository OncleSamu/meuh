// Le champ : parcelles, cultures, qualité, compost et serre.
import { state, lvOk } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt, s, formatDuration } from '../core/format.js';
import { emit, toast, sfx, buzz, burst, float, fly, squish, shake, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { GRID, COLS, GH, SOILS, SOIL_BONUS, DECOS, MAT, HARVESTER_BONUS, QX } from '../data/farm.js';
import { BALANCE } from '../data/progress.js';
import { speedMult, addXp, spend, earn, rank, rollYield } from './player.js';
import { cropRate, isInSeason } from './world.js';
import { decoGrowth, eggAt, decoTool, shooCrow, collectEgg, placeDeco, pickDeco, handleHive, nearDeco, rainbowGold, rainbowGolden } from './farmlife.js';
import { soilMult, treatPest, soilFits, soilOf } from './incidents.js';
import { masterySpeed, addMastery, masteryStars, masteryExtra } from './mastery.js';
import { barnBlocked, rollRare } from './barn.js';
import { tip } from './tips.js';
import { storyOk } from './story.js';
import { collect, record } from './book.js';
import { sellPrice, hasMats, matMissing, payMats } from './market.js';
import { challengeOn } from './prestige.js';
import { eventProgress } from './events.js';
import {
    varGrowth,
    varHardy,
    varExtra,
    varSelfWater,
    varRegrow,
    varQuality,
    varLuck,
    varSoilShare,
    takeVarSeed,
    harvestVariety,
    preferSeed,
} from './genetics.js';
import { wishGold, fireflyHarvest } from './night.js';
import { ghExtra, ghPaid, ghExtraPlots } from './buildings.js';
import { kidFx } from './family.js';
import { compSpeed, plotFx, compHarvest } from './companions.js';
import { scentMult } from './lantern.js';
import { fait } from './faits.js';
import { maraVitesse, maraQualite, maraRecolte, maraCompost, maraSuivante } from './maraicher.js';

const COIN = ['ui', 'coin'];

export const getPlot = i => (i >= 1000 ? state.greenhouse.plots[i - 1000] : state.grid[i]);
export const inGreenhouse = plot => state.greenhouse.plots.includes(plot);
export const gridIndex = plot => state.grid.indexOf(plot);

export function plotStage(p) {
    if (p.isReady) return 2;
    return p.growProgress < ITEMS[p.itemId].time / speedMult() / 2 ? 0 : 1;
}

export const plotRate = (p, i) =>
    p.pest
        ? 0
        : (i >= 1000
              ? GH.rate
              : cropRate(p.itemId) * decoGrowth(i) * soilMult(i, p.itemId, p.v ? varSoilShare(p.v) : 0) * (p.v && !isInSeason(p.itemId) ? varHardy(p.v) : 1)) *
          masterySpeed(p.itemId) *
          (p.v ? varGrowth(p.v) : 1) *
          compSpeed(i) * // 1.25 : les cultures compagnes
          maraVitesse(i) * // la ferme du maraîcher : la terre et le jardin conservatoire
          kidFx('field') * // 1.124 : un enfant de la famille aide au potager
          scentMult('aromatique'); // 1.236 : la bougie de la lanterne

// secondes restantes avant la récolte
export const plotLeft = (p, i) => Math.max(0, Math.ceil((ITEMS[p.itemId].time / speedMult() - p.growProgress) / plotRate(p, i)));

export function allPlots() {
    const list = state.grid.map((p, i) => [p, i]);
    if (state.greenhouse.built) state.greenhouse.plots.forEach((p, k) => list.push([p, 1000 + k]));
    return list;
}

// Ce que fait un appui sur la parcelle avec l'outil en main
export function plotAction(p, tool, i) {
    if (!p.isUnlocked) return 'buy';
    if (p.giant) return 'giant'; // 1.237 : la case fait partie du Géant
    if (state.crow && state.crow.plot === i) return 'crow';
    if (p.pest) return 'pest';
    if (eggAt(i)) return 'egg';
    // 1.9 : une décoration se pose dans le coin d'une parcelle ; la culture pousse toujours dessous
    if (decoTool(tool)) return i < 1000 && !p.deco ? 'placeDeco' : 'decoHint';
    if (p.deco === 'hive' && Math.floor(p.honey || 0) >= 1 && !(p.itemId && p.isReady)) return 'hive';
    if (tool === 'shovel') return p.itemId ? 'dig' : p.deco ? 'pickDeco' : null;
    if (tool === 'feed') return 'feedhint';
    if (tool === 'fert') return p.itemId && !p.isReady && !p.fert ? 'fert' : 'ferthint';
    if (p.terrain === 'grass') return 'plow';
    if (p.itemId && p.isReady) return 'harvest';
    if (tool === 'var' && !p.itemId) return 'plantVar';
    if (p.itemId && !p.isWatered) return 'water';
    if (p.itemId) return 'info';
    if (tool !== 'hand') return 'plant';
    return p.deco ? (p.deco === 'hive' ? 'hive' : 'decoInfo') : 'seedhint';
}

// actions qu'on peut enchaîner en glissant le doigt sur le champ
export const DRAG_ACTIONS = ['plow', 'harvest', 'water', 'plant', 'plantVar', 'fert'];

let pendingDig = null;

// Applique l'action ; renvoie vrai si la parcelle a changé
export function doPlotAction(i, action, at) {
    const p = getPlot(i);
    const tool = state.selectedTool;
    switch (action) {
        case 'buy':
            if (i >= 1000) buyGhPlot(at);
            else buyExp(at);
            return;
        case 'crow':
            shooCrow(i, at);
            return;
        case 'egg':
            collectEgg(i, at);
            return;
        case 'placeDeco':
            placeDeco(i, decoTool(tool), at);
            break;
        case 'pickDeco':
            pickDeco(i, at);
            break;
        case 'hive':
            handleHive(i, at);
            return;
        case 'decoInfo': {
            const d = DECOS[p.deco];
            float(at, [d.name], '', -24);
            toast(`${d.name} : ${d.desc.toLowerCase()}. Reprenez-la avec la pelle quand la parcelle est vide.`, ['ui', p.deco]);
            sfx('click');
            return;
        }
        case 'decoHint':
            toast(i >= 1000 ? 'Les décorations se posent dans le champ, pas dans la serre' : 'Il y a déjà une décoration sur cette parcelle', [
                'ui',
                decoTool(tool),
            ]);
            sfx('error');
            return;
        case 'ferthint':
            toast('Le compost se met sur une culture en train de pousser', ['item', 'fertilizer']);
            sfx('click');
            return;
        case 'fert':
            if (!applyCompost(i, at)) return;
            break;
        case 'feedhint':
            toast('La nourriture sert aux animaux', ['item', 'feed']);
            return;
        case 'seedhint':
            toast('Choisissez une graine dans la barre du bas', ['item', 'wheat']);
            sfx('click');
            return;
        case 'info':
            float(at, [['ui', 'clock'], formatDuration(plotLeft(p, i))], '', -10);
            sfx('click');
            return;
        case 'dig': {
            const d = ITEMS[p.itemId];
            // un arbre ne s'arrache qu'au second appui
            if (d.type === 'tree' && !(pendingDig && pendingDig.i === i && now() - pendingDig.t < 2500)) {
                pendingDig = { i, t: now() };
                toast(`Touchez encore pour arracher le ${d.seedName.toLowerCase()}`, ['ui', 'shovel']);
                sfx('error');
                return;
            }
            pendingDig = null;
            p.itemId = null;
            p.v = null;
            p.hand = null;
            p.isWatered = false;
            p.isReady = false;
            p.growProgress = 0;
            sfx('plow');
            burst(at, 'dirt', 10);
            burst(at, 'leaf', 5);
            buzz(12);
            break;
        }
        case 'plow':
            p.terrain = 'plowed';
            sfx('plow');
            burst(at, 'dirt', 9, 8);
            buzz(8);
            break;
        case 'pest':
            treatPest(i, at);
            return;
        case 'harvest': {
            if (barnBlocked()) return;
            const r = harvestPlot(p);
            sfx('harvest');
            buzz(12);
            burst(at, 'sparkle', 7, -6);
            burst(at, 'leaf', 5);
            float(at, [`+${r.qty}`, ['item', r.item.id], ['q', r.quality]], r.quality >= 2 ? 'gold' : '', -18);
            if (r.quality) {
                burst(at, 'sparkle', r.quality * 5, -10);
                if (r.quality >= 2) sfx('golden');
            }
            fly(at, r.item.id, r.qty);
            addXp(r.item.xp, at);
            if (r.golden) goldenHarvest(r.item, at);
            rollRare(BALANCE.rareDrop, at);
            if (i < 1000) fireflyHarvest(at);
            break;
        }
        case 'water':
            p.isWatered = true;
            sfx('water');
            burst(at, 'water', 9, -4);
            buzz(6);
            break;
        case 'plantVar': {
            // une graine de variété (labo) : elle pousse comme son espèce, avec ses propres gènes
            const vid = state.genetics && state.genetics.tool;
            const v = vid && state.genetics.vars[vid];
            if (!v) return;
            if (ITEMS[v.base].island) {
                toast(
                    ITEMS[v.base].asie
                        ? 'Cette variété pousse aux Terres d’Asie : semez-la sur une terrasse d’Asie'
                        : ITEMS[v.base].nord
                          ? 'Cette variété pousse au Grand Nord : semez-la sur une case du Grand Nord'
                          : ITEMS[v.base].oasis
                            ? 'Cette variété pousse à l’oasis : semez-la sur une case de l’oasis'
                            : 'Cette variété pousse sur l’île : semez-la dans les plantations de l’île',
                    ['item', v.base],
                );
                return;
            }
            if (i < 1000 && ITEMS[v.base].ghOnly) {
                toast('Cette variété ne pousse que dans la serre', ['ui', 'greenhouse']);
                return;
            }
            if (!takeVarSeed(vid)) {
                toast('Plus de graines de cette variété', ['ui', 'flowers']);
                sfx('error');
                return;
            }
            resetPlot(p, v.base);
            p.v = vid;
            if (i >= 1000 || varSelfWater(vid)) p.isWatered = true;
            sfx('plant');
            burst(at, 'dirt', 5, 6);
            burst(at, 'sparkle', 4, -4);
            buzz(6);
            break;
        }
        case 'plant': {
            const d = ITEMS[tool];
            if (i < 1000 && d.ghOnly) {
                toast(`Le ${d.seedName.toLowerCase()} ne pousse que dans la serre`, ['ui', 'greenhouse']);
                sfx('error');
                return;
            }
            if (i >= 1000 && d.type === 'tree') {
                toast('Les arbres sont trop grands pour la serre', ['ui', 'greenhouse']);
                sfx('error');
                return;
            }
            const res = plantSeed(p, tool);
            if (res && i >= 1000) p.isWatered = true;
            // 1.7 : la variété préférée de cette espèce pousse à sa place
            const pv = res && d.type === 'crop' && preferSeed(tool);
            if (pv) {
                p.v = pv;
                if (varSelfWater(pv)) p.isWatered = true;
            }
            if (!res) {
                sfx('error');
                shake(at);
                return;
            }
            sfx('plant');
            burst(at, 'dirt', 5, 6);
            buzz(6);
            if (state.upgrades.seeder && state.settings.seeder !== false && i < 1000 && d.type === 'crop') {
                const n = seedRow(i, tool);
                if (n) {
                    float(at, [['ui', 'seeder'], `+${n} semées`], 'gold', -44);
                    tip('seeder');
                }
            }
            if (res === 'bought') float(at, [`-${d.cost}`, COIN], 'bad', -14);
            if (soilFits(i, tool)) {
                float(at, [['ui', SOILS[soilOf(i)].icon], 'Sol idéal'], 'gold', -30);
                tip('soil');
                burst(at, 'sparkle', 4, -4);
            }
            break;
        }
        default:
            return;
    }
    squish(at);
    changed('farm');
    return true;
}

export function plantSeed(plot, id) {
    const d = ITEMS[id];
    if (d.island) {
        toast(`${d.seedName} : cette culture ne pousse que ${d.asie ? 'aux Terres d’Asie' : d.nord ? 'au Grand Nord' : d.oasis ? 'à l’oasis' : 'sur l’île'}`, ['item', id]);
        return false;
    }
    // des graines reçues en cadeau se plantent même avant le niveau de la culture
    if ((!lvOk(d) || !storyOk(d)) && !(state.seeds[id] > 0)) return false;
    if (state.seeds[id] > 0) {
        state.seeds[id]--;
    } else if (d.type === 'crop' && !d.exotic && state.money >= d.cost) {
        spend(d.cost);
        resetPlot(plot, id);
        return 'bought';
    } else {
        toast(
            d.exotic
                ? `Plus de ${d.seedName.toLowerCase()} : seul le marchand ambulant en vend`
                : d.type === 'tree'
                  ? `Achetez un ${d.seedName.toLowerCase()} au magasin`
                  : 'Pas assez d’argent pour des graines',
            ['ui', d.exotic ? 'merchant' : 'coin'],
        );
        return false;
    }
    resetPlot(plot, id);
    return 'stock';
}

export function resetPlot(plot, id) {
    plot.itemId = id;
    plot.v = null;
    plot.growProgress = 0;
    plot.isReady = false;
    plot.isWatered = false;
}

const FEMININE = ['tomato', 'carrot', 'strawberry', 'pumpkin', 'potato'];

export function goldenHarvest(item, at) {
    state.stats.golden++;
    collect('t_golden');
    sfx('golden');
    buzz(40);
    burst(at, 'sparkle', 22);
    float(at, ['Récolte dorée !'], 'gold', -46);
    earn(sellPrice(item.id) * 10, at);
    toast(`${item.name} doré${FEMININE.includes(item.id) ? 'e' : ''} : vendu dix fois son prix !`, ['ui', 'star']);
}

export function waterAll(at) {
    let n = 0;
    state.grid.forEach((p, i) => {
        if (p.isUnlocked && p.itemId && !p.isReady && !p.isWatered) {
            p.isWatered = true;
            n++;
            emit('plotFx', { i, kind: 'water', delay: n * 40 });
        }
    });
    if (n) {
        sfx('water');
        buzz(10);
        toast(`${n} parcelle${s(n)} arrosée${s(n)}`, ['ui', 'drop']);
        changed('farm');
    } else {
        toast('Rien à arroser');
        squish(at);
    }
    return n;
}

// 1.15.5 : sème l'outil choisi sur toutes les parcelles vides d'un coup
export function plantAll(at) {
    const tool = state.selectedTool;
    if (!ITEMS[tool] || !['crop', 'tree'].includes(ITEMS[tool].type)) {
        toast('Choisissez d’abord une graine dans la barre d’outils');
        return 0;
    }
    const ghOnly = !!ITEMS[tool].ghOnly;
    let n = 0;
    for (const [p, i] of allPlots()) {
        if (ghOnly && i < 1000) continue;
        if (ITEMS[tool].type === 'tree' && i >= 1000) continue;
        if (plotAction(p, tool, i) !== 'plant' || p.itemId) continue;
        doPlotAction(i, 'plant', at);
        if (!p.itemId) break;
        n++;
    }
    if (n) changed('farm');
    else squish(at);
    return n;
}

export function harvestAll(at) {
    const totals = {};
    let n = 0,
        xp = 0,
        full = false;
    for (const [p, i] of allPlots()) {
        if (!(p.isUnlocked && p.itemId && p.isReady)) continue;
        if (barnBlocked()) {
            full = true;
            break;
        }
        const r = harvestPlot(p);
        rollRare(BALANCE.rareDrop, at);
        totals[r.item.id] = (totals[r.item.id] || 0) + r.qty;
        xp += r.item.xp;
        if (r.golden) goldenHarvest(r.item, at);
        emit('plotFx', { i, kind: 'sparkle', delay: n * 50, item: n < 10 ? r.item.id : null });
        n++;
    }
    if (n) {
        sfx('harvest');
        buzz(15);
        float(
            at,
            Object.keys(totals).flatMap(k => [`+${totals[k]}`, ['item', k]]),
            '',
            -20,
        );
        addXp(xp, at);
        record(
            'harvest',
            Object.values(totals).reduce((a, b) => a + b, 0),
        );
        changed('farm');
    } else if (!full) {
        toast('Rien à récolter');
        squish(at);
    }
    return n;
}

export const getExpCost = () => Math.floor(GRID.expBaseCost * BALANCE.plotCost * Math.pow(GRID.expMult, state.unlockedPlots - GRID.basePlots));

export function buyExp(at) {
    const cost = getExpCost();
    if (challengeOn('smallField') && state.unlockedPlots >= 12) {
        toast('Défi « Petit lopin » : le champ reste à 12 parcelles', ['ui', 'flag']);
        sfx('error');
        return false;
    }
    if (state.money < cost) {
        toast(`Il faut ${fmt(cost)} pièces pour agrandir`, COIN);
        sfx('error');
        return false;
    }
    const target = state.grid.find(p => !p.isUnlocked);
    if (!target) return false;
    spend(cost);
    target.isUnlocked = true;
    state.unlockedPlots++;
    state.stats.maxPlots = Math.max(state.stats.maxPlots, state.unlockedPlots);
    sfx('buy');
    burst(at, 'sparkle', 10);
    buzz(15);
    float(at, [`-${fmt(cost)}`, COIN], 'bad', -14);
    changed('farm');
    return true;
}

// ---------------- la serre ----------------
export function ensureGhPlots() {
    const g = state.greenhouse;
    if (!g.built) return;
    // 1.111 : l'amélioration de la serre ajoute de vraies parcelles en plus des 12 (avant, une serre complète n'en gagnait aucune)
    while (g.plots.length < GH.maxPlots + ghExtraPlots())
        g.plots.push({ isUnlocked: g.plots.length < GH.basePlots, terrain: 'plowed', itemId: null, growProgress: 0, isWatered: true, isReady: false });
    ghExtra();
}

export const ghUnlocked = () => state.greenhouse.plots.filter(p => p.isUnlocked).length;
export const ghCost = () => Math.floor(GH.plotCost * Math.pow(GH.plotMult, ghPaid()));
export const canBuildGreenhouse = () => !state.greenhouse.built && state.level >= GH.lvl && state.money >= GH.cost && hasMats(MAT.greenhouse);

export function buildGreenhouse(at) {
    if (state.greenhouse.built || state.level < GH.lvl || state.money < GH.cost) return false;
    if (!hasMats(MAT.greenhouse)) {
        toast(matMissing(MAT.greenhouse), ['item', 'wood']);
        sfx('error');
        return false;
    }
    spend(GH.cost);
    payMats(MAT.greenhouse);
    state.greenhouse.built = true;
    ensureGhPlots();
    sfx('level');
    buzz(30);
    burst(at, 'sparkle', 18);
    float(at, [`-${fmt(GH.cost)}`, COIN], 'bad', -20);
    toast('La serre est construite ! Plantez-y même en hiver', ['ui', 'greenhouse']);
    changed('farm');
    return true;
}

export function buyGhPlot(at) {
    const cost = ghCost();
    if (state.money < cost) {
        toast(`Il faut ${fmt(cost)} pièces pour agrandir la serre`, COIN);
        sfx('error');
        return false;
    }
    const p = state.greenhouse.plots.find(x => !x.isUnlocked);
    if (!p) return false;
    if (!hasMats(MAT.ghPlot)) {
        toast(matMissing(MAT.ghPlot), ['item', 'wood']);
        sfx('error');
        return false;
    }
    spend(cost);
    payMats(MAT.ghPlot);
    p.isUnlocked = true;
    state.greenhouse.paid = ghPaid() + 1;
    sfx('buy');
    burst(at, 'sparkle', 10);
    buzz(15);
    float(at, [`-${fmt(cost)}`, COIN], 'bad', -14);
    changed('farm');
    return true;
}

export function ghTick() {
    let changedAny = false;
    if (!state.greenhouse.built) return false;
    state.greenhouse.plots.forEach((p, k) => {
        if (!p.isUnlocked || !p.itemId || p.isReady) return;
        const req = ITEMS[p.itemId].time / speedMult();
        const firstHalf = p.growProgress < req / 2;
        p.isWatered = true;
        p.growProgress += plotRate(p, 1000 + k);
        if (firstHalf && p.growProgress >= req / 2) changedAny = true;
        if (p.growProgress >= req) {
            p.isReady = true;
            p.growProgress = req;
            changedAny = true;
            emit('ripe', 'greenhouse');
        }
    });
    return changedAny;
}

export function ghOffline(elapsed) {
    let n = 0;
    if (!state.greenhouse.built) return 0;
    state.greenhouse.plots.forEach((p, k) => {
        if (!p.isUnlocked || !p.itemId || p.isReady) return;
        const req = ITEMS[p.itemId].time / speedMult();
        p.growProgress += elapsed * plotRate(p, 1000 + k);
        if (p.growProgress >= req) {
            p.isReady = true;
            p.growProgress = req;
            n++;
        }
    });
    return n;
}

// ---------------- la qualité (argent, or, platine, diamant) ----------------
// state.quality[id] = { s, g, p, d } : combien d'unités du stock sont en argent, or, platine, diamant (le reste est normal)
export const qual = id => {
    const q = (state.quality[id] = state.quality[id] || { s: 0, g: 0 });
    q.p = q.p || 0;
    q.d = q.d || 0;
    return q;
};
// le nombre d'unités de rang minimal « min » (1 : argent ou mieux, 2 : or ou mieux…)
export const qCount = (o, min = 1) => QX.keys.reduce((a, k, r) => (k && r >= min ? a + (o[k] || 0) : a), 0);

// le plus haut rang que n unités peuvent toutes tenir (1.299 : 3 platine et 3 diamant font un lot de 6 en platine)
export function lotRank(o, n) {
    if (!o || !(n > 0)) return 0;
    for (const r of [4, 3, 2, 1]) if (qCount(o, r) >= n) return r;
    return 0;
}

export function clampQuality(id) {
    const q = state.quality[id];
    if (!q) return;
    const inv = state.inventory[id] || 0;
    let over = qCount(q) - inv;
    // ce qui manque est retiré en commençant par le plus bas rang
    for (const k of ['s', 'g', 'p', 'd']) {
        if (over <= 0) break;
        const d = Math.min(q[k] || 0, over);
        q[k] = (q[k] || 0) - d;
        over -= d;
    }
}

export function clampAllQuality() {
    if (!state.quality) return;
    Object.keys(state.quality).forEach(clampQuality);
}

// des unités reviennent avec leur rang (lot annulé) : elles ne comptent pas comme de nouvelles belles pièces
export function backQuality(id, q, n) {
    if (q) qual(id)[QX.keys[q]] += n;
}

export function addQuality(id, q, n) {
    if (!q) return;
    clampQuality(id);
    const o = qual(id);
    const k = QX.keys[q];
    o[k] += n;
    const m = (state.qmade = state.qmade || {});
    const t = (m[id] = m[id] || { s: 0, g: 0 });
    t[k] = (t[k] || 0) + n;
}

// une unité en or peut monter en platine ou en diamant quand le produit est maîtrisé
export function ascend(id, q) {
    if (q !== 2 || !id || !ITEMS[id]) return q;
    if (masteryStars(id) < 3) return 2;
    const ex = masteryExtra(id);
    if (Math.random() >= QX.plat[Math.min(2, ex)]) return 2;
    return ex >= 1 && Math.random() < QX.diam[Math.min(1, ex - 1)] ? 4 : 3;
}

export function rollQuality(plot) {
    // vœu d'étoile filante : les prochaines récoltes sont en or
    if (wishGold()) return 2;
    const inGh = inGreenhouse(plot);
    let x = 0.08;
    if (inGh || isInSeason(plot.itemId)) x += 0.15;
    // sous verre les récoltes sont plus belles, et surtout hors saison (primeurs)
    if (inGh) x += 0.1 + (isInSeason(plot.itemId) ? 0 : 0.15);
    if (!inGh && (state.weather === 'sun' || state.weather === 'rain')) x += 0.05;
    if (plot.fert) x += 0.35;
    const gi = gridIndex(plot);
    x += plotFx(plotIdx(plot)).quality; // 1.25 : cultures compagnes
    if (soilFits(gi, plot.itemId)) x += SOIL_BONUS.quality;
    else if (plot.v) x += SOIL_BONUS.quality * varSoilShare(plot.v);
    x += maraQualite(plot.itemId); // la lune du jardinier
    x += rank('expert') * 0.05;
    if (gi >= 0 && nearDeco(gi, 'flowers')) x += 0.1;
    if (gi >= 0 && nearDeco(gi, 'oakBench')) x += 0.1;
    x += Math.min(0.1, state.prestige.rubans * 0.01);
    if (plot.v) x += varQuality(plot.v);
    const r = Math.random();
    return r < x * 0.35 * rainbowGold() ? 2 : r < x ? 1 : 0;
}

// l'index d'une parcelle du champ (0…) ou de la serre (1000…)
export const plotIdx = plot => {
    const gi = gridIndex(plot);
    return gi >= 0 ? gi : 1000 + state.greenhouse.plots.indexOf(plot);
};
export function harvestPlot(plot) {
    const d = ITEMS[plot.itemId];
    const gi = gridIndex(plot);
    const vid = plot.v;
    // 1.25 : les cultures compagnes (récolte en plus, découvertes du carnet, conseil de Mamie)
    const pi = plotIdx(plot);
    const comp = d.type === 'crop' ? plotFx(pi) : null;
    if (comp) compHarvest(pi);
    const qty = rollYield('crop') + bonusYield(plot, d, gi) + (vid ? varExtra(vid) : 0) + (comp && Math.random() < comp.extra ? 1 : 0) + maraRecolte(plot, d.id, gi);
    plot.lastCrop = d.id;
    plot.lastAt = now();
    state.inventory[plot.itemId] += qty;
    state.stats.harvested += qty;
    fait(plot && inGreenhouse(plot) ? 'serre' : 'champ', qty);
    addMastery(d.id, qty);
    const quality = ascend(d.id, rollQuality(plot));
    addQuality(d.id, quality, qty);
    if (vid) harvestVariety(vid, qty, quality);
    if (quality >= 2) {
        state.stats.goldQ += qty;
        collect('g_' + d.id);
    }
    eventProgress('harvest', d.id, qty);
    const golden =
        d.type === 'crop' &&
        Math.random() < 0.025 * rainbowGolden() * (1 + rank('midas') * 0.6) * (gi >= 0 && nearDeco(gi, 'gnome') ? 2 : 1) + (vid ? varLuck(vid) : 0);
    plot.fert = false;
    if (d.type === 'tree') {
        plot.isReady = false;
        plot.isWatered = inGreenhouse(plot);
        plot.growProgress = (d.time / speedMult()) * 0.5;
    } else if (vid && varRegrow(vid)) {
        // 1.22 : la plante repousse toute seule
        plot.isWatered = inGreenhouse(plot) || varSelfWater(vid);
        plot.isReady = false;
        plot.growProgress = 0;
    } else {
        plot.itemId = null;
        plot.v = null;
        plot.isWatered = inGreenhouse(plot);
        plot.isReady = false;
        plot.growProgress = 0;
        // une variété se replante avec ses propres graines, s'il en reste
        if (vid && state.settings.autoReplant && takeVarSeed(vid)) {
            resetPlot(plot, d.id);
            plot.v = vid;
            plot.isWatered = inGreenhouse(plot) || varSelfWater(vid);
        } else if (state.settings.autoReplant) {
            const suite = maraSuivante(d.id); // le plan de rotation du maraîcher ; ailleurs, la même culture
            autoReplant(plot, gi >= 0 ? ITEMS[suite] : d);
            const pv = (plot.itemId === d.id || plot.itemId === suite) && !plot.v && preferSeed(plot.itemId);
            if (pv) plot.v = pv;
        }
    }
    return { item: d, qty, golden, quality };
}

let replantWarned = 0;

// Replante la même culture juste après la récolte (graines en stock, sinon achetées)
export function autoReplant(plot, d) {
    if (!lvOk(d)) return;
    if (state.seeds[d.id] > 0) state.seeds[d.id]--;
    else if (d.exotic) return;
    else if (state.money >= d.cost) spend(d.cost);
    else {
        if (now() - replantWarned > 4000) toast(`Plus assez de pièces pour replanter : ${d.name.toLowerCase()}`, ['item', d.id]);
        replantWarned = now();
        return;
    }
    const gh = inGreenhouse(plot);
    resetPlot(plot, d.id);
    plot.isWatered = gh;
}

export function applyCompost(i, at) {
    const p = getPlot(i);
    if (state.inventory.fertilizer <= 0) {
        toast('Plus de compost : achetez-en au magasin', ['item', 'fertilizer']);
        sfx('error');
        return false;
    }
    state.inventory.fertilizer--;
    p.fert = true;
    maraCompost(p, i);
    sfx('plant');
    burst(at, 'leaf', 8);
    burst(at, 'sparkle', 4, -6);
    buzz(8);
    return true;
}

// Toutes les graines : cultures puis arbres, chacune par niveau de déblocage
let _seedList = null;
export const seedList = () =>
    _seedList ||
    (_seedList = Object.values(ITEMS)
        .filter(i => i.type === 'crop' || i.type === 'tree')
        .sort((a, b) => (a.type === b.type ? 0 : a.type === 'crop' ? -1 : 1) || a.reqLvl - b.reqLvl));

// ---------------- semoir et moissonneuse ----------------
export const rowOf = i => Array.from({ length: COLS }, (_, k) => Math.floor(i / COLS) * COLS + k).filter(j => j < state.grid.length);

// le semoir plante toute la rangée (parcelles labourées et vides)
export function seedRow(i, id) {
    let n = 0;
    rowOf(i).forEach(j => {
        const p = state.grid[j];
        if (j === i || !p.isUnlocked || p.itemId || p.giant || p.terrain !== 'plowed') return;
        if (plantSeed(p, id)) n++;
    });
    return n;
}

// une rangée est « entière » si toutes ses parcelles portent (ou viennent de porter) la même culture
export function fullRow(i, id) {
    const t = now();
    return rowOf(i).every(j => {
        const p = state.grid[j];
        return p.isUnlocked && (p.itemId === id || (p.lastCrop === id && t - (p.lastAt || 0) < 4000));
    });
}

// récolte en plus : moissonneuse sur une rangée entière, moulin miniature voisin
export function bonusYield(plot, d, gi) {
    let extra = 0;
    if (gi < 0 || d.type !== 'crop') return 0;
    if (state.upgrades.harvester && fullRow(gi, d.id) && Math.random() < HARVESTER_BONUS) extra++;
    if (nearDeco(gi, 'miniMill') && Math.random() < 0.25) extra++;
    plot.lastCrop = d.id;
    plot.lastAt = now();
    return extra;
}
