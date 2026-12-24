// Beuh : les règles du jeu caché sous l'auberge. Tout tient dans state.beuh ; rien ne touche aux pièces ni au stock de la ferme.
import { state } from '../core/state.js';
import { now } from '../core/clock.js';
import { toast, sfx, emit, squish, shake } from '../core/bus.js';
import { fmt } from '../core/format.js';
import { projectDone } from './story.js';
import {
    BEUH,
    beuhNeed,
    beuhCap,
    beuhHide,
    beuhSafe,
    beuhMixer,
    STRAINS,
    DRUGS,
    BASES,
    ZONES,
    RIVAL,
    EFFECTS,
    INGREDIENTS,
    FX_MAX,
    MIX_NAMES,
    CLIENTS,
    FACADES,
    WASH_CUT,
    UPS,
    CREW,
    DEALER,
    GOALS,
} from '../data/beuh.js';

const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const byClient = Object.fromEntries(CLIENTS.map(c => [c.id, c]));
const fill = (o, def) => {
    for (const k of Object.keys(def)) if (o[k] === undefined || o[k] === null) o[k] = def[k];
    return o;
};
const num = (v, d = 0) => (Number.isFinite(v) && v >= 0 ? v : d);

// ---------------- la partie ----------------
export const newBeuh = () => ({
    found: true, // la trappe a été trouvée
    adult: false, // l'écran de la première descente a été accepté
    t: now(),
    rep: 1,
    xp: 0,
    cash: BEUH.cash,
    clean: 0,
    pots: Array.from({ length: BEUH.basePots }, () => null), // { id, p (0 à 1), wet (secondes) }
    strain: 'verte', // la graine en main
    fresh: {}, // coupée, pas encore sèche
    drying: [], // { id, n, left }
    crates: [], // les caisses sur les tables : { id, n, left }
    stock: {}, // prêt à vendre : une variété ou un mélange
    mixes: [], // { id, base, ings, fx, name, made }
    mixing: null, // { id, n, left }
    draft: { base: 'verte', ings: [] },
    offers: [], // { id, c, key, n, unit, ask, tries, left }
    offerIn: 5,
    fid: {},
    ctrl: 0, // la part de la Gare, en %
    port: 0, // et celle du Port
    heat: 0,
    raid: 0, // secondes avant la descente, 0 si aucune
    patrol: 0, // secondes de patrouille restantes
    patrolIn: 300,
    patrolZone: 'gare',
    rival: 0, // secondes pendant lesquelles la Sardine casse les prix
    rivalIn: 240,
    rivalHit: false, // on a livré au Port pendant ce temps
    bribeIn: 0,
    facades: {}, // { id: { in, out } }
    ups: {},
    crew: {}, // { id: { on } }
    dealer: { key: null, left: DEALER.every, got: 0 },
    goal: 0,
    uid: 1,
    stats: { planted: 0, cut: 0, dried: 0, sold: 0, earned: 0, nego: 0, mixed: 0, washed: 0, raids: 0, seized: 0, best: 0, crates: 0, port: 0, rival: 0 },
});
const B = () => state.beuh;
export const beuhFound = () => !!(state.beuh && state.beuh.found);
export const beuhOpen = () => beuhFound() || state.level >= BEUH.lvl;

// une partie relue : les champs manquants reviennent, une valeur abîmée ne casse ni Beuh ni la ferme
export function ensureBeuh() {
    if (!state.beuh || typeof state.beuh !== 'object' || Array.isArray(state.beuh)) {
        if (state.beuh) state.beuh = null;
        return null;
    }
    const b = fill(state.beuh, newBeuh());
    b.rep = Math.max(1, Math.min(BEUH.maxRep, Math.floor(num(b.rep, 1)) || 1));
    for (const k of ['xp', 'cash', 'clean', 'heat', 'ctrl', 'port', 'rival', 'rivalIn', 'raid', 'patrol', 'patrolIn', 'bribeIn', 'offerIn', 'goal'])
        b[k] = num(b[k]);
    b.heat = Math.min(100, b.heat);
    b.ctrl = Math.min(100, b.ctrl);
    b.port = Math.min(100, b.port);
    if (!ZONES[b.patrolZone]) b.patrolZone = 'gare';
    b.crates = (Array.isArray(b.crates) ? b.crates : [])
        .filter(d => d && DRUGS[d.id] && d.n > 0)
        .map(d => ({ id: d.id, n: Math.floor(d.n), left: num(d.left) }));
    if (!STRAINS[b.strain]) b.strain = 'verte';
    b.pots = (Array.isArray(b.pots) ? b.pots : [])
        .slice(0, BEUH.maxPots)
        .map(p => (p && STRAINS[p.id] ? { id: p.id, p: Math.min(1, num(p.p)), wet: num(p.wet) } : null));
    while (b.pots.length < BEUH.basePots) b.pots.push(null);
    for (const k of ['fresh', 'stock', 'facades', 'ups', 'crew', 'fid', 'stats', 'dealer', 'draft'])
        if (typeof b[k] !== 'object' || Array.isArray(b[k])) b[k] = newBeuh()[k];
    fill(b.stats, newBeuh().stats);
    fill(b.dealer, newBeuh().dealer);
    for (const k of Object.keys(b.ups)) b.ups[k] = UPS[k] ? Math.min(UPS[k].costs.length, Math.floor(num(b.ups[k]))) : 0;
    b.mixes = (Array.isArray(b.mixes) ? b.mixes : []).filter(m => m && BASES[m.base] && Array.isArray(m.ings) && m.ings.every(i => INGREDIENTS[i]));
    for (const m of b.mixes) m.fx = mixEffects(m.base, m.ings);
    b.drying = (Array.isArray(b.drying) ? b.drying : []).filter(d => d && STRAINS[d.id] && d.n > 0);
    if (b.mixing && !mixOf(b.mixing.id)) b.mixing = null;
    for (const k of Object.keys(b.stock)) if (!product(k) || !(b.stock[k] > 0)) delete b.stock[k];
    for (const k of Object.keys(b.fresh)) if (!STRAINS[k] || !(b.fresh[k] > 0)) delete b.fresh[k];
    b.offers = (Array.isArray(b.offers) ? b.offers : []).filter(o => o && byClient[o.c] && product(o.key));
    if (!BASES[b.draft.base]) b.draft.base = 'verte';
    b.draft.ings = (Array.isArray(b.draft.ings) ? b.draft.ings : []).filter(i => INGREDIENTS[i]).slice(0, BEUH.mixMax);
    if (!Number.isFinite(b.t) || b.t > now()) b.t = now();
    return b;
}

