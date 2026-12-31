// La ferme du cuisinier. L'ardoise du jour, le restaurant (la carte de la semaine, ses clients, ses habitués, le critique,
// la brigade) et le banquet de la vallée. Tout est dans state.cuisi, et n'existe que dans cette ferme.
// Le restaurant sert sans vous : cuTick() rattrape les clients un par un, à leur heure, jeu fermé compris.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { toast, sfx, buzz, burst, changed } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { MACHINES, RECIPES } from '../data/machines.js';
import { QUALITY } from '../data/farm.js';
import { TABLE_EXCLUDE, TABLE_SLOTS } from '../data/table.js';
import {
    ARDOISE, BANQUET, BRIG, BRIGADE, CAHIER, CRITIQUE, CUISI, ENVIES_CUISINE, ETOILES_CARTE, HABITUE, HABITUES, MIJOTE, RESTO, TABLEES, VITE,
} from '../data/cuisiferme.js'; // prettier-ignore
import { earn, addXp, spend } from './player.js';
import { clampQuality, qual } from './farm.js';
import { season } from './world.js';
import { mamieWeek, mamieWeekEnd } from './mamie.js';
import { heldRanks, sellPrice, sellableQty } from './market.js';
import { addFriendship } from './village.js';
import { hasMachine, recipeUnlocked } from './workshop.js';

const DAY = 86400000;
export const cuFerme = () => state.ferme === 'cuisinier';
const des = lvl => cuFerme() && state.level >= lvl;
export function cuisi() {
    const Z = (state.cuisi ||= {});
    Z.eloges ||= 0;
    Z.ardoise ||= { last: 0, id: null, n: 0, regal: false, pages: {}, tiers: 0 };
    Z.resto ||= { open: false, week: 0, draft: [], plats: [], avant: [], etoiles: [], caisse: 0, clients: 0, rates: 0, next: 0, servis: {}, hab: {}, brig: {}, maison: null, nom: '', terrasse: false, critique: 0, articles: [] };
    Z.banquet ||= { n: 0, given: {}, gift: 0 };
    return Z;
}
const today = () => Math.floor((now() / 60000 - new Date(now()).getTimezoneOffset()) / 1440); // le jour du téléphone
const inv = id => state.inventory[id] || 0;
const non = (msg, icon) => {
    sfx('error');
    toast(msg, icon);
    return false;
};

