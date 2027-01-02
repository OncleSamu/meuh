// La carte blanche, suite : ce qui s'ajoute à l'expédition (systems/blanche.js) et ce qui reste d'une semaine à l'autre.
// Rangé dans state.blanche.more : { gear, relics, pages, bond, stats, tales, step, sky, bags, tours, week, post, posts }.
import { state } from '../core/state.js';
import { now, today } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { EVENTS, FORAGE, REGIONS, WILD } from '../data/blanche.js';
import { BETS, BONDS, CARTE, DOORS, GEAR, GEAR_PAY, JOURNAL, MISSIONS, MISSION_PAY, RELICS, SKIES, TALE_STEPS, TOURS, WORKS } from '../data/carte.js';
import { HERBS, herbsIn } from '../data/herbier.js';
import { ITEMS } from '../data/items.js';
import {
    bagAdd,
    bagLeft,
    bagSize,
    foodKind,
    mapCost,
    mapDist,
    mapEat,
    mapEdge,
    mapGame,
    mapHash,
    mapLands,
    mapNear,
    mapPay,
    mapPeek,
    mapStep,
    mapStore,
    mapWeek,
    regionFor,
} from './blanche.js';
import { herbier, herbKnown, herbPressed } from './herbier.js';
import { presentVillagers } from './home.js';
import { orderTarget, payItems } from './orders.js';
import { spend } from './player.js';
import { puzzleRand } from './puzzles.js';
import { addFriendship } from './village.js';

export function more() {
    const B = (state.blanche = state.blanche || {}),
        M = (B.more = B.more || {});
    for (const k of ['gear', 'relics', 'bond', 'tales', 'posts']) M[k] = M[k] || {};
    for (const k of ['pages', 'sky', 'bags', 'tours']) M[k] = M[k] || [];
    if (!M.stats) M.stats = { cases: [...(B.atlas || []), B].reduce((a, l) => a + (l.seen || []).length, 0) };
    return M;
}
const rndOf = key => puzzleRand(mapHash(key));

// ---------------- payer : des pièces et des matériaux ----------------
export const costOf = c => [
    { icon: ['ui', 'coin'], n: c.coins, ok: state.money >= c.coins },
    ...Object.entries(c.mat).map(([id, n]) => ({ icon: ['item', id], id, n, ok: (state.inventory[id] || 0) >= n })),
];
export const canPay = c => costOf(c).every(x => x.ok);
const payFor = c => {
    spend(c.coins);
    payItems(Object.entries(c.mat).map(([id, qty]) => ({ id, qty })));
};
const priced = part => Math.max(100, Math.round((orderTarget() * part) / 100) * 100);

// ---------------- les compteurs : l'expédition, la semaine, et pour toujours ----------------
const newWeek = () => {
    const { D } = mapGame(),
        rnd = rndOf('missions:' + mapWeek());
    // la semaine est déjà entamée : seulement ce qu'on peut encore faire
    const late = D.trips > 0 || D.home,
        pool = MISSIONS.filter(m => !late || ['herbs', 'rooms', 'feux', 'tours'].includes(m.key)),
        deck = l =>
            l
                .map(x => [rnd(), x])
                .sort((a, b) => a[0] - b[0])
                .map(x => x[1]),
        who = deck(presentVillagers());
    return {
        wk: mapWeek(),
        n: {},
        list: deck(pool)
            .slice(0, 3)
            .map((m, i) => ({ id: m.id, vid: who[i % who.length] })),
    };
};
export function mapWeekly() {
    const M = more();
    if (!M.week || M.week.wk !== mapWeek()) M.week = newWeek();
    return M.week;
}
export function tick(key, n = 1) {
    const M = more(),
        W = mapWeekly(),
        t = state.blanche.trip;
    W.n[key] = (W.n[key] || 0) + n;
    M.stats[key] = (M.stats[key] || 0) + n;
    if (t) (t.n = t.n || {})[key] = (t.n[key] || 0) + n;
}
export const mapStats = () => more().stats;

