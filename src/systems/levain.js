// Le levain (1.272) : un repas par jour, un caractère qui dépend de ce qu'il mange, et des pains qui en profitent.
// Oublié, il s'endort (ses effets s'arrêtent) mais ne perd ni son âge ni son goût.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { emit, toast, sfx, buzz, burst } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { RIVALS, NEIGHBOR_HEARTS } from '../data/village.js';
import { LEVAIN, LEVAIN_BREADS, LEVAIN_EXTRAS, LEVAIN_FLOURS, LEVAIN_KINDS, LEVAIN_TIERS } from '../data/levain.js';
import { clampQuality } from './farm.js';
import { ensureNeighbors, neighborGift } from './stall.js';

const BREADS = new Set(LEVAIN_BREADS);
const TASTES = ['doux', 'corse', 'parfume'];
export const isLevainBread = id => BREADS.has(id);
export const levainOpen = () => state.level >= LEVAIN.lvl && state.machines.some(m => m.type === 'bakery');
export const levain = () => state.levain || null;

// le jour du téléphone, à l'heure locale
const today = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440);
// une horloge reculée ne bloque pas les repas
const since = L => Math.max(0, today() - L.last);
export const levainFed = () => !!levain() && today() === levain().last;
export const levainAsleep = () => !!levain() && (levain().sleep || since(levain()) >= LEVAIN.sleep);
export const levainHungry = () => levainOpen() && !!levain() && !levainFed();
export const levainFit = () => !!levain() && !levainAsleep() && levainFed() && levain().row >= LEVAIN.fit;
export const levainMood = () => (levainAsleep() ? 'dort' : !levainFed() ? 'faim' : levainFit() ? 'deborde' : 'leve');

export const levainTierOf = n => LEVAIN_TIERS.reduce((a, t, i) => (n >= t.at ? i : a), 0);
export const levainTier = () => (levain() ? levainTierOf(levain().n) : 0);

// la part de chaque goût, de 0 à 1
export function levainShares(t = levain() && levain().t) {
    const sum = t ? TASTES.reduce((a, k) => a + (t[k] || 0), 0) : 0;
    return Object.fromEntries(TASTES.map(k => [k, sum ? (t[k] || 0) / sum : 0]));
}
export function levainKindOf(t) {
    const s = levainShares(t);
    const top = TASTES.reduce((a, k) => (s[k] > s[a] ? k : a), TASTES[0]);
    const tie = TASTES.some(k => k !== top && Math.abs(s[k] - s[top]) < 1e-9);
    return s[top] < LEVAIN.clear || tie ? 'equilibre' : top;
}
export const levainKind = () => (levain() ? levainKindOf(levain().t) : 'doux');
export const levainArt = () => ['ui', `lv_${levainMood()}_${levainKind()}_${levainTier()}`];

// ses goûts après un repas
function tasteAfter(t, flour, extra) {
    const add = [LEVAIN_FLOURS[flour] || {}, LEVAIN_EXTRAS[extra] || {}];
    return Object.fromEntries(TASTES.map(k => [k, ((t && t[k]) || 0) * LEVAIN.fade + add.reduce((a, x) => a + (x[k] || 0), 0)]));
}
export const levainKindAfter = (flour, extra) => levainKindOf(tasteAfter(levain() && levain().t, flour, extra));

const have = (id, n) => (state.inventory[id] || 0) >= n;
export const levainCan = (flour, extra) => !!LEVAIN_FLOURS[flour] && have(flour, LEVAIN.flour) && (!extra || (!!LEVAIN_EXTRAS[extra] && have(extra, 1)));

// ---------------- ce qu'il apporte ----------------
export const levainPct = () => (!levain() || levainAsleep() ? 0 : LEVAIN_TIERS[levainTier()].pct + (levainKind() === 'equilibre' ? LEVAIN.balanced : 0));
export const levainPrice = id => (BREADS.has(id) ? 1 + levainPct() / 100 : 1);
export const levainFan = vid => !!levain() && !levainAsleep() && LEVAIN_KINDS[levainKind()].fans.includes(vid);
// l'amitié en plus pour un pain livré ou offert à qui aime ce goût
export const levainFriend = (vid, ids) => (levainFan(vid) && ids.some(isLevainBread) ? LEVAIN_TIERS[levainTier()].pts : 0);

