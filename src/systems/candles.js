// 1.236 : Senteurs, les bougies. Un moule, une à trois couches parfumées, une cire, une mèche ; on verse chaque couche quand
// la précédente a pris, on démoule, puis on vend, on offre, on livre ou on allume la bougie dans la lanterne du champ.
import { state, skill } from '../core/state.js';
import { now } from '../core/clock.js';
import { toast, sfx, buzz, burst, float, changed } from '../core/bus.js';
import { pickRand } from '../core/format.js';
import { ITEMS } from '../data/items.js';
import { VILLAGERS } from '../data/village.js';
import { LOVES, GIFT_PTS } from '../data/friends.js';
import { RARE } from '../data/commerce.js';
import { PERFUME_PAIRS, FACETS, FAMILIES } from '../data/perfume.js';
import {
    CANDLE,
    MOULDS,
    WAXES,
    WICKS,
    noteFamily,
    AMBIANCES,
    ambianceOf,
    AMB_TIERS,
    MOMENTS,
    CANDLE_ORDERS,
    CANDLE_GIFT,
    PLAIN_CANDLES,
    PLAIN_COL,
    PLAIN_HOURS,
} from '../data/candles.js';
import { bestKnown } from './bestknown.js';
import { kidFx } from './family.js';
import { domStepSum } from './estate.js';
import { earn, addXp } from './player.js';
import { metierArtisan } from './metier.js';
import { addFriendship } from './village.js';
import { isBirthday } from './friends.js';
import { addRenom, RENOM } from './renom.js';
import { giveRare } from './barn.js';
import {
    perfumeOpen,
    perfumeVatCount,
    ensurePerfume,
    perfumeOf,
    myPerfumes,
    perfumeStock,
    perfumePrice,
    sellPerfume,
    perfumeNoteHave,
    perfumeNoteName,
    perfumeNoteColor,
    perfumeNoteVec,
    perfumeQual,
    noteValue,
    takeNote,
} from './perfume.js';
import { lamp, lampLeft, layerAt, giftScent } from './lantern.js';

// ---------------- état ----------------
export const mouldCount = () => (perfumeOpen() ? Math.min(CANDLE.maxMoulds, CANDLE.moulds + Math.max(0, perfumeVatCount() - 2)) : 0);
export function ensureCandles() {
    const P = ensurePerfume();
    const C = (P.candles = P.candles || {});
    C.next = C.next || 1;
    C.made = C.made || {};
    C.sig = C.sig || {};
    C.amb = C.amb || {};
    C.tiers = C.tiers || 0;
    // les recettes et les ambiances restent acquises d'une ferme à l'autre ; stock, moules et commandes partent avec la ferme
    const run = state.stats.prestiges || 0;
    if (C.run !== run) Object.assign(C, { run, stock: {}, open: {}, demand: {}, moulds: [], orders: [], nextOrder: 0, lamp: null });
    C.draft = C.draft || { mould: 'pilier', layers: ['n:lavender'], wax: 'abeille', wick: 'coton' };
    if (!MOULDS[C.draft.mould]) C.draft.mould = 'pilier';
    if (!WAXES[C.draft.wax]) C.draft.wax = 'abeille';
    if (!WICKS[C.draft.wick]) C.draft.wick = 'coton';
    while (C.moulds.length < mouldCount()) C.moulds.push(null);
    return C;
}
const candles = () => (state.perfume && state.perfume.candles) || null;

// ---------------- les couches ----------------
// une source : « n:lemon » (une essence) ou « p:p3 » (un parfum maison)
export function layerInfo(src) {
    if (!src) return null;
    const id = src.slice(2);
    if (src[0] === 'p') {
        const p = perfumeOf(id);
        return p ? { src, fam: p.family, col: p.color, name: p.name, vec: null, stars: p.stars, have: perfumeStock(id), need: 1, perfume: p } : null;
    }
    return ITEMS[id]
        ? { src, fam: noteFamily(id), col: perfumeNoteColor(id), name: perfumeNoteName(id), vec: perfumeNoteVec(id), have: perfumeNoteHave(id), need: CANDLE.qty }
        : null;
}
const facetOf = l => (l.vec ? l.vec.indexOf(Math.max(...l.vec)) : { hesperide: 0, aromatique: 0, floral: 1, boise: 2, boreal: 2, oriental: 3, gourmand: 4 }[l.fam]);

