// La ferme d'un jour : le générateur « Composer ma ferme », les cartes gagnées et les fermes gardées.
import {
    JOUR,
    JOUR_BOOSTS,
    JOUR_DURATIONS,
    JOUR_EVENTS,
    JOUR_GOALS,
    JOUR_NAMES,
    JOUR_PRODUCTS,
    JOUR_RULES,
    JOUR_STARTS,
    JOUR_TERRAINS,
    JOUR_WEATHERS,
    jourNeeds,
} from '../data/jour.js';
import { JOUR_SEASONS, jourCfg, jourDecode, jourEncode, jourEventFits, jourFits, jourPrepare, jourWhyNot } from './jourgen.js';
import { ensureJour } from './jourplay.js';

// ---------------- les cartes ----------------
// chaque but, terrain, départ, contrainte, coup de pouce et événement est une carte
export const JOUR_CARDS = { goal: JOUR_GOALS, terrain: JOUR_TERRAINS, start: JOUR_STARTS, rule: JOUR_RULES, boost: JOUR_BOOSTS, event: JOUR_EVENTS };
export const JOUR_CARD_MAX = Object.values(JOUR_CARDS).reduce((a, l) => a + l.length, 0);
const cardsOf = cfg => [
    ['goal', cfg.goal],
    ['terrain', cfg.terrain],
    ['start', cfg.start],
    ...cfg.rules.map(id => ['rule', id]),
    ['boost', cfg.boost],
    ...(cfg.events ? cfg.events.map(e => e.id) : [cfg.event]).map(id => ['event', id]),
];
const known = (kind, id) => JOUR_CARDS[kind].some(x => x.id === id);
export function jourCards() {
    const J = ensureJour();
    if (J.cards && typeof J.cards === 'object') return J.cards;
    J.cards = {};
    // les médailles d'avant les cartes en donnent aussi
    if (J.gifts)
        for (const h of J.hist.filter(x => x.medal)) {
            const { f } = jourDecode(h.code);
            if (f) jourWinCards(jourCfg(f, h.code));
        }
    return J.cards;
}
export const jourHasCard = (kind, id) => (jourCards()[kind] || []).includes(id);
export const jourCardCount = kind =>
    (kind ? [kind] : Object.keys(JOUR_CARDS)).reduce((a, k) => a + (jourCards()[k] || []).filter(id => known(k, id)).length, 0);
// renvoie les cartes nouvelles : [[sorte, id], …]
export function jourWinCards(cfg) {
    const C = jourCards();
    const won = cardsOf(cfg).filter(([k, id]) => !(C[k] || []).includes(id));
    for (const [k, id] of won) (C[k] = C[k] || []).push(id);
    return won;
}
// le générateur s'ouvre après dix fermes du jour réussies
export const jourCompOpen = () => ensureJour().gifts >= JOUR.comp;

// ---------------- les fermes gardées ----------------
const favs = () => {
    const J = ensureJour();
    return (J.favs = Array.isArray(J.favs) ? J.favs : []);
};
export const jourFavs = () => favs();
export const jourIsFav = code => favs().some(x => x.code === code);
// garde ou relâche une ferme ; faux quand les vingt places sont prises
export function jourFav(code, title, dur) {
    const J = ensureJour();
    if (jourIsFav(code)) return !!(J.favs = favs().filter(x => x.code !== code));
    if (favs().length >= JOUR.favs) return false;
    const { f } = jourDecode(code);
    J.favs = [{ code, title, dur, goal: f ? JOUR_GOALS[f.goal].id : null }, ...favs()];
    return true;
}
// le nom d'une ferme vient de son code : le même chez tout le monde
export function jourName(code) {
    let h = 5381;
    for (const ch of code) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
    const [a, b] = JOUR_NAMES;
    return `${a[h % a.length]} ${b[Math.floor(h / 97) % b.length]}`;
}

