// 1.19.1 : Armand, chef du Grand Hôtel. Une fois par semaine (temps réel, même jeu fermé) il passe trois jours.
// Le joueur lui déclare un produit phare (produit maîtrisé, variété génétique ou création d'atelier).
// Chaque unité livrée paie tout de suite à prix fixe ; la commande finie donne un bonus, des matériaux rares et +1 de fidélité.
import { state, scaleLvl } from '../core/state.js';
import { visitor } from '../core/visits.js';
import { view } from '../core/view.js';
import { pickRand, round5 } from '../core/format.js';
import { toast, sfx, buzz, burst } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { ARMAND, RARE } from '../data/commerce.js';
import { earn, addXp, getXpReq } from './player.js';
import { MAX_LEVEL } from '../data/progress.js';
import { clampQuality, qual } from './farm.js';
import { giveRare } from './barn.js';
import { stayOf, domStepSum } from './estate.js';
import { masteryKnown, masteryStars, masteryMult, masteryExtra } from './mastery.js';
import { varieties, vdef, varName, vdefMult, varRanks, takeVarUnits, clampVarieties } from './genetics.js';
import { myBeers, beerOf, beerStock, beerQual, beerPrice } from './brewery.js';
import { myFromages, fromageOf, fromageStock, fromageQual, fromagePrice, takeFromageUnitsForUse } from './fromagerie.js';
import { myEpiceries, epicerieOf, epicerieStock, epicerieQual, epiceriePrice, takeEpicerieUnitsForUse } from './epicerie.js';
import { myConfs, confOf, confStock, confQual, confPrice } from './confiserie.js';
import { myPerfumes, perfumeOf, perfumeStock, perfumeQual, perfumePrice } from './perfume.js';
import { myDomWines, domWineOf, domWineStock, domWinePrice, takeDomWineUnitsForUse } from './domwine.js';
import { myPatisseries, patOf, patStock, patPrice, takePatUnitsForUse } from './patisserie.js';
import { fait } from './faits.js';

export const armandOpen = () => state.level >= ARMAND.lvl;
const V = visitor(ARMAND.every, () => stayOf(ARMAND.stay, ARMAND.every));
const cycle = V.cycle;
export const armandArrive = V.arrive;
export const armandLeave = V.leave;
// 1.22 : un visiteur déjà reparti ne revient pas dans la même semaine si la Réception allonge son séjour
export const armandHere = t => armandOpen() && V.here(t) && !(state.armand && state.armand.gone === cycle(t));
// 1.20 : la Suite d'Armand (domaine) ouvre jusqu'à 4 produits phares, garde la commande en cours d'une visite à l'autre et paie 10 % de plus.
export const armandSlots = () => 1 + domStepSum('armand', 'slot');
const keepOn = () => domStepSum('armand', 'keep') > 0;
// { k, flags: [produit|null], fid: { produit: n }, orders: [commande|null] } ; l'ancienne forme (un produit, une commande) est convertie
const A = () => {
    const a = (state.armand = state.armand || { k: -1, flags: [], fid: {}, orders: [] });
    if ('flagship' in a || 'order' in a) {
        a.flags = [a.flagship || null];
        a.orders = [a.order || null];
        delete a.flagship;
        delete a.order;
    }
    a.flags = a.flags || [];
    a.orders = a.orders || [];
    while (a.flags.length < armandSlots()) a.flags.push(null);
    while (a.orders.length < armandSlots()) a.orders.push(null);
    return a;
};

