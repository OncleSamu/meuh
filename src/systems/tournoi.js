// Le tournoi de poker de la semaine (1.284). Deux tables au début ; l'autre joue une main pendant la vôtre.
// Tout est rangé dans state.casino.tn : un tournoi quitté au milieu reprend à la même main, même la semaine suivante.
import { state } from '../core/state.js';
import { buzz, sfx } from '../core/bus.js';
import { PLAYERS } from '../data/cartes.js';
import { TOURNOI } from '../data/tournoi.js';
import { casino } from './casino.js';
import { pokerOpen } from './cartes.js';
import { weekKey } from './events.js';
import { villagerHere } from './home.js';
import { pokerAct, pokerChoice, pokerDeal, pokerStreet } from './poker.js';

// tn : { cur, week, wins, log: [{ w, place, first }] }
// cur : { w, n: mains jouées, me, seats: [{ id, stack, place }], btn: la place du bouton, other: [{ id, stack }], obtn, out: [id], total, come, final, h, done }
export function trn() {
    const c = casino();
    return (c.tn = c.tn || { cur: null, week: '', wins: 0, log: [] });
}
export const trnTable = () => trn().cur;
export const trnReady = () => pokerOpen() && !trn().cur && trn().week !== weekKey();
export const trnLevel = (n = Math.max(0, (trnTable() || { n: 1 }).n - 1)) => Math.min(TOURNOI.blinds.length - 1, Math.floor(n / TOURNOI.every));
export const trnBlinds = () => TOURNOI.blinds[trnLevel()];
// combien de mains avant la prochaine hausse, une fois celle-ci finie
export const trnRise = () => TOURNOI.every - ((Math.max(1, trnTable().n) - 1) % TOURNOI.every) - 1;
export const trnAlive = () => trnTable().total - trnTable().out.length;
const playing = k => !!(k && k.h && k.h.ph !== 'end');
export const trnCanDeal = () => !!trnTable() && !trnTable().done && !playing(trnTable());

// les villageois qui jouent aux cartes et qui sont arrivés dans la vallée
export const trnRivals = () => Object.keys(PLAYERS).filter(villagerHere);
export function trnStart(rand = Math.random) {
    if (!trnReady()) {
        sfx('error');
        return false;
    }
    const ids = trnRivals(),
        list = [];
    while (ids.length && list.length < TOURNOI.rivals) list.push({ id: ids.splice(Math.floor(rand() * ids.length), 1)[0], stack: TOURNOI.stack });
    const t = trn();
    t.week = weekKey();
    t.cur = {
        w: t.week, n: 0, me: TOURNOI.stack, seats: list.slice(0, 4).map((x, i) => ({ ...x, place: i + 1 })), btn: Math.floor(rand() * 5),
        other: list.slice(4), obtn: 0, out: [], total: list.length + 1, come: [], final: list.length <= 4, h: null, done: null,
    };
    sfx('shuffle');
    return true;
}
// une main entre villageois, jouée d'un trait ; renvoie ceux qui n'ont plus rien, le plus petit tapis d'abord
function quickHand(list, btn, blinds, rand) {
    const h = pokerDeal(list, btn % list.length, { sb: blinds[0], bb: blinds[1] }, rand);
    h.free = true;
    for (let i = 0; i < 400 && h.ph !== 'end'; i++) {
        if (h.ph !== 'act') pokerStreet(h);
        else {
            const m = pokerChoice(h, h.cur, rand);
            pokerAct(h, h.cur, m.what, m.to);
        }
    }
    list.forEach((x, i) => (x.stack = h.p[i].stack));
    return bustOrder(h.p);
}
const bustOrder = p => p.filter(x => !x.stack).sort((a, b) => a.from - b.from).map(x => x.id);

