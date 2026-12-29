// 1.69 : le rucher de chaque contrée (île, oasis, Grand Nord). 1 à 3 ruches qui ne butinent que leur contrée :
// les parcelles en fleur (à mi-pousse) et les arbres du verger qui portent. Même règle que la ferme (1.67) :
// une fleur qui fait la moitié de ce qui fleurit, avec 4 parcelles ou arbres, donne son miel.
// Île : toute l'année. Oasis : les ruches boivent à la citerne. Nord : printemps et été, ou un poêle allumé.
// state.apiary[land] = { hives, honey } (honey : pots en réserve, avec leur fraction).
import { state } from '../core/state.js';
import { farmSeasonAdd } from './port.js';
import { toast, sfx, buzz, burst, float, fly, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { APIARY, APIARY_LANDS, APIARY_RUN } from '../data/apiary.js';
import { HONEYS } from '../data/honey.js';
import { REINE_FX } from '../data/reines.js';
import { speedMult, addXp } from './player.js';
import { season } from './world.js';
import { barnBlocked } from './barn.js';
import { eventProgress } from './events.js';
import { tip } from './tips.js';
import { hasCost, payCost } from './home.js';
import { slotsOf, treeStage } from './orchard.js';
import { islandOpen, islandPlots } from './island.js';
import { oasisOpen, oasisPlots } from './oasis.js';
import { nordOpen, nordPlots, stoveKeys, stoveLit } from './nord.js';
import { asieOpen, asiePlots, asieWater, hanamiOn } from './asie.js';
import { judge, honeyForecast, potsSay, potsText, takePots } from './honey.js';
import { emptyPots, fillPots, potsOf, reineHas, reineRoom, reineSpeed, ripeRank } from './reinefx.js';

export { APIARY, APIARY_LANDS };
const OPEN = { island: islandOpen, oasis: oasisOpen, nord: nordOpen, asie: asieOpen };
const PLOTS = { island: islandPlots, oasis: oasisPlots, nord: nordPlots, asie: asiePlots };
const ZONES = { island: ['island'], oasis: ['oasis', 'oasisV'], nord: ['nord', 'nordV'], asie: ['asie', 'asieV'] };

export const apiaryOpen = land => !!(APIARY[land] && OPEN[land]() && state.level >= APIARY[land].lvl);
// 1.89 : mettre les ruches d'une contrée au repos (ou les remettre au travail)
export function toggleHiveRest(land) {
    const r = apiaryOf(land);
    if (!r.hives) return false;
    r.rest = !r.rest;
    return true;
}
export function apiaryOf(land) {
    const A = (state.apiary = state.apiary || {});
    const r = (A[land] = A[land] || { hives: 0, honey: 0 });
    r.hives = Math.max(0, Math.min(APIARY[land].cost.length, r.hives | 0));
    if (!(r.honey >= 0)) r.honey = 0;
    return r;
}
export const apiaryHives = land => (state.apiary && state.apiary[land] ? state.apiary[land].hives : 0);
export const apiaryNext = land => APIARY[land].cost[apiaryHives(land)] || null;
export const apiaryCap = land => apiaryHives(land) * (APIARY_RUN.cap + reineRoom(land));

// ce qui fleurit dans la contrée : { total, by }
export function landBloom(land) {
    const by = {};
    let total = 0;
    const add = id => {
        total++;
        by[id] = (by[id] || 0) + 1;
    };
    for (const p of PLOTS[land]() || [])
        if (p && p.open && p.id && ITEMS[p.id] && !p.sand && !p.snow && !p.mud && (p.ready || p.prog >= ITEMS[p.id].time / speedMult() / 2)) add(p.id);
    for (const z of ZONES[land])
        for (const sl of slotsOf(z))
            if (sl && sl.tree && ITEMS[sl.tree.id]) {
                const st = treeStage(sl.tree);
                if (st === 'adult' || st === 'old') add(sl.tree.id);
            }
    return { total, by };
}
export const apiaryJudge = land => judge(landBloom(land), land);
const nordCold = () => !['printemps', 'ete'].includes(season().id) && !stoveKeys().some(stoveLit);
const asieDry = () => asieWater() < 0.01 && !hanamiOn();
// une reine Rustique ou Sobre garde ses ruches à mi-vitesse là où les autres s'arrêtent
export const apiarySlow = land => (land === 'nord' && nordCold()) || (land === 'asie' && asieDry());
// pourquoi les abeilles ne travaillent pas (ou null)
export function apiaryIdle(land) {
    if (!apiaryHives(land)) return 'Pas encore de ruche';
    // 1.89 : on peut dire aux abeilles de ne pas produire
    if (apiaryOf(land).rest) return 'Les abeilles se reposent : vous leur avez demandé de ne pas faire de miel';
    if (land === 'oasis' && !(state.oasis && state.oasis.water >= 0.01)) return 'La citerne est vide : les abeilles ont soif';
    if (land === 'nord' && nordCold() && !reineHas('nord', 'rustique'))
        return 'Trop froid : les abeilles attendent le printemps, ou un poêle allumé au champ de neige';
    if (land === 'asie' && asieDry() && !reineHas('asie', 'sobre'))
        return 'Le bassin de source est à sec : faites couler l’eau pour que les abeilles butinent';
    if (!landBloom(land).total) return 'Rien ne fleurit : plantez des cultures et des arbres dans la contrée';
    return null;
}
// pots par seconde
export function apiaryRate(land) {
    if (apiaryIdle(land)) return 0;
    const f = Math.min(1, landBloom(land).total / APIARY_RUN.full);
    return (apiaryHives(land) * Math.max(0.25, f) * speedMult() * reineSpeed(land) * (apiarySlow(land) ? REINE_FX.half : 1)) / APIARY_RUN.every;
}

// avance les ruchers de dt secondes
export function apiaryTick(dt = 1) {
    if (!state.apiary) return false;
    let ch = false;
    for (const land of APIARY_LANDS) {
        const r = state.apiary[land];
        if (!r || !r.hives || !apiaryOpen(land)) continue;
        const cap = apiaryCap(land);
        const kinds = () => apiaryJudge(land).kinds;
        if (r.honey >= cap) {
            fillPots(r, r.honey, r.honey, kinds, cap, dt, 0);
            continue;
        }
        delete r.full;
        const rate = apiaryRate(land);
        if (!rate) continue;
        let t = dt;
        // l'oasis : les ruches boivent à la citerne (une part du temps si l'eau manque)
        if (land === 'oasis') {
            const need = (APIARY.oasis.drink * (reineHas('oasis', 'sobre') ? REINE_FX.half : 1) * r.hives * dt) / 3600;
            const got = Math.min(need, state.oasis.water);
            state.oasis.water -= got;
            t = need > 0 ? (dt * got) / need : dt;
        }
        const before = r.honey;
        r.honey = Math.min(cap, before + rate * t);
        fillPots(r, before, r.honey, kinds, cap, dt, rate);
        if (Math.floor(r.honey) !== Math.floor(before)) ch = true;
    }
    return ch;
}

export function buyHive(land, at) {
    if (!apiaryOpen(land)) return false;
    const c = apiaryNext(land);
    if (!c) return false;
    if (!hasCost(c)) {
        toast('Il manque de quoi bâtir la ruche', ['ui', APIARY[land].icon]);
        sfx('error');
        return false;
    }
    payCost(c);
    const r = apiaryOf(land);
    r.hives++;
    tip('apiary');
    sfx('buy');
    buzz(15);
    if (at) burst(at, 'sparkle', 10);
    toast(r.hives === 1 ? `${APIARY[land].name} : la première ruche est posée` : `${APIARY[land].name} : ${r.hives} ruches`, ['ui', APIARY[land].icon]);
    changed('apiary');
    return true;
}

export function harvestApiary(land, at, quiet = false) {
    const r = apiaryOf(land);
    const jars = Math.floor(r.honey);
    if (jars < 1) return false;
    if (barnBlocked()) return false;
    const pots = potsOf(r, apiaryJudge(land).kinds),
        rank = ripeRank(r, land);
    const kind = Object.keys(pots).find(k => k !== 'all');
    const full = jars >= apiaryCap(land) ? r.hives : 0;
    emptyPots(r);
    takePots(land, pots, { rank, full }, at);
    state.stats.honey = (state.stats.honey || 0) + jars;
    state.stats.apiaryHoney = (state.stats.apiaryHoney || 0) + jars;
    farmSeasonAdd('honey', jars); // 1.95 : compte pour la saison de la ferme
    eventProgress('harvest', 'honey', jars);
    addXp(jars * APIARY_RUN.xp, at);
    if (quiet) return true;
    sfx('harvest');
    buzz(12);
    if (at) {
        burst(at, 'sparkle', 8, -10);
        float(at, [`+${jars}`, ['item', kind ? 'honey_' + kind : 'honey']], '', -24);
        fly(at, 'honey', jars);
    }
    if (kind || rank) toast(potsSay(potsText(pots), jars, rank), ['item', kind ? 'honey_' + kind : 'honey']);
    return true;
}
export const apiaryReady = () =>
    APIARY_LANDS.reduce((a, l) => a + (apiaryOpen(l) ? Math.floor((state.apiary && state.apiary[l] && state.apiary[l].honey) || 0) : 0), 0);
export const apiaryForecast = land => honeyForecast(apiaryJudge(land));
// les miels de la contrée (pour l'interface)
export const landHoneys = land => Object.entries(HONEYS).filter(([, h]) => h.land === land);
