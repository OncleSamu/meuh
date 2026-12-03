// 1.100 (étape 2) : les résidents du camping (voir data/campers.js).
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { toast, sfx, burst } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { PROFILES } from '../data/camping.js';
import { RESIDENTS, JOBS, STORY_LINES, STORY_FLAVOR, BASKET_EVERY } from '../data/campers.js';
import { rng } from '../art/habitants.js';
import { hasCost, payCost } from './home.js';
import { earn, addXp } from './player.js';
import { haveQ, takeQ } from './defis.js';
import { pickWant, setLeaveHook, setRaviHook, leaveToStay, campGuests, resBonus, jobFx, tillAmount, collectTill } from './camping.js';

const C = () => state.camping;
export const campRes = () => (C() ? C().res || [] : []);
export const campAsks = () => (C() ? C().asks || [] : []);
export const resCabinCost = () => RESIDENTS.cabin(campRes().length + 1);
export const resCanAccept = () => campRes().length < RESIDENTS.max && hasCost({ coins: resCabinCost() });
export const resHearts = r => RESIDENTS.hearts.filter(v => r.fr >= v).length;

// 1.104.4 : un campeur ravi demande parfois à rester, pendant son séjour, depuis sa tente
const askingCount = () => campGuests().filter(g => g.ask).length;
function onRavi(g) {
    const c = C();
    if (!c || g.star != null) return; // un campeur remarquable a d'autres projets
    c.res = c.res || [];
    c.asks = c.asks || [];
    if (c.res.length + c.asks.length + askingCount() >= RESIDENTS.max || c.asks.length + askingCount() >= RESIDENTS.maxAsks) return;
    if (Math.random() >= RESIDENTS.askChance) return;
    const names = [...c.res, ...c.asks].map(x => x.name);
    if (names.includes(g.name)) return;
    const jobs = JOBS[g.profile];
    g.ask = { job: jobs[Math.floor(Math.random() * jobs.length)][g.woman ? 1 : 0] };
    if (view.started) toast(`${g.name} adore son séjour et voudrait rester au camping !`, ['ui', 'heart']);
}
setRaviHook(onRavi);
// s'il repart sans réponse, sa demande l'attend au portail
function onHappyLeave(g) {
    const c = C();
    if (!c || !g.ask) return;
    c.asks = c.asks || [];
    c.asks.push({ look: g.look, name: g.name, from: g.from, profile: g.profile, woman: !!g.woman, job: g.ask.job, tent: true });
}
setLeaveHook(onHappyLeave);
// accueillir un campeur depuis sa tente : il range sa tente et s'installe dans une cabane
export function resAcceptGuest(gi, at) {
    const g = campGuests()[gi];
    if (!g || !g.ask || !resCanAccept()) return false;
    payCost({ coins: resCabinCost() });
    const a = { look: g.look, name: g.name, from: g.from, profile: g.profile, woman: !!g.woman, job: g.ask.job };
    g.ask = null;
    leaveToStay(g, at);
    const r = newResident(a);
    C().res = C().res || [];
    C().res.push(r);
    resMakeOrder(r);
    state.stats.campResidents = (state.stats.campResidents || 0) + 1;
    addXp(RESIDENTS.xp, at);
    sfx('level');
    burst(at, 'sparkle', 14);
    toast(`${r.name} range sa tente et s’installe dans une cabane du camping !`, ['ui', 'heart']);
    return true;
}
export function resDeclineGuest(gi) {
    const g = campGuests()[gi];
    if (!g || !g.ask) return false;
    g.ask = null;
    return true;
}

