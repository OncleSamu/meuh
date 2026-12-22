// 1.235 : les branches greffées (arbre à trois fruits), les voisins, les mélanges et la page du carnet du verger.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { BRANCH, BLENDS, BLEND_TIERS, LINK_KEYS, NEIGH, isNeighbor } from '../../src/data/branches.js';

const cut = (id, o = {}) => ({ id, g: null, rem: null, v: null, mat: 20, ...o });
const start = (id = 'apple', cuts = ['pear', 'quince', 'cherry']) => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    Object.assign(state, { level: 60, money: 1e9 });
    G.ensureOrchard();
    state.orchard.picker = null;
    state.orchard.greffes = undefined;
    state.orchard.cuttings = cuts.map(c => (typeof c === 'string' ? cut(c) : c));
    state.inventory.resin = 20;
    const t = { id, age: ITEMS[id].time, drops: 76, mat: 76, ground: 0, prog: 0, gq: 0 };
    state.orchard.slots[0] = { open: true, tree: t };
    return t;
};
// fait tomber n fruits, en ramassant à chaque fois
const drop = (t, n) => {
    const got = {};
    for (let i = 0; i < n; i++) {
        t.prog = G.fruitTime(t);
        G.advanceTree(t, 1e-6);
        const r = G.pickTree(0, null, true);
        for (const id in r.got) got[id] = (got[id] || 0) + r.got[id];
    }
    return got;
};

test('les données : chaque fruit de la ferme a deux voisins à la ferme, chaque mélange est possible', () => {
    assert.equal(LINK_KEYS.length, 57);
    assert.equal(new Set(LINK_KEYS).size, 57);
    const trees = Object.values(ITEMS).filter(d => d.type === 'tree');
    for (const d of trees) {
        assert.ok((NEIGH[d.id] || []).length, `${d.id} sans voisin`);
        if (!d.island) assert.ok(NEIGH[d.id].filter(x => !ITEMS[x].island).length >= 2, d.id);
    }
    assert.equal(BLENDS.length, 24);
    assert.equal(new Set(BLENDS.map(b => [b.trunk, ...b.br].sort().join())).size, 24);
    for (const b of BLENDS) for (const x of b.br) assert.ok(isNeighbor(b.trunk, x), `${b.id} : ${x}`);
});

test('greffer demande un arbre mûr, le niveau 30, une bouture et deux résines', () => {
    const t = start();
    t.mat = 74;
    assert.ok(!G.graftBranch(0, 'pear'));
    t.mat = 75;
    state.level = 29;
    assert.ok(!G.graftBranch(0, 'pear'));
    state.level = 30;
    state.inventory.resin = 1;
    assert.ok(!G.graftBranch(0, 'pear'));
    state.inventory.resin = 2;
    assert.ok(!G.graftBranch(0, 'plum'), 'pas de bouture');
    assert.ok(G.graftBranch(0, 'pear'));
    assert.equal(state.inventory.resin, 0);
    assert.deepEqual(state.orchard.cuttings.map(c => c.id), ['quince', 'cherry']);
});

test('un mauvais essai rend tout et se note', () => {
    const t = start();
    assert.ok(!G.graftBranch(0, 'cherry'));
    assert.equal(state.inventory.resin, 20);
    assert.equal(state.orchard.cuttings.length, 3);
    assert.ok(!t.br);
    assert.equal(G.pairKnown('apple', 'cherry'), 'no');
    assert.equal(G.branchChoices(t).at(-1).id, 'cherry', 'les essais ratés passent en dernier');
});

test('la branche prend après dix fruits, puis les fruits tombent à tour de rôle', () => {
    const t = start();
    const life = G.lifeMax(t);
    G.graftBranch(0, 'pear');
    const a = drop(t, 9);
    assert.deepEqual(Object.keys(a), ['apple']);
    assert.equal(G.linkCount(), 0);
    drop(t, 1);
    assert.equal(G.pairKnown('pear', 'apple'), 'ok');
    assert.equal(G.lifeMax(t), life + BRANCH.life);
    const order = [];
    for (let i = 0; i < 4; i++) {
        order.push(G.turnId(t));
        drop(t, 1);
    }
    assert.equal(new Set(order).size, 2);
    assert.notEqual(order[0], order[1]);
    assert.ok(state.inventory.pear > 0);
    assert.ok(state.orchard.log.pear.n > 0, 'le carnet compte la poire');
});

