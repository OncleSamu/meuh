// La carte blanche : une terre par semaine, tirée au sort et la même chez tout le monde.
// Partie rangée dans state.blanche : { wk, k, seed, at, seen, peek, nose, took, gave, road, done, holes, boat, won, treasure, full, name, day, bag, comp, trip },
// et ce qui reste d'une semaine à l'autre : { atlas, bless, basket, herbier, more } (more : systems/carte.js).
// Pendant un retour sur une terre de l'atlas, home garde celle de la semaine : { i, was }.
import { state } from '../core/state.js';
import { today } from '../core/clock.js';
import { dateKey } from '../core/format.js';
import { ANIMALS } from '../data/animals.js';
import { BLANCHE, EVENTS, FOODS, FOOD_TIERS, FORAGE, LANDS, MEETS, NEW_WEEK, ORDER, ORDER12, RANKS, REGIONS, TALENTS, WILD } from '../data/blanche.js';
import { HERBIER, HERBS } from '../data/herbier.js';
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/machines.js';
import { isAdult } from './animals.js';
import { isAway } from './port.js';
import { addXp, earn } from './player.js';
import { orderTarget, payItems } from './orders.js';
import { puzzleRand } from './puzzles.js';
import { fait } from './faits.js';
import { herbPageFull, herbPress, herbsOut, teaCount } from './herbier.js';
import {
    betGot,
    bondAdd,
    caveAt,
    caveLeave,
    extraAt,
    gardenTake,
    gearLvl,
    mapBet,
    mapSky,
    mapWeekly,
    more,
    moreSteps,
    pageTake,
    skyFx,
    taleSeen,
    tick,
    relicsDone,
    workHas,
} from './carte.js';
import { CARTE } from '../data/carte.js';

const { N } = BLANCHE;
const X = c => c % N,
    Y = c => Math.floor(c / N);
export const mapDist = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b));
export const mapNear = c => [Y(c) ? c - N : -1, X(c) < N - 1 ? c + 1 : -1, Y(c) < N - 1 ? c + N : -1, X(c) ? c - 1 : -1].filter(k => k >= 0);
export const mapHash = t => {
    let h = 2166136261;
    for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
};

// ---------------- la terre ----------------
function tryLand(rnd, region, wonder) {
    const int = n => Math.floor(rnd() * n),
        pick = l => l[int(l.length)],
        t = Array(N * N).fill('P');
    // les terrains, par taches
    const blob = (k, size) => {
        let edge = [int(N * N)];
        for (let i = 0; i < size && edge.length; i++) {
            const c = edge.splice(int(edge.length), 1)[0];
            t[c] = k;
            edge = edge.concat(mapNear(c).filter(n => t[n] !== k));
        }
    };
    for (const k of ['F', 'H', 'F', 'S', 'H', 'M', 'F', region.more, region.more]) blob(k, 5 + int(5));
    // la rivière descend de haut en bas et coupe la terre en deux
    let x = 4 + int(2);
    const banks = [];
    for (let y = 0; y < N; y++) {
        const to = Math.max(3, Math.min(N - 3, x + int(3) - 1));
        for (let k = Math.min(x, to); k <= Math.max(x, to); k++) t[y * N + k] = 'W';
        if (x === to && y && y < N - 1) banks.push(y * N + x);
        x = to;
    }
    const fords = banks.filter(c => t[c - 1] !== 'W' && t[c + 1] !== 'W');
    if (!fords.length) return null;
    const start = (2 + int(N - 4)) * N,
        ford = pick(fords);
    t[ford] = 'G';
    t[start] = 'P';
    // tout doit s'atteindre à pied, par le gué
    const reach = ok => {
        const got = new Set([start]);
        for (const c of got) for (const n of mapNear(c)) if (ok(t[n])) got.add(n);
        return got;
    };
    const all = reach(k => k !== 'W'),
        near = reach(k => k !== 'W' && k !== 'G');
    if (all.size !== t.filter(k => k !== 'W').length || near.size < 24 || mapDist(start, ford) < 4) return null;
    const obj = {},
        left = [...all].filter(c => c !== start && c !== ford && mapDist(c, start) > 1);
    const put = (o, ok) => {
        const l = left.filter(c => !obj[c] && ok(c));
        if (!l.length) return -1;
        const c = pick(l);
        obj[c] = o;
        return c;
    };
    const here = c => near.has(c),
        there = c => !near.has(c),
        any = () => true;
    // les pas qu'il faut, au mieux, pour aller jusqu'à chaque case : la merveille ne se trouve pas dès le premier matin
    const walk = { [start]: 0 };
    for (let go = true; go; ) {
        go = false;
        for (const c of all)
            for (const n of mapNear(c)) {
                const w = walk[c] + LANDS[t[n]].cost;
                if (t[n] !== 'W' && w < (walk[n] ?? 999)) {
                    walk[n] = w;
                    go = true;
                }
            }
    }
    const goal = put({ k: 'merveille', id: wonder }, c => there(c) && mapDist(c, start) > 6 && walk[c] >= BLANCHE.away);
    const far = c => mapDist(c, goal) > 2;
    const stones = [];
    const apart = c => far(c) && stones.every(s => mapDist(s, c) > 3);
    for (const side of [here, here, there]) stones.push(put({ k: 'borne' }, c => side(c) && apart(c)));
    const rest = [
        put({ k: 'passeuse' }, c => here(c) && mapNear(c).some(n => t[n] === 'W') && mapDist(c, start) > 2),
        put({ k: 'berger' }, c => here(c) && mapDist(c, start) > 2),
        put({ k: 'vue' }, c => far(c) && 'HM'.includes(t[c])),
        put({ k: 'parchemin' }, here),
        put({ k: 'coffre' }, here),
        put({ k: 'coffre' }, there),
        put({ k: 'coffre' }, there),
    ];
    if (goal < 0 || stones.includes(-1) || rest.includes(-1)) return null;
    // cinq petites histoires, jamais deux fois la même sur une terre
    const deck = l => l.map(e => [rnd(), e.id]).sort((a, b) => a[0] - b[0]);
    const tales = [...deck(EVENTS.filter(e => e.in === region.id)).slice(0, 2), ...deck(EVENTS.filter(e => !e.in)).slice(0, 3)];
    tales.forEach(([, id], i) => put({ k: 'histoire', id }, i % 2 ? there : here));
    for (let i = 0; i < 7; i++) {
        const c = put({ k: 'cueille' }, any);
        if (c >= 0) obj[c].id = pick((region.forage || FORAGE)[t[c]] || FORAGE[t[c]] || FORAGE.P);
    }
    const riddle = makeRiddle(
        t,
        ford,
        near,
        left.filter(c => !obj[c]),
        rnd,
    );
    return riddle && { t, obj, start, goal, ford, region, wonder, ...riddle };
}