export function newResident(a, seed = Math.floor(Math.random() * 1e9)) {
    const r = rng(seed);
    const likes = [];
    for (const k of PROFILES[a.profile].wants) {
        const id = pickWant(k, likes, r);
        if (id) likes.push(id);
    }
    const spare = pickWant(PROFILES[a.profile].wants[0], likes, r);
    const res = { ...a, id: seed, fr: 0, likes, loved: spare || likes[0], seen: false, stories: [], arrived: now(), gift: 0, order: null, wait: 0, done: 0 };
    return res;
}
export function resAccept(i, at) {
    const a = campAsks()[i];
    if (!a || !resCanAccept()) return false;
    payCost({ coins: resCabinCost() });
    C().asks.splice(i, 1);
    const r = newResident(a);
    C().res = C().res || [];
    C().res.push(r);
    resMakeOrder(r);
    state.stats.campResidents = (state.stats.campResidents || 0) + 1;
    addXp(RESIDENTS.xp, at);
    sfx('level');
    burst(at, 'sparkle', 14);
    toast(`${r.name} s’installe dans une cabane du camping !`, ['ui', 'heart']);
    return true;
}
export function resDecline(i) {
    const a = campAsks()[i];
    if (!a) return false;
    C().asks.splice(i, 1);
    return true;
}
// faire partir un résident : on demande confirmation (deuxième appui)
export function resLeave(i) {
    const r = campRes()[i];
    if (!r) return false;
    if (C().confirm !== r.id) {
        C().confirm = r.id;
        return true;
    }
    C().confirm = null;
    C().res.splice(i, 1);
    toast(`${r.name} plie bagage et s’en va`, ['ui', 'heart']);
    return true;
}
export const resConfirming = r => !!C() && C().confirm === r.id;

