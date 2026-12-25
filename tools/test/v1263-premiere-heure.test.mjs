// 1.263 : la première heure (trois objectifs, une activité à découvrir par niveau, trois nouveautés par fenêtre)
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { setStore, state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import { MAX_LEVEL } from '../../src/data/progress.js';
import * as G from '../../src/systems/index.js';
import { SPR } from '../../src/art/index.js';

const fresh = lvl => {
    setStore(null);
    G.loadGame();
    setView({ started: true, tab: 'farm' });
    state.tutorial.done = true;
    state.level = lvl;
    state.lvGoals = null;
};

test('1.263 : trois objectifs différents du niveau 2 au 10, deux au plus ensuite', () => {
    fresh(2);
    for (let l = 2; l <= 30; l++) {
        state.level = l;
        const list = G.makeGoals(l);
        if (l <= G.EARLY_TO) {
            assert.equal(list.length, 3, `niveau ${l}`);
            assert.equal(new Set(list.map(g => g.kind + g.id)).size, 3, `niveau ${l}`);
        } else assert.ok(list.length >= 1 && list.length <= 2, `niveau ${l}`);
        for (const g of list) {
            assert.ok(!/undefined|NaN/.test(G.lvGoalText(g)), G.lvGoalText(g));
            const [a, b] = G.goalProgress(g);
            assert.ok(a === 0 && b >= 1, `niveau ${l} : ${G.lvGoalText(g)} part de zéro`);
            if (g.kind === 'machine') state.machines.push(G.newMachine(g.id));
        }
    }
});

test('1.263 : les objectifs sans bête restent faisables, et câliner compte', () => {
    fresh(5);
    assert.ok(!G.makeGoals(5).some(g => g.id === 'pets'), 'aucune bête à câliner');
    state.money = 1e5;
    G.buy('animal', 'chicken', 1);
    const g = G.levelGoals().find(x => x.id === 'pets');
    assert.ok(g);
    assert.ok(G.petAnimal(0));
    assert.ok(G.goalDone(g));
});

test('1.263 : une activité à découvrir par niveau, une seule fois', () => {
    for (let l = 2; l <= G.EARLY_TO; l++) {
        fresh(l);
        const d = G.nextDiscover();
        assert.equal(d.lvl, l);
        assert.ok(SPR[d.icon[0]](d.icon[1]).includes('<svg'), d.id);
        G.seeDiscover(d.id);
        assert.equal(G.nextDiscover(), null);
    }
    fresh(40);
    assert.equal(G.nextDiscover(), null);
});

test('1.263 : trois nouveautés au plus par fenêtre, les grandes étapes d’abord', () => {
    for (let l = 2; l <= MAX_LEVEL; l++) {
        const top = G.topUnlocks(l),
            all = G.unlocksAt(l);
        assert.equal(top.length, Math.min(3, all.length));
        const big = all.filter(u => u.big).length;
        assert.equal(top.filter(u => u.big).length, Math.min(3, big), `niveau ${l}`);
        assert.equal(new Set(top.map(u => u.name)).size, top.length);
    }
    assert.equal(G.topUnlocks(8)[0].icon[1], 'marmite');
});