test('chaque fruit garde sa durée et sa saison', () => {
    const t = start('orange', ['lemon']);
    G.graftBranch(0, 'lemon');
    drop(t, 10);
    t.tn = 0;
    const a = G.fruitTime(t);
    t.tn = 1;
    assert.ok(Math.abs(G.fruitTime(t) / a - ITEMS.lemon.time / ITEMS.orange.time) < 1e-9);
});

test('un mélange : les trois fruits donnés, son effet, une seule fois au carnet', () => {
    const t = start();
    G.graftBranch(0, 'quince');
    G.graftBranch(0, 'pear');
    assert.ok(!G.branchFree(t));
    drop(t, 10);
    assert.equal(G.treeBlend(t).id, 'compote');
    assert.equal(G.blendCount(), 0, 'il faut encore un fruit de chaque branche');
    drop(t, 3);
    assert.equal(G.blendCount(), 1);
    assert.equal(G.blendFx(t).quality, 0.08);
    const u = start('apricot', ['peach', 'mirabelle']);
    const care = G.careRate(u);
    G.graftBranch(0, 'peach');
    G.graftBranch(0, 'mirabelle');
    drop(u, 13);
    assert.ok(Math.abs(G.careRate(u) / care - 1.1) < 1e-9);
});

test('le sol mélange les fruits, et les plus vieux pourrissent les premiers', () => {
    const t = start();
    G.graftBranch(0, 'pear');
    drop(t, 10);
    t.ground = 4;
    t.gl = ['apple', 'pear', 'apple', 'pear'];
    assert.deepEqual(G.groundOf(t), [['apple', 2], ['pear', 2]]);
    t.ground = 1;
    assert.deepEqual(G.groundOf(t), [['pear', 1]]);
    t.ground = 0;
    assert.deepEqual(G.groundOf(t), []);
});

test('retirer une branche ou abattre l’arbre rend la bouture, avec son greffon', () => {
    const t = start('apple', [cut('pear', { g: 'gold' }), 'quince']);
    G.graftBranch(0, 'pear');
    G.graftBranch(0, 'quince');
    assert.ok(G.removeBranch(0, 'pear'));
    assert.deepEqual(state.orchard.cuttings.map(c => [c.id, c.g]), [['pear', 'gold']]);
    assert.equal(t.br.length, 1);
    G.fellTree(0, null);
    assert.deepEqual(state.orchard.cuttings.map(c => c.id).sort(), ['apple', 'pear', 'quince']);
});

test('un arbre trop vieux garde sa branche', () => {
    const t = start();
    G.graftBranch(0, 'pear');
    drop(t, 10);
    t.drops = 120;
    assert.notEqual(G.treeStage(t), 'dead');
    assert.ok(!G.removeBranch(0, 'pear'));
    assert.equal(t.br.length, 1);
});

test('un fruit de voyage pousse sur un tronc de la ferme', () => {
    const t = start('grape', ['kiwi']);
    G.graftBranch(0, 'kiwi');
    const u = start('fig', ['mulberry']);
    assert.ok(G.graftBranch(0, 'mulberry'));
    drop(u, 12);
    assert.ok(state.inventory.mulberry > 0);
    assert.ok(t.br);
});

test('les récompenses du carnet et l’indice d’Odile', () => {
    start();
    const g = G.ensureGrafts();
    assert.ok(!G.claimBlends());
    BLENDS.slice(0, 5).forEach(b => (g.blends[b.id] = 1));
    assert.ok(G.blendTierReady() && G.logReady());
    const money = state.money,
        gold = state.inventory.graftGold || 0;
    assert.ok(G.claimBlends());
    assert.equal(state.money, money + BLEND_TIERS[0].coins);
    assert.equal(state.inventory.graftGold, gold + 1);
    assert.ok(!G.claimBlends());
    state.level = 32;
    delete g.blends.compote;
    assert.equal(G.odileHint(), BLENDS.find(b => b.id === 'compote').hint);
    assert.equal(G.odileHint(), null, 'elle ne parle que des fruits déjà ouverts');
    state.level = 29;
    assert.equal(G.odileHint(), null);
});

test('un arbre sans branche garde son ancien comportement', () => {
    const t = start();
    drop(t, 3);
    assert.ok(!t.br && !t.gl && t.tn === undefined);
});
