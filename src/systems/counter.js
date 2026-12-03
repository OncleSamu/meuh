// Le Comptoir (1.17) : thés et cafés préparés à la main (mini-jeu), stock pour les commandes, le train et les quêtes,
// et un salon où les villageois viennent commander. Les produits gardent leurs identifiants.
import { state, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { emit, toast, sfx, buzz, burst, float } from '../core/bus.js';
import { RECIPES } from '../data/machines.js';
import { VILLAGERS } from '../data/village.js';
import { BALANCE } from '../data/progress.js';
import { CLIENT, BREW_COOLDOWN, SALON, DECORS, DECOR_COST, DECOR_PATIENCE, FAVORITE, CARTE } from '../data/counter.js';
import { heartsOf, addFriendship } from './village.js';
import { presentVillagers, hasCost, payCost } from './home.js';
import { recipeUnlocked, canCook, missingFor, hasMachine, newMachine } from './workshop.js';
import { takeIngredients } from './genetics.js';
import { addQuality, clampAllQuality, qual, qCount } from './farm.js';
import { rollYield, addXp, earn } from './player.js';
import { addMastery } from './mastery.js';
import { collect } from './book.js';
import { eventProgress } from './events.js';
import { rollRare } from './barn.js';
import { sellPrice } from './market.js';
import { mExtraYield } from './buildings.js';
import { domStepSum } from './estate.js';
import { talentFx } from './friends.js';
import { epicerieOpen, epicerieOf, epicerieStock, takeEpicerieUnitsForUse } from './epicerie.js';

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
export const dailyLeft = () => {
    const C = ensureCounter();
    return Math.max(0, CLIENT.daily(C.lvl) - (C.day === dayNum() ? C.served : 0));
};
function rollDay() {
    const C = ensureCounter(),
        d = dayNum();
    if (C.day !== d) {
        C.day = d;
        C.served = 0;
        C.tips = 0;
    }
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
    toast(`${DECORS[id]} : les clients attendront plus longtemps`, ['machine', 'counter']);
    return true;
}

// ---------------- les clients ----------------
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
    // plutôt des boissons que l'on peut préparer ou avoir en stock
    const easy = list.filter(r => canCook(r.id) || state.inventory[r.id] > 0);
    const pool = easy.length && Math.random() < 0.7 ? easy : list;
    return pool[Math.floor(Math.random() * pool.length)].id;
}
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
    C.seats.push({ vid, drink, left: patienceMax() });
    return true;
}
// appelé chaque seconde par la boucle du jeu : les clients n'arrivent et ne s'impatientent que si le salon est à l'écran
export function counterTick(dt = 1) {
    if (!counterOwned() || !view.started) return false;
    const C = ensureCounter();
    rollDay();
    // 1.43 : les clients arrivent dès que le jeu est ouvert ; ils ne s'impatientent que si le salon est à l'écran
    const here = viewOpen();
    if (view.hidden) return false;
    let changed = false;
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
        C.next = salonDef().every * (0.8 + Math.random() * 0.4);
        if (C.seats.length < salonDef().seats && dailyLeft() > C.seats.length && newClient()) {
            changed = true;
            if (!here) toast(`${VILLAGERS[C.seats[C.seats.length - 1].vid].name} attend au comptoir`, ['machine', 'counter']);
        }
    }
    return changed;
}
// un client déçu ne retire rien : il revient plus tard
const addFriendshipMiss = () => {};
const viewOpen = () => view.tab === 'machines' && view.sub === 'counter' && !view.hidden;
export const counterSeats = () => ensureCounter().seats;
// 1.43 : pourboire ×1,1 par boisson parfaite d'affilée après la première (×1,5 au plus)
export const streakMult = () => 1 + 0.1 * Math.min(5, Math.max(0, (ensureCounter().streak || 0) - 1));
export const counterWaiting = () => (counterOwned() ? ensureCounter().seats.length : 0);

// ---------------- la préparation ----------------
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
        serve(seat, id, tier, stars, at);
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

// servir un client avec une boisson déjà en stock (la meilleure qualité d'abord)
export function counterServe(seat, at) {
    const C = ensureCounter(),
        s = C.seats[seat];
    if (!s || !(state.inventory[s.drink] > 0)) return false;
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
    serve(seat, s.drink, tier, Math.min(3, tier + 1), at);
    return true;
}
function serve(seat, id, tier, stars, at) {
    const C = ensureCounter();
    rollDay();
    const s = C.seats[seat];
    if (!s) return;
    const hearts = heartsOf(s.vid);
    const base = sellPrice(id);
    const sp = counterSpice();
    const spMult = sp ? 1 + counterSpiceBonus(sp) : 1;
    // 1.75.3 : le talent d'Inès ; 1.189 : assaisonnement d'Épicerie fine
    const price = Math.round(
        base *
            CLIENT.premium *
            CLIENT.star[tier] *
            (1 + CLIENT.heart * hearts) *
            (1 + talentFx('counter')) *
            (counterCarte().includes(id) ? 1 + CARTE.pay : 1) *
            (1 + 0.06 * skill('hospitality')) *
            spMult,
    ); // 1.118 : la carte
    earn(price, at);
    state.income.counter = (state.income.counter || 0) + price;
    let tip = 0;
    if (stars === 3 && C.tips < CLIENT.tipMax) {
        tip = Math.max(1, Math.round(price * CLIENT.tipRate * streakMult()));
        C.tips++;
        earn(tip, at);
        state.income.counter += tip;
    }
    const fav = FAVORITE[s.vid] === id;
    // 1.76 : le carnet du salon retient les boissons préférées découvertes
    if (fav) (C.favs = C.favs || {})[s.vid] = true;
    addFriendship(s.vid, (stars === 3 ? 4 : stars === 2 ? 3 : 2) + (fav ? 3 : 0) + (sp ? 2 : 0), at);
    if (sp) {
        sp.left--;
        if (sp.left <= 0) C.spice = null;
    }
    C.seats.splice(seat, 1);
    C.served++;
    C.total++;
    state.stats.clients = (state.stats.clients || 0) + 1;
    toast(
        `${VILLAGERS[s.vid].name} paie ${price}${tip ? ` + ${tip} de pourboire` : ''}${fav ? ' (sa préférée !)' : ''}${sp ? ' · assaisonné' : ''}`,
        ['villager', s.vid],
    );
    emit('counterServed', { seat });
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
// la carte : quatre boissons au plus, choisies par le joueur ; les clients y commandent surtout, et elles se paient plus cher
export const counterCarte = () => (state.counter && Array.isArray(state.counter.carte) ? state.counter.carte : []);
export function toggleCarte(id) {
    const C = ensureCounter();
    const r = RECIPES[id];
    if (!r || r.machine !== 'counter' || !recipeUnlocked(id)) return false;
    C.carte = counterCarte().slice();
    if (C.carte.includes(id)) C.carte = C.carte.filter(x => x !== id);
    else if (C.carte.length < CARTE.max) C.carte.push(id);
    else return false;
    return true;
}
// pendant l'absence, des clients s'installent (trois au plus, jamais plus que de places ni que la limite du jour)
export function counterOffline(sec) {
    if (!counterOwned() || !(sec > 0)) return 0;
    const C = ensureCounter();
    rollDay();
    let n = Math.min(CARTE.away, Math.floor(sec / salonDef().every));
    let got = 0;
    while (n-- > 0 && C.seats.length < salonDef().seats && dailyLeft() > C.seats.length && newClient()) got++;
    return got;
}
