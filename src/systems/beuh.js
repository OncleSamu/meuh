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
    stock: {}, // prêt à vendre : une variété ou un mélange
    mixes: [], // { id, base, ings, fx, name, made }
    mixing: null, // { id, n, left }
    draft: { base: 'verte', ings: [] },
    offers: [], // { id, c, key, n, unit, ask, tries, left }
    offerIn: 5,
    fid: {},
    ctrl: 0, // la part de la Gare, en %
    heat: 0,
    raid: 0, // secondes avant la descente, 0 si aucune
    patrol: 0, // secondes de patrouille restantes
    patrolIn: 300,
    bribeIn: 0,
    facades: {}, // { id: { in, out } }
    ups: {},
    crew: {}, // { id: { on } }
    dealer: { key: null, left: DEALER.every, got: 0 },
    goal: 0,
    uid: 1,
    stats: { planted: 0, cut: 0, dried: 0, sold: 0, earned: 0, nego: 0, mixed: 0, washed: 0, raids: 0, seized: 0, best: 0 },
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
    for (const k of ['xp', 'cash', 'clean', 'heat', 'ctrl', 'raid', 'patrol', 'patrolIn', 'bribeIn', 'offerIn', 'goal']) b[k] = num(b[k]);
    b.heat = Math.min(100, b.heat);
    b.ctrl = Math.min(100, b.ctrl);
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
    b.mixes = (Array.isArray(b.mixes) ? b.mixes : []).filter(m => m && STRAINS[m.base] && Array.isArray(m.ings) && m.ings.every(i => INGREDIENTS[i]));
    for (const m of b.mixes) m.fx = mixEffects(m.base, m.ings);
    b.drying = (Array.isArray(b.drying) ? b.drying : []).filter(d => d && STRAINS[d.id] && d.n > 0);
    if (b.mixing && !mixOf(b.mixing.id)) b.mixing = null;
    for (const k of Object.keys(b.stock)) if (!product(k) || !(b.stock[k] > 0)) delete b.stock[k];
    for (const k of Object.keys(b.fresh)) if (!STRAINS[k] || !(b.fresh[k] > 0)) delete b.fresh[k];
    b.offers = (Array.isArray(b.offers) ? b.offers : []).filter(o => o && byClient[o.c] && product(o.key));
    if (!STRAINS[b.draft.base]) b.draft.base = 'verte';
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
            sub: b.rep >= BEUH.maxRep ? 'Toute la Gare connaît votre nom.' : 'On parle de vous dans le quartier.',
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
    let fx = [STRAINS[base].fx];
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
export const mixValue = (base, fx) => Math.round(STRAINS[base].price * (1 + fx.reduce((s, f) => s + EFFECTS[f].k, 0)));
// une variété ou un mélange, vu de la même façon partout
export function product(key) {
    const s = STRAINS[key];
    if (s) return { key, name: s.name, icon: s.icon, base: key, fx: [s.fx], price: s.price, mix: false };
    const m = mixOf(key);
    return m ? { key, name: m.name, icon: STRAINS[m.base].icon, base: m.base, fx: m.fx, price: mixValue(m.base, m.fx), mix: true } : null;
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
export function beuhMix(base, ings, at) {
    const b = B(),
        n = mixBatch(base);
    if (b.mixing || !ings.length) return false;
    if (!n) {
        shake(at);
        sfx('error');
        toast(`Il manque de la ${STRAINS[base].name.toLowerCase()} séchée`, STRAINS[base].icon);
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
            icon: STRAINS[m.base].icon,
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
export const beuhClients = () => CLIENTS.filter(c => B().rep >= c.rep);
export const offerMax = () => Math.min(4, 2 + Math.floor((B().rep - 1) / 3));
function wanted(c) {
    // ce qu'on sait faire : les variétés ouvertes et les mélanges connus ; le goût du client et le stock pèsent
    const b = B();
    const keys = [
        ...Object.values(STRAINS)
            .filter(s => b.rep >= s.rep && (s.rep === 1 || b.stats.planted === 0 || beuhStock(s.id) || b.pots.some(p => p && p.id === s.id)))
            .map(s => s.id),
        ...b.mixes.filter((m, i) => m.made > 0 && (i < 3 || beuhStock(m.id))).map(m => m.id),
    ];
    const w = keys.map(k => {
        const p = product(k);
        return (p.fx.includes(c.love) ? 4 : 1) * (beuhStock(k) ? 3 : 1) * (p.mix ? 1.6 : 1);
    });
    let r = Math.random() * w.reduce((a, x) => a + x, 0);
    for (let i = 0; i < keys.length; i++) if ((r -= w[i]) <= 0) return keys[i];
    return keys[0];
}
export function beuhNewOffer(cid) {
    const b = B();
    const free = beuhClients().filter(c => !b.offers.some(o => o.c === c.id));
    const c = cid ? byClient[cid] : free[Math.floor(Math.random() * free.length)];
    if (!c) return null;
    const key = wanted(c),
        p = product(key);
    const top = 2 + Math.floor(b.rep * 0.8);
    const n = Math.max(1, randInt(1, top) * (c.big ? 2 : 1));
    const like = p.fx.includes(c.love) ? 1.2 : 1;
    const unit = p.price * rand(0.92, 1.08) * like * (1 + (b.fid[c.id] || 0) * 0.002);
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
export const offerPrice = o => (o.done ? o.ask : o.base);
export const heatOfSale = n => (0.5 + n * 0.22) * (B().patrol > 0 ? 3 : 1);
export function offerDeliver(id, at) {
    const b = B(),
        o = offerOf(id);
    if (!o || beuhStock(o.key) < o.n) return false;
    const c = byClient[o.c],
        gain = offerPrice(o);
    takeStock(o.key, o.n);
    earn(gain);
    b.offers = b.offers.filter(x => x !== o);
    b.fid[c.id] = Math.min(100, (b.fid[c.id] || 0) + (product(o.key).fx.includes(c.love) ? 5 : 2));
    b.stats.sold += o.n;
    b.stats.best = Math.max(b.stats.best, gain);
    addHeat(heatOfSale(o.n));
    gainRep(4 + gain / 9);
    hold(0.5 + gain / 260);
    sfx('coin');
    emit('float', { at, parts: [`+${fmt(gain)}`, ['ui', 'bhCash']] });
    return gain;
}
export function offerDrop(id) {
    B().offers = B().offers.filter(o => o.id !== +id);
}
function hold(n) {
    const b = B(),
        was = b.ctrl;
    b.ctrl = Math.min(100, b.ctrl + n);
    if (was < 100 && b.ctrl >= 100)
        emit('celebrate', {
            icon: ['building', 'station'],
            title: 'La Gare est à vous',
            sub: 'Plus personne d’autre n’y vend. Vos clients montent un peu leurs prix.',
            lines: [[['ui', 'bhCash'], 'Votre revendeur garde 20 % au lieu de 30 %']],
        });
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
    return { take, cash, pots: beuhReady() };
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
    b.heat = BEUH.raidAfter;
    b.raid = 0;
    b.stats.raids++;
    b.stats.seized += n;
    const lines = [];
    if (n) lines.push([['ui', 'bhVerte'], `${n} pochon${n > 1 ? 's' : ''} saisi${n > 1 ? 's' : ''}`]);
    if (r.pots) lines.push([['ui', 'bhPlantV2'], `${r.pots} plant${r.pots > 1 ? 's' : ''} mûr${r.pots > 1 ? 's' : ''} arraché${r.pots > 1 ? 's' : ''}`]);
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
        hold(0.05);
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
            b.offerIn = rand(...BEUH.offerEvery);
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
            toast('Une patrouille passe à la Gare : chaque livraison se remarque trois fois plus', ['ui', 'bhGyro']);
            changed = true;
        }
    }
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
        labo: b.mixing && b.mixing.left <= 0 ? 1 : 0,
        clients: give,
        affaires: Object.values(b.facades).filter(f => f.out >= 50).length,
        equipe: Object.values(CREW).filter(c => !crewHired(c.id) && b.rep >= c.rep && b.clean >= c.clean).length,
    };
}
