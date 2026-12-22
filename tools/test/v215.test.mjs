// 1.215 : le Grand Salon des Parfums a son propre monument.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { state, newState, setState } from '../../src/core/state.js';
import { DEFIS } from '../../src/data/defis.js';
import { DECOS } from '../../src/data/farm.js';
import { SPR } from '../../src/art/index.js';
import * as G from '../../src/systems/index.js';

test('1.215 : chaque grand défi a un monument à lui', () => {
    const decos = Object.values(DEFIS).map(d => d.deco);
    assert.equal(new Set(decos).size, decos.length);
    for (const d of Object.values(DEFIS)) assert.ok(DECOS[d.deco].desc.includes(d.name), d.name);
    assert.ok(SPR.ui('grandFlacon').includes('<svg'));
});

test('1.215 : le Salon déjà gagné en or offre le grand flacon, une seule fois', () => {
    const s = newState();
    s.defis = { cur: null, recent: [], trophies: { salonParfums: { best: 4, n: 2, gold: 1 } }, next: 0, history: [] };
    s.decorInv.perfumeFountain = 1;
    setState(s);
    G.ensureDefis();
    G.ensureDefis();
    assert.equal(state.decorInv.grandFlacon, 1);
    assert.equal(state.decorInv.perfumeFountain, 1);
});

test('1.215 : sans médaille d’or au Salon, rien n’est offert', () => {
    const s = newState();
    s.defis = { cur: null, recent: [], trophies: { salonParfums: { best: 2, n: 1, gold: 0 } }, next: 0, history: [] };
    setState(s);
    G.ensureDefis();
    assert.equal(state.decorInv.grandFlacon, undefined);
});
