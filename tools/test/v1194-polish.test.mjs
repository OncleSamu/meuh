// 1.194 : Passe d'épuration, finition & confort — noms de prés réparés & Tournée cadeaux 1-clic.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, newState, setState } from '../../src/core/state.js';
import { LOVES } from '../../src/data/friends.js';
import * as G from '../../src/systems/index.js';

test('v1.194 : ensurePastures répare les prés sans nom (jamais undefined)', () => {
    setState(newState());
    state.pastures = [{}, { name: '' }, { name: 'Mon pré perso' }, null];
    G.ensurePastures();
    assert.equal(state.pastures.length, 4);
    assert.equal(typeof state.pastures[0].name, 'string');
    assert.ok(state.pastures[0].name.length > 0 && state.pastures[0].name !== 'undefined');
    assert.ok(state.pastures[1].name.length > 0 && state.pastures[1].name !== 'undefined');
    assert.equal(state.pastures[2].name, 'Mon pré perso');
    assert.ok(state.pastures[3].name.length > 0);
});

test('v1.194 : Tournée cadeaux 1-clic respecte les cadenas du marché et priorise les cadeaux adorés', () => {
    setState(newState());
    state.level = 30;
    G.ensureVillagers();
    const ids = ['odette', 'gaston', 'lucie'];
    // Donner le cadeau adoré d'Odette (déverrouillé) et cadenasser celui de Gaston
    const loveOdette = LOVES.odette;
    const loveGaston = LOVES.gaston;
    state.inventory[loveOdette] = 2;
    state.inventory[loveGaston] = 2;
    state.locked = { [loveGaston]: true };

    assert.equal(G.giftTourCount(ids), 1);
    const done = G.giveAllGifts(ids);
    assert.equal(done, 1);
    assert.equal(G.giftedToday('odette'), true);
    assert.equal(G.giftedToday('gaston'), false, 'Produit cadenassé non consommé');
    assert.equal(state.inventory[loveOdette], 1);
    assert.equal(state.inventory[loveGaston], 2);
});