// ---------------- la trappe ----------------
let knocks = 0,
    knockAt = 0;
// un appui sur l'auberge ; renvoie le nombre de coups, et 4 quand la trappe s'ouvre
export function beuhKnock() {
    if (beuhFound() || state.level < BEUH.lvl || !projectDone('inn')) return 0;
    const t = now();
    knocks = t - knockAt < BEUH.knockGap ? knocks + 1 : 1;
    knockAt = t;
    if (knocks === 2) {
        sfx('error');
        toast('Toc, toc. On a répondu sous le plancher.', ['building', 'inn']);
    } else if (knocks === 3) {
        sfx('pop');
        toast('Une lueur violette passe entre les tonneaux.', ['building', 'inn']);
    } else if (knocks >= BEUH.knocks) {
        knocks = 0;
        state.beuh = newBeuh();
        sfx('level');
        return BEUH.knocks;
    }
    return knocks;
}
export function beuhAccept() {
    B().adult = true;
    B().t = now();
}

// ---------------- la réputation ----------------
export const beuhXpNeed = () => beuhNeed(B().rep);
export const beuhMaxed = () => B().rep >= BEUH.maxRep;
function gainRep(n) {
    const b = B();
    b.xp += Math.max(1, Math.round(n));
    let up = false;
    while (b.rep < BEUH.maxRep && b.xp >= beuhNeed(b.rep)) {
        b.xp -= beuhNeed(b.rep);
        b.rep++;
        up = true;
    }
    if (b.rep >= BEUH.maxRep) b.xp = Math.min(b.xp, beuhNeed(b.rep));
    if (up)
        emit('celebrate', {
            icon: ['ui', 'star'],
            num: b.rep,
            title: `Réputation ${b.rep}`,
            sub: b.rep >= BEUH.maxRep ? 'De la Gare au Port, tout le monde connaît votre nom.' : 'On parle de vous dans le quartier.',
            lines: beuhUnlocks(b.rep).map(u => [u.icon, u.name]),
        });
}
export function beuhUnlocks(r) {
    const at = (map, f) =>
        Object.values(map)
            .filter(x => x.rep === r)
            .map(f);
    return [
        ...at(STRAINS, s => ({ icon: s.icon, name: `Graines : ${s.name.toLowerCase()}` })),
        ...at(DRUGS, d => ({ icon: d.icon, name: `Caisses ${d.of}` })),
        ...(r === BEUH.portRep ? [{ icon: ['building', ZONES.port.art], name: 'Quartier : le Port, une fois la Gare tenue' }] : []),
        ...at(INGREDIENTS, i => ({ icon: ['item', i.id], name: `Ingrédient : ${i.name.toLowerCase()}` })),
        ...at(FACADES, f => ({ icon: f.icon, name: `Façade : ${f.name.toLowerCase()}` })),
        ...at(CREW, c => ({ icon: ['villager', c.look], name: `${c.name}, ${c.job.toLowerCase()}` })),
        ...(r > 1 ? at(CLIENTS, c => ({ icon: ['villager', c.look], name: `Client : ${c.name}` })) : []),
    ];
}

// ---------------- l'argent ----------------
function pay(n, at, clean = false) {
    const b = B(),
        k = clean ? 'clean' : 'cash';
    if (b[k] < n) {
        sfx('error');
        shake(at);
        toast(`Il manque ${fmt(Math.ceil(n - b[k]))} ${clean ? 'en argent propre' : 'en liquide'}`, ['ui', clean ? 'bhCoffre' : 'bhCash']);
        return false;
    }
    b[k] -= n;
    return true;
}
function earn(n) {
    const b = B();
    b.cash += n;
    b.stats.earned += n;
}

// ---------------- les produits ----------------
const mixOf = id => state.beuh.mixes.find(m => m.id === id);
export function mixEffects(base, ings) {
    let fx = [BASES[base].fx];
    for (const i of ings) {
        const g = INGREDIENTS[i];
        fx = fx.map(f => g.turn[f] || f);
        fx.push(g.add);
        fx = [...new Set(fx)];
    }
    // au-delà de quatre, les plus faibles s'effacent
    while (fx.length > FX_MAX)
        fx.splice(
            fx.reduce((m, f, i) => (EFFECTS[f].k < EFFECTS[fx[m]].k ? i : m), 0),
            1,
        );
    return fx;
}
export const mixValue = (base, fx) => Math.round(BASES[base].price * (1 + fx.reduce((s, f) => s + EFFECTS[f].k, 0)));
// une variété ou un mélange, vu de la même façon partout
export function product(key) {
    const s = BASES[key];
    if (s) return { key, name: s.name, icon: s.icon, base: key, fx: [s.fx], price: s.price, mix: false };
    const m = mixOf(key);
    return m ? { key, name: m.name, icon: BASES[m.base].icon, base: m.base, fx: m.fx, price: mixValue(m.base, m.fx), mix: true } : null;
}
export const beuhStock = key => B().stock[key] || 0;
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
export const beuhUsed = () => sum(B().stock);
export const upLvl = id => (state.beuh && state.beuh.ups[id]) || 0;
export const beuhRoom = () => Math.max(0, beuhCap(upLvl('planque')) - beuhUsed());
export const beuhCapNow = () => beuhCap(upLvl('planque'));
function addStock(key, n) {
    B().stock[key] = beuhStock(key) + n;
}
function takeStock(key, n) {
    const b = B();
    b.stock[key] -= n;
    if (b.stock[key] <= 0) delete b.stock[key];
}