// le trésor du parchemin : assez d'indices pour qu'une seule case convienne
const DIGITS = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
const SPOT = { P: 'dans l’herbe rase', F: 'sous les arbres', H: 'sur une hauteur', S: 'les pieds dans l’eau noire', M: 'là où la pierre est nue' };
const BESIDE = {
    W: 'à côté de la rivière',
    G: 'à côté du gué',
    F: 'à côté d’un bois',
    H: 'à côté d’une hauteur',
    S: 'à côté d’un marais',
    M: 'à côté de la montagne',
};
export function riddleHints(t, ford, near, c) {
    const next = (k, n) => mapNear(n).some(m => t[m] === k);
    const l = [[SPOT[t[c]], n => t[n] === t[c]]];
    for (const k in BESIDE) if (next(k, c)) l.push([BESIDE[k], n => next(k, n)]);
    if (!next('W', c)) l.push(['sans toucher la rivière', n => !next('W', n)]);
    const side = n => !X(n) || !Y(n) || X(n) === N - 1 || Y(n) === N - 1;
    l.push(side(c) ? ['tout au bord de la carte', side] : ['pas au bord de la carte', n => !side(n)]);
    l.push(near.has(c) ? ['de ce côté-ci de la rivière', n => near.has(n)] : ['de l’autre côté de la rivière', n => !near.has(n)]);
    const d = mapDist(c, ford);
    if (d > 1 && d < DIGITS.length) l.push([`à ${DIGITS[d]} cases du gué`, n => mapDist(n, ford) === d]);
    return l;
}
function makeRiddle(t, ford, near, spots, rnd) {
    const land = t.map((k, c) => c).filter(c => t[c] !== 'W' && t[c] !== 'G');
    for (let i = 0; i < 14 && spots.length; i++) {
        const c = spots.splice(Math.floor(rnd() * spots.length), 1)[0],
            hints = riddleHints(t, ford, near, c),
            used = [hints.shift()];
        let left = land.filter(used[0][1]);
        while (left.length > 1 && used.length < 4) {
            const best = hints.map(h => [left.filter(h[1]).length, h]).sort((a, b) => a[0] - b[0])[0];
            if (!best || best[0] === left.length) break;
            used.push(best[1]);
            left = left.filter(best[1][1]);
        }
        if (left.length === 1 && used.length > 1) return { treasure: c, riddle: used.map(h => h[0]) };
    }
    return null;
}
// une fois sur deux la terre est retournée : on n'arrive pas toujours du même côté
function turn(land, rnd) {
    const flip = rnd() < 0.5,
        swap = rnd() < 0.5;
    const to = c => {
        const x = flip ? N - 1 - X(c) : X(c);
        return swap ? x * N + Y(c) : Y(c) * N + x;
    };
    const t = [],
        obj = {};
    land.t.forEach((k, c) => (t[to(c)] = k));
    for (const c in land.obj) obj[to(+c)] = land.obj[c];
    return { ...land, t, obj, start: to(land.start), goal: to(land.goal), ford: to(land.ford), treasure: to(land.treasure) };
}
const turnOf = k => {
    const order = k >= NEW_WEEK ? ORDER12 : ORDER;
    return { order, n: (((k >= NEW_WEEK ? k - NEW_WEEK : k) % order.length) + order.length) % order.length };
};
// la contrée d'une semaine, sans dessiner la terre
export const regionFor = k => {
    const { order, n } = turnOf(k);
    return REGIONS[order[n]];
};
export const nextRegion = () => regionFor(Math.floor(dayNo(mapWeek()) / 7) + 1);
export function makeLand(seed, k = 0) {
    const rnd = puzzleRand(mapHash('blanche:' + seed)),
        { order, n } = turnOf(k),
        region = REGIONS[order[n]],
        wonder = region.wonders[order.indexOf(order[n]) === n ? 0 : 1];
    for (;;) {
        const l = tryLand(rnd, region, wonder);
        if (l) return { ...turn(l, rnd), seed, k };
    }
}
// les dernières terres demandées restent prêtes : celle de la semaine, et celle où l'on retourne
const kept = new Map();
const landOf = (seed, k) => {
    const key = `${seed}:${k}`;
    if (!kept.has(key)) {
        if (kept.size > 3) kept.delete(kept.keys().next().value);
        kept.set(key, makeLand(seed, k));
    }
    return kept.get(key);
};