// ---------------- les missions ----------------
export const mapMissions = () => {
    const W = mapWeekly();
    return W.list.map((l, i) => {
        const m = MISSIONS.find(x => x.id === l.id),
            n = Math.min(m.n, W.n[m.key] || 0);
        return { ...m, i, vid: l.vid, got: n, ready: n >= m.n && !l.done, done: !!l.done };
    });
};
export function missionTake(i, at) {
    const m = mapMissions()[i];
    if (!m || !m.ready) return null;
    const W = mapWeekly();
    W.list[i].done = true;
    addFriendship(m.vid, CARTE.post, null);
    const r = { ...mapPay(MISSION_PAY, at), vid: m.vid };
    // les trois : un morceau de la relique du moment
    if (W.list.every(l => l.done)) {
        const region = regionFor((state.blanche.home ? state.blanche.home.was : state.blanche).k).id;
        if (relicParts(region) < CARTE.shards) r.relic = relicAdd(region);
        else mapStore('nugget', (r.nuggets = 3));
    }
    return r;
}

// ---------------- le pari du jour ----------------
export function mapBet() {
    const { D, land } = mapGame();
    if (D.trip) return BETS.find(b => b.id === D.trip.bet) || null;
    const left = land.t.map((k, c) => c).filter(c => land.t[c] !== 'W' && !D.seen.includes(c)),
        obj = k => left.filter(c => land.obj[c] && land.obj[c].k === k).length,
        can = {
            F: left.filter(c => land.t[c] === 'F').length,
            H: left.filter(c => land.t[c] === 'H').length,
            cases: left.length,
            tales: obj('histoire'),
            coffre: obj('coffre'),
            rooms: D.seen.includes(caveAt(land)) ? 9 : 0,
            herbs: 9,
            kept: 9,
        },
        ok = BETS.filter(b => can[b.key] >= b.n + (b.key === 'F' || b.key === 'H' ? 1 : 0));
    return ok[Math.floor(rndOf('pari:' + dateKey(today()))() * ok.length)];
}
export const betGot = () => {
    const { D } = mapGame(),
        b = D.trip && mapBet();
    return b ? Math.min(b.n, b.key === 'kept' ? D.trip.bag.length : (D.trip.n && D.trip.n[b.key]) || 0) : 0;
};

// ---------------- ce qui se cache en plus sur une terre : la grotte et la page du journal ----------------
const spots = {};
function hidden(land) {
    const key = land.seed + ':' + land.k;
    if (spots[key]) return spots[key];
    const rnd = rndOf(land.seed + ':grotte'),
        free = land.t.map((k, c) => c).filter(c => !'WG'.includes(land.t[c]) && !land.obj[c] && c !== land.treasure && mapDist(c, land.start) > 2),
        high = free.filter(c => 'HM'.includes(land.t[c])),
        pick = l => l[Math.floor(rnd() * l.length)],
        cave = pick(high.length ? high : free),
        page = pick(free.filter(c => c !== cave && mapDist(c, cave) > 1 && mapDist(c, land.start) > 3));
    return (spots[key] = { cave, page });
}
export const caveAt = land => hidden(land).cave;
export const pageAt = land => (more().pages.includes(land.region.id) ? -1 : hidden(land).page);
export const extraAt = (land, c) => (c === caveAt(land) ? { k: 'grotte' } : c === pageAt(land) ? { k: 'page' } : null);

