// Suppression propre des créations du joueur (variétés fixées, races fixées, bières, parfums, confiseries).
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';

test('suppression des créations : variétés fixées, races fixées, bières, parfums et confiseries', () => {
    G.loadGame();
    setView({ started: false, tab: 'machines' });
    state.level = 100;
    G.ensureGenetics();
    G.ensureBrew();
    G.ensurePerfume();
    G.ensureConf();

    // 1. Variété fixée : bloquée si en pollinisation, sinon supprimée avec nettoyage complet
    const vid = 'v_test_del';
    state.genetics.vars[vid] = { id: vid, base: 'wheat', name: 'Blé Test', fixed: true, gen: 4, g: G.wildPlant('wheat') };
    state.genetics.seeds[vid] = 5;
    state.genetics.stock[vid] = 3;
    state.genetics.prefer = { wheat: vid };
    state.genetics.cat = { ids: [vid], orders: [{ id: 1, vid, n: 2, who: 'Paul' }], at: 0, n: 1 };
    state.genetics.crosses.push({ a: vid, b: 'wheat', until: Date.now() + 60000 });
    assert.equal(G.deleteVariety(vid), false, 'refuse pendant une pollinisation');
    state.genetics.crosses = [];
    assert.equal(G.deleteVariety(vid), true);
    assert.equal(state.genetics.vars[vid], undefined);
    assert.equal(state.genetics.prefer.wheat, undefined);
    assert.equal(state.genetics.cat.ids.length, 0);
    assert.equal(state.genetics.cat.orders.length, 0);

    // 2. Race animale fixée : supprimée et détachée des animaux sans perte des gènes
    const rid = 'r_test_del';
    state.genetics.races[rid] = { id: rid, type: 'cow', name: 'Vache Test', g: G.wildAnimal('cow') };
    state.animals.push({ uid: 'a_test_del', type: 'cow', name: 'Marguerite', race: rid, g: G.wildAnimal('cow'), age: 100 });
    assert.equal(G.deleteRace(rid), true);
    assert.equal(state.genetics.races[rid], undefined);
    assert.equal(state.animals.find(a => a.uid === 'a_test_del').race, null);

    // 3. Bière : bloquée si en cuve ou en cave, sinon supprimée avec sa signature
    const bid = 'b_test_del';
    state.brew.beers[bid] = { id: bid, name: 'Blonde Test', malt: 'maltBlond', hop: 1, ings: [['wheat', 1]], stars: 2, value: 120, made: 1 };
    state.brew.sig['sig_test'] = bid;
    state.brew.stock[bid] = 4;
    state.brew.fav = { [bid]: 1 };
    state.brew.vats[0] = { bid, until: Date.now() + 60000, n: 4 };
    assert.equal(G.deleteBeer(bid), false, 'refuse si en cuve');
    state.brew.vats[0] = null;
    assert.equal(G.deleteBeer(bid), true);
    assert.equal(state.brew.beers[bid], undefined);
    assert.equal(state.brew.sig['sig_test'], undefined);
    assert.equal(state.brew.stock[bid], undefined);
    assert.equal(state.brew.fav[bid], undefined);

    // 4. Parfum : bloqué si en macération, sinon supprimé et signature effacée
    const pid = 'p_test_del';
    state.perfume.creations[pid] = { id: pid, name: 'Brume Test', head: 'lemon', heart: 'lavender', base: 'resin', stars: 3, value: 300, made: 2 };
    state.perfume.sig['psig_test'] = pid;
    state.perfume.stock[pid] = 2;
    state.perfume.signature = pid;
    state.perfume.vats[0] = { pid, until: Date.now() + 60000 };
    assert.equal(G.deletePerfume(pid), false, 'refuse si en macération');
    state.perfume.vats[0] = null;
    assert.equal(G.deletePerfume(pid), true);
    assert.equal(state.perfume.creations[pid], undefined);
    assert.equal(state.perfume.sig['psig_test'], undefined);
    assert.equal(state.perfume.signature, null);

    // 5. Confiserie : bloquée si en bassine, sinon supprimée
    const cid = 'c_test_del';
    state.confiserie.creations[cid] = { id: cid, kind: 'chocolate', name: 'Praliné Test', stars: 2, value: 200, made: 1 };
    state.confiserie.stock[cid] = 3;
    state.confiserie.kettles[0] = { cid, until: Date.now() + 60000 };
    assert.equal(G.deleteConf(cid), false, 'refuse si en cuisson');
    state.confiserie.kettles[0] = null;
    assert.equal(G.deleteConf(cid), true);
    assert.equal(state.confiserie.creations[cid], undefined);
    assert.equal(state.confiserie.stock[cid], undefined);
});
