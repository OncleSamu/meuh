import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, newState, setState, setStore } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import { ITEMS } from '../../src/data/items.js';
import { RECIPES } from '../../src/data/machines.js';
import { CARNET } from '../../src/data/carnet.js';
import { CHAMPI_BUILD, CHAMPI_SLOTS, CHAMPI_UPGRADES, CHAMPI_SPECIES, CHAMPI_PRODUCTS, CHAMPI_RECIPES, CHAMPI_SUBSTRATES, CHAMPI_CARNET_STEPS } from '../../src/data/champi.js';
import * as G from '../../src/systems/index.js';

function fresh(lvl = 60) {
    setStore(memStore());
    setState(newState());
    state.level = lvl;
    state.money = 2000000;
    state.tutorial.done = true;
    state.upgrades.barn = 10;
    for (const k of ['wood', 'stone', 'hardwood', 'coal', 'fertilizer', 'tools', 'copperIngot', 'ironIngot', 'silverIngot', 'resin', 'quartz']) {
        state.inventory[k] = 500;
    }
    state.inventory.wheat = 20;
}

test('1.186 : 12 espèces, 18 recettes, coûts valides et anecdotes enregistrées dans ITEMS, RECIPES et CARNET', () => {
    assert.equal(CHAMPI_SPECIES.length, 12);
    assert.equal(CHAMPI_PRODUCTS.length, 12);
    assert.equal(CHAMPI_RECIPES.length, 18);
    const allCosts = [
        CHAMPI_BUILD,
        ...CHAMPI_SLOTS.map(s => s.cost).filter(Boolean),
        ...Object.values(CHAMPI_UPGRADES).map(u => u.cost),
        ...Object.values(CHAMPI_SUBSTRATES).map(s => s.cost),
    ];
    for (const c of allCosts) {
        for (const k of Object.keys(c)) {
            if (k !== 'coins') assert.ok(ITEMS[k], `matériau inconnu dans coût Champignonnière: ${k}`);
        }
    }
    for (const sp of CHAMPI_SPECIES) {
        assert.ok(ITEMS[sp.id], `produit manquant: ${sp.id}`);
        assert.equal(ITEMS[sp.id].type, 'product');
        assert.ok(CHAMPI_SUBSTRATES[sp.fav], `substrat favori invalide pour ${sp.id}`);
    }
    for (const [id] of CHAMPI_RECIPES) {
        assert.ok(ITEMS[id], `plat manquant dans ITEMS: ${id}`);
        assert.ok(RECIPES[id], `recette manquante dans RECIPES: ${id}`);
        assert.ok(CARNET[id], `anecdote de Mamie manquante: ${id}`);
    }
});

test('1.186 : construction, agrandissement 4 → 12 bacs, substrat favori (+1 volée) & recyclage en compost', () => {
    const t0 = 1_800_000_000_000;
    setClock(() => t0);
    try {
        fresh(24);
        assert.equal(G.champiOpen(), true);
        assert.equal(G.champiBuilt(), false);
        assert.equal(G.champiBuild(), true);
        assert.equal(G.champiSlotsCap(), 4);

        // Agrandissement progressif 4 -> 6 -> 8 -> 10 -> 12
        for (const cap of [6, 8, 10, 12]) {
            assert.equal(G.champiExpand(), true);
            assert.equal(G.champiSlotsCap(), cap);
        }
        assert.equal(G.champiNextSlot(), null);

        const paris = CHAMPI_SPECIES.find(s => s.id === 'parisMush');
        const expectedFav = paris.flushes + 1;
        assert.equal(G.champiMaxFlushes('parisMush', 'compost'), expectedFav);
        assert.equal(G.champiMaxFlushes('parisMush', 'straw'), paris.flushes);

        assert.equal(G.champiPlant(0, 'parisMush', 'compost'), true);
        const bed = state.champi.beds[0];
        assert.equal(bed.flush, 1);
        assert.equal(bed.maxFlushes, expectedFav);

        // Récolter toutes les volées successives
        const fertBefore = state.inventory.fertilizer;
        let curT = t0;
        for (let f = 1; f <= expectedFav; f++) {
            curT = state.champi.beds[0].readyAt + 1000;
            setClock(() => curT);
            assert.equal(G.champiReadyCount(), 1);
            const res = G.champiHarvest(0);
            assert.ok(res && res.qty > 0);
            if (f < expectedFav) {
                assert.equal(res.compostBack, false);
                assert.equal(state.champi.beds[0].flush, f + 1);
            } else {
                assert.equal(res.compostBack, true);
                assert.equal(state.champi.beds[0], null);
                assert.equal(state.inventory.fertilizer, fertBefore + 1, '+1 compost récupéré à l’épuisement');
            }
        }
        assert.equal(G.champiCarnetCount(), 1);
    } finally {
        setClock(() => Date.now());
    }
});

