// 1.210 : rien ne se répète à l'écran, et la gelée n'alerte que s'il y a des arbres à protéger.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL(`../../src/ui/${f}`, import.meta.url), 'utf8');

test('1.210 : la gelée se tait quand il n’y a aucun arbre à protéger', () => {
    assert.match(read('todo.js'), /frostStatus\(\) === 'warn' && G\.torchNeed\(\)/);
    assert.ok(read('views/orchard3.js').includes('if (!lit && !G.torchNeed()) return'));
});

test('1.210 : la parcelle choisie n’est pas répétée dans la liste des autres', () => {
    const src = read('views/domwine.js');
    assert.ok(src.includes('Les autres parcelles'));
    assert.ok(src.includes('VINE_TERROIRS.filter(tr => tr.id !== selectedId)'));
    assert.ok(src.includes('Au chai : ${lotsTxt(tr.id)}'), 'la fiche garde le stock de la parcelle, trié par stade (1.213)');
});