// ---------------- 1.196 / 1.200 : produits standards, variétés génétiques et créations des 7 ateliers ----------------
const CREATORS = {
    brew: { tag: 'Brasserie', goPath: 'machines/brew', of: beerOf, stock: beerStock, qual: beerQual, price: beerPrice, store: () => state.brew },
    fromage: {
        tag: 'Fromagerie',
        goPath: 'machines/fromagerie',
        of: fromageOf,
        stock: fromageStock,
        qual: fromageQual,
        price: fromagePrice,
        take: (cid, n) => takeFromageUnitsForUse(cid, n),
    },
    epicerie: {
        tag: 'Épicerie fine',
        goPath: 'machines/epicerie',
        of: epicerieOf,
        stock: epicerieStock,
        qual: epicerieQual,
        price: epiceriePrice,
        take: (cid, n) => takeEpicerieUnitsForUse(cid, n),
    },
    conf: { tag: 'Confiserie', goPath: 'machines/confiserie', of: confOf, stock: confStock, qual: confQual, price: confPrice, store: () => state.confiserie },
    perfume: { tag: 'Parfumerie', goPath: 'machines/perfume', of: perfumeOf, stock: perfumeStock, qual: perfumeQual, price: perfumePrice, store: () => state.perfume },
    domwine: {
        tag: 'Domaine Viticole',
        goPath: 'village/domaine#chai',
        of: domWineOf,
        stock: domWineStock,
        qual: cid => {
            const a = (state.domWine && state.domWine.q && state.domWine.q[cid]) || [];
            return { s: a[1] || 0, g: a[2] || 0, p: a[3] || 0, d: a[4] || 0 };
        },
        price: domWinePrice,
        take: (cid, n) => takeDomWineUnitsForUse(cid, n),
    },
    patisserie: {
        tag: 'Haute Pâtisserie',
        goPath: 'machines/patisserie',
        of: patOf,
        stock: patStock,
        qual: cid => {
            const a = (state.patisserie && state.patisserie.q && state.patisserie.q[cid]) || [];
            return { s: a[1] || 0, g: a[2] || 0, p: a[3] || 0, d: a[4] || 0 };
        },
        price: patPrice,
        take: (cid, n) => takePatUnitsForUse(cid, n),
    },
};

export const armandIsStd = ref => !!(ref && ITEMS[ref]);

export function armandInfo(ref) {
    if (!ref || typeof ref !== 'string') return null;
    if (ITEMS[ref]) {
        return { ref, kind: 'std', group: 'std', id: ref, name: ITEMS[ref].name, sell: ITEMS[ref].sell || 0, tag: 'Produit', goPath: null };
    }
    const sep = ref.indexOf(':');
    if (sep <= 0) return null;
    const kind = ref.slice(0, sep);
    const id = ref.slice(sep + 1);
    if (!id) return null;
    if (kind === 'var') {
        const v = vdef(id);
        if (!v || !ITEMS[v.base]) return null;
        if (v.kind === 'race' && !(state.genetics && state.genetics.races && state.genetics.races[v.race]) && !((state.genetics && state.genetics.stock && state.genetics.stock[id]) > 0))
            return null;
        const sell = Math.max(10, Math.round((ITEMS[v.base].sell || 10) * vdefMult(v)));
        const baseName = ITEMS[v.base].name;
        const name = v.kind === 'race' ? `${baseName} · ${varName(v)}` : varName(v);
        const tag = v.kind === 'race' ? 'Race fixée' : v.kind === 'honey' ? 'Miel floral' : v.fixed ? 'Variété fixée' : 'Variété';
        const goPath = v.kind === 'race' ? 'machines/lab#breed' : v.kind === 'honey' ? 'farm/apiary' : 'machines/lab#vars';
        return { ref, kind: 'var', group: 'gen', id, v, base: v.base, name, sell, tag, goPath };
    }
    const meta = CREATORS[kind];
    if (!meta) return null;
    const c = meta.of(id);
    if (!c) return null;
    const sell = Math.max(40, c.value || meta.price(id) || 100);
    return { ref, kind, group: 'creation', id, c, stars: c.stars || 1, name: c.name || meta.tag, sell, tag: meta.tag, goPath: meta.goPath };
}

