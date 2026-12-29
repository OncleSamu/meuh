// Les reines du rucher : le couronnement, les vœux, le règne, la succession et l'arbre de famille.
// state.reines = { reign: { rucher: reine }, offer: { rucher: [reines] }, birth: { rucher: { list } },
//   given: { ferme voisine: reine offerte }, pots: [pots de reines], nucs: [reines en ruchette], tree: [reines à la retraite], gift: { rucher: true }, seq, milo }
// une reine : { id, name, tr, gen, mom, dad, days, day, n, kinds, voeux: [{ id, n, got, kind }], swapped }
import { state, lvOk } from '../core/state.js';
import { today, now } from '../core/clock.js';
import { fmt } from '../core/format.js';
import { toast, sfx, buzz, burst } from '../core/bus.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { HONEYS } from '../data/honey.js';
import { HONEY_MAX } from '../data/farm.js';
import { APIARY_RUN } from '../data/apiary.js';
import { IMPREVUS, IMPREVU_DAYS, REINES, REINE_COMMON, REINE_FX, REINE_LANDS, REINE_NAMES, REINE_RARE, REINE_TRAITS, VOEUX, VOEU_TIERS } from '../data/reines.js';
import { VILLAGERS } from '../data/village.js';
import { earn } from './player.js';
import { villagerHere } from './home.js';
import { fait } from './faits.js';
import { tip } from './tips.js';
import { reineHas, reineOf, reinesOpen } from './reinefx.js';

const pick = l => l[Math.floor(Math.random() * l.length)];
const dayKey = () => {
    const d = today();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};

// les ruches d'un rucher ; à la ferme, celles du champ et celles du pré
const fieldHives = () => state.grid.filter(p => p.deco === 'hive' && p.isUnlocked).length;
const penHives = () => state.animals.filter(a => a.type === 'bees').length;
export const rucherHives = land => (land === 'farm' ? fieldHives() + penHives() : (state.apiary && state.apiary[land] && state.apiary[land].hives) || 0);
// les ruchers installés, ou qui ont déjà une reine
export const ruchers = () => Object.keys(REINE_LANDS).filter(l => rucherHives(l) > 0 || reineOf(l));

export function ensureReines() {
    let R = state.reines;
    if (!R || typeof R !== 'object') {
        // une ferme d'avant les reines : chaque rucher déjà installé recevra un trait rare parmi ses trois premières reines
        R = state.reines = {};
        if (state.level >= REINES.lvl) R.gift = Object.fromEntries(ruchersSaved().map(l => [l, true]));
    }
    for (const k of ['reign', 'offer', 'birth', 'gift', 'given']) if (!R[k] || typeof R[k] !== 'object') R[k] = {};
    for (const k of ['nucs', 'tree', 'pots']) if (!Array.isArray(R[k])) R[k] = [];
    R.seq = R.seq || 0;
    // l'essai du 29 décembre : un seul vœu gardé, et des sœurs à placer à la main
    for (const q of Object.values(R.reign)) {
        if (q.voeu) q.voeux = [q.voeu];
        delete q.voeu;
        q.voeux = q.voeux || [];
    }
    for (const l of Object.keys(R.birth))
        if (R.birth[l].crowned) {
            settle(R.birth[l].list);
            delete R.birth[l];
        }
    return R;
}
const ruchersSaved = () => Object.keys(REINE_LANDS).filter(l => rucherHives(l) > 0);

// ---------------- naître ----------------
const everyone = () => {
    const R = ensureReines();
    return [...Object.values(R.reign), ...Object.values(R.offer).flat(), ...Object.values(R.birth).flatMap(b => b.list), ...R.nucs, ...R.tree, ...Object.values(R.given)].filter(Boolean);
};
export function newReineName() {
    const used = new Set(everyone().map(q => q.name.split(' ')[0]));
    const free = REINE_NAMES.filter(n => !used.has(n));
    if (free.length) return pick(free);
    // tous les noms ont déjà servi : « Clémence II »
    const n = pick(REINE_NAMES);
    const again = everyone().filter(q => q.name.split(' ')[0] === n).length + 1;
    const roman = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let k = again,
        s = '';
    for (const [v, r] of roman) for (; k >= v; k -= v) s += r;
    return `${n} ${s}`;
}
export const newReine = (tr, more = {}) => ({ id: ++ensureReines().seq, name: '', tr, gen: 1, mom: null, dad: null, days: 0, day: 0, n: 0, kinds: {}, voeux: [], ...more });
const named = q => ((q.name = newReineName()), q);
const without = (l, no) => l.filter(t => !no.includes(t));

