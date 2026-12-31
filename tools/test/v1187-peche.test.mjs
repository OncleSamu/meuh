// 1.187 : La Grande Pêche — Fjord glacé, Rivière de bambou, Vivier d'élevage,
// 5 cannes, amorces artisanales, Pêche en mer à 3 profondeurs & équipements, coffres engloutis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clock } from './helpers.mjs';
import { state, fromSave } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { FISH } from '../../src/data/meta.js';
import { ITEMS } from '../../src/data/items.js';
import { MACHINES, RECIPES } from '../../src/data/machines.js';
import { CARNET } from '../../src/data/carnet.js';
import { SPOTS, BAITS, RODS, TRAPS } from '../../src/data/fishing.js';
import { FISH_ITEMS_187, FISH_RECIPES_187, SEA_ZONES, SEA_FISH_IDS, VIVIER } from '../../src/data/ajouts/peche-moderne.js';
import { SPR } from '../../src/art/index.js';

test('1.187 : 10 poissons, 30 recettes (3 par poisson), dessins SVG et anecdotes de Mamie Odette', () => {
    assert.equal(FISH_ITEMS_187.length, 10);
    assert.equal(FISH_RECIPES_187.length, 30);
    assert.ok(SPOTS.fjord && SPOTS.bambooRiver);
    assert.ok(BAITS.nordBait && BAITS.asiaBait);
    assert.equal(RODS.length, 5);
    for (const [id] of FISH_ITEMS_187) {
        assert.ok(ITEMS[id], `item ${id}`);
        assert.ok(SPR.item(id).includes('<svg') && SPR.item(id).length > 200, `svg ${id}`);
        assert.ok(Object.values(RECIPES).filter(r => id in r.ing).length >= 3, `${id} : 3 recettes`);
    }
    for (const [id, name, machine, ing] of FISH_RECIPES_187) {
        assert.ok(ITEMS[id] && ITEMS[id].name === name && ITEMS[id].sell > 0, `dish item ${id}`);
        assert.ok(RECIPES[id] && MACHINES[machine], `recipe ${id}`);
        assert.ok(SPR.item(id).includes('<svg') && SPR.item(id).length > 200, `dish svg ${id}`);
        assert.ok(CARNET[id], `dish carnet ${id}`);
        for (const k of Object.keys(ing)) assert.ok(ITEMS[k], `${id} ing ${k}`);
    }
    for (const k of ['spotFjord', 'spotBamboo', 'nordBait', 'asiaBait', 'vivier', 'chest']) {
        assert.ok(SPR.ui(k).includes('<svg') && SPR.ui(k).length > 120, `ui ${k}`);
    }
});

test('1.187 : Fjord glacé, Rivière de bambou et amorces artisanales', () => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 100;
    state.projects.northStove = { given: {}, done: true };
    state.projects.asiaSluice = { given: {}, done: true };
    G.ensurePond();
    assert.ok(G.spotOpen('fjord'));
    assert.ok(G.spotOpen('bambooRiver'));
    assert.ok(G.baitOpen('nordBait'));
    assert.ok(G.baitOpen('asiaBait'));

    // Fabrication amorce boréale & boulette au lotus
    state.inventory.rye = 5;
    state.inventory.lingonberry = 5;
    state.inventory.rice = 5;
    state.inventory.lotus = 5;
    assert.ok(G.craftBait('nordBait'));
    assert.equal(G.baitCount('nordBait'), 6);
    assert.ok(G.craftBait('asiaBait'));
    assert.equal(G.baitCount('asiaBait'), 6);

    const fjordTbl = G.catchTable('fjord', 'nordBait');
    assert.ok(fjordTbl.some(r => r.id === 'arcticChar' && r.boosted));
    assert.ok(fjordTbl.some(r => r.id === 'kingCrab' && r.boosted));
    const asiaTbl = G.catchTable('bambooRiver', 'asiaBait');
    assert.ok(asiaTbl.some(r => r.id === 'koi' && r.boosted));
    assert.ok(asiaTbl.some(r => r.id === 'fugu' && r.boosted));
});