export function armandStock(ref) {
    const info = armandInfo(ref);
    if (!info) return 0;
    if (info.kind === 'std') return state.inventory[info.id] || 0;
    if (info.kind === 'var') {
        clampVarieties();
        return Math.min((state.genetics && state.genetics.stock && state.genetics.stock[info.id]) || 0, state.inventory[info.base] || 0);
    }
    return CREATORS[info.kind].stock(info.id) || 0;
}

function armandGoldStock(ref) {
    const info = armandInfo(ref);
    if (!info) return 0;
    if (info.kind === 'std') {
        const q = qual(info.id);
        return (q.g || 0) + (q.p || 0) + (q.d || 0);
    }
    if (info.kind === 'var') {
        const r = varRanks(info.id);
        return (r[2] || 0) + (r[3] || 0) + (r[4] || 0);
    }
    const q = CREATORS[info.kind].qual(info.id) || {};
    return (q.g || 0) + (q.p || 0) + (q.d || 0);
}

function pullBucketUnits(store, cid, n) {
    if (!store || !store.stock) return false;
    const total = store.stock[cid] || 0;
    if (total < n) return false;
    const q = store.q && store.q[cid];
    if (q) {
        const ranked = (q.s || 0) + (q.g || 0) + (q.p || 0) + (q.d || 0);
        let left = Math.max(0, n - Math.max(0, total - ranked));
        for (const k of ['s', 'g', 'p', 'd']) {
            if (left <= 0) break;
            const t = Math.min(left, q[k] || 0);
            q[k] -= t;
            left -= t;
        }
    }
    store.stock[cid] = total - n;
    return true;
}

function takeArmandUnits(ref, n) {
    const info = armandInfo(ref);
    if (!info || n <= 0) return false;
    if (info.kind === 'std') {
        if ((state.inventory[info.id] || 0) < n) return false;
        state.inventory[info.id] -= n;
        clampQuality(info.id);
        return true;
    }
    if (info.kind === 'var') {
        clampVarieties();
        const have = Math.min((state.genetics && state.genetics.stock[info.id]) || 0, state.inventory[info.base] || 0);
        if (have < n) return false;
        takeVarUnits(info.id, n, false);
        state.inventory[info.base] = Math.max(0, (state.inventory[info.base] || 0) - n);
        clampQuality(info.base);
        return true;
    }
    const meta = CREATORS[info.kind];
    if (meta.take) return !!meta.take(info.id, n);
    return pullBucketUnits(meta.store(), info.id, n);
}

export const armandFlagship = (slot = 0) => {
    const f = state.armand ? A().flags[slot] : null;
    return f && armandInfo(f) ? f : null;
};
export const armandFid = id => (state.armand && state.armand.fid && state.armand.fid[id]) || 0;
export const armandOrder = (slot = 0) => {
    if (!state.armand) return null;
    const o = A().orders[slot];
    return o && armandInfo(o.id) ? o : null;
};
// il attend encore quelque chose
export const armandPending = () => {
    for (let i = 0; i < armandSlots(); i++) {
        const o = armandOrder(i);
        if (o && o.got < o.qty && !armandOff(o)) return true;
    }
    return false;
};
// les produits qu'on peut déclarer « produit phare » (un même produit ne peut pas occuper deux places)
// 1.21.2 : la commande vaut au plus ce que permet le niveau (valeur × maîtrise × fidélité) ; un produit standard trop cher pour ce budget (< 10 unités) ne se choisit pas
const armandRaw = ref => {
    const info = armandInfo(ref);
    if (!info) return 0;
    if (info.kind === 'std') {
        const boost = (1 + 0.1 * masteryStars(ref) + 0.1 * masteryExtra(ref)) * (1 + ARMAND.fidQty * armandFid(ref));
        return (ARMAND.value(scaleLvl()) * boost) / Math.max(1, ITEMS[ref].sell);
    }
    if (info.kind === 'var') {
        const boost = (1 + 0.08 * Math.min(5, masteryStars(info.base)) + (info.v.fixed ? 0.08 : 0)) * (1 + ARMAND.fidQty * armandFid(ref));
        return (ARMAND.value(scaleLvl()) * 0.75 * boost) / Math.max(10, info.sell);
    }
    const boost = (1 + 0.06 * info.stars) * (1 + ARMAND.fidQty * armandFid(ref));
    return (ARMAND.value(scaleLvl()) * 0.45 * boost) / Math.max(40, info.sell);
};

