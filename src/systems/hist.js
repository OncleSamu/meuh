// Les fermes à histoire : les chapitres, les choix, les fins, et le domaine qui se vend dans la ferme à l'envers.
// La partie est celle de la ferme d'un jour (systems/jour.js) ; R.hist garde ce qui n'appartient qu'à l'histoire :
// { id, n (chapitre), due (son échéance), got (apporté), paid, asked, flags (les choix), ok (chapitres complets), scene, … }
// scene : ce qui attend une réponse, le temps s'arrête. open : un chapitre commence ; end : il vient de finir
import { state } from '../core/state.js';
import { ITEMS } from '../data/items.js';
import { MACHINES } from '../data/machines.js';
import { ANIMALS } from '../data/animals.js';
import { COLS, DECOS } from '../data/farm.js';
import { JOUR_CROPS, jourPrice } from '../data/jour.js';
import { HISTOIRES, HIST_GIFT } from '../data/histoires.js';
import { ENVERS, ENVERS_SHARE } from '../data/envers.js';
import { add, finish, jourPlotOpen, newBeast, newEvent, newJour, newMach, one, plot, say } from './jour.js';
import { jourAddFx } from './jourfx.js';
import { jourMerge } from './jourgen.js';
import { jourPlay, jourPut } from './jourplay.js';
import { jourGiveRare } from './jourrun.js';

const TALES = {};
for (const h of [...HISTOIRES, ...ENVERS]) TALES[h.id] = h;
export const histTale = id => TALES[id] || null;
export const histEnvers = h => !!h.estate;
// l'histoire d'une partie : une des nôtres, ou celle d'un ami, gardée avec la partie
export const histOf = R => R.hist.tale || TALES[R.hist.id];

// ---------------- le carnet ----------------
export function ensureHist() {
    const J = state.hist && typeof state.hist === 'object' ? state.hist : (state.hist = {});
    J.n = J.n || 0;
    for (const k of ['ends', 'mine']) J[k] = J[k] && typeof J[k] === 'object' ? J[k] : {};
    J.friends = Array.isArray(J.friends) ? J.friends : [];
    J.drafts = Array.isArray(J.drafts) ? J.drafts : [];
    return J;
}
export const histSeen = id => ensureHist().ends[id] || [];
export const histCount = list => list.reduce((a, h) => a + histSeen(h.id).length, 0);
// sous la tuile du menu
export const histSub = () => {
    const all = [...HISTOIRES, ...ENVERS],
        n = histCount(all);
    return n ? `${n} fin${n > 1 ? 's' : ''} sur ${histMax(all)}` : 'Des choix, des fins';
};
export const histMax = list => list.reduce((a, h) => a + h.ends.length, 0);

