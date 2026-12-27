// Le blackjack (1.281) : la règle pure, sans état ni interface.
// Règle des casinos français : six jeux, la banque prend sa deuxième carte après les joueurs, tire à 16 et reste à 17.
import { BJ, PLAYERS } from '../data/cartes.js';

export const rankOf = c => c % 13;
export const suitOf = c => Math.floor(c / 13);
export const bjValue = c => (rankOf(c) === 12 ? 11 : Math.min(10, rankOf(c) + 2));
// le meilleur total sans dépasser 21 si possible ; soft : un as y compte encore pour onze
export function bjTotal(cards) {
    let t = 0,
        aces = 0;
    for (const c of cards) {
        t += bjValue(c);
        if (rankOf(c) === 12) aces++;
    }
    while (t > 21 && aces) {
        t -= 10;
        aces--;
    }
    return { t, soft: aces > 0 };
}
export const isBlackjack = hand => hand.c.length === 2 && !hand.split && bjTotal(hand.c).t === 21;
export const bjMax = base => base * BJ.maxMul;

// ---------------- le sabot ----------------
export const newShoe = () => Array(52).fill(BJ.decks);
export const shoeLeft = shoe => shoe.reduce((a, b) => a + b, 0);
export const shoeLow = shoe => shoeLeft(shoe) < 52 * BJ.decks * BJ.cut;
export function drawShoe(shoe, rand = Math.random) {
    let k = Math.floor(rand() * shoeLeft(shoe));
    for (let c = 0; c < 52; c++) {
        k -= shoe[c];
        if (k < 0) {
            shoe[c]--;
            return c;
        }
    }
    return 0;
}

// ---------------- la stratégie de base, celle du livre ----------------
// up : la valeur de la carte de la banque (11 pour l'as)
export function basicMove(cards, up, { canDouble = false, canSplit = false } = {}) {
    const { t, soft } = bjTotal(cards),
        v = bjValue(cards[0]),
        within = (a, b) => up >= a && up <= b;
    if (canSplit && cards.length === 2 && v === bjValue(cards[1])) {
        if (v === 11 ? up < 11 : v === 8 ? up < 10 : (v === 2 || v === 3 || v === 7) ? within(2, 7) : v === 6 ? within(2, 6) : v === 9 ? within(2, 9) && up !== 7 : false) return 'split';
    }
    const dbl = other => (canDouble ? 'double' : other);
    if (soft) {
        if (t >= 19) return 'stand';
        if (t === 18) return within(3, 6) ? dbl('stand') : up <= 8 ? 'stand' : 'hit';
        if (t === 17) return within(3, 6) ? dbl('hit') : 'hit';
        return within(5, 6) ? dbl('hit') : 'hit';
    }
    if (t >= 17) return 'stand';
    if (t >= 13) return up <= 6 ? 'stand' : 'hit';
    if (t === 12) return within(4, 6) ? 'stand' : 'hit';
    if (t === 11 || t === 10) return up <= 9 ? dbl('hit') : 'hit';
    if (t === 9) return within(3, 6) ? dbl('hit') : 'hit';
    return 'hit';
}
export function regularMove(id, cards, up) {
    const how = PLAYERS[id].bj,
        { t, soft } = bjTotal(cards);
    if (how === 'livre') return basicMove(cards, up);
    if (how === 'prudent') return t < 12 || (soft && t < 18) ? 'hit' : 'stand';
    if (how === 'hardi') return t < 17 || (t === 17 && (soft || up >= 9)) ? 'hit' : 'stand';
    return t < 17 ? 'hit' : 'stand';
}

// ---------------- une manche, pas à pas ----------------
// seats : trois places dans l'ordre de la donne, { who, hands: [{ c, bet, split, dbl, end }] } ; d : les cartes de la banque
export const newRound = (seats, bet, regularBet = 25) => ({
    ph: 'deal',
    k: 0,
    d: [],
    ins: 0,
    seats: seats.map(who => ({ who, hands: [{ c: [], bet: who === 'me' ? bet : regularBet }] })),
    cur: [0, 0],
});
export const curHand = r => r.seats[r.cur[0]] && r.seats[r.cur[0]].hands[r.cur[1]];
export const myHands = r => r.seats.find(x => x.who === 'me').hands;
export const myTurn = r => r.ph === 'turn' && r.seats[r.cur[0]].who === 'me' && !curHand(r).end && curHand(r).c.length > 1;
export const bjWaiting = r => r.ph === 'ins' || r.ph === 'end' || myTurn(r);

