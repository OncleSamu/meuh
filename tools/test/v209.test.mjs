// 1.209 : les terres lointaines ont leurs onglets, et les longues listes se tournent page par page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../src/', import.meta.url);
const read = f => readFileSync(new URL(f, root), 'utf8');
const LANDS = { isle: 'island', oasis: 'oasis', nord: 'nord', asie: 'asie' };
// les onglets que chaque terre déclare : ['field', 'Champ'…]
const tabsOf = land => {
    const src = read(`ui/views/${LANDS[land]}.js`);
    const at = src.indexOf(`'v-${land}'`);
    assert.ok(at > 0, land);
    return [...src.slice(at, at + 1200).matchAll(/\['(field|grove|beasts|trade)',/g)].map(m => m[1]);
};
const files = dir => readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(`${dir}${e.name}/`) : e.name.endsWith('.js') ? [dir + e.name] : []));

test('1.209 : chaque raccourci vers une terre mène à un onglet qui existe', () => {
    let n = 0;
    for (const f of [...files('ui/'), ...files('systems/')])
        for (const [, land, tab] of read(f).matchAll(/farm\/island#(\w+)-(\w+)/g)) {
            assert.ok(LANDS[land], `${f} : ${land}`);
            assert.ok(tabsOf(land).includes(tab), `${f} : ${land}-${tab}`);
            n++;
        }
    assert.ok(n > 10);
});

test('1.209 : aucune liste de chargement ne cache des produits', () => {
    for (const [land, sheet] of [
        ['isle', 'schoonerLoad'],
        ['oasis', 'caravanLoad'],
        ['nord', 'sledLoad'],
        ['asie', 'junkLoad'],
    ]) {
        const src = read(`ui/views/${LANDS[land]}.js`);
        const body = src.slice(src.indexOf(`defineSheet('${sheet}'`)).split('\n});')[0];
        assert.ok(body.includes(`page('${sheet}'`), sheet);
        assert.ok(!/\.slice\(0, \d+\)/.test(body), sheet);
    }
});