// ---------------- la grotte ----------------
const caveDoors = (land, D, room, relic) => {
    const rnd = rndOf(`${land.seed}:${D.trips}:salle${room}`),
        want = !relic && relicParts(land.region.id) < CARTE.shards;
    return Object.keys(DOORS)
        .filter(d => d !== 'gravure' || want)
        .map(d => [rnd(), d])
        .sort((a, b) => a[0] - b[0])
        .slice(0, 3)
        .map(x => x[1]);
};
export const caveHere = () => {
    const { D, land } = mapGame();
    return !!D.trip && D.at === caveAt(land) && (!D.trip.caved || !!D.trip.cave);
};
export function caveEnter() {
    const { D, land } = mapGame();
    if (!caveHere() || D.trip.cave) return null;
    if (D.trip.steps < CARTE.cave) return { why: 'steps', need: CARTE.cave };
    D.trip.steps -= CARTE.cave;
    D.trip.caved = true;
    D.trip.found++;
    D.trip.cave = { room: 1, part: 0, items: {}, relic: false, doors: caveDoors(land, D, 1, false), say: '' };
    return { in: true };
}
export const caveKeep = () => [CARTE.lost, 2 / 3, 0.8, 1][gearLvl('corde')];
const GEMS = [
    [
        ['quartz', 2],
        ['silverOre', 4],
        ['copperOre', 5],
    ],
    [
        ['amethyst', 1],
        ['goldOre', 3],
        ['quartz', 3],
    ],
    [
        ['ruby', 1],
        ['sapphire', 1],
        ['emerald', 1],
    ],
];
export function caveDoor(i, at) {
    const { D, land } = mapGame(),
        C = D.trip && D.trip.cave,
        d = C && DOORS[C.doors[i]];
    if (!d) return null;
    const rnd = rndOf(`${land.seed}:${D.trips}:porte${C.room}:${C.doors[i]}`),
        want = !C.relic && relicParts(land.region.id) < CARTE.shards;
    let n = rnd() * 100,
        what = '';
    for (const k in d.odds) {
        if (n >= 0 && n < d.odds[k]) what = k;
        n -= d.odds[k];
    }
    if (what === 'relique' && !want) what = 'gemmes';
    const r = { what, room: C.room };
    if (what === 'eboulis') return { ...r, ...caveOut(caveKeep(), at) };
    tick('rooms');
    if (what === 'gemmes') {
        const l = GEMS[C.room < 3 ? 0 : C.room < 5 ? 1 : 2],
            [id, q] = l[Math.floor(rnd() * l.length)];
        C.items[id] = (C.items[id] || 0) + q;
        r.item = [id, q];
    }
    if (what === 'bourse') C.part += r.part = 0.2 + 0.05 * C.room;
    if (what === 'source') D.trip.steps += r.steps = 3;
    if (what === 'relique') C.relic = true;
    if (C.room === CARTE.rooms) {
        C.part += 0.6; // le coffre du fond
        return { ...r, end: true, ...caveOut(1, at) };
    }
    C.room++;
    C.doors = caveDoors(land, D, C.room, C.relic);
    return r;
}
// ressortir : keep, la part du butin qu'on garde
function caveOut(keep, at) {
    const { D, land } = mapGame(),
        C = D.trip.cave,
        out = { out: true, items: {}, lost: keep < 1 };
    for (const id in C.items) {
        const q = Math.floor(C.items[id] * keep);
        if (q) mapStore(id, (out.items[id] = q));
    }
    if (C.part * keep > 0) out.coins = mapPay(C.part * keep, at).coins;
    if (C.relic && keep === 1) out.relic = relicAdd(land.region.id);
    D.trip.cave = null;
    return out;
}
export const caveLeave = at => {
    const { D } = mapGame();
    return D.trip && D.trip.cave ? caveOut(1, at) : null;
};

// ---------------- les reliques ----------------
export const relicParts = region => more().relics[region] || 0;
export const relicsDone = () => Object.keys(RELICS).filter(r => relicParts(r) >= CARTE.shards).length;
function relicAdd(region) {
    const R = more().relics;
    R[region] = Math.min(CARTE.shards, (R[region] || 0) + 1);
    const whole = R[region] === CARTE.shards;
    if (whole) state.decorInv['bl_r_' + region] = (state.decorInv['bl_r_' + region] || 0) + 1;
    return { region, n: R[region], whole };
}

// ---------------- la page du journal ----------------
export function pageTake() {
    const { D, land } = mapGame();
    if (!D.trip || D.at !== pageAt(land)) return null;
    const P = more().pages;
    P.push(land.region.id);
    D.trip.found++;
    return { region: land.region.id, n: P.length, end: P.length === Object.keys(JOURNAL).length };
}
const WHERE = { P: 'à découvert', F: 'sous les arbres', H: 'sur une hauteur', S: 'les pieds dans l’eau', M: 'au milieu des rochers' };
export function pageHint() {
    const { land } = mapGame(),
        c = pageAt(land);
    return c < 0 ? '' : `${WHERE[land.t[c]]}, à ${mapDist(c, land.start)} cases du camp`;
}

