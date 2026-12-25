// 1.100 (étape 1) : le camping de la vallée (voir data/camping.js).
import { state, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { toast, sfx, burst } from '../core/bus.js';
import { RECIPES } from '../data/machines.js';
import { ITEMS } from '../data/items.js';
import { CAMPING, WANTS, PROFILES, ORIGINS, WORLD_ORIGINS, FIRST_NAMES, CAMP_UPGRADES, SAYINGS, STARS, REGULARS, CAMP_EVENTS, EVENT_BONUS, LOTS, CAMP_REP, CRAFT_SOUVENIRS, CRAFT_SOUVENIR_MULT, CAMPFIRE_WAIT, CAMPFIRE_WAIT_FAST, CAMPFIRE_THEMES } from '../data/camping.js';
import { RESIDENTS, JOBS, JOB_FX } from '../data/campers.js';
import { randomId, rng } from '../art/habitants.js';
import { hasCost, payCost } from './home.js';
import { earn, addXp } from './player.js';
import { domWineOpen } from './domwine.js';
import { canGet, haveQ, takeQ } from './defis.js';
import { ecoLvl } from '../core/state.js';
import { season } from './world.js';

const LAND_PROJ = { island: 'ferry', oasis: 'oasisWell', nord: 'northStove', asie: 'asiaSluice' };
const landDone = k => !!(state.projects && state.projects[LAND_PROJ[k]] && state.projects[LAND_PROJ[k]].done);

export const campOpen = () => state.level >= CAMPING.lvl;
export const campBuilt = () => !!state.camping;
export const campGuests = () => (state.camping ? state.camping.guests : []);
export const campPitches = () => (state.camping ? state.camping.pitches : 0);
export const campFree = () => campPitches() - campGuests().length;
export const canBuildCamp = () => campOpen() && !state.camping && hasCost(CAMPING.cost);
export function buildCamp(at) {
    if (!canBuildCamp()) return false;
    payCost(CAMPING.cost);
    state.camping = { pitches: CAMPING.pitches, guests: [], past: [], next: now(), hosted: 0, up: {}, till: 0, tillAt: now(), fireAt: 0 };
    sfx('level');
    burst(at, 'sparkle', 14);
    toast('Le camping de la vallée ouvre ses portes !', ['ui', 'heart']);
    return true;
}
export const campUp = id => !!(state.camping && state.camping.up[id]);
export const upCan = id => !!state.camping && !campUp(id) && hasCost(CAMP_UPGRADES[id].cost);
export function buyUp(id) {
    if (!upCan(id)) return false;
    payCost(CAMP_UPGRADES[id].cost);
    state.camping.up[id] = 1;
    state.camping.tillAt = now();
    sfx('level');
    toast(`${CAMP_UPGRADES[id].name} : aménagé !`, ['ui', 'heart']);
    return true;
}
export const pitchCost = () => (state.camping && state.camping.pitches < CAMPING.maxPitches ? CAMPING.pitchCost(state.camping.pitches + 1) : 0);
export const canAddPitch = () => !!state.camping && state.camping.pitches < CAMPING.maxPitches && state.money >= pitchCost();
export function addPitch() {
    if (!canAddPitch()) return false;
    payCost({ coins: pitchCost() });
    state.camping.pitches++;
    state.camping.tillAt = state.camping.tillAt || now();
    sfx('level');
    return true;
}
const mult = k => Object.keys(state.camping ? state.camping.up : {}).reduce((a, id) => a * (CAMP_UPGRADES[id][k] || 1), 1);
const tipRate = () => CAMPING.tip + Object.keys(state.camping.up).reduce((a, id) => a + (CAMP_UPGRADES[id].tip || 0), 0) + resBonus('tip') + CAMP_REP.tip * campRepTier();
export const campGap = () => CAMPING.gap.map(x => x * mult('gap') * (1 - Math.min(0.5, resBonus('gap'))));

// ---- 1.102 : les métiers des résidents ----
// le métier enregistré est accordé (boulangère) : on retrouve la forme masculine, qui sert de clé à JOB_FX
export const jobKey = r => {
    for (const l of Object.values(JOBS)) for (const [m, f] of l) if (r.job === m || r.job === f) return m;
    return null;
};
export const jobFx = r => JOB_FX[jobKey(r)] || null;
export const resHeartsOf = r => RESIDENTS.hearts.filter(v => (r.fr || 0) >= v).length;
// la somme d'un bonus de métier, pour tous les résidents, multiplié par leurs cœurs
// 1.104.5 : chaque bonus est plafonné (à peu près deux résidents à cinq cœurs)
export const RES_CAPS = { gap: 0.5, stay: 0.5, tip: 0.3, pay: 0.2, fish: 0.6, till: 0.6, xp: 1, order: 0.5, star: 0.2 };
export const resBonus = k => Math.min(RES_CAPS[k] ?? Infinity, state.camping && state.camping.res ? state.camping.res.reduce((a, r) => a + ((jobFx(r) || {})[k] || 0) * resHeartsOf(r), 0) : 0);

// ---- 1.102 : l'événement du jour ----
const dayIndex = () => {
    const t = new Date(now());
    return Math.floor((t.getTime() - t.getTimezoneOffset() * 60000) / 86400000);
};
export const campEventsAll = () => CAMP_EVENTS;
export const campEvent = () => CAMP_EVENTS[dayIndex() % CAMP_EVENTS.length];
const sets = {};
export const inKind = (id, k) => (sets[k] = sets[k] || new Set(pool(k))).has(id);
export const eventBoosts = id => campEvent().kinds.some(k => inKind(id, k));
export const eventBoostsCraft = kind => !!(campEvent().craftKinds && campEvent().craftKinds.includes(kind));

// ---- les envies ----
const memo = {};
function pool(kind) {
    if (!memo[kind]) {
        const w = WANTS[kind];
        memo[kind] = w.types
            ? Object.values(ITEMS).filter(i => w.types.includes(i.type) && i.sell).map(i => i.id)
            : Object.values(RECIPES).filter(r => w.machines.includes(r.machine) && ITEMS[r.id] && ITEMS[r.id].sell && !r.fete && !r.holiday).map(r => r.id);
    }
    return memo[kind];
}
export function pickWant(kind, taken, r) {
    const all = pool(kind).filter(id => !taken.includes(id));
    const ok = all.filter(canGet);
    const l = ok.length ? ok : all;
    return l.length ? l[Math.floor(r() * l.length)] : null;
}
export const starChance = () => STARS.chance + resBonus('star') + CAMP_REP.starChance * campRepTier() + ((state.camping && state.camping.starBoost) || 0);
// 1.131 : les lots et la réputation
export const lotSize = pid => (LOTS[pid] || 3) + Math.min(LOTS.maxExtra, Math.max(0, Math.floor((state.level - CAMPING.lvl) / LOTS.perLvl)));
export const wantN = w => w.n || 1;
export const wantLeft = w => Math.max(0, wantN(w) - (w.sold || 0));
export const campRep = () => (state.camping && state.camping.rep) || 0;
export const campRepTier = () => CAMP_REP.tiers.filter(t => campRep() >= t.n).length - 1;
export const campRepName = () => CAMP_REP.tiers[campRepTier()].name;
export const campRepNext = () => CAMP_REP.tiers[campRepTier() + 1] || null;
export const wantsValue = g => g.wants.reduce((a, w) => a + priceOf(w.item, g) * wantN(w), 0);

// 1.190 & 1.200 : ateliers de Créations & Domaine ouverts pour les souvenirs artisanaux du camping
function openCraftKinds() {
    const out = [];
    if (domWineOpen()) out.push('domwine');
    if (state.level >= 36) out.push('brew');
    if (state.level >= 42) out.push('patisserie');
    if (state.level >= 46) out.push('epicerie');
    if (state.level >= 54) out.push('confiserie', 'perfume');
    return out;
}
function craftStockMap(kind) {
    if (kind === 'brew') return { defs: (state.brew && state.brew.beers) || {}, stock: (state.brew && state.brew.stock) || {} };
    if (kind === 'epicerie') return { defs: (state.epicerie && state.epicerie.creations) || {}, stock: (state.epicerie && state.epicerie.stock) || {} };
    if (kind === 'confiserie') return { defs: (state.confiserie && state.confiserie.creations) || {}, stock: (state.confiserie && state.confiserie.stock) || {} };
    if (kind === 'perfume') return { defs: (state.perfume && state.perfume.creations) || {}, stock: (state.perfume && state.perfume.stock) || {} };
    if (kind === 'domwine') return { defs: (state.domWine && state.domWine.creations) || {}, stock: (state.domWine && state.domWine.stock) || {} };
    if (kind === 'patisserie') return { defs: (state.patisserie && state.patisserie.creations) || {}, stock: (state.patisserie && state.patisserie.stock) || {} };
    return { defs: {}, stock: {} };
}
export function bestCraftFor(kind) {
    const { defs, stock } = craftStockMap(kind);
    let best = null;
    for (const [id, qty] of Object.entries(stock)) {
        if ((qty || 0) > 0 && defs[id]) {
            const val = defs[id].value || defs[id].unitPrice || 100;
            if (!best || val > best.value) best = { id, name: defs[id].name, value: val, kind };
        }
    }
    return best;
}
export const craftPrice = (kind, g) => {
    const b = bestCraftFor(kind);
    if (!b) return 0;
    return Math.round(b.value * CRAFT_SOUVENIR_MULT * mult('pay') * (eventBoostsCraft(kind) ? EVENT_BONUS : 1) * (g && g.star != null ? STARS.pay : 1));
};
export const canSellCraft = g => !!(g && g.craft && !g.craftDone && CRAFT_SOUVENIRS[g.craft] && bestCraftFor(g.craft));
export function sellCraftTo(gi, at) {
    const g = campGuests()[gi];
    if (!g || !canSellCraft(g)) return false;
    const b = bestCraftFor(g.craft);
    const { stock } = craftStockMap(g.craft);
    const gain = craftPrice(g.craft, g);
    stock[b.id]--;
    g.craftDone = b.name;
    earn(gain, at);
    state.income.camping = (state.income.camping || 0) + gain;
    state.camping.rep = (state.camping.rep || 0) + 2;
    addXp(Math.round(CAMPING.xp * 0.6), at);
    state.stats.campSales = (state.stats.campSales || 0) + 1;
    sfx('coin');
    burst(at, 'sparkle', 12);
    toast(`${g.name} repart ravi avec « ${b.name} » (+2 réputation)`, CRAFT_SOUVENIRS[g.craft].icon);
    return true;
}

// opts (tests) : { star: index dans STARS.who, regular: nom d'un ancien campeur, plain: ni l'un ni l'autre }
export function newGuest(t = now(), seed, opts = {}) {
    const c = state.camping;
    seed = seed ?? (Date.now() ^ (c.hosted * 7919) ^ Math.floor(Math.random() * 1e6)) >>> 0;
    const r = rng(seed);
    const used = [...c.guests, ...(c.res || []), ...(c.asks || [])].map(g => g.name);
    // un habitué qui revient, ou un campeur remarquable, ou un inconnu
    const olds = (c.past || []).filter(p => p.mood === 2 && !used.includes(p.name));
    const back = opts.regular ? olds.find(p => p.name === opts.regular) : !opts.plain && opts.star == null && olds.length && r() < REGULARS.chance ? olds[Math.floor(r() * olds.length)] : null;
    const starOk = !c.guests.some(g => g.star != null);
    const star = back ? null : opts.star != null ? opts.star : !opts.plain && starOk && r() < starChance() ? Math.floor(r() * STARS.who.length) : null;
    if (c.starBoost && star != null) c.starBoost = 0;
    const pid = back ? back.profile : star != null ? STARS.who[star].profile : Object.keys(PROFILES)[Math.floor(r() * Object.keys(PROFILES).length)];
    const woman = back ? !!back.woman : r() < 0.5;
    const stay = (CAMPING.stay[0] + r() * (CAMPING.stay[1] - CAMPING.stay[0])) * mult('stay') * (1 + resBonus('stay'));
    const taken = [];
    const wants = [];
    for (const k of PROFILES[pid].wants) {
        const id = pickWant(k, taken, r);
        if (id) {
            taken.push(id);
            const n = lotSize(pid);
            wants.push(star != null ? { item: id, done: false, q: STARS.q, n, sold: 0 } : { item: id, done: false, n, sold: 0 });
        }
    }
    const names = FIRST_NAMES.filter(n => !used.includes(n));
    const say = SAYINGS[pid];
    // 1.190 : Chalets des Terroirs — voyageurs venus des contrées ouvertes
    const worldPool = campUp('chalets')
        ? Object.entries(WORLD_ORIGINS)
              .filter(([k]) => landDone(k))
              .flatMap(([, list]) => list)
        : [];
    const origins = worldPool.length ? [...ORIGINS, ...worldPool, ...worldPool] : ORIGINS;
    const g = {
        look: back ? back.look : randomId(seed, { ...(woman ? { female: true } : { male: true }), season: season().id }),
        name: back ? back.name : names[Math.floor(r() * names.length)] || FIRST_NAMES[0],
        from: back ? back.from : origins[Math.floor(r() * origins.length)],
        profile: pid,
        woman,
        arrive: t,
        leave: t + stay,
        wants,
        say: star != null ? STARS.who[star].say : say[Math.floor(r() * say.length)],
    };
    if (star != null) g.star = star;
    // 1.190 : Souvenir artisanal optionnel (Gourmet, Couple, Artiste ou Remarquable)
    const craftPool = openCraftKinds();
    if (craftPool.length && (star != null || ['gourmet', 'couple', 'artist'].includes(pid))) {
        g.craft = craftPool[Math.floor(r() * craftPool.length)];
    }
    if (back) {
        c.visits = c.visits || {};
        g.visits = (c.visits[back.name] || 1) + 1;
        c.past = c.past.filter(p => p !== back);
    }
    c.guests.push(g);
    c.hosted++;
    if (view.started)
        toast(
            back ? `${g.name} revient au camping (${g.visits}e séjour)` : star != null ? `${g.name}, ${STARS.who[star].name.toLowerCase()}, arrive au camping !` : `${g.name} ${g.from} plante sa tente au camping`,
            ['ui', back || star != null ? 'star' : 'heart'],
        );
    return g;
}
export const guestTitle = g => (g.star != null ? STARS.who[g.star].name : g.visits > 1 ? `Habitué${g.woman ? 'e' : ''} · ${g.visits}e séjour` : PROFILES[g.profile].name);
// le prix au camping : ×2, les aménagements, le peintre, le poissonnier, l'événement du jour, un campeur remarquable
export const priceOf = (id, g) =>
    Math.round(
        ITEMS[id].sell *
            CAMPING.pay *
            mult('pay') *
            (1 + resBonus('pay')) *
            (inKind(id, 'fish') ? 1 + resBonus('fish') : 1) *
            (eventBoosts(id) ? EVENT_BONUS : 1) *
            (g && g.star != null ? STARS.pay : 1) *
            (1 + 0.06 * skill('hospitality')),
    );
export const wantQ = w => w.q || 0;
export const canSell = (g, i) => !!g.wants[i] && !g.wants[i].done && haveQ(g.wants[i].item, wantQ(g.wants[i])) >= 1;
// combien on peut lui vendre tout de suite (le lot, ou ce qu'on a en stock)
export const sellNow = (g, i) => (canSell(g, i) ? Math.min(wantLeft(g.wants[i]), haveQ(g.wants[i].item, wantQ(g.wants[i]))) : 0);
export function sellTo(gi, i, at) {
    const g = campGuests()[gi];
    if (!g || !canSell(g, i)) return false;
    const w = g.wants[i];
    const k = sellNow(g, i);
    takeQ(w.item, k, wantQ(w));
    w.sold = (w.sold || 0) + k;
    if (wantLeft(w) <= 0) w.done = true;
    const gain = priceOf(w.item, g) * k;
    earn(gain, at);
    state.income.camping = (state.income.camping || 0) + gain;
    checkRavi(g);
    state.stats.campSales = (state.stats.campSales || 0) + 1;
    sfx('coin');
    burst(at, 'sparkle', 8);
    return true;
}
// 1.190 : vendre toutes les envies disponibles d'un campeur en 1 clic
export const guestSellableCount = g => (g ? g.wants.filter((_, i) => canSell(g, i)).length : 0);
export function sellAllTo(gi, at) {
    const g = campGuests()[gi];
    if (!g) return 0;
    let sold = 0;
    for (let i = 0; i < g.wants.length; i++) {
        if (sellTo(gi, i, at)) sold++;
    }
    return sold;
}

// ---------------- 1.190 : Les Veillées au Feu de Camp ----------------
export const campfireWait = () => (campUp('brasero') ? CAMPFIRE_WAIT_FAST : CAMPFIRE_WAIT);
export const campfireLeft = () => (state.camping ? Math.max(0, (state.camping.fireAt || 0) + campfireWait() - now()) : 0);
export const campfireReady = () => !!state.camping && campfireLeft() === 0;
export function campfireOffer(theme) {
    if (!theme) return null;
    const craft = bestCraftFor(theme.craftKind);
    if (craft) return { type: 'craft', ...craft };
    const id = pool(theme.needKind).find(k => (state.inventory[k] || 0) > 0);
    return id ? { type: 'item', id, name: ITEMS[id].name } : null;
}
export const campfireCan = id => {
    const t = CAMPFIRE_THEMES.find(x => x.id === id);
    return !!t && campfireReady() && (state.inventory.wood || 0) >= t.wood && !!campfireOffer(t);
};
export function runCampfire(id, at) {
    const t = CAMPFIRE_THEMES.find(x => x.id === id);
    if (!t || !campfireCan(id)) return false;
    const c = state.camping;
    const offer = campfireOffer(t);
    state.inventory.wood -= t.wood;
    if (offer.type === 'craft') craftStockMap(offer.kind).stock[offer.id]--;
    else state.inventory[offer.id]--;
    const brMult = campUp('brasero') ? 1.25 : 1;
    const coupleVisit = !!(state.family && state.family.kids && state.family.kids.some(k => k.spouse));
    // Effets sur les campeurs présents
    if (t.stayAdd) {
        const add = Math.round(t.stayAdd * brMult);
        for (const g of c.guests) g.leave += add;
    }
    if (t.tipBoost) {
        for (const g of c.guests) g.fireTip = (g.fireTip || 0) + t.tipBoost * brMult;
    }
    if (t.starBoost) c.starBoost = Math.min(0.8, (c.starBoost || 0) + t.starBoost * brMult);
    // Amitié sur tous les résidents
    const frGain = Math.round(t.fr * brMult);
    for (const r of c.res || []) r.fr = (r.fr || 0) + frGain;
    // Réputation et XP
    const repGain = Math.round(t.rep * brMult) + (coupleVisit ? 2 : 0);
    c.rep = (c.rep || 0) + repGain;
    c.fireAt = now();
    c.fires = (c.fires || 0) + 1;
    state.stats.campfires = (state.stats.campfires || 0) + 1;
    addXp(Math.round(CAMPING.xp * 1.5 * brMult * (coupleVisit ? 1.25 : 1)), at);
    sfx('level');
    if (at) burst(at, 'sparkle', 22);
    toast(
        `Veillée « ${t.name} » réussie (+${repGain} réputation${coupleVisit ? ' · visite de vos jeunes mariés !' : ''})`,
        t.icon,
    );
    return true;
}

export const guestMood = g => {
    const n = g.wants.filter(w => w.done).length;
    return n === g.wants.length ? 2 : n > 0 || g.wants.some(w => w.sold > 0) ? 1 : 0; // 0 déçu, 1 content (un lot entamé suffit), 2 ravi
};
export const MOODS = ['Déçu', 'Content', 'Ravi'];
// eslint-disable-next-line no-var -- var : les imports circulaires (residents.js) appellent setLeaveHook avant cette ligne
var leaveHook;
export function setLeaveHook(f) {
    leaveHook = f;
}
// 1.104.4 : un campeur ravi demande parfois à rester, depuis sa tente (residents.js décide)
// eslint-disable-next-line no-var -- var : même raison que leaveHook
var raviHook;
export function setRaviHook(f) {
    raviHook = f;
}
function checkRavi(g) {
    if (g.asked || guestMood(g) !== 2) return;
    g.asked = true;
    if (raviHook) raviHook(g);
}
// stay : il range sa tente pour s'installer dans une cabane (pas de demande au portail)
export const leaveToStay = (g, at) => leave(g, at, true);
function leave(g, at, stay = false) {
    const mood = guestMood(g);
    const loyal = Math.min(REGULARS.tipMax, ((g.visits || 1) - 1) * REGULARS.tip);
    const tip = mood === 2 ? Math.round(wantsValue(g) * (tipRate() + loyal + (g.fireTip || 0) + (g.star != null ? STARS.tip : 0))) : 0;
    const c = state.camping;
    c.visits = c.visits || {};
    c.visits[g.name] = g.visits || 1;
    if (g.star == null) c.past.unshift({ name: g.name, look: g.look, from: g.from, profile: g.profile, woman: g.woman, mood });
    if (mood === 2 && leaveHook && !stay) leaveHook(g);
    c.past.length = Math.min(c.past.length, CAMPING.keep);
    c.guests = c.guests.filter(x => x !== g);
    if (tip) {
        earn(tip, at);
        state.income.camping = (state.income.camping || 0) + tip;
    }
    // 1.131 : la réputation du camping
    const t0 = campRepTier();
    c.rep = Math.max(0, (c.rep || 0) + CAMP_REP.gain[mood] + (mood === 2 && g.star != null ? CAMP_REP.star : 0));
    if (campRepTier() > t0 && view.started) toast(`Le bouche-à-oreille marche : voici un « ${campRepName()} » !`, ['ui', 'star']);
    addXp(CAMPING.xp * (mood === 2 ? 1 : mood === 1 ? 0.5 : 0.2) * (1 + resBonus('xp')) * (g.star != null && mood === 2 ? STARS.xp : 1), at);
    state.stats.campGuests = (state.stats.campGuests || 0) + 1;
    if (g.star != null && mood === 2) state.stats.campStars = (state.stats.campStars || 0) + 1;
    if ((g.visits || 1) > 1) state.stats.campRegulars = (state.stats.campRegulars || 0) + 1;
    if (mood === 2) state.stats.campHappy = (state.stats.campHappy || 0) + 1;
    if (view.started && !stay) toast(`${g.name} repart ${MOODS[mood].toLowerCase()}${tip ? ` · pourboire ${tip}` : ''}`, ['ui', 'coin']);
}
// ---- l'épicerie : une caisse qui se remplit hors ligne ----
export const tillCap = () => CAMPING.tillHours * mult('tillHours') * tillPerHour();
const tillPerHour = () =>
    ecoLvl() * CAMPING.tillRate * (state.camping ? state.camping.pitches : 0) * (1 + resBonus('till') + (campUp('terroirs') ? campRepTier() * CAMP_UPGRADES.terroirs.tillRep : 0));
export function tillTick() {
    const c = state.camping;
    if (!c || !c.up.shop) return;
    const dt = Math.max(0, now() - (c.tillAt || now())) / 3600000;
    c.tillAt = now();
    c.till = Math.min(tillCap(), (c.till || 0) + dt * tillPerHour());
}
export const tillAmount = () => (state.camping && state.camping.up.shop ? Math.floor(state.camping.till || 0) : 0);
export function collectTill(at) {
    const n = tillAmount();
    if (n <= 0) return false;
    state.camping.till = 0;
    earn(n, at);
    state.income.camping = (state.income.camping || 0) + n;
    sfx('coin');
    return true;
}
export function campTick() {
    const c = state.camping;
    if (!c) return false;
    let changed = false;
    for (const g of c.guests) checkRavi(g);
    for (const g of c.guests.slice()) if (now() >= g.leave) (leave(g, null), (changed = true));
    tillTick();
    if (view.started && !view.hidden && campFree() > 0 && now() >= c.next) {
        newGuest();
        const [a, b] = campGap();
        c.next = now() + a + Math.random() * (b - a);
        changed = true;
    }
    return changed;
}
export const campReady = () =>
    state.camping
        ? state.camping.guests.filter(g => g.wants.some((_, i) => canSell(g, i)) || canSellCraft(g)).length +
          (tillAmount() > 0 ? 1 : 0) +
          (campfireReady() && CAMPFIRE_THEMES.some(t => campfireCan(t.id)) ? 1 : 0)
        : 0;