// ---- le cadeau ----
export const resGiftReady = r => now() >= (r.gift || 0) + RESIDENTS.gift.cool;
export const resCanGift = (r, id) => resGiftReady(r) && haveQ(id, 0) >= 1;
function addPts(r, n, at) {
    const before = resHearts(r);
    r.fr += n;
    const h = resHearts(r);
    if (h > before) {
        sfx('level');
        if (view.started) toast(`${r.name} : ${h} cœur${h > 1 ? 's' : ''} !`, ['ui', 'heart']);
        RESIDENTS.stories.forEach((need, k) => {
            if (h >= need && r.stories.length <= k) r.stories.push(resStory(r, k));
        });
        if (h >= RESIDENTS.seen) r.seen = true; // le produit adoré se révèle
        if (h >= RESIDENTS.friend && !r.friend) {
            r.friend = 1;
            state.stats.campFriends = (state.stats.campFriends || 0) + 1;
        }
    }
}
export function resGift(i, id, at) {
    const r = campRes()[i];
    if (!r || !resCanGift(r, id)) return false;
    takeQ(id, 1, 0);
    r.gift = now();
    const love = id === r.loved;
    addPts(r, love ? RESIDENTS.gift.love : r.likes.includes(id) ? RESIDENTS.gift.like : RESIDENTS.gift.other, at);
    if (love) r.seen = true;
    sfx('coin');
    burst(at, 'sparkle', love ? 14 : 8);
    return true;
}
// ---- la commande permanente ----
export function resMakeOrder(r) {
    const ok = r.likes.filter(id => ITEMS[id]);
    const id = ok[Math.floor(Math.random() * ok.length)];
    r.order = id ? { item: id, n: 1 + Math.floor(Math.random() * RESIDENTS.order.qty) } : null;
}
export const resOrderValue = r => (r.order ? Math.round(ITEMS[r.order.item].sell * r.order.n * RESIDENTS.order.pay * (1 + resBonus('order'))) : 0);
// ---- 1.102 : le panier de cabane (boulanger, fromager, pêcheur) ----
export const resBasketKind = r => (jobFx(r) || {}).basket || null;
export const resBasketAt = r => (r.bk || 0) + BASKET_EVERY;
export const resBasketReady = r => !!resBasketKind(r) && resHearts(r) >= 1 && now() >= resBasketAt(r);
export function resBasket(i, at) {
    const r = campRes()[i];
    if (!r || !resBasketReady(r)) return null;
    const n = resHearts(r);
    const got = {};
    const taken = [];
    for (let k = 0; k < n; k++) {
        const id = pickWant(resBasketKind(r), taken.length < 3 ? taken : [], Math.random);
        if (!id) break;
        taken.push(id);
        got[id] = (got[id] || 0) + 1;
    }
    Object.entries(got).forEach(([id, m]) => (state.inventory[id] = (state.inventory[id] || 0) + m));
    r.bk = now();
    state.stats.campBaskets = (state.stats.campBaskets || 0) + 1;
    sfx('coin');
    burst(at, 'sparkle', 10);
    if (view.started) toast(`Le panier de ${r.name} : ${Object.entries(got).map(([id, m]) => `${m} × ${ITEMS[id].name.toLowerCase()}`).join(', ')}`, ['ui', 'heart']);
    return got;
}
export const resCanDeliver = r => !!r.order && haveQ(r.order.item, 0) >= r.order.n;
export function resDeliver(i, at) {
    const r = campRes()[i];
    if (!r || !resCanDeliver(r)) return false;
    takeQ(r.order.item, r.order.n, 0);
    const pay = resOrderValue(r);
    earn(pay, at);
    state.income.camping = (state.income.camping || 0) + pay;
    r.done++;
    r.order = null;
    r.wait = now() + RESIDENTS.order.wait;
    addPts(r, RESIDENTS.order.pts, at);
    sfx('coin');
    return true;
}
// ---- les histoires ----
export function resStory(r, tier, seed = Math.floor(Math.random() * 1e9)) {
    const rn = rng(seed);
    const pick = a => a[Math.floor(rn() * a.length)];
    const pro = r.woman ? 'Elle' : 'Il';
    const sub = s =>
        s
            .replaceAll('{n}', r.name)
            .replaceAll('{from}', r.from)
            .replaceAll('{job}', r.job)
            .replaceAll('{loved}', ITEMS[r.loved].name.toLowerCase())
            .replaceAll('{like}', ITEMS[pick(r.likes)].name.toLowerCase())
            .replaceAll('{Il}', pro)
            .replaceAll('{il}', pro.toLowerCase());
    return sub(pick(STORY_LINES[tier])) + ' ' + sub(pick(STORY_FLAVOR[r.profile]));
}
// la 1.101.4 passe les cœurs de 10 à 5 : les résidents déjà installés rattrapent les histoires, le produit adoré et l'amitié
function catchUp(r) {
    const h = resHearts(r);
    RESIDENTS.stories.forEach((need, k) => {
        if (h >= need && r.stories.length <= k) r.stories.push(resStory(r, k));
    });
    if (h >= RESIDENTS.seen) r.seen = true;
    if (h >= RESIDENTS.friend && !r.friend) {
        r.friend = 1;
        state.stats.campFriends = (state.stats.campFriends || 0) + 1;
    }
}
export function residentTick() {
    if (!C() || !C().res) return false;
    let changed = false;
    for (const r of C().res) if (resHearts(r) >= RESIDENTS.seen && (!r.seen || (resHearts(r) >= RESIDENTS.friend && !r.friend) || r.stories.length < RESIDENTS.stories.filter(n => resHearts(r) >= n).length)) (catchUp(r), (changed = true));
    for (const r of C().res) if (!r.order && now() >= (r.wait || 0)) (resMakeOrder(r), (changed = true));
    return changed;
}
export const residentReady = () => campRes().filter(r => resBasketReady(r) || resCanDeliver(r) || (resGiftReady(r) && r.likes.some(id => haveQ(id, 0) >= 1))).length + ((campAsks().length || campGuests().some(g => g.ask)) && resCanAccept() ? 1 : 0);

// 1.190 : tout ramasser au camping en 1 clic (caisse de l'épicerie + paniers des résidents prêts)
export const campCollectCount = () => (tillAmount() > 0 ? 1 : 0) + campRes().filter(resBasketReady).length;
export function collectAllCamp(at) {
    let n = 0;
    if (tillAmount() > 0 && collectTill(at)) n++;
    campRes().forEach((r, i) => {
        if (resBasketReady(r) && resBasket(i, at)) n++;
    });
    if (n > 1 && view.started) toast(`${n} gains ramassés au camping`, ['ui', 'basket']);
    return n;
}
