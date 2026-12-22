// 1.217 : la crique aux Alizés, ses trois bêtes, leurs produits et leurs recettes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { state, newState, setState } from '../../src/core/state.js';
import { ANIMALS, GROW, NAMES } from '../../src/data/animals.js';
import { ANIMAL_BASE } from '../../src/data/genetics.js';
import { ITEMS } from '../../src/data/items.js';
import { MACHINES, RECIPES } from '../../src/data/machines.js';
import { CARNET } from '../../src/data/carnet.js';
import { TIPS } from '../../src/data/texts.js';
import { PAIRS, COMICE_CAT } from '../../src/data/elevage.js';
import { COVE, COVE_BEASTS, COVE_GOODS, COVE_RECIPES } from '../../src/data/crique.js';
import { SCHOONER } from '../../src/data/island.js';
import { SPR } from '../../src/art/index.js';
import * as G from '../../src/systems/index.js';

function isle(level = 60) {
    const s = newState();
    s.level = level;
    s.money = 5e6;
    s.projects.ferry = { done: true, got: {} };
    setState(s);
    G.ensureIsland();
    G.ensurePastures();
}

test('1.217 : chaque bête a ses noms, ses gènes, ses produits, ses dessins et son astuce', () => {
    for (const [id] of COVE_BEASTS) {
        const a = ANIMALS[id];
        assert.ok(a.isle && ITEMS[a.prodId] && ITEMS[a.extra], id);
        assert.ok(GROW[id] > 0 && NAMES[id].length >= 6 && ANIMAL_BASE[id].length === 7, id);
        assert.ok(SPR.has.animals[id] && SPR.has.items[a.prodId] && SPR.has.items[a.extra], id);
        assert.ok(TIPS[id] && COMICE_CAT[id], id);
        assert.ok(
            PAIRS.some(x => x.on === id || x.a === id || x.b === id),
            id,
        );
    }
});

test('1.217 : quatorze recettes faisables à leur niveau, et chaque produit sert au moins trois fois', () => {
    assert.equal(COVE_RECIPES.length, 14);
    for (const [id] of COVE_RECIPES) {
        const r = RECIPES[id];
        assert.ok(MACHINES[r.machine].reqLvl <= r.lvl, id);
        assert.ok(SPR.has.items[id] && CARNET[id], id);
    }
    for (const good of COVE_GOODS) assert.ok(Object.values(RECIPES).filter(r => r.ing[good]).length >= 3, good);
});

test('1.217 : les bêtes de l’île vont à la crique, jamais dans un pré de la ferme', () => {
    isle();
    assert.equal(G.coveCap(), COVE.cap[0]);
    for (const [id] of COVE_BEASTS) assert.ok(G.buy('animal', id));
    assert.equal(G.coveBeasts().length, 3);
    assert.equal(G.pastureLoad(0), 0);
    assert.equal(G.moveAnimal(0, 0), false);
    assert.ok(G.penKeys().includes(COVE.key));
    G.ensurePastures();
    assert.equal(G.coveBeasts().length, 3);
});

test('1.217 : la crique pleine refuse, puis s’agrandit à 20 places', () => {
    isle();
    for (let k = 0; k < COVE.cap[0]; k++) assert.ok(G.buy('animal', 'flamingo'));
    assert.ok(G.herdFull('flamingo'));
    assert.equal(G.buy('animal', 'flamingo'), false);
    assert.equal(G.upCove(), false); // sans les planches
    Object.assign(state.inventory, { plank: COVE.upCost.plank, beam: COVE.upCost.beam });
    assert.ok(G.upCove());
    assert.equal(G.coveCap(), COVE.cap[1]);
    assert.ok(G.buy('animal', 'flamingo'));
});

test('1.217 : avant le bac de Tiago, ni achat ni place', () => {
    const s = newState();
    s.level = 60;
    s.money = 5e6;
    setState(s);
    assert.equal(G.buy('animal', 'flamingo'), false);
    assert.equal(G.coveOpen(), false);
    assert.equal(G.coveBeasts().length, 0);
});

test('1.217 : une huître adulte porte chance au lagon, une plongée sur trois', () => {
    isle();
    G.buy('animal', 'pearlOyster');
    const random = Math.random;
    try {
        Math.random = () => 0.2;
        state.animals[0].adult = false;
        assert.equal(G.harvestLagoon().pearl, false);
        state.animals[0].adult = true;
        state.island.lagoonAt = 0;
        assert.equal(G.harvestLagoon().pearl, true);
        assert.equal(state.inventory.culturedPearl, 1);
        Math.random = () => 0.9;
        state.island.lagoonAt = 0;
        assert.equal(G.harvestLagoon().pearl, false);
    } finally {
        Math.random = random;
    }
});

test('1.217 : la goélette compte les six produits comme des produits de l’île', () => {
    for (const id of COVE_GOODS) assert.equal(G.schoonerMult(id), SCHOONER.mult);
});
