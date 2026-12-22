// 1.220 : MeuhCG, récompenses réparées, mise à risque, vrais jours et deck de 8 cartes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setClock } from '../../src/core/clock.js';
import { state, newState, setState } from '../../src/core/state.js';
import { TCG_CARDS, TCG_DAILY, TCG_VILLAGER_DUELS } from '../../src/data/tcg.js';
import { ACHIEVEMENTS } from '../../src/data/meta.js';
import * as G from '../../src/systems/index.js';

const T0 = new Date(2026, 11, 22, 12).getTime();
let t = T0;
setClock(() => t);
const start = (n = 60) => {
    t = T0;
    setState(newState());
    state.level = 50;
    const T = G.ensureTcg();
    TCG_CARDS.slice(0, n).forEach(c => (T.cards[c.id] = 1));
    T.tokens = 1000;
    return T;
};
const opp = TCG_VILLAGER_DUELS[0];
// une partie sans rien poser, qui se perd presque toujours : on recommence jusqu'à la défaite voulue
const loseWith = prepare => {
    for (let k = 0; k < 200; k++) {
        const T = start();
        const C = G.tcgStartClash(opp.id);
        C.oSnapped = true; // l'adversaire ne relance pas
        prepare(T, C);
        const before = T.tokens;
        while (!C.done) G.tcgClashEndTurn();
        if (C.result === 'lose') return { T, C, diff: T.tokens - before };
    }
    throw new Error('aucune défaite');
};

test('le succès compte les cartes, la série complète donne sa décoration une seule fois', () => {
    const T = start(0);
    TCG_CARDS.filter(c => c.series === 'vallee').forEach(c => (T.cards[c.id] = 1));
    assert.equal(G.achValue(ACHIEVEMENTS.find(a => a.id === 'tcgCards')), 40);
    assert.equal(G.tcgCheckSeriesRewards().length, 1);
    assert.equal(G.tcgCheckSeriesRewards().length, 0);
    assert.equal(Object.values(state.decorInv).reduce((a, b) => a + b, 0), 1);
});

test('la mise : consolation une fois par jour, coût si elle est doublée, jamais de jetons négatifs', () => {
    assert.equal(loseWith(() => {}).diff, 10);
    assert.equal(loseWith(T => G.tcgDailyWinsBox(T).lost.push(opp.id)).diff, 0);
    assert.equal(loseWith(() => assert.ok(G.tcgClashSnap())).diff, -opp.reward);
    const poor = loseWith(T => {
        G.tcgClashSnap();
        T.tokens = 5;
    });
    assert.equal(poor.T.tokens, 0);
});

test('se coucher : gratuit sans avoir doublé, la moitié de la défaite sinon, et rien à gagner en boucle', () => {
    const T = start();
    for (let i = 0; i < 10; i++) {
        G.tcgStartClash(opp.id);
        G.tcgClashRetreat();
        G.tcgEndClash();
    }
    assert.equal(T.tokens, 1000);
    G.tcgStartClash(opp.id);
    G.tcgClashSnap();
    G.tcgClashRetreat();
    assert.equal(T.tokens, 1000 - Math.round(opp.reward / 2));
});

test('sans de quoi payer la défaite, on ne peut pas doubler', () => {
    const T = start();
    T.tokens = opp.reward - 1;
    const C = G.tcgStartClash(opp.id);
    assert.equal(G.tcgClashSnap(), false);
    assert.equal(C.stake, 2);
});

test('les gains du jour reviennent le vrai lendemain, pas au jour de ferme suivant', () => {
    const T = start();
    const packs = T.freePacks;
    assert.ok(G.tcgClaimDaily());
    assert.equal(T.freePacks, packs + TCG_DAILY.packs);
    state.day += 30;
    assert.equal(G.tcgDailyReady(), false);
    t += 12 * 3600e3 + 1000;
    assert.equal(G.tcgDailyReady(), true);
});

test('une ancienne sauvegarde, comptée en jours de ferme, repart sans bloquer', () => {
    const T = start();
    delete T.realDay;
    T.dailyDay = T.arenaFreeDay = 99999;
    T.dailyWins = { day: 99999, ids: ['v_theo'], claimed: true };
    G.ensureTcg();
    assert.ok(G.tcgDailyReady() && G.tcgArenaFreeReady());
    assert.equal(G.tcgDailyQuestProgress().have, 0);
    assert.equal(T.tokens, 1000);
});

test('le deck de 8 cartes choisi est celui qui se joue, les places libres se complètent', () => {
    const T = start();
    const first = [...G.tcgClashDeck()];
    assert.equal(new Set(first).size, 8);
    assert.ok(G.tcgToggleClashDeck(first[0]));
    const other = TCG_CARDS.slice(0, 60).find(c => !first.includes(c.id)).id;
    assert.ok(G.tcgToggleClashDeck(other));
    assert.equal(G.tcgToggleClashDeck(first[0]), false, 'pas de 9e carte');
    let C = G.tcgStartClash(opp.id);
    assert.deepEqual([...C.pHand, ...C.pDraw].sort(), [...T.clashDeck].sort());
    G.tcgEndClash();
    G.tcgToggleClashDeck(other);
    C = G.tcgStartClash(opp.id);
    assert.equal(C.pHand.length + C.pDraw.length, 8);
    assert.equal(T.clashDeck.length, 7);
});

test('avec cinq cartes seulement, le Clash se lance quand même', () => {
    start(5);
    const C = G.tcgStartClash(opp.id);
    assert.equal(C.pHand.length + C.pDraw.length, 8);
});
