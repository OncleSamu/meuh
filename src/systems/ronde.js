// 1.295 : la ronde de la ferme. Un seul geste pour passer partout où quelque chose attend d'être ramassé, nourri ou relancé.
// Elle n'invente rien : chaque arrêt appelle le même « Tout … » que son écran, avec les mêmes règles et les mêmes gains.
import { state } from '../core/state.js';
import { emit, hush } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { RONDE_LVL } from '../data/ronde.js';
import { maxFood, feedAll, collectAll } from './animals.js';
import { allPlots, harvestAll, waterAll } from './farm.js';
import { weather } from './world.js';
import { barnBlocked, barnSpace } from './barn.js';
import { pickAllTrees, slotsOf } from './orchard.js';
import { harvestAllIsland, islandOpen, islandReady, harvestLagoon, lagoonReady, replantIsland } from './island.js';
import { harvestAllOasis, oasisOpen, oasisToPick, replantOasis } from './oasis.js';
import { feedAllStoves, harvestAllNord, nordOpen, nordToPick, replantNord, stoveCap, stoveKeys, stoveAt } from './nord.js';
import { asieOpen, asieToPick, harvestAllAsie, replantAsie } from './asie.js';
import { harvestRuchers, ruchersReady } from './rucher.js';
import { haulAllTraps, trapsReady, vivierHarvestAll, vivierReadyCount } from './fishing.js';
import { haulNet, netReady } from './port.js';
import { collectLoads, loadsReady } from './natureplus.js';
import { champiHarvestAll, champiReadyCount } from './champi.js';
import { canCook, collectAllMachines, machineBusy, outCount, recipeUnlocked, restartAllMachines } from './workshop.js';
import { nbCollect, nbReady } from './nightbatch.js';
import { collectAllStall, stallSoldCount } from './stall.js';
import { RECIPES } from '../data/machines.js';
import { xpNeed } from './mastery.js';

export const RONDE = { lvl: RONDE_LVL, chip: 3 };
export const rondeOpen = () => state.level >= RONDE.lvl;

const fruits = z => slotsOf(z).reduce((a, x) => a + ((x.tree && x.tree.ground) || 0), 0);
const toReplant = (list, z) => (list || []).filter((p, k) => p.open && !p.id && p.last && !((slotsOf(z) || [])[k] || {}).tree).length;
const restartable = () =>
    state.machines.filter(m => m.type !== 'counter' && !machineBusy(m) && m.last && RECIPES[m.last] && recipeUnlocked(m.last) && canCook(m.last)).length;