// ---------------- commencer ----------------
const landOf = h => {
    const L = h.land,
        rows = L.shape.split(' ');
    return { ...L, name: h.name, icon: ['ui', 'histLivre'], desc: '', plots: rows.length * COLS, trees: (L.trees || []).length };
};
const total = h => h.ch.filter(c => !c.not).reduce((a, c) => a + c.sec, 0);
export function histCfg(h, seed = 1) {
    const trees = h.land.trees || [];
    return {
        ...{ v3: true, code: '', story: h.id, dur: 'm20', goal: 'fortune', terrain: 'field', start: 'hist', land: landOf(h) },
        ...{ season: h.season, weather: h.weather, skies: ['sun', 'cloud', 'rain', 'sun'], rules: [...(h.rules || [])] },
        ...{ list: [], qty: [], prod: null, need: jourMerge([]), crops: Object.keys(h.seeds || {}), trees },
        ...{ beasts: [...new Set(h.beasts || [])], extra: [], mess: [], bulk: null, boost: 'fert', event: null, eventAt: 0, treasure: 150 },
        ...{ asks: [], more: [], stars: [], seed },
    };
}
export function histBegin(h, tale = false, seed = 1 + Math.floor(Math.random() * 60000)) {
    const cfg = histCfg(h, seed);
    if (!cfg.crops.length)
        cfg.crops = JOUR_CROPS.filter(x => x.seasons.includes(h.season))
            .slice(0, 3)
            .map(x => x.id);
    const R = newJour(cfg);
    Object.assign(R, {
        money: h.money || 0,
        seeds: { ...h.seeds },
        stock: { ...h.stock },
        beasts: (h.beasts || []).map(newBeast),
        machs: (h.machs || []).map(newMach),
        dur: total(h),
        boost: true,
        kept: 0,
        sel: cfg.crops[0] || null,
        ev: newEvent({ id: null, at: 0 }),
    });
    R.hist = { id: h.id, n: -1, due: 0, from: 0, got: {}, paid: 0, ask: {}, coins: 0, flags: [], ok: 0, log: [], sold: [], next: {}, scene: null };
    if (tale) R.hist.tale = h;
    if (h.estate) {
        for (const o of h.estate.own) if (o.fx) jourAddFx(R, o.fx);
        // on sait le domaine pressé de vendre : le marché en profite
        jourAddFx(R, { sell: -h.estate.rush });
        R.hist.worth = histWorth(R);
    }
    nextChapter(R);
    return R;
}
// prend la place de la ferme à histoire en cours. code : celle d'un ami
export function histStart(h, code = null) {
    return jourPut('hist', { R: histBegin(h, !!code), robot: 0, code, run: false, day: null });
}
export const histPlay = () => jourPlay('hist');
// une histoire commencée, pas finie
export const histBusy = () => {
    const p = histPlay();
    return !!p && !p.R.done;
};

// ---------------- les chapitres ----------------
const holds = (R, x) => (!x.when || R.hist.flags.includes(x.when)) && (!x.not || !R.hist.flags.includes(x.not));
export const histChapter = R => histOf(R).ch[R.hist.n];
// où l'on en est : [chapitre, combien il y en a sur ce chemin]
export function histStepOf(R) {
    const all = histOf(R)
        .ch.map((c, k) => k)
        .filter(k => (k <= R.hist.n ? R.hist.log.some(l => l.n === k) || k === R.hist.n : holds(R, histOf(R).ch[k])));
    return [all.indexOf(R.hist.n) + 1, all.length];
}
const least = (o, k, n) => (o[k] = Math.max(1, (o[k] || 0) + n));
function nextChapter(R) {
    const H = R.hist,
        all = histOf(R).ch;
    let n = H.n + 1;
    while (n < all.length && !holds(R, all[n])) n++;
    if (n >= all.length) return histFinish(R);
    const c = all[n],
        X = H.next;
    H.n = n;
    H.ask = { ...c.ask };
    for (const [id, k] of Object.entries(X.more || {})) least(H.ask, id, k);
    for (const [id, k] of Object.entries(X.less || {})) if (H.ask[id]) least(H.ask, id, -k);
    Object.assign(H, { got: {}, paid: 0, coins: (c.coins || 0) + (X.due || 0), mids: 0, next: {}, from: R.t, due: R.t + Math.max(60, c.sec + (X.sec || 0)) });
    // les parties se rallongent, jamais l'inverse : la fin vient des chapitres, pas de l'heure
    R.dur = Math.max(R.dur, H.due);
    if (c.start) histApply(R, c.start);
    const need = jourMerge(Object.keys(H.ask));
    R.cfg.need = need;
    H.scene = { k: 'open', say: H.said || null };
    H.said = null;
}
export const histLack = (R, id) => Math.max(0, R.hist.ask[id] - (R.hist.got[id] || 0));
export const histDebt = R => Math.max(0, R.hist.coins - R.hist.paid);
// la part de la demande déjà apportée, de 0 à 1
export function histShare(R) {
    const H = R.hist,
        parts = Object.keys(H.ask).map(id => 1 - histLack(R, id) / H.ask[id]);
    if (H.coins) parts.push(H.paid / H.coins);
    return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 1;
}
// ce que le robot doit encore faire ; rien pour une échéance en pièces
export function histWants(R) {
    const out = {};
    for (const id of Object.keys(R.hist.ask)) {
        const n = histLack(R, id) - (R.stock[id] || 0);
        if (n > 0) out[id] = n;
    }
    return Object.keys(out).length ? out : null;
}
// chaque seconde : les imprévus du chapitre, puis son échéance
export function histStep(R) {
    const H = R.hist,
        c = histChapter(R);
    let changed = false;
    for (const mids = c.mid || []; H.mids < mids.length && R.t >= H.from + (H.due - H.from) * mids[H.mids].at; ) {
        const m = mids[H.mids++];
        if (!holds(R, m)) continue;
        histApply(R, m.do);
        R.note = m.say;
        changed = true;
    }
    if (R.t < H.due) return changed;
    endChapter(R);
    return true;
}
function endChapter(R) {
    const H = R.hist,
        c = histChapter(R),
        share = histShare(R);
    const res = share >= 1 ? 'win' : share >= 0.5 && c.part ? 'part' : 'lose';
    H.log.push({ n: H.n, res });
    if (res === 'win') {
        H.ok++;
        if (c.gain) R.money += c.gain;
    }
    const took = H.coins && res !== 'win' ? seize(R) : null;
    H.scene = { k: 'end', res, took, gain: res === 'win' ? c.gain || 0 : 0 };
}

