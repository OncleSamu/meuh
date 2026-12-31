// Le Comptoir (1.17 · Salon 2.0 en 1.191) : thés et cafés préparés à la main (mini-jeu bonus) ou via le Percolateur auto,
// formules Pause gourmande, thème du jour, décors actifs, paliers de service et Carnet des préférées récompensé.
import { CONF_LVL } from '../data/confiserie.js';
import { state, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { emit, toast, sfx, buzz, burst, float } from '../core/bus.js';
import { pickRand, fmt } from '../core/format.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { VILLAGERS } from '../data/village.js';
import { BALANCE } from '../data/progress.js';
import {
    BREW,
    CLIENT,
    BREW_COOLDOWN,
    SALON,
    DECORS,
    DECOR_COST,
    DECOR_PATIENCE,
    DECOR_FX,
    FAVORITE,
    CARTE,
    SALON_THEMES,
    TREAT_POOL,
    TREAT_MULT,
    HAND_PAY_MULT,
    SALON_DAILY_TIERS,
    FAV_MILESTONES,
    AUTO_BREW,
} from '../data/counter.js';
import { heartsOf, addFriendship } from './village.js';
import { presentVillagers, hasCost, payCost } from './home.js';
import { recipeUnlocked, canCook, missingFor, hasMachine, newMachine } from './workshop.js';
import { takeIngredients, takeIngredientsFull, giveIngredients } from './genetics.js';
import { addQuality, clampAllQuality, qual, qCount } from './farm.js';
import { rollYield, addXp, earn, speedMult } from './player.js';
import { addRenom } from './renom.js';
import { addMastery } from './mastery.js';
import { collect } from './book.js';
import { eventProgress } from './events.js';
import { rollRare, barnBlocked } from './barn.js';
import { sellPrice, reservedQty } from './market.js';
import { isLocked } from './stall.js';
import { mExtraYield } from './buildings.js';
import { domStepSum } from './estate.js';
import { talentFx } from './friends.js';
import { epicerieOpen, epicerieOf, epicerieStock, takeEpicerieUnitsForUse } from './epicerie.js';
import { salonPatBonus } from './patisserie.js';
import { scentMult } from './lantern.js';

const DAY = 86400000;
// le jour du téléphone (minuit à l'heure locale)
const dayNum = () => Math.floor((now() - new Date(now()).getTimezoneOffset() * 60000) / DAY);
export const counterRecipes = () => Object.values(RECIPES).filter(r => r.machine === 'counter');
export const counterOwned = () => hasMachine('counter');

export function ensureCounter() {
    const C = (state.counter = state.counter || {});
    C.lvl = C.lvl || 0;
    C.decor = C.decor || {};
    C.seats = Array.isArray(C.seats) ? C.seats : [];
    C.next = C.next || 0;
    C.last = C.last || 0;
    C.day = C.day || 0;
    C.served = C.served || 0;
    C.tips = C.tips || 0;
    C.total = C.total || 0;
    // 1.191 : file du Percolateur auto, jauge de service du jour et paliers du Carnet
    C.queue = Array.isArray(C.queue) ? C.queue : [];
    C.out = C.out && typeof C.out === 'object' ? C.out : {};
    C.outq = C.outq && typeof C.outq === 'object' ? C.outq : {};
    C.prog = C.prog || 0;
    C.servicePts = C.servicePts || 0;
    C.dailyClaimed = C.dailyClaimed && typeof C.dailyClaimed === 'object' ? C.dailyClaimed : {};
    C.favClaimed = C.favClaimed && typeof C.favClaimed === 'object' ? C.favClaimed : {};
    return C;
}

// Anciennes sauvegardes : le salon de thé et la brûlerie deviennent le comptoir ; rien ne se perd
export function migrateCounter() {
    ensureCounter();
    const old = state.machines.filter(m => m.type === 'teahouse' || m.type === 'roastery');
    if (!old.length) return;
    old.forEach(m => {
        for (const [id, n] of Object.entries(m.out || {})) if (n) state.inventory[id] = (state.inventory[id] || 0) + n * (RECIPES[id].outQty || 1);
        for (const id of m.queue || []) if (RECIPES[id]) state.inventory[id] = (state.inventory[id] || 0) + 1;
    });
    const had = state.machines.some(m => m.type === 'counter');
    state.machines = state.machines.filter(m => m.type !== 'teahouse' && m.type !== 'roastery');
    if (!had) state.machines.push(newMachine('counter'));
}

// ---------------- le salon ----------------
export const salonLvl = () => ensureCounter().lvl;
export const salonDef = () => ({ ...SALON[salonLvl()], seats: SALON[salonLvl()].seats + domStepSum('annex', 'seat') });
export const salonNext = () => SALON[salonLvl() + 1] || null;
export const decorCount = () => Object.values(ensureCounter().decor).filter(Boolean).length;
// 1.75.2 : chacun des cinq décors compte (ils s'arrêtaient à trois)
export const patienceMax = () => CLIENT.patience * (1 + DECOR_PATIENCE * decorCount());
export const salonDailyMax = () => CLIENT.daily(salonLvl()) + (ensureCounter().decor.sign ? DECOR_FX.sign.dailyAdd : 0);
export const salonEvery = () => Math.round(salonDef().every * (ensureCounter().decor.sign ? DECOR_FX.sign.speedMult : 1));
export const salonTipMax = () => CLIENT.tipMax + salonLvl() * 2;
export const salonStandingMult = () => 1 + 0.25 * salonLvl() + Math.max(0, state.level - 33) * 0.025;
export const carteMax = () => (salonLvl() >= 2 ? CARTE.maxUp : CARTE.max);

export const dailyLeft = () => {
    const C = ensureCounter();
    return Math.max(0, salonDailyMax() - (C.day === dayNum() ? C.served : 0));
};
function rollDay() {
    const C = ensureCounter(),
        d = dayNum();
    if (C.day !== d) {
        C.day = d;
        C.served = 0;
        C.tips = 0;
        C.servicePts = 0;
        C.dailyClaimed = {};
    }
}

// 1.191 : thème quotidien du salon
export const salonTheme = () => SALON_THEMES[((dayNum() % SALON_THEMES.length) + SALON_THEMES.length) % SALON_THEMES.length];
export function drinkCategory(id) {
    if (BREW[id] && BREW[id].st.some(x => x[0] === 'grind')) return 'coffee';
    if (RECIPES[id] && RECIPES[id].ing && RECIPES[id].ing.tea > 0) return 'tea';
    return 'other';
}
export const isWorldDrink = id => !!(ITEMS[id] && (ITEMS[id].island || ITEMS[id].oasis || ITEMS[id].nord || ITEMS[id].asie));
export function themeBoostsDrink(id, theme = salonTheme()) {
    if (!theme || !id) return false;
    return theme.id === 'world' ? isWorldDrink(id) : drinkCategory(id) === theme.id;
}

export function salonCanUp() {
    const n = salonNext();
    return !!n && counterOwned() && hasCost(n.cost);
}
export function upgradeSalon() {
    const n = salonNext();
    if (!n || !hasCost(n.cost)) return false;
    payCost(n.cost);
    ensureCounter().lvl++;
    sfx('level');
    toast(`Le salon s’agrandit : ${salonDef().seats} places`, ['machine', 'counter']);
    return true;
}
export function buyDecor(id) {
    const C = ensureCounter();
    if (!DECORS[id] || C.decor[id] || state.money < DECOR_COST[id]) return false;
    payCost({ coins: DECOR_COST[id] });
    C.decor[id] = true;
    sfx('level');
    toast(`${DECORS[id]} : ${DECOR_FX[id] ? DECOR_FX[id].label : 'les clients attendront plus longtemps'}`, ['machine', 'counter']);
    return true;
}

// ---------------- 1.191 : Percolateur / Infuseur automatique ----------------
export const autoBrewSlots = () => AUTO_BREW.baseSlots + salonLvl();
export const autoBrewTime = id => {
    const r = RECIPES[id];
    return r ? Math.max(AUTO_BREW.minSec, Math.round((r.time * AUTO_BREW.timeScale) / speedMult())) : 30;
};
export const autoBrewOutCount = () => Object.values(ensureCounter().out).reduce((a, b) => a + b, 0);
export const autoBrewPct = () => {
    const C = ensureCounter();
    if (!C.queue.length) return 0;
    return Math.min(1, (C.prog || 0) / autoBrewTime(C.queue[0].id));
};
export const autoBrewLeft = () => {
    const C = ensureCounter();
    if (!C.queue.length) return 0;
    return Math.max(0, Math.ceil(autoBrewTime(C.queue[0].id) - (C.prog || 0)));
};
export function autoBrewQueue(id, at) {
    const C = ensureCounter();
    const r = RECIPES[id];
    if (!counterOwned() || !r || r.machine !== 'counter' || !recipeUnlocked(id)) return false;
    if (C.queue.length >= autoBrewSlots()) {
        if (view.started) toast('La file d’infusion est pleine', ['machine', 'counter']);
        sfx('error');
        return false;
    }
    if (!canCook(id)) {
        if (view.started) toast(`Il manque ${missingFor(id).join(', ')}`, ['item', id]);
        sfx('error');
        return false;
    }
    const { q, takes } = takeIngredientsFull(id);
    clampAllQuality();
    if (!C.queue.length) C.prog = 0;
    C.queue.push({ id, q: q || 0, ...(takes.length ? { takes } : {}) });
    sfx('machine');
    if (at) float(at, ['En infusion'], '', -18);
    return true;
}
export function autoBrewCancel(k) {
    const C = ensureCounter();
    if (k < 1 || !C.queue[k]) return false;
    const job = C.queue.splice(k, 1)[0];
    const r = RECIPES[job.id];
    if (r) giveIngredients(job.id, job.takes || []);
    sfx('click');
    if (view.started) toast(`${ITEMS[job.id].name} retiré de la file, ingrédients rendus`, ['item', job.id]);
    return true;
}
export function autoBrewCarte(at) {
    const carte = counterCarte();
    if (!carte.length) return 0;
    let n = 0;
    for (const id of carte) {
        if (ensureCounter().queue.length >= autoBrewSlots()) break;
        if (canCook(id) && autoBrewQueue(id, at)) n++;
    }
    if (n && view.started) toast(`${n} boisson${n > 1 ? 's' : ''} de la carte lancée${n > 1 ? 's' : ''} en infusion`, ['machine', 'counter']);
    return n;
}
function autoBrewAdvance(dt) {
    const C = ensureCounter();
    if (!C.queue.length || !(dt > 0)) return 0;
    let done = 0;
    for (let guard = 0; C.queue.length && dt > 1e-9 && guard < 200; guard++) {
        const job = C.queue[0];
        const need = Math.max(0, autoBrewTime(job.id) - (C.prog || 0));
        const step = Math.min(dt, need);
        C.prog = (C.prog || 0) + step;
        dt -= step;
        if (C.prog >= autoBrewTime(job.id) - 1e-9) {
            C.queue.shift();
            C.prog = 0;
            const n = 1 + (Math.random() < 0.04 * skill('doubleBatch') ? 1 : 0);
            C.out[job.id] = (C.out[job.id] || 0) + n;
            if (job.q) {
                const key = ['s', 's', 'g', 'p', 'd'][job.q];
                C.outq[job.id] = C.outq[job.id] || {};
                C.outq[job.id][key] = (C.outq[job.id][key] || 0) + n;
            }
            done++;
        }
    }
    if (!C.queue.length) C.prog = 0;
    return done;
}
// 1.265 : dans combien de secondes une boisson en file sera prête (null : elle n'est pas en file)
export function autoBrewEta(id) {
    const C = ensureCounter();
    let t = -(C.prog || 0);
    for (const job of C.queue) {
        t += autoBrewTime(job.id);
        if (job.id === id) return Math.max(0, Math.ceil(t));
    }
    return null;
}
// remplir la file d'une même boisson (appui long)
export function autoBrewFill(id, at) {
    let n = 0;
    while (ensureCounter().queue.length < autoBrewSlots() && canCook(id) && autoBrewQueue(id, at)) n++;
    if (n > 1 && view.started) toast(`${ITEMS[id].name} : ${n} en infusion`, ['item', id]);
    return n;
}
export function autoBrewCollect(at) {
    const C = ensureCounter();
    if (!autoBrewOutCount()) return 0;
    if (barnBlocked()) return 0;
    let total = 0,
        xp = 0;
    for (const [id, n] of Object.entries(C.out)) {
        if (!n) continue;
        const r = RECIPES[id];
        const qty = n + mExtraYield('counter') * n;
        state.inventory[id] = (state.inventory[id] || 0) + qty;
        const oq = C.outq && C.outq[id];
        if (oq) {
            for (const [tier, f] of [
                [4, 'd'],
                [3, 'p'],
                [2, 'g'],
                [1, 's'],
            ]) {
                if (oq[f] > 0) addQuality(id, tier, Math.min(qty, oq[f]));
            }
            delete C.outq[id];
        }
        state.stats.crafted += qty;
        state.stats.drinks = (state.stats.drinks || 0) + qty;
        collect('k_' + id);
        addMastery(id, qty);
        eventProgress('craft', id, qty);
        xp += (r ? r.xp : 10) * n;
        total += qty;
    }
    C.out = {};
    if (xp) addXp(xp, at);
    rollRare(BALANCE.rareDrop, at);
    sfx('harvest');
    if (at) burst(at, 'sparkle', 10);
    if (view.started) toast(`${total} boisson${total > 1 ? 's' : ''} récupérée${total > 1 ? 's' : ''} au comptoir`, ['machine', 'counter']);
    return total;
}

// ---------------- les clients & Pause gourmande ----------------
// ce qu'un client peut commander : une boisson que vous savez faire (et pas hors de portée)
function orderable() {
    return counterRecipes().filter(r => recipeUnlocked(r.id));
}
function pickDrink(vid) {
    const list = orderable();
    if (!list.length) return null;
    // 1.118 : la carte du salon : les clients y commandent surtout
    const carte = counterCarte().filter(id => list.some(r => r.id === id));
    if (carte.length && Math.random() < CARTE.share) {
        if (FAVORITE[vid] && carte.includes(FAVORITE[vid]) && Math.random() < 0.6) return FAVORITE[vid];
        return carte[Math.floor(Math.random() * carte.length)];
    }
    const fav = FAVORITE[vid];
    if (fav && list.some(r => r.id === fav) && Math.random() < 0.35) return fav;
    // 1.191 : favorise un peu le thème du jour
    const themed = list.filter(r => themeBoostsDrink(r.id));
    if (themed.length && Math.random() < 0.4) return themed[Math.floor(Math.random() * themed.length)].id;
    // plutôt des boissons que l'on peut préparer ou avoir en stock
    const easy = list.filter(r => canCook(r.id) || state.inventory[r.id] > 0);
    const pool = easy.length && Math.random() < 0.7 ? easy : list;
    return pool[Math.floor(Math.random() * pool.length)].id;
}
function pickTreat() {
    const C = ensureCounter();
    const chance = 0.35 + (C.decor.garland ? DECOR_FX.garland.treatChance : 0);
    if (Math.random() >= chance) return null;
    if (state.level >= CONF_LVL && Math.random() < 0.3) return 'confiserie';
    const open = TREAT_POOL.filter(id => ITEMS[id] && (!RECIPES[id] || recipeUnlocked(id)));
    if (!open.length) return null;
    const inStock = open.filter(id => (state.inventory[id] || 0) > 0);
    return pickRand(inStock.length && Math.random() < 0.65 ? inStock : open);
}
export function seatTreatHave(s) {
    if (!s || !s.treat) return null;
    if (s.treat === 'confiserie') {
        const st = (state.confiserie && state.confiserie.stock) || {};
        const defs = (state.confiserie && state.confiserie.creations) || {};
        const id = Object.keys(st).find(k => (st[k] || 0) > 0 && defs[k]);
        return id ? { kind: 'confiserie', id, name: defs[id].name, value: defs[id].value || 180 } : null;
    }
    return ITEMS[s.treat] && (state.inventory[s.treat] || 0) > 0
        ? { kind: 'item', id: s.treat, name: ITEMS[s.treat].name, value: sellPrice(s.treat) }
        : null;
}
function consumeTreat(t) {
    if (!t) return false;
    if (t.kind === 'confiserie') {
        if (!state.confiserie || !state.confiserie.stock || !(state.confiserie.stock[t.id] > 0)) return false;
        state.confiserie.stock[t.id]--;
        return true;
    }
    if (!((state.inventory[t.id] || 0) > 0)) return false;
    state.inventory[t.id]--;
    return true;
}

// 1.265 : chaque client garde sa place dans la salle, même quand un autre s'en va
const freeSpot = () => {
    const taken = ensureCounter().seats.map(s => s.pos);
    let k = 0;
    while (taken.includes(k)) k++;
    return k;
};
function newClient() {
    const C = ensureCounter();
    const here = C.seats.map(s => s.vid);
    const cands = presentVillagers().filter(v => !here.includes(v));
    if (!cands.length) return false;
    // 1.118 : un habitué dont la boisson préférée est à la carte vient plus volontiers
    const carte = counterCarte();
    const fans = cands.filter(v => FAVORITE[v] && carte.includes(FAVORITE[v]));
    const vid = fans.length && Math.random() < CARTE.fans ? fans[Math.floor(Math.random() * fans.length)] : cands[Math.floor(Math.random() * cands.length)];
    const drink = pickDrink(vid);
    if (!drink) return false;
    const seat = { vid, drink, left: patienceMax(), pos: freeSpot() };
    const treat = pickTreat();
    if (treat) seat.treat = treat;
    C.seats.push(seat);
    return true;
}
// appelé chaque seconde par la boucle du jeu : les clients n'arrivent et ne s'impatientent que si le salon est à l'écran
export function counterTick(dt = 1) {
    if (!counterOwned() || !view.started) return false;
    const C = ensureCounter();
    rollDay();
    let changed = autoBrewAdvance(dt) > 0;
    // 1.43 : les clients arrivent dès que le jeu est ouvert ; ils ne s'impatientent que si le salon est à l'écran
    const here = viewOpen();
    if (view.hidden) return changed;
    const keep = [];
    for (const s of C.seats) {
        if (!here) {
            keep.push(s);
            continue;
        }
        s.left -= dt;
        if (s.left <= 0) {
            changed = true;
            toast(`${VILLAGERS[s.vid].name} est reparti sans sa boisson`, ['villager', s.vid]);
            addFriendshipMiss(s.vid);
        } else keep.push(s);
    }
    C.seats = keep;
    C.next -= dt;
    if (C.next <= 0) {
        C.next = salonEvery() * (0.8 + Math.random() * 0.4);
        if (C.seats.length < salonDef().seats && dailyLeft() > C.seats.length && newClient()) {
            changed = true;
            if (!here) toast(`${VILLAGERS[C.seats[C.seats.length - 1].vid].name} attend au comptoir`, ['machine', 'counter']);
        }
    }
    return changed;
}
// un client déçu ne retire rien : il revient plus tard
const addFriendshipMiss = () => {};
// 1.265 : ils patientent aussi pendant une préparation à la main, et quand vous êtes aux Recettes, à la Table ou au Bâtiment
const viewOpen = () => view.tab === 'machines' && view.sub === 'counter' && view.salon !== false && !view.brewing && !view.hidden;
export function counterSeats() {
    const seats = ensureCounter().seats;
    for (const s of seats) if (!(s.pos >= 0)) s.pos = freeSpot();
    return seats;
}
// 1.43 : pourboire ×1,1 par boisson parfaite d'affilée après la première (×1,5 au plus)
export const streakMult = () => 1 + 0.1 * Math.min(5, Math.max(0, (ensureCounter().streak || 0) - 1));
export const counterWaiting = () =>
    counterOwned() ? ensureCounter().seats.length + (autoBrewOutCount() > 0 ? 1 : 0) + salonDailyClaimableCount() + favMilestoneClaimableCount() : 0;

// ---------------- la préparation manuelle (bonus barista) ----------------
export const counterCooldown = () => Math.max(0, ensureCounter().last + BREW_COOLDOWN * 1000 - now());
export function counterCanBrew(id) {
    const r = RECIPES[id];
    return !!r && r.machine === 'counter' && counterOwned() && recipeUnlocked(id) && canCook(id) && counterCooldown() === 0;
}
// 1 à 3 étoiles : étoiles = niveau de qualité (1 normal, 2 argent, 3 or)
export function counterStart(id) {
    if (!counterCanBrew(id)) {
        if (counterCooldown() > 0) toast('Laissez le comptoir se reposer un instant', ['ui', 'clock']);
        else if (!canCook(id)) toast(`Il manque ${missingFor(id).join(', ')}`, ['item', id]);
        sfx('error');
        return false;
    }
    return true;
}
// le mini-jeu est fini : stars 1 à 3 ; vid = le villageois à servir (ou rien : la boisson va au stock)
export function counterFinish(id, stars, vid, at) {
    const C = ensureCounter();
    if (!canCook(id)) return null;
    // les ingrédients ne sont payés qu'à la fin : quitter en route ne coûte rien
    const job = { id, q: takeIngredients(id) };
    clampAllQuality();
    C.last = now();
    const r = RECIPES[id];
    stars = Math.max(1, Math.min(3, stars | 0));
    const tier = Math.max(stars - 1, job.q || 0);
    const seat = C.seats.findIndex(x => x.vid === vid);
    const s = seat >= 0 ? C.seats[seat] : null;
    const qty = s ? 1 : Math.max(1, Math.round(rollYield() * (r.outQty || 1) + mExtraYield('counter')));
    state.stats.crafted += qty;
    collect('k_' + id);
    addMastery(id, qty);
    eventProgress('craft', id, qty);
    state.stats.drinks = (state.stats.drinks || 0) + qty;
    addXp(r.xp * Math.max(1, stars - 0), at);
    if (stars === 3) state.stats.perfectDrinks = (state.stats.perfectDrinks || 0) + 1;
    // 1.43 : la série de boissons parfaites (elle fait monter les pourboires)
    C.streak = stars === 3 ? (C.streak || 0) + 1 : 0;
    C.bestStreak = Math.max(C.bestStreak || 0, C.streak);
    rollRare(BALANCE.rareDrop * 1.5, at);
    if (s && s.drink === id) {
        serve(seat, id, tier, stars, at, { hand: true, withTreat: !!seatTreatHave(s) });
    } else {
        state.inventory[id] = (state.inventory[id] || 0) + qty;
        if (tier) addQuality(id, tier, qty);
        float(at, [`+${qty}`, ['item', id]], '', -20);
    }
    sfx('harvest');
    buzz(12);
    burst(at, 'sparkle', 8);
    return { stars, qty };
}

// Prix estimé d'un service au salon (pour affichage et paiement identiques)
export function counterQuote(s, { tier = 0, hand = false, withTreat = false } = {}) {
    if (!s || !ITEMS[s.drink]) return 0;
    const C = ensureCounter();
    const hearts = heartsOf(s.vid);
    const base = sellPrice(s.drink);
    const sp = counterSpice();
    const spMult = sp ? 1 + counterSpiceBonus(sp) : 1;
    const th = salonTheme();
    const themeMult = themeBoostsDrink(s.drink, th) ? th.mult : 1;
    const plantMult = C.decor.plant && drinkCategory(s.drink) !== 'coffee' ? 1 + DECOR_FX.plant.teaPay : 1;
    const treatObj = withTreat ? seatTreatHave(s) : null;
    const treatAdd = treatObj ? treatObj.value : 0;
    const patRaw = salonPatBonus();
    const patMult = treatObj ? patRaw : 1 + (patRaw - 1) * 0.4;
    return Math.round(
        (base + treatAdd) *
            CLIENT.premium *
            salonStandingMult() *
            CLIENT.star[Math.min(4, Math.max(0, tier))] *
            (1 + CLIENT.heart * hearts) *
            (1 + talentFx('counter')) *
            (counterCarte().includes(s.drink) ? 1 + CARTE.pay : 1) *
            themeMult *
            plantMult *
            (hand ? HAND_PAY_MULT : 1) *
            (treatObj ? TREAT_MULT : 1) *
            (1 + 0.06 * skill('hospitality')) *
            spMult *
            patMult,
    );
}

// servir un client avec une boisson déjà en stock (la meilleure qualité d'abord)
export function counterServe(seat, at, withTreat = false) {
    const C = ensureCounter(),
        s = C.seats[seat];
    if (!s) return false;
    // 1.265 : la boisson attend au percolateur : on la récupère, puis on la sert
    if (!(state.inventory[s.drink] > 0) && C.out[s.drink] > 0) autoBrewCollect(at);
    if (!(state.inventory[s.drink] > 0)) return false;
    const q = qual(s.drink);
    let tier = 0;
    for (const [r, f] of [
        [4, 'd'],
        [3, 'p'],
        [2, 'g'],
        [1, 's'],
    ])
        if (q[f] > 0) {
            q[f]--;
            tier = r;
            break;
        }
    state.inventory[s.drink]--;
    serve(seat, s.drink, tier, Math.min(3, tier + 1), at, { hand: false, withTreat });
    return true;
}

// ce qu'on peut servir à un client : le stock, et ce que le percolateur a fini
export const counterDrinkHave = id => (state.inventory[id] || 0) + (ensureCounter().out[id] || 0);
// 1.265 : « Tout servir » laisse les produits verrouillés et ceux gardés pour une commande ou un plan
const spareQty = id => (isLocked(id) ? 0 : Math.max(0, (state.inventory[id] || 0) - reservedQty(id)));
function servableSeats() {
    const C = ensureCounter();
    const left = {};
    return counterSeats().filter(s => {
        if (left[s.drink] === undefined) left[s.drink] = isLocked(s.drink) ? 0 : spareQty(s.drink) + (C.out[s.drink] || 0);
        return left[s.drink]-- > 0;
    });
}
export const counterServableCount = () => servableSeats().length;
export function counterServeAll(at) {
    const C = ensureCounter();
    let n = 0;
    for (const s of servableSeats()) {
        const t = seatTreatHave(s);
        const treat = !!t && (t.kind !== 'item' || spareQty(t.id) > 0);
        if (counterServe(C.seats.indexOf(s), at, treat)) n++;
    }
    if (n > 1 && view.started) toast(`${n} clients servis au salon`, ['machine', 'counter']);
    return n;
}
// 1.265 : les boissons attendues au salon, qui ne sont ni en stock ni en file, et qu'on peut infuser
export function counterToInfuse() {
    const C = ensureCounter();
    const left = {};
    return counterSeats()
        .map(s => s.drink)
        .filter(id => {
            if (left[id] === undefined) left[id] = counterDrinkHave(id) + C.queue.filter(j => j.id === id).length;
            return left[id]-- <= 0 && recipeUnlocked(id) && canCook(id);
        })
        .slice(0, Math.max(0, autoBrewSlots() - C.queue.length));
}
export function counterInfuseWanted(at) {
    let n = 0;
    for (const id of counterToInfuse()) if (canCook(id) && autoBrewQueue(id, at)) n++;
    return n;
}

function serve(seat, id, tier, stars, at, { hand = false, withTreat = false } = {}) {
    const C = ensureCounter();
    rollDay();
    const s = C.seats[seat];
    if (!s) return;
    const treatObj = withTreat ? seatTreatHave(s) : null;
    const sp = counterSpice();
    const price = counterQuote(s, { tier, hand, withTreat: !!treatObj });
    if (treatObj) consumeTreat(treatObj);
    earn(price, at);
    state.income.counter = (state.income.counter || 0) + price;
    let tip = 0;
    if (stars === 3 && C.tips < salonTipMax()) {
        const lampMult = C.decor.lamp ? 1 + DECOR_FX.lamp.tipMult : 1;
        tip = Math.max(1, Math.round(price * CLIENT.tipRate * streakMult() * lampMult * scentMult('gourmand') * (hand ? 2 : 1)));
        C.tips++;
        earn(tip, at);
        state.income.counter += tip;
    }
    const fav = FAVORITE[s.vid] === id;
    // 1.76 : le carnet du salon retient les boissons préférées découvertes
    if (fav) (C.favs = C.favs || {})[s.vid] = true;
    const rugBonus = C.decor.rug ? DECOR_FX.rug.friendAdd : 0;
    addFriendship(s.vid, (stars === 3 ? 4 : stars === 2 ? 3 : 2) + (fav ? 3 : 0) + (sp ? 2 : 0) + (treatObj ? 3 : 0) + rugBonus, at);
    if (sp) {
        sp.left--;
        if (sp.left <= 0) C.spice = null;
    }
    C.seats.splice(seat, 1);
    C.served++;
    C.servicePts = (C.servicePts || 0) + (treatObj ? 2 : 1);
    C.total++;
    state.stats.clients = (state.stats.clients || 0) + 1;
    toast(
        `${VILLAGERS[s.vid].name} paie ${fmt(price)}${tip ? ` + ${fmt(tip)} de pourboire` : ''}${treatObj ? ' · pause gourmande' : ''}${hand ? ' · à la main' : ''}${fav ? ' (sa préférée !)' : ''}${sp ? ' · assaisonné' : ''}`,
        ['villager', s.vid],
    );
    emit('counterServed', { seat });
}

// ---------------- 1.191 : Jauge de Service du jour & Carnet des préférées ----------------
export const salonServicePts = () => {
    const C = ensureCounter();
    rollDay();
    return C.servicePts || 0;
};
export const salonDailyClaimed = idx => {
    const C = ensureCounter();
    rollDay();
    return !!(C.dailyClaimed && C.dailyClaimed[idx]);
};
export const salonDailyClaimable = idx => {
    const t = SALON_DAILY_TIERS[idx];
    return !!t && salonServicePts() >= t.pts && !salonDailyClaimed(idx);
};
export const salonDailyClaimableCount = () => SALON_DAILY_TIERS.filter((_, idx) => salonDailyClaimable(idx)).length;
export function claimSalonDaily(idx, at) {
    const t = SALON_DAILY_TIERS[idx];
    if (!t || !salonDailyClaimable(idx)) return false;
    const C = ensureCounter();
    C.dailyClaimed[idx] = 1;
    const coins = Math.round(t.coins * salonStandingMult());
    earn(coins, at);
    state.income.counter = (state.income.counter || 0) + coins;
    if (t.xp) addXp(t.xp, at);
    if (t.renom) addRenom(t.renom, `salon : ${t.name.toLowerCase()}`);
    let giftTxt = '';
    if (t.gift) {
        const pool = t.gift.filter(id => ITEMS[id]);
        if (pool.length) {
            const it = pickRand(pool);
            state.inventory[it] = (state.inventory[it] || 0) + 2;
            giftTxt = ` + 2 ${ITEMS[it].name.toLowerCase()}`;
        }
    }
    sfx('level');
    if (at) burst(at, 'sparkle', 18);
    toast(`Palier « ${t.name} » réclamé !${giftTxt}`, ['ui', 'trophy']);
    return true;
}

export const favDiscoveredCount = () => Object.keys(ensureCounter().favs || {}).filter(v => FAVORITE[v]).length;
export const favMilestoneClaimed = n => !!(ensureCounter().favClaimed && ensureCounter().favClaimed[n]);
export const favMilestoneClaimable = n => {
    const m = FAV_MILESTONES.find(x => x.n === n);
    return !!m && favDiscoveredCount() >= m.n && !favMilestoneClaimed(m.n);
};
export const favMilestoneClaimableCount = () => FAV_MILESTONES.filter(m => favMilestoneClaimable(m.n)).length;
export function claimFavMilestone(n, at) {
    const m = FAV_MILESTONES.find(x => x.n === n);
    if (!m || !favMilestoneClaimable(n)) return false;
    const C = ensureCounter();
    C.favClaimed[m.n] = 1;
    earn(m.coins, at);
    if (m.renom) addRenom(m.renom, `carnet du salon : ${m.name.toLowerCase()}`);
    let extra = '';
    if (m.ruban) {
        state.prestige = state.prestige || { rubans: 0 };
        state.prestige.rubans = (state.prestige.rubans || 0) + m.ruban;
        extra = ' + 1 ruban de Prestige !';
    }
    sfx('level');
    if (at) burst(at, 'sparkle', 24);
    toast(`Carnet du salon : « ${m.name} » réclamé${extra}`, ['ui', 'trophy']);
    return true;
}

// 1.189 : assaisonnement au comptoir (consomme 1 pot d'Épicerie fine pour 5 services parfumés)
export const counterSpice = () => {
    const s = ensureCounter().spice;
    return s && s.left > 0 ? s : null;
};
export const counterSpiceBonus = (s = counterSpice()) => (!s ? 0 : 0.2 + 0.05 * (s.stars || 1) + (s.cuvee ? 0.05 : 0));
export function setCounterSpice(eid) {
    if (!epicerieOpen()) return null;
    const ep = epicerieOf(eid);
    if (!ep || epicerieStock(eid) < 1) return null;
    if (!takeEpicerieUnitsForUse(eid, 1)) return null;
    const C = ensureCounter();
    C.spice = { eid, name: ep.name, kind: ep.kind, stars: ep.stars || 1, cuvee: !!ep.cuvee, left: 5 };
    sfx('pop');
    if (view.started) toast(`Comptoir assaisonné : ${ep.name} (5 services parfumés)`, ['ui', 'epicerie']);
    emit('changed', 'counter');
    return C.spice;
}
export function counterSendAway(seat) {
    const C = ensureCounter();
    if (!C.seats[seat]) return false;
    C.seats.splice(seat, 1);
    return true;
}
export const counterStars = r => {
    const o = qual(r);
    return qCount(o, 2) > 0 ? 3 : o.s > 0 ? 2 : 1;
};

export const counterFavorite = vid => FAVORITE[vid];

// ---------------- 1.118 : la carte du salon et les clients du retour ----------------
// la carte : quatre boissons au plus (six dès le salon niveau 3)
export const counterCarte = () => (state.counter && Array.isArray(state.counter.carte) ? state.counter.carte : []);
export function toggleCarte(id) {
    const C = ensureCounter();
    const r = RECIPES[id];
    if (!r || r.machine !== 'counter' || !recipeUnlocked(id)) return false;
    C.carte = counterCarte().slice();
    if (C.carte.includes(id)) C.carte = C.carte.filter(x => x !== id);
    else if (C.carte.length < carteMax()) C.carte.push(id);
    else return false;
    return true;
}
// pendant l'absence, la file du percolateur avance et des clients s'installent (trois au plus)
export function counterOffline(sec) {
    if (!counterOwned() || !(sec > 0)) return 0;
    const C = ensureCounter();
    rollDay();
    autoBrewAdvance(sec);
    let n = Math.min(CARTE.away, Math.floor(sec / salonEvery()));
    let got = 0;
    while (n-- > 0 && C.seats.length < salonDef().seats && dailyLeft() > C.seats.length && newClient()) got++;
    return got;
}