// Sobre et Rustique ne servent que dans leur contrée
export const commonAt = land => REINE_COMMON.filter(t => !REINE_TRAITS[t].lands || REINE_TRAITS[t].lands.includes(land));

// les trois reines proposées à un rucher qui n'en a pas
export function reineOffer(land) {
    const R = ensureReines();
    if (!reinesOpen() || R.reign[land] || !(rucherHives(land) > 0)) return null;
    if (!R.offer[land]) {
        const l = (R.offer[land] = []);
        const rareAt = R.gift[land] ? Math.floor(Math.random() * REINES.choices) : -1;
        const seen = new Set();
        const known = commonAt(land);
        while (l.length < REINES.choices) {
            const a = pick(known);
            const b = l.length === rareAt ? pick(REINE_RARE) : pick(without(known, [a]));
            const key = [a, b].sort().join();
            if (seen.has(key)) continue;
            seen.add(key);
            l.push(named(newReine([a, b])));
        }
    }
    return R.offer[land];
}

// father : un autre rucher, ou 'wild' ; keep : le trait que la mère transmet à coup sûr (vœu audacieux)
// land : son rucher ; un trait venu de la nature sert toujours là où elle naît
function daughter(mom, father, keep, land) {
    const common = commonAt(land);
    const tr = [];
    const add = t => t && !tr.includes(t) && tr.push(t);
    add(keep && mom.tr.includes(keep) ? keep : pick(mom.tr));
    if (mom.tr.includes('lignee')) add(pick(without(mom.tr, tr)));
    const dad = father !== 'wild' ? reineOf(father) : null;
    const rare = Math.random() < (dad ? REINES.rareOwn : REINES.rareWild);
    const from = rare ? without(REINE_RARE, tr) : dad ? without(dad.tr, tr) : [];
    add(pick(from.length ? from : without(common, tr)));
    const gen = mom.gen + 1;
    if (gen >= REINES.gen3 && tr.length < 3) {
        const rest = without([...new Set([...mom.tr, ...(dad ? dad.tr : [])])], tr);
        add(pick(rest.length ? rest : without(common, tr)));
    }
    return newReine(tr, { gen, mom: mom.id, dad: dad ? dad.id : null });
}

