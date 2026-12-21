// 1.201 : l'audit des ajouts. Ce qui avait vieilli ne doit pas revenir.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { BOOK_EXTRA } from '../../src/data/meta.js';
import { MAX_LEVEL } from '../../src/data/progress.js';

test('liste des niveaux : aucun lieu répété, l’hydromel annoncé', () => {
    const all = [];
    for (let l = 1; l <= MAX_LEVEL; l++) for (const x of G.unlocksAt(l)) all.push(x.name);
    for (const n of all) assert.ok((n.match(/\(Ferme \|/g) || []).length < 2, n);
    assert.ok(all.some(n => n.startsWith('L’hydromel')));
});

test('livre de la ferme : tous les ajouts existent', () => {
    for (const x of Object.values(BOOK_EXTRA)) for (const id of x.ids) assert.ok(ITEMS[id], id);
    assert.equal(BOOK_EXTRA.garden.ids.length, 12);
});

test('un parfum léger ne s’appelle jamais « Eau eau de »', () => {
    assert.doesNotMatch(G.perfumeAutoName('lemon', 'orangeBlossomWater', 'cognac', 'fraiche'), /^Eau eau/i);
});