// ---------------- composer ----------------
// les réglages, dans l'ordre de l'écran. list : ce qu'on choisit ; card : la carte qu'il faut avoir
export const JOUR_FIELDS = {
    dur: { name: 'Durée', list: JOUR_DURATIONS.map(x => x.id) },
    goal: { name: 'But', list: JOUR_GOALS.map(x => x.id), card: 'goal' },
    prod: { name: 'Produit', list: JOUR_PRODUCTS },
    terrain: { name: 'Terrain', list: JOUR_TERRAINS.map(x => x.id), card: 'terrain' },
    start: { name: 'Départ', list: JOUR_STARTS.map(x => x.id), card: 'start' },
    season: { name: 'Saison', list: JOUR_SEASONS },
    weather: { name: 'Météo', list: JOUR_WEATHERS.map(x => x.id) },
    r1: { name: 'Contrainte', list: JOUR_RULES.map(x => x.id), card: 'rule' },
    r2: { name: 'Contrainte', list: JOUR_RULES.map(x => x.id), card: 'rule' },
    r3: { name: 'Contrainte', list: JOUR_RULES.map(x => x.id), card: 'rule' },
    boost: { name: 'Coup de pouce', list: JOUR_BOOSTS.map(x => x.id), card: 'boost' },
    event: { name: 'Événement', list: JOUR_EVENTS.map(x => x.id), card: 'event' },
};
const RULE = ['r1', 'r2', 'r3'];
const rows = level => Object.keys(JOUR_FIELDS).filter(k => !RULE.includes(k) || RULE.indexOf(k) < level);
export const jourRows = (level, goal) => rows(level).filter(k => k !== 'prod' || JOUR_GOALS.find(g => g.id === goal).prod);
// ce que vaut un réglage dans une ferme
export const jourValue = (cfg, k) => (RULE.includes(k) ? cfg.rules[RULE.indexOf(k)] : k === 'prod' ? cfg.prod || null : cfg[k]);
const index = (k, id) => JOUR_FIELDS[k].list.indexOf(id) + (RULE.includes(k) ? 1 : 0);

const ASKS = { room: ['rule', 'small'], debtOff: ['rule', 'debt'], hint: ['goal', 'secret'] };
// ce qui ne vit qu'avec une bête au pré, ou qu'avec une machine
const PEN = ['hay', 'goldBeast', 'escape', 'birth', 'fox', ...JOUR_RULES.filter(r => r.dom === 'pen' && r.id !== 'noBeast').map(r => r.id)],
    SHOP = [
        'post',
        'faster',
        'copy',
        'less',
        'lot',
        'broken',
        'goldMach',
        'critic',
        'oldMach',
        'loan',
        ...JOUR_RULES.filter(r => r.dom === 'shop' && r.id !== 'noMach').map(r => r.id),
    ];
