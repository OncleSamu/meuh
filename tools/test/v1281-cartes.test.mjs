// 1.281 : le salon des cartes. Le blackjack, le poker, le jeu des villageois et la bourse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, setStore, SAVE_KEY } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { CASINO } from '../../src/data/casino.js';
import { BJ, PLAYERS, POKER_TABLES, SALON } from '../../src/data/cartes.js';
import { CHAPTERS, VILLAGERS } from '../../src/data/village.js';
import '../../src/art/index.js';
import { COURT, cardFace, cardMini } from '../../src/art/casino/cartes.js';

function hall(purse = 50000) {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 60;
    for (const id of [CASINO.hall, CASINO.room, SALON.blackjack, SALON.poker]) state.projects[id] = { given: {}, done: true };
    state.casino = null;
    G.casino().purse = purse;
    return G.casino();
}
// un hasard qu'on peut rejouer
const seeded = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// « Ap » : l'as de pique ; p, c, k (carreau), t
const card = x => 'pckt'.indexOf(x.slice(-1)) * 13 + ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R', 'A'].indexOf(x.slice(0, -1));
const cards = s => s.split(' ').map(card);

test('1.281 : 52 cartes, toutes différentes, avec douze figures de la vallée', () => {
    const faces = Array.from({ length: 52 }, (_, c) => cardFace(c));
    assert.equal(new Set(faces).size, 52);
    assert.equal(new Set(Array.from({ length: 52 }, (_, c) => cardMini(c))).size, 52);
    assert.equal(new Set(COURT.flat()).size, 12);
    for (const id of COURT.flat()) assert.ok(VILLAGERS[id], id);
});

test('1.281 : au blackjack, les totaux, l’as et le blackjack', () => {
    assert.deepEqual(G.bjTotal(cards('Ap Rc')), { t: 21, soft: true });
    assert.deepEqual(G.bjTotal(cards('Ap Ac 9k')), { t: 21, soft: true });
    assert.deepEqual(G.bjTotal(cards('Ap 8c 9k')), { t: 18, soft: false });
    const h = (c, bet, o = {}) => ({ c: cards(c), bet, ...o });
    assert.equal(G.handBack(h('Ap Rc', 20), cards('9p 9c')), 50, '3 pour 2');
    assert.equal(G.handBack(h('Ap Rc', 20, { split: true }), cards('9p 9c')), 40, 'une main séparée n’est pas un blackjack');
    assert.equal(G.handBack(h('Ap Rc', 20), cards('Ak Dc')), 20, 'deux blackjacks');
    assert.equal(G.handBack(h('7p 7c 7k', 20), cards('Ak Dc')), 0, 'le blackjack de la banque bat 21');
    assert.equal(G.handBack(h('Rp 9c', 20), cards('9p Rk')), 20);
    assert.equal(G.handBack(h('Rp 5c 9k', 20), cards('9p 6k 8c')), 0, 'sauté, même si la banque saute');
});

test('1.281 : le sabot tient six jeux, et la maison garde peu contre un bon joueur', () => {
    const rand = seeded(7);
    let shoe = G.newShoe(),
        lost = 0;
    assert.equal(G.shoeLeft(shoe), 52 * BJ.decks);
    const draw = () => G.drawShoe(shoe, rand),
        N = 40000;
    for (let g = 0; g < N; g++) {
        if (G.shoeLow(shoe)) shoe = G.newShoe();
        const r = G.newRound(['marcel', 'me', 'paul'], 20);
        for (let i = 0; i < 200 && r.ph !== 'end'; i++) {
            if (r.ph === 'ins') G.playerMove(r, 'noins', draw);
            else if (G.myTurn(r)) G.playerMove(r, G.basicMove(G.curHand(r).c, G.bjValue(r.d[0]), { canDouble: G.canDo(r, 'double', 1e9), canSplit: G.canDo(r, 'split', 1e9) }), draw);
            else G.bjStep(r, draw);
        }
        assert.equal(r.ph, 'end');
        assert.ok(r.seats[1].hands.length <= BJ.hands);
        lost += G.seatStake(r, 1) - G.seatBack(r, 1);
    }
    const edge = lost / (N * 20);
    assert.ok(edge > -0.012 && edge < 0.025, String(edge));
});