export function armandCandidates() {
    const std = masteryKnown().filter(id => masteryStars(id) >= 1 && armandRaw(id) >= ARMAND.min);
    const gen = [];
    if (state.genetics) {
        const list = varieties()
            .filter(v => v && ITEMS[v.base])
            .sort((a, b) => (b.fixed ? 1 : 0) - (a.fixed ? 1 : 0) || (state.genetics.stock[b.id] || 0) - (state.genetics.stock[a.id] || 0));
        for (const v of list) gen.push('var:' + v.id);
        if (state.genetics.rv) {
            for (const v of Object.values(state.genetics.rv)) {
                if (!v || !ITEMS[v.base]) continue;
                const ref = 'var:' + v.id;
                if (v.kind === 'race' && armandInfo(ref)) gen.push(ref);
                else if (v.kind === 'honey' && (state.genetics.stock[v.id] || 0) > 0 && armandInfo(ref)) gen.push(ref);
            }
        }
    }
    const creations = [
        ...myBeers().map(c => 'brew:' + c.id),
        ...myFromages().map(c => 'fromage:' + c.id),
        ...myEpiceries().map(c => 'epicerie:' + c.id),
        ...myConfs().map(c => 'conf:' + c.id),
        ...myPerfumes().map(c => 'perfume:' + c.id),
        ...myDomWines().map(c => 'domwine:' + c.id),
        ...myPatisseries().map(c => 'patisserie:' + c.id),
    ];
    return [...std, ...gen, ...creations];
}

const qtyBounds = ref => {
    const info = armandInfo(ref);
    if (!info || info.kind === 'std') return { min: ARMAND.min, negMin: ARMAND.min, max: ARMAND.max, step: () => 5 };
    if (info.kind === 'var') return { min: 6, negMin: 4, max: 400, step: q => (q < 15 ? 2 : 5) };
    return { min: 4, negMin: 2, max: 60, step: () => 2 };
};

export const armandQty = ref => {
    const raw = armandRaw(ref);
    const b = qtyBounds(ref);
    const s = b.step(raw);
    return Math.max(b.min, Math.min(b.max, Math.round(raw / s) * s));
};

export const armandRate = ref => {
    const info = armandInfo(ref);
    if (!info) return ARMAND.pay;
    const fid = 1 + ARMAND.fidPay * armandFid(ref);
    const dom = 1 + domStepSum('armand', 'pay');
    if (info.kind === 'std') return ARMAND.pay * masteryMult(ref) * fid * dom;
    if (info.kind === 'var') return ARMAND.pay * (1 + 0.06 * Math.min(5, masteryStars(info.base)) + (info.v.fixed ? 0.08 : 0)) * fid * dom;
    return ARMAND.pay * (1 + 0.08 * info.stars) * fid * dom;
};

