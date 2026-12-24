import test from 'node:test';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import './helpers.mjs';

test('1.256 : une ferme qui a sorti son troupeau en 1.255 se recharge sans trace, et garde ses bêtes et ses pièces', () => {
    G.loadGame();
    state.money = 4321;
    state.dog.owned = true;
    state.dog.berger = { xp: 30, tal: { foulee: 1 }, n: 3 };
    state.stats.herded = 12;
    state.achievements.herded = 1;
    state.animals = [Object.assign(G.newAnimal('sheep'), { adult: true, uid: 'b0', outs: 3, walk: 5 })];
    assert.ok(writeSave());
    G.loadGame();
    assert.equal(state.money, 4321);
    assert.ok(state.dog.owned && !('berger' in state.dog));
    assert.ok(!('herded' in state.stats) && !('herded' in state.achievements));
    const a = state.animals.find(x => x.uid === 'b0');
    assert.ok(a && !('outs' in a) && !('walk' in a));
});