// ---------------- la partie ----------------
export const blancheOpen = () => state.level >= BLANCHE.lvl;
const monday = () => {
    const d = today();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
};
export const mapWeek = () => dateKey(monday());
const dayNo = key => {
    const [y, m, d] = key.split('-').map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / 86400000);
};
export const mapDaysLeft = () => 7 - ((today().getDay() + 6) % 7);
const giveBack = D => {
    for (const id of (D.trip && D.trip.bag) || []) state.inventory[id] = (state.inventory[id] || 0) + 1;
    if (D.trip && D.trip.herbs) herbPress(D.trip.herbs);
};
export function newLand(seed, wk = mapWeek(), k = Math.floor(dayNo(wk) / 7)) {
    const old = state.blanche || {};
    giveBack(old);
    homeward(old);
    const land = landOf(seed, k);
    const atlas = old.atlas || [];
    if (old.won) {
        atlas.unshift(card(old));
        old.won = '';
    }
    state.blanche = {
        wk,
        k,
        seed,
        at: land.start,
        seen: [land.start, ...mapNear(land.start).filter(c => land.t[c] !== 'W')], // les abords du camp sont déjà peints
        peek: [],
        nose: [],
        took: [],
        gave: perk(old, 'boat') ? ['passeuse'] : [],
        road: [],
        holes: [],
        boat: perk(old, 'boat') > 0,
        won: '',
        treasure: false,
        full: false,
        name: '',
        day: '',
        bag: [],
        trip: null,
        comp: old.comp || '',
        atlas,
        bless: old.bless || {},
        basket: old.basket || '',
        friends: old.friends || {},
        herbier: old.herbier || {},
        more: old.more || {},
        herbs: [], // les plantes de l'expédition en cours : { at, id }
        tea: '',
        met: false,
        trips: 0,
        wild: null,
        log: null,
    };
}
// ---------------- retourner sur une terre de l'atlas ----------------
const LAND_KEYS = 'k seed at seen peek nose took gave road holes boat won treasure full name deco met wonDay wonWith wild herbs flags bridge works lw'.split(
    ' ',
);
const landsOf = D => {
    const atlas = D.home ? (D.atlas || []).map((l, i) => (i === D.home.i ? card(D) : l)) : D.atlas || [],
        week = D.home ? D.home.was : D;
    return week.won ? [card({ wk: D.wk, ...week }), ...atlas] : atlas;
};
// i : la place dans mapLands()
export function mapReturn(i) {
    const { D } = mapGame();
    if (D.home || !mapCanGo()) return false;
    const n = i - (D.won ? 1 : 0),
        l = D.atlas[n];
    if (!l || !l.seed) return false;
    const was = {},
        boat = perk(D, 'boat') > 0;
    for (const key of LAND_KEYS) {
        if (D[key] !== undefined) was[key] = D[key];
        delete D[key];
    }
    D.home = { i: n, was };
    const land = landOf(l.seed, l.k),
        seen = [...new Set([land.start, ...l.seen])],
        full = seen.filter(c => land.t[c] !== 'W').length === landCells(land),
        left = l.left || [];
    Object.assign(D, {
        k: l.k,
        seed: l.seed,
        lw: l.wk,
        at: land.start,
        seen,
        peek: [],
        nose: [],
        took: seen.filter(c => land.obj[c] && !MEETS[land.obj[c].k] && !['borne', 'merveille'].includes(land.obj[c].k) && !left.includes(c)),
        gave: l.gave || [],
        road: [],
        holes: [],
        boat: !!l.boat || boat,
        won: l.id,
        treasure: l.tr ?? l.stars - 1 - (full ? 1 : 0) > 0,
        full,
        name: l.name || '',
        deco: l.stars >= 3 ? 'bl_' + l.id : undefined,
        met: l.met ?? !!(D.friends || {})[wildOf(land.region)],
        wonDay: l.day,
        wonWith: l.with,
        wild: null,
        herbs: [],
        flags: [],
        bridge: l.bridge,
        works: l.works || {},
    });
    return true;
}
// la terre visitée retourne dans l'atlas, et celle de la semaine revient sur la table
function homeward(D) {
    if (!D.home) return;
    const { i, was } = D.home;
    if (D.atlas[i]) D.atlas[i] = card(D);
    for (const key of LAND_KEYS) delete D[key];
    Object.assign(D, was);
    delete D.home;
}
// la terre de la semaine n'est pas encore rangée : on y est déjà
export const mapIsWeek = i => {
    const { D } = mapGame();
    return i < ((D.home ? D.home.was : D).won ? 1 : 0);
};
export function mapStay() {
    const { D } = mapGame();
    if (!D.trip) homeward(D);
}
const card = D => ({
    wk: D.lw || D.wk,
    seed: D.seed,
    k: D.k,
    seen: [...D.seen],
    day: D.wonDay || '',
    name: D.name || '',
    id: D.won,
    stars: stars(D),
    with: D.wonWith || null,
    // ce qu'il faut pour y retourner
    tr: !!D.treasure,
    boat: !!D.boat,
    gave: [...(D.gave || [])],
    met: !!D.met,
    left: D.seen.filter(c => !D.took.includes(c) && (landOf(D.seed, D.k).obj[c] || {}).k === 'histoire'),
    bridge: D.bridge,
    works: D.works || {},
});
const stars = D => (D.won ? 1 : 0) + (D.treasure ? 1 : 0) + (D.full ? 1 : 0);
// le rang d'explorateur : les étoiles de toutes les terres, et les bêtes apprivoisées
const points = D => landsOf(D).reduce((a, l) => a + l.stars, 0) + Object.keys(D.friends || {}).length + (D === state.blanche ? relicsDone() : 0);
const perk = (D, k) => RANKS.reduce((a, r) => a + (points(D) >= r.at ? r[k] || 0 : 0), 0);
export function mapRank() {
    const n = points(mapGame().D),
        i = RANKS.filter(r => n >= r.at).length - 1;
    return { n, i, now: RANKS[i], next: RANKS[i + 1] || null };
}
export function mapGame() {
    const wk = mapWeek();
    if (!state.blanche || state.blanche.wk !== wk) newLand(wk, wk);
    const D = state.blanche;
    return { D, land: landOf(D.seed, D.k) };
}
export const mapStars = () => stars(mapGame().D);
export const mapObj = c => {
    const { D, land } = mapGame();
    return D.took.includes(c) ? null : thing(land, c);
};
const thing = (land, c) => land.obj[c] || extraAt(land, c);
export const regionOf = id => REGIONS.find(r => r.wonders.includes(id));
export const placeName = (land, k) => land.region.say[k] || LANDS[k].name;

