// 1.249 : duels MeuhCG, score prévu avant de poser et carte reprise à sa place.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setClock } from '../../src/core/clock.js';
import { state, newState, setState } from '../../src/core/state.js';
import { TCG_CARDS, TCG_CARD_BY_ID, TCG_VILLAGER_DUELS } from '../../src/data/tcg.js';
import { TCG_LOCATIONS, tcgCardClashStats } from '../../src/data/tcg-clash.js';
import * as G from '../../src/systems/index.js';

setClock(() => new Date(2026, 11, 22, 12).getTime());
const start = () => {
    setState(newState());
    state.level = 50;
    const T = G.ensureTcg();
    TCG_CARDS.slice(0, 60).forEach(c => (T.cards[c.id] = 1));
    T.tokens = 1000;
    return G.tcgStartClash(TCG_VILLAGER_DUELS[0].id);
};
const cost = id => tcgCardClashStats(TCG_CARD_BY_ID[id]).energy;

test('1.249 : le score prévu est celui du tour si l’adversaire ne joue rien', () => {
    for (const loc of TCG_LOCATIONS) {
        const C = start();
        C.locs[0].id = loc.id;
        C.oHand = [];
        C.oDraw = [];
        const i = C.pHand.findIndex(id => cost(id) <= C.energyLeft);
        if (i < 0) continue;
        const before = JSON.stringify(C);
        const held = G.tcgClashPreview(C, { cardId: C.pHand[i], locIdx: 0 });
        assert.equal(JSON.stringify(C), before, 'prévoir ne change pas la partie');
        assert.ok(G.tcgClashStage(i, 0));
        const staged = G.tcgClashPreview(C);
        assert.deepEqual(held.pTotals, staged.pTotals);
        // les terrains 2 et 3 n'ont pas d'effet sans carte
        G.tcgClashEndTurn();
        assert.equal(G.tcgClashEvalBoard(C).pTotals[0], staged.pTotals[0], loc.id);
    }
});

test('1.249 : une carte reprise retrouve sa place dans la main', () => {
    const C = start();
    C.energyLeft = 20;
    const hand = [...C.pHand];
    G.tcgClashStage(1, 0);
    G.tcgClashUnstage(0);
    assert.deepEqual(C.pHand, hand);
    G.tcgClashStage(2, 0);
    G.tcgClashStage(0, 1);
    G.tcgClashStage(1, 2);
    G.tcgClashClearStaged();
    assert.deepEqual(C.pHand, hand);
    assert.equal(C.energyLeft, 20);
});