export function candleHarmony(mould, layers) {
    const reasons = [];
    if (!layers.length) return { stars: 0, reasons, amb: null };
    let score = 1;
    const amb = ambianceOf(layers.map(l => l.fam));
    if (amb) {
        score++;
        reasons.push(`Une ambiance : ${amb.name}.`);
    }
    const M = MOULDS[mould];
    if (M.like.includes(layers[0].fam)) {
        score++;
        reasons.push(`Ce moule va bien avec la famille ${FAMILIES[layers[0].fam].name} en couche du haut.`);
    }
    if (layers.length > 1) {
        const pairs = layers.slice(1).map((l, k) => [facetOf(layers[k]), facetOf(l)]);
        const val = ([a, b]) => (a === b ? 0 : PERFUME_PAIRS[`${Math.min(a, b)}-${Math.max(a, b)}`] || 0);
        const bad = pairs.find(p => val(p) < 0);
        if (bad && !amb) {
            score--;
            reasons.push(`${FACETS[bad[0]]} et ${FACETS[bad[1]].toLowerCase()} se heurtent.`);
        } else if (pairs.some(p => val(p) > 0)) {
            score++;
            reasons.push('Les couches s’accordent quand la flamme passe de l’une à l’autre.');
        }
    } else if (layers[0].stars >= 2) {
        score++;
        reasons.push('Un beau parfum maison porte la bougie à lui seul.');
    }
    return { stars: Math.max(1, Math.min(3, score)), reasons, amb };
}
export const candlePower = d => WAXES[d.wax].power * WICKS[d.wick].power;
export const candleMs = d => Math.round(WICKS[d.wick].hours * WAXES[d.wax].time * 3600000);

export function candleCost(d) {
    const c = {};
    for (const part of [WAXES[d.wax].cost, WICKS[d.wick].cost]) for (const [id, n] of Object.entries(part)) c['n:' + id] = (c['n:' + id] || 0) + n;
    for (const src of d.layers) if (src) c[src] = (c[src] || 0) + (src[0] === 'p' ? 1 : CANDLE.qty);
    return c;
}
export const srcHave = src => (src[0] === 'p' ? perfumeStock(src.slice(2)) : perfumeNoteHave(src.slice(2)));
export const srcName = src => (src[0] === 'p' ? (perfumeOf(src.slice(2)) || { name: 'Parfum' }).name : ITEMS[src.slice(2)].name);

export function candleValue(d, stars) {
    let raw = 0;
    for (const [src, n] of Object.entries(candleCost(d))) {
        const id = src.slice(2);
        raw += src[0] === 'p' ? ((perfumeOf(id) || {}).value || 0) * CANDLE.perfumeShare * n : noteValue(id) * n;
    }
    const v = ((raw * CANDLE.priceMult + (CANDLE.finalSec + CANDLE.setSec * d.layers.length) * 0.25) / CANDLE.n) * CANDLE.harmony[stars] * (1 + domStepSum('galerie', 'val'));
    return Math.max(25, Math.round(v / 5) * 5);
}
export function candleAutoName(d, layers, amb) {
    if (amb) return amb.name;
    const n = layers.map(l => l.name.toLowerCase());
    return layers.length === 1 ? `Bougie ${n[0]}` : `Bougie ${n[0]} et ${n[n.length - 1]}`;
}
const sigOf = d => [d.mould, d.wax, d.wick, ...d.layers].join('|');

export function candlePreview(d = ensureCandles().draft) {
    const C = ensureCandles();
    const layers = d.layers.map(layerInfo);
    const ok = layers.length > 0 && layers.every(Boolean);
    const h = candleHarmony(d.mould, ok ? layers : []);
    const cost = candleCost(d);
    const known = C.sig[sigOf(d)] || null;
    return {
        ok,
        layers,
        ...h,
        secret: !known,
        known,
        cost,
        miss: Object.entries(cost).filter(([src, n]) => srcHave(src) < n),
        ms: candleMs(d),
        power: candlePower(d),
        value: ok ? candleValue(d, h.stars) : 0,
        name: known ? C.made[known].name : ok ? candleAutoName(d, layers, h.amb && C.amb[h.amb.id] ? h.amb : null) : '',
        free: C.moulds.findIndex(m => !m),
    };
}

