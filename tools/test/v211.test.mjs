// 1.211 : les notes de version restent simples, et les petits textes lisibles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CHANGELOG } from '../../src/data/changelog.js';

test('1.211 : aucune note de version n’a de tiret cadratin', () => {
    for (const v of CHANGELOG) {
        assert.ok(!v.title.includes('—') && !v.items.some(i => i.includes('—')), v.v);
    }
});

test('1.211 : pas de texte sous 0,62 rem hors des cartes MeuhCG et de la constellation', () => {
    const dir = new URL('../../src/styles/', import.meta.url);
    for (const f of readdirSync(dir).filter(x => x.endsWith('.css') && !/tcg|skilltree/.test(x) && !x.startsWith('99')))
        for (const [, n] of readFileSync(new URL(f, dir), 'utf8').matchAll(/font-size: 0?(\.\d+)rem/g)) assert.ok(+n >= 0.62, `${f} : ${n}rem`);
});
