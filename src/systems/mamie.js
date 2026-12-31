// 1.83 : le plat de la semaine de Mamie Odette.
// Chaque lundi, elle choisit quelque chose de cuisiné ou de brassé (plat, pain, pâtisserie, glace, fromage, conserve, jus, thé, café,
// alcool, vin, et une de tes bières), rapide à faire, parmi ce que la ferme sait déjà préparer.
// 1.83.4 : on ne la vend pas au marché, on la LIVRE à Mamie (Village › Commandes › À livrer) : elle paie tout de suite +50 %,
// sans que ça fasse baisser les prix du marché, avec un bonus qui baisse quand on lui en donne beaucoup dans la semaine. Les plats comptent aussi double pour leur maîtrise.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { sfx, buzz, burst } from '../core/bus.js';
import { earn, addXp } from './player.js';
import { sellBatch } from './market.js';
import { sellBeer, ensureBrew, beerDealPrice } from './brewery.js';
import { sellPerfume, ensurePerfume, perfumeDealPrice, perfumeQual } from './perfume.js';
import { RECIPES } from '../data/machines.js';
import { ITEMS } from '../data/items.js';
import { hasMachine, recipeUnlocked } from './workshop.js';
import { tip } from './tips.js';

const BEER = 'beer:';
const PERF = 'perf:';
// le bonus de Mamie selon ce qu'on lui a déjà donné cette semaine : +50 % jusqu'à 50, puis +30 %, +20 % après 100, +10 % après 200
export const MAMIE_TIERS = [
    [50, 0.5],
    [100, 0.3],
    [200, 0.2],
    [Infinity, 0.1],
];
export const MAMIE_PRICE = 1 + MAMIE_TIERS[0][1];
export const mamieBonusAt = c => 1 + MAMIE_TIERS.find(([lim]) => c < lim)[1];
export const MAMIE_MASTERY = 2;
export let MAMIE_LVL = 10;
export const setMAMIE_LVL = v => (MAMIE_LVL = v); // la ferme de métier (systems/ferme.js)
// 10 minutes au plus : on peut en faire beaucoup dans la semaine
export const MAMIE_MAX_TIME = 600;
// ce qui se mange et se boit (ni farine, ni huile, ni sucre, ni malt, ni planches, ni tissu, ni bijoux…) ; les bières ont leur propre système
const FOOD_MACHINES = [
    'kitchen',
    'marmite',
    'stove',
    'deli',
    'fishmonger',
    'pastaworks',
    'crepery',
    'pizzeria',
    'pastry',
    'bakery',
    'tajine',
    'earthOven',
    'orientalSweets',
    'tiledStove',
    'taigaPot',
    'wok',
    'steamer',
    'wagashi',
    'islandBakery',
    'confectionery',
    'icecream',
    'chocolatier',
    'dairy',
    'alpineDairy',
    'smokehouse',
    'cannery',
    'dryer',
    'saloir',
    'berryKettle',
    'press',
    'juiceBar',
    'still',
    'rumDistillery',
    'winery',
    'counter',
];

const localDay = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 86400000);
// les semaines commencent le lundi (le 1er janvier 1970 était un jeudi)
export const isBeer = id => typeof id === 'string' && id.startsWith(BEER);
export const isPerf = id => typeof id === 'string' && id.startsWith(PERF);
export const mamieWeek = (t = now()) => Math.floor((localDay(t) + 3) / 7);
// la fin de la semaine en cours : lundi 0 h, heure locale
export function mamieWeekEnd(t = now()) {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + (d.getDay() === 0 ? 1 : 8 - d.getDay()));
    return d.getTime();
}
export const mamieLeftMs = (t = now()) => Math.max(0, mamieWeekEnd(t) - t);

// ce que cette ferme peut faire aujourd'hui : machine achetée, recette ouverte
export function mamieChoices() {
    const all = Object.values(RECIPES).filter(
        r =>
            FOOD_MACHINES.includes(r.machine) &&
            ITEMS[r.id] &&
            ITEMS[r.id].type === 'artisan' &&
            !r.fete &&
            !r.holiday &&
            hasMachine(r.machine) &&
            recipeUnlocked(r.id),
    );
    const quick = all.filter(r => r.time <= MAMIE_MAX_TIME);
    // 1.83.2 : une de tes bières (ou hydromels) déjà brassées
    const beers = Object.values((state.brew && state.brew.beers) || {})
        .filter(b => b.made > 0)
        .map(b => BEER + b.id);
    // 1.146 : un de tes parfums maison déjà mis en flacon
    const perfumes = Object.values((state.perfume && state.perfume.creations) || {})
        .filter(p => p.made > 0)
        .map(p => PERF + p.id);
    return [...(quick.length ? quick : all).map(r => r.id), ...beers, ...perfumes];
}

// un tirage qui ne change pas de la semaine (même graine pour tous les appels)
const hash = n => {
    let x = (n * 2654435761) >>> 0;
    x ^= x >>> 15;
    x = Math.imul(x, 2246822519) >>> 0;
    x ^= x >>> 13;
    return x >>> 0;
};