// ---------------- apporter ----------------
export const histCanGive = R => Object.keys(R.hist.ask).some(id => histLack(R, id) > 0 && R.stock[id] > 0);
function closeIfDone(R) {
    if (histShare(R) >= 1) endChapter(R);
    return true;
}
export const histGive = R =>
    one(R, () => {
        if (!histCanGive(R)) return say(R, 'Rien à apporter pour l’instant.');
        for (const id of Object.keys(R.hist.ask)) {
            const n = Math.min(histLack(R, id), R.stock[id] || 0);
            if (n > 0) {
                R.stock[id] -= n;
                add(R.hist.got, id, n);
            }
        }
        return closeIfDone(R);
    });
export const histPay = R =>
    one(R, () => {
        const n = Math.min(histDebt(R), Math.floor(R.money));
        if (n <= 0) return say(R, 'La caisse est vide.');
        R.money -= n;
        R.hist.paid += n;
        return closeIfDone(R);
    });

// ---------------- les scènes ----------------
export const histScene = R => (R && R.hist && !R.done && R.hist.scene) || null;
export const histChoices = R => {
    const s = histScene(R),
        c = histChapter(R);
    return s && s.k === 'end' && c.then ? c.then.opts : [];
};
// « Continuer » : le chapitre part, ou le suivant se présente
export function histGo(R) {
    const s = histScene(R);
    if (!s || histChoices(R).length) return false;
    if (s.k === 'open') R.hist.scene = null;
    else {
        R.hist.scene = null;
        nextChapter(R);
    }
    return true;
}
export function histChoose(R, id) {
    const x = histChoices(R).find(o => o.id === id);
    if (!x) return false;
    if (x.cost && R.money < x.cost) return say(R, 'Pas assez de pièces.');
    R.money -= x.cost || 0;
    R.hist.flags.push(id);
    R.hist.said = x.say;
    if (x.do) histApply(R, x.do);
    R.hist.scene = null;
    nextChapter(R);
    return true;
}