// ---------------- la bête qui accompagne ----------------
const TALENT = {};
for (const k in TALENTS) for (const a of TALENTS[k].by) TALENT[a] = k;
export const talentOf = type => TALENT[type] || null;
// le chien, et la bête la plus attachée de chaque espèce qui a un talent
export function mapComps() {
    const best = {};
    for (const a of state.animals)
        if (TALENT[a.type] && isAdult(a) && !a.sick && !isAway(a) && (!best[a.type] || (a.love || 0) > (best[a.type].love || 0))) best[a.type] = a;
    const list = Object.values(best).map(a => ({
        id: a.uid,
        type: a.type,
        name: a.name,
        sort: ANIMALS[a.type].name,
        talent: TALENT[a.type],
        love: a.love || 0,
    }));
    if (state.dog && state.dog.owned) list.unshift({ id: 'dog', type: 'dog', name: state.dog.name, sort: 'Chien de ferme', talent: 'flair', love: 5 });
    return list;
}
export function mapComp() {
    const { D } = mapGame();
    if (D.trip) return D.trip.comp;
    const list = mapComps();
    return list.find(a => a.id === D.comp) || list[0] || null;
}
export function pickComp(id) {
    const { D } = mapGame();
    if (D.trip) return;
    D.comp = id;
    while (D.bag.length > bagSize()) D.bag.pop();
}
const talent = () => {
    const c = mapComp();
    return c ? c.talent : null;
};
export const bagSize = () => BLANCHE.bag + perk(mapGame().D, 'bag') + (talent() === 'bat' ? TALENTS.bat.bag : 0) + (teaFx('bag') || 0);

// la tisane de voyage : choisie avant de partir, bue au départ, elle dure toute l'expédition
export function mapTea() {
    const { D } = mapGame();
    if (D.trip) return D.trip.tea || '';
    return D.tea && teaCount(D.tea) ? D.tea : '';
}
const teaFx = k => {
    const t = mapTea();
    return t ? HERBS[t].fx[k] || 0 : 0;
};
export function pickTea(id) {
    const { D } = mapGame();
    if (D.trip) return;
    D.tea = id && teaCount(id) ? id : '';
    while (D.bag.length > bagSize()) D.bag.pop();
}

// la règle propre à chaque contrée
const rule = id => mapGame().land.region.rule.id === id;
// from : d'où l'on y entre ; plain : sans compter les cases faciles d'un plat
export function mapCost(c, from, plain = false) {
    const { D, land } = mapGame(),
        k = land.t[c],
        on = D.trip || plain,
        T = on ? talent() : null,
        swim = T === 'nage' || (on && teaFx('swim'));
    if (D.bridge === c) return 1;
    if (k === 'W' && !D.boat && !swim && !rule('maree')) return 0;
    if (D.trip && D.trip.easy && !plain) return 1;
    if (on && teaFx('cheap') && teaFx('cheap').includes(k)) return 1;
    if ((T === 'grimpe' && 'HM'.includes(k)) || (T === 'nage' && k === 'S') || (T === 'bois' && k === 'F')) return 1;
    if (k === 'W' && !D.boat) return swim ? 2 : 3;
    if (k === 'F' && rule('lianes') && land.t[from ?? D.at] === 'F') return 1;
    if (k === 'S' && rule('planches')) return 2;
    return rule('legerete') || (on && teaFx('light')) ? Math.min(2, LANDS[k].cost) : LANDS[k].cost;
}
// les cases au bord de ce qu'on connaît
export function mapEdge() {
    const { D } = mapGame(),
        seen = new Set(D.seen);
    return [...new Set(D.seen.flatMap(mapNear))].filter(c => !seen.has(c));
}
const landCells = land => land.t.filter(k => k !== 'W').length;
export function mapPart() {
    const { D, land } = mapGame();
    return D.seen.filter(c => land.t[c] !== 'W').length / landCells(land);
}
// ce que les bornes trouvées laissent possible pour la merveille
export function mapGuess() {
    const { D, land } = mapGame();
    if (D.won) return [];
    if (D.peek.includes(land.goal)) return [land.goal];
    const stones = D.seen.filter(c => land.obj[c] && land.obj[c].k === 'borne');
    if (!stones.length) return [];
    const known = new Set([...D.seen, ...D.peek, ...mapEdge().filter(c => !thing(land, c))]);
    return land.t.map((k, c) => c).filter(c => !known.has(c) && stones.every(s => mapDist(s, c) === mapDist(s, land.goal)));
}
export const hasRiddle = () => {
    const { D, land } = mapGame();
    return !D.treasure && D.seen.some(c => land.obj[c] && land.obj[c].k === 'parchemin');
};

// ---------------- les provisions ----------------
const KIND = {};
for (const k in FOODS) for (const m of FOODS[k].by) KIND[m] = k;
export function foodKind(id) {
    const r = RECIPES[id],
        it = ITEMS[id];
    if (!r || !it || it.type !== 'artisan') return null;
    const k = KIND[r.machine];
    // une confiture sort de la cuisine, mais ce n'est pas un plat ; une sauce seule ne se mange pas en route
    if (k === 'plat' && /^(Confiture|Gelée|Marmelade)/.test(it.name)) return 'pain';
    if (k === 'plat' && /^(Sauce|Pistou)/.test(it.name)) return null;
    return k || null;
}
export const foodSteps = id => FOODS[foodKind(id)].steps + FOOD_TIERS.filter(l => (RECIPES[id].lvl || 1) >= l).length;
const inBag = id => mapGame().D.bag.filter(k => k === id).length;
export const bagLeft = id => Math.floor(state.inventory[id] || 0) - inBag(id);
export const mapFoods = () =>
    Object.keys(RECIPES)
        .filter(id => foodKind(id) && (state.inventory[id] || 0) >= 1)
        .sort((a, b) => foodSteps(b) - foodSteps(a) || state.inventory[b] - state.inventory[a]);