// ---------------- composer ----------------
export function setCandlePart(part, id) {
    const set = { mould: MOULDS, wax: WAXES, wick: WICKS }[part];
    if (!set || !set[id]) return false;
    ensureCandles().draft[part] = id;
    return true;
}
export function setCandleLayer(k, src) {
    const L = ensureCandles().draft.layers;
    if (!layerInfo(src) || !(k >= 0 && k < L.length)) return false;
    L[k] = src;
    return true;
}
export function setCandleCount(n) {
    const d = ensureCandles().draft;
    if (!(n >= 1 && n <= CANDLE.layers)) return false;
    d.layers = Array.from({ length: n }, (_, k) => d.layers[k] || null);
    return true;
}
export function loadCandleDraft(cid) {
    const c = candleOf(cid);
    if (!c) return false;
    ensureCandles().draft = { mould: c.mould, wax: c.wax, wick: c.wick, layers: c.layers.map(l => (layerInfo(l.src) ? l.src : null)) };
    return true;
}
export function applyBestCandle() {
    const best = bestKnown(myCandles(), c => {
        const d = { mould: c.mould, wax: c.wax, wick: c.wick, layers: c.layers.map(l => l.src) };
        const pv = candlePreview(d);
        return { can: pv.ok && !pv.miss.length, stars: pv.stars, value: pv.value };
    });
    return best && loadCandleDraft(best.id) ? best : null;
}

