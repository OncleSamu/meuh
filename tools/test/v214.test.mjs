// 1.214 : les objectifs du niveau 100, une liste par étoile de renommée.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { state, newState, setState } from '../../src/core/state.js';
import { RENOWN_XP, MAX_LEVEL } from '../../src/data/progress.js';
import { RECIPES } from '../../src/data/machines.js';
import { SPR } from '../../src/art/index.js';
import * as G from '../../src/systems/index.js';

function boot() {
    const s = newState();
    s.level = MAX_LEVEL;
    s.tutorial.done = true;
    s.stats.trucks = 5;
    s.stats.fish = 40;
    setState(s);
    G.ensureOrchard();
    state.machines = [...new Set(Object.values(RECIPES).map(r => r.machine))].map(type => ({ type, queue: [] }));
    for (const r of Object.values(RECIPES)) for (const k of Object.keys(r.ing)) state.inventory[k] = 5;
    return s;
}
// fait avancer chaque compteur jusqu'au bout
function finish() {
    for (const g of G.levelGoals()) {
        if (g.kind === 'make') {
            state.mastery[g.id] = (state.mastery[g.id] || 0) + g.n;
            state.made = { ...state.made, [g.id]: ((state.made || {})[g.id] || 0) + g.n };
        } else if (g.kind === 'orders') state.stats.orders += g.n;
        else state.stats[g.id] += g.n;
    }
}

test('1.214 : trois objectifs différents, faisables et dessinés', () => {
    for (let i = 0; i < 40; i++) {
        boot();
        const list = G.levelGoals();
        assert.equal(list.length, 3);
        assert.equal(new Set(list.map(g => g.kind + g.id)).size, 3);
        for (const g of list) {
            assert.equal(G.goalDone(g), false);
            assert.ok(G.lvGoalText(g).length > 5);
            const [kind, id] = G.lvGoalIcon(g);
            assert.ok(SPR[kind](id).includes('<svg'), id);
        }
    }
    for (const w of Object.values(G.STAR_WORKS)) assert.ok(SPR.ui(w.icon[1]).includes('<svg'));
});

test('1.214 : une ferme sans machine ni souvenir reçoit quand même des objectifs', () => {
    const s = newState();
    s.level = MAX_LEVEL;
    setState(s);
    assert.ok(G.levelGoals().some(g => g.kind === 'orders'));
});

test('1.214 : la récompense se prend une fois, la liste suivante vient avec l’étoile', () => {
    boot();
    const first = G.levelGoals();
    assert.equal(G.claimStarGoals(), false);
    finish();
    assert.equal(G.starGoalsReady(), true);
    assert.equal(G.claimStarGoals(), true);
    assert.equal(state.xp, G.STAR_GOALS_XP);
    assert.equal(G.claimStarGoals(), false);
    assert.equal(G.levelGoals(), first, 'même liste jusqu’à l’étoile');
    state.xp = RENOWN_XP;
    G.checkLevel();
    assert.equal(state.renown, 1);
    assert.notEqual(G.levelGoals(), first);
    assert.equal(G.starGoalsClaimed(), false);
});

test('1.214 : une étoile gagnée en route ne fait pas perdre les objectifs', () => {
    boot();
    const first = G.levelGoals();
    state.xp = RENOWN_XP;
    G.checkLevel();
    assert.equal(G.levelGoals(), first);
    finish();
    state.xp = RENOWN_XP - 10;
    G.claimStarGoals();
    assert.equal(state.renown, 2);
    assert.notEqual(G.levelGoals(), first, 'la récompense donne l’étoile : la suite arrive aussitôt');
});

test('1.214 : une partie d’avant, avec une liste vide, reçoit ses objectifs', () => {
    boot();
    state.lvGoals = { lvl: MAX_LEVEL, list: [] };
    assert.equal(G.levelGoals().length, 3);
});
