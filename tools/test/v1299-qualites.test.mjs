// 1.299 : les cinq niveaux de qualité tiennent de la récolte à la vente.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state, setState, newState } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { RECIPES } from '../../src/data/machines.js';
import { PROJECTS } from '../../src/data/village.js';

const KEYS = [null, 's', 'g', 'p', 'd'];
const set = (id, n, q = {}) => {
    state.inventory[id] = n;
    state.quality[id] = { s: 0, g: 0, p: 0, d: 0, ...q };
};
function fresh() {
    setState(newState());
    G.normalizeState();
    state.level = 100;
    state.money = 1e6;
    state.tutorial.done = true;
    state.settings.reserve = true;
    state.genetics.bestFirst = true;
    for (const p of Object.values(PROJECTS)) state.projects[p.id] = { given: {}, done: true };
    state.quests = [];
    state.truck.status = 'away';
    state.balloon.status = 'away';
}
const order = (id, qty, q) => ({ items: [{ id, qty, ...(q ? { q } : {}) }], gold: 100, xp: 1, vid: 'paul', wait: 0 });

test('un plat prend le rang de ses ingrédients quand ils ont tous le même', () => {
    fresh();
    for (const r of Object.values(RECIPES))
        for (const rk of [1, 2, 3, 4]) {
            for (const [k, n] of Object.entries(r.ing)) set(k, n, { [KEYS[rk]]: n });
            assert.equal(G.previewBatch(r.id).q, rk, `${r.id} au rang ${rk}`);
        }
});

test('vendre le surplus garde l’or promis à une commande', () => {
    fresh();
    state.quests = [order('wheat', 3, 2)];
    set('wheat', 13, { g: 3 });
    assert.equal(G.sellableQty('wheat'), 10);
    assert.ok(G.sellItem('wheat', 0));
    assert.equal(state.inventory.wheat, 3);
    assert.equal(state.quality.wheat.g, 3);
    assert.ok(G.checkQuestReady(state.quests[0]));
    // sans commande qui l'exige, le plus beau part toujours d'abord
    fresh();
    set('wheat', 13, { g: 3 });
    assert.equal(G.sellBatch('wheat', 3, false).take.g, 3);
});

test('argent et or promis à deux commandes : chacune garde le sien, le reste se vend', () => {
    fresh();
    state.quests = [order('wheat', 2, 1), order('wheat', 2, 2)];
    set('wheat', 10, { s: 3, g: 3 });
    assert.deepEqual(G.heldRanks('wheat'), [0, 2, 2, 0, 0]);
    G.sellItem('wheat', 0);
    assert.equal(state.quality.wheat.s, 2);
    assert.equal(state.quality.wheat.g, 2);
    assert.equal(G.stallQualityStock('wheat', 2), 0);
});

test('l’or d’une variété promis à une commande reste aussi', () => {
    fresh();
    const vid = 'vtest';
    state.genetics.vars[vid] = { id: vid, base: 'wheat', g: G.wildPlant ? G.wildPlant('wheat') : { t: {} }, gen: 1 };
    set('wheat', 13, { g: 3 });
    G.harvestVariety(vid, 3, 2);
    state.quests = [order('wheat', 3, 2)];
    G.sellItem('wheat', 0);
    assert.equal(state.quality.wheat.g, 3);
    assert.equal(G.varRanks(vid)[2], 3);
});

test('un lot de cave mélangé prend le rang que toutes ses unités atteignent', () => {
    fresh();
    G.ensureCave();
    state.cave.slots = state.cave.slots.map(() => null);
    set('cheese', 8, { p: 4, d: 4 });
    assert.equal(G.putQuality('cheese', 6), 3);
    assert.ok(G.putInCave(0, 'cheese', 6, null));
    assert.equal(state.cave.slots[0].q, 3);
    assert.equal(state.inventory.cheese, 2);
    assert.equal(state.quality.cheese.p, 0);
    assert.equal(state.quality.cheese.d, 2, 'les plus beaux restent');
    set('cheese', 6, { g: 5 });
    assert.equal(G.putQuality('cheese', 6), 0);
});

test('annuler un lot rend chaque ingrédient avec son rang, sans gonfler le livre', () => {
    fresh();
    const i = state.machines.push(G.newMachine('mill')) - 1;
    set('wheat', 6, { g: 4, p: 2 });
    state.qmade = {};
    G.queueRecipe(i, 'flour');
    const before = { ...state.quality.wheat };
    G.queueRecipe(i, 'flour');
    assert.ok(G.cancelQueued(i, 1));
    assert.equal(state.inventory.wheat, 3);
    assert.deepEqual({ ...state.quality.wheat }, before);
    assert.deepEqual(state.qmade, {});
    // un lot d'avant la 1.299 n'a pas la liste : il rend le rang du lot
    G.queueRecipe(i, 'flour');
    delete state.machines[i].qt;
    assert.ok(G.cancelQueued(i, 1));
    assert.equal(state.inventory.wheat, 3);
});

test('annuler une infusion rend le thé avec son rang', () => {
    fresh();
    if (!state.machines.some(m => m.type === 'counter')) state.machines.push(G.newMachine('counter'));
    set('tea', 9, { d: 9 });
    assert.ok(G.autoBrewQueue('greenTea'));
    assert.ok(G.autoBrewQueue('greenTea'));
    assert.ok(G.autoBrewCancel(1));
    assert.equal(state.quality.tea.d, state.inventory.tea);
});