test('1.186 : humidité, brumisation, 3 améliorations et aide de Milo', () => {
    let t = 1_800_000_000_000;
    setClock(() => t);
    try {
        fresh(50);
        G.champiBuild();
        assert.equal(G.champiHumidity(), 100);

        // Après 6 heures sans brumiser : 100 - 72 = 28 % (< 30 % ralentit)
        const baseMs = G.champiGrowMs('parisMush', 'compost', t);
        t += 6 * 3600_000;
        assert.ok(G.champiHumidity() < 30);
        const dryMs = G.champiGrowMs('parisMush', 'compost', t);
        assert.ok(dryMs > baseMs, 'une galerie sèche doit pousser plus lentement');

        // Milo brumise sous 40 % et récolte les volées mûres
        G.champiPlant(0, 'parisMush', 'compost');
        t = state.champi.beds[0].readyAt + 1000;
        // Baisser l'humidité manuellement sous 40 %
        state.champi.humidity = 25;
        state.champi.lastMist = t;
        const miloRes = G.champiMiloWork(t);
        assert.ok(miloRes && miloRes.misted === true && miloRes.harvested === 1);
        assert.equal(G.champiHumidity(), 100);

        // 3 améliorations : Brumisateur auto, Ventilation douce, Lampe mycélium
        assert.equal(G.champiBuyUpgrade('mist'), true);
        t += 20 * 3600_000;
        assert.ok(G.champiHumidity() >= 85, 'le brumisateur auto maintient >= 85 %');

        const beforeVent = G.champiGrowMs('cepe', 'oak', t);
        assert.equal(G.champiBuyUpgrade('vent'), true);
        const afterVent = G.champiGrowMs('cepe', 'oak', t);
        assert.ok(afterVent < beforeVent, 'ventilation accélère la pousse');

        const beforeLamp = G.champiMaxFlushes('cepe', 'oak');
        assert.equal(G.champiBuyUpgrade('lamp'), true);
        assert.equal(G.champiMaxFlushes('cepe', 'oak'), beforeLamp + 1, 'lampe offre +1 volée');
    } finally {
        setClock(() => Date.now());
    }
});

test('1.186 : Carnet du myciculteur — 4 paliers et +1 Ruban à 12/12', () => {
    fresh(65);
    G.champiBuild();
    const rubansBefore = (state.prestige && state.prestige.rubans) || 0;
    for (const sp of CHAMPI_SPECIES) {
        state.champi.book[sp.id] = { count: 2, bestQ: 1 };
    }
    assert.equal(G.champiCarnetCount(), 12);
    assert.equal(G.champiCarnetClaimable(), CHAMPI_CARNET_STEPS.length);
    for (let i = 0; i < CHAMPI_CARNET_STEPS.length; i++) {
        assert.equal(G.champiClaimCarnet(i), true);
    }
    assert.equal(G.champiCarnetClaimable(), 0);
    assert.equal(state.prestige.rubans, rubansBefore + 1, '+1 Ruban de prestige à 12/12 espèces');
    // Double réclamation impossible
    assert.equal(G.champiClaimCarnet(3), false);
});

