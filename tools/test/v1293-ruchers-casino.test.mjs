// 1.293 : les séries Reines & Ruchers et La Nuit du Casino, et leurs douze pouvoirs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, newState, setState } from '../../src/core/state.js';
import { SPR } from '../../src/art/index.js';
import { TCG_CARDS, TCG_SERIES, TCG_SET_IDS } from '../../src/data/tcg.js';
import { TCG_POUCH } from '../../src/art/tcg-pack.js';
import { tcgCardBackdrop } from '../../src/art/tcg-bg.js';
import * as G from '../../src/systems/index.js';

const real = Math.random;
test.afterEach(() => (Math.random = real));
const put = (id, base = 5, playedTurn = 2) => ({ id, base, bonus: 0, malus: 0, playedTurn });
const board = (p = [[], [], []], o = [[], [], []]) => ({
    turn: 3, maxTurns: 4, stake: 2, pBonusEnergy: 0, oBonusEnergy: 0, playedIds: [], pHand: [], pDraw: [], oHand: [], oDraw: [], staged: [],
    locs: [0, 1, 2].map(i => ({ id: 'le_marche', revealed: true, pCards: p[i], oCards: o[i], pAura: 0, oAura: 0 })),
});
const play = (C, id, li) => G.tcgClashResolve(C, { mastery: {} }, [{ cardId: id, locIdx: li }], [], []);
const bonus = (C, id) => C.locs.flatMap(l => l.pCards).find(x => x.id === id).bonus;

test('deux séries de 35 cartes, dessinées, sans nom ni texte en double', () => {
    for (const sid of ['ruchers', 'casino']) {
        assert.ok(TCG_SERIES[sid] && TCG_SET_IDS.includes(sid) && TCG_POUCH[sid]);
        const l = TCG_CARDS.filter(c => c.series === sid);
        const n = r => l.filter(c => c.rarity === r).length;
        assert.deepEqual(['C', 'U', 'R', 'F', 'L', 'S'].map(n), [10, 9, 6, 4, 3, 3], sid);
        for (const c of l) {
            const svg = SPR[c.spr[0]](c.spr[1]);
            assert.ok(svg.length > 300 && !/undefined|NaN/.test(svg + tcgCardBackdrop(c)), c.name);
        }
    }
    for (const k of ['name', 'flavor']) assert.equal(new Set(TCG_CARDS.map(c => c[k])).size, TCG_CARDS.length, k);
});

test('la chance se tire à la révélation, et l’aperçu n’en dit rien', () => {
    setState(newState());
    state.level = 50;
    G.ensureTcg();
    for (const id of ['k30', 'k31', 'k34', 'k35']) {
        const seen = [0, 0.3, 0.6, 0.99].map(r => {
            Math.random = () => r;
            const C = board([[put('v01')], [], []]);
            return JSON.stringify(G.tcgClashPreview(C, { cardId: id, locIdx: 0 }));
        });
        assert.equal(new Set(seen).size, 1, `${id} : même aperçu quel que soit le tirage`);
        assert.ok(JSON.parse(seen[0]).pTotals.every(Number.isInteger), `${id} : pas de demi-point`);
    }
    for (const [r, want] of [[0, 2], [0.99, 12]]) {
        Math.random = () => r;
        const C = board();
        play(C, 'k30', 0);
        assert.equal(bonus(C, 'k30'), want);
    }
    Math.random = () => 0.1;
    let C = board();
    play(C, 'k34', 0);
    assert.equal(bonus(C, 'k34'), C.locs[0].pCards[0].base, 'le Cheval de Minuit double');
    Math.random = () => 0.9;
    C = board();
    play(C, 'k34', 0);
    assert.equal(bonus(C, 'k34'), 3);
});

test('les autres pouvoirs, en détail', () => {
    let C = board([[put('v01')], [put('v02', 2)], []]);
    play(C, 'r33', 0);
    assert.equal(bonus(C, 'v02'), 7, 'la plus faible des trois terrains');

    C = board(undefined, [[{ ...put('v08'), bonus: 6 }], [], []]);
    play(C, 'r34', 0);
    assert.equal(C.locs[0].oCards[0].bonus, 0, 'l’Ourse mange les bonus');

    const foe = (mine, turn) => {
        const B = board([[put(mine, 11, 1)], [], []], [[put('v01', 9, turn)], [], []]);
        return G.tcgClashCardPower(B.locs[0].oCards[0], 0, 'o', B);
    };
    assert.deepEqual([foe('r35', 1) - foe('v04', 1), foe('r35', 2) - foe('v04', 2)], [0, -4], 'seules les suivantes perdent 4');

    C = board([[put('r30', 13)], [put('v01')], []]);
    assert.deepEqual(G.tcgClashEvalBoard(C).pTotals, [17, 9, 0]);

    const sheep = mine => {
        const B = board([[put(mine, 13)], [put('v09')], []]);
        return G.tcgClashCardPower(B.locs[1].pCards[0], 1, 'p', B);
    };
    assert.equal(sheep('r31') - sheep('v04'), 2, 'la cour, sur un autre terrain');

    C = board([[put('k33', 11), put('v08')], [put('v01'), put('v02')], []]);
    assert.equal(G.tcgClashCardPower(C.locs[0].pCards[0], 0, 'p', C), 17, 'deux paires');
});
