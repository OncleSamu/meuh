// Les gages (1.283) : des plats sur la table de poker, une vache qui se porte garante à la caisse.
import { state } from '../core/state.js';
import { now, today } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { buzz, sfx, toast } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { PLAQUE } from '../data/casino.js';
import { PLATE, PLATE_MACHINES, PLAYER_PLATES, PLEDGE } from '../data/gages.js';
import { casino, casinoOpen, plaqueBuyLimit } from './casino.js';
import { isAdult } from './animals.js';
import { isAway } from './port.js';
import { breeding } from './genetics.js';
import { qual } from './farm.js';
import { takeQ } from './defis.js';
import { isLocked } from './stall.js';
import { isOpen, wantedItems } from './orders.js';

// ======================= les plats =======================
const isPlate = id => !!(RECIPES[id] && PLATE_MACHINES.has(RECIPES[id].machine) && ITEMS[id] && ITEMS[id].type === 'artisan' && ITEMS[id].sell);
// ce qu'on peut poser d'un plat : ni verrouillé, ni attendu par une commande
export function plateSpare(id, wanted = wantedItems()) {
    if (!isPlate(id) || isLocked(id) || wanted.has(id)) return 0;
    let n = state.inventory[id] || 0;
    for (const q of state.quests || []) if (isOpen(q)) for (const x of q.items) if (x.id === id) n -= x.qty;
    return Math.max(0, n);
}
export const plateUnit = id => Math.max(1, Math.round(ITEMS[id].sell / PLAQUE));
// le plateau que Célestine compose avec ce plat, pour une cave donnée
export function plateFor(id, cave, wanted) {
    const v = plateUnit(id),
        n = Math.min(plateSpare(id, wanted), PLATE.max, Math.max(1, Math.round((cave * PLATE.part) / v)));
    return { id, n, v: n * v };
}
export const plateList = cave => {
    const wanted = wantedItems();
    return Object.keys(state.inventory)
        .map(id => plateFor(id, cave, wanted))
        .filter(p => p.n > 0)
        .sort((a, b) => b.v - a.v);
};
export const platesLeft = () => Math.max(0, PLATE.perDay - (casino().plats || 0));

// sort les portions de la grange en notant leur qualité, pour les rendre telles quelles
export function plateTake({ id, n, v }) {
    const before = { ...qual(id) };
    takeQ(id, n, 0);
    const q = {};
    for (const k of ['s', 'g', 'p', 'd']) if (before[k] > qual(id)[k]) q[k] = before[k] - qual(id)[k];
    casino().plats = (casino().plats || 0) + 1;
    return { id, n, v, q };
}
export function plateGive({ id, n, q = {} }) {
    state.inventory[id] = (state.inventory[id] || 0) + n;
    for (const k of Object.keys(q)) qual(id)[k] += q[k];
}
// le plat qu'un villageois pose quand il reprend une cave
export function playerPlate(id, rand = Math.random) {
    if ((casino().platsWon || 0) >= PLATE.winPerDay) return null;
    const list = PLAYER_PLATES[id];
    const [item, n] = list[Math.floor(rand() * list.length)];
    return { id: item, n };
}

// ======================= la vache =======================
// c.gage : { uid, n, day } tant que l'avance n'est pas rendue ; animal.pawn : l'heure de son retour
export const pledge = () => casino().gage || null;
export const pledgeLoan = () => Math.max(200, Math.round((plaqueBuyLimit() * PLEDGE.part) / 100) * 100);
export const pawned = () => state.animals.find(a => a.pawn) || null;
const byUid = uid => state.animals.find(a => a.uid === uid);
export const pledgeCowOf = () => (pledge() ? byUid(pledge().uid) || null : null);
// ni un petit, ni une malade, ni une bête d'exception, primée ou de race
export const pledgeCan = a => a.type === PLEDGE.type && isAdult(a) && !a.sick && !isAway(a) && !a.box && !a.trip && !a.star && !a.race && !a.prize && !breeding(a.uid);
export const pledgeList = () => state.animals.filter(pledgeCan);
// une seule avance par jour, et seulement quand la bourse est plus légère qu'elle
export const pledgeReady = () => casinoOpen() && !pledge() && !pawned() && !casino().gaged && casino().purse < pledgeLoan();
export function pledgeCow(uid) {
    const a = byUid(uid),
        c = casino();
    if (!a || !pledgeReady() || !pledgeCan(a)) {
        sfx('error');
        return false;
    }
    const n = pledgeLoan();
    c.gage = { uid, n, day: c.day };
    c.gaged = true;
    c.purse += n;
    sfx('chips');
    buzz(10);
    return true;
}
export function pledgePay() {
    const c = casino(),
        g = c.gage;
    if (!g || c.purse < g.n) return false;
    c.purse -= g.n;
    c.gage = null;
    sfx('chips');
    return true;
}
const midnight = () => {
    const d = today();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
};
function leave() {
    const c = casino(),
        a = byUid(c.gage.uid);
    c.gage = null;
    if (!a) return null;
    a.pawn = Math.max(midnight(), now() + PLEDGE.hours * 3600 * 1000);
    state.stats.cowsPawned = (state.stats.cowsPawned || 0) + 1;
    return a;
}
// des plaques encore en jeu quelque part : rien n'est perdu
const inPlay = c => !!c.pk || !!(c.bj && c.bj.r && c.bj.r.ph !== 'end') || !!(c.mach && Object.values(c.mach.m || {}).some(m => m.free));
// au retour dans le hall : la bourse est vide, la vache passe la soirée au casino
export function pledgeSettle() {
    const c = casino();
    if (!c.gage || c.purse >= 5 || inPlay(c)) return null;
    return leave();
}
// un plat rapporté à Célestine, et elle rentre tout de suite
export function pawnBack(id) {
    const a = pawned();
    if (!a || plateSpare(id) < 1) {
        sfx('error');
        return false;
    }
    takeQ(id, 1, 0);
    a.pawn = 0;
    toast(`${a.name} rentre à la ferme`, ['ui', 'casGage']);
    sfx('cow');
    return true;
}
// chaque seconde : l'avance d'hier se règle, et une vache rentre à l'heure dite
export function gageTick() {
    let changed = false;
    if (!state.casino) return false;
    const g = state.casino.gage;
    if (g && g.day !== dateKey(today()) && !inPlay(state.casino)) {
        const a = byUid(g.uid),
            c = casino();
        if (c.purse >= g.n) {
            c.purse -= g.n;
            c.gage = null;
            if (a) toast(`L’avance de ${a.name} est rendue : ${g.n} plaques`, ['ui', 'casPlaques']);
        } else if (leave()) toast(`${a.name} passe la journée au casino`, ['ui', 'casGage']);
        changed = true;
    }
    for (const a of state.animals)
        if (a.pawn && now() >= a.pawn) {
            a.pawn = 0;
            changed = true;
            toast(`${a.name} est rentrée du casino`, ['ui', 'casGage']);
        }
    return changed;
}