// ---------------- ce que fait un choix ou un imprévu ----------------
const FOREVER = 1e12;
function histApply(R, x) {
    const T = R.cfg.land,
        X = R.hist.next;
    if (x.coins) R.money += x.coins;
    if (x.fx) jourAddFx(R, x.fx);
    for (const [id, n] of Object.entries(x.stock || {})) add(R.stock, id, n);
    if (x.pen) T.pen = true;
    for (const id of x.beasts || []) R.beasts.push(newBeast(id));
    for (const id of x.drop || []) {
        const k = R.beasts.findIndex(b => b.id === id);
        if (k >= 0) R.beasts.splice(k, 1);
    }
    for (const id of x.machs || []) if (!R.machs.some(m => m.type === id)) R.machs.push(newMach(id));
    for (const id of x.machs2 || []) R.machs.push(newMach(id));
    if (x.plots) for (let k = 0; k < x.plots; k++) R.plots.push(plot({}));
    if (x.shut)
        R.plots
            .filter((p, i) => jourPlotOpen(R, i))
            .slice(-x.shut)
            .forEach(p => Object.assign(p, plot({ shut: true })));
    if (x.lose)
        R.plots
            .filter(p => p.id)
            .slice(0, x.lose)
            .forEach(p => Object.assign(p, plot({ last: p.id })));
    if (x.dry) R.plots.forEach(p => p.id && !p.ready && (p.wet = false));
    if (x.halve) R.stock[x.halve] = Math.floor((R.stock[x.halve] || 0) / 2);
    if (x.broken && R.machs.length) (R.machs.find(m => m.q.length) || R.machs[0]).broken = true;
    if (x.weather) R.cfg.weather = x.weather;
    if (x.clerk) R.clerk = FOREVER;
    // pour le chapitre suivant
    if (x.sec) X.sec = (X.sec || 0) + x.sec;
    if (x.due) X.due = (X.due || 0) + x.due;
    if (x.more) X.more = { ...X.more, ...x.more };
    if (x.less) X.less = { ...X.less, ...x.less };
}

// ---------------- la fin ----------------
export function histEnding(R) {
    const H = R.hist,
        h = histOf(R),
        left = h.estate ? histKept(R) : 1;
    return h.ends.find(
        e =>
            (e.has || []).every(f => H.flags.includes(f)) &&
            (e.not || []).every(f => !H.flags.includes(f)) &&
            H.ok >= (e.ok || 0) &&
            left >= (e.keep || 0) &&
            (!e.kept || !H.sold.includes(e.kept)),
    );
}
function histFinish(R) {
    R.hist.end = histEnding(R).id;
    finish(R);
}
// la partie est finie : la fin s'écrit au carnet, et le cadeau part dans la vraie ferme
export function histRecord(p) {
    const J = ensureHist(),
        H = p.R.hist,
        h = histOf(p.R);
    J.n++;
    if (H.tale) {
        const f = J.friends.find(x => x.code === p.code);
        if (f) f.end = f.end === 'win' ? 'win' : H.end;
        return;
    }
    const seen = J.ends[h.id] || [],
        fresh = !seen.includes(H.end);
    p.fresh = fresh;
    p.first = !seen.length;
    p.gift = [];
    if (!fresh) return;
    J.ends[h.id] = [...seen, H.end];
    if (!p.first) return jourGiveRare(HIST_GIFT.again, p.gift, J.n);
    state.decorInv[h.deco] = (state.decorInv[h.deco] || 0) + 1;
    p.gift.push({ icon: ['ui', h.deco], name: DECOS[h.deco].name, n: 1 });
    // une ferme toute neuve reçoit de quoi démarrer
    if (state.level < HIST_GIFT.newbie) {
        state.money += HIST_GIFT.coins;
        state.seeds.wheat = (state.seeds.wheat || 0) + HIST_GIFT.seeds;
        p.gift.push({ icon: ['ui', 'coin'], name: 'Pièces', n: HIST_GIFT.coins }, { icon: ['seed', 'wheat'], name: 'Graines de blé', n: HIST_GIFT.seeds });
    }
}