// ---------------- les plats, et ce qu'on y reconnaît ----------------
const SERVICE = {}; // machine : entrée, plat ou dessert, comme à la table d'hôtes
for (const s of TABLE_SLOTS) if (['starter', 'main', 'dessert'].includes(s.id)) for (const m of s.machines) SERVICE[m] = s.id;
const VIANDES = new Set('lard magret gooseLeg turkeyFillet beef rabbitSaddle squab guineaFowl pheasant yakMeat ostrichMeat chickenMeat quailMeat lambLeg kidMeat veal zebuBeef barbaryLamb muskoxMeat ptarmiganMeat'.split(' '));
const memoV = {};
const viande = id => {
    if (id in memoV) return memoV[id];
    memoV[id] = false;
    return (memoV[id] = VIANDES.has(id) || (ITEMS[id] || {}).type === 'fish' || !!(ITEMS[id] || {}).sea || Object.keys((RECIPES[id] || { ing: {} }).ing).some(viande));
};
const SOUPE = /soup|veloute|gazpacho|pistou|harira|broth|stew|potAuFeu/i;
const SALES = new Set(['juniperRoast', 'ptarmiganLingon', 'nordPie', 'eggPie', 'ptarmiganCloudberry', 'pastilla', 'ryeBread', 'seedRye', 'nordicFlat', 'karelianPie', 'shallotTatin']); // du four des desserts, mais salés
const SUCRES = new Set(['rhubarbTart', 'lemonTart', 'saffronBrioche', 'galetteRois', 'ricePudding', 'cremeBrulee', 'cremeAnglaise', 'fruitSalad', 'jam', 'hibiscusJam', 'raspberryCrepe', 'lemonCrepe', 'syrupCrepe', 'spreadCrepe', 'brioche', 'croissant', 'yogurt', 'candiedGrapes', 'grenadine', 'lycheeSyrup', 'kakiSyrup', 'longanSteamedBun', 'porridge', 'rhubarbCompote', 'butternutCompote', 'nashiSteamPear', 'winePears', 'calvadosCrepe', 'lingonSoup', 'sheepYogurt', 'yakYogurt']); // servis en entrée ou en plat, mais sucrés
const PLATS = new Set(['chickenBasque', 'navarin', 'kidOlives', 'blanquette', 'cepeRisotto', 'cauliflowerGratin', 'fondue', 'raclette', 'tartiflette', 'duckConfit', 'gooseConfit']); // servis en entrée à la table d'hôtes, mais ce sont des plats
const BOISSONS = new Set(['thymeTea', 'camomileTea', 'lilyTea', 'birchSyrup', 'grenadine', 'soyMilk', 'mulledWine', 'reishiElixir', 'lben', 'reindeerKefir']); // sorties de la cuisine, mais on ne les mange pas
const POTS = new Set(['harissa', 'pesto', 'lardons', 'pickledTurmeric', 'mangoChutney', 'piccalilli', 'pickles', 'radishPickles', 'shallotConfit', 'cremeAnglaise', 'chestnutCream', 'marmalade', 'redBeanPaste', 'berryPaste', 'sorghumBerryPaste', 'buckthornHoney', 'buckthornLozenges', 'cassisPastilles']);
const pot = id => POTS.has(id) || (/Jelly$|Marmalade$|Jam$|^jam$|Butter$|Sauce$/.test(id) && !/^(peanut)/.test(id)); // des bocaux, du beurre, des sauces : pas une assiette
export const cuEstPlat = id => !!RECIPES[id] && !!SERVICE[RECIPES[id].machine] && !TABLE_EXCLUDE.has(id) && !BOISSONS.has(id) && !pot(id);
export const cuService = id => {
    if (SUCRES.has(id)) return 'dessert';
    if (PLATS.has(id)) return 'main';
    const s = SERVICE[RECIPES[id].machine];
    return s === 'dessert' && SALES.has(id) ? 'main' : s;
};
const FOURS = ['bakery', 'pastry', 'pizzeria', 'earthOven', 'tiledStove'];
export function cuGouts(id) {
    const r = RECIPES[id],
        ing = Object.keys(r.ing),
        dessert = cuService(id) === 'dessert',
        g = [];
    if (SOUPE.test(id)) g.push('soupe');
    if (FOURS.includes(r.machine)) g.push('four');
    if (dessert) g.push('sucre');
    if (viande(id)) g.push('viande');
    else if (!dessert) g.push('jardin');
    if (ing.some(k => ITEMS[k].type === 'tree')) g.push('fruits');
    if (ing.some(k => /egg$/i.test(k))) g.push('oeufs');
    if (r.time >= MIJOTE) g.push('mijote');
    if (r.time <= VITE) g.push('vite');
    return g;
}
const saisonnier = id => Object.keys(RECIPES[id].ing).some(k => (ITEMS[k].seasons || []).includes(season().id));
const connu = id => cuEstPlat(id) && !RECIPES[id].fete && !RECIPES[id].holiday && recipeUnlocked(id) && hasMachine(RECIPES[id].machine);
const parPrix = (a, b) => ITEMS[b].sell - ITEMS[a].sell;
export const cuPlatsConnus = () => Object.keys(RECIPES).filter(connu).sort(parPrix);
export const cuEnGrange = () => Object.keys(RECIPES).filter(id => cuEstPlat(id) && inv(id) > 0 && sellableQty(id) > 0).sort(parPrix);