export function canDo(r, what, purse) {
    if (what === 'ins') return r.ph === 'ins' && purse >= Math.floor(r.seats.find(x => x.who === 'me').hands[0].bet / 2);
    if (!myTurn(r)) return false;
    const h = curHand(r);
    if (what === 'double') return h.c.length === 2 && purse >= h.bet;
    if (what === 'split') return h.c.length === 2 && bjValue(h.c[0]) === bjValue(h.c[1]) && myHands(r).length < BJ.hands && purse >= h.bet;
    return true;
}
const advance = r => {
    const [s, i] = r.cur;
    if (i + 1 < r.seats[s].hands.length) r.cur = [s, i + 1];
    else if (s + 1 < r.seats.length) r.cur = [s + 1, 0];
    else r.ph = 'bank';
};
const settleHand = h => {
    if (bjTotal(h.c).t >= 21) h.end = true;
};
// l'action du joueur ; renvoie les plaques ajoutées à la mise
export function playerMove(r, what, draw) {
    if (r.ph === 'ins') {
        r.ins = what === 'ins' ? Math.floor(myHands(r)[0].bet / 2) : 0;
        r.ph = 'turn';
        return r.ins;
    }
    const h = curHand(r);
    let extra = 0;
    if (what === 'stand') h.end = true;
    else if (what === 'hit') {
        h.c.push(draw());
        settleHand(h);
    } else if (what === 'double') {
        extra = h.bet;
        h.bet *= 2;
        h.dbl = true;
        h.c.push(draw());
        h.end = true;
    } else if (what === 'split') {
        extra = h.bet;
        const ace = rankOf(h.c[0]) === 12,
            hands = myHands(r);
        h.split = true;
        hands.splice(r.cur[1] + 1, 0, { c: [h.c.pop()], bet: h.bet, split: true, ace });
        h.ace = ace;
    }
    return extra;
}
// un pas de la manche : une carte donnée ou un tour qui passe. Renvoie ce qui s'est passé, '' si le jeu attend.
export function bjStep(r, draw) {
    if (bjWaiting(r)) return '';
    if (r.ph === 'deal') {
        const n = r.seats.length;
        if (r.k % (n + 1) === n) r.d.push(draw());
        else r.seats[r.k % (n + 1)].hands[0].c.push(draw());
        r.k++;
        if (r.k === 2 * n + 1) r.ph = rankOf(r.d[0]) === 12 ? 'ins' : 'turn';
        return 'card';
    }
    if (r.ph === 'turn') {
        const seat = r.seats[r.cur[0]],
            h = curHand(r);
        // la deuxième carte d'une main séparée ; un as séparé n'en reçoit qu'une
        if (h.c.length < 2) {
            h.c.push(draw());
            settleHand(h);
            if (h.ace) h.end = true;
            return 'card';
        }
        if (h.end || bjTotal(h.c).t >= 21) {
            h.end = true;
            advance(r);
            return 'pass';
        }
        if (regularMove(seat.who, h.c, bjValue(r.d[0])) === 'hit') {
            h.c.push(draw());
            return 'card';
        }
        h.end = true;
        advance(r);
        return 'stay';
    }
    // la banque : elle ne tire que s'il reste une main à battre, une seule carte s'il n'y a que des blackjacks
    const live = r.seats.flatMap(x => x.hands).filter(h => bjTotal(h.c).t <= 21),
        only = live.every(isBlackjack),
        up = bjValue(r.d[0]);
    const more = r.d.length === 1 ? (live.length && (!only || up >= 10)) || r.ins > 0 : live.length && !only && bjTotal(r.d).t < 17;
    if (more && bjTotal(r.d).t < 17) {
        r.d.push(draw());
        return 'bank';
    }
    r.ph = 'end';
    return 'end';
}
// ce que la banque rend pour une main, mise comprise
export function handBack(h, d) {
    const t = bjTotal(h.c).t,
        b = bjTotal(d).t,
        bankBj = d.length === 2 && b === 21;
    if (t > 21) return 0;
    if (isBlackjack(h)) return bankBj ? h.bet : Math.floor(h.bet * 2.5);
    if (bankBj) return 0;
    return b > 21 || t > b ? h.bet * 2 : t === b ? h.bet : 0;
}
export const insBack = r => (r.ins && r.d.length === 2 && bjTotal(r.d).t === 21 ? r.ins * 3 : 0);
export const seatBack = (r, s) => r.seats[s].hands.reduce((a, h) => a + handBack(h, r.d), 0);
export const seatStake = (r, s) => r.seats[s].hands.reduce((a, h) => a + h.bet, 0);