// 1.66 : le prix négocié (pm) multiplie le prix d'Armand
export const armandPay = (o, n) => {
    const info = o && armandInfo(o.id);
    if (!info) return 0;
    return round5(info.sell * n * armandRate(o.id) * (o.pm || 1));
};
export const armandTotal = o => (o ? armandPay(o, o.qty) : 0);
export const armandBonus = o => round5(armandTotal(o) * ARMAND.bonus);
// 1.112 : l'expérience d'une visite d'Armand est plafonnée à 60 % du niveau en cours, toutes commandes et bonus compris
// (au niveau 22, une seule commande donnait presque trois niveaux). Les pièces ne changent pas.
export const armandXpCap = () => Math.round(ARMAND.xpCap * getXpReq(Math.min(state.level, MAX_LEVEL - 1)));
// la part de l'expérience brute qu'on garde : le plafond rapporté à tout ce que la visite peut donner
const xpShare = () => {
    let all = 0;
    for (let i = 0; i < armandSlots(); i++) {
        const o = armandOrder(i);
        if (o && !armandOff(o)) all += armandTotal(o) * (1 + ARMAND.bonus) * ARMAND.xp;
    }
    return all > 0 ? Math.min(1, armandXpCap() / all) : 1;
};
// l'expérience vraiment donnée : réduite d'abord, puis bornée par ce qui reste du plafond de la visite
function armandXp(raw, at) {
    const a = A();
    if (a.xk !== cycle()) Object.assign(a, { xk: cycle(), xg: 0 });
    const give = Math.max(0, Math.min(Math.round(raw * xpShare()), armandXpCap() - a.xg));
    a.xg += give;
    if (give > 0) addXp(give, at);
    return give;
}
export const armandBonusXp = o => Math.round(armandBonus(o) * ARMAND.xp * xpShare());

// un produit standard devenu trop cher pour le budget du niveau (ancienne sauvegarde) ne donne pas de commande
// 1.66 : une nouvelle commande commence « à discuter » (deal : 'talk', puis 'ok' conclue, ou 'off' retirée pour la semaine)
const makeOrder = ref => {
    const info = armandInfo(ref);
    if (!info) return null;
    if (info.kind === 'std' && armandRaw(ref) < ARMAND.min) return null;
    return { id: ref, qty: armandQty(ref), got: 0, done: false, deal: 'talk', pm: 1, round: 0 };
};

// à chaque seconde (et au retour) : une nouvelle visite au début de chaque semaine
export function armandTick() {
    if (!armandOpen()) return false;
    const k = cycle();
    const a = A();
    if (!armandHere()) {
        if (a.k === k && !V.here()) a.gone = k;
        if (!a.orders.some(Boolean)) return false;
        // il repart : sans la Suite, les commandes disparaissent ; avec elle, seules les commandes finies s'effacent
        const next = a.orders.map(o => (keepOn() && o && !o.done && !armandOff(o) && armandInfo(o.id) ? o : null));
        const changed = next.some((o, i) => o !== a.orders[i]);
        a.orders = next;
        return changed;
    }
    if (a.k === k) return false;
    a.k = k;
    a.orders = a.flags.map((id, i) => {
        if (!id || !armandInfo(id)) return null;
        const old = a.orders[i];
        return keepOn() && old && old.id === id && !old.done && !armandOff(old) ? old : makeOrder(id);
    });
    if (view.started && !view.hidden) {
        toast('Armand, du Grand Hôtel, est de passage : trois jours pour le servir !', ['villager', 'armand']);
        sfx('horn');
    }
    return true;
}

// déclarer (ou changer) un produit phare : libre tant que rien n'est livré sur cette place
export const armandCanChange = (slot = 0) => {
    const o = armandOrder(slot);
    return slot < armandSlots() && (!o || o.got === 0);
};
export function setFlagship(id, slot = 0) {
    if (!armandOpen() || !armandInfo(id) || !armandCandidates().includes(id) || !armandCanChange(slot)) return false;
    const a = A();
    if (a.flags.some((f, i) => f === id && i !== slot)) return false;
    a.flags[slot] = id;
    a.orders[slot] = armandHere() ? makeOrder(id) : null;
    sfx('ok');
    return true;
}