// prend n assiettes, les plus belles d'abord : { value, beau } par assiette
const PARTS = ['d', 'p', 'g', 's'];
function prendre(id, n) {
    clampQuality(id);
    const q = qual(id),
        held = heldRanks(id),
        libre = PARTS.map((k, i) => Math.max(0, q[k] - held[4 - i])),
        nu = Math.max(0, inv(id) - PARTS.reduce((a, k) => a + q[k], 0));
    let r = n,
        mult = 0,
        belles = 0;
    const prend = (k, i, max) => {
        const d = Math.min(max, r);
        q[k] -= d;
        mult += d * QUALITY[4 - i].mult;
        belles += d;
        r -= d;
    };
    PARTS.forEach((k, i) => prend(k, i, libre[i]));
    const o = Math.min(nu, r);
    r -= o;
    PARTS.forEach((k, i) => prend(k, i, q[k])); // celles promises à une commande partent en dernier
    state.inventory[id] -= n;
    clampQuality(id);
    return { value: (sellPrice(id) * (mult + o)) / n, beau: belles / n };
}

// ---------------- l'ardoise ----------------
export const cuArdoiseOpen = () => des(CUISI.ardoise);
export const cuArdoiseFaite = () => cuisi().ardoise.last >= today();
export const cuArdoiseAttend = () => cuArdoiseOpen() && !cuArdoiseFaite() && cuEnGrange().length > 0;
export const cuAssiettes = () => ARDOISE.plates + Math.floor(state.level / ARDOISE.per);
// l'envie du jour : toujours une que la cuisine sait contenter
export function cuEnvie() {
    const la = new Set(cuPlatsConnus().flatMap(cuGouts)),
        l = Object.keys(ENVIES_CUISINE).filter(k => la.has(k));
    return l.length ? l[((today() * 7 + 3) % 97) % l.length] : 'four';
}
export const cuNouveau = id => !cuisi().ardoise.pages[id];
export const cuPages = () => Object.keys(cuisi().ardoise.pages).length;
const cahierPay = () => (CAHIER[cuisi().ardoise.tiers - 1] || { pay: 0 }).pay;
export const cuCahierPay = cahierPay;
export function cuArdoiseEssai(id) {
    const n = Math.min(cuAssiettes(), Math.max(0, sellableQty(id))),
        regal = cuGouts(id).includes(cuEnvie()),
        eloges = (regal ? 2 : 1) + (cuNouveau(id) ? 1 : 0);
    return { n, regal, eloges, merci: eloges * state.level * ARDOISE.merci, mult: (regal ? ARDOISE.regal : ARDOISE.pay) + cahierPay() };
}
export function cuEcrire(id, at) {
    if (!cuArdoiseOpen() || cuArdoiseFaite() || !cuEstPlat(id)) return false;
    const e = cuArdoiseEssai(id);
    if (!e.n) return non('Ce plat n’est plus en grange', ['item', id]);
    const { value } = prendre(id, e.n),
        A = cuisi().ardoise,
        gain = Math.round(value * e.n * e.mult) + e.merci;
    A.pages[id] = 1;
    Object.assign(A, { last: today(), id, n: e.n, regal: e.regal });
    cuisi().eloges += e.eloges;
    state.stats.ardoises = (state.stats.ardoises || 0) + 1;
    earn(gain, at);
    addXp(e.eloges * (10 + state.level * ARDOISE.xp), at);
    sfx(e.regal ? 'level' : 'coin');
    buzz(12);
    burst(at, 'crumbs', 10);
    toast(e.regal ? `C’est ce que tout le monde voulait : ${e.eloges} éloges` : `Plat du jour servi : ${e.eloges} éloge${e.eloges > 1 ? 's' : ''}`, ['ui', 'cuArdoise']);
    changed('machines');
    return gain;
}
export const cuCahierPalier = () => CAHIER[cuisi().ardoise.tiers] || null;
export const cuCahierPret = () => cuArdoiseOpen() && !!cuCahierPalier() && cuPages() >= cuCahierPalier().n;
export function cuCahierPrendre(at) {
    if (!cuCahierPret()) return false;
    const T = cuCahierPalier();
    cuisi().ardoise.tiers++;
    earn(T.coins, at);
    sfx('level');
    burst(at, 'sparkle', 12);
    toast(`${T.n} plats au cahier : ${fmt(T.coins)} pièces, et vos plats se paient mieux`, ['ui', 'cuCahier']);
    changed('machines');
    return true;
}