export function bagAdd(id) {
    const { D } = mapGame();
    if (D.trip || D.bag.length >= bagSize() || !foodKind(id) || bagLeft(id) < 1) return false;
    D.bag.push(id);
    return true;
}
export function bagDrop(i) {
    const { D } = mapGame();
    if (!D.trip) D.bag.splice(i, 1);
}
// deux pains, un plat, une boisson : ce dont on a le plus
export function bagFill() {
    const { D } = mapGame(),
        list = mapFoods();
    const best = k => list.filter(id => (!k || foodKind(id) === k) && bagLeft(id) > 0).sort((a, b) => bagLeft(b) - bagLeft(a))[0];
    for (const k of ['pain', 'plat', 'boisson', 'pain', '', '', '', '']) {
        if (D.bag.length >= bagSize()) break;
        if (k && D.bag.filter(id => foodKind(id) === k).length >= (k === 'pain' ? 2 : 1)) continue;
        const id = best(k);
        if (id) bagAdd(id);
    }
}

// ---------------- l'expédition ----------------
export const mapCanGo = () => {
    const { D } = mapGame();
    return !D.trip && D.day !== dateKey(today());
};
// les pas du départ, avant de rien manger
export function startSteps() {
    const { D, land } = mapGame(),
        comp = mapComp(),
        T = comp && TALENTS[comp.talent],
        known = herbPageFull(land.region.id) ? HERBIER.page : 0; // une page d'herbier complète : on connaît le terrain
    return BLANCHE.walk + perk(D, 'steps') + ((T && T.steps) || 0) + (rule('airvif') ? 2 : 0) + teaFx('steps') + known + moreSteps(comp);
}
// jusqu'où mène ce sac, sans rien trouver en route
export const bagSteps = () => {
    const { D } = mapGame();
    return startSteps() + D.bag.reduce((a, id) => a + foodSteps(id) + feedMore(id), 0) + (D.bag.length ? skyFx('first') : 0);
};
const feedMore = id => (foodKind(id) === 'boisson' ? (rule('soif') ? 3 : 0) + gearLvl('gourde') + skyFx('drink') : 0) + teaFx('feed');
export function mapGo() {
    const { D } = mapGame();
    if (!mapCanGo()) return false;
    mapWeekly(); // les missions se tirent avant le premier départ
    const bag = [],
        comp = mapComp();
    for (const id of D.bag) {
        if ((state.inventory[id] || 0) < 1) continue;
        payItems([{ id, qty: 1 }]);
        bag.push(id);
    }
    const T = comp && TALENTS[comp.talent],
        tea = mapTea(),
        steps = startSteps(),
        bet = mapBet(),
        sky = mapSky();
    D.trip = {
        steps,
        sky: sky.id,
        bet: bet ? bet.id : '',
        easy: teaFx('easy'),
        bag,
        herbs: [],
        tea,
        rest: teaFx('rest'),
        found: 0,
        comp,
        uses: (T && T.uses) || 0,
    };
    if (tea) D.herbier.tea[tea]--;
    D.bag = [];
    D.day = dateKey(today());
    D.trips++;
    D.log = { from: D.seen.length, coins: 0, xp: 0, items: {}, tales: [], friend: '', herbs: 0, part: mapPart() };
    roam();
    sprout();
    sniff();
    // ce que la tisane montre dès le départ
    tick('trips');
    const look = Math.max(teaFx('look'), skyFx('look'), gearLvl('vue') === 3 ? 2 : 0);
    if (look) peek(D.at, look);
    if (teaFx('chest')) show('coffre', teaFx('chest'));
    if (teaFx('stone')) show('borne', teaFx('stone'));
    return true;
}
export function mapBack() {
    const { D } = mapGame();
    if (!D.trip) return null;
    if (D.trip.cave) caveLeave();
    // le pari d'Anselme se règle au retour
    const bet = mapBet(),
        won = bet && betGot() >= bet.n,
        prize = won ? pay(CARTE.bet) : null;
    giveBack(D);
    const { comp, bag, found } = D.trip,
        a = comp && state.animals.find(b => b.uid === comp.id);
    // une journée dehors ensemble, ça rapproche
    if (a && found && (a.love || 0) < 5) a.love = (a.love || 0) + 1;
    const bond = found ? bondAdd(comp) : 0,
        cases = D.seen.length - D.log.from,
        { stats } = more();
    stats.best = Math.max(stats.best || 0, cases);
    D.trip = null;
    D.wild = null;
    D.herbs = [];
    D.log.to = D.seen.length;
    // le carnet se lit encore une fois la terre rangée dans l'atlas
    D.log.view = { seed: D.seed, k: D.k, seen: [...D.seen], road: [...D.road], won: D.won, full: D.full, riddle: hasRiddle(), back: !!D.home };
    homeward(D);
    return { left: bag.length, found, comp, closer: !!(a && found), bond, bet: bet && { id: bet.id, won: !!won, coins: prize ? prize.coins : 0 } };
}
export const mapPeek = (c, d) => peek(c, d);
const peek = (c, d) => {
    const { D, land } = mapGame();
    const add = land.t.map((k, n) => n).filter(n => mapDist(n, c) <= d && !D.peek.includes(n));
    D.peek.push(...add);
    return add.filter(n => !D.seen.includes(n)).length;
};
// le chien sent ce qui se cache à deux cases, sans voir le paysage
function sniff() {
    const { D, land } = mapGame(),
        far = Math.max(talent() === 'flair' ? 2 : 0, teaFx('sniff'));
    if (!far) return;
    for (const c in land.obj) if (mapDist(+c, D.at) <= far && !D.nose.includes(+c)) D.nose.push(+c);
    for (const c of land.t.keys()) if (extraAt(land, c) && mapDist(c, D.at) <= far && !D.nose.includes(c)) D.nose.push(c);
    for (const h of D.herbs || []) if (mapDist(h.at, D.at) <= far && !D.nose.includes(h.at)) D.nose.push(h.at);
}
export function mapScout() {
    const { D } = mapGame();
    if (!D.trip || !D.trip.uses) return null;
    D.trip.uses--;
    return { saw: peek(D.at, BLANCHE.see) };
}
export function mapEat(i) {
    const { D } = mapGame(),
        id = D.trip && D.trip.bag[i];
    if (!id) return null;
    const k = foodKind(id);
    D.trip.bag.splice(i, 1);
    const steps = foodSteps(id) + feedMore(id) + (D.trip.ate ? 0 : skyFx('first')),
        easy = k === 'plat' ? BLANCHE.easy + teaFx('meal') : 0;
    D.trip.ate = true;
    D.trip.steps += steps;
    D.trip.easy += easy;
    return { id, k, steps, easy, saw: k === 'boisson' ? peek(D.at, BLANCHE.see + perk(D, 'see') + teaFx('gulp')) : 0 };
}
// la tisane de Jéricho : à bout de pas, il en revient, une seule fois
function rest() {
    const t = mapGame().D.trip;
    if (!t.rest || t.steps > 1) return false;
    t.steps += t.rested = t.rest;
    t.rest = 0;
    return true;
}
export const mapPay = (part, at) => pay(part, at);
export const mapStore = (id, q) => giveItem(id, q);
const pay = (part, at) => {
    const coins = Math.max(20, Math.round((orderTarget() * part) / 10) * 10),
        xp = Math.round(coins * BLANCHE.xp);
    earn(coins, at);
    addXp(xp, at);
    const l = state.blanche.trip && state.blanche.log;
    if (l) {
        l.coins += coins;
        l.xp += xp;
    }
    return { coins, xp };
};
const giveItem = (id, q) => {
    state.inventory[id] = (state.inventory[id] || 0) + q;
    const l = state.blanche.trip && state.blanche.log;
    if (l) l.items[id] = (l.items[id] || 0) + q;
};
// la troisième étoile : la merveille en décoration, à poser dans le champ
function crown() {
    const { D } = mapGame();
    if (stars(D) < 3 || D.deco) return null;
    D.deco = 'bl_' + D.won;
    state.decorInv[D.deco] = (state.decorInv[D.deco] || 0) + 1;
    return D.deco;
}
// entrer dans une case : on y va, on regarde, on ramasse
// free : la case offerte au bout d'une glissade
export function mapStep(c, at, free = false) {
    const { D, land } = mapGame();
    if (D.trip && D.trip.cave) return { why: 'cave' };
    if (D.seen.includes(c)) {
        D.at = c;
        const page = pageTake();
        return { again: true, obj: mapObj(c), page };
    }
    if (!D.trip || !mapEdge().includes(c)) return { why: D.trip ? 'far' : 'home' };
    const cost = free ? 0 : mapCost(c);
    if (!cost && !free) return { why: 'water' };
    if (D.trip.steps < cost) return { why: 'steps', need: cost };
    D.trip.steps -= cost;
    if (D.trip.easy && !free) D.trip.easy--;
    const near = mapNear(c).filter(n => D.seen.includes(n));
    const from = near.includes(D.at) ? D.at : near[0];
    D.road.push([from, c]);
    D.seen.push(c);
    fait('blanche');
    D.at = c;
    sniff();
    D.flags = (D.flags || []).filter(x => x !== c);
    tick('cases');
    if ('FH'.includes(land.t[c])) tick(land.t[c]);
    if (land.obj[c]) tick(land.obj[c].k);
    const o = land.obj[c],
        r = { cost, obj: o || (c === caveAt(land) ? { k: 'grotte' } : null), page: pageTake() };
    if (free) r.slid = true;
    if (mapHerb(c)) r.herb = mapHerb(c);
    if (rule('horizon') || teaFx('see')) peek(c, (rule('horizon') ? 1 : 0) + teaFx('see'));
    if (rule('lueur') && land.t[c] === 'M') r.lit = peek(c, 2);
    if (rule('geyser') && land.t[c] === 'S') D.trip.steps += r.boost = 5;
    if (o) {
        if (BLANCHE.pay[o.k]) Object.assign(r, pay(BLANCHE.pay[o.k] * (o.k === 'coffre' ? 1 + teaFx('coins') + skyFx('coins') : 1), at));
        if (o.k === 'merveille') {
            D.won = o.id;
            D.wonDay = dateKey(today());
            D.wonWith = D.trip.comp && { type: D.trip.comp.type, name: D.trip.comp.name };
            D.bless[o.id] = (D.bless[o.id] || 0) + 1;
            if (!D.basket) D.basket = dateKey(today());
        }
        if (o.k === 'borne') r.dist = mapDist(c, land.goal);
        if (o.k === 'vue') r.saw = peek(c, BLANCHE.far + Math.min(2, gearLvl('vue')));
        if (o.k === 'cueille') {
            r.qty = (o.id === 'amethyst' || o.id === 'quartz' ? 1 : 3) * (talent() === 'truffe' ? 2 : 1) * (rule('genereuse') ? 2 : 1) * (teaFx('forage') || 1);
            if (ITEMS[o.id].type !== 'gem') r.qty += skyFx('more');
            giveItem(o.id, r.qty);
        }
        if (['coffre', 'vue', 'cueille', 'parchemin'].includes(o.k)) D.took.push(c);
        if (!MEETS[o.k] && o.k !== 'histoire') D.trip.found++;
    }
    if (!D.full && mapPart() === 1) {
        D.full = true;
        r.full = pay(BLANCHE.pay.carte, at);
    }
    r.deco = crown();
    if (rest()) r.rest = D.trip.rested;
    // la glisse : tout droit, une case de plus, si la voie est libre
    const next = 2 * c - from;
    if (
        !free &&
        !r.obj &&
        !r.page &&
        !r.herb &&
        !r.full &&
        rule('glisse') &&
        land.t[c] === 'P' &&
        mapNear(c).includes(next) &&
        land.t[next] === 'P' &&
        !D.seen.includes(next)
    )
        return { rest: r.rest, ...mapStep(next, at, true) };
    return r;
}
// les plantes de la contrée : trois par expédition, à portée de marche, plutôt dans ce qu'on n'a pas encore peint
function sprout() {
    const { D, land } = mapGame(),
        out = herbsOut(land.region.id);
    D.herbs = [];
    if (!out.length) return;
    const rnd = puzzleRand(mapHash(`${land.seed}:herbes:${D.trips}`)),
        side = new Set([D.at]);
    for (const c of side) for (const n of mapNear(c)) if (land.t[n] !== 'W') side.add(n);
    const free = [...side].filter(c => land.t[c] !== 'G' && !thing(land, c) && c !== land.start && c !== land.treasure && !(D.wild && D.wild.at === c)),
        order = l => l.map(c => [rnd() + (D.seen.includes(c) ? 9 : 0) + (mapDist(c, D.at) > 5 ? 3 : 0), c]).sort((a, b) => a[0] - b[0]);
    // les rares d'abord, quand c'est leur heure
    const ids = [...out].sort((a, b) => !!HERBS[b].when - !!HERBS[a].when);
    for (let i = 0; i < HERBIER.perTrip + teaFx('herb'); i++) {
        const c = order(free.filter(k => mapDist(k, D.at) > 1 && D.herbs.every(h => mapDist(h.at, k) > 1)))[0];
        if (c) D.herbs.push({ at: c[1], id: ids[i] || out[Math.floor(rnd() * out.length)] });
    }
}
export const mapHerb = c => {
    const h = (mapGame().D.herbs || []).find(x => x.at === c);
    return h ? h.id : '';
};
export const bagRoom = () => {
    const { D } = mapGame();
    return D.trip ? bagSize() - D.trip.bag.length - herbRoom() : 0;
};
// les places que prennent les plantes : la boîte à herboriser en garde à part
export const herbRoom = () => {
    const n = (mapGame().D.trip.herbs || []).length;
    return Math.max(0, n - [0, 1, 2, 99][gearLvl('boite')]);
};
// cueillir : la plante prend une place dans le sac
export function mapPick() {
    const { D } = mapGame(),
        id = D.trip && mapHerb(D.at);
    if (!id || bagRoom() < 1) return null;
    D.herbs = D.herbs.filter(h => h.at !== D.at);
    (D.trip.herbs = D.trip.herbs || []).push(id);
    D.log.herbs = (D.log.herbs || 0) + 1;
    tick('herbs');
    D.trip.found++;
    return id;
}
// la bête sauvage de la contrée : chaque matin ailleurs, jamais loin de là où l'on part
export const wildOf = region => Object.keys(WILD).find(k => WILD[k].in === region.id);
function roam() {
    const { D, land } = mapGame();
    D.wild = null;
    if (D.met) return;
    // de notre côté de l'eau : on peut toujours la rejoindre
    const side = new Set([D.at]);
    for (const c of side) for (const n of mapNear(c)) if (!'WG'.includes(land.t[n])) side.add(n);
    const l = land.t
        .map((k, c) => c)
        .filter(
            c =>
                side.has(c) &&
                !'WG'.includes(land.t[c]) &&
                !thing(land, c) &&
                c !== land.start &&
                c !== land.treasure &&
                mapDist(c, D.at) > 2 &&
                mapDist(c, D.at) < 6,
        );
    const rnd = puzzleRand(mapHash(`${land.seed}:bete:${D.trips}`));
    if (l.length) D.wild = { at: l[Math.floor(rnd() * l.length)], bold: rnd() < 0.5 };
}
export function mapWild() {
    const { D, land } = mapGame();
    if (!D.trip || !D.wild) return null;
    const dist = mapDist(D.at, D.wild.at),
        dx = X(D.wild.at) - X(D.at),
        dy = Y(D.wild.at) - Y(D.at);
    return { id: wildOf(land.region), at: D.wild.at, dist, way: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'l’est' : 'l’ouest') : dy > 0 ? 'le sud' : 'le nord' };
}
// l'apprivoiser : avec une provision qu'elle aime, c'est sûr ; les mains vides, une chance sur deux
export function mapTame(food, at) {
    const { D } = mapGame(),
        w = mapWild();
    if (!w || w.dist) return null;
    if (food) {
        if (foodKind(food) !== WILD[w.id].likes || !D.trip.bag.includes(food)) return null;
        D.trip.bag.splice(D.trip.bag.indexOf(food), 1);
    } else {
        if (D.trip.steps < BLANCHE.stalk) return { why: 'steps', need: BLANCHE.stalk };
        D.trip.steps -= BLANCHE.stalk;
    }
    rest();
    const ok = !!food || D.wild.bold || teaFx('tame') > 0 || skyFx('tame') > 0;
    D.wild = null;
    if (!ok) return { id: w.id, fled: true };
    const first = !D.friends[w.id];
    D.met = true;
    tick('bete');
    D.friends[w.id] = (D.friends[w.id] || 0) + 1;
    D.trip.found++;
    D.log.friend = w.id;
    // la première fois, elle vient vivre à la ferme : une décoration à poser dans le champ
    if (first) state.decorInv['bl_' + w.id] = (state.decorInv['bl_' + w.id] || 0) + 1;
    return { id: w.id, first, ...pay(BLANCHE.pay.bete, at) };
}
// donner une provision à la personne de la case
export function mapGive(i) {
    const { D, land } = mapGame(),
        o = land.obj[D.at],
        M = o && MEETS[o.k],
        id = D.trip && D.trip.bag[i];
    if (!M || !id || D.gave.includes(o.k) || foodKind(id) !== M.wants) return null;
    D.trip.bag.splice(i, 1);
    D.gave.push(o.k);
    D.trip.found++;
    if (o.k === 'passeuse') D.boat = true;
    else show('coffre', 3);
    return { who: o.k, id };
}
// marquer sur la carte ce qui s'y cache encore : des coffres, des bornes
function show(kind, n) {
    const { D, land } = mapGame();
    const l = Object.keys(land.obj)
        .map(Number)
        .filter(c => land.obj[c].k === kind && !D.seen.includes(c) && !D.peek.includes(c));
    D.peek.push(...l.slice(0, n));
    return Math.min(n, l.length);
}
// l'histoire de la case où l'on est, tant qu'on n'a pas choisi
export function mapTale() {
    const { D } = mapGame(),
        o = mapObj(D.at);
    return o && o.k === 'histoire' ? EVENTS.find(e => e.id === o.id) : null;
}
export const taleFood = need => {
    const { D } = mapGame();
    return D.trip ? [...new Set(D.trip.bag)].filter(id => need === 'any' || foodKind(id) === need) : [];
};
// choisir : k, le choix ; id, la provision donnée s'il en faut une
export function mapChoose(k, id, at) {
    const { D, land } = mapGame(),
        e = mapTale(),
        o = e && e.opts[k];
    if (!o || !D.trip) return null;
    if (o.pas && D.trip.steps < o.pas) return { why: 'steps', need: o.pas };
    if (o.need) {
        if (!taleFood(o.need).includes(id)) return { why: 'food', need: o.need };
        D.trip.bag.splice(D.trip.bag.indexOf(id), 1);
    }
    D.trip.steps -= o.pas || 0;
    D.took.push(D.at);
    D.log.tales.push(e.title);
    tick('tales');
    taleSeen(e.id, k);
    D.trip.found++;
    const out = o.out[Math.floor(puzzleRand(mapHash(`${land.seed}:${e.id}:${k}`))() * o.out.length)],
        r = { t: out.t, gain: {} };
    if (out.steps) {
        r.gain.steps = Math.max(-D.trip.steps, out.steps);
        D.trip.steps += r.gain.steps;
    }
    if (rule('veillees')) {
        D.trip.steps += 2;
        r.gain.steps = (r.gain.steps || 0) + 2;
    }
    const told = teaFx('tale') + skyFx('tale');
    if (told) {
        D.trip.steps += told;
        r.gain.steps = (r.gain.steps || 0) + told;
    }
    if (out.easy) D.trip.easy += r.gain.easy = out.easy;
    if (out.see) r.gain.see = peek(D.at, out.see);
    if (out.coins) r.gain.coins = pay(out.coins, at).coins;
    if (out.chest) r.gain.chest = show('coffre', out.chest);
    if (out.item) {
        r.gain.item = [out.item, out.qty];
        giveItem(out.item, out.qty);
    }
    if (out.food) D.trip.bag.push((r.gain.food = 'bread'));
    if (rest()) r.gain.steps = (r.gain.steps || 0) + D.trip.rested;
    return r;
}
export const digCost = () => Math.max(0, BLANCHE.dig - gearLvl('pelle'));
export function mapDig(at) {
    const { D, land } = mapGame();
    if (!D.trip || !hasRiddle() || D.holes.includes(D.at) || land.t[D.at] === 'W') return null;
    const cost = talent() === 'truffe' || teaFx('dig') ? 0 : digCost();
    if (D.trip.steps < cost) return { why: 'steps', need: cost };
    D.trip.steps -= cost;
    D.holes.push(D.at);
    rest();
    if (D.at !== land.treasure) return { no: true };
    D.treasure = true;
    D.trip.found++;
    giveItem('nugget', 3);
    return { ...pay(BLANCHE.pay.tresor * (gearLvl('pelle') === 3 ? 1.5 : 1), at), deco: crown() };
}
// une terre de l'atlas, telle qu'on l'a laissée ; et la renommer
export function mapPage(i) {
    const l = mapLands()[i];
    return l && l.seed ? { ...l, land: makeLand(l.seed, l.k) } : null;
}
const cleanName = n => String(n).replace(/\s+/g, ' ').trim().slice(0, BLANCHE.nameMax);
export function nameLand(n) {
    const { D } = mapGame(),
        name = cleanName(n);
    if (!name || !D.won) return false;
    D.name = name;
    return true;
}

