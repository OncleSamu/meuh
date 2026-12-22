// 1.234 : le caractère des machines (vive, économe, soignée), choisi après 300 lots et renforcé à 1 500.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { RECIPES } from '../../src/data/machines.js';
import { MASTERY_TIERS, MASTERY_EXTRA } from '../../src/data/progress.js';

const RID = 'flour';
const start = (lots = 300) => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    Object.assign(state, { level: 40, money: 1e9, machines: [G.newMachine('mill')] });
    state.mastery = {};
    const m = state.machines[0];
    m.lots = lots;
    for (const k of Object.keys(RECIPES[RID].ing)) state.inventory[k] = 100;
    return m;
};
const luck = (v, fn) => {
    const r = Math.random;
    Math.random = () => v;
    try {
        return fn();
    } finally {
        Math.random = r;
    }
};
const runOne = m => {
    G.queueRecipe(0, RID);
    G.advanceMachine(m, G.recipeTime(RID) + 0.01);
};

test('le caractère attend 300 lots et le niveau 20', () => {
    const m = start(299);
    assert.ok(!G.setChar(0, 'vive'));
    runOne(m);
    assert.equal(m.lots, 300);
    assert.ok(G.charReady(m));
    state.level = 19;
    assert.ok(!G.setChar(0, 'vive'));
    state.level = 20;
    assert.ok(G.setChar(0, 'vive'));
    assert.ok(!G.setChar(0, 'rapide'), 'caractère inconnu');
});

test('le premier choix est offert, en changer se paie et garde les lots', () => {
    const m = start();
    const money = state.money;
    G.setChar(0, 'vive');
    assert.equal(state.money, money);
    const c = G.charCost(m);
    assert.ok(c > 0);
    G.setChar(0, 'econome');
    assert.equal(state.money, money - c);
    assert.equal(m.lots, 300);
    state.money = 0;
    assert.ok(!G.setChar(0, 'vive'));
    assert.equal(m.char, 'econome');
});

test('vive : 15 % puis 20 % de temps en moins, sans toucher à la fournée de nuit', () => {
    const m = start();
    const t = G.recipeTime(RID);
    G.setChar(0, 'vive');
    assert.ok(Math.abs(G.recipeTime(RID) / t - 0.85) < 1e-9);
    m.lots = 1500;
    assert.ok(Math.abs(G.recipeTime(RID) / t - 0.8) < 1e-9);
    assert.equal(G.baseRecipeTime(RID), t);
});

test('choisir « vive » en plein travail garde la part déjà faite', () => {
    const m = start();
    G.queueRecipe(0, RID);
    G.advanceMachine(m, G.recipeTime(RID) / 2);
    G.setChar(0, 'vive');
    assert.ok(Math.abs(G.machinePct(m) - 0.5) < 1e-6);
});

test('économe : un lot chanceux rend ses ingrédients, les autres non', () => {
    const m = start();
    G.setChar(0, 'econome');
    const k = Object.keys(RECIPES[RID].ing)[0],
        n = RECIPES[RID].ing[k];
    luck(0.99, () => runOne(m));
    assert.equal(state.inventory[k], 100 - n);
    luck(0.1, () => runOne(m));
    assert.equal(state.inventory[k], 100 - n);
    assert.equal(m.gain, 1);
    assert.ok(m.out[RID] >= 2, 'le lot sort quand même');
});

test('soignée : un rang de plus, platine et diamant seulement avec la maîtrise', () => {
    const m = start();
    G.setChar(0, 'soignee');
    luck(0.1, () => runOne(m));
    assert.equal(m.outq[RID].s, 1);
    assert.equal(G.nextRank(RID, 1), 2);
    assert.equal(G.nextRank(RID, 2), 2);
    state.mastery[RID] = MASTERY_TIERS.craft[2];
    assert.equal(G.nextRank(RID, 2), 3);
    assert.equal(G.nextRank(RID, 3), 3);
    state.mastery[RID] = MASTERY_EXTRA.craft[0];
    assert.equal(G.nextRank(RID, 3), 4);
    assert.equal(G.nextRank('feed', 0), 0, 'la nourriture n’a pas de rang');
});

test('une longue absence : la fréquence des lots épargnés est la bonne', () => {
    const m = start();
    G.setChar(0, 'econome');
    m.last = RID;
    m.loop = true;
    state.inventory.wheat = 1e6;
    const t = G.recipeTime(RID);
    G.advanceMachine(m, t * 4000);
    assert.ok(m.lots >= 4299);
    // à 1 500 lots la chance passe d'un sur huit à un sur six
    const want = 1200 / 8 + 2800 / 6;
    assert.ok(Math.abs(m.gain - want) < want * 0.2, `${m.gain} pour ${want}`);
});

test('la plaque à son nom vient à 1 500 lots', () => {
    const m = start();
    G.setChar(0, 'vive');
    assert.ok(!G.renameMachine(0, 'Germaine'));
    m.lots = 1500;
    assert.ok(G.renameMachine(0, '  Germaine '));
    assert.equal(G.machineName(m), 'Germaine');
    G.renameMachine(0, '');
    assert.notEqual(G.machineName(m), 'Germaine');
});

test('une ancienne ferme retrouve ses lots, une seule fois', () => {
    const m = start();
    delete m.lots;
    state.upgrades.yield = 0;
    state.made = { [RID]: 420 };
    G.ensureMachChar();
    assert.equal(m.lots, 420);
    state.made[RID] = 900;
    G.ensureMachChar();
    assert.equal(m.lots, 420);
});

test('la fournée de nuit ne compte pas dans les lots', () => {
    const m = start();
    G.setChar(0, 'econome');
    const n = { type: 'mill', queue: [], out: {}, progress: 0 };
    luck(0.01, () => {
        G.takeLot(n, RID);
        G.finishLots(n);
    });
    assert.equal(m.lots, 300);
    assert.equal(n.lots, undefined);
});
