// Le poker (1.281) : Texas Hold'em sans limite, la règle pure et le jeu des villageois.
// Un villageois ne lit que ses deux cartes, le tapis et les mises : jamais les cartes des autres.
import { PLAYERS, RAKE } from '../data/cartes.js';

// ======================= la valeur des mains =======================
const topStraight = m => {
    for (let r = 12; r >= 4; r--) if (((m >> (r - 4)) & 31) === 31) return r;
    return (m & 0x100f) === 0x100f ? 3 : -1; // as, deux, trois, quatre, cinq
};
const pack = (cat, ranks) => {
    let s = cat;
    for (let i = 0; i < 5; i++) s = s * 16 + (i < ranks.length ? ranks[i] + 1 : 0);
    return s;
};
// la meilleure main de cinq cartes parmi cinq à sept : plus le nombre est grand, plus la main est forte
export function pokerScore(cards) {
    const suits = [0, 0, 0, 0],
        count = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    let all = 0;
    for (const c of cards) {
        const r = c % 13,
            s = (c - r) / 13;
        suits[s] |= 1 << r;
        all |= 1 << r;
        count[r]++;
    }
    let flush = null;
    for (const m of suits) {
        const list = [];
        for (let r = 12; r >= 0; r--) if (m & (1 << r)) list.push(r);
        if (list.length >= 5) {
            const t = topStraight(m);
            if (t >= 0) return pack(8, [t]);
            flush = list.slice(0, 5);
        }
    }
    let four = -1,
        three = -1;
    const pairs = [],
        rest = [];
    for (let r = 12; r >= 0; r--) {
        if (count[r] === 4 && four < 0) four = r;
        else if (count[r] === 3 && three < 0) three = r;
        else if (count[r] >= 2) pairs.push(r);
        else if (count[r]) rest.push(r);
    }
    const high = (skip, n) => {
        const o = [];
        for (let r = 12; r >= 0 && o.length < n; r--) if (count[r] && !skip.includes(r)) o.push(r);
        return o;
    };
    if (four >= 0) return pack(7, [four, ...high([four], 1)]);
    if (three >= 0 && pairs.length) return pack(6, [three, pairs[0]]);
    if (flush) return pack(5, flush);
    const st = topStraight(all);
    if (st >= 0) return pack(4, [st]);
    if (three >= 0) return pack(3, [three, ...high([three], 2)]);
    if (pairs.length >= 2) return pack(2, [pairs[0], pairs[1], ...high(pairs.slice(0, 2), 1)]);
    if (pairs.length) return pack(1, [pairs[0], ...high(pairs, 3)]);
    return pack(0, rest.slice(0, 5));
}
export const pokerCat = score => Math.floor(score / 16 ** 5);
const digits = s => [4, 3, 2, 1, 0].map(i => (Math.floor(s / 16 ** i) % 16) - 1);
const DE = ['de deux', 'de trois', 'de quatre', 'de cinq', 'de six', 'de sept', 'de huit', 'de neuf', 'de dix', 'de valets', 'de dames', 'de rois', 'd’as'];
const PLUR = ['deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'valets', 'dames', 'rois', 'as'];
const AU = ['au deux', 'au trois', 'au quatre', 'au cinq', 'au six', 'au sept', 'au huit', 'au neuf', 'au dix', 'au valet', 'à la dame', 'au roi', 'à l’as'];
export function pokerName(score) {
    const [a, b] = digits(score);
    switch (pokerCat(score)) {
        case 8:
            return a === 12 ? 'Quinte flush royale' : `Quinte flush ${AU[a]}`;
        case 7:
            return `Carré ${DE[a]}`;
        case 6:
            return `Full aux ${PLUR[a]} par les ${PLUR[b]}`;
        case 5:
            return `Couleur ${AU[a]}`;
        case 4:
            return `Suite ${AU[a]}`;
        case 3:
            return `Brelan ${DE[a]}`;
        case 2:
            return `Deux paires, ${PLUR[a]} et ${PLUR[b]}`;
        case 1:
            return `Paire ${DE[a]}`;
        default:
            return `Carte haute, ${['deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'valet', 'dame', 'roi', 'as'][a]}`;
    }
}
// les cinq cartes qui font la main
export function bestFive(cards) {
    const want = pokerScore(cards),
        n = cards.length;
    for (let i = 0; i < n; i++)
        for (let j = i; j < n; j++) {
            const five = cards.filter((_, k) => k !== i && k !== j);
            if (five.length === 5 && pokerScore(five) === want) return five;
        }
    return n === 5 ? cards : n === 6 ? cards.filter((_, i) => pokerScore(cards.filter((__, k) => k !== i)) === want).slice(0, 5) : cards.slice(0, 5);
}

// ======================= une main, pas à pas =======================
export function shuffled(rand = Math.random) {
    const d = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
}
const inHand = h => h.p.filter(x => !x.fold);
export const potOf = h => h.p.reduce((a, x) => a + x.put, 0);
const after = (h, i) => (i + 1) % h.p.length;
const pay = (x, n) => {
    const m = Math.min(n, x.stack);
    x.stack -= m;
    x.bet += m;
    x.put += m;
    if (!x.stack) x.allin = true;
};
const mustAct = (h, x) => !x.fold && !x.allin && (!x.acted || x.bet < h.bet);

// seats : [{ id, stack }], btn : la place du bouton. À deux, le bouton est la petite blinde.
export function pokerDeal(seats, btn, { sb, bb }, rand = Math.random) {
    const deck = shuffled(rand),
        h = { ph: 'act', st: 0, sb, bb, btn, deck, board: [], bet: bb, min: bb, raises: 0, p: seats.map(x => ({ id: x.id, stack: x.stack, from: x.stack, c: [], bet: 0, put: 0 })) };
    const n = h.p.length;
    for (let k = 0; k < 2 * n; k++) h.p[(btn + 1 + k) % n].c.push(deck.pop());
    const s = n === 2 ? btn : after(h, btn),
        b = after(h, s);
    pay(h.p[s], sb);
    h.p[s].say = 'Petite blinde';
    pay(h.p[b], bb);
    h.p[b].say = 'Grosse blinde';
    h.cur = after(h, b);
    seek(h);
    return h;
}
// le prochain à parler, à partir de h.cur ; sinon le tour d'enchères est fini
function seek(h) {
    if (inHand(h).length === 1) return (h.ph = 'street');
    // un seul joueur encore en état de miser, et il a déjà égalisé : plus rien à enchérir
    const able = inHand(h).filter(x => !x.allin);
    if (able.length === 0 || (able.length === 1 && able[0].bet >= h.bet)) return (h.ph = 'street');
    for (let k = 0; k < h.p.length; k++) {
        const i = (h.cur + k) % h.p.length;
        if (mustAct(h, h.p[i])) {
            h.cur = i;
            return (h.ph = 'act');
        }
    }
    return (h.ph = 'street');
}
export function pokerLegal(h, i) {
    const x = h.p[i],
        call = Math.min(h.bet - x.bet, x.stack),
        max = x.bet + x.stack,
        min = Math.min(h.bet + h.min, max);
    // après un tapis trop court pour être une vraie relance, ceux qui ont déjà parlé ne peuvent que suivre
    const others = h.p.some((y, j) => j !== i && !y.fold && !y.allin);
    return { call, check: call === 0, raise: !x.acted && max > h.bet && others, min, max };
}
// what : 'fold', 'check', 'call', 'raise' ; to : la mise totale du tour après relance
export function pokerAct(h, i, what, to = 0) {
    if (h.ph !== 'act' || h.cur !== i) return false;
    const x = h.p[i],
        l = pokerLegal(h, i);
    if (what === 'fold') {
        x.fold = true;
        x.say = 'Se couche';
    } else if (what === 'raise' && l.raise) {
        to = Math.max(l.min, Math.min(l.max, Math.floor(to)));
        const up = to - h.bet,
            opening = h.bet === 0;
        pay(x, to - x.bet);
        if (up >= h.min) {
            h.min = up;
            for (const y of h.p) if (y !== x) y.acted = false;
        }
        h.bet = to;
        h.raises++;
        x.agg = (x.agg || 0) + 1;
        x.say = x.allin ? 'Tapis' : opening ? 'Mise' : 'Relance';
    } else if (l.check) x.say = 'Parole';
    else {
        pay(x, l.call);
        x.say = x.allin ? 'Tapis' : 'Suit';
    }
    x.acted = true;
    h.cur = after(h, i);
    seek(h);
    return true;
}
// un pas entre deux tours : on ramasse les mises et on retourne la suite, ou on compare les mains
export function pokerStreet(h) {
    if (h.ph !== 'street') return '';
    for (const x of h.p) {
        x.bet = 0;
        x.acted = false;
        if (!x.fold && !x.allin) x.say = '';
    }
    h.bet = 0;
    h.min = h.bb;
    h.raises = 0;
    if (inHand(h).length === 1 || h.st === 3) {
        settle(h);
        return 'end';
    }
    h.st++;
    h.deck.pop(); // la carte brûlée
    for (let k = h.st === 1 ? 3 : 1; k > 0; k--) h.board.push(h.deck.pop());
    h.cur = after(h, h.btn);
    seek(h);
    return 'card';
}
// le pot principal et les pots annexes : chacun ne gagne que ce qu'il a pu suivre
export function pokerPots(p) {
    const levels = [...new Set(p.filter(x => !x.fold).map(x => x.put))].sort((a, b) => a - b),
        pots = [];
    let from = 0;
    for (const to of levels) {
        const n = p.reduce((a, x) => a + Math.max(0, Math.min(x.put, to) - from), 0),
            who = p.map((x, i) => i).filter(i => !p[i].fold && p[i].put >= to);
        if (n) pots.push({ n, who });
        from = to;
    }
    // un joueur couché qui avait mis plus que les autres : son surplus va au dernier pot
    const extra = p.reduce((a, x) => a + Math.max(0, x.put - from), 0);
    if (extra && pots.length) pots[pots.length - 1].n += extra;
    return pots;
}
function settle(h) {
    const alive = inHand(h),
        show = alive.length > 1;
    for (const x of h.p) x.won = 0;
    h.rake = 0;
    if (show) for (const x of alive) x.score = pokerScore([...x.c, ...h.board]);
    // au tournoi (free), la maison ne garde rien
    let cap = h.board.length && !h.free ? RAKE.cap * h.bb : 0;
    h.back = 0;
    for (const { n, who } of pokerPots(h.p)) {
        // une mise que personne n'a suivie revient à son joueur, sans prélèvement
        const alone = show && who.length === 1;
        const rake = alone ? 0 : Math.min(cap, Math.floor((n * RAKE.part) / h.sb) * h.sb);
        cap -= rake;
        h.rake += rake;
        const best = show ? Math.max(...who.map(i => h.p[i].score)) : 0,
            win = show ? who.filter(i => h.p[i].score === best) : who;
        // l'unité qui ne se partage pas va au premier joueur après le bouton
        win.sort((a, b) => ((a - h.btn - 1 + h.p.length) % h.p.length) - ((b - h.btn - 1 + h.p.length) % h.p.length));
        const each = Math.floor((n - rake) / win.length);
        win.forEach((i, k) => {
            h.p[i].won += each + (k < (n - rake) % win.length ? 1 : 0);
            if (!alone) h.p[i].champ = true;
        });
    }
    for (const x of h.p) x.stack += x.won;
    h.show = show;
    h.ph = 'end';
}

// ======================= le jeu des villageois =======================
// la force des deux cartes de départ, de 0 (la meilleure) à 1 (la pire), d'après le barème de Chen
const chen = (a, b) => {
    const [x, y] = [a % 13, b % 13].sort((p, q) => q - p),
        pts = r => [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10][r];
    if (x === y) return Math.max(5, pts(x) * 2);
    const gap = x - y - 1;
    let s = pts(x) - [0, 1, 2, 4][Math.min(3, gap)] - (gap > 3 ? 1 : 0);
    if (Math.floor(a / 13) === Math.floor(b / 13)) s += 2;
    if (gap < 2 && x < 10) s += 1;
    return s + y / 100;
};
let ladder = null;
export function holeRank(a, b) {
    if (!ladder) {
        ladder = [];
        for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) ladder.push(chen(i, j));
        ladder.sort((p, q) => q - p);
    }
    const v = chen(a, b);
    let lo = 0,
        hi = ladder.length;
    while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (ladder[m] > v) lo = m + 1;
        else hi = m;
    }
    return lo / ladder.length;
}
// la chance de gagner contre les joueurs encore là, en imaginant leurs cartes ; un joueur qui a relancé en reçoit de meilleures
export function pokerEquity(mine, board, rivals, rand = Math.random, sims = 140) {
    const known = new Set([...mine, ...board]),
        rest = [];
    for (let c = 0; c < 52; c++) if (!known.has(c)) rest.push(c);
    let sum = 0;
    for (let s = 0; s < sims; s++) {
        let n = rest.length;
        const take = () => {
            const j = Math.floor(rand() * n--);
            const c = rest[j];
            rest[j] = rest[n];
            rest[n] = c;
            return c;
        };
        const hands = rivals.map(agg => {
            let h = [take(), take()];
            for (let k = 0; k < 5 && holeRank(h[0], h[1]) > (agg > 1 ? 0.2 : agg ? 0.35 : 0.65); k++) {
                n += 2;
                h = [take(), take()];
            }
            return h;
        });
        const full = [...board];
        while (full.length < 5) full.push(take());
        const me = pokerScore([...mine, ...full]);
        let ties = 1,
            ok = true;
        for (const h of hands) {
            const v = pokerScore([...h, ...full]);
            if (v > me) {
                ok = false;
                break;
            }
            if (v === me) ties++;
        }
        if (ok) sum += 1 / ties;
    }
    return sum / sims;
}
// ce que fait un villageois : { what, to }
export function pokerChoice(h, i, rand = Math.random) {
    const x = h.p[i],
        l = pokerLegal(h, i),
        me = PLAYERS[x.id].pk,
        pot = potOf(h),
        rivals = h.p.filter((y, j) => j !== i && !y.fold),
        round = v => Math.max(l.min, Math.min(l.max, Math.round(v / h.sb) * h.sb)),
        // il garde moins du tiers de son tapis : autant tout mettre
        size = v => ((round(v) - x.bet) * 1.5 >= x.stack ? l.max : round(v)),
        raise = v => (l.raise ? { what: 'raise', to: size(v) } : { what: l.check ? 'check' : 'call' }),
        passive = l.check ? { what: 'check' } : { what: 'fold' };
    if (h.st === 0) {
        const r = holeRank(x.c[0], x.c[1]) + (rand() - 0.5) * 0.05,
            seat = (i - h.btn - 1 + h.p.length) % h.p.length, // 0 : la petite blinde, le dernier est au bouton
            late = seat >= h.p.length - 2 ? 1.25 : 1,
            range = me.vpip * late,
            limped = h.bet <= h.bb;
        if (limped) {
            if (r < range * (0.35 + 0.5 * me.agg) || (rand() < me.bluff * 0.35 && late > 1)) return raise(h.bb * (2.5 + rand()) + pot * 0.3);
            return r < range || l.check || (l.call <= h.sb && r < 0.7) ? { what: l.check ? 'check' : 'call' } : passive;
        }
        // face à une relance : plus elle est chère, plus il faut du jeu
        const price = l.call / (x.stack + x.bet),
            tight = range * (h.raises > 1 ? 0.3 : 0.62) * (1 - 0.75 * Math.min(1, price * 1.6)) + me.call * 0.06;
        if (r < 0.025 + 0.035 * me.agg || (h.raises === 1 && rand() < me.bluff * 0.12)) return raise(h.bet * 3);
        return r < Math.max(0.03, tight) ? { what: 'call' } : passive;
    }
    const eq = pokerEquity(x.c, h.board, rivals.map(y => y.agg || 0), rand) + (rand() - 0.5) * 0.06,
        fair = 1 / (rivals.length + 1);
    if (l.check) {
        const strong = eq > fair + 0.22,
            bluff = rand() < me.bluff * (rivals.length === 1 ? 0.9 : 0.35) && h.st < 3 + (eq < 0.3 ? 1 : 0);
        if ((strong && rand() < 0.35 + 0.6 * me.agg) || bluff) return raise(pot * (0.4 + 0.4 * rand() + 0.15 * me.agg));
        return { what: 'check' };
    }
    const odds = l.call / (pot + l.call);
    if (l.raise && eq > 0.72 + 0.05 * h.raises && rand() < 0.25 + 0.7 * me.agg) return raise(h.bet + (pot + l.call) * (0.6 + 0.4 * rand()));
    if (l.raise && h.raises === 1 && rand() < me.bluff * 0.14) return raise(h.bet * 2.6);
    return eq > odds + 0.07 - me.call * 0.1 ? { what: 'call' } : { what: 'fold' };
}