// ---------------- le restaurant : la carte ----------------
export const cuRestoOpen = () => des(CUISI.resto);
export const cuMaisonOpen = () => des(CUISI.maison);
export const cuPlaces = () => [...RESTO.carte, ...(cuisi().resto.terrasse ? RESTO.terrasse : [])];
const R = () => cuisi().resto;
const semaine = () => mamieWeek(now());
export const cuFinSemaine = () => mamieWeekEnd(now());
// la carte se choisit une fois par semaine ; le lundi, on peut la garder ou la changer
export const cuCarteFixe = () => R().open && R().week === semaine();
export const cuCartePerime = () => cuRestoOpen() && R().open && R().week !== semaine();
export const cuPourPlace = place => cuPlatsConnus().filter(id => cuService(id) === place && !R().draft.includes(id) && R().maison !== id);
export function cuChoisir(i, id) {
    const p = cuPlaces()[i];
    if (!p || cuCarteFixe() || (id && (!connu(id) || cuService(id) !== p || R().draft.includes(id) || R().maison === id))) return false;
    R().draft[i] = id || null;
    return true;
}
export const cuCartePleine = () => cuPlaces().every((p, i) => R().draft[i]);
// les étoiles d'une liste de plats ; la beauté des assiettes se juge en cuisine
function etoilesDe(ids) {
    const l = ids.filter(Boolean);
    return {
        ateliers: new Set(l.map(id => RECIPES[id].machine)).size >= RESTO.ateliers,
        saison: l.filter(saisonnier).length >= RESTO.saison,
        jardin: l.some(id => cuGouts(id).includes('jardin')),
        neufs: l.filter(id => !R().avant.includes(id)).length >= RESTO.neufs,
    };
}
const beaute = () => {
    const l = R().plats.filter(p => p.n > 0);
    const n = l.reduce((a, p) => a + p.n, 0);
    return n ? l.reduce((a, p) => a + p.b * p.n, 0) / n : 0;
};
export function cuEtoiles() {
    const r = R(),
        e = cuCarteFixe() || (r.open && !r.draft.some(Boolean)) ? Object.fromEntries(r.etoiles.map(k => [k, true])) : etoilesDe(r.draft);
    if (cuCartePerime() && !r.draft.some(Boolean)) e.neufs = false; // la même carte, une semaine de plus
    e.beaute = r.open && beaute() >= RESTO.beaute;
    return ETOILES_CARTE.map(x => ({ ...x, ok: !!e[x.id] }));
}
const etoilesOuvertes = () => {
    const r = R();
    return r.etoiles.filter(k => k !== 'neufs' || r.week === semaine()).length + (beaute() >= RESTO.beaute ? 1 : 0);
};
export function cuMeilleureCarte() {
    if (cuCarteFixe()) return 0;
    const r = R();
    r.draft = [];
    const pris = [],
        neufs = () => r.draft.filter(id => id && !r.avant.includes(id)).length;
    cuPlaces().forEach((p, i) => {
        // les goûts d'habitués que la carte ne sert pas encore, et qui n'ont pas encore leur table
        const servis = new Set(cuAttires(r.draft).map(h => h.id)),
            manque = cuHabituesOpen() ? HABITUES.filter(h => !servis.has(h.id) && cuVisites(h.id) < HABITUE.table).map(h => h.gout) : [],
            la = new Set(manque.length ? cuPourPlace(p).filter(id => cuGouts(id).some(g => manque.includes(g))) : []);
        // ce que l'on a en grange, puis le nouveau, un autre atelier, une culture de saison, et le prix
        const l = cuPourPlace(p).map(id => [id, (Math.min(cuPortionsMax(), Math.max(0, sellableQty(id))) / cuPortionsMax()) * 30 + (r.avant.includes(id) || neufs() >= RESTO.neufs ? 0 : 20) + (pris.includes(RECIPES[id].machine) ? 0 : 9) + (saisonnier(id) ? 6 : 0) + Math.log10(ITEMS[id].sell + 1) * 4 + (la.has(id) ? 8 : 0) + (p !== 'dessert' && !viande(id) && !r.draft.some(x => x && cuGouts(x).includes('jardin')) ? 6 : 0)]);
        l.sort((a, b) => b[1] - a[1]);
        r.draft[i] = l.length ? l[0][0] : null;
        if (l.length) pris.push(RECIPES[l[0][0]].machine);
    });
    sfx('pop');
    return r.draft.filter(Boolean).length;
}
const rendre = p => {
    if (p.n > 0) state.inventory[p.id] = inv(p.id) + p.n;
};
export function cuOuvrir(at) {
    const r = R();
    if (!cuRestoOpen() || cuCarteFixe()) return false;
    if (!cuCartePleine()) return non('Il reste des lignes vides sur la carte', ['ui', 'cuCarte']);
    cuTick();
    const e = etoilesDe(r.draft);
    r.etoiles = Object.keys(e).filter(k => e[k]);
    const garde = Object.fromEntries(r.plats.map(p => [p.id, p]));
    r.plats.filter(p => p.slot !== 'maison' && !r.draft.includes(p.id)).forEach(rendre);
    const maison = r.plats.filter(p => p.slot === 'maison');
    r.plats = [...cuPlaces().map((slot, i) => ({ n: 0, v: 0, b: 0, ...garde[r.draft[i]], id: r.draft[i], slot })), ...maison];
    r.avant = [...r.draft];
    r.draft = [];
    r.week = semaine();
    if (!r.open) r.next = now() + cuRythme() * 1000;
    r.open = true;
    if (!r.critique && des(CUISI.critique)) prochainCritique();
    cuGarnirTout();
    sfx('level');
    burst(at, 'sparkle', 14);
    changed('machines');
    return true;
}
export const cuAnnuler = () => (R().draft = []); // la carte actuelle continue