// ---------------- couler ----------------
const speed = () => (1 - 0.08 * skill('cellarMaster')) / kidFx('creations');
export function startCandle(at) {
    if (!perfumeOpen()) return false;
    const C = ensureCandles(),
        d = C.draft,
        pv = candlePreview(d);
    if (!pv.ok || pv.free < 0) return false;
    if (pv.miss.length) {
        toast(`Il manque : ${pv.miss.map(([src, n]) => `${n - srcHave(src)} ${srcName(src).toLowerCase()}`).join(', ')}`, ['ui', 'senteurs']);
        sfx('error');
        return false;
    }
    for (const [src, n] of Object.entries(pv.cost)) {
        const id = src.slice(2);
        if (src[0] === 'n') takeNote(id, n);
        else {
            state.perfume.stock[id] -= n;
            perfumeQual(id);
        }
    }
    let cid = pv.known;
    if (!cid) {
        cid = 'c' + C.next++;
        C.sig[sigOf(d)] = cid;
        C.made[cid] = {
            id: cid,
            name: pv.name,
            mould: d.mould,
            wax: d.wax,
            wick: d.wick,
            layers: pv.layers.map(l => ({ src: l.src, fam: l.fam, col: l.col, name: l.name })),
            joints: pv.layers.slice(1).map(() => 'net'),
            stars: pv.stars,
            amb: pv.amb ? pv.amb.id : null,
            ms: pv.ms,
            power: pv.power,
            base: pv.value,
            value: pv.value,
            made: 0,
            day: state.day,
            fav: false,
        };
    }
    const t = now(),
        n = d.layers.length,
        set = Math.round(CANDLE.setSec * speed() * 1000);
    C.moulds[pv.free] = { cid, k: 1, of: n, t, set, joints: [], until: n === 1 ? t + Math.round(CANDLE.finalSec * speed() * 1000) : 0 };
    sfx('machine');
    buzz(15);
    if (at) burst(at, 'sparkle', 8);
    changed('perfume');
    return cid;
}
export const mouldPouring = m => !!m && m.k < m.of;
export const mouldReady = (m, t = now()) => !!m && m.k >= m.of && t >= m.until;
// où en est la prise : trop tôt, au bon moment, ou trop tard
export const pourPhase = (m, t = now()) => {
    if (!mouldPouring(m)) return null;
    const x = (t - m.t) / m.set;
    return x < CANDLE.early ? 'mix' : x <= CANDLE.late ? 'net' : 'line';
};
export function pourLayer(i, at) {
    const m = ensureCandles().moulds[i];
    if (!mouldPouring(m)) return false;
    const ph = pourPhase(m);
    m.joints.push(ph);
    m.k++;
    m.t = now();
    if (m.k >= m.of) m.until = m.t + Math.round(CANDLE.finalSec * speed() * 1000);
    sfx('pop');
    buzz(10);
    if (at) burst(at, ph === 'net' ? 'sparkle' : 'dirt', ph === 'net' ? 10 : 4);
    toast({ net: 'Couche bien nette : +6 % de valeur', mix: 'Coulée trop tôt : les couleurs se mêlent', line: 'Coulée trop tard : un trait se voit' }[ph], ['ui', 'senteurs']);
    changed('perfume');
    return ph;
}
export function unmould(i, at) {
    const C = ensureCandles(),
        m = C.moulds[i];
    if (!mouldReady(m)) return false;
    C.moulds[i] = null;
    const c = C.made[m.cid];
    c.joints = m.joints;
    const net = m.joints.filter(j => j === 'net').length;
    c.value = Math.max(c.value, Math.round((c.base * (1 + CANDLE.neat * net)) / 5) * 5);
    C.stock[c.id] = (C.stock[c.id] || 0) + CANDLE.n;
    c.made += CANDLE.n;
    state.stats.candles = (state.stats.candles || 0) + CANDLE.n;
    addXp(Math.round((60 + 50 * m.of) * (0.85 + c.stars * 0.25)), at);
    if (at) float(at, [`+${CANDLE.n}`, ['ui', 'senteurs']], '', -20);
    if (c.amb && !C.amb[c.amb]) {
        C.amb[c.amb] = true;
        if (c.name.startsWith('Bougie ')) c.name = AMBIANCES.find(a => a.id === c.amb).name;
        toast(`Ambiance trouvée : ${AMBIANCES.find(a => a.id === c.amb).name} (${ambCount()} sur ${AMBIANCES.length})`, ['ui', 'senteurs']);
    }
    sfx('level');
    buzz(20);
    changed('perfume');
    return true;
}
export const mouldsReady = () => (candles() && perfumeOpen() ? candles().moulds.filter(m => mouldReady(m)).length : 0);
export const mouldsToPour = () => (candles() && perfumeOpen() ? candles().moulds.filter(m => mouldPouring(m) && pourPhase(m) !== 'mix').length : 0);