// ---------------- la cave ----------------
export const potReady = p => !!p && p.p >= 1;
export const potThirsty = p => !!p && p.p < 1 && p.wet <= 0;
const growRate = id => (1 + upLvl('lampes') * 0.15) / STRAINS[id].grow;
// temps restant s'il est arrosé jusqu'au bout
export const potLeft = p => (p.p >= 1 ? 0 : (1 - p.p) / (growRate(p.id) * (p.wet > 0 ? 1 : BEUH.dryRate)));
export const beuhReady = () => B().pots.filter(potReady).length;
export const beuhThirsty = () => B().pots.filter(potThirsty).length;

export function beuhPickStrain(id) {
    if (B().rep >= STRAINS[id].rep) B().strain = id;
}
// sans un sou, Dédé avance une graine de verte : on ne reste jamais bloqué
export const seedCost = id => (id === 'verte' && B().cash < STRAINS.verte.seed ? 0 : STRAINS[id].seed);
export function beuhPlant(i, at, quiet) {
    const b = B(),
        s = STRAINS[b.strain];
    if (b.pots[i] !== null) return false;
    const cost = seedCost(s.id);
    if (quiet && (b.cash < cost || !cost)) return false;
    if (!pay(cost, at)) return false;
    b.pots[i] = { id: s.id, p: 0, wet: 0 };
    b.stats.planted++;
    if (!quiet) {
        sfx('plant');
        squish(at);
    }
    return true;
}
export function beuhPlantAll(at) {
    const b = B();
    let n = 0;
    b.pots.forEach((p, i) => {
        if (!p && beuhPlant(i, at, n > 0)) n++;
    });
    if (n) sfx('plant');
    return n;
}
export function beuhWater(i, at) {
    const p = B().pots[i];
    if (!p || potReady(p)) return false;
    p.wet = BEUH.wetFor;
    sfx('water');
    squish(at);
    return true;
}
export function beuhWaterAll() {
    let n = 0;
    for (const p of B().pots)
        if (p && !potReady(p) && p.wet < BEUH.wetFor * 0.5) {
            p.wet = BEUH.wetFor;
            n++;
        }
    if (n) sfx('water');
    return n;
}
export function beuhCut(i, at, quiet) {
    const b = B(),
        p = b.pots[i];
    if (!potReady(p)) return 0;
    const n = randInt(...STRAINS[p.id].yield);
    b.fresh[p.id] = (b.fresh[p.id] || 0) + n;
    b.pots[i] = null;
    b.stats.cut++;
    gainRep(1 + STRAINS[p.id].price / 20);
    if (!quiet) sfx('harvest');
    emit('float', { at, parts: [`+${n}`, STRAINS[p.id].icon] });
    return n;
}
export function beuhCutAll() {
    let n = 0;
    B().pots.forEach((p, i) => (n += beuhCut(i, { anchor: `bh:${i}` }, true)));
    if (n) sfx('harvest');
    return n;
}
export const potCost = () => Math.round((45 * Math.pow(1.75, B().pots.length - BEUH.basePots)) / 5) * 5;
export function beuhBuyPot(at) {
    const b = B();
    if (b.pots.length >= BEUH.maxPots || !pay(potCost(), at)) return false;
    b.pots.push(null);
    sfx('buy');
    return true;
}
export const upCost = id => UPS[id].costs[upLvl(id)];
export function beuhUpgrade(id, at) {
    const c = upCost(id);
    if (!c || !pay(c, at)) return false;
    B().ups[id] = upLvl(id) + 1;
    sfx('buy');
    toast(UPS[id].text(upLvl(id)), UPS[id].icon);
    return true;
}

// ---------------- le séchoir ----------------
export const drySlots = () => 1 + upLvl('claies');
export function beuhDry(id) {
    const b = B();
    if (b.drying.length >= drySlots() || !b.fresh[id]) return false;
    const n = Math.min(BEUH.dryMax, b.fresh[id]);
    b.fresh[id] -= n;
    if (!b.fresh[id]) delete b.fresh[id];
    b.drying.push({ id, n, left: BEUH.dryTime });
    sfx('click');
    return true;
}
export function beuhDryAll() {
    let n = 0;
    const next = () => Object.keys(B().fresh).sort((x, y) => B().fresh[y] - B().fresh[x])[0];
    while (next() && beuhDry(next())) n++;
    return n;
}
export const dryDone = () => B().drying.filter(d => d.left <= 0).length;
export function beuhCollectDry(at) {
    const b = B();
    let n = 0,
        full = false;
    for (const d of b.drying) {
        if (d.left > 0) continue;
        const k = Math.min(d.n, beuhRoom());
        if (k < d.n) full = true;
        if (!k) continue;
        addStock(d.id, k);
        d.n -= k;
        n += k;
        b.stats.dried += k;
    }
    b.drying = b.drying.filter(d => d.n > 0);
    if (n) {
        sfx('harvest');
        emit('float', { at, parts: [`+${n}`, ['ui', 'bhVerte']] });
    }
    if (full) noRoom(at);
    return n;
}
function noRoom(at) {
    shake(at);
    sfx('error');
    toast('La planque est pleine : vendez, ou ajoutez des rayonnages', ['ui', 'bhPorte']);
}