test('1.281 : au blackjack, la bourse suit chaque mise, et une manche quittée reprend', () => {
    const c = hall(1000),
        rand = seeded(3);
    assert.equal(G.bjDeal(1001, rand), false);
    assert.equal(G.bjDeal(1.5, rand), false);
    for (let g = 0; g < 200; g++) {
        c.purse = 1000;
        assert.ok(G.bjDeal(20, rand));
        assert.equal(G.bjDeal(20, rand), false, 'une manche à la fois');
        const n = c.n;
        for (let i = 0; i < 200 && G.bjBusy(); i++) {
            c.bj = JSON.parse(JSON.stringify(c.bj));
            const r = c.bj.r;
            if (r.ph === 'ins') G.bjPlay(i % 2 ? 'ins' : 'noins', rand);
            else if (G.myTurn(r)) G.bjPlay(G.canDo(r, 'split', c.purse) ? 'split' : G.canDo(r, 'double', c.purse) && g % 3 === 0 ? 'double' : G.bjTotal(G.curHand(r).c).t < 15 ? 'hit' : 'stand', rand);
            else G.bjNext(rand);
        }
        assert.equal(c.purse, 1000 - c.bj.r.stake + c.bj.r.back);
        assert.equal(c.n, n + 1);
    }
});

test('1.281 : au poker, les dix mains se classent dans l’ordre et portent leur nom', () => {
    const list = [
        ['Ap Rp Dp Vp 10p 2c 3k', 'Quinte flush royale'],
        ['9c 8c 7c 6c 5c Ap Ak', 'Quinte flush au neuf'],
        ['Dp Dc Dk Dt 5p 5c 5k', 'Carré de dames'],
        ['Rp Rc Rt 8k 8p 2c 2k', 'Full aux rois par les huit'],
        ['Ak Vk 9k 6k 3k 3c 3p', 'Couleur à l’as'],
        ['10t 9c 8p 7k 6t 6c 6p', 'Suite au dix'],
        ['Ap 2c 3k 4t 5p Rc Rk', 'Suite au cinq'],
        ['7p 7c 7t Rk 4p 2c 9k', 'Brelan de sept'],
        ['Vp Vk 5t 5c Ap 4k 4c', 'Deux paires, valets et cinq'],
        ['10c 10p At 8k 3p 4c 2k', 'Paire de dix'],
        ['Ac Dp 9t 6k 2p 4c 7k', 'Carte haute, as'],
    ];
    const scores = list.map(([c]) => G.pokerScore(cards(c)));
    list.forEach(([c, name], i) => {
        assert.equal(G.pokerName(scores[i]), name);
        assert.equal(G.pokerScore(G.bestFive(cards(c))), scores[i], name);
        assert.equal(G.bestFive(cards(c)).length, 5);
        if (i) assert.ok(scores[i - 1] > scores[i], name);
    });
    assert.ok(G.pokerScore(cards('Ap Ac Rk 5t 3p')) > G.pokerScore(cards('Ak At Dc 5p 3c')), 'la carte à côté départage');
});

test('1.281 : les pots annexes ne donnent à chacun que ce qu’il a suivi', () => {
    const pots = G.pokerPots([{ put: 100 }, { put: 300 }, { put: 300 }, { put: 50, fold: true }]);
    assert.deepEqual(pots, [
        { n: 350, who: [0, 1, 2] },
        { n: 400, who: [1, 2] },
    ]);
});

test('1.281 : aucune plaque ne se crée ni ne se perd, et chaque main se termine', () => {
    const rand = seeded(11),
        ids = Object.keys(PLAYERS);
    for (let g = 0; g < 500; g++) {
        const n = 2 + (g % 4),
            seats = Array.from({ length: n }, (_, i) => ({ id: ids[(g + i) % ids.length], stack: [15, 300, 1000, 2500][Math.floor(rand() * 4)] })),
            sum = seats.reduce((a, x) => a + x.stack, 0);
        const h = G.pokerDeal(seats, g % n, { sb: 5, bb: 10 }, rand);
        let k = 0;
        while (h.ph !== 'end' && k++ < 400) {
            if (h.ph === 'act') {
                const m = G.pokerChoice(h, h.cur, rand);
                assert.ok(G.pokerAct(h, h.cur, m.what, m.to));
            } else G.pokerStreet(h);
        }
        assert.equal(h.ph, 'end');
        assert.equal(h.p.reduce((a, x) => a + x.stack, 0) + h.rake, sum);
        assert.ok(h.p.every(x => x.stack >= 0));
        assert.equal(new Set([...h.board, ...h.p.flatMap(x => x.c)]).size, h.board.length + 2 * n);
    }
});