// ---------------- la malle ----------------
export const gearLvl = id => more().gear[id] || 0;
export const gearCost = id => {
    const l = gearLvl(id);
    return l < 3 ? { coins: priced(GEAR_PAY[l]), mat: GEAR[id].mat[l] } : null;
};
export function gearBuy(id) {
    const c = gearCost(id);
    if (!c || !canPay(c)) return 0;
    payFor(c);
    return (more().gear[id] = gearLvl(id) + 1);
}

// ---------------- les travaux ----------------
export const landWorkCost = id => ({ coins: priced(WORKS[id].pay), mat: WORKS[id].mat });
export const workHas = (l, id) => !!(l.works && l.works[id]);
export function workBuild(i, id) {
    const B = state.blanche,
        l = mapLands()[i],
        c = landWorkCost(id);
    if (!l || workHas(l, id) || !canPay(c)) return false;
    payFor(c);
    // la terre de la semaine est encore sur le plateau ; les autres sont dans l'atlas
    const real = [...(B.atlas || []), B, ...(B.home ? [B.home.was] : [])].filter(x => x.seed === l.seed && (x.k ?? 0) === (l.k ?? 0));
    for (const x of real) x.works = { ...x.works, [id]: 1 };
    return true;
}

// ---------------- la complicité ----------------
const bondKey = c => (c ? c.id : '');
export const bondOf = c => more().bond[bondKey(c)] || 0;
export const bondLvl = c => BONDS.filter(b => bondOf(c) >= b.at).length;
export const bondAdd = (c, n = 1) => {
    if (!c) return 0;
    const was = bondLvl(c);
    more().bond[bondKey(c)] = bondOf(c) + n;
    return bondLvl(c) > was ? bondLvl(c) : 0;
};

// ---------------- le temps qu'il fait ----------------
export const mapSky = () => {
    const t = state.blanche && state.blanche.trip,
        id = t ? t.sky : SKIES[state.weather] ? state.weather : 'cloudy';
    return id ? { id, ...SKIES[id] } : null;
};
export const skyFx = k => {
    const s = mapSky();
    return (s && s.fx[k]) || 0;
};

// ---------------- les pas de plus au départ ----------------
export const moreSteps = comp => {
    const B = state.blanche;
    return (
        gearLvl('bottes') +
        bondLvl(comp) +
        skyFx('steps') +
        (more().pages.length >= Object.keys(JOURNAL).length ? CARTE.pages : 0) +
        (B.home && workHas(B, 'refuge') ? WORKS.refuge.steps : 0)
    );
};

// ---------------- le feu de camp ----------------
export const campCan = () => {
    const { D } = mapGame();
    return !!D.trip && !D.trip.camped && !D.trip.cave && (state.inventory.wood || 0) >= CARTE.camp;
};
export function campDo(how, food) {
    const { D, land } = mapGame();
    if (!campCan()) return null;
    const r = { how };
    if (how === 'cuisiner') {
        const e = mapEat(D.trip.bag.indexOf(food));
        if (!e) return null;
        D.trip.steps += CARTE.cook;
        Object.assign(r, { id: food, steps: e.steps + CARTE.cook, saw: e.saw });
    } else if (how === 'veiller') r.saw = mapPeek(D.at, CARTE.watch);
    else {
        D.trip.steps += r.steps = CARTE.talk;
        r.bond = bondAdd(D.trip.comp);
    }
    payItems([{ id: 'wood', qty: CARTE.camp }]);
    D.trip.camped = true;
    tick('feux');
    const S = more().sky;
    if (!S.includes(land.region.id)) {
        S.push(land.region.id);
        r.sky = land.region.id;
    }
    return r;
}