// ---------------- les caisses ----------------
export const cratesOpen = () => B().rep >= DRUGS.hasch.rep;
export const crateSlots = () => 1 + upLvl('tables');
// plus on tient le Port, moins les caisses coûtent
export const crateCost = id => Math.round((DRUGS[id].cost * (1 - (BEUH.portCut * B().port) / 100)) / 10) * 10;
export const cratesDone = () => B().crates.filter(c => c.left <= 0).length;
export function crateOrder(id, at) {
    const b = B(),
        d = DRUGS[id];
    if (b.rep < d.rep || b.crates.length >= crateSlots() || !pay(crateCost(id), at)) return false;
    b.crates.push({ id, n: d.n, left: d.time });
    b.stats.crates++;
    sfx('machine');
    return true;
}
export function crateCollect(at) {
    const b = B(),
        got = [];
    let full = false;
    for (const c of b.crates) {
        if (c.left > 0) continue;
        const k = Math.min(c.n, beuhRoom());
        if (k < c.n) full = true;
        if (!k) continue;
        addStock(c.id, k);
        c.n -= k;
        got.push([c.id, k]);
        if (!c.n) gainRep(DRUGS[c.id].price / 8);
    }
    b.crates = b.crates.filter(c => c.n > 0);
    if (got.length) {
        sfx('harvest');
        for (const [id, k] of got) emit('float', { at, parts: [`+${k}`, DRUGS[id].icon] });
    }
    if (full) noRoom(at);
    return got.reduce((a, x) => a + x[1], 0);
}
// le docker range ce qui est trié et recommande la même chose, tant qu'il y a de la place et de l'argent
function dockerWork() {
    const b = B();
    let did = false;
    for (const c of [...b.crates]) {
        if (c.left > 0 || beuhRoom() < c.n) continue;
        addStock(c.id, c.n);
        gainRep(DRUGS[c.id].price / 8);
        b.crates = b.crates.filter(x => x !== c);
        did = true;
        const cost = crateCost(c.id);
        if (b.cash < cost) continue;
        b.cash -= cost;
        b.crates.push({ id: c.id, n: DRUGS[c.id].n, left: DRUGS[c.id].time });
        b.stats.crates++;
    }
    return did;
}

