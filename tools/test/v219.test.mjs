// 1.219 : objectifs sans poisson de saison, verger au repos pendant l'absence, météo au retour, fournée de nuit, cadeau du jour.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clock } from './helpers.mjs';
import { state, fromSave } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { RECIPES } from '../../src/data/machines.js';
import { FISH } from '../../src/data/meta.js';
import { DAILY_REWARDS, WEATHER_ODDS } from '../../src/data/world.js';
import { NIGHT_BATCH } from '../../src/data/progress.js';
import { makeGoals } from '../../src/systems/goals.js';

const start = lvl => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = lvl;
    state.xp = 0;
    state.lvGoals = null;
    state.tutorial.done = true;
};

test('aucun objectif de niveau ne demande un poisson de saison', () => {
    const seasonal = (k, d = 0) => !!(FISH[k] && FISH[k].when && FISH[k].when.seasons) || (d < 4 && !!RECIPES[k] && Object.keys(RECIPES[k].ing).some(x => seasonal(x, d + 1)));
    start(1);
    for (let l = 2; l < 100; l++) {
        state.level = l;
        for (const g of makeGoals(l)) {
            if (g.kind === 'machine') state.machines.push(G.newMachine(g.id));
            if (g.kind === 'make') assert.ok(!seasonal(g.id), `niveau ${l} : ${g.id}`);
        }
    }
});

test('un objectif bloqué hors saison est remplacé, pas en saison ni avec le poisson en stock', () => {
    for (const [day, trout, kept] of [
        [1, 0, true], // printemps
        [14, 0, false], // été
        [14, 2, true],
        [40, 0, false], // hiver
    ]) {
        start(13);
        state.day = day;
        state.machines.push(G.newMachine('smokehouse'));
        state.inventory.trout = trout;
        state.lvGoals = { lvl: 13, list: [{ kind: 'machine', id: 'smokehouse' }, { kind: 'make', id: 'smokedTrout', n: 1, base: 0 }] };
        const list = G.levelGoals();
        assert.equal(list.some(g => g.id === 'smokedTrout'), kept, `jour ${day}, ${trout} truites`);
        assert.equal(list.length, 2);
        assert.ok(list.every(g => g.kind !== 'make' || Number.isFinite(g.base)));
    }
});

test('pendant l’absence, les arbres donnent sans vieillir', () => {
    start(30);
    G.ensureOrchard();
    const t = { id: 'apple', age: ITEMS.apple.time, drops: 70, ground: 0, prog: 0, gq: 0, mat: 70 };
    state.orchard.slots[0] = { open: true, tree: t };
    state.lastSaved = clock.t;
    clock.t += 24 * 3600e3;
    const r = G.offlineProgress();
    assert.ok(r.lines.some(l => /fruit/.test(l[1])));
    assert.equal(t.drops, 70);
    assert.ok(t.ground > 0 && t.mat > 70);
    assert.notEqual(G.treeStage(t), 'dead');
    // en jeu, il vieillit toujours
    t.ground = 0;
    G.advanceTree(t, 1e4);
    assert.ok(t.drops > 70);
});

test('au retour, la météo est celle de la saison', () => {
    for (let k = 0; k < 60; k++) {
        start(10);
        state.day = 40;
        state.nextWeather = 'snow';
        state.lastSaved = clock.t;
        clock.t += (2 + (k % 12)) * 3600e3;
        G.offlineProgress();
        assert.ok(WEATHER_ODDS[G.season().id][state.weather] > 0, `${G.season().id} : ${state.weather}`);
    }
});

test('la fournée de nuit : ingrédients pris, prête à l’heure, un lot offert sur quatre', () => {
    start(NIGHT_BATCH.lvl);
    state.machines = [G.newMachine('bakery')];
    state.barn.lvl = 5;
    for (const k in state.inventory) state.inventory[k] = 0;
    assert.equal(G.nbStart('bread', 1), false);
    state.inventory.wheat = 50;
    assert.equal(G.nbMax('bread', 0), 6);
    assert.equal(G.nbMax('bread', 1), 12);
    assert.ok(G.nbStart('bread', 1));
    assert.equal(state.inventory.wheat, 50 - 12 * RECIPES.bread.ing.wheat);
    assert.equal(G.nbStart('bread', 0), false, 'une seule à la fois');
    clock.t += 7 * 3600e3;
    assert.equal(G.nbCollect(), 0);
    // elle survit à un rechargement
    const b = fromSave(JSON.parse(JSON.stringify(state))).nbatch;
    assert.equal(b.m.queue.length, 12);
    clock.t += 3601e3;
    assert.ok(G.nbCollect() >= 15);
    assert.ok(state.inventory.bread >= 15);
    assert.equal(state.nbatch, null);
});

test('une grange pleine garde la fournée, sans lot offert en double', () => {
    start(NIGHT_BATCH.lvl);
    state.machines = [G.newMachine('bakery')];
    for (const k in state.inventory) state.inventory[k] = 0;
    state.inventory.wheat = 24;
    assert.ok(G.nbStart('bread', 1));
    clock.t += 9 * 3600e3;
    state.inventory.carrot = 1e5;
    assert.equal(G.nbCollect(), 0);
    assert.equal(G.nbCollect(), 0);
    assert.equal(state.nbatch.m.out.bread, 15);
    state.inventory.carrot = 0;
    assert.ok(G.nbCollect() >= 15);
});

test('le cadeau du jour donne sa surprise à tous les niveaux', () => {
    for (const lvl of [1, 9, 16, 40, 100])
        for (let k = 1; k <= 7; k++) {
            start(lvl);
            G.ensureTcg();
            const x = G.dailyExtra(DAILY_REWARDS[k - 1]);
            assert.ok(x.name && x.n > 0 && x.icon[1], `${lvl} jour ${k}`);
            const sum = o => Object.values(o).reduce((a, b) => a + (+b || 0), 0);
            const count = () => sum(state.inventory) + sum(state.seeds) + sum(state.decorInv) + state.tcg.freePacks;
            const before = count();
            x.give();
            assert.equal(count(), before + x.n);
        }
});