// ---------------- la collection ----------------
export const candleOf = cid => (candles() && candles().made[cid]) || null;
export const myCandles = () => (candles() ? Object.values(candles().made) : []);
export const candleStock = cid => (candles() && candles().stock[cid]) || 0;
export function renameCandle(cid, name) {
    const c = candleOf(cid),
        n = String(name || '').trim().slice(0, 22);
    if (!c || !n) return false;
    c.name = n;
    if (lamp() && lamp().cid === cid) lamp().name = n;
    return true;
}
export function toggleCandleFav(cid) {
    const c = candleOf(cid);
    if (!c) return false;
    c.fav = !c.fav;
    return true;
}
export function deleteCandle(cid) {
    const C = ensureCandles(),
        c = C.made[cid];
    if (!c) return false;
    if (C.moulds.some(m => m && m.cid === cid)) {
        toast('Cette bougie est encore dans un moule', ['ui', 'senteurs']);
        sfx('error');
        return false;
    }
    for (const [s, id] of Object.entries(C.sig)) if (id === cid) delete C.sig[s];
    for (const k of ['made', 'stock', 'open', 'demand']) delete C[k][cid];
    if (C.lamp && C.lamp.cid === cid) C.lamp.again = false;
    sfx('click');
    toast(`Bougie « ${c.name} » supprimée`, ['ui', 'senteurs']);
    changed('perfume');
    return true;
}
const demandNow = cid => {
    const d = candles() && candles().demand[cid];
    return d ? d.n * Math.pow(0.5, (now() - d.t) / 1000 / CANDLE.demandHalf) : 0;
};
const priceAt = (c, sold) => Math.max(10, Math.round((c.value * Math.max(CANDLE.demandFloor, 1 - CANDLE.demandPer * sold) * metierArtisan()) / 5) * 5);
export const candlePrice = cid => (candleOf(cid) ? priceAt(candleOf(cid), demandNow(cid)) : 0);
export function takeCandle(cid, n = 1) {
    if (candleStock(cid) < n) return false;
    ensureCandles().stock[cid] -= n;
    return true;
}
const income = (gold, at) => {
    state.income.perfume = (state.income.perfume || 0) + gold;
    earn(gold, at);
};
export function sellCandle(cid, n, at) {
    n = Math.min(n, candleStock(cid));
    if (n <= 0) return false;
    const total = candlePrice(cid) * n;
    takeCandle(cid, n);
    ensureCandles().demand[cid] = { n: demandNow(cid) + n, t: now() };
    income(total, at);
    sfx('coin');
    changed('perfume');
    return total;
}
// le coffret : une bougie et le meilleur parfum en stock d'une famille qu'elle porte
export function candleDuo(cid) {
    const c = candleOf(cid);
    if (!c || candleStock(cid) < 1) return null;
    const p = myPerfumes()
        .filter(x => perfumeStock(x.id) > 0 && c.layers.some(l => l.fam === x.family))
        .sort((a, b) => perfumePrice(b.id) - perfumePrice(a.id))[0];
    return p ? { perfume: p, bonus: Math.round((candlePrice(cid) + perfumePrice(p.id)) * (CANDLE.duo - 1)) } : null;
}
export function sellDuo(cid, at) {
    const duo = candleDuo(cid);
    if (!duo) return false;
    sellCandle(cid, 1, null);
    sellPerfume(duo.perfume.id, 1, null);
    income(duo.bonus, at);
    toast(`Coffret vendu avec « ${duo.perfume.name} » : ${duo.bonus} pièces de plus`, ['ui', 'senteurs']);
    return true;
}

// ---------------- offrir ----------------
export function candleGiftPts(vid, cid) {
    const c = candleOf(cid),
        v = VILLAGERS[vid];
    if (!c || !v) return 0;
    let pts = CANDLE_GIFT.base + (c.stars >= 3 ? CANDLE_GIFT.star3 : 0) + (c.amb ? CANDLE_GIFT.amb : 0);
    if (c.layers.some(l => l.src[0] === 'n' && (l.src.slice(2) === LOVES[vid] || (v.likes || []).includes(l.src.slice(2))))) pts += CANDLE_GIFT.matchNote;
    return pts * (isBirthday(vid) ? GIFT_PTS.birthday : 1);
}
export const candleGiftable = vid =>
    !perfumeOpen()
        ? []
        : myCandles()
              .filter(c => candleStock(c.id) > 0)
              .sort((a, b) => candleGiftPts(vid, b.id) - candleGiftPts(vid, a.id) || b.value - a.value);
export function giftCandle(vid, cid, at) {
    const v = state.villagers[vid];
    if (!v || v.giftDay === state.day || candleStock(cid) < 1) return false;
    const pts = candleGiftPts(vid, cid) + giftScent();
    takeCandle(cid);
    v.giftDay = state.day;
    addFriendship(vid, pts, at);
    state.stats.candleGifts = (state.stats.candleGifts || 0) + 1;
    sfx('buy');
    if (at) burst(at, 'sparkle', 14);
    toast(`${VILLAGERS[vid].name} : « Elle sentira bon tout l’hiver, merci ! » +${pts} d’amitié`, ['villager', vid]);
    changed('perfume');
    return true;
}

