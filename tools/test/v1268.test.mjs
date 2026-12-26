// 1.268 : la Place (demandes d'achat, prix des étals) et les vergers des contrées
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../../src/core/state.js';
import { ITEMS } from '../../src/data/items.js';
import { ISLAND } from '../../src/data/island.js';
import { UPGRADES } from '../../src/data/farm.js';
import { NMARKET } from '../../src/data/commerce.js';
import * as G from '../../src/systems/index.js';
import { setStore } from '../../src/core/state.js';

const farm = (lvl, hearts = 0) => {
    setStore(null);
    G.loadGame();
    state.level = lvl;
    state.money = 1e9;
    state.neighbors = null;
    state.nmarket = null;
    G.ensureNeighbors();
    Object.values(state.neighbors).forEach(n => (n.hearts = hearts));
    G.nmarketTick();
};

test('1.268 : la quantité demandée suit les cœurs et le niveau', () => {
    farm(11);
    assert.equal(G.askMaxQty(0), 10);
    farm(100);
    assert.equal(G.askMaxQty(0), 40);
    farm(100, 5);
    assert.equal(G.askMaxQty(0), 160);
    for (let h = 0; h <= 5; h++) for (let l = 12; l <= 100; l++) assert.ok(NMARKET.ask.maxQty(h, l) >= NMARKET.ask.maxQty(h, l - 1));
});

test('1.268 : acheter aux voisins pour revendre au grossiste ne rapporte jamais', () => {
    for (const [lvl, price] of [
        [11, 0],
        [60, 3],
        [100, UPGRADES.price.maxLvl],
    ]) {
        farm(lvl, 5);
        state.upgrades.price = price;
        const id0 = G.specialtyOf(0)[0];
        state.market.hot = id0;
        state.nmarket = null;
        G.nmarketTick();
        for (const id of G.askable()) {
            const cost = G.askPrice(id, 40, NMARKET.ask.min);
            assert.ok(cost > G.unitPrice(id) * 40, `${id} au niveau ${lvl}`);
        }
        for (const st of state.nmarket.stalls) for (const o of st.offers) assert.ok(o.price > G.unitPrice(o.id) * o.qty, o.id);
    }
});

test('1.268 : sans bonus de vente, un voisin compte la valeur de base', () => {
    farm(30);
    for (const id of G.askable()) if (G.unitPrice(id) <= ITEMS[id].sell) assert.equal(G.neighborValue(id), ITEMS[id].sell);
});

test('1.268 : le verger des îles d’une ancienne partie passe à 16 places, sans perdre d’arbre', () => {
    farm(60);
    state.island = { plots: [], orchard: Array.from({ length: 12 }, () => ({ open: true, tree: null })) };
    G.ensureIsland();
    assert.equal(ISLAND.slotsMax, 16);
    assert.equal(state.island.orchard.length, 16);
    assert.equal(state.island.orchard.filter(x => x.open).length, 12);
});
