// Le commerce : magasin, matériaux de construction, marché, prix et annulation d'une vente.
import { herdFull, placeAnimal, isOasisBeast, isNordBeast, isAsieBeast, isIsleBeast, fullText } from './pastures.js';
import { state, scaleLvl, lvOk, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { view } from '../core/view.js';
import { fmt } from '../core/format.js';
import { emit, on, toast, sfx, buzz, float, squish } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { ANIMALS } from '../data/animals.js';
import { MACHINES } from '../data/machines.js';
import { DECOS, MAT, QUALITY, QX } from '../data/farm.js';
import { HOT_MULT, MARKET_RECOVER, UNDO_MS } from '../data/commerce.js';
import { BALANCE } from '../data/progress.js';
import { masteryMult, dropMult, demandFloor } from './mastery.js';
import { priceMult, rank, earn, spend } from './player.js';
import { eventActive, eventProgress } from './events.js';
import { clampQuality, qual } from './farm.js';
import { questPool, isOpen } from './orders.js';
import { projectsNeed, storyOk } from './story.js';
import { isLocked } from './stall.js';
import { challengeOn } from './prestige.js';
import { hasMachine, newMachine } from './workshop.js';
import { newAnimal } from './animals.js';
import { plainRanks, dropVarRanks, giveVarRank } from './genetics.js';
import { tip } from './tips.js';
import { defiNeed, defiNeedQ } from './defis.js';
import { talentPrice } from './friends.js';
import { renomMult } from './renom.js';
import { kidFx, kidMetierMult } from './family.js';
import { metierPrice } from './metier.js';
import { levainPrice } from './levain.js';
import { planReserve } from './plan.js';
import { cargoHere } from './cargo.js';
import { armandHere, armandSlots, armandOrder, armandDealt, armandOff, armandInfo } from './armand.js';
import { pchPrix } from './pecheferme.js';
import { ambShare } from './lantern.js';
import { fait } from './faits.js';

const COIN = ['ui', 'coin'];

// ---------------- les prix ----------------
// 1.106 : le renom du domaine (trains pleins, cave, brasserie) relève tous les prix du grossiste
export const marketMult = () => Math.max(BALANCE.marketEnd, BALANCE.marketStart - BALANCE.marketSlope * (scaleLvl() - 1)) * renomMult() * kidFx('market') * (1 + 0.03 * ambShare('marche')); // 1.124 : un enfant aide au marché
// 1.61 : « Fait maison » : les produits de l'atelier se vendent plus cher
// 1.70 : le talent de l'ami (les produits de sa machine se vendent plus cher)
export const craftMult = id =>
    (ITEMS[id].type === 'artisan' ? 1 + 0.04 * skill('chefPrice') : ITEMS[id].type === 'fish' ? 1 + 0.08 * skill('fishPrice') : 1) *
    talentPrice(id) *
    metierPrice(id) *
    levainPrice(id) *
    pchPrix(id) *
    kidMetierMult(id); // 1.114 : le métier de la ferme ; 1.125 : celui d'un enfant
export const sellPrice = id => Math.floor(ITEMS[id].sell * masteryMult(id) * marketMult() * priceMult() * craftMult(id));
export const demand = id => (state.market.f[id] === undefined ? 1 : state.market.f[id]);
export const dropPer = id => 0.0075 * (1 + Math.log10(ITEMS[id].sell)) * (rank('trader') ? 0.5 : 1) * dropMult(id);
export const eventSellMult = () => (eventActive('ete') ? 1.25 : 1);
export const unitPrice = (id, q = 0, f = demand(id)) =>
    Math.max(
        1,
        Math.floor(
            ITEMS[id].sell *
                masteryMult(id) *
                marketMult() *
                priceMult() *
                QUALITY[q].mult *
                f *
                (state.market.hot === id ? HOT_MULT : 1) *
                eventSellMult() *
                craftMult(id),
        ),
    );
export const sellableKeys = () => Object.keys(ITEMS).filter(k => ITEMS[k].sell && state.inventory[k] > 0);

// 1.299 : les unités classées promises aux commandes, à la montgolfière et au grand défi, par rang [_, argent, or, platine, diamant].
// Comme à la livraison, chaque demande prend le plus bas rang qui convient.
export function heldRanks(id) {
    const held = [0, 0, 0, 0, 0];
    if (!state.settings.reserve || !state.tutorial.done) return held;
    const need = defiNeedQ(id).filter(([q]) => q > 0);
    const add = x => x.id === id && x.q > 0 && need.push([x.q, x.qty]);
    state.quests.forEach(q => isOpen(q) && q.items.forEach(add));
    if (state.balloon.status === 'here') state.balloon.items.forEach(add);
    const o = qual(id);
    // les plus exigeantes d'abord : l'argent ne prend pas l'or attendu ailleurs
    need.sort((a, b) => b[0] - a[0]);
    for (const [q, n] of need) {
        let left = n;
        for (let r = q; r <= 4 && left > 0; r++) {
            const t = Math.min(left, o[QX.keys[r]] - held[r]);
            held[r] += t;
            left -= t;
        }
    }
    return held;
}

// Vend n unités (or d'abord, puis argent, puis ordinaire) ; sans apply, calcule seulement
// 1.83.4 : dealer = { mult } (ou { multAt(k) } : le coefficient de la k-ième pièce) : un acheteur à qui l'on livre (Mamie) : le prix du jour sans l'effet de la demande ni du produit du jour,
// multiplié par mult, payé tout de suite ; il ne fait pas baisser la demande du marché
export function sellBatch(id, n, apply, dealer) {
    clampQuality(id);
    const q = qual(id),
        inv = state.inventory[id];
    let left = Math.min(n, inv),
        f = dealer ? 1 : demand(id),
        gain = 0;
    // 1.62 : d'abord les unités qui ne sont d'aucune variété (les plus hauts rangs d'abord), les variétés en dernier
    const plain = state.genetics ? plainRanks(id) : [Math.max(0, inv - q.s - q.g - q.p - q.d), q.s, q.g, q.p, q.d];
    const all = [Math.max(0, inv - q.s - q.g - q.p - q.d), q.s, q.g, q.p, q.d];
    const seq = [],
        fromVar = [0, 0, 0, 0, 0];
    // 1.299 : ce qui est promis à une commande part en tout dernier
    const held = heldRanks(id),
        vars = all.map((c, r) => Math.max(0, c - plain[r])),
        heldPlain = held.map((c, r) => Math.min(c, plain[r])),
        heldVar = held.map((c, r) => Math.min(c - heldPlain[r], vars[r]));
    const sellFrom = (stock, isVar) => {
        for (const r of [4, 3, 2, 1, 0]) {
            const t = Math.min(left, stock[r]);
            left -= t;
            if (isVar) fromVar[r] += t;
            seq.push([r, t]);
        }
    };
    sellFrom(plain.map((c, r) => c - heldPlain[r]), false);
    sellFrom(vars.map((c, r) => c - heldVar[r]), true);
    sellFrom(heldPlain, false);
    sellFrom(heldVar, true);
    const tot = r => seq.reduce((a, [x, c]) => (x === r ? a + c : a), 0);
    const take = { d: tot(4), p: tot(3), g: tot(2), s: tot(1), n: tot(0) };
    // 1.59 : le même calcul que unitPrice, dans le même ordre, mais les facteurs fixes ne sont lus qu'une fois
    const base = ITEMS[id].sell * masteryMult(id) * marketMult() * priceMult(),
        hot = !dealer && state.market.hot === id ? HOT_MULT : 1,
        ev = dealer ? dealer.mult : eventSellMult(),
        cm = craftMult(id),
        floor = demandFloor(id),
        drop = dropPer(id);
    let idx = 0;
    for (const [ql, cnt] of seq)
        for (let k = 0; k < cnt; k++) {
            const evk = dealer && dealer.multAt ? dealer.multAt(idx++) : ev;
            gain += Math.max(1, Math.floor(base * QUALITY[ql].mult * f * hot * evk * cm));
            if (!dealer) f = Math.max(Math.min(f, floor), f - drop);
        }
    const sold = take.d + take.p + take.g + take.s + take.n;
    let droppedVars = null;
    if (apply) {
        q.d -= take.d;
        q.p -= take.p;
        q.g -= take.g;
        q.s -= take.s;
        state.inventory[id] -= sold;
        if (state.genetics && fromVar.some(Boolean)) droppedVars = dropVarRanks(id, fromVar);
        if (!dealer) {
            state.income.market += gain;
            state.sold[id] = (state.sold[id] || 0) + gain;
            state.market.f[id] = f;
            eventProgress('sell', null, gain);
        }
    }
    return { gain, sold, take, droppedVars };
}

export function pickHot() {
    const pool = questPool().filter(i => i.sell);
    state.market.hot = pool.length ? pool[Math.floor(Math.random() * pool.length)].id : null;
    state.market.hotDay = state.day;
    // 1.105 : pas pendant le tutoriel (le message couvrait les onglets à la toute première seconde de jeu)
    if (state.market.hot && view.started && state.tutorial.done) toast(`Produit du jour au marché : ${ITEMS[state.market.hot].name.toLowerCase()} +50 %`, ['item', state.market.hot]);
}

export function marketTick(sec = 1) {
    let changed = false;
    const rec = MARKET_RECOVER * Math.max(1, sec);
    for (const id of Object.keys(state.market.f)) {
        const f = state.market.f[id] + rec;
        if (f >= 1) delete state.market.f[id];
        else state.market.f[id] = f;
        changed = true;
    }
    if (state.market.hotDay !== state.day) pickHot();
    return changed;
}

// Quantité gardée pour les commandes, les transports (train, montgolfière, bateau, avion-cargo), Armand, les chantiers et la fête en cours
export function reservedQty(id) {
    // pas de réserve pendant le tutoriel : il apprend justement à vendre
    if (!state.settings.reserve || !state.tutorial.done) return 0;
    let n = 0;
    state.quests.forEach(q => {
        if (isOpen(q)) q.items.forEach(x => x.id === id && (n += x.qty));
    });
    if (state.balloon.status === 'here') state.balloon.items.forEach(x => !x.pk && !x.pf && !x.cf && !x.br && !x.ep && x.id === id && (n += x.qty));
    if (state.boat && state.boat.status === 'here')
        (state.boat.items || []).forEach(cr => !cr.loaded && !cr.pk && !cr.pf && !cr.cf && !cr.br && !cr.ep && cr.id === id && (n += cr.qty));
    if (cargoHere() && state.cargo && !state.cargo.done)
        (state.cargo.holds || []).forEach(h => !h.pk && !h.pf && !h.cf && !h.br && !h.ep && h.got < h.qty && h.id === id && (n += h.qty - h.got));
    if (armandHere()) {
        for (let i = 0; i < armandSlots(); i++) {
            const o = armandOrder(i);
            if (!o || o.done || !armandDealt(o) || armandOff(o)) continue;
            const info = armandInfo(o.id);
            if (o.id === id || (info && info.kind === 'var' && info.base === id)) n += Math.max(0, o.qty - o.got);
        }
    }
    if (state.incident && state.incident.type === 'express') state.incident.items.forEach(x => x.id === id && (n += x.qty));
    n += projectsNeed(id);
    n += defiNeed(id);
    n += planReserve(id); // 1.133 : le plan de production
    if (state.truck.status === 'here')
        state.truck.slots.forEach(sl => {
            if (!sl.loaded && !sl.pk && !sl.pf && !sl.cf && !sl.br && !sl.ep && sl.id === id) n += sl.qty;
        });
    if (eventActive())
        state.event.goals.forEach(x => {
            if (x.type === 'deliver' && x.item === id) n += Math.max(0, x.target - x.prog);
        });
    return Math.min(n, state.inventory[id]);
}
export const sellableQty = id => (isLocked(id) ? 0 : state.inventory[id] - reservedQty(id));

export function toggleReserve() {
    state.settings.reserve = !state.settings.reserve;
    sfx('click');
}

function marketClosed() {
    if (!challengeOn('noMarket')) return false;
    toast('Défi « Marché fermé » : livrez plutôt des commandes et des trains', ['ui', 'flag']);
    sfx('error');
    return true;
}

// qty = 0 : tout ce qui n'est pas gardé pour les commandes
export function sellItem(id, qty, at) {
    if (marketClosed()) return false;
    if (isLocked(id)) {
        toast(`${ITEMS[id].name} est verrouillé : déverrouillez-le dans la grange pour le vendre`, ['ui', 'lock']);
        sfx('error');
        return false;
    }
    const have = qty ? state.inventory[id] : sellableQty(id);
    if (!have || !ITEMS[id].sell) return false;
    const f0 = state.market.f[id];
    const r = sellBatch(id, qty || have, true);
    rememberSale([{ id, take: r.take, gain: r.gain, f0, droppedVars: r.droppedVars }]);
    sfx('click');
    fait('grange');
    buzz(8);
    earn(r.gain, at);
    return r;
}

// 1.37.1 : revendre des graines ou des pousses d'arbre en trop (40 % du prix d'achat)
export const seedBackPrice = id => Math.max(1, Math.floor((ITEMS[id].cost || 0) * 0.4));
export function sellSeeds(id, qty, at) {
    const have = state.seeds[id] || 0,
        n = Math.min(qty || have, have);
    if (!ITEMS[id] || n <= 0) return false;
    state.seeds[id] -= n;
    sfx('click');
    buzz(8);
    earn(n * seedBackPrice(id), at);
    toast(`Revendu : ${n} × ${(ITEMS[id].seedName || ITEMS[id].name).toLowerCase()}`, ['seed', id]);
    return true;
}

const sellAllSkip = k => ['ore', 'ingot', 'gem'].includes(ITEMS[k].type) || k === 'wood' || k === 'stone';

export function sellAllPreview(filterFn) {
    if (challengeOn('noMarket')) return { total: 0, count: 0 };
    let total = 0,
        count = 0;
    sellableKeys().forEach(k => {
        if (sellAllSkip(k)) return;
        if (filterFn && !filterFn(ITEMS[k].type, ITEMS[k])) return;
        const n = sellableQty(k);
        if (n <= 0) return;
        const r = sellBatch(k, n, false);
        total += r.gain;
        count += r.sold;
    });
    return { total, count };
}

export function sellAll(at, filterFn) {
    if (marketClosed()) return 0;
    let total = 0;
    const parts = [];
    sellableKeys().forEach(k => {
        // les matériaux de la nature (bois, pierre, minerais, lingots, gemmes) se vendent un par un
        if (sellAllSkip(k)) return;
        if (filterFn && !filterFn(ITEMS[k].type, ITEMS[k])) return;
        const n = sellableQty(k);
        if (n <= 0) return;
        const f0 = state.market.f[k];
        const r = sellBatch(k, n, true);
        total += r.gain;
        parts.push({ id: k, take: r.take, gain: r.gain, f0, droppedVars: r.droppedVars });
    });
    if (parts.length) rememberSale(parts);
    if (!total) {
        toast('Rien à vendre');
        squish(at);
        return 0;
    }
    emit('marketFx');
    fait('grange');
    buzz(20);
    earn(total, at);
    return total;
}

const takeSum = t => (t.d || 0) + (t.p || 0) + t.g + t.s + t.n;
// ---------------- annuler une vente (5 secondes) ----------------
let lastSale = null;
on('reset', () => {
    lastSale = null;
});
export const pendingSale = () => (lastSale && now() - lastSale.at < UNDO_MS ? lastSale : null);

export function rememberSale(parts) {
    const gain = parts.reduce((a, p) => a + p.gain, 0);
    if (!gain) return;
    const n = parts.reduce((a, p) => a + takeSum(p.take), 0);
    lastSale = { parts, gain, n, day: state.day, at: now() };
    emit('sale', lastSale);
}

export function undoSale() {
    const sl = pendingSale();
    if (!sl) return false;
    lastSale = null;
    if (state.money < sl.gain) {
        toast('Cet argent a déjà été dépensé : impossible d’annuler', COIN);
        sfx('error');
        return false;
    }
    sl.parts.forEach(p => {
        const q = qual(p.id);
        state.inventory[p.id] += takeSum(p.take);
        q.d += p.take.d || 0;
        q.p += p.take.p || 0;
        q.g += p.take.g;
        q.s += p.take.s;
        if (state.genetics && p.droppedVars) for (const [vid, r, cnt] of p.droppedVars) giveVarRank(vid, r, cnt);
        if (p.f0 === undefined) delete state.market.f[p.id];
        else state.market.f[p.id] = p.f0;
        state.sold[p.id] = Math.max(0, (state.sold[p.id] || 0) - p.gain);
    });
    state.money -= sl.gain;
    state.stats.earned -= sl.gain;
    state.stats.earnedRun -= sl.gain;
    state.income.market -= sl.gain;
    if (state.dayEarn[sl.day]) state.dayEarn[sl.day] -= sl.gain;
    if (eventActive()) state.event.goals.forEach(x => x.type === 'sell' && !x.claimed && (x.prog = Math.max(0, x.prog - sl.gain)));
    emit('undo', sl.gain);
    sfx('click');
    toast('Vente annulée : les produits sont de retour dans la grange', ['ui', 'barn']);
    return true;
}

// ---------------- matériaux de construction ----------------
export const matCost = (type, id) => (MAT[type] && MAT[type][id]) || null;
export const hasMats = m => !m || Object.entries(m).every(([k, n]) => state.inventory[k] >= n);
export const payMats = m => {
    if (m)
        Object.entries(m).forEach(([k, n]) => {
            state.inventory[k] -= n;
            clampQuality(k);
        });
};

export function matMissing(m) {
    const miss = Object.entries(m)
        .filter(([k, n]) => state.inventory[k] < n)
        .map(([k, n]) => `${n - state.inventory[k]} ${k === 'wood' ? 'bois' : 'pierre'}`);
    const where = Object.keys(m).some(k => k === 'stone' && state.inventory.stone < m.stone) ? 'cassez des rochers' : 'coupez des arbres';
    return `Il manque ${miss.join(' et ')} : ${where} dans l’onglet Nature`;
}

// ---------------- le magasin ----------------
export const shopDef = (type, id) => (type === 'animal' ? ANIMALS[id] : type === 'machine' ? MACHINES[id] : type === 'placedeco' ? DECOS[id] : ITEMS[id]);
const unitBuyQty = (type, qty) => {
    if (type === 'animal' || type === 'machine' || type === 'placedeco') return 1;
    const n = Math.floor(Number(qty));
    return Number.isFinite(n) && n >= 1 ? n : 0;
};

// peut-on acheter (sans le dire) ?
export function canBuy(type, id, qty = 1) {
    const n = unitBuyQty(type, qty);
    if (n < 1) return false;
    const d = shopDef(type, id);
    if (!d || !lvOk(d) || !storyOk(d)) return false;
    if (type === 'machine' && hasMachine(id)) return false;
    if (type === 'animal' && (challengeOn('noAnimals') || herdFull(id))) return false;
    return state.money >= d.cost * n && hasMats(matCost(type, id));
}

export function buy(type, id, qty = 1, at) {
    const n = unitBuyQty(type, qty);
    if (n < 1) return false;
    qty = n;
    const d = shopDef(type, id);
    if (!d || !lvOk(d) || !storyOk(d)) return false;
    if (type === 'machine' && hasMachine(id)) return false;
    const total = d.cost * qty;
    if (type === 'animal' && challengeOn('noAnimals')) {
        toast('Défi « Sans animaux » : pas d’animaux sur cette ferme', ['ui', 'flag']);
        sfx('error');
        return false;
    }
    if (type === 'animal' && herdFull(id)) {
        toast(
            isOasisBeast(id)
                ? `${fullText(id)} : agrandissez-le à l’oasis`
                : isNordBeast(id)
                  ? `${fullText(id)} : agrandissez-la au Grand Nord`
                  : isAsieBeast(id)
                    ? `${fullText(id)} : agrandissez-le aux Terres d’Asie`
                    : isIsleBeast(id)
                      ? `${fullText(id)} : agrandissez-la sur l’île`
                      : 'Tous vos prés sont pleins : achetez un nouveau pré dans l’onglet Animaux',
            ['ui', 'flowers'],
        );
        sfx('error');
        return false;
    }
    if (state.money < total) {
        toast('Pas assez d’argent', COIN);
        sfx('error');
        return false;
    }
    const mc = matCost(type, id);
    if (!hasMats(mc)) {
        toast(matMissing(mc), ['item', 'wood']);
        sfx('error');
        return false;
    }
    spend(total);
    payMats(mc);
    fait('magasin');
    if (type === 'feed') state.inventory.feed += qty;
    else if (type === 'compost') state.inventory.fertilizer += qty;
    else if (type === 'ration') state.inventory.ration = (state.inventory.ration || 0) + qty;
    else if (type === 'seed') state.seeds[id] += qty;
    else if (type === 'animal') {
        const a = newAnimal(id);
        placeAnimal(a);
        state.animals.push(a);
        if (ANIMALS[id].oasis || ANIMALS[id].nord || ANIMALS[id].asie || ANIMALS[id].isle) tip(id);
    } else if (type === 'machine') state.machines.push(newMachine(id));
    else if (type === 'placedeco') state.decorInv[id] = (state.decorInv[id] || 0) + 1;
    sfx('buy');
    buzz(10);
    squish(at);
    float(at, [`-${fmt(total)}`, COIN], 'bad', -16);
    const icon =
        type === 'animal'
            ? ['animal', id]
            : type === 'machine'
              ? ['machine', id]
              : type === 'seed'
                ? ['seed', id]
                : type === 'placedeco'
                  ? ['ui', id]
                  : ['item', id];
    const to = type === 'animal' ? 'animals' : type === 'machine' ? 'machines' : 'farm';
    emit('flyIcon', { at, icon, to });
    if (type === 'animal') {
        toast(`Bébé ${d.name.toLowerCase()} arrive au pâturage : dites bonjour à ${state.animals[state.animals.length - 1].name} !`, ['animal', id]);
        sfx(id);
    } else if (type === 'placedeco') toast(`${d.name} ajouté à votre barre d’outils : posez-le dans le champ`, ['ui', id]);
    else if (type === 'machine') {
        toast(`${d.name} installé(e) à l’atelier`, ['machine', id]);
        tip('machine');
    }
    return true;
}
