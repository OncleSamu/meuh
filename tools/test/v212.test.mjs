// 1.212 : les dessins de la pêche, des trophées et du lot B.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPR } from '../../src/art/index.js';
import { pondScene } from '../../src/art/peche/scenes.js';
import { SPOTS } from '../../src/data/fishing.js';
import { DEFIS } from '../../src/data/defis.js';

test('1.212 : chaque coin de pêche a son propre paysage', () => {
    const ids = Object.keys(SPOTS);
    const seen = new Set(ids.map(pondScene));
    assert.equal(seen.size, ids.length);
    for (const s of seen) assert.ok(s.includes('<svg') && !/NaN|undefined/.test(s));
});

test('1.212 : chaque défi a un monument dessiné pour la salle des trophées', () => {
    for (const d of Object.values(DEFIS)) assert.ok(SPR.ui(d.deco).includes('<svg'), d.name);
});

test('1.212 : les dessins du lot B sont ceux du jeu, sans valeur cassée', () => {
    const src = readFileSync(new URL('../../src/art/retouches/lot-b.js', import.meta.url), 'utf8');
    let kind = null,
        n = 0;
    for (const line of src.split('\n')) {
        const k = line.match(/^Object\.assign\((items|ui|machines),/);
        if (k) kind = { items: 'item', ui: 'ui', machines: 'machine' }[k[1]];
        const id = kind && line.match(/^ {4}(\w+): \(\) =>/);
        if (!id) continue;
        const s = SPR[kind](id[1]);
        assert.ok(s.includes('<svg') && !/NaN|undefined/.test(s), id[1]);
        n++;
    }
    assert.equal(n, 31);
});