// le plat de la semaine : choisi une fois, puis gardé jusqu'au lundi suivant (même si la ferme s'agrandit entre-temps)
export function mamieDish(t = now()) {
    if (state.level < MAMIE_LVL) return null;
    const w = mamieWeek(t);
    const m = (state.mamie ||= { w: -1, id: null });
    if (
        m.w === w &&
        m.id &&
        (RECIPES[m.id] ||
            (isBeer(m.id) && state.brew && state.brew.beers[m.id.slice(BEER.length)]) ||
            (isPerf(m.id) && state.perfume && state.perfume.creations && state.perfume.creations[m.id.slice(PERF.length)]))
    )
        return m.id;
    let list = mamieChoices();
    if (!list.length) return null;
    // pas deux semaines de suite le même plat, s'il y a le choix
    if (list.length > 1) list = list.filter(id => id !== m.id);
    m.w = w;
    m.n = 0;
    m.id = list[hash(w) % list.length];
    tip('mamieDish');
    return m.id;
}

// combien de ce plat on lui a donné cette semaine
export const mamieMade = () => (mamieDish() && state.mamie.n) || 0;
export const isMamieDish = id => !!id && mamieDish() === id;
export const mamieMasteryMult = id => (isMamieDish(id) ? MAMIE_MASTERY : 1);
export const isMamieBeer = bid => mamieDish() === BEER + bid;
export const isMamiePerf = pid => mamieDish() === PERF + pid;
// le bonus de la prochaine pièce
export const mamieNowBonus = () => mamieBonusAt(mamieMade());
const dealerOf = () => {
    const n0 = mamieMade();
    return { multAt: k => mamieBonusAt(n0 + k) };
};
// combien on a de son plat sous la main
export function mamieStock() {
    const id = mamieDish();
    if (!id) return 0;
    if (isBeer(id)) return ensureBrew().stock[id.slice(BEER.length)] || 0;
    if (isPerf(id)) return ensurePerfume().stock[id.slice(PERF.length)] || 0;
    return state.inventory[id] || 0;
}
// ce qu'elle paierait pour n pièces (les meilleures d'abord), sans rien prendre
export function mamiePay(n) {
    const id = mamieDish();
    n = Math.min(n, mamieStock());
    if (!id || n <= 0) return 0;
    if (isBeer(id)) return dealBeer(id.slice(BEER.length), n, false);
    if (isPerf(id)) return dealPerf(id.slice(PERF.length), n, false);
    return sellBatch(id, n, false, dealerOf()).gain;
}
// bière : même barème que sellBeer (les plus hauts rangs d'abord), sans rien prendre
function dealBeer(bid, n, apply, at) {
    if (apply) return sellBeer(bid, n, at, dealerOf()) || 0;
    const B = ensureBrew(),
        q = B.q[bid] || {};
    // la valeur d'une bouteille de chaque rang : on prend les plus hauts d'abord
    let left = n,
        coins = 0;
    const d = dealerOf();
    let idx = 0;
    const per = r => beerDealPrice(bid, r, d.multAt(idx++));
    for (const [r, f] of [
        [4, 'd'],
        [3, 'p'],
        [2, 'g'],
        [1, 's'],
    ]) {
        const t = Math.min(left, q[f] || 0);
        left -= t;
        for (let k = 0; k < t; k++) coins += per(r);
    }
    for (let k = 0; k < left; k++) coins += per(0);
    return coins;
}
function dealPerf(pid, n, apply, at) {
    if (apply) return sellPerfume(pid, n, at, dealerOf()) || 0;
    const q = perfumeQual(pid);
    let left = n,
        coins = 0;
    const d = dealerOf();
    let idx = 0;
    const per = r => perfumeDealPrice(pid, r, d.multAt(idx++));
    for (const [r, f] of [
        [4, 'd'],
        [3, 'p'],
        [2, 'g'],
        [1, 's'],
    ]) {
        const t = Math.min(left, q[f] || 0);
        left -= t;
        for (let k = 0; k < t; k++) coins += per(r);
    }
    for (let k = 0; k < left; k++) coins += per(0);
    return coins;
}
// donne n pièces de son plat à Mamie : elles partent, elle paie tout de suite
export function deliverMamie(at, n = Infinity) {
    const id = mamieDish();
    n = Math.min(n, mamieStock());
    if (!id || n <= 0) return false;
    let gold;
    if (isBeer(id)) gold = dealBeer(id.slice(BEER.length), n, true, at);
    else if (isPerf(id)) gold = dealPerf(id.slice(PERF.length), n, true, at);
    else {
        const r = sellBatch(id, n, true, dealerOf());
        gold = r.gain;
        n = r.sold;
        earn(gold, at);
    }
    state.mamie.n = (state.mamie.n || 0) + n;
    state.income.mamie = (state.income.mamie || 0) + gold;
    addXp(Math.round(gold / 10), at);
    sfx('coin');
    buzz(10);
    if (at) burst(at, 'crumbs', 8);
    return true;
}
// ce qu'il faut pour afficher le plat de la semaine : nom, dessin, et où aller
export function mamieInfo() {
    const id = mamieDish();
    if (!id) return null;
    if (isBeer(id)) {
        const b = state.brew.beers[id.slice(BEER.length)];
        return { id, beer: true, perf: false, name: b.name, icon: ['ui', 'beer'], machine: 'brewery' };
    }
    if (isPerf(id)) {
        const p = state.perfume.creations[id.slice(PERF.length)];
        return { id, beer: false, perf: true, pid: p.id, name: p.name, icon: ['ui', 'perfume'], machine: 'perfume' };
    }
    return { id, beer: false, perf: false, name: ITEMS[id].name, icon: ['item', id], machine: RECIPES[id].machine };
}