// ---------------- les commandes : un moment à parfumer ----------------
export const momentOf = o => MOMENTS.find(m => m.id === o.moment) || MOMENTS[0];
const makeOrder = t => {
    const M = pickRand(MOMENTS);
    return {
        id: 'co' + Math.floor(t) + Math.floor(Math.random() * 999),
        vid: pickRand(Object.keys(VILLAGERS).filter(v => state.villagers[v])),
        moment: M.id,
        minStars: Math.random() < 0.4 ? 2 : 1,
        qty: 1 + Math.floor(Math.random() * 2),
    };
};
export const candleOrders = () => (candles() ? candles().orders : []);
export const candleOrderMatches = o =>
    myCandles()
        .filter(c => candleStock(c.id) >= o.qty && c.stars >= o.minStars && momentOf(o).fams.every(f => c.layers.some(l => l.fam === f)))
        .sort((a, b) => b.value - a.value);
export const candleOrderPay = (o, cid) => Math.round((candleOf(cid).value * o.qty * CANDLE_ORDERS.payMult * (1 + 0.06 * skill('hospitality'))) / 5) * 5;
export function deliverCandleOrder(oid, at) {
    const C = ensureCandles(),
        o = C.orders.find(x => x.id === oid),
        c = o && candleOrderMatches(o)[0];
    if (!c) return false;
    const pay = candleOrderPay(o, c.id);
    takeCandle(c.id, o.qty);
    C.orders = C.orders.filter(x => x !== o);
    income(pay, at);
    addXp(Math.round(60 + pay * 0.04), at);
    addFriendship(o.vid, 2);
    addRenom(RENOM.perfume || 1, 'perfume', at);
    state.stats.candleOrders = (state.stats.candleOrders || 0) + 1;
    sfx('level');
    buzz(20);
    if (at) burst(at, 'sparkle', 14);
    toast(`${VILLAGERS[o.vid].name} repart avec « ${c.name} »`, ['ui', 'senteurs']);
    changed('perfume');
    return true;
}
export function dismissCandleOrder(oid) {
    const C = ensureCandles();
    const n = C.orders.length;
    C.orders = C.orders.filter(x => x.id !== oid);
    return C.orders.length < n;
}
export const candleOrdersReady = () => (perfumeOpen() ? candleOrders().filter(o => candleOrderMatches(o).length).length : 0);

// ---------------- les ambiances ----------------
export const ambCount = () => (candles() ? Object.keys(candles().amb).length : 0);
export const ambTier = () => AMB_TIERS[(candles() && candles().tiers) || 0] || null;
export const ambTierReady = () => (perfumeOpen() && ambTier() && ambCount() >= ambTier().n ? 1 : 0);
export function claimAmbTier(at) {
    if (!ambTierReady()) return false;
    const C = ensureCandles(),
        T = ambTier();
    C.tiers++;
    earn(T.coins, at);
    if (T.rare) giveRare(pickRand(RARE), T.rare, at);
    if (T.ruban) state.prestige.rubans += T.ruban;
    sfx('level');
    if (at) burst(at, 'sparkle', 16);
    toast(T.ruban ? 'Les 12 ambiances sont trouvées : +1 ruban !' : `Ambiances : +${T.coins.toLocaleString('fr-FR')} pièces`, ['ui', 'senteurs']);
    changed('perfume');
    return true;
}

