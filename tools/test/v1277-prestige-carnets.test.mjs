// 1.277 : la vente de la ferme garde les trophées des fêtes et les carnets
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { state, setStore } from '../../src/core/state.js';
import { COMP_TIERS } from '../../src/data/companions.js';
import * as G from '../../src/systems/index.js';

const sell = () => {
    state.level = 100;
    state.stats.earnedRun = 1e9;
    assert.ok(G.doPrestige());
};

test('1.277 : trophées et carnets restent, avec leurs paliers réclamés', () => {
    setStore(null);
    G.loadGame();
    state.level = 100;
    state.trophies = { ete: 2 };
    const nat = G.ensureNat();
    nat.log.wood = 1e6;
    nat.gear.lamp = true;
    assert.ok(G.claimNatLog('wood'));
    G.ensureOrchard();
    state.orchard.log = { apple: { n: 1e6, best: 12, gold: 3, old: 22 } };
    assert.ok(G.claimLog('apple'));
    state.orchard.slots[0].tree = { id: 'apple', age: 0, drops: 0, ground: 0, prog: 0, gq: 0 };
    G.ensureGrafts().links.a = 1;
    G.ensureGrafts().tiers = 1;
    const comp = G.ensureComp();
    comp.seen = Object.fromEntries(Array.from({ length: COMP_TIERS[0].n }, (_, i) => ['x' + i, 1]));
    comp.defi = { key: 'hier' };

    sell();

    assert.deepEqual(state.trophies, { ete: 2 });
    assert.equal(state.nat.log.wood, 1e6);
    assert.equal(state.nat.logClaimed.wood, 1);
    assert.equal(state.orchard.log.apple.n, 1e6);
    assert.equal(state.orchard.logClaimed.apple, 1);
    assert.equal(state.orchard.greffes.links.a, 1);
    assert.equal(state.orchard.greffes.tiers, 1);
    assert.equal(G.seenCount(), COMP_TIERS[0].n);
    // le reste de la ferme repart bien de zéro
    assert.equal(G.ensureNat().gear.lamp, false);
    assert.ok(state.orchard.slots.every(s => !s.tree));
    assert.ok(!state.compan.defi);
    // aucune pastille avant que les carnets rouvrent
    assert.equal(G.tierReady(), false);
    assert.equal(G.logReady(), false);
    // une deuxième vente garde encore tout
    sell();
    assert.equal(state.nat.log.wood, 1e6);
    assert.equal(state.trophies.ete, 2);
});

test('1.277 : une ferme sans carnet se vend sans erreur', () => {
    setStore(null);
    G.loadGame();
    state.nat = null;
    state.compan = null;
    sell();
    assert.equal(G.seenCount(), 0);
});
