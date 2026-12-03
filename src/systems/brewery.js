// La brasserie de l'abbaye (1.6) : on compose ses bières (malt, houblon, 1 à 3 ingrédients), on les nomme,
// on les vend. Depuis 1.6.3, le vieillissement en fût se fait à la cave (le cellier ne sert plus qu'aux anciennes sauvegardes).
import { metierCellar } from './metier.js';
import { kidFx } from './family.js';
import { addRenom, RENOM } from './renom.js';
import { state, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { toast, sfx, buzz, burst, float, emit } from '../core/bus.js';
import { farmSeasonAdd } from './port.js';
import { ITEMS } from '../data/items.js';
import { FLAVORS } from '../data/genetics.js';
import {
    ABBEY,
    MALTS,
    MALT_IDS,
    HOP_DOSES,
    NOTES,
    PAIRS,
    CLASSICS,
    BARRELS,
    CELLAR,
    BEER_BOOK,
    DEMAND,
    BEER_ORDERS,
    MEAD,
    MEAD_BASES,
    MEAD_CLASSICS,
    CIDER,
    CIDER_BASES,
    CIDER_IDS,
    CIDER_CLASSICS,
    SAKE,
    SAKE_BASES,
    SAKE_IDS,
    SAKE_CLASSICS,
    BREW_PREFS,
} from '../data/abbey.js';
import { HONEYS, HONEY_COL } from '../data/honey.js';
import { VILLAGERS } from '../data/village.js';
import { addFriendship } from './village.js';
import { projectDone } from './story.js';
import { earn, addXp } from './player.js';
import { clampQuality, qual } from './farm.js';
import { QUALITY, QX } from '../data/farm.js';
import { vatBonus } from './buildings.js';
import { varName, traitOf, FLAVOR_IDS, clampVarieties, scoreTier, takeVarUnits, varRanks, plainRanks, QK, vdef, vdefMult } from './genetics.js';
import { honeyProd } from './honey.js';
import { domStepSum } from './estate.js';
import { tip } from './tips.js';
import { talentFx } from './friends.js';

// ---------------- 1.68, 1.181 & 1.182 : base d'une boisson : malt (bière), miel (hydromel), verger (cidre) ou riz (saké) ----------------
export const isMead = malt => typeof malt === 'string' && malt.startsWith('mead:');
export const meadHoney = malt => (isMead(malt) ? malt.slice(5) : null);
export const meadOpen = () => brewOpen() && state.level >= MEAD.lvl;
export const isCider = malt => typeof malt === 'string' && malt.startsWith('cider:');
export const ciderType = malt => (isCider(malt) ? malt.slice(6) : null);
export const ciderOpen = () => brewOpen() && state.level >= CIDER.lvl;
export const isSake = malt => typeof malt === 'string' && malt.startsWith('sake:');
export const sakeType = malt => (isSake(malt) ? malt.slice(5) : null);
export const sakeOpen = () => brewOpen() && state.level >= SAKE.lvl;
// la fiche d'une base : nom, couleur, goût, préférences
export function baseOf(malt) {
    if (isMead(malt)) {
        const h = meadHoney(malt),
            b = MEAD_BASES[h] || MEAD_BASES.all;
        return { name: 'Hydromel', color: HONEY_COL[h] || HONEY_COL.all, taste: b.taste, likes: b.likes, text: b.text, mead: true, honey: h };
    }
    if (isCider(malt)) {
        const k = ciderType(malt),
            b = CIDER_BASES[k] || CIDER_BASES.sweet;
        return { name: b.name, short: b.short, color: b.color, taste: b.taste, likes: b.likes, text: b.text, cider: true, ciderKey: k, cost: b.cost };
    }
    if (isSake(malt)) {
        const k = sakeType(malt),
            b = SAKE_BASES[k] || SAKE_BASES.junmai;
        return { name: b.name, short: b.short, color: b.color, taste: b.taste, likes: b.likes, text: b.text, sake: true, sakeKey: k, cost: b.cost };
    }
    return MALTS[malt] || MALTS.maltBlond;
}
// « de lavande », « d'oranger », ou rien pour le toutes fleurs
const honeyDe = h => (HONEYS[h] ? ' ' + HONEYS[h].name.replace(/^Miel /, '') : '');
// le miel d'un brassin : le miel ordinaire (toutes fleurs) ou un miel de fleur (genetics.rv)
const baseItem = malt => (isMead(malt) ? (meadHoney(malt) === 'all' ? 'honey' : honeyProd(meadHoney(malt))) : malt);
const baseQualItems = malt => {
    if (isMead(malt)) return [baseItem(malt)];
    if (isCider(malt)) return Object.keys((CIDER_BASES[ciderType(malt)] || CIDER_BASES.sweet).cost);
    if (isSake(malt)) return Object.keys((SAKE_BASES[sakeType(malt)] || SAKE_BASES.junmai).cost);
    return [];
};
export const meadHoneys = () => ['all', ...Object.keys(HONEYS).filter(k => state.genetics && (state.genetics.stock['H' + k] || 0) > 0)];

// ---------------- ouverture ----------------
export const brewOpen = () => projectDone('brewhall');
export const cellarOpen = () => projectDone('barrelcellar');
export const brewSlots = (malt = null) => {
    const n = projectDone('labelshop') ? 3 : projectDone('fermenters') ? 2 : 1;
    // 1.68 : hydromel (4 au plus) ; 1.181/1.182 : cidre & saké (3 au plus)
    if (isMead(malt)) return Math.min(MEAD.maxSlots, n + 1);
    if (isCider(malt)) return Math.min(CIDER.maxSlots, n);
    if (isSake(malt)) return Math.min(SAKE.maxSlots, n);
    return n;
};
export const vatCount = () =>
    Object.entries(ABBEY.vats).reduce((a, [p, n]) => a + (projectDone(p) ? n : 0), 0) + (brewOpen() ? vatBonus() + domStepSum('annex', 'vat') : 0);
// ce qu'on peut mettre dans une bière : toutes les cultures et tous les fruits
export const BREWABLE = Object.values(ITEMS)
    .filter(i => (i.type === 'crop' || i.type === 'tree') && FLAVORS[i.id] && i.id !== 'hop')
    .map(i => i.id);

// 1.91 : des produits d'atelier se brassent aussi (caramel, chocolat, café, cidre, piment en poudre, sucre).
// Ils ne figurent pas au livre des bières (BREWABLE) mais se choisissent comme les cultures, et ne comptent que si on en a en stock.
export const BREW_EXTRA = {
    caramel: [3, 0, 2, 0, 1],
    sugar: [5, 0, 0, 0, 0],
    brownSugar: [4, 0, 1, 0, 1],
    darkChoc: [1, 0, 5, 0, 1],
    coffee: [0, 1, 5, 0, 1],
    cider: [2, 4, 0, 0, 0],
    espelettePowder: [0, 0, 0, 5, 1],
};
export const isBrewable = id => BREWABLE.includes(id) || id in BREW_EXTRA;

// ---------------- 1.7 : un ingrédient peut être une variété du labo (son identifiant « v12 ») ----------------
// 1.68 : aussi un miel de fleur (sa base), lu dans le registre commun
const VAR = id => (state.genetics && (state.genetics.vars[id] || vdef(id))) || null;
export const ingBase = id => (VAR(id) ? VAR(id).base : id);
// le goût d'un ingrédient : celui de l'espèce, ou celui que la variété exprime vraiment
export const ingFlavor = id => (VAR(id) && VAR(id).g ? FLAVOR_IDS.map(k => traitOf(VAR(id).g, k)) : FLAVORS[id] || BREW_EXTRA[id] || [0, 0, 0, 0, 0]);
export const ingName = id => (VAR(id) ? varName(VAR(id)) : ITEMS[id] ? ITEMS[id].name : 'variété perdue');
const ingLow = id => (VAR(id) ? varName(VAR(id)) : ITEMS[id] ? ITEMS[id].name.toLowerCase() : 'variété perdue');
const ingValue = id =>
    id in BREW_EXTRA
        ? Math.round(((ITEMS[id] && ITEMS[id].sell) || 0) * 0.2)
        : VAR(id)
          ? (ITEMS[VAR(id).base].sell || 0) * vdefMult(VAR(id))
          : (ITEMS[id] && ITEMS[id].sell) || 0;
// combien on en a : pour une variété, ses produits (qui font partie du stock de l'espèce)
export function ingHave(id) {
    const v = VAR(id);
    if (!v) return state.inventory[id] || 0;
    clampVarieties();
    return Math.min(state.genetics.stock[id] || 0, state.inventory[v.base] || 0);
}
const TIERS = [
    [4, 'd'],
    [3, 'p'],
    [2, 'g'],
    [1, 's'],
];
const bestOn = () => !!(state.genetics && state.genetics.bestFirst);
// retire n unités d'un ingrédient ; avec « meilleurs ingrédients d'abord », les plus hauts rangs partent en premier.
// Renvoie les points de qualité pris (0 à 4 par unité), pour le rang de la bière.
// 1.62 : une variété apporte toujours le vrai rang de ses propres unités (ses meilleures d'abord) ;
// l'espèce seule ne prend que les unités qui ne sont d'aucune variété.
function ingTake(id, n, best = false) {
    const v = VAR(id);
    const base = v ? v.base : id;
    let points = 0;
    if (v) {
        const got = takeVarUnits(id, n, true);
        if (best) points = got.reduce((a, c, r) => a + c * r, 0);
    } else if (best && bestOn() && state.quality[base]) {
        const q = qual(base),
            free = plainRanks(base);
        let left = n;
        for (const r of [4, 3, 2, 1]) {
            const t = Math.min(left, free[r]);
            q[QK[r]] -= t;
            left -= t;
            points += t * r;
        }
    }
    state.inventory[base] -= n;
    clampQuality(base);
    return points;
}
// le rang qu'aurait un brassin avec le stock actuel, sans rien prendre
export function brewQuality(cost, ings, malt = null) {
    let points = 0,
        units = 0;
    // 1.68 & 1.181 : le rang d'un hydromel ou d'un cidre compte aussi celui de son miel / de ses fruits pressés
    const seen = new Set([...ings.map(([id]) => id), ...baseQualItems(malt)]);
    for (const id of seen) {
        const n = cost[id] || 0;
        units += n;
        const v = VAR(id);
        let left = n;
        const have = v ? varRanks(id) : bestOn() ? plainRanks(id) : null;
        if (have)
            for (const r of [4, 3, 2, 1]) {
                const t = Math.min(left, have[r]);
                left -= t;
                points += t * r;
            }
    }
    return units ? scoreTier(points / units) : 0;
}

// ---------------- la qualité des bouteilles en stock : B.q[bid] = { s, g, p, d } ----------------
export const beerQual = bid => {
    const B = ensureBrew();
    const q = (B.q[bid] = B.q[bid] || { s: 0, g: 0, p: 0, d: 0 });
    let over = q.s + q.g + q.p + q.d - (B.stock[bid] || 0);
    for (const k of ['s', 'g', 'p', 'd']) {
        if (over <= 0) break;
        const t = Math.min(q[k], over);
        q[k] -= t;
        over -= t;
    }
    return q;
};
// le plus haut rang dont le stock couvre tout un lot de n bouteilles
export function beerPutQuality(bid, n) {
    const q = beerQual(bid);
    for (const [r, f] of TIERS) if (q[f] >= n) return r;
    return 0;
}
// les variétés qu'on peut mettre dans une bière : celles d'une espèce brassable, avec des produits en stock
export const brewVarieties = () => (state.genetics ? Object.values(state.genetics.vars).filter(v => BREWABLE.includes(v.base) && ingHave(v.id) > 0) : []);
// pour le dessin de la bouteille : l'espèce de chaque variété
const basesOf = ings => Object.fromEntries(ings.filter(([id]) => VAR(id)).map(([id]) => [id, VAR(id).base]));

export function ensureBrew() {
    const B = (state.brew = state.brew || {});
    B.next = B.next || 1;
    B.beers = B.beers || {};
    B.sig = B.sig || {};
    B.stock = B.stock || {};
    B.q = B.q || {};
    B.book = B.book || {};
    B.bookClaimed = B.bookClaimed || 0;
    B.vats = B.vats || [];
    B.barrels = B.barrels || [];
    B.draft = B.draft || { malt: 'maltBlond', hop: 1, ings: [] };
    B.draft.ings = B.draft.ings.filter(([id]) => isBrewable(id) || (VAR(id) && BREWABLE.includes(VAR(id).base)));
    if (isMead(B.draft.malt) && !meadOpen()) B.draft.malt = B.draft.beerMalt || 'maltBlond';
    if (isCider(B.draft.malt) && !ciderOpen()) B.draft.malt = B.draft.beerMalt || 'maltBlond';
    if (isSake(B.draft.malt) && !sakeOpen()) B.draft.malt = B.draft.beerMalt || 'maltBlond';
    fixAgedNames(B);
    B.demand = B.demand || {};
    B.orders = B.orders || [];
    B.nextOrder = B.nextOrder || 0;
    while (B.vats.length < vatCount()) B.vats.push(null);
    return B;
}

// ---------------- le goût ----------------
const noteOf = v => v.indexOf(Math.max(...v));
const det = k => (k === 0 ? 'le ' : 'l’') + NOTES[k];
const cap = t => t[0].toUpperCase() + t.slice(1);
// profil d'une recette : malt + houblon + ingrédients dosés
export function brewProfile(malt, hop, ings) {
    const p = [...baseOf(malt).taste];
    p[2] += isMead(malt) || isCider(malt) || isSake(malt) ? 0 : hop;
    for (const [id, d] of ings) ingFlavor(id).forEach((v, k) => (p[k] += v * d));
    return p;
}
// l'accord : de 0 à 3 étoiles, avec ses raisons
export function brewHarmony(malt, hop, ings) {
    const reasons = [];
    if (!ings.length) return { stars: 0, reasons: ['Ajoutez au moins un ingrédient.'] };
    // le goût des ingrédients seuls, selon leurs doses
    const ip = [0, 0, 0, 0, 0];
    for (const [id, d] of ings) ingFlavor(id).forEach((v, k) => (ip[k] += v * d));
    const order = ip.map((v, k) => [v, k]).sort((x, y) => y[0] - x[0]);
    const [a, b] = [order[0][1], order[1][1]];
    let score = 0;
    // deux notes bien présentes qui s'accordent (ou se battent)
    if (order[1][0] >= order[0][0] * 0.3 && order[1][0] > 0) {
        const pair = PAIRS[`${Math.min(a, b)}-${Math.max(a, b)}`] || 0;
        if (pair > 0) reasons.push(`${cap(det(a))} et ${det(b)} vont bien ensemble.`);
        if (pair < 0) reasons.push(`${cap(det(a))} et ${det(b)} se battent.`);
        score += pair;
    } else reasons.push(`Une seule note domine : ${NOTES[a]}.`);
    // le malt (ou le miel, cidre, saké) aime certaines notes
    const bd = baseOf(malt);
    const who = bd.mead ? `L’hydromel${honeyDe(bd.honey)}` : bd.cider || bd.sake ? `Le ${bd.name.toLowerCase()}` : `Une ${bd.name.toLowerCase()}`;
    if (!bd.likes.length) reasons.push(`${who} ${bd.text}.`);
    else if (bd.likes.includes(a)) {
        score += 1;
        reasons.push(`${who} ${bd.text}.`);
    } else
        reasons.push(
            `${who} ${bd.text} : essayez ${bd.mead ? 'un autre miel' : bd.cider ? 'une autre base de verger' : bd.sake ? 'un autre style de saké' : 'un autre malt'}.`,
        );
    // le houblon : trop fort pour une bière douce, bienvenu dans une bière amère ou épicée
    if (bd.mead || bd.cider || bd.sake) hop = 0; // pas de houblon dans un hydromel, un cidre ni un saké
    if (hop === 3 && a === 0) {
        score -= 1;
        reasons.push('Trop de houblon pour une bière douce.');
    }
    if (hop === 1 && (a === 2 || a === 3)) reasons.push('Un houblon plus fort irait bien à ce goût.');
    if (hop === 3 && (a === 2 || a === 3)) {
        score += 1;
        reasons.push('Le houblon fort relève ce goût.');
    }
    // plusieurs ingrédients : un vrai mélange, ou une dispute
    const tops = ings.map(([id]) => noteOf(ingFlavor(id)));
    // 1.48 : une grande recette de brasseur (les variétés du labo comptent pour leur espèce)
    const bases = ings.map(([id]) => (VAR(id) ? VAR(id).base : id));
    // 1.68 : classiques de l'hydromel ; 1.181 : classiques du cidrier ; 1.182 : classiques du saké
    const classic = bd.mead
        ? MEAD_CLASSICS.find(c => c.any.some(id => bases.includes(id)))
        : bd.cider
          ? CIDER_CLASSICS.find(c => c.any.some(id => bases.includes(id)))
          : bd.sake
            ? SAKE_CLASSICS.find(c => c.any.some(id => bases.includes(id)))
            : CLASSICS.find(c => c.ings.every(id => bases.includes(id)));
    if (classic && !bd.mead && !bd.cider && !bd.sake) {
        reasons.push(classic.text);
        return { stars: Math.max(0, Math.min(3, score + 2)), reasons, classic: classic.id };
    }
    // 1.68, 1.181 & 1.182 : un classique d'hydromel, cidre ou saké aide (+1), mais le mélange compte encore
    if (classic) {
        reasons.push(classic.text);
        score += 1;
    }
    let clash = false;
    for (let x = 0; x < tops.length; x++)
        for (let y = x + 1; y < tops.length; y++) if ((PAIRS[`${Math.min(tops[x], tops[y])}-${Math.max(tops[x], tops[y])}`] || 0) < 0) clash = true;
    if (clash) {
        score -= 1;
        reasons.push('Deux ingrédients ne s’entendent pas.');
    } else if (ings.length > 1 && new Set(tops).size > 1) {
        score += 1;
        reasons.push('Un beau mélange, riche et équilibré.');
    }
    return { stars: Math.max(0, Math.min(3, score)), reasons, ...(classic ? { classic: classic.id } : {}) };
}
// la couleur : celle du malt, teintée par l'ingrédient principal
export function brewColor(malt) {
    return baseOf(malt).color;
}

// ---------------- le nom proposé ----------------
const low = id => ingLow(id);
export function brewName(malt, ings) {
    const list = [...ings].sort((x, y) => y[1] - x[1]).map(([id]) => low(id));
    const what = list.length === 1 ? list[0] : list.length === 2 ? `${list[0]}-${list[1]}` : `${list.slice(0, -1).join(', ')} et ${list[list.length - 1]}`;
    if (isMead(malt)) {
        // « Cyser de châtaignier pomme-noix », « Hydromel de lavande framboise-citron »
        const bases = ings.map(([id]) => (VAR(id) ? VAR(id).base : id));
        const c = MEAD_CLASSICS.find(x => x.any.some(id => bases.includes(id)));
        return `${c ? c.name : 'Hydromel'}${honeyDe(meadHoney(malt))} ${what}`;
    }
    if (isCider(malt)) {
        const bases = ings.map(([id]) => (VAR(id) ? VAR(id).base : id));
        const c = CIDER_CLASSICS.find(x => x.any.some(id => bases.includes(id)));
        const b = CIDER_BASES[ciderType(malt)] || CIDER_BASES.sweet;
        return `${c ? c.name : b.name} ${what}`;
    }
    if (isSake(malt)) {
        const bases = ings.map(([id]) => (VAR(id) ? VAR(id).base : id));
        const c = SAKE_CLASSICS.find(x => x.any.some(id => bases.includes(id)));
        const b = SAKE_BASES[sakeType(malt)] || SAKE_BASES.junmai;
        const dup = c && list.length === 1 && ((c.id === 'yuzushu' && bases[0] === 'yuzu') || (c.id === 'umeshuClassic' && bases[0] === 'ume'));
        return `${c ? c.name : b.name} ${dup ? b.short.toLowerCase() : what}`;
    }
    return `${MALTS[malt].name} ${what}`;
}
const sigOf = (malt, hop, ings) =>
    `${malt}|${hop}|${[...ings]
        .sort((x, y) => (x[0] < y[0] ? -1 : 1))
        .map(([id, d]) => id + ':' + d)
        .join(',')}`;

// ---------------- ce que coûte un brassin ----------------
export function brewCost(malt, hop, ings) {
    const c = isMead(malt)
        ? { [baseItem(malt)]: MEAD.honeyPerBrew }
        : isCider(malt)
          ? { ...(CIDER_BASES[ciderType(malt)] || CIDER_BASES.sweet).cost }
          : isSake(malt)
            ? { ...(SAKE_BASES[sakeType(malt)] || SAKE_BASES.junmai).cost }
            : { [malt]: ABBEY.maltPerBrew, hop: hop * ABBEY.hopPerDose };
    for (const [id, d] of ings) c[id] = (c[id] || 0) + d * ABBEY.ingPerDose;
    return c;
}
export const brewTime = (ings, malt = null) =>
    isMead(malt)
        ? MEAD.baseTime + MEAD.perIng * ings.length
        : isCider(malt)
          ? CIDER.baseTime + CIDER.perIng * ings.length
          : isSake(malt)
            ? SAKE.baseTime + SAKE.perIng * ings.length
            : ABBEY.baseTime + ABBEY.perIng * ings.length;
// valeur d'une bouteille
export function brewValue(malt, hop, ings, stars) {
    const cost = Object.entries(brewCost(malt, hop, ings)).reduce((a, [id, n]) => a + ingValue(id) * n, 0);
    return Math.round((((ABBEY.price * cost + 0.1 * brewTime(ings, malt)) / ABBEY.bottles) * ABBEY.harmony[stars]) / 5) * 5;
}
// tout ce qu'il faut pour brasser la recette en cours
export function brewPreview(d = ensureBrew().draft) {
    const ings = d.ings.filter(([id]) => id).slice(0, brewSlots(d.malt));
    const hop = isMead(d.malt) || isCider(d.malt) || isSake(d.malt) ? 0 : d.hop;
    const h = brewHarmony(d.malt, hop, ings);
    const cost = brewCost(d.malt, hop, ings);
    const byBase = {};
    for (const [id, n] of Object.entries(cost)) {
        const b = ingBase(id);
        byBase[b] = (byBase[b] || 0) + n;
    }
    const miss = Object.entries(cost).filter(([id, n]) => ingHave(id) < n || (state.inventory[ingBase(id)] || 0) < byBase[ingBase(id)]);
    const sig = sigOf(d.malt, hop, ings);
    const known = ensureBrew().sig[sig];
    return {
        ings,
        hop,
        mead: isMead(d.malt),
        cider: isCider(d.malt),
        sake: isSake(d.malt),
        profile: brewProfile(d.malt, hop, ings),
        harmony: h,
        cost,
        miss,
        // 1.70 : le talent de Frère Hugues
        time: Math.round((brewTime(ings, d.malt) * (1 - talentFx('brew')) * (1 - 0.08 * skill('cellarMaster'))) / kidFx('creations')),
        value: ings.length ? brewValue(d.malt, hop, ings, h.stars) : 0,
        name: known ? state.brew.beers[known].name : ings.length ? brewName(d.malt, ings) : '',
        known,
        // une recette jamais brassée garde ses étoiles secrètes : on les découvre en goûtant
        secret: !known,
        hints: brewHints(d.malt, ings),
        color: brewColor(d.malt),
        bases: basesOf(ings),
        q: brewQuality(cost, ings, d.malt),
        freeVat: ensureBrew().vats.findIndex(v => !v),
    };
}

// des indices sans les étoiles : le goût du malt et les deux notes principales
export function brewHints(malt, ings) {
    if (!ings.length) return [];
    const ip = [0, 0, 0, 0, 0];
    for (const [id, d] of ings) ingFlavor(id).forEach((v, k) => (ip[k] += v * d));
    const order = ip.map((v, k) => [v, k]).sort((x, y) => y[0] - x[0]);
    const notes = order[1][0] >= order[0][0] * 0.3 && order[1][0] > 0 ? `${NOTES[order[0][1]]} et ${NOTES[order[1][1]]}` : NOTES[order[0][1]];
    const bd = baseOf(malt);
    const who = bd.mead ? `L’hydromel${honeyDe(bd.honey)}` : bd.cider || bd.sake ? `Le ${bd.name.toLowerCase()}` : `Une ${bd.name.toLowerCase()}`;
    return [`Notes principales : ${notes}.`, `${who} ${bd.text}.`];
}
// la note qui domine les ingrédients d'une bière (pour les commandes)
export function beerNote(b) {
    if (b.note !== undefined) return b.note;
    const ip = [0, 0, 0, 0, 0];
    for (const [id, d] of b.ings) ingFlavor(id).forEach((v, k) => (ip[k] += v * d));
    return noteOf(ip);
}

// ---------------- composer ----------------
export function setDraftMalt(m) {
    if (!MALTS[m]) return false;
    ensureBrew().draft.malt = m;
    return true;
}
// 1.68, 1.181 & 1.182 : bière, hydromel, cidre & poiré, ou saké
export function setDraftKind(kind) {
    const d = ensureBrew().draft;
    const saveCur = () => {
        if (isMead(d.malt)) d.meadMalt = d.malt;
        else if (isCider(d.malt)) d.ciderMalt = d.malt;
        else if (isSake(d.malt)) d.sakeMalt = d.malt;
        else d.beerMalt = d.malt;
    };
    if (kind === 'mead') {
        if (!meadOpen()) return false;
        if (!isMead(d.malt)) {
            saveCur();
            d.malt = d.meadMalt || 'mead:all';
        }
    } else if (kind === 'cider') {
        if (!ciderOpen()) return false;
        if (!isCider(d.malt)) {
            saveCur();
            d.malt = d.ciderMalt || 'cider:sweet';
        }
    } else if (kind === 'sake') {
        if (!sakeOpen()) return false;
        if (!isSake(d.malt)) {
            saveCur();
            d.malt = d.sakeMalt || 'sake:junmai';
        }
    } else if (isMead(d.malt) || isCider(d.malt) || isSake(d.malt)) {
        saveCur();
        d.malt = d.beerMalt || 'maltBlond';
    }
    d.ings = d.ings.slice(0, brewSlots(d.malt));
    return true;
}
export function setDraftHoney(h) {
    const d = ensureBrew().draft;
    if (!meadOpen() || !MEAD_BASES[h]) return false;
    d.malt = 'mead:' + h;
    return true;
}
export function setDraftCider(c) {
    const d = ensureBrew().draft;
    if (!ciderOpen() || !CIDER_BASES[c]) return false;
    d.malt = 'cider:' + c;
    return true;
}
export function setDraftSake(s) {
    const d = ensureBrew().draft;
    if (!sakeOpen() || !SAKE_BASES[s]) return false;
    d.malt = 'sake:' + s;
    return true;
}
export function setDraftHop(n) {
    ensureBrew().draft.hop = Math.max(1, Math.min(HOP_DOSES.length, n));
    return true;
}
export function setDraftIng(slot, id) {
    const d = ensureBrew().draft;
    if (slot >= brewSlots(d.malt)) return false;
    if (id && !isBrewable(id) && !(VAR(id) && BREWABLE.includes(VAR(id).base))) return false;
    // un même ingrédient une seule fois
    if (id && d.ings.some(([x], k) => x === id && k !== slot)) return false;
    while (d.ings.length <= slot) d.ings.push([null, 1]);
    d.ings[slot] = [id, d.ings[slot][1] || 1];
    d.ings = d.ings.filter(([x]) => x);
    return true;
}
export function setDraftDose(slot, n) {
    const d = ensureBrew().draft;
    if (!d.ings[slot]) return false;
    d.ings[slot][1] = Math.max(1, Math.min(3, n));
    return true;
}

// ---------------- brasser ----------------
export function startBrew(at, d = ensureBrew().draft, quiet = false) {
    if (!brewOpen()) return false;
    const B = ensureBrew();
    const pv = brewPreview(d);
    if (!pv.ings.length || pv.miss.length || pv.freeVat < 0) {
        if (pv.miss.length && !quiet) {
            toast(`Il manque : ${pv.miss.map(([id, n]) => `${n - ingHave(id)} ${low(id)}`).join(', ')}`, ['item', ingBase(pv.miss[0][0])]);
            sfx('error');
        }
        return false;
    }
    let points = 0,
        units = 0;
    const bItems = baseQualItems(d.malt);
    const isIng = id => bItems.includes(id) || pv.ings.some(x => x[0] === id);
    for (const [id, n] of Object.entries(pv.cost)) {
        const pts = ingTake(id, n, isIng(id));
        if (isIng(id)) {
            points += pts;
            units += n;
        }
    }
    const q = units ? scoreTier(points / units) : 0;
    // une bière déjà connue garde son nom ; une nouvelle entre dans « Mes bières »
    const sig = sigOf(d.malt, pv.hop, pv.ings);
    let bid = B.sig[sig];
    if (!bid) {
        bid = 'b' + B.next++;
        B.sig[sig] = bid;
        B.beers[bid] = {
            id: bid,
            name: pv.name,
            malt: d.malt,
            hop: pv.hop,
            ings: pv.ings.map(x => [...x]),
            stars: pv.harmony.stars,
            value: pv.value,
            bases: pv.bases,
            note: beerNote({ ings: pv.ings }),
            made: 0,
            day: state.day,
        };
        if (pv.mead) Object.assign(B.beers[bid], { mead: true, honey: meadHoney(d.malt) });
        if (pv.cider) Object.assign(B.beers[bid], { cider: true, ciderKey: ciderType(d.malt) });
        if (pv.sake) Object.assign(B.beers[bid], { sake: true, sakeKey: sakeType(d.malt) });
    }
    B.vats[pv.freeVat] = { bid, until: now() + pv.time * 1000, n: ABBEY.bottles, loop: !!d.loop, q };
    if (quiet) return bid;
    sfx('machine');
    buzz(15);
    if (at) burst(at, 'sparkle', 8);
    return bid;
}
export const vatReady = v => !!v && now() >= v.until;
// la recette d'une bière, pour la rebrasser
export const recipeOf = bid => {
    const b = beerOf(bid);
    return b && !b.aged ? { malt: b.malt, hop: b.hop, ings: b.ings.map(x => [...x]) } : null;
};
export function rebrew(bid, at) {
    const r = recipeOf(bid);
    return r ? startBrew(at, r) : false;
}
// une cuve en boucle relance la même bière dès qu'elle est prête
export function toggleVatLoop(i) {
    const v = ensureBrew().vats[i];
    if (!v) return false;
    v.loop = !v.loop;
    return true;
}
export function collectVat(i, at) {
    const B = ensureBrew();
    const v = B.vats[i];
    if (!vatReady(v)) return false;
    const beer = B.beers[v.bid];
    B.vats[i] = null;
    beerQual(v.bid);
    B.stock[v.bid] = (B.stock[v.bid] || 0) + v.n;
    if (v.q) B.q[v.bid][QX.keys[v.q]] += v.n;
    // 1.87 : combien de bouteilles de cette bière ont été brassées à chaque rang (pour sa fiche du livre)
    if (v.q) {
        beer.qmade = beer.qmade || { s: 0, g: 0, p: 0, d: 0 };
        beer.qmade[QX.keys[v.q]] = (beer.qmade[QX.keys[v.q]] || 0) + v.n;
    }
    beer.made += v.n;
    state.stats.beers = (state.stats.beers || 0) + v.n;
    farmSeasonAdd(beer.mead ? 'mead' : 'beer', v.n); // 1.95 : compte pour la saison de la ferme
    if (beer.mead) state.stats.meads = (state.stats.meads || 0) + v.n;
    if (beer.cider) state.stats.ciders = (state.stats.ciders || 0) + v.n;
    if (beer.sake) state.stats.sakes = (state.stats.sakes || 0) + v.n;
    // le livre des bières : une page par ingrédient
    let newPages = 0;
    // 1.68 : un hydromel ouvre aussi la page de son miel
    if (isMead(beer.malt) && !B.book['H' + meadHoney(beer.malt)]) {
        B.book['H' + meadHoney(beer.malt)] = true;
        newPages++;
    }
    // 1.181 : un cidre ouvre aussi la page de ses fruits pressés
    if (isCider(beer.malt)) {
        for (const id of Object.keys((CIDER_BASES[ciderType(beer.malt)] || CIDER_BASES.sweet).cost)) {
            if (ITEMS[id] && !B.book[id]) {
                B.book[id] = true;
                newPages++;
            }
        }
    }
    // 1.182 : un saké ouvre aussi la page du riz
    if (isSake(beer.malt) && ITEMS.rice && !B.book.rice) {
        B.book.rice = true;
        newPages++;
    }
    for (const [id0] of beer.ings) {
        const id = ingBase(id0);
        if (ITEMS[id] && !B.book[id]) {
            B.book[id] = true;
            newPages++;
        }
    }
    addXp(Math.round(((brewTime(beer.ings, beer.malt) * 3.8) / 60) * (0.8 + beer.stars * 0.2)), at);
    if (at) float(at, [`+${v.n}`, ['ui', 'beer']], '', -20);
    if (newPages) toast(`Livre des bières : ${Object.keys(B.book).length} / ${bookTotal()} pages`, ['ui', 'beer']);
    sfx('pop');
    emit('brew', beer.id);
    return true;
}

// ---------------- vendre, renommer ----------------
export const beerOf = bid => state.brew && state.brew.beers[bid];
export const beerValue = bid => {
    const b = beerOf(bid);
    return b ? b.value : 0;
};
// la demande : chaque bouteille vendue fait baisser le prix de cette bière, qui remonte de moitié toutes les 6 heures
const demandNow = bid => {
    const d = state.brew && state.brew.demand && state.brew.demand[bid];
    return d ? d.n * Math.pow(0.5, (now() - d.t) / 1000 / DEMAND.half) : 0;
};
export const demandMult = bid => Math.max(DEMAND.floor, 1 - DEMAND.per * demandNow(bid));
export const beerPrice = bid => Math.max(5, Math.round((beerValue(bid) * demandMult(bid) * metierCellar()) / 5) * 5); // 1.114 : le vigneron
// 1.83.4 : dealer = { mult } : on la livre à Mamie : valeur de la bière (sans la baisse de demande) × mult, payée tout de suite
export const beerDealPrice = (bid, r, mult) => Math.max(5, Math.round((beerValue(bid) * QUALITY[r].mult * mult) / 5) * 5);
export function sellBeer(bid, n, at, dealer) {
    const B = ensureBrew();
    const have = B.stock[bid] || 0;
    n = Math.min(have, n);
    if (n <= 0) return false;
    const q = beerQual(bid);
    B.stock[bid] = have - n;
    let coins = 0,
        left = n;
    // le plus haut rang part en premier
    const ranks = [];
    for (const [r, f] of TIERS) {
        const t = Math.min(left, q[f]);
        q[f] -= t;
        left -= t;
        for (let k = 0; k < t; k++) ranks.push(r);
    }
    while (left-- > 0) ranks.push(0);
    let idx = 0;
    for (const r of ranks) {
        coins += dealer
            ? beerDealPrice(bid, r, dealer.multAt ? dealer.multAt(idx++) : dealer.mult)
            : Math.max(5, Math.round((beerPrice(bid) * QUALITY[r].mult) / 5) * 5);
        if (!dealer) B.demand[bid] = { n: demandNow(bid) + 1, t: now() };
    }
    earn(coins, at);
    if (!dealer) {
        state.income.brew = (state.income.brew || 0) + coins;
        state.stats.beersSold = (state.stats.beersSold || 0) + n;
    }
    if (at) float(at, [`+${coins}`, ['ui', 'coin']], '', -20);
    sfx('coin');
    return dealer ? coins : true;
}
const cleanName = name =>
    String(name || '')
        .replace(/[<>&"]/g, '')
        .trim()
        .slice(0, 22);
export function renameBeer(bid, name) {
    const b = beerOf(bid),
        n = cleanName(name);
    if (!b || !n) return false;
    b.name = n;
    return true;
}

// ---------------- le livre des bières ----------------
// 1.68 : une page par ingrédient, et une par miel brassé en hydromel
export const BOOK_HONEYS = ['all', ...Object.keys(HONEYS)];
export const bookTotal = () => BREWABLE.length + (meadOpen() ? BOOK_HONEYS.length : 0);
export const beerBookPages = () => Object.keys(ensureBrew().book).length;
export const beerBookClaimable = () => {
    const B = ensureBrew();
    const pages = beerBookPages();
    const total = bookTotal();
    const maxSteps = Math.floor(total / BEER_BOOK.every);
    return Math.floor(pages / BEER_BOOK.every) > B.bookClaimed || (!B.bookDone && pages >= total && B.bookClaimed >= maxSteps);
};
export function claimBeerBook(at) {
    const B = ensureBrew();
    if (!beerBookClaimable()) return false;
    const pages = beerBookPages();
    const total = bookTotal();
    const maxSteps = Math.floor(total / BEER_BOOK.every);
    const isFinalOnly = !B.bookDone && pages >= total && B.bookClaimed >= maxSteps;
    if (!isFinalOnly) B.bookClaimed++;
    earn(BEER_BOOK.coins * Math.max(1, B.bookClaimed), at);
    if (pages >= total && !B.bookDone) {
        B.bookDone = true;
        state.prestige.rubans += BEER_BOOK.rubans;
        toast(`Livre des bières complet ! +${BEER_BOOK.rubans} rubans`, ['ui', 'ribbon']);
    }
    sfx('level');
    return true;
}

// ---------------- l'ancien cellier (avant 1.6.3) : on vide ses fûts dans « Mes bières » ----------------
// le nom d'une bière de garde : celui de la bière, raccourci au mot près si besoin, puis son âge
function agedName(name, what) {
    const full = `${name} ${what}`;
    if (full.length <= 22) return full;
    const room = 22 - what.length - 2;
    const cut = name.slice(0, room).replace(/[\s,-]+\S*$/, '');
    return `${cut || name.slice(0, room)}… ${what}`;
}
// 1.7 : les noms coupés en plein mot par la 1.6.3 sont réparés
function fixAgedNames(B) {
    for (const b of Object.values(B.beers)) {
        if (!b.aged || b.named) continue;
        const src = B.beers[b.aged.from];
        if (!src) continue;
        const what = b.aged.turned ? 'tournée' : CELLAR.stepNames[b.aged.stage];
        if (b.name === cleanName(`${src.name} ${what}`) && b.name.length === 22) b.name = agedName(src.name, what);
    }
}
export const barrelOk = k => !BARRELS[k].item || (state.inventory[BARRELS[k].item] || 0) >= 1;
export const barrelValue = b => Math.round((beerValue(b.bid) * CELLAR.mult[b.stage] * BARRELS[b.k].mult * (b.turned ? CELLAR.turned : 1)) / 5) * 5;
export const barrelDone = b => b.turned || b.stage >= CELLAR.steps.length;
export function cellarTick(t = now()) {
    if (!state.brew || !state.brew.barrels) return false;
    let ch = false;
    state.brew.barrels.forEach(b => {
        while (b && !barrelDone(b) && t >= b.next) {
            b.stage++;
            if (Math.random() < CELLAR.turn) b.turned = true;
            if (!barrelDone(b)) b.next += CELLAR.steps[b.stage] * 1000;
            ch = true;
        }
    });
    return ch;
}
// sortir du fût : une bière de garde, avec son propre nom, entre dans « Mes bières »
export function takeFromBarrel(slot, at) {
    const B = ensureBrew();
    const b = B.barrels[slot];
    if (!b) return false;
    const src = beerOf(b.bid);
    if (b.stage === 0) {
        // trop tôt : la bière repart en stock, telle quelle
        B.stock[b.bid] = (B.stock[b.bid] || 0) + b.n;
        B.barrels[slot] = null;
        return true;
    }
    const sig = `${b.bid}|${b.k}|${b.stage}|${b.turned ? 1 : 0}`;
    let bid = B.sig[sig];
    if (!bid) {
        bid = 'b' + B.next++;
        B.sig[sig] = bid;
        const what = b.turned ? 'tournée' : CELLAR.stepNames[b.stage];
        B.beers[bid] = {
            ...src,
            id: bid,
            name: agedName(src.name, what),
            aged: { from: b.bid, k: b.k, stage: b.stage, turned: b.turned },
            value: barrelValue(b),
            made: 0,
        };
    }
    B.stock[bid] = (B.stock[bid] || 0) + b.n;
    B.beers[bid].made += b.n;
    B.barrels[slot] = null;
    addXp(20 * b.stage * b.n, at);
    sfx('pop');
    return true;
}

// ---------------- pour l'interface et le robot ----------------
export const myBeers = () =>
    Object.values(ensureBrew().beers).sort((a, b) => (state.brew.stock[b.id] || 0) - (state.brew.stock[a.id] || 0) || b.value - a.value);
export const beerStock = bid => (state.brew && state.brew.stock[bid]) || 0;
// ---------------- les commandes de bière ----------------
const pickR = a => a[Math.floor(Math.random() * a.length)];
export function newBeerOrder() {
    const B = ensureBrew();
    const who = BEER_ORDERS.who.filter(v => VILLAGERS[v]);
    const slots = brewSlots();
    const min = slots >= 2 ? pickR([1, 2, 2, 3]) : pickR([1, 1, 2]);
    // une demande réalisable : une note qu'au moins un ingrédient débloqué peut donner
    const note = pickR([0, 0, 1, 2, 3, 4]);
    // 1.68, 1.181 & 1.182 : bières, hydromels (dès niv. 47), cidres & poirés et sakés
    const roll = Math.random();
    const mead = meadOpen() && roll < 0.22;
    const cider = !mead && ciderOpen() && roll < (meadOpen() ? 0.44 : 0.24);
    const sake = !mead && !cider && sakeOpen() && roll < (meadOpen() ? 0.64 : 0.46);
    const malt =
        !mead && !cider && !sake && Math.random() < 0.6
            ? pickR(MALT_IDS)
            : cider && Math.random() < 0.45
              ? 'cider:' + pickR(CIDER_IDS)
              : sake && Math.random() < 0.45
                ? 'sake:' + pickR(SAKE_IDS)
                : null;
    const qty = BEER_ORDERS.qty[0] + Math.floor(Math.random() * (BEER_ORDERS.qty[1] - BEER_ORDERS.qty[0] + 1));
    const o = { id: 'o' + B.next++, vid: pickR(who), malt, note, min, qty };
    if (mead) o.mead = true;
    if (cider) o.cider = true;
    if (sake) o.sake = true;
    B.orders.push(o);
    return o;
}
export const beerOrderText = o => {
    const drink = o.mead
        ? 'd’un hydromel'
        : o.cider
          ? o.malt && CIDER_BASES[ciderType(o.malt)]
              ? `d’un ${CIDER_BASES[ciderType(o.malt)].name.toLowerCase()}`
              : 'd’un cidre ou poiré'
          : o.sake
            ? o.malt && SAKE_BASES[sakeType(o.malt)]
                ? `d’un ${SAKE_BASES[sakeType(o.malt)].name.toLowerCase()}`
                : 'd’un saké'
            : `d’une ${o.malt ? MALTS[o.malt].name.toLowerCase() : 'bière'}`;
    const adj =
        o.mead || o.cider || o.sake ? ['sucré', 'acide', 'amer', 'épicé', 'umami'][o.note] : ['sucrée', 'acide', 'amère', 'épicée', 'umami'][o.note];
    return `${o.qty} bouteilles ${drink} plutôt ${adj}, ${o.min} étoile${o.min > 1 ? 's' : ''} au moins`;
};
export const beerFits = (o, b) =>
    !!o.mead === isMead(b.malt) &&
    !!o.cider === isCider(b.malt) &&
    !!o.sake === isSake(b.malt) &&
    (!o.malt || b.malt === o.malt) &&
    b.stars >= o.min &&
    beerNote(b) === o.note;
export const beerOrderMatches = o => myBeers().filter(b => beerFits(o, b) && beerStock(b.id) >= o.qty);
// 1.75.3 : les meilleures bouteilles partent en premier, et chacune est payée selon son rang
function orderRanks(bid, n) {
    const q = { ...beerQual(bid) },
        out = [];
    for (const [r, f] of TIERS) {
        const t = Math.min(n - out.length, q[f]);
        for (let k = 0; k < t; k++) out.push([r, f]);
    }
    while (out.length < n) out.push([0, null]);
    return out;
}
export const beerOrderPay = (o, bid) =>
    Math.round((beerValue(bid) * BEER_ORDERS.pay * orderRanks(bid, o.qty).reduce((a, [r]) => a + QUALITY[r].mult, 0)) / 10) * 10;
export function deliverBeerOrder(oid, bid, at) {
    const B = ensureBrew();
    const k = B.orders.findIndex(o => o.id === oid);
    if (k < 0) return false;
    const o = B.orders[k];
    const b = beerOf(bid || (beerOrderMatches(o)[0] || {}).id);
    if (!b || !beerFits(o, b) || beerStock(b.id) < o.qty) return false;
    const pay = beerOrderPay(o, b.id);
    const q = beerQual(b.id);
    for (const [, f] of orderRanks(b.id, o.qty)) if (f) q[f]--;
    B.stock[b.id] -= o.qty;
    beerQual(b.id);
    earn(pay, at);
    state.income.brew = (state.income.brew || 0) + pay;
    tip('beerRank');
    addXp(BEER_ORDERS.xp + 20 * o.min, at);
    addFriendship(o.vid, BEER_ORDERS.hearts, at);
    state.stats.beerOrders = (state.stats.beerOrders || 0) + 1;
    addRenom(RENOM.beer, 'beer', at);
    B.orders.splice(k, 1);
    B.nextOrder = Math.min(B.nextOrder || Infinity, now() + 5 * 60 * 1000);
    sfx('coin');
    buzz(15);
    return true;
}
export function dismissBeerOrder(oid) {
    const B = ensureBrew();
    const k = B.orders.findIndex(o => o.id === oid);
    if (k < 0) return false;
    B.orders.splice(k, 1);
    B.nextOrder = now() + BEER_ORDERS.every * 1000;
    return true;
}
export const beerOrdersReady = () => (state.brew && state.brew.orders ? state.brew.orders.filter(o => beerOrderMatches(o).length).length : 0);

// 1.75.2 : pendant l'absence, une cuve en boucle enchaîne ses tournées (chacune repart à la fin de la précédente)
export function brewOffline(t = now()) {
    if (!brewOpen()) return 0;
    const B = ensureBrew();
    let n = 0;
    for (let i = 0; i < B.vats.length; i++) {
        let g = 0;
        while (g++ < 60) {
            const v = B.vats[i];
            if (!v || !v.loop || v.until > t) break;
            const bid = v.bid,
                end = v.until;
            collectVat(i);
            n++;
            const r = recipeOf(bid);
            const j = B.vats.findIndex(x => !x);
            if (!r || j < 0 || !startBrew(null, { ...r, loop: true }, true)) break;
            const nv = B.vats[j];
            nv.until = end + (nv.until - t);
            // 1.149 : remettre la cuve relancée à son emplacement i pour ne pas couper la boucle si une cuve précédente était vide
            if (j !== i) {
                B.vats[i] = nv;
                B.vats[j] = null;
            }
        }
    }
    return n;
}

export function brewOfflineReady(t = now()) {
    if (!brewOpen() || !state.brew) return 0;
    const since = state.lastSaved || 0;
    return (state.brew.vats || []).filter(v => v && !v.loop && v.until <= t && v.until > since).length;
}

export function brewTick() {
    if (!brewOpen()) return false;
    if (meadOpen()) tip('mead');
    const B = ensureBrew();
    let ch = false;
    if (B.orders.length < BEER_ORDERS.max && now() >= B.nextOrder) {
        newBeerOrder();
        B.nextOrder = now() + BEER_ORDERS.every * 1000;
        ch = true;
    }
    // les cuves en boucle : on met en bouteille et on relance la même bière
    B.vats.forEach((v, i) => {
        if (v && v.loop && vatReady(v)) {
            const bid = v.bid;
            collectVat(i);
            const r = recipeOf(bid);
            if (r && startBrew(null, { ...r, loop: true }, true)) ch = true;
            else if (view.started && B.beers[bid]) toast(`${B.beers[bid].name} : plus assez d’ingrédients pour la relancer`, ['ui', 'beer']);
            ch = true;
        }
    });
    B.vats.forEach(v => {
        if (v && vatReady(v) && !v.told) {
            v.told = true;
            if (view.started) {
                const drink = B.beers[v.bid];
                const readyTxt =
                    drink && drink.cider
                        ? 'la cuvée est prête !'
                        : drink && drink.sake
                          ? 'le saké est prêt !'
                          : drink && drink.mead
                            ? 'l’hydromel est prêt !'
                            : 'la bière est prête !';
                toast(`${drink ? drink.name : 'Cuve'} : ${readyTxt}`, ['ui', 'beer']);
            }
            ch = true;
        }
    });
    return ch;
}
export { MALT_IDS, CIDER_IDS, SAKE_IDS };

// ---------------- 1.117 : le carnet et le meilleur accord ----------------
// les bières favorites : relancées d'un geste depuis l'onglet Brasser
export const isFav = bid => !!(state.brew && state.brew.fav && state.brew.fav[bid]);
export function toggleFav(bid) {
    const B = ensureBrew();
    if (!B.beers[bid]) return false;
    B.fav = B.fav || {};
    if (B.fav[bid]) delete B.fav[bid];
    else B.fav[bid] = 1;
    return true;
}
export function deleteBeer(bid) {
    const B = ensureBrew();
    const b = B.beers[bid];
    if (!b) return false;
    if ((B.vats || []).some(v => v && v.bid === bid)) {
        toast('Cette boisson fermente encore dans une cuve', ['ui', 'beer']);
        sfx('error');
        return false;
    }
    if ((B.barrels || []).some(x => x && x.bid === bid)) {
        toast('Des fûts de cette boisson vieillissent encore', ['ui', 'beer']);
        sfx('error');
        return false;
    }
    if (state.cave && Array.isArray(state.cave.lots) && state.cave.lots.some(l => l && l.item === 'beer' && l.bid === bid)) {
        toast('Un lot de cette boisson vieillit encore en cave', ['ui', 'cave']);
        sfx('error');
        return false;
    }
    for (const [s, id] of Object.entries(B.sig || {})) if (id === bid) delete B.sig[s];
    delete B.beers[bid];
    delete B.stock[bid];
    if (B.q) delete B.q[bid];
    if (B.fav) delete B.fav[bid];
    if (B.demand) delete B.demand[bid];
    sfx('click');
    toast(`« ${b.name} » supprimée`, ['ui', 'beer']);
    emit('changed', 'brewery');
    return true;
}
export const favBeers = () => myBeers().filter(b => isFav(b.id) && !b.aged);
// peut-on la rebrasser maintenant : une cuve libre et tous les ingrédients
export function canRebrew(bid) {
    const r = recipeOf(bid);
    if (!r) return false;
    const pv = brewPreview(r);
    return pv.ings.length > 0 && !pv.miss.length && pv.freeVat >= 0;
}
// le meilleur accord possible avec le stock, pour la base choisie :
// on essaie chaque ingrédient en stock, puis les meilleures paires, et on garde le plus d'étoiles (puis la plus grande valeur)
export function bestAccord(d = ensureBrew().draft) {
    const slots = brewSlots(d.malt);
    const hop = isMead(d.malt) || isCider(d.malt) || isSake(d.malt) ? 0 : d.hop;
    const have = [...BREWABLE, ...brewVarieties().map(v => v.id)].filter(id => ingHave(id) >= ABBEY.ingPerDose);
    if (!have.length) return null;
    const score = ings => {
        const h = brewHarmony(d.malt, hop, ings);
        const miss = Object.entries(brewCost(d.malt, hop, ings)).some(([id, n]) => ingHave(id) < n);
        return miss ? -1 : h.stars * 1e6 + brewValue(d.malt, hop, ings, h.stars);
    };
    const singles = have.map(id => [[[id, 1]], score([[id, 1]])]).sort((a, b) => b[1] - a[1]);
    let best = singles[0];
    if (slots >= 2) {
        const top = singles.slice(0, 14).map(x => x[0][0][0]);
        for (let i = 0; i < top.length; i++)
            for (let j = i + 1; j < top.length; j++) {
                const ings = [
                    [top[i], 1],
                    [top[j], 1],
                ];
                const sc = score(ings);
                if (sc > best[1]) best = [ings, sc];
            }
    }
    return best && best[1] >= 0 ? { ings: best[0], stars: Math.floor(best[1] / 1e6) } : null;
}
export function applyBestAccord() {
    const b = bestAccord();
    if (!b) return false;
    ensureBrew().draft.ings = b.ings.map(([id, n]) => [id, n]);
    return b;
}

// ---------------- 1.183 : les boissons de la Brasserie dans les transports (train, avion-cargo, montgolfière) ----------------
const BR_DRINK_NAMES = { beer: 'Bière d’abbaye', cider: 'Cidre & Poiré', mead: 'Hydromel', sake: 'Saké artisanal' };
const BR_DRINK_SHORT = { beer: 'bière', cider: 'cidre', mead: 'hydromel', sake: 'saké' };
const brDrinkOf = b => (isSake(b.malt) ? 'sake' : isCider(b.malt) ? 'cider' : isMead(b.malt) ? 'mead' : 'beer');
export const brTransportOk = () => brewOpen() && myBeers().some(b => (b.made || 0) > 0);
export function brReq() {
    const open = ['beer'];
    if (ciderOpen()) open.push('cider');
    if (meadOpen()) open.push('mead');
    if (sakeOpen()) open.push('sake');
    const madeDrinks = [...new Set(myBeers().filter(b => (b.made || 0) > 0).map(brDrinkOf))];
    const pool = [...madeDrinks, ...open, null, null];
    const drink = pickR(pool);
    const minStars = Math.random() < 0.4 ? 2 : 1;
    return { drink, minStars };
}
export const brReqTxt = req => {
    const lbl = req && req.drink && BR_DRINK_NAMES[req.drink] ? BR_DRINK_NAMES[req.drink] : 'Cuvée d’abbaye';
    return `${lbl}${req && req.minStars >= 2 ? `, ${req.minStars}★+` : ''}`;
};
export const brReqTag = req => {
    const parts = [];
    if (req && req.drink && BR_DRINK_SHORT[req.drink]) parts.push(BR_DRINK_SHORT[req.drink]);
    if (req && req.minStars >= 2) parts.push(`${req.minStars}★+`);
    return parts.join(' · ');
};
const brFits = (b, req) =>
    !!b && beerStock(b.id) > 0 && (!req || ((!req.drink || brDrinkOf(b) === req.drink) && (b.stars || 0) >= (req.minStars || 0)));
export function brEstimate(req) {
    const all = myBeers().filter(b => (b.made || 0) > 0);
    const matching = all.filter(b => !req || ((!req.drink || brDrinkOf(b) === req.drink) && (b.stars || 0) >= (req.minStars || 0)));
    const list = matching.length ? matching : all;
    if (!list.length) return 300;
    return Math.max(200, Math.round(list.reduce((a, b) => a + (beerValue(b.id) || 300), 0) / list.length));
}
export const brHave = req =>
    myBeers()
        .filter(b => brFits(b, req))
        .reduce((a, b) => a + beerStock(b.id), 0);
export function pullBr(req, n) {
    if (brHave(req) < n) return 0;
    const B = ensureBrew();
    const list = myBeers()
        .filter(b => brFits(b, req))
        .sort((a, b) => (beerValue(a.id) || 0) - (beerValue(b.id) || 0));
    let left = n,
        val = 0;
    for (const b of list) {
        if (left <= 0) break;
        const have = beerStock(b.id);
        const take = Math.min(left, have);
        if (take <= 0) continue;
        const q = beerQual(b.id);
        const unit = beerValue(b.id) || 300;
        let rem = take;
        const ord = Math.max(0, have - ((q.s || 0) + (q.g || 0) + (q.p || 0) + (q.d || 0)));
        const tOrd = Math.min(rem, ord);
        val += tOrd * unit;
        rem -= tOrd;
        for (const [r, k] of [
            [1, 's'],
            [2, 'g'],
            [3, 'p'],
            [4, 'd'],
        ]) {
            if (rem <= 0) break;
            const tk = Math.min(rem, q[k] || 0);
            if (tk > 0) {
                q[k] -= tk;
                val += Math.round(tk * unit * QUALITY[r].mult);
                rem -= tk;
            }
        }
        B.stock[b.id] = have - take;
        beerQual(b.id);
        left -= take;
    }
    return val;
}

// ---------------- Coffre-fort (v1.185) ----------------
export function takeBeerForVault(bid) {
    const B = ensureBrew();
    const b = beerOf(bid);
    const have = beerStock(bid);
    if (!b || have < 1) return null;
    const q = beerQual(bid);
    let topQ = 0;
    for (const [r, k] of [
        [4, 'd'],
        [3, 'p'],
        [2, 'g'],
        [1, 's'],
    ]) {
        if ((q[k] || 0) > 0) {
            q[k]--;
            topQ = r;
            break;
        }
    }
    B.stock[bid] = have - 1;
    beerQual(bid);
    return {
        bid: b.id,
        name: b.name,
        malt: b.malt,
        ings: (b.ings || []).slice(),
        stars: b.stars || 0,
        mead: !!b.mead,
        cider: !!b.cider,
        sake: !!b.sake,
        aged: b.aged || null,
        q: topQ,
        value: Math.round((beerValue(bid) || b.value || 100) * QUALITY[topQ].mult),
    };
}

export function restoreBeerFromVault(br) {
    if (!br || !br.bid) return false;
    const B = ensureBrew();
    B.stock[br.bid] = (B.stock[br.bid] || 0) + 1;
    if (br.q) {
        const q = beerQual(br.bid);
        const k = ['', 's', 'g', 'p', 'd'][br.q];
        if (k) q[k] = (q[k] || 0) + 1;
    }
    return true;
}

// ---------------- 1.189 : Offrandes aux villageois ----------------
export const beerKind = b => (!b ? 'beer' : b.sake ? 'sake' : b.cider ? 'cider' : b.mead ? 'mead' : 'beer');
export function beerGiftPts(vid, bid) {
    const b = beerOf(bid);
    if (!b) return 0;
    const pref = BREW_PREFS[vid] === beerKind(b);
    return 2 + (b.stars || 1) + (pref ? 2 : 0) + (b.aged ? 1 : 0);
}
export function giftBeer(vid, bid, at) {
    if (!brewOpen() || !VILLAGERS[vid]) return 0;
    const B = ensureBrew();
    const b = beerOf(bid);
    const have = beerStock(bid);
    if (!b || have < 1) return 0;
    const day = state.day || 1;
    if (!B.gifts || B.gifts.day !== day) B.gifts = { day, given: {} };
    if (B.gifts.given[vid]) return 0;
    // Prélever 1 bouteille en gardant les meilleures qualités si possible
    const q = beerQual(bid);
    const ord = Math.max(0, have - ((q.s || 0) + (q.g || 0) + (q.p || 0) + (q.d || 0)));
    if (ord <= 0) {
        for (const k of ['s', 'g', 'p', 'd']) {
            if ((q[k] || 0) > 0) {
                q[k]--;
                break;
            }
        }
    }
    B.stock[bid] = have - 1;
    beerQual(bid);
    const pts = beerGiftPts(vid, bid);
    B.gifts.given[vid] = true;
    state.stats.beerGifts = (state.stats.beerGifts || 0) + 1;
    addFriendship(vid, pts, at);
    sfx('pop');
    if (view.started) toast(`${VILLAGERS[vid].name} savoure « ${b.name} » : +${pts} amitié !`, ['villager', vid]);
    emit('changed', 'brewery');
    return pts;
}

