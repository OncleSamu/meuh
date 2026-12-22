// 1.213 : la vendange tardive. Le stade du vin vient des raisins cueillis, triés au chai.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setClock } from '../../src/core/clock.js';
import { state, newState, setState } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';

const T = 1_750_000_000_000;
function boot() {
    const s = newState();
    s.level = 65;
    s.money = 5_000_000;
    s.inventory.grape = 40;
    setState(s);
    setClock(() => T);
    G.ensureOrchard();
    const D = G.ensureDomWine();
    D.grapes = {};
    return D;
}
const ripen = (D, tid, pct) => (D.plots[tid].plantedAt = T - G.vineGrowSec(tid) * pct * 1000);
const only = (tid, harvest) => G.setDomWineDraft({ family: 'red', blend: [{ src: 't:' + tid, pct: 100 }], harvest, bottle: 'bordelaise', touch: null });

test('1.213 : la vendange tardive donne un raisin de moins, rangé à part', () => {
    const D = boot();
    ripen(D, 'calcaire', 1.05);
    const ripe = G.harvestVinePlot('calcaire');
    ripen(D, 'calcaire', 1.4);
    const late = G.harvestVinePlot('calcaire');
    assert.equal(late, ripe - 1);
    assert.equal(G.vineGrapes('calcaire', 'maturite'), ripe);
    assert.equal(G.vineGrapes('calcaire', 'tardive'), late);
    assert.equal(D.grapes.calcaire, ripe + late);
});

test('1.213 : une cuvée tardive demande des raisins tardifs, les consomme et vaut plus', () => {
    const D = boot();
    D.grapes.calcaire = 6;
    only('calcaire', 'tardive');
    assert.equal(G.previewDomWine().canCraft, false);
    only('calcaire', 'maturite');
    assert.equal(G.previewDomWine().canCraft, true);
    D.grapes.calcaire = 12;
    D.lots.calcaire = { tardive: 6 };
    only('calcaire', 'tardive');
    assert.equal(G.startDomWineVat(0), true);
    assert.equal(G.vineGrapes('calcaire', 'tardive'), 0);
    assert.equal(G.vineGrapes('calcaire', 'maturite'), 6);
    const price = h => {
        only('calcaire', h);
        const pv = G.previewDomWine();
        return pv.unitPrice / (0.9 + (pv.harmony / 100) * 0.35);
    };
    assert.ok(price('tardive') > price('maturite') && price('maturite') > price('precoce'));
});

test('1.213 : le raisin du verger est toujours mûr, et ne profite pas du stade des autres', () => {
    boot();
    const farm = G.setDomWineDraft({ family: 'red', blend: [{ src: 'g:grape', pct: 100 }], harvest: 'tardive' });
    assert.equal(farm.harvest, 'maturite');
    const axes = h => G.previewDomWine({ ...farm, family: 'sweet', blend: [{ src: 'g:grape', pct: 90 }, { src: 't:calcaire', pct: 10 }], harvest: h });
    assert.ok(axes('tardive').unitPrice < axes('maturite').unitPrice * 1.05);
});

test('1.213 : ancienne partie, le raisin garde le stade de sa dernière vendange', () => {
    const D = boot();
    delete D.lots;
    D.grapes = { calcaire: 9, argile: 5 };
    D.harvestStages = { calcaire: 'tardive', argile: 'maturite' };
    G.ensureDomWine();
    assert.equal(G.vineGrapes('calcaire', 'tardive'), 9);
    assert.equal(G.vineGrapes('argile', 'maturite'), 5);
    assert.equal(D.harvestStages, undefined);
});

test('1.213 : « Tout vendanger » laisse les vignes encore jeunes', () => {
    const D = boot();
    ripen(D, 'calcaire', 0.8);
    assert.equal(G.harvestAllVinePlots(), 0);
    ripen(D, 'calcaire', 1.5);
    assert.ok(G.harvestAllVinePlots() > 0);
});

test('1.213 : « Meilleur accord » et « Préparer » choisissent un stade que le chai peut fournir', () => {
    const D = boot();
    state.inventory.grape = 0;
    D.grapes.calcaire = 6;
    D.lots.calcaire = { precoce: 6 };
    assert.equal(G.bestDomWineDraft(), true);
    assert.equal(D.draft.harvest, 'precoce');
    assert.equal(G.previewDomWine().canCraft, true);
    D.lots.calcaire = { tardive: 6 };
    G.setDomWineDraft({ blend: [{ src: 'g:grape', pct: 100 }] });
    G.loadDomWineClassic('vendange_tardive');
    const pv = G.previewDomWine();
    assert.equal(pv.classic.id, 'vendange_tardive');
    assert.equal(pv.canCraft, true);
});