// ---------------- la cuisine : garnir, servir, encaisser ----------------
const poste = id => (des(CUISI.brigade) && R().brig[id]) || 0;
export const cuPoste = poste;
export const cuPortionsMax = () => RESTO.portions + BRIG.commis * poste('commis');
export const cuRythme = () => RESTO.every * BRIG.salle ** poste('salle') * (R().terrasse ? 0.75 : 1);
export const cuRonds = () => HABITUES.reduce((a, h) => a + (cuVisites(h.id) >= HABITUE.table ? 2 : cuVisites(h.id) >= HABITUE.rond ? 1 : 0), 0);
export const cuPrixMult = slot =>
    RESTO.pay +
    RESTO.star * etoilesOuvertes() +
    cahierPay() +
    HABITUE.pay * cuRonds() +
    BANQUET.pay * cuisi().banquet.n +
    (slot === 'dessert' ? BRIG.patissier * poste('patissier') : BRIG.saucier * poste('saucier')) +
    (slot === 'maison' ? RESTO.maison.pay : 0);
export const cuPrixPlat = p => Math.round(p.v * cuPrixMult(p.slot));
export const cuPeutGarnir = p => Math.max(0, Math.min(cuPortionsMax() - p.n, Math.max(0, sellableQty(p.id))));
function garnir(p) {
    const n = cuPeutGarnir(p);
    if (!n) return 0;
    const { value, beau } = prendre(p.id, n);
    p.v = (p.v * p.n + value * n) / (p.n + n);
    p.b = (p.b * p.n + beau * n) / (p.n + n);
    p.n += n;
    return n;
}
export function cuGarnir(id, at) {
    cuTick();
    const p = R().plats.find(x => x.id === id);
    if (!p) return false;
    if (!garnir(p)) return non(`Plus de ${ITEMS[id].name.toLowerCase()} en grange`, ['item', id]);
    sfx('pop');
    burst(at, 'crumbs', 5);
    changed('machines');
    return true;
}
export const cuAGarnir = () => (cuRestoOpen() && R().open ? R().plats.reduce((a, p) => a + cuPeutGarnir(p), 0) : 0);
export function cuGarnirTout() {
    cuTick();
    const n = R().plats.reduce((a, p) => a + garnir(p), 0);
    if (n) changed('machines');
    return n;
}
// combien de temps la cuisine tient sans vous, en secondes
export const cuTient = () => Math.round(cuPortions() * cuRythme());
export const cuPortions = () => R().plats.reduce((a, p) => a + p.n, 0);
const pick = l => l[Math.floor(Math.random() * l.length)];
// les habitués qu'une liste de plats fait venir
export const cuAttires = ids => HABITUES.filter(h => ids.some(id => id && cuGouts(id).includes(h.gout)));
export const cuVisites = vid => (R().hab[vid] || { n: 0 }).n;
export const cuHabituesOpen = () => des(CUISI.habitues);

