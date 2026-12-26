// La cave (Atelier | Cave) : vieillissement par étapes, climat et soins, réserve, salle des ventes.
import { metierCellar } from './metier.js';
import { kidFx } from './family.js';
import { addRenom, RENOM } from './renom.js';
import { state, scaleLvl, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { fmt } from '../core/format.js';
import { toast, sfx, buzz, burst } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { QUALITY, QX } from '../data/farm.js';
import { vaultLots, setVaultLotUnit } from './vault.js';
import { VILLAGERS } from '../data/village.js';
import {
    CAVE_LVL,
    CAVE_H,
    CAVE_FAMILIES,
    CAVE_ITEMS,
    CAVE_MULT,
    CAVE_TURNED,
    CAVE_GOOD,
    CAVE_ROT,
    CAVE_LEGEND_RISK,
    CAVE_LOT_MAX,
    CAVE_LOT_GROW,
    CAVE_AUTO,
    CAVE_ORDERS,
    CAVE_LEGEND_RUBANS,
    CAVE_SLOTS_START,
    CAVE_IDEAL,
    CAVE_NUDGE,
    CAVE_SHELVES,
    CAVE_GEAR,
    CAVE_GEAR_FX,
    AUCTION_SMALL_EVERY,
    AUCTION_BIG_HOUR,
    AUCTION_SMALL_LIVE,
    AUCTION_BIG_LIVE,
    AUCTION_SMALL_LOTS,
    AUCTION_BIG_LOTS,
    NEGOCIANT,
    BIDDERS,
    AUCTION_FINDS,
} from '../data/cave.js';
import { projectDone, chapterDone } from './story.js';
import { addXp, earn, spend } from './player.js';
import { season } from './world.js';
import { tip } from './tips.js';
import { record, collect } from './book.js';
import { addPhoto } from './style.js';
import { addFriendship } from './village.js';
import { hasMats } from './market.js';
import { clampQuality } from './farm.js';
import { BARRELS } from '../data/abbey.js';
import { beerOf, beerValue, beerStock, ensureBrew, barrelOk, cellarOpen, takeFromBarrel, cellarTick, beerQual, beerPutQuality } from './brewery.js';
import { caveBonus } from './buildings.js';
import { cupHas } from './cup.js';
import { DAYS_PER_SEASON } from '../data/world.js';
import { VINTAGES, LABEL_COUNT } from '../data/cave.js';
import { MILLESIME } from '../data/brewfest.js';
import { domStepSum } from './estate.js';
import { repStars, classMult, settleOnExit, settlePrimeur, makeCuvee, sellPrimeur, primeurQuote, enterWineContest, serveVisitor } from './chateau.js';
import { takeQ } from './defis.js';
import { ensureCepage, cepCount, cepPutQuality, cepRanks } from './cepage.js';
import { epicerieOpen, epicerieOf, epicerieStock, epiceriePrice, epicerieQual, myEpiceries, takeEpicerieUnitsForUse } from './epicerie.js';
import { domWineOpen, domWineOf, domWineStock, domWinePrice, domWineQual, myDomWines, takeDomWineUnitsForUse, updateDomWineLabel } from './domwine.js';
import { talentFx } from './friends.js';
import { fait } from './faits.js';

// 1.15 : millésimes. L'année de jeu donne à chaque vin une qualité (0 à 3), la même pour tout le monde.
export const gameYear = () => Math.floor((state.day - 1) / (DAYS_PER_SEASON * 4)) + 1;
export const vintageQ = y => {
    const h = Math.abs(Math.sin(y * 12.9898 + 4.1414) * 43758.5453) % 1;
    return h < 0.2 ? 0 : h < 0.65 ? 1 : h < 0.9 ? 2 : 3;
};
const isVinous = id => ['wine', 'champagne'].includes(CAVE_ITEMS[id]);
// 1.15 : une cuvée porte un nom et une étiquette au choix (les vins et les champagnes)
export const bottleLots = () => [...state.cave.slots, ...state.cave.reserve, ...vaultLots()].filter(l => l && !isBeerLot(l) && isVinous(l.id));
export const findLot = uid => bottleLots().find(l => l.uid === +uid) || null;
export function renameLot(uid, name) {
    const l = findLot(uid),
        n = String(name || '')
            .trim()
            .slice(0, 26);
    if (!l) return false;
    if (n) {
        l.name = n;
        if (l.dwSnap) l.dwSnap.name = n;
    } else delete l.name;
    return true;
}
export function updateCaveDomWineLabel(uid, patch = {}) {
    const l = findLot(uid);
    if (!l || l.id !== 'domWine') return false;
    const snap = (l.dwSnap = l.dwSnap || { ...(domWineOf(l.dwId) || {}), name: l.name || 'Cuvée du Domaine', year: l.vy || gameYear() });
    if (patch.name !== undefined) {
        const n = String(patch.name || '').trim().slice(0, 26);
        if (n) {
            l.name = n;
            snap.name = n;
        }
    }
    if (patch.customYear !== undefined) snap.customYear = String(patch.customYear || '').trim().slice(0, 10);
    if (patch.yearFmt) snap.yearFmt = patch.yearFmt;
    if (patch.labelShape) snap.labelShape = patch.labelShape;
    if (patch.paper) snap.paper = patch.paper;
    if (patch.crest) snap.crest = patch.crest;
    if (patch.seal) snap.seal = patch.seal;
    if (l.dwId && domWineOf(l.dwId)) updateDomWineLabel(l.dwId, patch);
    else sfx('pop');
    return true;
}
export function cycleLabel(uid) {
    const l = findLot(uid);
    if (!l) return false;
    l.ls = ((l.ls || 0) + 1) % LABEL_COUNT;
    sfx('pop');
    return true;
}
export const vintageOf = lot => (lot && lot.vy && isVinous(lot.id) ? VINTAGES[lot.vq] : null);

export const caveOpen = () => state.level >= CAVE_LVL;
export const caveFam = id => CAVE_FAMILIES[CAVE_ITEMS[id]];
export const caveSlots = () =>
    CAVE_SLOTS_START +
    2 * state.cave.shelves +
    (projectDone('affinage') ? 4 : 0) +
    (state.cave.gear.vault ? 2 : 0) +
    (cellarOpen() ? 2 : 0) +
    caveBonus() +
    domStepSum('annex', 'shelf') +
    // 1.38 : la réputation du château donne de la place (une case à 3 étoiles, une autre à 5)
    (repStars() >= 3 ? 1 : 0) +
    (repStars() >= 5 ? 1 : 0);
// 1.70 : le talent d'Octave
export const caveStep = id =>
    ((CAVE_ITEMS[id] === 'cider' && projectDone('cidery') ? 4 * CAVE_H : caveFam(id).step) *
        (cupHas(2) ? 0.9 : 1) *
        (1 - talentFx('cave')) *
        (1 - 0.08 * skill('cellarMaster'))) /
    kidFx('cave');
export const rankName = lot =>
    lot.bad ? (lot.id === 'beer' ? 'Tournée' : 'Tourné') : caveFam(lot.id).ranks[lot.rank] + (lot.q ? ` · ${QUALITY[lot.q].name}` : '');
// 1.6.3 : un lot peut être une bière (id 'beer', sa recette bid et son fût k)
export const isBeerLot = lot => lot.id === 'beer';
// 1.189 : un lot peut être un vinaigre d'Épicerie fine vieilli en fût (id 'epicerieVin', recette eid)
export const isVinLot = lot => lot.id === 'epicerieVin';
// 1.200 : un lot peut être une cuvée personnalisée du Grand Domaine Viticole (id 'domWine', dwId, dwSnap)
export const isDomWineLot = lot => lot && lot.id === 'domWine';
export const lotName = lot =>
    lot.name ||
    (isBeerLot(lot)
        ? (beerOf(lot.bid) || { name: 'Bière' }).name
        : isVinLot(lot)
          ? (epicerieOf(lot.eid) || { name: lot.epName || 'Vinaigre balsamique' }).name
          : isDomWineLot(lot)
            ? (lot.dwSnap && lot.dwSnap.name) || (domWineOf(lot.dwId) || { name: 'Cuvée du Domaine' }).name
            : lot.cep
              ? `${ITEMS[lot.id].name} « ${lot.cep.name} »`
              : ITEMS[lot.id].name);
export const lotIcon = lot =>
    isBeerLot(lot) ? ['ui', 'beer'] : isVinLot(lot) ? ['ui', 'epicerie'] : isDomWineLot(lot) ? ['ui', 'domWine'] : ['item', lot.id];
// 1.62 : un vin de cépage vaut le goût de sa variété (comme ses fruits)
const baseUnit = lot =>
    isBeerLot(lot)
        ? beerValue(lot.bid) * (BARRELS[lot.k] || BARRELS.oak).mult
        : isVinLot(lot)
          ? epicerieOf(lot.eid)
              ? epiceriePrice(lot.eid)
              : lot.epVal || 350
          : isDomWineLot(lot)
            ? domWineOf(lot.dwId)
                ? domWinePrice(lot.dwId)
                : lot.dwVal || 1200
            : ITEMS[lot.id].sell * (lot.cep ? lot.cep.mult || 1 : 1);
export const lotUnit = lot =>
    Math.round(
        baseUnit(lot) *
            CAVE_MULT[lot.rank] *
            QUALITY[lot.q || 0].mult *
            (vintageOf(lot) ? vintageOf(lot).mult : 1) *
            (lot.bad ? CAVE_TURNED : 1) *
            classMult(lot) *
            (state.cave.gear.ledger ? CAVE_GEAR_FX.ledger : 1) * // 1.97 : le registre des millésimes
            metierCellar(), // 1.114 : le vigneron
    );
// la taille des lots grandit avec les étagères : 8, 12, 16 puis 20
export const caveLotMax = () =>
    CAVE_LOT_MAX +
    CAVE_LOT_GROW * Math.min(3, Math.floor(state.cave.shelves / 2)) +
    (repStars() >= 2 ? 4 : 0) +
    (state.cave.gear.crates ? CAVE_GEAR_FX.crates : 0); // 1.97 : caisses ; 1.38 : 24 au plus avec un château à 2 étoiles
export const lotValue = lot => lotUnit(lot) * lot.n;

// 1.37 : le château (voir chateau.js)
export const cuveeLot = i => makeCuvee(i);
export const primeurAsk = (i, r) => primeurQuote(state.cave.slots[i], r, lotValue);
export const primeurDo = (i, r, at) => sellPrimeur(i, r, lotValue, at);
export const contestDo = (uid, at) => enterWineContest(uid, lotValue, at);
export const guestServe = (id, pair, at) => serveVisitor(id, pair, takeQ, at);
setVaultLotUnit(lotUnit);
const caveUid = () => (state.cave.uid = (state.cave.uid || 0) + 1);

export function ensureCave() {
    const c = state.cave;
    while (c.slots.length < caveSlots()) c.slots.push(null);
    if (!c.climAt) c.climAt = now();
    c.orders = c.orders || [];
    c.nextOrder = c.nextOrder || 0;
    c.seen = c.seen || {};
    c.legends = c.legends || {};
    migrateCellar();
    ensureAuction();
}

// 1.6.3 : l'ancien cellier de l'abbaye rejoint la cave ; ce qui dormait dans ses fûts revient dans « Mes bières »
function migrateCellar() {
    const B = state.brew;
    if (!B || !B.barrels || !B.barrels.some(Boolean)) return;
    cellarTick();
    B.barrels.forEach((b, i) => b && takeFromBarrel(i));
    B.barrels = [];
}

// ---------------- soins ----------------
// 1.6.3 : un soin par étape suffit. 1 si le lot a été soigné pendant l'étape, 0,6 pendant la précédente, sinon 0,3
export function careLevel(lot) {
    const step = caveStep(lot.id),
        start = lot.next - step;
    const lv = lot.care >= start ? 1 : lot.care >= start - step ? 0.6 : 0.3;
    return state.cave.gear.aide ? Math.max(lv, CAVE_GEAR_FX.aideCare) : lv; // 1.97 : l'aide de cave
}
export const careNeeded = lot => !lot.bad && lot.care < lot.next - caveStep(lot.id);
export const caveCareCount = () => (caveOpen() ? state.cave.slots.filter(l => l && careNeeded(l)).length : 0);

export function careLot(i, at) {
    const lot = state.cave.slots[i];
    if (!lot || !careNeeded(lot)) return false;
    lot.care = now();
    fait('cave');
    sfx('pop');
    buzz(8);
    burst(at, 'sparkle', 6);
    addXp(4 + lot.rank * 3, at);
    toast(caveFam(lot.id).careDone, ['ui', caveFam(lot.id).careIcon]);
    return true;
}

export function careAll(at) {
    const list = state.cave.slots.filter(l => l && careNeeded(l));
    if (!list.length) return false;
    fait('cave', list.length);
    list.forEach(l => (l.care = now()));
    sfx('pop');
    burst(at, 'sparkle', 10);
    addXp(
        list.reduce((a, l) => a + 4 + l.rank * 3, 0),
        at,
    );
    toast(`${list.length} lot${list.length > 1 ? 's' : ''} soigné${list.length > 1 ? 's' : ''}`, ['ui', 'cave']);
    return true;
}

// ---------------- climat ----------------
export const climTarget = () => {
    const sid = season().id,
        w = state.weather;
    const temp = { printemps: 50, ete: 74, automne: 44, hiver: 24 }[sid] + (w === 'heat' ? 10 : w === 'snow' ? -8 : 0);
    const hum = 50 + ({ rain: 22, storm: 26, heat: -22, snow: 6, cloud: 8, cloudy: 4 }[w] || 0);
    return { temp, hum };
};
const climDrift = () => 4 * (state.cave.gear.hygro ? 1.5 : 1) * (state.cave.gear.vault ? 0.5 : 1);
export const inBand = v => v >= CAVE_IDEAL[0] && v <= CAVE_IDEAL[1];
const climOff = v => Math.max(0, CAVE_IDEAL[0] - v, v - CAVE_IDEAL[1]);
export const climFit = () => Math.max(0, 1 - (climOff(state.cave.temp) + climOff(state.cave.hum)) / 40);
export const climOk = () => inBand(state.cave.temp) && inBand(state.cave.hum);

export function nudgeClimate(kind, dir) {
    const c = state.cave;
    c[kind] = Math.max(0, Math.min(100, c[kind] + dir * CAVE_NUDGE));
    sfx('click');
    buzz(6);
}

// ---------------- vieillissement ----------------
function famBonus(lot) {
    const f = CAVE_ITEMS[lot.id];
    let b = 0;
    if (f === 'cheese' && projectDone('affinage')) b += 0.06;
    if ((f === 'wine' || f === 'cider' || f === 'beer' || f === 'vinegar') && projectDone('cooperage')) b += 0.06;
    if ((f === 'wine' || f === 'cider' || f === 'beer' || f === 'vinegar') && state.cave.gear.oldBarrel) b += 0.04;
    if (lot.boost > 0) b += 0.15;
    if (state.cave.gear.vault) b += 0.05;
    b += Math.min(4, lot.q || 0) * 0.04;
    if (vintageOf(lot)) b += vintageOf(lot).good;
    return b;
}

// 1.97 : sas d'aération et sonde de maturation
const airMul = () => (state.cave.gear.airlock ? CAVE_GEAR_FX.airlock : 1);
const probeMul = () => (state.cave.gear.probe ? 1 - CAVE_GEAR_FX.probe : 1);

// chances de la prochaine étape : { good, bad, rot, stay }
export function lotOdds(lot, c = careLevel(lot), f = climFit()) {
    const champ = CAVE_ITEMS[lot.id] === 'champagne';
    const riskMul = (1.6 - 0.8 * c) * (1.5 - 0.5 * f);
    if (lot.rank >= 4) {
        const rot = Math.min(0.6, CAVE_LEGEND_RISK.rot * riskMul + (champ && c <= 0.3 ? 0.12 : 0)) * airMul(),
            bad = Math.min(0.6, CAVE_LEGEND_RISK.bad * riskMul) * probeMul();
        return { good: 0, bad, rot, stay: Math.max(0, 1 - rot - bad) };
    }
    const good = Math.max(0.05, Math.min(0.95, CAVE_GOOD[lot.rank] + 0.14 * (c - 0.6) + 0.12 * (f - 0.7) + famBonus(lot)));
    const rot = Math.min(1 - good, CAVE_ROT[lot.rank] * riskMul + (champ && c <= 0.3 ? 0.12 : 0)) * airMul();
    const bad = Math.max(0, 1 - good - rot) * probeMul();
    return { good, bad, rot, stay: Math.max(0, 1 - good - rot - bad) };
}

// une étape : bien vieillir, tourner ou se perdre
function stepLot(i, t, sum) {
    const c = state.cave,
        lot = c.slots[i];
    const o = lotOdds(lot, careLevel(lot), climFit());
    const r = Math.random();
    lot.next += caveStep(lot.id);
    if (lot.boost > 0) lot.boost--;
    lot.tasted = 0;
    if (r < o.rot) {
        c.slots[i] = null;
        if (lot.pr) settlePrimeur(lot, null, lotValue);
        state.inventory.fertilizer = (state.inventory.fertilizer || 0) + lot.n;
        sum.rot.push(lot);
        state.stats.caveRot = (state.stats.caveRot || 0) + 1;
    } else if (r < o.rot + o.bad) {
        lot.bad = true;
        sum.bad.push(lot);
    } else if (r < o.rot + o.bad + o.good) {
        lot.rank++;
        lot.flash = 'up';
        sum.up.push(lot);
    }
}

// le temps passe dans la cave (aussi pendant l'absence) : climat par tranches de 10 minutes
export function caveTick(t = now()) {
    const sum = { up: [], bad: [], rot: [] };
    if (!caveOpen()) return sum;
    ensureCave();
    const c = state.cave,
        CH = 10 * 60 * 1000;
    let guard = 0;
    while (c.climAt + CH <= t && guard++ < 2000) {
        c.climAt += CH;
        const tg = climTarget(),
            d = climDrift();
        ['temp', 'hum'].forEach(k => {
            let goal = k === 'temp' ? tg.temp : tg.hum;
            // l'hygromètre garde le climat dans la bonne zone
            if (c.gear.hygro) goal = Math.max(CAVE_AUTO[0], Math.min(CAVE_AUTO[1], goal));
            const diff = goal - c[k];
            c[k] += Math.sign(diff) * Math.min(Math.abs(diff), d);
        });
        c.slots.forEach((lot, i) => {
            let g = 0;
            while (c.slots[i] === lot && lot && !lot.bad && lot.next <= c.climAt && g++ < 50) stepLot(i, c.climAt, sum);
        });
    }
    if (guard >= 2000) c.climAt = t;
    // les étapes échues depuis la dernière tranche de climat
    c.slots.forEach((lot, i) => {
        let g = 0;
        while (c.slots[i] === lot && lot && !lot.bad && lot.next <= t && g++ < 50) stepLot(i, t, sum);
    });
    if (view.started && sum.up.length + sum.bad.length + sum.rot.length) {
        if (sum.rot.length) {
            const l = sum.rot[0];
            toast(
                CAVE_ITEMS[l.id] === 'champagne'
                    ? `Une bouteille a sauté : ${lotName(l).toLowerCase()} perdu (au compost)`
                    : `${lotName(l)} perdu en cave (au compost)`,
                ['ui', 'rot'],
            );
        } else if (sum.bad.length) toast(`${lotName(sum.bad[0])} a mal vieilli : ${isBeerLot(sum.bad[0]) ? 'elle' : 'il'} a tourné`, ['ui', 'cave']);
        else {
            const l = sum.up[0];
            toast(`${lotName(l)} : « ${rankName(l)} » !`, lotIcon(l));
            sfx('pop');
        }
        tip('caveStep');
    }
    return sum;
}

// ---------------- mettre en cave, goûter, sortir ----------------
export const caveCandidates = () => Object.keys(CAVE_ITEMS).filter(id => id !== 'beer' && id !== 'epicerieVin' && id !== 'domWine' && state.inventory[id] > 0);
// 1.200 : les cuvées personnalisées du Grand Domaine Viticole qu'on peut vieillir en cave
export const caveDomWines = () =>
    domWineOpen()
        ? myDomWines()
              .filter(c => domWineStock(c.id) > 0)
              .sort((a, b) => (b.unitPrice || 0) - (a.unitPrice || 0))
        : [];
export function putDomWineInCave(slot, dwId, n, at) {
    const c = state.cave;
    const w = domWineOf(dwId);
    if (!Number.isInteger(slot) || slot < 0 || slot >= caveSlots()) return false;
    n = Math.max(1, Math.min(n, caveLotMax(), domWineStock(dwId)));
    if (!caveOpen() || !domWineOpen() || c.slots[slot] || !w || !(domWineStock(dwId) >= n)) return false;
    const lq = domWineQual(dwId);
    const dwVal = domWinePrice(dwId);
    if (!takeDomWineUnitsForUse(dwId, n)) return false;
    const t = now();
    const y = w.year || gameYear();
    c.slots[slot] = {
        uid: caveUid(),
        id: 'domWine',
        dwId,
        dwVal,
        dwSnap: {
            family: w.family,
            bottle: w.bottle,
            glass: w.glass,
            seal: w.seal,
            labelShape: w.labelShape,
            paper: w.paper,
            crest: w.crest,
            yearFmt: w.yearFmt || 'an',
            customYear: w.customYear || '',
            year: y,
            name: w.name,
            axes: w.axes ? { ...w.axes } : undefined,
        },
        name: w.name,
        vy: y,
        vq: vintageQ(y),
        n,
        rank: 0,
        bad: false,
        next: t + caveStep('domWine'),
        care: t,
        boost: 0,
        put: t,
        q: lq,
    };
    c.seen.domWine = true;
    sfx('load');
    burst(at, 'sparkle', 8);
    return true;
}
// les bières qu'on peut mettre en fût : celles de la brasserie, pas déjà vieillies
export const caveBeers = () =>
    cellarOpen() && state.brew
        ? Object.values(state.brew.beers)
              .filter(b => !b.aged && beerStock(b.id) > 0)
              .sort((a, b) => b.value - a.value)
        : [];
// 1.189 : les vinaigres d'Épicerie fine qu'on peut vieillir en fût façon balsamique
export const caveVinegars = () =>
    epicerieOpen()
        ? myEpiceries()
              .filter(c => c.kind === 'vinegars' && epicerieStock(c.id) > 0)
              .sort((a, b) => (b.value || 0) - (a.value || 0))
        : [];
export function vinPutQuality(eid, n) {
    const qq = epicerieQual(eid);
    if (!qq || !(n > 0)) return 0;
    for (const [r, f] of [
        [4, 'd'],
        [3, 'p'],
        [2, 'g'],
        [1, 's'],
    ])
        if ((qq[f] || 0) >= n) return r;
    return 0;
}
export function putVinegarInCave(slot, eid, n, at) {
    const c = state.cave;
    const ep = epicerieOf(eid);
    n = Math.max(1, Math.min(n, caveLotMax(), epicerieStock(eid)));
    if (!caveOpen() || !epicerieOpen() || c.slots[slot] || !ep || ep.kind !== 'vinegars' || !(epicerieStock(eid) >= n)) return false;
    const lq = vinPutQuality(eid, n);
    if (!takeEpicerieUnitsForUse(eid, n, lq)) return false;
    const t = now();
    c.slots[slot] = {
        uid: caveUid(),
        id: 'epicerieVin',
        eid,
        epName: ep.name,
        epVal: epiceriePrice(eid),
        n,
        rank: 0,
        bad: false,
        next: t + caveStep('epicerieVin'),
        care: t,
        boost: 0,
        put: t,
        q: lq,
    };
    c.seen.epicerieVin = true;
    sfx('load');
    burst(at, 'sparkle', 8);
    return true;
}

// une bière en fût : on choisit le fût (chêne neuf payé en pièces, ou un ancien fût de calvados, de rhum ou de vin)
export function putBeerInCave(slot, bid, n, k, at) {
    const c = state.cave,
        B = ensureBrew();
    const beer = beerOf(bid),
        bar = BARRELS[k];
    n = Math.max(1, Math.min(n, caveLotMax(), beerStock(bid)));
    if (!cellarOpen() || c.slots[slot] || !beer || beer.aged || !bar || !(beerStock(bid) >= n)) return false;
    if (bar.item) {
        if (!barrelOk(k)) return false;
        state.inventory[bar.item]--;
        clampQuality(bar.item);
    } else {
        if (state.money < bar.cost) return false;
        spend(bar.cost);
    }
    const lq = beerPutQuality(bid, n);
    if (lq) beerQual(bid)[QX.keys[lq]] -= n;
    B.stock[bid] -= n;
    const t = now();
    c.slots[slot] = { uid: caveUid(), id: 'beer', bid, k, n, rank: 0, bad: false, next: t + caveStep('beer'), care: t, boost: 0, put: t, q: lq };
    c.seen.beer = true;
    sfx('load');
    burst(at, 'sparkle', 8);
    return true;
}

// la qualité qu'aurait un lot de n unités : le plus haut rang dont le stock couvre tout le lot
export function putQuality(id, n) {
    const qq = state.quality[id];
    if (!qq || !(n > 0)) return 0;
    for (const [r, f] of [
        [4, 'd'],
        [3, 'p'],
        [2, 'g'],
        [1, 's'],
    ])
        if ((qq[f] || 0) >= n) return r;
    return 0;
}

export function putInCave(slot, id, n, at) {
    const c = state.cave;
    if (!Number.isInteger(slot) || slot < 0 || slot >= caveSlots()) return false;
    n = Math.max(1, Math.min(Math.floor(n) || 1, caveLotMax()));
    if (!id || !CAVE_ITEMS[id] || id === 'beer' || id === 'epicerieVin' || id === 'domWine' || c.slots[slot] || !(state.inventory[id] >= n)) return false;
    c.seen[id] = true;
    fait('cave');
    // les produits de qualité partent en premier : un lot tout en or (ou en argent) vieillit mieux
    const lq = putQuality(id, n);
    if (lq) state.quality[id][QX.keys[lq]] -= n;
    state.inventory[id] -= n;
    clampQuality(id);
    const t = now();
    c.slots[slot] = { uid: caveUid(), id, n, rank: 0, bad: false, next: t + caveStep(id), care: t, boost: 0, put: t, q: lq };
    if (isVinous(id)) {
        const y = gameYear();
        Object.assign(c.slots[slot], { vy: y, vq: vintageQ(y) });
    }
    sfx('pop');
    burst(at, 'sparkle', 8);
    if (CAVE_ITEMS[id] === 'champagne') tip('champagne');
    if (isVinous(id)) tip('vintage');
    return true;
}

// 1.62 : un vin de cépage en cave : il garde le nom et le goût de sa variété, et son rang
export function putCepageInCave(slot, cid, n, at) {
    const c = state.cave,
        e = ensureCepage().list[cid];
    if (!Number.isInteger(slot) || slot < 0 || slot >= caveSlots()) return false;
    n = Math.max(1, Math.min(n, caveLotMax(), cepCount(cid)));
    if (!e || c.slots[slot] || !(cepCount(cid) >= n)) return false;
    c.seen[e.item] = true;
    const lq = cepPutQuality(cid, n);
    // le lot prend les bouteilles de son rang d'abord, puis les meilleures
    const s = cepRanks(cid);
    let left = n;
    for (const r of [lq, 4, 3, 2, 1, 0]) {
        const t = Math.min(left, s[r]);
        s[r] -= t;
        left -= t;
    }
    const t = now();
    c.slots[slot] = {
        uid: caveUid(),
        id: e.item,
        n,
        rank: 0,
        bad: false,
        next: t + caveStep(e.item),
        care: t,
        boost: 0,
        put: t,
        q: lq,
        cep: { vid: e.vid, name: e.name, mult: e.mult },
    };
    if (isVinous(e.item)) {
        const y = gameYear();
        Object.assign(c.slots[slot], { vy: y, vq: vintageQ(y) });
    }
    sfx('pop');
    burst(at, 'sparkle', 8);
    tip(e.race ? 'raceCheese' : 'cepage');
    return true;
}

export function tasteLot(i, at) {
    const lot = state.cave.slots[i];
    if (!lot || lot.n < 2 || lot.bad || lot.tasted) return false;
    lot.n--;
    lot.tasted = 1;
    sfx('pop');
    burst(at, 'sparkle', 5);
    return true;
}

export const boostKind = lot =>
    !lot || lot.bad ? null : CAVE_ITEMS[lot.id] === 'cheese' ? 'ferment' : ['wine', 'champagne'].includes(CAVE_ITEMS[lot.id]) ? 'yeast' : null;

export function boostLot(i) {
    const lot = state.cave.slots[i],
        k = boostKind(lot);
    if (!k || !(state.inventory[k] > 0) || lot.boost > 0) return false;
    state.inventory[k]--;
    clampQuality(k);
    lot.boost = 3;
    sfx('level');
    toast(`${ITEMS[k].name} ajouté : 3 étapes plus sûres`, ['item', k]);
    return true;
}

export function takeOut(i, at) {
    const c = state.cave,
        lot = c.slots[i];
    if (!lot) return false;
    c.slots[i] = null;
    const kept = { uid: lot.uid, id: lot.id, n: lot.n, rank: lot.rank, bad: lot.bad };
    if (lot.q) kept.q = lot.q;
    if (lot.vy) Object.assign(kept, { vy: lot.vy, vq: lot.vq });
    if (lot.name) kept.name = lot.name;
    if (lot.cep) kept.cep = lot.cep;
    if (lot.ls) kept.ls = lot.ls;
    if (isBeerLot(lot)) Object.assign(kept, { bid: lot.bid, k: lot.k });
    if (isVinLot(lot)) Object.assign(kept, { eid: lot.eid, epName: lot.epName, epVal: lot.epVal });
    if (isDomWineLot(lot)) Object.assign(kept, { dwId: lot.dwId, dwSnap: lot.dwSnap, dwVal: lot.dwVal });
    settleOnExit(lot, kept, lotValue, at);
    c.reserve.push(kept);
    state.stats.caveLots = (state.stats.caveLots || 0) + 1;
    if (!lot.bad) record('lot', lotValue(lot));
    if (!lot.bad) noteMill(lot);
    if (!lot.bad && vintageOf(lot)) collect(`cv_${lot.id}_${lot.vq}`);
    if (!lot.bad && vintageOf(lot) && lot.vq >= 2) state.stats.vintageTop = (state.stats.vintageTop || 0) + 1;
    if (!lot.bad && lot.name && isVinous(lot.id)) state.stats.cuvees = (state.stats.cuvees || 0) + 1;
    if (!lot.bad && lot.rank >= 3) {
        collect('cave_' + lot.id);
        state.stats.caveTop = (state.stats.caveTop || 0) + 1;
    }
    if (!lot.bad && lot.rank >= 4) {
        state.stats.caveLegend = (state.stats.caveLegend || 0) + 1;
        addPhoto(...lotIcon(lot), `${lotName(lot)} légendaire`, 'Sorti de la cave');
        addLegend(lot);
    }
    sfx(lot.rank >= 3 && !lot.bad ? 'level' : 'harvest');
    burst(at, 'sparkle', 4 + lot.rank * 3);
    addXp(Math.round(lotValue(lot) * (lot.bad ? 0.01 : 0.04)), at);
    return true;
}

// 1.6.3 : un lot légendaire entre dans la salle des trophées ; le premier de chaque famille rapporte un ruban
function addLegend(lot) {
    const c = state.cave,
        f = CAVE_ITEMS[lot.id];
    const first = !c.legends[f];
    const L = (c.legends[f] = c.legends[f] || { n: 0, best: 0 });
    L.n++;
    const v = lotValue(lot);
    if (v >= L.best) Object.assign(L, { best: v, name: lotName(lot), id: lot.id, bid: lot.bid || null, eid: lot.eid || null, dwId: lot.dwId || null, dwSnap: lot.dwSnap || null, day: state.day });
    if (first) {
        state.prestige.rubans += CAVE_LEGEND_RUBANS;
        if (view.started)
            toast(`Premier lot légendaire de ${CAVE_FAMILIES[f].name.toLowerCase()} : un trophée et +${CAVE_LEGEND_RUBANS} ruban !`, ['ui', 'trophy']);
    }
}
// 1.120 : le millésime de l'année. Chaque année de jeu (quatre saisons), la bouteille la plus chère sortie de la cave
// entre au palmarès ; à la fin de l'année, elle rapporte quatre fois sa valeur et de la renommée.
export function ensureMill() {
    const c = state.cave;
    if (!c.mill || typeof c.mill !== 'object') c.mill = { y: gameYear(), best: null, list: [] };
    c.mill.list = c.mill.list || [];
    return c.mill;
}
export const millPrize = b => Math.round((b.u * MILLESIME.bottles) / 10) * 10;
function noteMill(lot) {
    millTick();
    const M = ensureMill();
    const u = lotUnit(lot);
    if (M.best && M.best.u >= u) return;
    M.best = { name: lotName(lot), id: lot.id, bid: lot.bid || null, eid: lot.eid || null, dwId: lot.dwId || null, dwSnap: lot.dwSnap || null, rank: lot.rank, u, day: state.day };
    if (view.started) toast(`${lotName(lot)} devient le millésime de l’année ${M.y}`, ['ui', 'trophy']);
}
export function millTick() {
    if (!state.cave) return false;
    const M = ensureMill();
    const y = gameYear();
    if (y <= M.y) return false;
    if (M.best) {
        const prize = millPrize(M.best);
        earn(prize, null);
        addRenom(MILLESIME.renom, 'millésime de l’année');
        M.list.unshift({ y: M.y, ...M.best, prize });
        M.list.length = Math.min(M.list.length, MILLESIME.keep);
        state.stats.millesimes = (state.stats.millesimes || 0) + 1;
        addPhoto(...lotIcon(M.best), `${M.best.name}, millésime ${M.y}`, 'Le palmarès de la cave');
        if (view.started) toast(`Millésime de l’année ${M.y} : ${M.best.name}. ${fmt(prize)} pièces et de la renommée`, ['ui', 'trophy']);
    }
    M.y = y;
    M.best = null;
    return true;
}

export const caveLegends = () => Object.entries((state.cave && state.cave.legends) || {});

// ---------------- réserve : négociant ou enchères ----------------
export function sellNegociant(uid, at) {
    const c = state.cave,
        k = c.reserve.findIndex(l => l.uid === uid);
    if (k < 0) return false;
    const lot = c.reserve[k];
    c.reserve.splice(k, 1);
    const gain = Math.round(lotValue(lot) * NEGOCIANT);
    earn(gain, at);
    state.income.cave = (state.income.cave || 0) + gain;
    if (!lot.bad && lot.rank >= 2) addRenom(RENOM.cave, 'cave', at);
    sfx('coin');
    return true;
}

// ---------------- salle des ventes ----------------
export const hallOpen = () => projectDone('auctionHall');
const nextBoundary = every => Math.ceil((now() + 1) / every) * every;
const nextEvening = () => {
    const d = new Date(now());
    d.setHours(AUCTION_BIG_HOUR, 0, 0, 0);
    while (d.getTime() <= now()) d.setDate(d.getDate() + 1);
    return d.getTime();
};

export function ensureAuction() {
    const c = state.cave;
    if (c.auction && !c.auction.over) return;
    const small = nextBoundary(AUCTION_SMALL_EVERY);
    const big = hallOpen() ? nextEvening() : Infinity;
    const isBig = big <= small;
    c.auction = {
        big: isBig,
        startAt: isBig ? big : small,
        deposits: [],
        finds: isBig ? pickFinds() : [],
        lots: null,
        over: false,
        results: [],
    };
}

function pickFinds() {
    const pool = Object.keys(AUCTION_FINDS).filter(
        k => !(AUCTION_FINDS[k].once && (state.cave.gear[k] || state.decorInv[k] || state.grid.some(p => p.deco === k))),
    );
    const out = [];
    while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out;
}
export const findValue = k =>
    k === 'vintage' ? Math.round(ITEMS.redWine.sell * CAVE_MULT[3] * 3) : Math.round(AUCTION_FINDS[k].value * (1 + scaleLvl() * 0.02));
export const depositMax = () => (state.cave.auction.big ? AUCTION_BIG_LOTS : AUCTION_SMALL_LOTS);

export function depositLot(uid) {
    const c = state.cave,
        a = c.auction;
    if (a.lots || a.over || a.deposits.length >= depositMax()) return false;
    const k = c.reserve.findIndex(l => l.uid === uid);
    if (k < 0) return false;
    const lot = c.reserve.splice(k, 1)[0];
    a.deposits.push({ lot, reserve: Math.round((lotValue(lot) * 0.8) / 10) * 10 });
    sfx('click');
    fait('encheres');
    tip('auction');
    return true;
}

export function withdrawLot(uid) {
    const a = state.cave.auction;
    if (a.lots) return false;
    const k = a.deposits.findIndex(d => d.lot.uid === uid);
    if (k < 0) return false;
    state.cave.reserve.push(a.deposits.splice(k, 1)[0].lot);
    sfx('click');
    return true;
}

export function setReserve(uid, dir) {
    const d = state.cave.auction.deposits.find(x => x.lot.uid === uid);
    if (!d || state.cave.auction.lots) return false;
    const v = lotValue(d.lot);
    d.reserve = Math.round(Math.max(v * 0.5, Math.min(v * 2, d.reserve + dir * v * 0.1)) / 10) * 10;
    sfx('click');
    return true;
}

// qui vient à la vente
export function bidderPool(big) {
    return Object.entries(BIDDERS)
        .filter(([id, b]) => (b.big ? big : !b.villager || !VILLAGERS[id].ch || chapterDone(VILLAGERS[id].ch - 1)))
        .map(([id]) => id);
}
// 1.6.3 : une cave réputée attire des acheteurs plus riches (jusqu'à trois fois plus à 100 de cote)
const bidderBudget = id => (20000 + scaleLvl() * 3000) * BIDDERS[id].budget * (1 + state.cave.cote / 50);
export const bidderName = id => (id === 'you' ? 'Vous' : BIDDERS[id] ? BIDDERS[id].name : '');

function makeNpcs(fam, value, big) {
    const pool = bidderPool(big).sort(() => Math.random() - 0.5);
    const want = (big ? 3 : 2) + Math.floor(Math.random() * 2) + Math.floor(state.cave.cote / 40);
    const cote = 1 + state.cave.cote / 200;
    return pool
        .filter(id => BIDDERS[id].taste[fam] || Math.random() < 0.35)
        .slice(0, want)
        .map(id => ({
            who: id,
            max: Math.min(bidderBudget(id), value * (BIDDERS[id].taste[fam] || 1) * (0.85 + Math.random() * 0.45) * cote * (big ? 1.15 : 1)),
        }));
}

function startAuction(a) {
    const t0 = a.startAt,
        live = a.big ? AUCTION_BIG_LIVE : AUCTION_SMALL_LIVE;
    a.lots = [
        ...a.deposits.map(d => {
            const v = lotValue(d.lot);
            return {
                kind: 'sell',
                lot: d.lot,
                reserve: d.reserve,
                value: v,
                price: Math.round(Math.max(d.reserve * 0.7, v * 0.5) / 10) * 10,
                leader: null,
                npcs: makeNpcs(d.lot.bad ? 'none' : CAVE_ITEMS[d.lot.id], d.lot.bad ? v * 0.7 : v, a.big),
                next: t0 + 1500 + Math.random() * 4000,
                end: t0 + live,
                bids: 0,
            };
        }),
        ...a.finds.map(k => {
            const v = findValue(k);
            return {
                kind: 'buy',
                find: k,
                value: v,
                price: Math.round((v * 0.6) / 10) * 10,
                leader: null,
                // les collectionneurs s'emballent moins pour les lots rares que pour vos grands crus
                npcs: makeNpcs(k === 'ferment' ? 'cheese' : k === 'yeast' ? 'champagne' : 'wine', v * 0.8, true),
                next: t0 + 2000 + Math.random() * 5000,
                end: t0 + live,
                bids: 0,
            };
        }),
    ];
    a.simAt = t0;
    if (view.started && now() - t0 < 10000) {
        toast(a.big ? 'La grande vente commence !' : 'La vente aux enchères commence !', ['ui', 'gavel']);
        sfx('level');
    }
}

// une seconde de vente : les enchérisseurs surenchérissent tant que leur limite le permet
function auctionStep(a, t) {
    a.lots.forEach(l => {
        if (l.done || t < l.next) return;
        const step = l.leader ? 1 + 0.05 + Math.random() * 0.06 : 1;
        const ask = Math.round((l.price * step) / 10) * 10;
        const can = l.npcs.filter(n => n.who !== l.leader && n.max >= ask);
        if (!can.length) {
            l.next = Number.MAX_SAFE_INTEGER; // pas Infinity : il deviendrait null à la sauvegarde
            return;
        }
        // les plus motivés enchérissent plus souvent
        can.sort((x, y) => y.max - x.max);
        const n = can[Math.random() < 0.6 ? 0 : Math.floor(Math.random() * can.length)];
        l.price = ask;
        l.leader = n.who;
        l.bids++;
        l.flash = t;
        l.next = t + 1500 + Math.random() * 3500;
        if (l.end - t < 5000) l.end = t + 5000; // une enchère de dernière seconde prolonge la vente
    });
    a.lots.forEach(l => {
        if (!l.done && t >= l.end) closeLot(a, l);
    });
}

function closeLot(a, l) {
    l.done = true;
    const c = state.cave;
    if (l.kind === 'sell') {
        if (l.leader && l.price >= l.reserve) {
            l.sold = true;
            earn(l.price, null);
            state.income.cave = (state.income.cave || 0) + l.price;
            state.stats.auctionSold = (state.stats.auctionSold || 0) + 1;
            addRenom(RENOM.cave, 'cave', false);
            record('auction', l.price);
            c.cote = Math.max(0, Math.min(100, c.cote + (l.lot.bad ? -3 : l.lot.rank * 2)));
            addXp(Math.round(l.price / 60));
            if (BIDDERS[l.leader].villager && state.villagers[l.leader]) addFriendship(l.leader, 2 + l.lot.rank, null);
        } else c.reserve.push(l.lot);
    } else if (l.leader === 'you') {
        if (state.money >= l.price) {
            spend(l.price);
            giveFind(l.find);
            l.won = true;
        } else l.leader = null;
    }
    a.results.push(l);
}

function giveFind(k) {
    const c = state.cave;
    if (k === 'ferment' || k === 'yeast') state.inventory[k] = (state.inventory[k] || 0) + 2;
    else if (k === 'oldBarrel') c.gear.oldBarrel = true;
    else if (k === 'oldPress') state.decorInv.oldPress = (state.decorInv.oldPress || 0) + 1;
    else if (k === 'vintage') c.reserve.push({ uid: caveUid(), id: 'redWine', n: 3, rank: 3, bad: false });
}

export function auctionTick(t = now()) {
    if (!caveOpen()) return false;
    ensureCave();
    const a = state.cave.auction;
    if (a.over) return false;
    if (!a.lots) {
        if (t < a.startAt) return false;
        if (!a.deposits.length && !a.finds.length) {
            a.over = true;
            ensureAuction();
            return true;
        }
        startAuction(a);
    }
    let guard = 0;
    while (a.simAt + 1000 <= t && guard++ < 4000 && !a.lots.every(l => l.done)) {
        a.simAt += 1000;
        auctionStep(a, a.simAt);
    }
    if (a.lots.every(l => l.done)) {
        a.over = true;
        // les résultats restent affichés une demi-heure, la vente suivante s'ouvre aussitôt ;
        // 1.6.3 : si on n'était pas là pour la voir, ils restent jusqu'à « Vu ! »
        const seen = view.started && now() - a.simAt < 60000;
        state.cave.lastSale = { big: a.big, results: a.results, until: t + 30 * 60 * 1000, keep: !seen };
        const sold = a.results.filter(l => l.sold);
        if (seen) {
            sfx('level');
            toast(
                sold.length
                    ? `Adjugé ! ${sold.length} lot${sold.length > 1 ? 's' : ''} vendu${sold.length > 1 ? 's' : ''} pour ${fmt(sold.reduce((x, l) => x + l.price, 0))} pièces`
                    : 'Vente close : aucun lot vendu',
                ['ui', 'gavel'],
            );
        }
        a.deposits = [];
        ensureAuction();
    }
    return true;
}

export const bidAsk = l => (l.leader ? Math.round((l.price * 1.08) / 10) * 10 : l.price);

export function playerBid(k, at) {
    const a = state.cave.auction,
        l = a.lots && a.lots[k];
    if (!l || l.done || l.kind !== 'buy' || l.leader === 'you') return false;
    const ask = bidAsk(l);
    if (state.money < ask) {
        toast('Pas assez d’argent pour enchérir', ['ui', 'coin']);
        sfx('error');
        return false;
    }
    const t = now();
    l.price = ask;
    l.leader = 'you';
    l.bids++;
    fait('encheres');
    l.flash = t;
    l.next = t + 1500 + Math.random() * 2500;
    if (l.end - t < 8000) l.end = t + 8000;
    sfx('click');
    buzz(10);
    burst(at, 'sparkle', 5);
    return true;
}

export function dismissAuction() {
    state.cave.lastSale = null;
}
export const lastSaleShown = () => {
    const l = state.cave && state.cave.lastSale;
    return l && (l.keep || now() < l.until) ? l : null;
};

// ---------------- 1.6.3 : les commandes de la cave ----------------
const pickR = a => a[Math.floor(Math.random() * a.length)];
// ce que le joueur connaît : ce qu'il a déjà mis en cave, ou ce qu'il a sous la main
const caveKnown = () => {
    const c = state.cave;
    const ids = new Set(Object.keys(c.seen || {}));
    caveCandidates().forEach(id => ids.add(id));
    c.slots.forEach(l => l && ids.add(l.id));
    c.reserve.forEach(l => ids.add(l.id));
    if (caveBeers().length) ids.add('beer');
    if (caveVinegars().length) ids.add('epicerieVin');
    if (caveDomWines().length) ids.add('domWine');
    return [...ids].filter(id => CAVE_ITEMS[id] && (id !== 'beer' || cellarOpen()) && (id !== 'epicerieVin' || epicerieOpen()) && (id !== 'domWine' || domWineOpen()));
};
export function newCaveOrder() {
    const c = state.cave;
    const items = caveKnown(),
        who = CAVE_ORDERS.who.filter(v => VILLAGERS[v] && state.villagers[v]);
    if (!items.length || !who.length) return null;
    const best = Math.max(0, ...c.reserve.filter(l => !l.bad).map(l => l.rank), ...c.slots.filter(l => l && !l.bad).map(l => l.rank));
    // une commande à sa portée : rarement plus d'un rang au-dessus du meilleur lot
    const min = Math.max(1, Math.min(3, pickR([1, 1, 2, 2, 3]), best + 1));
    const n = CAVE_ORDERS.qty[0] + Math.floor(Math.random() * (CAVE_ORDERS.qty[1] - CAVE_ORDERS.qty[0] + 1));
    const o = { id: 'c' + caveUid(), vid: pickR(who), item: pickR(items), min, n };
    c.orders.push(o);
    return o;
}
export const caveOrderName = o =>
    o.item === 'beer' ? 'bière de garde' : o.item === 'epicerieVin' ? 'vinaigre balsamique' : o.item === 'domWine' ? 'cuvée du Domaine' : ITEMS[o.item].name.toLowerCase();
export const caveOrderText = o => `${o.n} × ${caveOrderName(o)}, au moins « ${CAVE_FAMILIES[CAVE_ITEMS[o.item]].ranks[o.min]} »`;
const lotFits = (o, l) => l.id === o.item && !l.bad && l.rank >= o.min && l.n >= o.n;
// le lot de la réserve qui convient, le moins précieux d'abord
export const caveOrderLot = o => state.cave.reserve.filter(l => lotFits(o, l)).sort((a, b) => lotUnit(a) - lotUnit(b))[0] || null;
export const caveOrderPay = (o, l) => Math.round((lotUnit(l) * o.n * CAVE_ORDERS.pay) / 10) * 10;
export function deliverCaveOrder(oid, at) {
    const c = state.cave;
    const k = c.orders.findIndex(o => o.id === oid);
    if (k < 0) return false;
    const o = c.orders[k],
        l = caveOrderLot(o);
    if (!l) return false;
    const pay = caveOrderPay(o, l);
    l.n -= o.n;
    if (l.n <= 0) c.reserve.splice(c.reserve.indexOf(l), 1);
    earn(pay, at);
    state.income.cave = (state.income.cave || 0) + pay;
    addRenom(RENOM.cave, 'cave', at);
    addXp(CAVE_ORDERS.xp + 30 * o.min, at);
    addFriendship(o.vid, CAVE_ORDERS.hearts, at);
    c.cote = Math.min(100, c.cote + o.min);
    state.stats.caveOrders = (state.stats.caveOrders || 0) + 1;
    c.orders.splice(k, 1);
    c.nextOrder = Math.min(c.nextOrder || Infinity, now() + 5 * 60 * 1000);
    sfx('coin');
    buzz(15);
    return true;
}
export function dismissCaveOrder(oid) {
    const c = state.cave;
    const k = c.orders.findIndex(o => o.id === oid);
    if (k < 0) return false;
    c.orders.splice(k, 1);
    c.nextOrder = now() + CAVE_ORDERS.every * 1000;
    return true;
}
export const caveOrdersReady = () => (caveOpen() && state.cave.orders ? state.cave.orders.filter(caveOrderLot).length : 0);
export function caveOrderTick(t = now()) {
    if (!caveOpen()) return false;
    ensureCave();
    const c = state.cave;
    if (c.orders.length >= CAVE_ORDERS.max || t < c.nextOrder) return false;
    c.nextOrder = t + CAVE_ORDERS.every * 1000;
    return !!newCaveOrder();
}

// ---------------- équipement ----------------
export const shelfCost = () => CAVE_SHELVES[state.cave.shelves];

export function buyShelf(at) {
    const cost = shelfCost();
    if (cost === undefined || state.money < cost) return false;
    spend(cost);
    state.cave.shelves++;
    ensureCave();
    sfx('level');
    burst(at, 'sparkle', 10);
    toast('Nouvelle étagère : +2 places en cave', ['ui', 'cave']);
    return true;
}

export function buyCaveGear(k, at) {
    const g = CAVE_GEAR[k];
    if (state.cave.gear[k] || state.money < g.cost || (g.mats && !hasMats(g.mats))) return false;
    spend(g.cost);
    if (g.mats) Object.entries(g.mats).forEach(([m, n]) => (state.inventory[m] -= n));
    state.cave.gear[k] = true;
    sfx('level');
    burst(at, 'sparkle', 10);
    toast(`${g.name} installé`, ['ui', g.icon]);
    return true;
}