test('1.186 : retrait de la culture champignon des champs, réallocation des recettes et migration de sauvegarde', () => {
    assert.equal(ITEMS.mushroom, undefined, 'l’ancienne culture mushroom doit être retirée de ITEMS');
    for (const r of Object.values(RECIPES)) {
        assert.equal(r.ing && r.ing.mushroom, undefined, `la recette ${r.id} ne doit plus utiliser mushroom`);
    }
    fresh(40);
    state.inventory.mushroom = 15;
    state.inventory.parisMush = 5;
    state.seeds.mushroom = 10;
    const moneyBefore = state.money;
    G.normalizeState();
    assert.equal(state.inventory.mushroom, undefined);
    assert.equal(state.inventory.parisMush, 20, 'le stock existant est converti en Champignons de Paris');
    assert.equal(state.seeds.mushroom, undefined);
    assert.equal(state.money, moneyBefore + 250, 'les anciennes graines sont remboursées');
});

test('1.186 : génétique des 12 champignons (souches de mycélium) et des arbres du verger', () => {
    let t = 1_800_000_000_000;
    setClock(() => t);
    try {
        fresh(60);
        G.ensureGenetics();
        G.ensureOrchard();
        state.projects.pollination = { done: true };
        state.projects.lab = { done: true };
        state.projects.seedbank = { done: true };
        G.champiBuild();

        const parents = G.plantParents();
        assert.ok(parents.includes('apple'), 'les arbres du verger (pommier) sont disponibles au labo');
        assert.ok(parents.includes('cherry'), 'les cerisiers sont disponibles au labo');
        for (const sp of CHAMPI_SPECIES) {
            assert.ok(parents.includes(sp.id), `champignon présent au labo : ${sp.id}`);
        }

        // 1. Souche de mycélium : speed=5, drought=5, yield=5, regrow=1
        const gChamp = G.wildPlant('cepe');
        gChamp.t.speed = [[5, 1], [5, 1]];
        gChamp.t.drought = [[5, 1], [5, 1]];
        gChamp.t.yield = [[5, 1], [5, 1]];
        gChamp.t.regrow = [[1, 1], [1, 1]];
        state.genetics.vars.v_cepe = { id: 'v_cepe', kind: 'plant', base: 'cepe', name: 'Cèpe Royal', g: gChamp, gen: 4, fixed: true, analyzed: true, born: t };
        state.genetics.seeds.v_cepe = 2;

        const baseFlushes = G.champiMaxFlushes('cepe', 'oak');
        const varFlushes = G.champiMaxFlushes('cepe', 'oak', 'v_cepe');
        assert.equal(varFlushes, baseFlushes + 1, 'Repousse offre +1 volée à la souche');
        const baseMs = G.champiGrowMs('cepe', 'oak', t);
        const varMs = G.champiGrowMs('cepe', 'oak', t, 'v_cepe');
        assert.ok(varMs < baseMs, 'le gène vitesse accélère la pousse en galerie');

        assert.equal(G.champiPlant(0, 'cepe', 'oak', null, 'v_cepe'), true);
        assert.equal(state.champi.beds[0].v, 'v_cepe');
        assert.equal(state.genetics.seeds.v_cepe, 1, '1 spore consommée');

        t = state.champi.beds[0].readyAt + 1000;
        const h = G.champiHarvest(0);
        assert.ok(h && h.v === 'v_cepe');
        assert.ok((state.genetics.stock.v_cepe || 0) >= h.qty, 'la récolte remplit le stock de la variété au labo');

        // 2. Variété d'arbre du verger : pommier rapide
        const gApple = G.wildPlant('apple');
        gApple.t.speed = [[5, 1], [5, 1]];
        state.genetics.vars.v_apple = { id: 'v_apple', kind: 'plant', base: 'apple', name: 'Pomme d’Or', g: gApple, gen: 4, fixed: true, analyzed: true, born: t };
        state.genetics.seeds.v_apple = 1;
        state.orchard.slots[0].open = true;
        state.orchard.slots[0].tree = null;
        assert.equal(G.plantTree(0, 'apple', null, 'farm', 'v_apple'), true);
        assert.equal(state.orchard.slots[0].tree.v, 'v_apple');
        assert.equal(state.genetics.seeds.v_apple, 0);
        const fastTreeTime = G.fruitTime(state.orchard.slots[0].tree);
        const wildTreeTime = G.fruitTime({ id: 'apple', age: 9999, drops: 10, ground: 0, prog: 0, gq: 0 });
        assert.ok(fastTreeTime < wildTreeTime, 'le gène vitesse accélère la fructification au verger');
    } finally {
        setClock(() => Date.now());
    }
});