// un client passe à l'heure t
function servir(t) {
    const r = R(),
        l = r.plats.filter(p => p.n > 0);
    if (!l.length) return false;
    let p = pick(l),
        hab = null;
    if (cuHabituesOpen() && Math.random() < HABITUE.chance) {
        const jour = Math.floor(t / DAY);
        const la = HABITUES.filter(h => (r.hab[h.id] || {}).day !== jour && l.some(x => cuGouts(x.id).includes(h.gout)));
        if (la.length) {
            hab = pick(la);
            p = pick(l.filter(x => cuGouts(x.id).includes(hab.gout)));
            const H = (r.hab[hab.id] ||= { n: 0, day: 0 });
            H.n++;
            H.day = jour;
            cuisi().eloges += 0.2;
            addFriendship(hab.id, HABITUE.friend);
        }
    }
    r.caisse += cuPrixPlat(p);
    p.n--;
    r.servis[p.id] = (r.servis[p.id] || 0) + 1;
    cuisi().ardoise.pages[p.id] ||= 1;
    r.clients++;
    cuisi().eloges += etoilesOuvertes() / RESTO.eloge;
    return true;
}
const GUARD = 2000;
export function cuTick() {
    if (!cuRestoOpen() || !state.cuisi || !R().open) return false;
    const r = R(),
        t = now();
    if (!r.critique && des(CUISI.critique)) prochainCritique();
    if (r.next > t + RESTO.every * 1000) r.next = t + cuRythme() * 1000; // une horloge reculée
    let bouge = false;
    for (let k = 0; k < GUARD && r.next <= t; k++) {
        if (r.critique && r.critique <= r.next) critiquer();
        bouge = true;
        if (servir(r.next)) r.next += cuRythme() * 1000;
        else {
            // plus rien en cuisine : les clients repartent, et l'on reprend à l'heure
            const pas = cuRythme() * 1000,
                n = Math.floor((t - r.next) / pas) + 1;
            r.rates += n;
            r.next += n * pas;
        }
    }
    if (r.critique && r.critique <= t) {
        critiquer();
        bouge = true;
    }
    if (poste('second')) r.plats.forEach(p => garnir(p) && (bouge = true));
    return bouge;
}
export const cuCaisse = () => (cuRestoOpen() ? R().caisse : 0);
export function cuEncaisser(at) {
    cuTick();
    const r = R();
    if (!r.caisse) return false;
    const n = r.caisse;
    earn(n, at);
    addXp(Math.round(20 + Math.min(r.clients, 200) * (4 + state.level * RESTO.xp)), at);
    state.stats.restoClients = (state.stats.restoClients || 0) + r.clients;
    Object.assign(r, { caisse: 0, clients: 0, rates: 0 });
    sfx('coin');
    burst(at, 'sparkle', 12);
    changed('machines');
    return n;
}