// livrer tout ce qu'on a (ou n unités) sur une place
export function deliverArmand(at, slot = 0, n) {
    const a = state.armand;
    const o = a && armandHere() && a.k === cycle() && armandOrder(slot);
    if (!o || o.done || !armandDealt(o)) return false;
    const can = Math.min(armandStock(o.id), o.qty - o.got, n || Infinity);
    if (can <= 0 || !takeArmandUnits(o.id, can)) return false;
    o.got += can;
    fait('armand');
    const gold = armandPay(o, can);
    earn(gold, at);
    armandXp(gold * ARMAND.xp, at);
    state.income.trucks = (state.income.trucks || 0) + gold;
    sfx('load');
    buzz(10);
    if (at) burst(at, 'crumbs', 8);
    if (o.got >= o.qty) {
        o.done = true;
        const bonus = armandBonus(o);
        earn(bonus, at);
        armandXp(armandBonus(o) * ARMAND.xp, at);
        for (let j = 0; j < ARMAND.mats; j++) giveRare(pickRand(RARE), 2, at);
        // 1.66 : une commande réduite (« moins de quantité ») ne fait pas gagner de fidélité
        if (!o.half) a.fid[o.id] = Math.min(ARMAND.fidMax, armandFid(o.id) + 1);
        state.stats.armands = (state.stats.armands || 0) + 1;
        state.income.trucks += bonus;
        sfx('level');
        toast('Commande d’Armand complète ! Le Grand Hôtel vous récompense', ['villager', 'armand']);
    }
    return true;
}