// une ferme décrite par ses réglages, changés un à un jusqu'à ce que tout se marie.
// lock : ce qui est choisi ; base : la ferme de départ, pour ne changer que le nécessaire. whys garde la raison du refus
function walk(lock, level, rnd, { tries, base, whys = {} }) {
    const keys = rows(level).filter(k => k !== 'event'),
        free = keys.filter(k => lock[k] == null);
    const any = k => {
        const l = JOUR_FIELDS[k].list;
        return Math.floor(rnd() * l.length) + (RULE.includes(k) ? 1 : 0);
    };
    const fresh = () => {
        const f = { v: JOUR.version, r1: 0, r2: 0, r3: 0, seed: Math.floor(rnd() * JOUR.seeds) };
        for (const k of keys) f[k] = lock[k] == null ? any(k) : index(k, lock[k]);
        return f;
    };
    // trois coups de pouce n'ont de sens qu'avec un autre réglage : on le vise s'il est libre
    const wish = ASKS[lock.boost],
        slot = wish && (wish[0] === 'rule' ? RULE.slice(0, level).find(k => free.includes(k)) : free.includes(wish[0]) && wish[0]);
    const ask = slot && [slot, wish[1]];
    const picks = Object.values(lock),
        pen = picks.some(x => PEN.includes(x)),
        shop = picks.some(x => SHOP.includes(x));
    const some = l => l[Math.floor(rnd() * l.length)];
    // un choix de pré ou d'atelier amène son terrain, son but et son produit
    const aim = f => {
        if (!pen && !shop) return;
        if (pen && free.includes('terrain') && !JOUR_TERRAINS[f.terrain].pen)
            f.terrain = some(JOUR_TERRAINS.map((t, i) => (t.pen ? i : -1)).filter(i => i >= 0));
        if (free.includes('goal') && !JOUR_GOALS[f.goal].prod) f.goal = some(JOUR_GOALS.map((g, i) => (g.prod ? i : -1)).filter(i => i >= 0));
        const has = id => (!pen || jourNeeds(id).beasts.length) && (!shop || jourNeeds(id).machines.length);
        if (!free.includes('prod') || has(JOUR_PRODUCTS[f.prod])) return;
        const l = jourFits(JOUR_TERRAINS[f.terrain], JOUR_DURATIONS[f.dur]).filter(has);
        if (l.length) f.prod = JOUR_PRODUCTS.indexOf(some(l));
    };
    let f = fresh();
    if (base) {
        const { f: b } = jourDecode(base);
        for (const k of free) if (b[k] || !RULE.includes(k)) f[k] = b[k];
    }
    const origin = base && f;
    for (let n = 1; n <= tries; n++) {
        if (n > 1 && n % 3) {
            if (ask) f[ask[0]] = index(...ask);
            aim(f);
        }
        // un produit libre se prend parmi ceux que ce terrain et cette durée permettent
        const fit = jourFits(JOUR_TERRAINS[f.terrain], JOUR_DURATIONS[f.dur]);
        if (lock.prod == null && fit.length && !fit.includes(JOUR_PRODUCTS[f.prod])) f.prod = JOUR_PRODUCTS.indexOf(fit[Math.floor(rnd() * fit.length)]);
        const cfg = jourCfg(f, '');
        let why = jourWhyNot(cfg);
        if (!why && lock.event && cfg.event !== lock.event) {
            // l'événement vient du hasard du code : on en cherche un qui donne celui-là
            why = 'un événement impossible ici';
            for (let j = 0; j < 90 && jourEventFits(lock.event, cfg); j++) {
                const g = { ...f, seed: Math.floor(rnd() * JOUR.seeds) },
                    c = jourCfg(g, '');
                if (c.event !== lock.event) continue;
                if (!jourWhyNot(c)) return { f: g, cfg: c };
            }
        }
        if (!why) return { f, cfg };
        // la première raison, celle du choix lui-même, est la bonne à donner
        whys.first = whys.first || why;
        if (base ? n % 3 === 0 : n % 40 === 0) f = fresh();
        else {
            // on repart souvent de la ferme de départ, en changeant de un à cinq réglages libres
            f = { ...(base && n % 5 ? origin : f), seed: Math.floor(rnd() * JOUR.seeds) };
            for (let j = 1 + Math.floor(rnd() * (base ? 5 : 2)); j > 0 && free.length; j--) {
                const k = free[Math.floor(rnd() * free.length)];
                f[k] = any(k);
            }
        }
    }
    return null;
}
// { code, cfg, robot } ou { why }
export function jourCompose(lock, level, { rnd = Math.random, base = null } = {}) {
    const whys = {};
    for (let k = 0; k < 12; k++) {
        const x = walk(lock, level, rnd, { tries: k ? 400 : 2500, base: k ? null : base, whys });
        if (!x) break;
        const robot = jourPrepare(x.cfg);
        if (!robot) continue;
        x.cfg.code = jourEncode(x.f);
        return { code: x.cfg.code, cfg: x.cfg, robot };
    }
    return { why: main(whys) };
}
// change un seul élément d'une ferme tirée, et garde tout le reste autant que possible
export function jourSwap(o, k, rnd = Math.random) {
    const level = o.cfg.rules.length,
        now = jourValue(o.cfg, k);
    const keys = jourRows(level, o.cfg.goal).filter(x => x !== 'event' && x !== k);
    // d'abord sans toucher à rien d'autre, puis en laissant bouger ce qui bloque
    for (const loose of [[], ['prod', 'season', 'weather'], ['prod', 'season', 'weather', 'boost', 'start'], ['prod', 'season', 'weather', 'boost', 'start', 'r1', 'r2', 'r3', 'terrain']]) {
        const lock = Object.fromEntries(keys.filter(x => !loose.includes(x)).map(x => [x, jourValue(o.cfg, x)]).filter(x => x[1] != null));
        const pool = JOUR_FIELDS[k].list.filter(id => id !== now && !(RULE.includes(k) && o.cfg.rules.includes(id)));
        for (let t = 0; t < 14 && pool.length; t++) {
            const [id] = pool.splice(Math.floor(rnd() * pool.length), 1),
                x = walk({ ...lock, [k]: id }, level, rnd, { tries: loose.length ? 120 : 24, base: o.code });
            if (!x) continue;
            const robot = jourPrepare(x.cfg);
            if (!robot) continue;
            x.cfg.code = jourEncode(x.f);
            return { code: x.cfg.code, cfg: x.cfg, robot };
        }
    }
    return null;
}
const main = whys => whys.first || 'une ferme qui ne donne rien';
// pour chaque choix d'un réglage : null s'il se marie avec ce qui est déjà choisi, sinon la raison
export function jourChoices(k, lock, level, base, { rnd = Math.random, ids = JOUR_FIELDS[k].list } = {}) {
    // un autre terrain ou un autre but demande souvent de tout changer autour : on cherche plus loin
    const wide = ['goal', 'terrain', 'start'].includes(k);
    const rest = { ...lock, [k]: null },
        out = {};
    for (const id of ids) {
        if (JOUR_FIELDS[k].card && !jourHasCard(JOUR_FIELDS[k].card, id)) {
            out[id] = 'card';
            continue;
        }
        const whys = {};
        out[id] = walk({ ...rest, [k]: id }, level, rnd, { tries: wide ? 700 : 240, base, whys }) ? null : main(whys);
    }
    return out;
}