// ---------------- la terrasse, le plat de la maison, la brigade ----------------
export const cuTerrasseOpen = () => des(CUISI.terrasse) && !R().terrasse;
export const cuTerrassePeut = () => {
    const { coins, ...need } = RESTO.prixTerrasse;
    return cuTerrasseOpen() && state.money >= coins && Object.keys(need).every(id => inv(id) >= need[id]);
};
export function cuTerrasse(at) {
    if (!cuTerrassePeut()) return false;
    const { coins, ...need } = RESTO.prixTerrasse,
        r = R();
    spend(coins);
    for (const id in need) state.inventory[id] -= need[id];
    r.terrasse = true;
    // les nouvelles lignes se remplissent tout de suite, même en milieu de semaine
    if (r.open) {
        const la = r.plats.map(p => p.id);
        for (const slot of RESTO.terrasse) {
            const id = cuPourPlace(slot).filter(x => !la.includes(x)).sort((a, b) => sellableQty(b) - sellableQty(a))[0];
            if (!id) continue;
            la.push(id);
            r.plats.splice(r.plats.filter(p => p.slot !== 'maison').length, 0, { id, slot, n: 0, v: 0, b: 0 });
            r.avant.push(id);
        }
    }
    sfx('level');
    burst(at, 'sparkle', 18);
    changed('machines');
    return true;
}
export const cuPourMaison = () => Object.keys(R().servis).filter(id => R().servis[id] >= RESTO.maison.served && connu(id)).sort(parPrix);
export function cuMaison(id, at) {
    const r = R();
    if (!cuMaisonOpen() || !r.open || r.maison === id || !cuPourMaison().includes(id)) return false;
    if (r.plats.some(p => p.id === id && p.slot !== 'maison') || r.draft.includes(id)) return non('Ce plat est déjà sur la carte de la semaine', ['item', id]);
    r.plats.filter(p => p.slot === 'maison').forEach(rendre);
    r.plats = r.plats.filter(p => p.slot !== 'maison');
    r.plats.push({ id, slot: 'maison', n: 0, v: 0, b: 0 });
    r.maison = id;
    r.nom = '';
    garnir(r.plats[r.plats.length - 1]);
    sfx('level');
    burst(at, 'sparkle', 12);
    changed('machines');
    return true;
}
export const cuNomMaison = () => R().nom || (R().maison ? ITEMS[R().maison].name : '');
export function cuRenommerMaison(nom) {
    const n = String(nom).trim().slice(0, 28);
    if (!n || !R().maison) return false;
    R().nom = n;
    changed('machines');
    return true;
}
export const cuBrigadeOpen = () => des(CUISI.brigade);
export const cuPostePrix = id => BRIGADE[id].prix[poste(id)] || 0;
export function cuEmbaucher(id, at) {
    const p = BRIGADE[id] && cuPostePrix(id);
    if (!cuBrigadeOpen() || !p || state.money < p) return false;
    cuTick();
    spend(p);
    R().brig[id] = poste(id) + 1;
    sfx('buy');
    burst(at, 'sparkle', 8);
    changed('machines');
    return true;
}

// ---------------- le critique : il passe sans prévenir, on l'apprend par le journal ----------------
export const cuCritiqueOpen = () => des(CUISI.critique);
function prochainCritique(jours = CRITIQUE.min + Math.random() * (CRITIQUE.max - CRITIQUE.min)) {
    R().critique = Math.max(now(), R().critique || 0) + jours * DAY;
}
function critiquer() {
    const r = R(),
        t = r.critique,
        la = r.plats.filter(p => p.n > 0),
        a = { t, lu: false };
    if (!la.length) Object.assign(a, { note: 0, ferme: true });
    else {
        const et = etoilesOuvertes(),
            part = la.length / r.plats.length,
            b = beaute(),
            plat = pick(la);
        a.note = Math.min(20, Math.round(CRITIQUE.base + CRITIQUE.star * et + CRITIQUE.stock * part + CRITIQUE.beaute * b));
        a.plat = plat.id;
        const manque = ETOILES_CARTE.filter(x => (x.id === 'beaute' ? b < RESTO.beaute : !r.etoiles.includes(x.id) || (x.id === 'neufs' && r.week !== semaine()))).map(x => x.id);
        a.reproche = part < 0.7 ? 'stock' : manque[0] || null;
        a.eloges = Math.max(1, a.note - CRITIQUE.garde);
        a.coins = Math.round((state.level * a.note * CRITIQUE.coins) / 100) * 100;
        cuisi().eloges += a.eloges;
        r.caisse += a.coins;
    }
    r.articles.unshift(a);
    r.articles.length = Math.min(r.articles.length, 8);
    r.record = Math.max(r.record || 0, a.note);
    if (a.note >= CRITIQUE.cadre) r.cadres = (r.cadres || 0) + 1;
    prochainCritique(a.ferme ? CRITIQUE.retour : undefined);
}
export const cuArticleNeuf = () => cuCritiqueOpen() && !!state.cuisi && R().articles.some(a => !a.lu);
export const cuLire = () => R().articles.forEach(a => (a.lu = true));

