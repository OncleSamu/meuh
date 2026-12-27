// Le salon des cartes (1.281) : la bourse, les places et la partie en cours du blackjack et du poker.
// Tout est rangé dans state.casino : une partie quittée au milieu reprend là où elle en était.
import { sfx, buzz } from '../core/bus.js';
import { PLAYERS, POKER_TABLES, SALON } from '../data/cartes.js';
import { villagerHere } from './home.js';
import { projectDone } from './story.js';
import { casino, casinoGrade, tableMax } from './casino.js';
import { bjMax, bjStep, canDo, drawShoe, insBack, newRound, newShoe, playerMove, seatBack, seatStake, shoeLow } from './blackjack.js';
import { PLATE } from '../data/gages.js';
import { plateGive, platesLeft, plateSpare, plateTake, playerPlate } from './gages.js';
import { pokerAct, pokerChoice, pokerDeal, pokerStreet } from './poker.js';

export const blackjackOpen = () => projectDone(SALON.blackjack);
export const pokerOpen = () => projectDone(SALON.poker);
const pickNew = (used, rand) => {
    const free = Object.keys(PLAYERS).filter(id => villagerHere(id) && !used.includes(id));
    return free[Math.floor(rand() * free.length)];
};
const played = (stake, back) => {
    const c = casino(),
        before = casinoGrade();
    c.n++;
    c.staked += stake;
    c.won += back;
    c.best = Math.max(c.best, back - stake);
    return casinoGrade() > before ? casinoGrade() : 0;
};

// ======================= le blackjack =======================
// bj : { shoe, seats: [id à droite, id à gauche], left, last, r: la manche, net: ce que chacun a gagné à la dernière }
export function bjState(rand = Math.random) {
    const c = casino();
    const b = (c.bj = c.bj || { shoe: newShoe(), seats: [], left: 0, last: 0, r: null });
    b.seats = b.seats.filter(id => PLAYERS[id]);
    if (!b.r && b.left <= 0 && b.seats.length === 2) b.seats.splice(Math.floor(rand() * 2), 1);
    while (b.seats.length < 2) {
        b.seats.push(pickNew(b.seats, rand));
        b.left = 6 + Math.floor(rand() * 5);
    }
    return b;
}
export const bjLimit = () => bjMax(tableMax());
export const bjBusy = () => {
    const b = casino().bj;
    return !!(b && b.r && b.r.ph !== 'end');
};
export function bjDeal(bet, rand = Math.random) {
    const c = casino(),
        b = bjState(rand);
    if (!blackjackOpen() || bjBusy() || !Number.isInteger(bet) || bet <= 0 || bet > bjLimit() || bet > c.purse) return false;
    c.purse -= bet;
    b.last = bet;
    b.fresh = shoeLow(b.shoe);
    if (b.fresh) b.shoe = newShoe();
    b.r = newRound([b.seats[0], 'me', b.seats[1]], bet);
    b.left--;
    return true;
}
export function bjPlay(what, rand = Math.random) {
    const c = casino(),
        r = c.bj && c.bj.r;
    if (!r || !(what === 'noins' ? r.ph === 'ins' : canDo(r, what, c.purse))) {
        sfx('error');
        return false;
    }
    c.purse -= playerMove(r, what, () => drawShoe(c.bj.shoe, rand));
    buzz(8);
    return true;
}
// un pas de la manche ; à la fin, la banque paie
export function bjNext(rand = Math.random) {
    const c = casino(),
        r = c.bj && c.bj.r;
    if (!r) return '';
    const ev = bjStep(r, () => drawShoe(c.bj.shoe, rand));
    if (ev === 'end') {
        const stake = seatStake(r, 1) + r.ins,
            back = seatBack(r, 1) + insBack(r);
        c.purse += back;
        r.stake = stake;
        r.back = back;
        r.grade = played(stake, back);
    }
    return ev;
}