// ---------------- 1.66 : la table de négociation ----------------
// une commande d'avant la 1.66 (sans deal) est conclue
export const armandDealt = o => !!o && (!o.deal || o.deal === 'ok');
export const armandTalking = o => !!o && o.deal === 'talk';
export const armandOff = o => !!o && o.deal === 'off';
const T = ARMAND.talk;
const pickLine = list => list[Math.floor(Math.random() * list.length)];
const LINES = {
    hello: [
        'Bonjour ! J’ai une belle commande pour vous. Qu’en dites-vous ?',
        'Ah, vous voilà ! Le Grand Hôtel a faim, et j’ai pensé à vous.',
        'Je passe vite : voici ce qu’il me faudrait cette semaine.',
    ],
    helloCraft: [
        'Une création de votre maison ! Mes clients du Grand Hôtel se l’arrachent déjà.',
        'Votre spécialité maison fait sensation en salle. Faisons affaire pour cette semaine !',
        'Du sur-mesure pour notre carte gastronomique ! Voici ma commande.',
    ],
    helloGen: [
        'Votre variété sélectionnée a conquis toute la brigade ! Il m’en faut pour la carte.',
        'Un goût introuvable ailleurs… Le Grand Hôtel veut votre sélection cette semaine.',
        'J’ai vanté vos récoltes du laboratoire à nos convives. Qu’en dites-vous ?',
    ],
    yes: ['Marché conclu ! Vous êtes dur en affaires, j’aime ça.', 'Soit. Pour vous, je fais un effort.', 'D’accord, d’accord… Mais que ce soit excellent !'],
    yesMore: ['Plus ? Parfait, mes clients en redemandent.', 'Va pour la grosse commande !'],
    yesLess: ['Moins ? Bon… je ferai avec.', 'Entendu, on réduit.'],
    counter: ['C’est trop. Je vous propose plutôt ceci.', 'Coupons la poire en deux, voulez-vous ?', 'Hmm… je peux monter un peu, pas plus.'],
    leave: [
        'Tant pis, je reviendrai la semaine prochaine.',
        'Non, vraiment, c’est trop. À la semaine prochaine.',
        'Vous exagérez ! Je vais voir ailleurs cette semaine.',
    ],
    refuse: ['Dommage ! À la semaine prochaine, alors.'],
};
// son humeur de départ : la fidélité, et la qualité du stock (il sent l'or)
function startMood(o) {
    const gold = armandGoldStock(o.id);
    return Math.min(100, T.mood + T.fidMood * armandFid(o.id) + (gold * 2 >= o.qty ? T.goldMood : 0));
}
export const armandMood = (slot = 0) => {
    const o = armandOrder(slot);
    if (!armandTalking(o)) return 0;
    if (o.mood === undefined) o.mood = startMood(o);
    return o.mood;
};
export const armandSay = (slot = 0) => {
    const o = armandOrder(slot);
    if (!o) return '';
    if (!o.say) {
        const info = armandInfo(o.id);
        const pool = info && info.group === 'creation' ? LINES.helloCraft : info && info.group === 'gen' ? LINES.helloGen : LINES.hello;
        o.say = pickLine(pool);
    }
    return o.say;
};
export const armandRoundsLeft = (slot = 0) => {
    const o = armandOrder(slot);
    return o ? Math.max(0, T.rounds - (o.round || 0)) : 0;
};
// la chance d'un « oui » à une demande (affichée en mots, pas en chiffres)
export function armandChance(slot, ask) {
    const o = armandOrder(slot),
        a = T.asks[ask];
    if (!armandTalking(o) || !a) return 0;
    const extra = o.counter ? T.relance : 0;
    return Math.max(0.05, Math.min(0.95, (armandMood(slot) - a.cost - extra) / 100));
}
function conclude(o, said) {
    o.deal = 'ok';
    o.say = said;
    delete o.counter;
    state.stats.armandDeals = (state.stats.armandDeals || 0) + 1;
    if (o.pm > 1) state.stats.armandBest = Math.max(state.stats.armandBest || 0, Math.round((o.pm - 1) * 100));
}
const capQty = (q, ref) => {
    const b = qtyBounds(ref);
    const s = b.step(q);
    return Math.max(b.negMin, Math.min(b.max, Math.round(q / s) * s));
};
// ask : 'yes' (accepter l'offre ou la contre-proposition), 'up10', 'up25', 'more', 'less', 'no'
export function armandTalk(slot, ask) {
    const o = armandOrder(slot);
    if (!armandHere() || !armandTalking(o)) return false;
    armandMood(slot);
    if (ask === 'yes') {
        if (o.counter) {
            o.pm = o.counter.pm;
            o.qty = o.counter.qty;
        }
        conclude(o, pickLine(LINES.yes));
        sfx('ok');
        return 'yes';
    }
    if (ask === 'no') {
        o.deal = 'off';
        o.say = pickLine(LINES.refuse);
        sfx('click');
        return 'off';
    }
    if (ask === 'less') {
        if (o.counter) o.pm = o.counter.pm;
        o.qty = capQty(o.qty * 0.5, o.id);
        o.half = true;
        conclude(o, pickLine(LINES.yesLess));
        sfx('ok');
        return 'yes';
    }
    const a = T.asks[ask];
    if (!a) return false;
    const chance = armandChance(slot, ask);
    const base = o.counter || { pm: o.pm, qty: o.qty };
    o.round = (o.round || 0) + 1;
    o.mood -= a.cost + (o.counter ? T.relance : 0);
    const want = { pm: Math.round((base.pm + (a.pm || 0)) * 100) / 100, qty: a.qty ? capQty(base.qty * a.qty, o.id) : base.qty };
    if (Math.random() < chance) {
        o.pm = want.pm;
        o.qty = want.qty;
        conclude(o, pickLine(a.qty ? LINES.yesMore : LINES.yes));
        sfx('coin');
        return 'yes';
    }
    // il refuse : une contre-proposition à mi-chemin, tant qu'il est de bonne humeur et qu'il reste des tours
    if (o.mood >= T.counterMin && o.round < T.rounds) {
        o.counter = { pm: Math.round(((base.pm + want.pm) / 2) * 100) / 100, qty: a.qty ? capQty((base.qty + want.qty) / 2, o.id) : base.qty };
        o.say = pickLine(LINES.counter);
        sfx('click');
        return 'counter';
    }
    // il s'en va : la commande est retirée pour la semaine ; vexé après deux demandes, il perd un peu de fidélité
    o.deal = 'off';
    o.say = pickLine(LINES.leave);
    if (o.round >= 2) state.armand.fid[o.id] = Math.max(0, armandFid(o.id) - 1);
    sfx('error');
    return 'off';
}