// entre deux mains : les places vides se ferment et les tables s'équilibrent
function reseat(k) {
    k.come = [];
    k.seats = k.seats.filter(x => x.stack > 0);
    k.other = k.other.filter(x => x.stack > 0);
    const come = x => {
        const place = [1, 2, 3, 4].find(p => !k.seats.some(y => y.place === p));
        k.seats.push({ id: x.id, stack: x.stack, place });
        k.come.push(x.id);
    };
    if (k.seats.length + k.other.length <= 4) {
        if (!k.final) k.justFinal = true;
        k.final = true;
        k.other.splice(0).forEach(come);
    } else {
        k.justFinal = false;
        while (k.other.length - (k.seats.length + 1) >= 2) come(k.other.shift());
        while (k.seats.length + 1 - k.other.length >= 2) {
            const { id, stack } = k.seats.pop();
            k.other.push({ id, stack });
        }
    }
    k.seats.sort((a, b) => a.place - b.place);
}
export function trnNew(rand = Math.random) {
    if (!trnCanDeal()) return false;
    const k = trnTable();
    reseat(k);
    k.n++;
    // le bouton passe à la prochaine place occupée
    const places = [0, ...k.seats.map(x => x.place)];
    do k.btn = (k.btn + 1) % 5;
    while (!places.includes(k.btn));
    const [sb, bb] = trnBlinds();
    k.h = pokerDeal([{ id: 'me', stack: k.me }, ...k.seats], places.indexOf(k.btn), { sb, bb }, rand);
    k.h.free = true;
    k.h.p.forEach((x, i) => (x.place = places[i]));
    return true;
}
export function trnMe(what, to) {
    const k = trnTable();
    if (!k || !k.h || !pokerAct(k.h, 0, what, to)) return false;
    buzz(8);
    return true;
}
export function trnNext(rand = Math.random) {
    const k = trnTable(),
        h = k && k.h;
    if (!h || h.ph === 'end') return '';
    if (h.ph === 'act') {
        if (h.cur === 0) return '';
        const m = pokerChoice(h, h.cur, rand);
        pokerAct(h, h.cur, m.what, m.to);
        return m.what;
    }
    const ev = pokerStreet(h);
    if (h.ph === 'end') store(k, rand);
    return ev;
}
function store(k, rand) {
    const h = k.h;
    casino().n++;
    k.me = h.p[0].stack;
    k.seats.forEach((x, i) => (x.stack = h.p[i + 1].stack));
    const gone = bustOrder(h.p);
    // l'autre table joue la sienne
    if (k.other.length > 1) k.out.push(...quickHand(k.other, k.obtn++, [h.sb, h.bb], rand));
    k.out.push(...gone);
    k.other = k.other.filter(x => x.stack > 0);
    if (!k.me) finish(k, k.total - k.out.indexOf('me'), rand);
    else if (k.out.length === k.total - 1) finish(k, 1, rand);
}
// je suis sorti, ou je suis le dernier assis : les autres finissent sans moi
function finish(k, place, rand) {
    let list = [...k.seats, ...k.other].filter(x => x.stack > 0).map(x => ({ id: x.id, stack: x.stack }));
    for (let n = k.n, g = 0; list.length > 1 && g < 300; g++, n++) {
        const bl = TOURNOI.blinds[trnLevel(n)],
            half = list.length > 5 ? Math.ceil(list.length / 2) : list.length,
            tables = [list.slice(0, half), list.slice(half)].filter(t => t.length > 1);
        for (const t of tables) k.out.push(...quickHand(t, n, bl, rand));
        list = list.filter(x => x.stack > 0);
    }
    list.sort((a, b) => a.stack - b.stack);
    if (place === 1) k.out.push('me');
    else k.out.push(...list.map(x => x.id));
    const t = trn(),
        c = casino(),
        prize = TOURNOI.prizes[place - 1] || 0,
        rank = [...k.out].reverse();
    c.purse += prize;
    const cup = place === 1 && !t.wins;
    if (place === 1) t.wins++;
    if (cup) {
        state.decorInv = state.decorInv || {};
        state.decorInv[TOURNOI.cup] = (state.decorInv[TOURNOI.cup] || 0) + 1;
    }
    k.done = { place, prize, cup, top: rank.slice(0, 3) };
    t.log = [{ w: k.w, place, first: rank[0] }, ...t.log].slice(0, TOURNOI.log);
}
// on quitte la salle : la table est rangée jusqu'au prochain tournoi
export function trnClose() {
    const t = trn();
    if (!t.cur || !t.cur.done) return false;
    t.last = t.cur.done;
    t.cur = null;
    return true;
}