// ---------------- le domaine à vendre ----------------
const rowsOf = R => Math.floor(R.plots.length / COLS);
const worthOf = cost => Math.round((jourPrice(cost) * ENVERS_SHARE) / 5) * 5;
// ce qui se vend encore : [{ key, name, icon, n, price, note }]
export function histEstate(R) {
    const E = histOf(R).estate,
        out = [];
    if (!E) return out;
    for (const o of E.own) if (!R.hist.sold.includes(o.id)) out.push({ key: `own:${o.id}`, name: o.name, icon: o.icon, n: 1, price: o.price, note: o.note });
    if (rowsOf(R) > 1)
        out.push({
            key: 'row',
            name: 'Une rangée du champ',
            icon: ['ui', 'jParcelles'],
            n: rowsOf(R) - 1,
            price: E.row,
            note: 'Six parcelles, avec ce qui y pousse',
        });
    const group = (list, kind, book) => {
        const by = {};
        for (const id of list) by[id] = (by[id] || 0) + 1;
        for (const [id, n] of Object.entries(by))
            out.push({ key: `${kind}:${id}`, name: book[id].name, icon: [kind, id], n, price: worthOf(book[id].cost), note: '' });
    };
    group(
        R.beasts.map(b => b.id),
        'animal',
        ANIMALS,
    );
    group(
        R.machs.map(m => m.type),
        'machine',
        MACHINES,
    );
    const trees = {};
    for (const x of R.trees) trees[x.id] = (trees[x.id] || 0) + 1;
    for (const [id, n] of Object.entries(trees))
        out.push({
            key: `tree:${id}`,
            name: `L’arbre : ${ITEMS[id].name.toLowerCase()}`,
            icon: ['item', id],
            n,
            price: E.tree,
            note: 'Il part avec ses racines',
        });
    return out;
}
export const histWorth = R => histEstate(R).reduce((a, x) => a + x.price * x.n, 0);
export const histKept = R => Math.min(1, histWorth(R) / R.hist.worth);
function take(R, key) {
    const [kind, id] = key.split(':'),
        E = histOf(R).estate;
    if (kind === 'own') {
        const o = E.own.find(x => x.id === id);
        R.hist.sold.push(id);
        if (o.fx) jourAddFx(R, Object.fromEntries(Object.entries(o.fx).map(([k, v]) => [k, -v])));
    }
    if (kind === 'row') R.plots.splice((rowsOf(R) - 1) * COLS);
    // une bête au repos part avant une bête qui travaille ; une machine rend ce qu'elle a fini
    if (kind === 'animal') {
        const mine = R.beasts.filter(b => b.id === id);
        R.beasts.splice(R.beasts.indexOf(mine.find(b => !b.fed) || mine[0]), 1);
    }
    if (kind === 'machine') {
        const [m] = R.machs.splice(
            R.machs.findIndex(x => x.type === id),
            1,
        );
        for (const [k, n] of Object.entries(m.out)) add(R.stock, k, n);
    }
    if (kind === 'tree')
        R.trees.splice(
            R.trees.findIndex(x => x.id === id),
            1,
        );
}
export const histSell = (R, key) =>
    one(R, () => {
        const x = histEstate(R).find(e => e.key === key);
        if (!x) return false;
        take(R, key);
        R.money += x.price;
        return true;
    });
// l'échéance est passée : la caisse, puis ce qui vaut le plus, à moitié prix, jusqu'à couvrir le reste
function seize(R) {
    const H = R.hist,
        cash = Math.min(histDebt(R), Math.floor(R.money)),
        took = [];
    R.money -= cash;
    let left = histDebt(R) - cash;
    while (left > 0) {
        const x = histEstate(R).sort((a, b) => b.price - a.price)[0];
        if (!x) break;
        take(R, x.key);
        left -= x.price / 2;
        took.push({ icon: x.icon, name: x.name });
    }
    H.paid = H.coins;
    // ce que la saisie rapporte en trop revient en caisse
    if (left < 0) R.money += Math.round(-left);
    return took;
}