// ======================= le poker =======================
// pk : { t: la table, me: mes plaques posées, seats: [{ id, stack, plat }] × 4, btn, left, h: la main en cours }
// plat : le plat que j'ai posé (1.283) ; went : le plat qui vient de changer de mains { from, to, id, n }
export const pokerState = () => casino().pk || null;
export const pokerTable = () => POKER_TABLES[pokerState() ? pokerState().t : 0];
export const pokerTableOpen = t => casinoGrade() >= POKER_TABLES[t].grade;
export const pokerPlaying = () => !!(pokerState() && pokerState().h && pokerState().h.ph !== 'end');
// un plat ne vaut que pour une table ouverte, et s'il est encore à la grange
const plateOk = p => !!p && p.n > 0 && platesLeft() > 0 && plateSpare(p.id) >= p.n;
// à court de plaques, un plat complète la cave
export const pokerSitWith = (t, v = 0) => {
    const T = POKER_TABLES[t],
        coins = Math.min(casino().purse, Math.max(0, T.cave - v));
    return { coins, ok: coins + v >= (v ? T.bb * PLATE.seat : T.cave) };
};
export function pokerSit(t, rand = Math.random, plate = null) {
    const c = casino(),
        T = POKER_TABLES[t];
    if (!pokerOpen() || !T || c.pk || !pokerTableOpen(t) || (plate && !plateOk(plate)) || !pokerSitWith(t, plate ? plate.v : 0).ok) {
        sfx('error');
        return false;
    }
    const { coins } = pokerSitWith(t, plate ? plate.v : 0),
        plat = plate ? plateTake(plate) : null;
    c.purse -= coins;
    const seats = [];
    // leurs tapis ne sont pas tous égaux : la partie a commencé sans vous
    while (seats.length < 4) seats.push({ id: pickNew(seats.map(x => x.id), rand), stack: Math.round((T.cave * (0.7 + rand() * 0.8)) / T.sb) * T.sb });
    // celui qui a le plus petit tapis a déjà posé un plat
    const low = seats.reduce((a, x) => (x.stack < a.stack ? x : a));
    low.plat = playerPlate(low.id, rand);
    c.pk = { t, me: coins + (plat ? plat.v : 0), plat, seats, btn: Math.floor(rand() * 5), left: 8 + Math.floor(rand() * 6), h: null };
    sfx('chips');
    return true;
}
// ce qui manque pour revenir à une cave pleine, entre deux mains
export const pokerRefill = () => {
    const k = pokerState();
    return !k || pokerPlaying() ? 0 : Math.max(0, Math.min(casino().purse, pokerTable().cave - k.me));
};
export function pokerAdd() {
    const n = pokerRefill();
    if (!n) return false;
    casino().purse -= n;
    pokerState().me += n;
    sfx('chips');
    return true;
}
// ---------------- mon plat (1.283) ----------------
export function pokerPlate(plate) {
    const k = pokerState();
    if (!k || pokerPlaying() || k.plat || !plateOk(plate)) {
        sfx('error');
        return false;
    }
    k.plat = plateTake(plate);
    k.me += plate.v;
    k.went = null;
    sfx('chips');
    return true;
}
// on le reprend au prix où il a été estimé
export const pokerPlateCan = () => !!pokerState() && !!pokerState().plat && !pokerPlaying() && pokerState().me >= pokerState().plat.v;
export function pokerPlateBack() {
    if (!pokerPlateCan()) return false;
    const k = pokerState();
    k.me -= k.plat.v;
    plateGive(k.plat);
    k.plat = null;
    sfx('chips');
    return true;
}
// après la main : un joueur à sec, ou un villageois qui perd gros, laisse son plat au gagnant
function platesMove(k) {
    const h = k.h,
        T = pokerTable(),
        w = h.p.findIndex(x => x.champ);
    if (w < 0) return;
    if (k.plat && w && k.me < T.bb) {
        k.went = { from: 'me', to: h.p[w].id, id: k.plat.id, n: k.plat.n };
        k.plat = null;
        return;
    }
    k.seats.forEach((x, i) => {
        if (!x.plat || w === i + 1 || h.p[i + 1].put - h.p[i + 1].won < T.cave * PLATE.big) return;
        if (w === 0) {
            plateGive(x.plat);
            casino().platsWon = (casino().platsWon || 0) + 1;
        }
        if (w === 0 || !k.went) k.went = { from: x.id, to: w ? h.p[w].id : 'me', ...x.plat };
        x.plat = null;
    });
}
export const pokerCanDeal = () => !!pokerState() && !pokerPlaying() && pokerState().me >= pokerTable().bb;
export function pokerNew(rand = Math.random) {
    if (!pokerCanDeal()) return false;
    const k = pokerState(),
        T = pokerTable();
    k.news = '';
    k.went = null;
    // un villageois à court reprend une cave ; de temps en temps, l'un d'eux laisse sa place
    for (const x of k.seats)
        if (x.stack < T.bb * 8) {
            x.stack += T.cave;
            k.news = x.id;
        }
    for (const x of k.seats) if (!x.plat && x.stack < T.cave * PLATE.low && rand() < PLATE.chance) x.plat = playerPlate(x.id, rand);
    if (--k.left <= 0) {
        const i = Math.floor(rand() * 4);
        k.seats[i] = { id: pickNew(k.seats.map(x => x.id), rand), stack: T.cave };
        k.left = 8 + Math.floor(rand() * 6);
        k.news = '';
        k.come = k.seats[i].id;
    } else k.come = '';
    k.btn = (k.btn + 1) % 5;
    k.h = pokerDeal([{ id: 'me', stack: k.me }, ...k.seats], k.btn, T, rand);
    return true;
}
function store(k) {
    const h = k.h;
    if (h.ph !== 'end' || h.done) return;
    h.done = true;
    k.me = h.p[0].stack;
    k.seats.forEach((x, i) => (x.stack = h.p[i + 1].stack));
    platesMove(k);
    h.grade = played(h.p[0].put, h.p[0].won);
}
export function pokerMe(what, to) {
    const k = pokerState();
    if (!k || !k.h || !pokerAct(k.h, 0, what, to)) return false;
    buzz(8);
    return true;
}
// un pas : un villageois parle, ou la donne avance. Renvoie '' quand c'est au joueur de parler.
export function pokerNext(rand = Math.random) {
    const k = pokerState(),
        h = k && k.h;
    if (!h || h.ph === 'end') return '';
    if (h.ph === 'act') {
        if (h.cur === 0) return '';
        const i = h.cur,
            m = pokerChoice(h, i, rand);
        pokerAct(h, i, m.what, m.to);
        return m.what;
    }
    const ev = pokerStreet(h);
    store(k);
    return ev;
}
// quitter la table : la main en cours est rendue, les plaques posées reviennent dans la bourse
export function pokerLeave(rand = Math.random) {
    const k = pokerState();
    if (!k) return false;
    if (pokerPlaying()) {
        for (let i = 0; i < 400 && k.h.ph !== 'end'; i++) {
            if (k.h.ph === 'act' && k.h.cur === 0) pokerAct(k.h, 0, 'fold');
            else pokerNext(rand);
        }
        store(k);
    }
    // mon plat rentre avec moi si mon tapis couvre son prix ; sinon il reste à la maison
    if (k.plat && !pokerPlateBack()) k.plat = null;
    casino().purse += k.me;
    casino().pk = null;
    sfx('chips');
    return true;
}