// ---------------- le repas ----------------
export const levainWakeNeed = () => (levain() && Object.keys(levain().given).length ? LEVAIN.wakeShared : LEVAIN.wake);

export function feedLevain(flour, extra, at) {
    if (!levainOpen() || levainFed()) return false;
    extra = extra || null;
    if (!levainCan(flour, extra)) {
        const miss = have(flour, LEVAIN.flour) ? extra : flour;
        toast(`Pas assez de ${ITEMS[miss] ? ITEMS[miss].name.toLowerCase() : 'farine'}`, ['item', miss]);
        sfx('error');
        emit('shake', at);
        return false;
    }
    const first = !levain();
    if (first) state.levain = { name: '', t: null, n: 0, row: 0, last: 0, sleep: false, wake: 0, given: {}, shareDay: 0 };
    const L = state.levain;
    const wasAsleep = !first && levainAsleep(),
        gap = since(L),
        before = levainTier();
    for (const [id, n] of [
        [flour, LEVAIN.flour],
        [extra, 1],
    ]) {
        if (!id) continue;
        state.inventory[id] -= n;
        clampQuality(id);
    }
    const kind = first ? null : levainKind();
    L.t = tasteAfter(L.t, flour, extra);
    L.last = today();
    L.meal = [flour, extra];
    sfx('water');
    buzz(12);
    burst(at, 'sparkle', 8);
    if (wasAsleep) {
        L.sleep = true;
        L.row = 0;
        L.wake++;
        if (L.wake < levainWakeNeed()) {
            toast('Il frémit. Encore un repas demain, et il se réveille', levainArt());
            return true;
        }
        L.sleep = false;
        L.wake = 0;
    }
    L.n++;
    L.row = !wasAsleep && gap <= 1 ? L.row + 1 : 1;
    if (first) toast('Votre levain est né. Revenez le nourrir demain', levainArt());
    else if (wasAsleep) toast('Il est réveillé, et il n’a rien oublié', levainArt());
    else if (levainTier() > before) {
        sfx('level');
        const T = LEVAIN_TIERS[levainTier()];
        toast(`${T.name} : vos pains se vendent ${levainPct()} % plus cher`, levainArt());
    } else if (levainKind() !== kind) toast(`Son goût a changé : ${LEVAIN_KINDS[levainKind()].name.toLowerCase()}`, levainArt());
    return true;
}

export function renameLevain(name) {
    const n = String(name || '').trim().slice(0, 18);
    if (!levain() || !n) return false;
    levain().name = n;
    sfx('pop');
    return true;
}
export const levainName = () => (levain() && levain().name) || 'Le levain';

// ---------------- un morceau pour un voisin ----------------
export const levainShareOpen = () => !!levain() && levainTier() >= LEVAIN.shareTier;
export const levainGivenTo = k => !!(levain() && levain().given[k]);
// un morceau par jour : il lui faut le temps de regonfler
export const levainShareReady = () => levainShareOpen() && !levainAsleep() && levain().shareDay !== today();
export function shareLevain(k, at) {
    if (!RIVALS[k] || levainGivenTo(k) || !levainShareReady()) return false;
    ensureNeighbors();
    const L = levain(),
        n = state.neighbors[k];
    L.given[k] = 1;
    L.shareDay = today();
    n.pts += LEVAIN.sharePts;
    sfx('buy');
    buzz(15);
    burst(at, 'sparkle', 12);
    toast(`${RIVALS[k].owner} en prendra soin : +${LEVAIN.sharePts} d’amitié`, ['villager', RIVALS[k].avatar]);
    while (n.hearts < 5 && n.pts >= NEIGHBOR_HEARTS[n.hearts]) {
        n.hearts++;
        neighborGift(k, n.hearts);
    }
    return true;
}