// ---------------- la lanterne ----------------
const lampFrom = (c, left) => ({
    cid: c.id,
    name: c.name,
    mould: c.mould,
    wax: c.wax,
    wick: c.wick,
    joints: c.joints,
    layers: c.layers.map(l => ({ fam: l.fam, col: l.col, name: l.name })),
    stars: c.stars,
    amb: c.amb,
    power: c.power,
    total: c.ms,
    left,
    since: now(),
    on: true,
    again: false,
    used: false,
});
export const plainCandles = () => PLAIN_CANDLES.filter(id => state.inventory[id] > 0);
// une bougie entamée se rallume avant d'en prendre une neuve
export const candleOpened = cid => (candles() && candles().open[cid]) || 0;
export const lampChoices = () => myCandles().filter(c => candleStock(c.id) > 0 || candleOpened(c.id) > 0);
function putAway() {
    const C = ensureCandles(),
        l = C.lamp;
    if (l && l.cid && C.made[l.cid]) {
        const left = lampLeft();
        if (left > 1000) C.open[l.cid] = Math.max(left, C.open[l.cid] || 0);
    }
    C.lamp = null;
}
export function lightCandle(cid, at) {
    const C = ensureCandles(),
        c = C.made[cid];
    if (!c || (candleStock(cid) < 1 && !candleOpened(cid))) return false;
    const again = C.lamp ? C.lamp.again : false;
    putAway();
    const rest = candleOpened(cid);
    if (rest) delete C.open[cid];
    else takeCandle(cid);
    C.lamp = lampFrom(c, rest || c.ms);
    C.lamp.again = again;
    // le bonus unique d'une bougie entamée a déjà servi
    C.lamp.used = !!rest;
    lit(at, c.name);
    return true;
}
export function lightPlain(id, at) {
    if (!PLAIN_CANDLES.includes(id) || !(state.inventory[id] > 0)) return false;
    putAway();
    state.inventory[id]--;
    const ms = PLAIN_HOURS * 3600000;
    ensureCandles().lamp = {
        item: id,
        name: ITEMS[id].name,
        mould: 'pilier',
        wax: 'abeille',
        wick: 'coton',
        joints: [],
        layers: [{ fam: null, col: PLAIN_COL[id], name: ITEMS[id].name }],
        stars: 0,
        amb: null,
        power: 1,
        total: ms,
        left: ms,
        since: now(),
        on: true,
        again: false,
    };
    lit(at, ITEMS[id].name);
    return true;
}
function lit(at, name) {
    state.stats.candlesLit = (state.stats.candlesLit || 0) + 1;
    sfx('level');
    buzz(12);
    if (at) burst(at, 'sparkle', 10);
    toast(`« ${name} » brûle dans la lanterne du champ`, ['ui', 'senteurs']);
    changed('lantern');
}
export function lampSwitch(on) {
    const l = lamp();
    if (!l || l.on === on || (on && l.left <= 0)) return false;
    if (!on) l.left = lampLeft();
    l.since = now();
    l.on = on;
    sfx('click');
    changed('lantern');
    return true;
}
export function lampRemove() {
    if (!lamp()) return false;
    putAway();
    sfx('click');
    changed('lantern');
    return true;
}
export function lampAgain() {
    const l = lamp();
    if (!l || !l.cid) return false;
    l.again = !l.again;
    return true;
}
// la bougie finit ; « rallumer la même » en enchaîne une autre, sans perdre une minute
export function lampTick() {
    const C = candles(),
        l = C && C.lamp;
    if (!l || !l.on) return false;
    const t = now();
    let end = l.since + l.left;
    if (t < end) {
        const k = layerAt(l, end - t);
        if (l.k === k) return false;
        l.k = k;
        return true;
    }
    const c = l.cid && C.made[l.cid];
    while (l.again && c && candleStock(l.cid) > 0 && t >= end) {
        takeCandle(l.cid);
        C.lamp = { ...lampFrom(c, c.ms), since: end, again: true };
        end += c.ms;
        if (t < end) return true;
    }
    C.lamp = null;
    toast(`« ${l.name} » a fini de brûler`, ['ui', 'senteurs']);
    changed('lantern');
    return true;
}

// ---------------- le temps ----------------
export function candleTick() {
    if (!perfumeOpen()) return false;
    const C = ensureCandles(),
        t = now();
    let ch = lampTick();
    for (const m of C.moulds) {
        if (!m) continue;
        const ph = pourPhase(m, t) || (mouldReady(m, t) ? 'ready' : 'set');
        if (m.ph !== ph) {
            m.ph = ph;
            ch = true;
        }
    }
    if (!C.nextOrder) C.nextOrder = t + 45000;
    if (C.orders.length < CANDLE_ORDERS.max && t >= C.nextOrder) {
        C.orders.push(makeOrder(t));
        C.nextOrder = t + CANDLE_ORDERS.every * 1000;
        ch = true;
    }
    return ch;
}
export function candleOffline(elapsed) {
    if (!perfumeOpen() || !candles()) return 0;
    const t = now();
    return ensureCandles().moulds.filter(m => mouldReady(m, t) && !mouldReady(m, t - elapsed * 1000)).length;
}
export const candleBadge = () => mouldsReady() + mouldsToPour() + candleOrdersReady() + ambTierReady();
