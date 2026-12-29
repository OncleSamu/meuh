// Le rucher, d'un seul tenant : ce que chaque rucher a de prêt, et la récolte groupée.
// La ferme réunit les ruches du champ et les ruches d'élevage du pré ; chaque contrée a son rucher (apiary.js).
import { state, lvOk } from '../core/state.js';
import { toast, sfx, buzz, burst, fly } from '../core/bus.js';
import { fmt } from '../core/format.js';
import { DECOS } from '../data/farm.js';
import { ANIMALS } from '../data/animals.js';
import { HONEYS } from '../data/honey.js';
import { REINE_LANDS } from '../data/reines.js';
import { addXp } from './player.js';
import { barnBlocked } from './barn.js';
import { neighbors } from './farmlife.js';
import { collectAnimal } from './animals.js';
import { handleHive } from './farmlife.js';
import { hiveHoney } from './honey.js';
import { apiaryJudge, apiaryOf, apiaryOpen, harvestApiary } from './apiary.js';
import { miloWaits, potsOf } from './reinefx.js';
import { rucherHives } from './reines.js';
import { friendPots, harvestFriends } from './ruchervie.js';

// l'écran du rucher s'ouvre avec la première ruche, avant les reines
export const rucherOpen = () => lvOk(DECOS.hive) || rucherHives('farm') > 0;
export const fieldHiveList = () => state.grid.map((p, i) => ({ p, i })).filter(({ p }) => p.deco === 'hive' && p.isUnlocked);
export const penHiveList = () => state.animals.filter(a => a.type === 'bees');

// les pots d'un rucher : { miel: pots } ; wait : sans ceux qu'on laisse mûrir
export function rucherPots(land, wait = false) {
    const out = {};
    const add = pots => Object.entries(pots).forEach(([k, n]) => (out[k] = (out[k] || 0) + n));
    if (land !== 'farm') {
        const r = apiaryOf(land);
        if (apiaryOpen(land) && !(wait && miloWaits(r, land))) add(potsOf(r, apiaryJudge(land).kinds));
        return out;
    }
    for (const { p, i } of fieldHiveList()) if (!(wait && miloWaits(p, 'farm'))) add(potsOf(p, hiveHoney(i, neighbors(i)).kinds));
    return out;
}
export const potsSum = pots => Object.values(pots).reduce((a, b) => a + b, 0);
// la cire prête des ruches d'élevage
export const penWax = () => penHiveList().reduce((a, b) => a + (b.stack || 0), 0);
export const rucherReady = (land, wait = false) => potsSum(rucherPots(land, wait)) + (land === 'farm' ? penWax() : 0);
export const ruchersReady = () => Object.keys(REINE_LANDS).reduce((a, l) => a + (rucherHives(l) ? rucherReady(l, true) : 0), friendPots());

// récolte ces ruchers d'un geste ('voisins' : les pots des fermes voisines). wait : laisse les ruches qu'on fait mûrir. Rend le nombre de pots.
export function harvestRuchers(lands, at, wait = false) {
    if (!lands.some(l => (l === 'voisins' ? friendPots() : rucherReady(l, wait)) > 0) || barnBlocked()) return 0;
    const before = { honey: state.inventory.honey || 0, wax: state.inventory.wax || 0, kinds: { ...(state.stats.honeyKinds || {}) } };
    for (const land of lands) {
        if (land === 'voisins') {
            harvestFriends();
            continue;
        }
        if (land !== 'farm') {
            if (apiaryOpen(land) && !(wait && miloWaits(apiaryOf(land), land))) harvestApiary(land, null, true);
            continue;
        }
        for (const { p, i } of fieldHiveList()) if (Math.floor(p.honey || 0) >= 1 && !(wait && miloWaits(p, 'farm'))) handleHive(i, null, true);
        for (const a of penHiveList()) {
            const r = collectAnimal(a);
            if (r) addXp(r.xp, at);
        }
    }
    const n = state.inventory.honey - before.honey,
        wax = (state.inventory.wax || 0) - before.wax;
    const kinds = Object.entries(state.stats.honeyKinds || {})
        .map(([k, c]) => [k, c - (before.kinds[k] || 0)])
        .filter(([, c]) => c > 0)
        .sort((a, b) => b[1] - a[1]);
    sfx('harvest');
    buzz(15);
    if (at) {
        burst(at, 'sparkle', 12, -10);
        if (n) fly(at, 'honey', n);
    }
    const got = [n ? `${fmt(n)} pot${n > 1 ? 's' : ''} de miel` : '', wax ? `${fmt(wax)} cire${wax > 1 ? 's' : ''}` : ''].filter(Boolean).join(' et ');
    toast(`${got}${kinds.length ? ` : ${kinds.slice(0, 2).map(([k, c]) => `${HONEYS[k].name.toLowerCase()} ×${c}`).join(', ')}${kinds.length > 2 ? '…' : ''}` : ''}`, ['item', kinds.length ? 'honey_' + kinds[0][0] : n ? 'honey' : ANIMALS.bees.prodId]);
    return n;
}
