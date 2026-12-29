// 1.288 : l'arène du Clash. Chaque carte révélée a son étape, et la dernière étape est le plateau du tour.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setClock } from '../../src/core/clock.js';
import { on } from '../../src/core/bus.js';
import { state, newState, setState } from '../../src/core/state.js';
import { TCG_CARDS, TCG_CARD_BY_ID, TCG_VILLAGER_DUELS } from '../../src/data/tcg.js';
import { TCG_LOCATIONS, tcgCardClashStats } from '../../src/data/tcg-clash.js';
import { arenaPlace } from '../../src/art/tcg-arene.js';
import * as G from '../../src/systems/index.js';

setClock(() => new Date(2026, 11, 29, 12).getTime());
const start = () => {
    setState(newState());
    state.level = 50;
    const T = G.ensureTcg();
    TCG_CARDS.slice(0, 60).forEach(c => (T.cards[c.id] = 1));
    T.tokens = 1000;
    return G.tcgStartClash(TCG_VILLAGER_DUELS[0].id);
};
const posed = C => C.locs.reduce((n, l) => n + l.pCards.length + l.oCards.length, 0);

test('1.288 : une étape par carte posée, dans l’ordre, jusqu’au vrai résultat', () => {
    for (let g = 0; g < 30; g++) {
        const C = start();
        while (!C.done) {
            const before = posed(C);
            const i = C.pHand.findIndex(id => tcgCardClashStats(TCG_CARD_BY_ID[id]).energy <= C.energyLeft);
            if (i >= 0) G.tcgClashStage(i, C.turn % 2);
            const hand = C.pHand.length;
            G.tcgClashEndTurn();
            const { steps, drew } = C.show;
            assert.equal(steps.length - 1, posed(C) - before);
            const count = s => [...s.pw.p, ...s.pw.o].flat().length;
            steps.forEach((s, k) => assert.equal(count(s), before + k));
            assert.equal(C.pHand.length, hand + (drew ? 1 : 0));
        }
        const board = G.tcgClashEvalBoard(C);
        const last = C.show.steps.at(-1);
        // Terre Fertile et les terrains voisins comptent encore après la dernière carte
        if (!C.locs.some(l => l.id === 'terre_fertile')) assert.deepEqual([last.pTotals, last.oTotals], [board.pTotals, board.oTotals]);
    }
});

test('1.288 : les sons de fin de tour attendent la fin des révélations', () => {
    const heard = [];
    on('sfx', s => heard.push(s));
    start();
    heard.length = 0;
    G.tcgClashEndTurn({ hold: true });
    assert.equal(heard.length, 0);
    G.tcgClashCue();
    assert.ok(heard.length > 0);
});

test('1.288 : chaque terrain a son dessin, sans valeur manquante', () => {
    const seen = new Set(TCG_LOCATIONS.map(l => arenaPlace(l.id)));
    assert.equal(seen.size, TCG_LOCATIONS.length);
    seen.forEach(svg => assert.ok(!/undefined|NaN/.test(svg)));
});