// ---------------- les vœux : un simple, un corsé, un audacieux, tous les trois en même temps ----------------
export const landKinds = land => Object.keys(HONEYS).filter(k => (HONEYS[k].land || 'farm') === land && lvOk(ITEMS[HONEYS[k].flower]) && (land !== 'farm' || ITEMS[HONEYS[k].flower].type === 'crop'));
const canRipen = (land, q) => !q.tr.includes('gourmande') && (land !== 'farm' || fieldHives() > 0);
function voeuOk(id, land, q) {
    const V = VOEUX[id],
        kinds = landKinds(land);
    if (V.ripe && !canRipen(land, q) && V.ev !== 'full') return false;
    if (V.ev === 'full' && land === 'farm' && !fieldHives()) return false;
    if (V.flower && !kinds.length) return false;
    if (V.fresh && !kinds.some(k => !(state.stats.honeyKinds || {})[k])) return false;
    return !(V.ev === 'variety' && kinds.length < 2);
}
function makeVoeu(id, land) {
    const V = VOEUX[id],
        kinds = landKinds(land),
        got = state.stats.honeyKinds || {};
    // un grand rucher remplit plus de pots : la cible suit sa réserve
    const room = land === 'farm' ? rucherHives(land) * HONEY_MAX : rucherHives(land) * APIARY_RUN.cap;
    let n = V.scale ? Math.round((V.n * Math.max(1, Math.min(3, room / 24))) / 5) * 5 : V.n;
    if (V.ev === 'variety') n = Math.min(n, kinds.length);
    const w = { id, n, got: 0 };
    if (V.ev === 'kind') w.kind = pick(kinds.filter(k => (V.fresh ? !got[k] : true)));
    return w;
}
function rollVoeux(q, land) {
    // un vœu déjà exaucé reste à la reine quand elle change de rucher
    q.voeux = q.voeux.filter(voeuDone);
    for (const t of [0, 1, 2]) {
        if (q.voeux.some(w => voeuTier(w) === t)) continue;
        // deux vœux de même nature ne se proposent pas ensemble
        const l = Object.keys(VOEUX).filter(id => VOEUX[id].t === t && voeuOk(id, land, q) && !q.voeux.some(w => VOEUX[w.id].ev === VOEUX[id].ev));
        if (l.length) q.voeux.push(makeVoeu(pick(l), land));
    }
    q.voeux.sort((a, b) => voeuTier(a) - voeuTier(b));
}
export const voeuTier = w => VOEUX[w.id].t;
export const voeuText = w => VOEUX[w.id].text.replace('{n}', fmt(w.n)).replace('{miel}', w.kind ? HONEYS[w.kind].name.toLowerCase() : '');
export const voeuDone = w => !!w && w.got >= w.n;
export const voeuCoins = () => Math.round((600 + state.level * state.level * 8) / 10) * 10;
export const voeuGain = w => (voeuTier(w) === 0 ? `${fmt(voeuCoins())} pièces et ${VOEU_TIERS[0].wax} cires` : VOEU_TIERS[voeuTier(w)].gain);
function advance(q, w, by, set) {
    if (voeuDone(w)) return;
    w.got = Math.min(w.n, set === undefined ? w.got + by : set);
    if (!voeuDone(w)) return;
    if (voeuTier(w) === 0) {
        earn(voeuCoins());
        state.inventory.wax = (state.inventory.wax || 0) + VOEU_TIERS[0].wax;
    }
    sfx('level');
    toast(`Un vœu de ${q.name} est exaucé : ${voeuGain(w).replace(/^./, c => c.toLowerCase())}`, reineArt(q));
}
const eachVoeu = (ev, fn) => {
    if (!reinesOpen() || !state.reines) return;
    for (const land of Object.keys(state.reines.reign)) {
        const q = reineOf(land);
        if (q) for (const w of q.voeux) if (VOEUX[w.id].ev === ev) fn(q, w);
    }
};

// ---------------- le règne ----------------
export function crownReine(land, id, at) {
    const R = ensureReines(),
        old = R.reign[land],
        birth = R.birth[land];
    const pool = [...(old ? (birth ? birth.list : []) : reineOffer(land) || []), ...(!old || birth ? R.nucs : [])];
    const q = pool.find(x => x.id === +id);
    if (!q || !reinesOpen()) return false;
    if (old) retire(old, land);
    R.nucs = R.nucs.filter(x => x !== q);
    if (birth) {
        delete R.birth[land];
        settle(birth.list.filter(x => x !== q));
    }
    delete R.offer[land];
    delete R.gift[land];
    Object.assign(q, { days: 0, day: 0, n: 0, kinds: {}, voeux: [], at: now() });
    delete q.swapped;
    delete q.ev;
    q.evDay = IMPREVU_DAYS[0] + Math.floor(Math.random() * (IMPREVU_DAYS[1] - IMPREVU_DAYS[0] + 1));
    R.reign[land] = q;
    rollVoeux(q, land);
    sfx('level');
    buzz(25);
    if (at) burst(at, 'sparkle', 18);
    toast(`${q.name} règne ${REINE_LANDS[land].at}`, reineArt(q));
    tip('reines');
    return true;
}
// ses sœurs prennent les ruchettes libres, les traits rares d'abord ; les autres s'envolent
function settle(list) {
    const R = state.reines;
    const rare = q => (q.tr.some(t => REINE_TRAITS[t] && REINE_TRAITS[t].r) ? 1 : 0);
    const stay = list
        .slice()
        .sort((a, b) => rare(b) - rare(a))
        .slice(0, Math.max(0, REINES.nucs - R.nucs.length));
    R.nucs.push(...stay);
    return stay;
}
function retire(q, land) {
    const R = ensureReines();
    const best = bestHoney(q),
        wishes = q.voeux.filter(voeuDone).length;
    // le pot de la reine : à la fin d'un règne entier
    if (q.days >= REINES.days) R.pots.push({ id: q.id, name: q.name, best, land, gen: q.gen, w: wishes });
    R.tree.push({ id: q.id, name: q.name, tr: q.tr, gen: q.gen, mom: q.mom, dad: q.dad, land, n: q.n, best, wishes, end: now() });
    // l'arbre garde les dernières reines, et celles qui avaient un trait rare le plus longtemps possible
    while (R.tree.length > REINES.treeMax) {
        const k = R.tree.findIndex(x => !x.tr.some(t => REINE_TRAITS[t] && REINE_TRAITS[t].r));
        R.tree.splice(Math.max(0, k), 1);
    }
}
// son meilleur miel : le plus précieux des miels de fleurs, ou null
export const bestHoney = q =>
    Object.keys(q.kinds)
        .filter(k => HONEYS[k])
        .sort((a, b) => HONEYS[b].mult - HONEYS[a].mult || q.kinds[b] - q.kinds[a])[0] || null;