// id, nom, dessin, étape, chemin de l'écran, ce qui attend (0 : rien à faire), le geste, et l'unité qui se compte
// off : éteint au départ (le geste dépense des graines, du bois ou des ingrédients) ; free : ne remplit pas la grange
export const RONDE_STOPS = [
    { id: 'field', name: 'Le champ et la serre', icon: ['ui', 'basket'], part: 'pick', go: 'farm/field', unit: ['parcelle', 'parcelles'], n: () => allPlots().filter(([p]) => p.isUnlocked && p.itemId && p.isReady).length, run: () => harvestAll(null) },
    { id: 'orchard', name: 'Le verger', icon: ['item', 'apple'], part: 'pick', go: 'farm/orchard', unit: ['fruit', 'fruits'], n: () => (state.orchard ? fruits('farm') : 0), run: () => pickAllTrees(null, 'farm') },
    // avant les bêtes : « Tout ramasser » du pré prend aussi les ruches d’élevage
    { id: 'hives', name: 'Les ruchers', icon: ['ui', 'hive'], part: 'pick', go: 'sheet:rucher', unit: ['pot', 'pots'], n: () => Math.floor(ruchersReady()), run: () => harvestRuchers(['farm', 'island', 'oasis', 'nord', 'asie', 'voisins'], null, true) },
    { id: 'beasts', name: 'Les bêtes', icon: ['animal', 'cow'], part: 'pick', go: 'animals/pasture', unit: ['produit', 'produits'], n: () => state.animals.reduce((a, x) => a + (x.type === 'bees' ? 0 : x.stack), 0), run: () => collectAll(null) },
    { id: 'isle', name: 'L’île', icon: ['item', 'pineapple'], part: 'pick', go: 'farm/island#isle-field', unit: ['récolte', 'récoltes'], n: () => (state.island && islandOpen() ? islandReady() : 0), run: () => harvestAllIsland(null) },
    { id: 'isleTrees', name: 'Le verger des îles', icon: ['item', 'coconut'], part: 'pick', go: 'farm/island#isle-grove', unit: ['fruit', 'fruits'], n: () => (state.island && islandOpen() ? fruits('island') : 0), run: () => pickAllTrees(null, 'island') },
    { id: 'lagoon', name: 'Le lagon aux perles', icon: ['ui', 'lagoon'], part: 'pick', go: 'farm/island#isle-trade', unit: ['plongée', 'plongées'], n: () => (lagoonReady() ? 1 : 0), run: () => harvestLagoon(null) },
    { id: 'oasis', name: 'L’oasis', icon: ['ui', 'oaOasis'], part: 'pick', go: 'farm/island#oasis-field', unit: ['récolte', 'récoltes'], n: () => (state.oasis && oasisOpen() ? oasisToPick() : 0), run: () => harvestAllOasis(null) },
    { id: 'nord', name: 'Le Grand Nord', icon: ['ui', 'noNord'], part: 'pick', go: 'farm/island#nord-field', unit: ['récolte', 'récoltes'], n: () => (state.nord && nordOpen() ? nordToPick() : 0), run: () => harvestAllNord(null) },
    { id: 'asie', name: 'Les Terres d’Asie', icon: ['ui', 'asAsie'], part: 'pick', go: 'farm/island#asie-field', unit: ['récolte', 'récoltes'], n: () => (state.asie && asieOpen() ? asieToPick() : 0), run: () => harvestAllAsie(null) },
    { id: 'traps', name: 'Les nasses', icon: ['ui', 'trap'], part: 'pick', go: 'farm/pond#traps', unit: ['nasse', 'nasses'], n: () => trapsReady(), run: () => haulAllTraps(null) },
    { id: 'net', name: 'Le filet en mer', icon: ['ui', 'net'], part: 'pick', go: 'farm/pond#sea', unit: ['filet', 'filets'], n: () => (netReady() ? 1 : 0), run: () => haulNet(null) },
    { id: 'vivier', name: 'Le vivier', icon: ['ui', 'vivier'], part: 'pick', go: 'farm/pond#vivier', unit: ['bassin', 'bassins'], n: () => vivierReadyCount(), run: () => vivierHarvestAll(null) },
    { id: 'champi', name: 'Les champignons', icon: ['ui', 'champi'], part: 'pick', go: 'farm/nature#champi', unit: ['volée', 'volées'], n: () => champiReadyCount(), run: () => champiHarvestAll(null) },
    { id: 'lumber', name: 'Le bûcheron', icon: ['ui', 'axe'], part: 'pick', free: true, go: 'farm/nature#surface', unit: ['charge', 'charges'], n: () => loadsReady('lumber'), run: () => collectLoads('lumber', null) },
    { id: 'miner', name: 'Le mineur', icon: ['ui', 'pickaxe'], part: 'pick', free: true, go: 'farm/nature#quarry', unit: ['charge', 'charges'], n: () => loadsReady('miner'), run: () => collectLoads('miner', null) },
    { id: 'machines', name: 'Les machines', icon: ['machine', 'mill'], part: 'pick', go: 'machines/workshop', unit: ['machine', 'machines'], n: () => state.machines.filter(m => outCount(m) > 0).length, run: () => collectAllMachines(null) },
    { id: 'night', name: 'La fournée de nuit', icon: ['ui', 'lantern'], part: 'pick', go: 'machines/workshop', unit: ['fournée', 'fournées'], n: () => (nbReady() ? 1 : 0), run: () => nbCollect(null) },
    { id: 'stall', name: 'L’étal', icon: ['ui', 'stall'], part: 'pick', free: true, go: 'market/sell', unit: ['vente', 'ventes'], n: () => stallSoldCount(), run: () => collectAllStall(null) },
    // ce qui remet la ferme en route, une fois tout ramassé
    { id: 'water', name: 'Arroser le champ', icon: ['ui', 'can'], part: 'care', free: true, go: 'farm/field', unit: ['parcelle', 'parcelles'], n: () => (weather().waters ? 0 : state.grid.filter(p => p.isUnlocked && p.itemId && !p.isReady && !p.isWatered).length), run: () => waterAll(null) },
    { id: 'feed', name: 'Nourrir les bêtes', icon: ['item', 'feed'], part: 'care', free: true, go: 'animals/pasture', unit: ['bête', 'bêtes'], n: () => (state.inventory.feed > 0 ? state.animals.filter(a => a.food < maxFood()).length : 0), run: () => feedAll(null) },
    { id: 'stoves', name: 'Nourrir les poêles', icon: ['ui', 'noPoeleOn'], part: 'care', free: true, off: true, go: 'farm/island#nord-field', unit: ['poêle', 'poêles'], n: () => (state.nord && nordOpen() && state.inventory.wood > 0 ? stoveKeys().filter(k => stoveCap() - stoveAt(k).fuel >= 1).length : 0), run: () => feedAllStoves(null) },
    { id: 'replant', name: 'Replanter les contrées', icon: ['ui', 'loop'], part: 'care', free: true, off: true, go: 'farm/island', unit: ['case', 'cases'], n: () => replantCount(), run: () => replantLands() },
    { id: 'restart', name: 'Relancer les machines', icon: ['machine', 'bakery'], part: 'care', free: true, off: true, go: 'machines/workshop', unit: ['machine', 'machines'], n: restartable, run: () => restartAllMachines(null) },
];
const LANDS = [
    ['island', islandOpen, replantIsland],
    ['oasis', oasisOpen, replantOasis],
    ['nord', nordOpen, replantNord],
    ['asie', asieOpen, replantAsie],
];
const landPlots = z => (state[z] && (state[z].plots || state[z].cells)) || [];
const replantCount = () => LANDS.reduce((a, [z, open]) => a + (state[z] && open() ? toReplant(landPlots(z), z) : 0), 0);
const replantLands = () => LANDS.reduce((a, [z, open, f]) => a + (state[z] && open() && toReplant(landPlots(z), z) ? f(null) || 0 : 0), 0);