// ---------------- le labo ----------------
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export const knownMix = (base, ings) => B().mixes.find(m => m.base === base && same(m.ings, ings)) || null;
export const mixUnit = ings => ings.reduce((s, i) => s + INGREDIENTS[i].cost, 0);
export const mixBatch = (base = B().draft.base) => Math.min(beuhMixer(upLvl('melangeur')), beuhStock(base));
export function draftBase(id) {
    B().draft.base = id;
}
export function draftAdd(id) {
    const d = B().draft;
    if (d.ings.length < BEUH.mixMax && !d.ings.includes(id) && B().rep >= INGREDIENTS[id].rep) d.ings.push(id);
}
export function draftDrop(i) {
    B().draft.ings.splice(i, 1);
}
function autoName(base, ings) {
    let h = 7;
    for (const c of base + ings.join('+')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const used = new Set(B().mixes.map(m => m.name));
    if (base === 'violette' && same(ings, ['honey', 'islandChili'])) return 'La Meuhgique';
    for (let k = 0; k < 144; k++) {
        const v = (h + k * 7) >>> 0;
        const name = `${MIX_NAMES.a[1 + (v % (MIX_NAMES.a.length - 1))]} ${MIX_NAMES.b[Math.floor(v / 12) % MIX_NAMES.b.length]}`;
        if (!used.has(name)) return name;
    }
    return 'La Sans-nom';
}
export const baseMissing = id => (STRAINS[id] ? `Il manque de la ${STRAINS[id].name.toLowerCase()} séchée` : `Il n’y a plus ${DRUGS[id].of}`);
export function beuhMix(base, ings, at) {
    const b = B(),
        n = mixBatch(base);
    if (b.mixing || !ings.length) return false;
    if (!n) {
        shake(at);
        sfx('error');
        toast(baseMissing(base), BASES[base].icon);
        return false;
    }
    if (!pay(mixUnit(ings) * n, at)) return false;
    takeStock(base, n);
    let m = knownMix(base, ings),
        fresh = false;
    if (!m) {
        fresh = true;
        m = { id: 'm' + b.uid++, base, ings: [...ings], fx: mixEffects(base, ings), name: autoName(base, ings), made: 0 };
        b.mixes.unshift(m);
    }
    b.mixing = { id: m.id, n, left: BEUH.mixTime, fresh };
    sfx('machine');
    return true;
}
export function beuhCollectMix(at) {
    const b = B(),
        x = b.mixing;
    if (!x || x.left > 0) return false;
    const n = Math.min(x.n, beuhRoom());
    if (!n) {
        noRoom(at);
        return false;
    }
    const m = mixOf(x.id);
    addStock(x.id, n);
    m.made += n;
    b.stats.mixed += n;
    x.n -= n;
    if (x.n) noRoom(at);
    else b.mixing = null;
    sfx('harvest');
    if (x.fresh) {
        x.fresh = false;
        gainRep(12 + mixValue(m.base, m.fx) / 5);
        emit('celebrate', {
            icon: BASES[m.base].icon,
            title: m.name,
            sub: `Un nouveau mélange, à ${fmt(mixValue(m.base, m.fx))} le pochon.`,
            lines: m.fx.map(f => [['ui', 'sparkle'], EFFECTS[f].name]),
        });
    }
    return true;
}
export function beuhRenameMix(id, name) {
    const m = mixOf(id),
        n = String(name || '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 24);
    if (m && n) m.name = n;
}

// ---------------- les clients ----------------
export const beuhClientOf = id => byClient[id];
export const zoneOf = c => c.zone || 'gare';
export const portOpen = () => B().rep >= BEUH.portRep && B().ctrl >= 100;
export const zoneOpen = z => z === 'gare' || portOpen();
export const beuhClients = () => CLIENTS.filter(c => B().rep >= c.rep && zoneOpen(zoneOf(c)));
export const offerMax = () => Math.min(4, 2 + Math.floor((B().rep - 1) / 3)) + (portOpen() ? 1 : 0);
function wanted(c) {
    // ce qu'on sait faire : les variétés ouvertes et les mélanges connus ; le goût du client et le stock pèsent
    const b = B(),
        port = zoneOf(c) === 'port';
    const drugs = Object.values(DRUGS).filter(d => b.rep >= d.rep && (beuhStock(d.id) || b.crates.some(x => x.id === d.id)));
    // au Port, l'herbe n'intéresse personne : on y vend ce qui sort des caisses
    if (port && !drugs.length) drugs.push(DRUGS.hasch);
    const plants = [
        ...Object.values(STRAINS)
            .filter(s => b.rep >= s.rep && (s.rep === 1 || b.stats.planted === 0 || beuhStock(s.id) || b.pots.some(p => p && p.id === s.id)))
            .map(s => s.id),
    ];
    const keys = [
        ...(port ? [] : plants),
        ...drugs.map(d => d.id),
        ...b.mixes.filter((m, i) => m.made > 0 && (i < 3 || beuhStock(m.id)) && (!port || DRUGS[m.base])).map(m => m.id),
    ];
    const w = keys.map(k => {
        const p = product(k);
        return (p.fx.includes(c.love) ? 4 : 1) * (beuhStock(k) >= 4 ? 6 : beuhStock(k) ? 3 : 1) * (p.mix ? 1.6 : 1);
    });
    let r = Math.random() * w.reduce((a, x) => a + x, 0);
    for (let i = 0; i < keys.length; i++) if ((r -= w[i]) <= 0) return keys[i];
    return keys[0];
}
export function beuhNewOffer(cid) {
    const b = B();
    let free = beuhClients().filter(c => !b.offers.some(o => o.c === c.id));
    // les deux quartiers appellent autant l'un que l'autre, même si le Port a moins de clients
    const z = portOpen() && Math.random() < 0.55 ? 'port' : 'gare';
    if (free.some(c => zoneOf(c) === z)) free = free.filter(c => zoneOf(c) === z);
    const c = cid ? byClient[cid] : free[Math.floor(Math.random() * free.length)];
    if (!c) return null;
    const key = wanted(c),
        p = product(key);
    const top = 2 + Math.floor(Math.min(b.rep, 12) * 0.8);
    let n = Math.max(1, randInt(1, top) * (c.big ? 2 : 1));
    // le plus souvent, on ne demande pas plus que ce qu'il reste : les fonds de pochon trouvent preneur
    if (beuhStock(key) && Math.random() < 0.7) n = Math.min(n, beuhStock(key));
    const like = p.fx.includes(c.love) ? 1.2 : 1;
    const unit = p.price * rand(0.92, 1.08) * like * (1 + (b.fid[c.id] || 0) * 0.002) * (zoneOf(c) === 'port' ? 1.12 : 1);
    const o = {
        id: b.uid++,
        c: c.id,
        key,
        n,
        unit,
        ask: Math.round(unit * n),
        base: Math.round(unit * n),
        tries: 0,
        left: BEUH.offerLife,
        say: Math.floor(Math.random() * c.say.length),
    };
    b.offers.push(o);
    return o;
}
export const offerOf = id => B().offers.find(o => o.id === +id);
// jusqu'où le client peut monter, sans le dire : la fidélité et son caractère
export function offerChance(o) {
    const c = byClient[o.c],
        x = o.ask / o.base;
    if (x <= 1) return 1;
    const room = 0.32 * c.soft * (1 + (B().fid[c.id] || 0) / 200); // la hausse où il dit non une fois sur deux
    const k = 1 / (1 + Math.pow((x - 1) / room, 2.4));
    return Math.max(0.02, Math.min(0.98, k)) * (o.tries ? 0.85 : 1);
}
export function offerAsk(id, d) {
    const o = offerOf(id);
    if (!o || o.done) return;
    const step = Math.max(1, Math.round(o.base * 0.05));
    o.ask = Math.max(o.base, Math.min(o.base * 2, o.ask + step * d));
}
export function offerPropose(id, at) {
    const b = B(),
        o = offerOf(id);
    if (!o || o.done || o.ask <= o.base) return null;
    const c = byClient[o.c];
    if (Math.random() < offerChance(o)) {
        o.done = true;
        b.stats.nego++;
        sfx('coin');
        squish(at);
        toast(`${c.name} accepte : ${fmt(o.ask)}`, ['villager', c.look]);
        return true;
    }
    o.tries++;
    sfx('error');
    if (o.tries >= 2) {
        b.offers = b.offers.filter(x => x !== o);
        b.fid[c.id] = Math.max(0, (b.fid[c.id] || 0) - 4);
        toast(`${c.name} raccroche`, ['villager', c.look]);
    } else {
        o.ask = Math.round((o.ask + o.base) / 2);
        toast(`${c.name} trouve ça cher. Dernier essai.`, ['villager', c.look]);
    }
    return false;
}
// tant que le prix demandé n'est pas accepté, on livre au prix du client
// pendant que la Sardine casse les prix, le Port paie moins, quoi qu'on ait négocié
export const rivalOn = o => B().rival > 0 && zoneOf(byClient[o.c]) === 'port';
export const offerPrice = o => Math.round((o.done ? o.ask : o.base) * (rivalOn(o) ? BEUH.rivalPrice : 1));
export const patrolAt = z => B().patrol > 0 && B().patrolZone === z;
export function heatOfSale(o) {
    const d = DRUGS[product(o.key).base];
    return (0.5 + o.n * 0.22) * (d ? d.heat : 1) * (patrolAt(zoneOf(byClient[o.c])) ? 3 : 1);
}
export function offerDeliver(id, at) {
    const b = B(),
        o = offerOf(id);
    if (!o || beuhStock(o.key) < o.n) return false;
    const c = byClient[o.c],
        z = zoneOf(c),
        gain = offerPrice(o),
        heat = heatOfSale(o),
        rival = rivalOn(o);
    takeStock(o.key, o.n);
    earn(gain);
    b.offers = b.offers.filter(x => x !== o);
    b.fid[c.id] = Math.min(100, (b.fid[c.id] || 0) + (product(o.key).fx.includes(c.love) ? 5 : 2));
    b.stats.sold += o.n;
    b.stats.best = Math.max(b.stats.best, gain);
    addHeat(heat);
    gainRep(4 + gain / 9);
    if (z === 'port') {
        b.stats.port++;
        if (rival) {
            b.stats.rival++;
            b.rivalHit = true;
        }
        hold((0.8 + gain / 6000) * (rival ? 2 : 1), 'port');
    } else hold(0.5 + gain / 260);
    sfx('coin');
    emit('float', { at, parts: [`+${fmt(gain)}`, ['ui', 'bhCash']] });
    return gain;
}
// le grossiste : il débarrasse la planque, sans client ni négociation, et paie mal
export const dumpGain = key => Math.round(Math.min(BEUH.dump.n, beuhStock(key)) * product(key).price * BEUH.dump.k);
export function beuhDump(key, at) {
    const n = Math.min(BEUH.dump.n, beuhStock(key));
    if (n < 1) return 0;
    const gain = dumpGain(key);
    takeStock(key, n);
    earn(gain);
    addHeat(1);
    sfx('coin');
    emit('float', { at, parts: [`+${fmt(gain)}`, ['ui', 'bhCash']] });
    return gain;
}
export function offerDrop(id) {
    B().offers = B().offers.filter(o => o.id !== +id);
}
const CTRL = { gare: 'ctrl', port: 'port' };
export const zoneCtrl = z => B()[CTRL[z]];
function hold(n, z = 'gare') {
    const b = B(),
        k = CTRL[z],
        was = b[k];
    b[k] = Math.min(100, was + n);
    if (was >= 100 || b[k] < 100) return;
    if (z === 'gare')
        emit('celebrate', {
            icon: ['building', ZONES.gare.art],
            title: 'La Gare est à vous',
            sub: portOpen() ? 'Le Port s’ouvre. La bande de la Sardine y tient les quais.' : `Le Port s’ouvrira à la réputation ${BEUH.portRep}.`,
            lines: [[['ui', 'bhCash'], 'Votre revendeur garde 20 % au lieu de 30 %']],
        });
    else {
        b.rival = 0;
        emit('celebrate', {
            icon: ['building', ZONES.port.art],
            title: 'Le Port est à vous',
            sub: `${RIVAL.name} a remballé ses filets. Elle ne cassera plus les prix.`,
            lines: [[['ui', 'bhCaisse'], 'Les caisses coûtent un quart de moins']],
        });
    }
}
export const dealerCut = () => (B().ctrl >= 100 ? 0.2 : DEALER.cut);

// ---------------- la pression ----------------
export const heatMult = () => (crewOn('nine') ? 0.7 : 1);
function addHeat(n) {
    const b = B();
    b.heat = Math.max(0, Math.min(100, b.heat + (n > 0 ? n * heatMult() : n)));
}
// ce qui la fait bouger en ce moment, par minute
export function heatRates() {
    const b = B(),
        out = [];
    const ripe = beuhReady();
    if (ripe) out.push(['Odeur des plants mûrs', ripe * 0.7 * (1 - upLvl('aeration') * 0.2) * heatMult()]);
    if (b.cash > beuhSafe(upLvl('coffre'))) out.push(['Liquide hors du coffre', 1.5 * heatMult()]);
    out.push(['Le temps qui passe', -1.2]);
    return out;
}
export const bribeCost = () => Math.round((30 + B().rep * 35 + B().heat * B().rep * 0.8) / 5) * 5 * (B().raid > 0 ? 3 : 1);
export function beuhBribe(at) {
    const b = B();
    if (b.bribeIn > 0 && !b.raid) return false;
    if (b.heat < 1 || !pay(bribeCost(), at)) return false;
    addHeat(-BEUH.briber.gain - (b.raid ? 15 : 0));
    if (b.raid) toast('Le brigadier a regardé ailleurs. La descente est annulée.', ['ui', 'bhGyro']);
    b.raid = 0;
    b.bribeIn = BEUH.briber.wait;
    sfx('coin');
    return true;
}
// ce qui échappe à une descente : les pochons les plus chers d'abord
export function raidPlan() {
    const b = B();
    let room = beuhHide(upLvl('cachette'));
    const take = {};
    for (const k of Object.keys(b.stock).sort((x, y) => product(y).price - product(x).price)) {
        const safe = Math.min(room, b.stock[k]);
        room -= safe;
        const n = Math.ceil((b.stock[k] - safe) * BEUH.raidTake);
        if (n) take[k] = n;
    }
    const cash = Math.floor(Math.max(0, b.cash - beuhSafe(upLvl('coffre'))) * BEUH.raidCash);
    return { take, cash, pots: beuhReady(), crates: cratesDone() };
}
export function beuhRaid() {
    const b = B(),
        r = raidPlan();
    let n = 0;
    for (const [k, q] of Object.entries(r.take)) {
        takeStock(k, q);
        n += q;
    }
    b.cash -= r.cash;
    b.pots = b.pots.map(p => (potReady(p) ? null : p));
    b.crates = b.crates.filter(c => c.left > 0);
    b.heat = BEUH.raidAfter;
    b.raid = 0;
    b.stats.raids++;
    b.stats.seized += n;
    const lines = [];
    if (n) lines.push([['ui', 'bhVerte'], `${n} pochon${n > 1 ? 's' : ''} saisi${n > 1 ? 's' : ''}`]);
    if (r.pots) lines.push([['ui', 'bhPlantV2'], `${r.pots} plant${r.pots > 1 ? 's' : ''} mûr${r.pots > 1 ? 's' : ''} arraché${r.pots > 1 ? 's' : ''}`]);
    if (r.crates)
        lines.push([['ui', 'bhCaisse'], `${r.crates} caisse${r.crates > 1 ? 's' : ''} triée${r.crates > 1 ? 's' : ''} emportée${r.crates > 1 ? 's' : ''}`]);
    if (r.cash) lines.push([['ui', 'bhCash'], `${fmt(r.cash)} en liquide`]);
    emit('beuhRaid', { lines });
    return r;
}

// ---------------- les affaires ----------------
export const facadeOwned = id => !!B().facades[id];
export function facadeBuy(id, at) {
    const f = FACADES[id],
        b = B();
    if (facadeOwned(id) || b.rep < f.rep || !pay(f.clean || f.cost, at, !!f.clean)) return false;
    b.facades[id] = { in: 0, out: 0 };
    sfx('buy');
    gainRep(20 * f.rep);
    return true;
}
export const facadeRoom = id => Math.max(0, FACADES[id].cap - Math.ceil(B().facades[id].in));
export function facadeDeposit(id, at) {
    const b = B();
    const n = Math.floor(Math.min(b.cash, facadeRoom(id)));
    if (n < 1) {
        shake(at);
        sfx('error');
        return 0;
    }
    b.cash -= n;
    b.facades[id].in += n;
    sfx('coin');
    return n;
}
export function facadeCollect(id, at) {
    const b = B(),
        n = Math.floor(b.facades[id].out);
    if (n < 1) return 0;
    b.facades[id].out -= n;
    b.clean += n;
    sfx('coin');
    emit('float', { at, parts: [`+${fmt(n)}`, ['ui', 'bhCoffre']] });
    return n;
}

// l'argent propre peut redevenir du liquide, jusqu'à remplir le coffre : on n'est jamais coincé avec une caisse vide
export const cashOutRoom = () => Math.floor(Math.max(0, Math.min(B().clean, beuhSafe(upLvl('coffre')) - B().cash)));
export function cashOut(at) {
    const b = B(),
        n = cashOutRoom();
    if (n < 1) return 0;
    b.clean -= n;
    b.cash += n;
    sfx('coin');
    emit('float', { at, parts: [`+${fmt(n)}`, ['ui', 'bhCash']] });
    return n;
}

// ---------------- l'équipe ----------------
export const crewHired = id => !!B().crew[id];
export const crewOn = id => !!(state.beuh && state.beuh.crew[id] && state.beuh.crew[id].on);
export function crewHire(id, at) {
    const c = CREW[id];
    if (crewHired(id) || B().rep < c.rep || !pay(c.clean, at, true)) return false;
    B().crew[id] = { on: true };
    sfx('level');
    toast(`${c.name} rejoint l’équipe`, ['villager', c.look]);
    return true;
}
export function crewToggle(id) {
    const c = B().crew[id];
    if (c) c.on = !c.on;
}
export function dealerPick(key) {
    B().dealer.key = key;
}
function dealerSell(dt) {
    const b = B(),
        d = b.dealer;
    if (!crewOn('titi') || !d.key || !beuhStock(d.key)) return;
    d.left -= dt;
    while (d.left <= 0 && beuhStock(d.key)) {
        d.left += DEALER.every;
        const gain = Math.round(product(d.key).price * (1 - dealerCut()));
        takeStock(d.key, 1);
        earn(gain);
        d.got += gain;
        b.stats.sold++;
        hold(0.05); // Titi ne travaille qu'à la Gare
    }
    if (d.left < 0) d.left = DEALER.every;
}

// ---------------- les objectifs ----------------
const DONE = {
    plant: b => b.stats.planted > 0,
    cut: b => b.stats.cut > 0,
    dry: b => b.stats.dried > 0 || b.drying.length > 0,
    sell: b => b.stats.sold > 0,
    nego: b => b.stats.nego > 0,
    mix: b => b.stats.mixed > 0,
    pots: b => b.pots.length > BEUH.basePots,
    facade: () => Object.keys(FACADES).some(facadeOwned),
    wash: b => b.stats.washed >= 500,
    crew: () => Object.keys(CREW).some(crewHired),
    mix5: b => b.mixes.filter(m => m.made > 0).length >= 5,
    gare: b => b.ctrl >= 100,
    crate: b => b.stats.crates > 0,
    port: b => b.stats.port > 0,
    rival: b => b.stats.rival > 0 || b.port >= 100,
    mix12: b => b.mixes.filter(m => m.made > 0).length >= 12,
    docker: () => crewHired('lulu'),
    tenir: b => b.port >= 100,
};
export const beuhGoal = () => GOALS[B().goal] || null;
function checkGoals() {
    const b = B();
    let g;
    while ((g = GOALS[b.goal]) && DONE[g.id](b)) {
        b.goal++;
        gainRep(g.xp);
        toast(`Objectif atteint : +${g.xp} de réputation`, ['ui', 'check']);
    }
}

// ---------------- le temps ----------------
// live : on est dans la cave. Ailleurs, tout pousse et se blanchit, mais personne n'appelle et la police ne vient pas.
function step(dt, live) {
    const b = B();
    let changed = false;
    const min = dt / 60;
    if (live) {
        for (const [, r] of heatRates()) b.heat = Math.max(0, Math.min(100, b.heat + r * min));
    } else if (!b.raid) b.heat = Math.max(0, b.heat - 1.2 * min);
    for (const p of b.pots) {
        if (!p || p.p >= 1) continue;
        if (crewOn('momo') && p.wet <= dt) p.wet = Math.max(BEUH.wetFor, dt);
        const wet = Math.min(dt, p.wet);
        const dry0 = p.wet > 0 && p.wet <= dt;
        p.p = Math.min(1, p.p + growRate(p.id) * (wet + (dt - wet) * BEUH.dryRate));
        p.wet = Math.max(0, p.wet - dt);
        if (p.p >= 1 || dry0) changed = true;
    }
    for (const d of b.drying)
        if (d.left > 0) {
            d.left -= dt;
            if (d.left <= 0) changed = true;
        }
    for (const c of b.crates)
        if (c.left > 0) {
            c.left -= dt;
            if (c.left <= 0) changed = true;
        }
    if (live && crewOn('lulu') && dockerWork()) changed = true;
    if (b.mixing && b.mixing.left > 0) {
        b.mixing.left -= dt;
        if (b.mixing.left <= 0) changed = true;
    }
    for (const [id, f] of Object.entries(b.facades)) {
        if (!FACADES[id] || !(f.in > 0)) continue;
        const n = Math.min(f.in, FACADES[id].rate * min);
        f.in -= n;
        if (f.in < 0.01) f.in = 0;
        f.out += n * (1 - WASH_CUT);
        b.stats.washed += n;
        changed = true;
    }
    // l'équipe se paie en liquide ; sans argent, elle s'arrête. Rien n'est retenu quand on est remonté :
    // une nuit d'absence viderait la caisse.
    for (const id of live ? Object.keys(CREW) : []) {
        if (!crewOn(id) || !CREW[id].wage) continue;
        const w = CREW[id].wage * min;
        if (b.cash >= w) b.cash -= w;
        else {
            b.crew[id].on = false;
            toast(`${CREW[id].name} n’est plus payé${id === 'nine' ? 'e' : ''} et attend dehors`, ['villager', CREW[id].look]);
            changed = true;
        }
    }
    const had = b.dealer.got;
    dealerSell(dt);
    if (b.dealer.got !== had) changed = true;
    b.bribeIn = Math.max(0, b.bribeIn - dt);
    if (!live) return changed;

    // les appels
    const n0 = b.offers.length;
    for (const o of b.offers) o.left -= dt;
    b.offers = b.offers.filter(o => o.left > 0);
    if (b.offers.length !== n0) changed = true;
    if (b.offers.length < offerMax()) {
        b.offerIn -= dt;
        if (b.offerIn <= 0) {
            b.offerIn = rand(...BEUH.offerEvery) * (portOpen() ? 0.75 : 1);
            if (beuhNewOffer()) {
                sfx('pop');
                changed = true;
            }
        }
    }
    // la patrouille
    if (b.patrol > 0) {
        b.patrol = Math.max(0, b.patrol - dt);
        if (!b.patrol) {
            b.patrolIn = rand(...BEUH.patrolEvery);
            changed = true;
        }
    } else if (b.rep >= 2) {
        b.patrolIn -= dt;
        if (b.patrolIn <= 0) {
            b.patrol = BEUH.patrolFor;
            b.patrolZone = portOpen() && Math.random() < 0.5 ? 'port' : 'gare';
            toast(`Une patrouille passe ${ZONES[b.patrolZone].at} : chaque livraison se remarque trois fois plus`, ['ui', 'bhGyro']);
            changed = true;
        }
    }
    if (rivalStep(dt)) changed = true;
    // la descente
    if (b.raid > 0) {
        b.raid -= dt;
        if (b.raid <= 0) beuhRaid();
        changed = true;
    } else if (b.heat >= 99.5) {
        b.raid = BEUH.raidWarn;
        sfx('error');
        emit('buzz', 80);
        changed = true;
    }
    return changed;
}
// la Sardine casse les prix au Port de temps en temps : livrer à ce moment-là rapporte moins, mais prend deux fois plus de terrain
function rivalStep(dt) {
    const b = B();
    if (!portOpen() || b.port >= 100) return false;
    if (b.rival > 0) {
        b.rival = Math.max(0, b.rival - dt);
        if (b.rival) return false;
        b.rivalIn = rand(...BEUH.rivalEvery);
        if (!b.rivalHit && b.port > 0) {
            b.port = Math.max(0, b.port - BEUH.rivalTake);
            toast(`${RIVAL.name} vous a repris ${BEUH.rivalTake} % du Port`, ['villager', RIVAL.look]);
        }
        return true;
    }
    b.rivalIn -= dt;
    if (b.rivalIn > 0) return false;
    b.rival = BEUH.rivalFor;
    b.rivalHit = false;
    toast(`${RIVAL.name} casse les prix au Port`, ['villager', RIVAL.look]);
    return true;
}
// rattrape le temps passé ; une longue absence ne compte jamais comme du temps passé dans la cave
export function beuhTick(live = false) {
    if (!beuhFound()) return false;
    const b = B(),
        t = now();
    if (t < b.t) b.t = t;
    let left = Math.min(BEUH.offline, Math.floor((t - b.t) / 1000));
    if (left < 1) return false;
    if (left >= BEUH.offline) b.t = t;
    else b.t += left * 1000;
    const here = live && left <= 60;
    let changed = false;
    while (left > 0) {
        const dt = here ? 1 : Math.min(left, 30);
        if (step(dt, here)) changed = true;
        left -= dt;
    }
    if (here) checkGoals();
    return changed;
}

// ce qui attend, pour les pastilles des onglets
export function beuhTodo() {
    const b = B();
    const give = b.offers.filter(o => beuhStock(o.key) >= o.n).length;
    return {
        plants: beuhReady(),
        sechoir: dryDone() + (Object.keys(b.fresh).length && b.drying.length < drySlots() ? 1 : 0),
        caisses: cratesDone(),
        labo: b.mixing && b.mixing.left <= 0 ? 1 : 0,
        clients: give,
        affaires: Object.values(b.facades).filter(f => f.out >= 50).length,
        equipe: Object.values(CREW).filter(c => !crewHired(c.id) && b.rep >= c.rep && b.clean >= c.clean).length,
    };
}