const some = x => Math.floor(x + Math.random());
// appelé par takePots (honey.js) à chaque récolte
export function reineHarvest(land, { pots, ranks, n, full }) {
    const q = reineOf(land);
    if (!(n > 0)) return;
    fait('rucher');
    if (!q) return;
    if (reineHas(land, 'batisseuse')) state.inventory.wax = (state.inventory.wax || 0) + some(n / REINE_FX.wax);
    if (full && reineHas(land, 'royale')) state.inventory.royalJelly = (state.inventory.royalJelly || 0) + some(n / REINE_FX.jelly);
    if (q.day !== dayKey()) {
        q.day = dayKey();
        q.days++;
        // un imprévu par règne (evDay : 0 une fois arrivé ; une reine d'avant la 1.291 n'en a pas encore)
        if (q.evDay === undefined) q.evDay = IMPREVU_DAYS[1];
        if (q.evDay && q.days >= q.evDay && q.days < REINES.days) startImprevu(q, land);
        if (q.days === REINES.days) toast(`${q.name} a fini son règne : ses filles peuvent naître`, reineArt(q));
    }
    q.n += n;
    for (const [k, c] of Object.entries(pots)) q.kinds[k] = (q.kinds[k] || 0) + c;
    for (const w of q.voeux) if (!voeuDone(w)) harvestWish(q, w, { pots, ranks, n, full });
}
function startImprevu(q, land) {
    const R = state.reines,
        l = Object.keys(IMPREVUS).filter(id => id !== R.evLast && (id !== 'floraison' || land !== 'farm' || fieldHives()));
    q.ev = { id: (R.evLast = pick(l)), vid: pick(Object.keys(VILLAGERS).filter(villagerHere)) };
    q.evDay = 0;
    toast(`${IMPREVUS[q.ev.id].title} : répondez depuis le rucher`, ['ui', 'rv_' + q.ev.id]);
}
function harvestWish(q, w, { pots, ranks, n, full }) {
    const flowers = n - (pots.all || 0);
    const ev = VOEUX[w.id].ev;
    if (ev === 'pots') advance(q, w, n);
    else if (ev === 'silver') advance(q, w, ranks[1] + ranks[2] + ranks[3] + ranks[4]);
    else if (ev === 'gold') advance(q, w, ranks[2] + ranks[3] + ranks[4]);
    else if (ev === 'flower') advance(q, w, flowers);
    else if (ev === 'full') advance(q, w, full);
    else if (ev === 'kind') advance(q, w, pots[w.kind] || 0);
    else if (ev === 'streak') advance(q, w, 0, pots.all ? 0 : w.got + flowers);
    else if (ev === 'variety') {
        w.l = [...new Set([...(w.l || []), ...Object.keys(pots).filter(k => k !== 'all')])];
        advance(q, w, 0, w.l.length);
    }
}