test('1.187 : 5 cannes, jusqu’à 8 nasses de base et timer netFast aligné', () => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 80;
    state.money = 5e6;
    state.inventory.tools = 50;
    state.inventory.plank = 50;
    state.inventory.ironIngot = 20;
    state.inventory.goldIngot = 20;
    G.ensurePond();
    state.pond.rod = 0;
    assert.ok(G.buyRod());
    assert.ok(G.buyRod());
    assert.ok(G.buyRod());
    assert.equal(G.rodNow().name, 'Canne en frêne et titane');
    assert.ok(G.buyRod());
    assert.equal(G.rodNow().name, 'Canne de maître Marcel');
    assert.equal(G.buyRod(), false);
    assert.equal(TRAPS.max(50), 6);
    assert.equal(TRAPS.max(75), 8);
    state.skills.netFast = 2;
    assert.equal(G.trapDuration(), Math.round(TRAPS.every * (1 - 0.16)));
});

test('1.187 : Vivier d’élevage (bassins, aérateur, récolte, hors-ligne et Milo)', () => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 50;
    state.money = 2e6;
    state.barn = { lvl: 20 };
    state.inventory.plank = 100;
    state.inventory.stone = 100;
    state.inventory.tools = 30;
    state.inventory.copperIngot = 15;
    state.inventory.ironIngot = 15;
    state.inventory.sturgeon = 3;
    G.ensurePond();
    assert.ok(G.vivierOpen());
    assert.equal(state.pond.vivier.slots.length, 1);

    assert.ok(G.vivierBuySlot());
    assert.equal(state.pond.vivier.slots.length, 2);
    assert.ok(G.vivierBuyAerator());
    assert.equal(G.vivierCycleMs(), Math.round(VIVIER.cycleMs * VIVIER.aerator.speedMult));

    assert.ok(G.vivierStock(0, 'sturgeon'));
    assert.equal(state.inventory.sturgeon, 2);
    assert.equal(G.vivierReadyCount(), 0);

    // On avance le temps d'un cycle complet : le rapport hors-ligne signale le vivier prêt
    state.lastSaved = clock.t;
    clock.t += G.vivierCycleMs() + 1000;
    assert.equal(G.vivierReadyCount(), 1);
    const off = G.offlineProgress();
    assert.ok(off.lines.some(l => /vivier/.test(l[1])));

    const res = G.vivierHarvest(0);
    assert.ok(res && res.id === 'sturgeon' && res.n >= 2);
    assert.ok(state.inventory.sturgeon >= 2 + res.n);

    // Retrait d'un poisson : retourne en grange
    const before = state.inventory.sturgeon;
    assert.ok(G.vivierRemove(0));
    assert.equal(state.inventory.sturgeon, before + 1);
    assert.equal(state.pond.vivier.slots[0], null);
});

test('1.187 : Pêche en mer à 3 profondeurs, équipements et Carnet de pêche mer', () => {
    G.loadGame();
    setView({ started: false, tab: 'farm' });
    state.level = 75;
    state.money = 2e6;
    state.barn = { lvl: 20 };
    state.projects.lighthouse = { given: {}, done: true };
    state.inventory.plank = 40;
    state.inventory.copperIngot = 10;
    state.inventory.tools = 20;
    state.inventory.silverIngot = 10;
    state.inventory.quartz = 10;
    G.ensurePond();
    G.ensureNet();

    assert.ok(G.netZoneOpen('offshore'));
    assert.ok(G.netZoneOpen('abyss'));
    assert.ok(G.setNetZone('abyss'));
    assert.equal(G.netZone(), 'abyss');
    assert.ok(G.buyNetUp('winch'));
    assert.ok(G.buyNetUp('sonar'));
    assert.ok(G.hasNetUp('winch') && G.hasNetUp('sonar'));

    assert.ok(G.castNet());
    assert.equal(G.setNetZone('coast'), false, 'pas de changement en mer');
    clock.t += SEA_ZONES.abyss.time + 1000;
    assert.ok(G.netReady());
    assert.ok(G.haulNet());

    // Les prises en mer alimentent le Carnet de pêche
    const seaCaught = SEA_FISH_IDS.filter(id => G.caught(id) > 0);
    assert.ok(seaCaught.length >= 1, 'au moins une espèce de mer au carnet');
    const counts = G.logCounts();
    assert.equal(counts.total, Object.keys(FISH).filter(id => !FISH[id].junk).length + SEA_FISH_IDS.length);
    assert.ok(counts.got >= seaCaught.length);

    // Coffre englouti & récompenses Marcel haut niveau + persistance sauvegarde
    const m14 = G.marcelReward().coins;
    const tr = G.rollSunkenTreasure();
    assert.ok(tr.coins > 0 && state.pond.treasures >= 1 && m14 > 5000);
    const copy = fromSave(JSON.parse(JSON.stringify(state)));
    assert.deepEqual(copy.pond.vivier, state.pond.vivier);
    assert.equal(copy.net.zone, state.net.zone);
});