test('1.281 : un villageois ne regarde jamais les cartes des autres', () => {
    const base = G.pokerDeal(['paul', 'gaston', 'odette', 'rose', 'marcel'].map(id => ({ id, stack: 1000 })), 0, { sb: 5, bb: 10 }, seeded(5));
    for (let i = 0; i < 12 && base.st < 1 && base.ph !== 'end'; i++) base.ph === 'act' ? G.pokerAct(base, base.cur, 'call') : G.pokerStreet(base);
    const other = JSON.parse(JSON.stringify(base));
    other.p.forEach((x, i) => i !== other.cur && (x.c = [other.deck.pop(), other.deck.pop()]));
    for (let s = 0; s < 20; s++) assert.deepEqual(G.pokerChoice(base, base.cur, seeded(s)), G.pokerChoice(other, other.cur, seeded(s)));
});

test('1.281 : chacun son caractère : Gaston joue bien plus de mains qu’Odette', () => {
    const rand = seeded(21),
        play = { gaston: 0, odette: 0 };
    for (let g = 0; g < 500; g++)
        for (const id of ['gaston', 'odette']) {
            const h = G.pokerDeal([id, 'paul', 'lucie', 'rose', 'marcel'].map(x => ({ id: x, stack: 1000 })), 2, { sb: 5, bb: 10 }, rand);
            if (h.cur === 0 && G.pokerChoice(h, 0, rand).what !== 'fold') play[id]++;
        }
    assert.ok(play.gaston > play.odette * 1.8, JSON.stringify(play));
});

test('1.281 : la cave quitte la bourse, revient en partant, et une main en cours est rendue', () => {
    const c = hall(1500),
        rand = seeded(9);
    assert.equal(G.pokerSit(1, rand), false, 'la deuxième table demande une carte');
    assert.ok(G.pokerSit(0, rand));
    assert.equal(c.purse, 1500 - POKER_TABLES[0].cave);
    assert.equal(G.pokerSit(0, rand), false);
    for (let g = 0; g < 60 && G.pokerCanDeal(); g++) {
        assert.ok(G.pokerNew(rand));
        for (let i = 0; i < 400 && G.pokerPlaying(); i++) {
            c.pk = JSON.parse(JSON.stringify(c.pk));
            if (!G.pokerNext(rand) && G.pokerPlaying()) G.pokerMe('call');
        }
        assert.equal(G.pokerPlaying(), false);
        assert.equal(c.pk.me, c.pk.h.p[0].stack);
        assert.equal(new Set(c.pk.seats.map(x => x.id)).size, 4);
    }
    const total = c.purse + c.pk.me;
    G.pokerLeave(rand);
    assert.equal(c.purse, total);
    c.purse = 5000;
    G.pokerSit(0, rand);
    G.pokerNew(rand);
    G.pokerLeave(rand);
    assert.equal(c.pk, null);
    assert.ok(c.purse <= 5000 && c.purse >= 5000 - POKER_TABLES[0].bb, 'seule la blinde est perdue');
});

test('1.281 : le chapitre des cartes suit la rotonde, et un chapitre déjà commencé reste ouvert', () => {
    hall();
    assert.equal(G.chapterAfter(SALON.ch), 27);
    assert.equal(CHAPTERS[SALON.ch - 1].n, SALON.ch);
    delete state.projects[SALON.blackjack];
    state.story.seen[9] = true;
    delete state.ch1281;
    const s = memStore();
    s.setItem(SAVE_KEY, JSON.stringify(state));
    setStore(s);
    G.loadGame();
    assert.ok(state.ch1281);
    assert.ok(G.chapterOpen(9));
});
