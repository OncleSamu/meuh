import test from 'node:test';
import assert from 'node:assert/strict';
import { createService, tick, startDish, addIngredient, plate, serve, discard, cancelJob, stars } from '../../src/restaurant/engine.js';
import { dishes } from '../../src/restaurant/catalog.js';

test('dorade : ingrédients réels, cuisson, dressage et service', () => {
    const d = dishes.bakedBream;
    assert.deepEqual(d.ing, { bream: 1, potato: 2, lemon: 1 });
    const s = createService([d], 1);
    tick(s);
    assert.ok(startDish(s, d.id));
    assert.ok(startDish(s, d.id));
    assert.equal(startDish(s, d.id), false);
    assert.ok(cancelJob(s, d.station, 1));
    assert.equal(plate(s, d.station), false);
    for (const [id, n] of Object.entries(d.ing)) for (let i = 0; i < n; i++) assert.ok(addIngredient(s, d.station, id));
    assert.equal(addIngredient(s, d.station, 'lemon'), false);
    tick(s, d.seconds);
    assert.ok(plate(s, d.station));
    assert.ok(serve(s, 0));
    assert.equal(serve(s, 0), false);
    assert.equal(s.served, 1);
    assert.ok(s.done);
});
test('un plat oublié brûle et un client impatient part', () => {
    const d = dishes.bakedBream;
    const s = createService([d], 1);
    tick(s);
    startDish(s, d.id);
    for (const [id, n] of Object.entries(d.ing)) for (let i = 0; i < n; i++) addIngredient(s, d.station, id);
    tick(s, d.seconds + s.rules.burn);
    assert.equal(s.burned, 1);
    assert.equal(plate(s, d.station), false);
    tick(s, 40);
    assert.equal(s.missed, 1);
    assert.ok(s.done);
});

test('deux cuissons indépendantes et passe récupérable', () => {
    const d = dishes.bakedBream;
    const s = createService([d], 2, 'calm');
    tick(s);
    assert.ok(startDish(s,d.id));
    assert.ok(startDish(s,d.id));
    for (const [id,n] of Object.entries(d.ing)) for (let i=0;i<n;i++) assert.ok(addIngredient(s,d.station,id,1));
    tick(s,d.seconds);
    assert.equal(plate(s,d.station,0),false);
    assert.ok(plate(s,d.station,1));
    assert.ok(discard(s,0));
    assert.equal(discard(s,0),false);
    assert.equal(s.discarded,1);
    assert.equal(stars(s),0);
});
test('service parfait et score', () => {
    const d = dishes.bakedBream;
    const s = createService([d],1,'rush');
    tick(s);
    startDish(s,d.id);
    for (const [id,n] of Object.entries(d.ing)) for (let i=0;i<n;i++) addIngredient(s,d.station,id);
    tick(s,d.seconds);
    assert.ok(plate(s,d.station));
    assert.ok(serve(s,0));
    assert.equal(stars(s),3);
    assert.ok(s.score >= 100);
    assert.equal(s.bestCombo,1);
});

test('le glisser-déposer cible précisément le poste choisi', () => {
    const d = dishes.bakedBream;
    const s = createService([d], 1);
    assert.ok(startDish(s, d.id, 1));
    assert.equal(s.jobs[0].slot, 1);
    assert.equal(startDish(s, d.id, 1), false);
    assert.equal(startDish(s, d.id, 2), false);
    assert.ok(startDish(s, d.id, 0));
});
