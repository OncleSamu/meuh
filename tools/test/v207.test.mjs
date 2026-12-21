// 1.207 : les raccourcis du journal du matin ouvrent le bon onglet de Pêche et de Nature.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

test('1.207 : chaque onglet visé par un raccourci existe', () => {
    const src = read('src/ui/todo.js') + read('src/ui/navigate.js') + read('src/systems/player.js');
    const tabs = {
        pond: [...read('src/ui/views/pond.js').matchAll(/\['(\w+)', '[^']+', null/g)].map(m => m[1]),
        nature: [...read('src/ui/views/nature.js').matchAll(/\['(\w+)', '[^']+', \[/g)].map(m => m[1]),
    };
    const goes = [...src.matchAll(/farm\/(pond|nature)#(\w+)/g)];
    assert.ok(goes.length >= 10);
    for (const [, view, tab] of goes) assert.ok(tabs[view].includes(tab), `${view}#${tab}`);
});