// ---------------- les terres découvertes ----------------
export const mapLands = () => {
    return landsOf(mapGame().D);
};
// renommer une terre de l'atlas
export function renameLand(i, n) {
    const { D } = mapGame(),
        name = cleanName(n),
        k = i - ((D.home ? D.home.was : D).won ? 1 : 0);
    if (!name) return false;
    if (k < 0) (D.home ? D.home.was : D).name = name;
    else if (D.home && D.home.i === k) D.name = name;
    else if (D.atlas[k]) D.atlas[k].name = name;
    return true;
}
// le panier : chaque terre envoie un peu de ce qui pousse chez elle, tous les jours
// douze terres au plus, celles qu'on a aménagées d'abord
const basketLands = () =>
    mapLands()
        .map((l, i) => [-Object.keys(l.works || {}).length, i, l])
        .sort((a, b) => a[0] - b[0] || a[1] - b[1])
        .slice(0, 12)
        .map(x => x[2]);
export function mapBasket() {
    const { D } = mapGame(),
        days = D.basket ? Math.max(0, Math.min(BLANCHE.basketDays, dayNo(dateKey(today())) - dayNo(D.basket))) : 0,
        items = {};
    for (const l of basketLands())
        for (const [id, q] of Object.entries(regionOf(l.id).daily)) items[id] = (items[id] || 0) + q * (workHas(l, 'sentier') ? 2 : 1) * Math.max(1, days);
    return { days, items };
}
export function mapBasketTake() {
    const { D } = mapGame(),
        b = mapBasket();
    if (!b.days) return null;
    for (const id in b.items) state.inventory[id] = (state.inventory[id] || 0) + b.items[id];
    D.basket = dateKey(today());
    return { items: b.items, herbs: gardenTake(basketLands()) };
}

// ce que la terre cache encore, hors merveille et trésor
export function mapLeft() {
    const { D, land } = mapGame(),
        n = k => Object.keys(land.obj).filter(c => land.obj[c].k === k && !D.seen.includes(+c)).length;
    return { borne: n('borne'), coffre: n('coffre'), histoire: n('histoire'), cueille: n('cueille'), vue: n('vue') };
}