// ---------------- le pont, les fanions, marcher d'un trait ----------------
export const bridgeCost = { coins: 0, mat: CARTE.bridge };
export const bridgeCan = c => {
    const { D, land } = mapGame();
    return !!D.trip && !D.boat && D.bridge === undefined && land.t[c] === 'W' && mapEdge().includes(c);
};
export function bridgeBuild(c) {
    const { D } = mapGame();
    if (!bridgeCan(c) || !canPay(bridgeCost)) return false;
    payFor(bridgeCost);
    D.bridge = c;
    return true;
}
export function mapFlag(c) {
    const { D } = mapGame(),
        l = (D.flags = D.flags || []);
    if (l.includes(c)) D.flags = l.filter(x => x !== c);
    else if (D.seen.includes(c) || l.length >= CARTE.flags) return false;
    else l.push(c);
    return true;
}
// le chemin le moins cher jusqu'à une case, par ce qu'on voit déjà de la carte
export function mapRoute(to) {
    const { D } = mapGame(),
        seen = new Set(D.seen),
        known = new Set([...mapEdge(), ...D.peek]);
    if (!D.trip || seen.has(to) || !known.has(to)) return null;
    const best = {},
        from = {},
        todo = new Set();
    for (const c of D.seen) {
        best[c] = 0;
        todo.add(c);
    }
    while (todo.size) {
        let c = -1;
        for (const x of todo) if (c < 0 || best[x] < best[c]) c = x;
        todo.delete(c);
        for (const n of mapNear(c)) {
            if (seen.has(n) || !known.has(n)) continue;
            const w = mapCost(n, c, true);
            if (w && best[c] + w < (best[n] ?? 999)) {
                best[n] = best[c] + w;
                from[n] = c;
                todo.add(n);
            }
        }
    }
    if (best[to] === undefined) return null;
    const path = [];
    for (let c = to; !seen.has(c); c = from[c]) path.unshift(c);
    let easy = D.trip.easy,
        cost = 0;
    for (const c of path) cost += easy-- > 0 ? 1 : mapCost(c, from[c], true);
    return { path, cost, from: from[path[0]] };
}
// on s'arrête dès qu'il se passe quelque chose
export function mapWalk(to, at) {
    const R = mapRoute(to);
    if (!R) return null;
    const { D } = mapGame();
    let r = null,
        last = D.at,
        n = 0;
    D.at = R.from;
    for (const c of R.path) {
        if (D.seen.includes(c)) continue; // une glissade y est déjà passée
        r = mapStep(c, at);
        if (r.why) break;
        last = c;
        n++;
        if (r.obj || r.herb || r.slid || r.full || r.page) break;
    }
    if (r && r.why && !n) D.at = last;
    return { r, c: n ? last : to, n };
}

// ---------------- les sacs gardés en mémoire ----------------
export function bagKeep(i) {
    const { D } = mapGame();
    if (!D.bag.length || i < 0 || i >= CARTE.bags) return false;
    more().bags[i] = [...D.bag];
    return true;
}
export function bagLoad(i) {
    const { D } = mapGame(),
        l = more().bags[i];
    if (D.trip || !l) return -1;
    D.bag = [];
    let miss = 0;
    for (const id of l) {
        if (D.bag.length >= bagSize()) break;
        if (!bagAdd(id)) {
            // il n'y en a plus : une autre provision de la même sorte
            const k = foodKind(id),
                other = Object.keys(state.inventory).find(x => foodKind(x) === k && bagLeft(x) > 0);
            if (!other || !bagAdd(other)) miss++;
        }
    }
    return miss;
}

// ---------------- les histoires vécues ----------------
export const taleSeen = (id, k) => {
    const T = more().tales;
    T[id] = (T[id] || 0) | (1 << k);
};
export const talesLived = () => EVENTS.filter(e => more().tales[e.id]).length;
export const taleStep = () => TALE_STEPS[more().step || 0] || null;
export function taleStepTake(at) {
    const s = taleStep();
    if (!s || talesLived() < s.at) return null;
    more().step = (more().step || 0) + 1;
    return mapPay(s.pay, at);
}