export const rondeStop = id => RONDE_STOPS.find(x => x.id === id);
// les arrêts éteints par le joueur : rangés avec les réglages, ils suivent la partie
const prefs = () => state.settings.ronde || (state.settings.ronde = {});
export const rondeOn = x => (prefs()[x.id] === undefined ? !x.off : !!prefs()[x.id]);
export function rondeToggle(id) {
    const x = rondeStop(id);
    if (x) prefs()[id] = rondeOn(x) ? 0 : 1;
}
// ce qui attend, dans l'ordre du chemin : [{ stop, n }]
export const rondePlan = () => (rondeOpen() ? RONDE_STOPS.filter(rondeOn).map(stop => ({ stop, n: stop.n() })).filter(x => x.n > 0) : []);
export const rondeTodo = () => rondePlan().length;

const xpTotal = () => ({ level: state.level, xp: state.xp, need: xpNeed(), renown: state.renown || 0 });
// l'expérience gagnée entre deux instants, même si le niveau a changé en route (un seul niveau au plus par arrêt)
const xpDiff = (a, b) => (b.level === a.level && b.renown === a.renown ? b.xp - a.xp : a.need - a.xp + b.xp);

// un arrêt : fait le geste sans bruit et rend ce qui a changé. full : la grange est pleine, il en reste
export function rondeRun(id) {
    const x = rondeStop(id);
    const before = x ? x.n() : 0;
    const r = { id, n: before, done: 0, left: before, got: {}, used: {}, coins: 0, xp: 0, full: false };
    if (!before) return r;
    if (!x.free && barnBlocked(true)) return { ...r, full: true };
    const inv = { ...state.inventory },
        money = state.money,
        xp = xpTotal();
    hush(x.run);
    for (const k in state.inventory) {
        const d = (state.inventory[k] || 0) - (inv[k] || 0);
        if (d > 0) r.got[k] = d;
        else if (d < 0) r.used[k] = -d;
    }
    r.coins = state.money - money;
    r.xp = Math.max(0, xpDiff(xp, xpTotal()));
    r.left = x.n();
    // la récolte replantée, l'eau, les gains : ce qui reste ne compte que si la grange a dit non
    r.full = !x.free && r.left > 0 && barnSpace() <= 0;
    r.done = r.full ? Math.max(0, before - r.left) : before;
    return r;
}

// le bilan : tous les arrêts additionnés
export function rondeSum(list) {
    const t = { stops: list.filter(r => r.done).length, got: {}, used: {}, coins: 0, xp: 0, items: 0, full: list.filter(r => r.full).map(r => r.id) };
    for (const r of list) {
        for (const k in r.got) if (ITEMS[k]) ((t.got[k] = (t.got[k] || 0) + r.got[k]), (t.items += r.got[k]));
        for (const k in r.used) if (ITEMS[k]) t.used[k] = (t.used[k] || 0) + r.used[k];
        t.coins += r.coins;
        t.xp += r.xp;
    }
    return t;
}
export function rondeEnd(list) {
    const t = rondeSum(list);
    if (!t.stops) return t;
    const S = state.stats;
    S.rondes = (S.rondes || 0) + 1;
    S.rondeItems = (S.rondeItems || 0) + t.items;
    S.rondeBest = Math.max(S.rondeBest || 0, t.items);
    emit('changed', 'ronde');
    return t;
}