// ---------------- le banquet de la vallée ----------------
export const cuBanquetOpen = () => des(CUISI.banquet);
export const cuTablee = () => TABLEES[cuisi().banquet.n] || null;
export const cuEloges = () => Math.floor(cuisi().eloges);
export const cuReste = id => Math.max(0, cuTablee().need[id] - (cuisi().banquet.given[id] || 0));
export function cuDonner(id, at) {
    const T = cuTablee();
    if (!cuBanquetOpen() || !T || !T.need[id] || state.level < T.lvl) return false;
    const reste = cuReste(id),
        n = Math.min(reste, inv(id));
    if (n <= 0) return reste ? non(`Pas de ${ITEMS[id].name.toLowerCase()} en grange`, ['item', id]) : false;
    state.inventory[id] -= n;
    clampQuality(id);
    const g = cuisi().banquet.given;
    g[id] = (g[id] || 0) + n;
    sfx('pop');
    burst(at, 'crumbs', 6);
    changed('machines');
    return true;
}
export const cuTableePrete = () => {
    const T = cuBanquetOpen() && cuTablee();
    return !!T && state.level >= T.lvl && cuEloges() >= T.eloges && Object.keys(T.need).every(id => !cuReste(id));
};
export function cuDresser(at) {
    if (!cuTableePrete()) return false;
    const B = cuisi().banquet,
        T = cuTablee();
    B.n++;
    B.given = {};
    B.gift = today();
    earn(T.coins, at);
    addXp(T.lvl * BANQUET.xp, at);
    sfx('level');
    buzz(40);
    burst(at, 'sparkle', 22);
    if (cuTablee()) toast(`${T.name} est servie : ${fmt(T.coins)} pièces`, ['ui', 'cuBanquet']);
    changed('machines');
    return cuTablee() ? true : 'fin';
}
export const cuPanierJours = () => Math.max(0, BANQUET.jours - (today() - cuisi().banquet.gift));
export const cuPanierPret = () => cuBanquetOpen() && !cuTablee() && !cuPanierJours();
export function cuPanier(at) {
    if (!cuPanierPret()) return false;
    cuisi().banquet.gift = today();
    const n = state.level * BANQUET.coins;
    earn(n, at);
    sfx('level');
    burst(at, 'sparkle', 14);
    toast(`Le panier des invités : ${fmt(n)} pièces`, ['ui', 'cuBanquet']);
    changed('machines');
    return true;
}

// ce qui presse au restaurant (rouge), et ce qui peut attendre (doré)
export const cuPresse = () => (cuFerme() ? (cuCahierPret() ? 1 : 0) + (cuArticleNeuf() ? 1 : 0) + (cuTableePrete() ? 1 : 0) + (cuPanierPret() ? 1 : 0) + (cuCaisse() && !cuPortions() ? 1 : 0) : 0);
export const cuAFaire = () => cuFerme() && (cuArdoiseAttend() || cuCartePerime() || (cuRestoOpen() && !R().open) || cuAGarnir() > 0);
// le volet du comptoir s'ouvre avec l'ardoise dans cette ferme
export const cuVolet = () => (cuFerme() ? Math.min(CUISI.ardoise, MACHINES.counter.reqLvl) : MACHINES.counter.reqLvl);