// ---------------- les tournées ----------------
const friends = () => Object.keys(mapGame().D.friends || {});
export const tourMax = () => CARTE.tourMax.filter(n => friends().length >= n).length;
export const tourList = () => more().tours.map((t, i) => ({ ...t, i, back: now() >= t.until }));
export const tourFree = () => friends().filter(id => WILD[id] && !more().tours.some(t => t.id === id));
export const tourHome = () => tourList().filter(t => t.back);
export function tourGo(id, kind) {
    const T = TOURS.find(x => x.id === kind);
    if (!T || !tourFree().includes(id) || more().tours.length >= tourMax()) return false;
    more().tours.push({ id, kind, until: now() + T.h * 3600000 });
    tick('tours');
    return true;
}
export function tourTake(i) {
    const t = tourList()[i];
    if (!t || !t.back) return null;
    const T = TOURS.find(x => x.id === t.kind),
        r = REGIONS.find(x => x.id === WILD[t.id].in),
        rnd = rndOf(`${t.id}:${t.until}`),
        pool = [...Object.keys(r.daily), ...Object.values(r.forage || FORAGE).flat()],
        items = {};
    for (let k = 0; k < T.rolls; k++) {
        const id = pool[Math.floor(rnd() * pool.length)];
        items[id] = (items[id] || 0) + (ITEMS[id].type === 'gem' ? 1 : 2 + Math.floor(rnd() * 3));
    }
    for (const id in items) state.inventory[id] = (state.inventory[id] || 0) + items[id];
    const known = T.herb ? herbsIn(r.id).filter(herbKnown) : [],
        herb = known[Math.floor(rnd() * known.length)] || '';
    if (herb) herbier().dry[herb] = (herbier().dry[herb] || 0) + 1;
    more().tours.splice(i, 1);
    return { id: t.id, items, herb };
}
// le jardin sauvage : un brin par panier
export function gardenTake(lands) {
    const out = {};
    for (const l of lands) {
        if (!workHas(l, 'jardin')) continue;
        const r = REGIONS.find(x => x.wonders.includes(l.id)),
            known = herbsIn(r.id).filter(herbKnown),
            id = known[Math.floor(rndOf(`${l.seed}:${dateKey(today())}`)() * known.length)];
        if (!id) continue;
        herbier().dry[id] = (herbier().dry[id] || 0) + 1;
        out[id] = (out[id] || 0) + 1;
    }
    return out;
}

// ---------------- les cartes postales ----------------
export const postCan = () => more().post !== dateKey(today());
export function postSend(vid) {
    if (!postCan() || !state.villagers[vid] || !mapLands().length) return false;
    const M = more();
    M.post = dateKey(today());
    M.posts[vid] = (M.posts[vid] || 0) + 1;
    M.stats.posts = (M.stats.posts || 0) + 1;
    addFriendship(vid, CARTE.post, null);
    return true;
}

// ---------------- la carte du monde ----------------
// ce qu'on sait d'une contrée, de 0 à 1 : merveilles, bête, plantes, relique, journal
export function regionPart(r) {
    const M = more(),
        found = new Set(mapLands().map(l => l.id)),
        herbs = herbsIn(r.id),
        pal = Object.keys(WILD).find(k => WILD[k].in === r.id);
    const got =
        2 * r.wonders.filter(w => found.has(w)).length +
        (mapGame().D.friends[pal] ? 1 : 0) +
        herbs.filter(herbKnown).length / 3 +
        relicParts(r.id) / CARTE.shards +
        (M.pages.includes(r.id) ? 1 : 0);
    return got / 8;
}

// ---------------- la presse prévient ----------------
// les plantes connues, à sortir aujourd'hui pour qu'elles donnent deux brins
export const herbReady = () =>
    herbPressed()
        .filter(p => herbKnown(p.id) && p.since >= HERBS[p.id].days[0] && p.since <= HERBS[p.id].days[1])
        .reduce((a, p) => a + p.n, 0);
// ce que demande un terrain aujourd'hui, avec la bête et la tisane choisies
export const landCost = k => {
    const { land } = mapGame(),
        c = land.t.indexOf(k);
    return c < 0 ? 0 : mapCost(c, land.start, true);
};