// ---------------- offrir et livrer ----------------
export const isHoneyGood = id => id === 'honey' || !!(RECIPES[id] && RECIPES[id].ing.honey);
// l'amitié en plus quand une reine Douce règne quelque part
export const reineFriend = ids => (ids.some(isHoneyGood) && Object.keys(REINE_LANDS).some(l => reineHas(l, 'douce')) ? 1 : 0);
export function reineGift(vid, id) {
    if (!isHoneyGood(id)) return;
    eachVoeu('gift', (q, w) => {
        w.l = [...new Set([...(w.l || []), vid])];
        advance(q, w, 0, w.l.length);
    });
}
export function reineDeliver(items) {
    const n = items.filter(x => isHoneyGood(x.id)).reduce((a, x) => a + (x.qty || 1), 0);
    if (n) eachVoeu('deliver', (q, w) => advance(q, w, n));
}

// ---------------- échanger deux reines ----------------
export const reineSwapsOf = land => {
    const q = reineOf(land),
        R = ensureReines();
    if (!q || q.swapped || R.birth[land]) return [];
    return Object.keys(REINE_LANDS).filter(l => l !== land && rucherHives(l) > 0 && reineOf(l) && !reineOf(l).swapped && !R.birth[l]);
};
export function swapReines(a, b, at) {
    if (!reineSwapsOf(a).includes(b)) return false;
    const R = ensureReines(),
        qa = R.reign[a],
        qb = R.reign[b];
    R.reign[a] = qb;
    R.reign[b] = qa;
    for (const [q, land] of [
        [qb, a],
        [qa, b],
    ]) {
        q.swapped = true;
        rollVoeux(q, land);
    }
    sfx('buy');
    buzz(15);
    if (at) burst(at, 'sparkle', 12);
    toast(`${qb.name} règne ${REINE_LANDS[a].at}, ${qa.name} ${REINE_LANDS[b].at}`, reineArt(qb));
    return true;
}

// ---------------- la succession ----------------
export const reineReady = land => {
    const q = reineOf(land);
    return !!q && q.days >= REINES.days && !ensureReines().birth[land];
};
export const reineFathers = land => ['wild', ...Object.keys(REINE_LANDS).filter(l => l !== land && reineOf(l))];
const granted = (q, t) => q.voeux.some(w => voeuTier(w) === t && voeuDone(w));
export const reineDaughters = q => REINES.daughters + (q.tr.includes('feconde') ? 1 : 0) + (granted(q, 1) ? 1 : 0);
export const reineKeeps = q => granted(q, 2);
export function birthReines(land, father, keep, at) {
    if (!reineReady(land) || !reineFathers(land).includes(father)) return false;
    const R = ensureReines(),
        q = reineOf(land),
        list = [],
        seen = new Set();
    for (let tries = 0; list.length < reineDaughters(q); tries++) {
        const d = daughter(q, father, reineKeeps(q) ? keep : null, land);
        const key = d.tr.slice().sort().join();
        if (seen.has(key) && tries < 40) continue;
        seen.add(key);
        list.push(d);
    }
    R.birth[land] = { list: [] };
    // les noms se tirent une fois la portée connue, pour qu'aucune sœur ne porte le même
    for (const d of list) R.birth[land].list.push(named(d));
    sfx('level');
    buzz(20);
    if (at) burst(at, 'sparkle', 16);
    return true;
}
export function freeNuc(id) {
    const R = ensureReines(),
        q = R.nucs.find(x => x.id === +id);
    if (!q) return false;
    R.nucs = R.nucs.filter(x => x !== q);
    sfx('pop');
    toast(`${q.name} s’envole avec son essaim`, reineArt(q));
    return true;
}

// ---------------- pour l'interface ----------------
export const reineArt = q => ['ui', 'reine_' + q.tr.join('_')];
export const reineById = id => everyone().find(q => q.id === +id) || null;
export function renameReine(id, name) {
    const q = reineById(id),
        n = String(name || '')
            .trim()
            .slice(0, 18);
    if (!q || !n) return false;
    q.name = n;
    sfx('pop');
    return true;
}
export function toggleMiloRipe() {
    const R = ensureReines();
    R.milo = !R.milo;
    return true;
}
// ce qui attend le joueur dans un rucher : 'offer' (choisir une reine), 'heir' (la succession), 'ev' (un imprévu), ou null
export function reineTodo(land) {
    if (!reinesOpen()) return null;
    const R = ensureReines(),
        q = R.reign[land];
    if (!q) return rucherHives(land) > 0 ? 'offer' : null;
    return R.birth[land] || reineReady(land) ? 'heir' : q.ev ? 'ev' : null;
}
