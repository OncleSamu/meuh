// 1.254 : la mine a une roche, une veine et une géode par strate, et un dessin pour chaque minerai qu'on y trouve.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SPR } from '../../src/art/index.js';
import { MINE_STRATA } from '../../src/data/mine.js';
import { domWineSvg } from '../../src/art/domwine.js';

const cap = s => s[0].toUpperCase() + s.slice(1);

test('1.254 : chaque case de chaque strate a son dessin', () => {
    const rocks = new Set();
    for (const st of MINE_STRATA) {
        const ids = ['Rock', 'Vein', 'Geode'].map(k => `mine${k}${cap(st.id)}`);
        for (const [ore] of st.ores) if (ore !== 'stone') ids.push(`mineOre${cap(ore.replace('Ore', ''))}${cap(st.id)}`);
        for (const id of ids) {
            assert.ok(SPR.has.ui[id], id);
            assert.ok(!/undefined|NaN/.test(SPR.ui(id)), id);
        }
        rocks.add(SPR.ui(ids[0]));
    }
    assert.equal(rocks.size, MINE_STRATA.length);
});

test('1.254 : la médaille d’un grand cru reste au-dessus de l’année', () => {
    for (const bottle of ['bordelaise', 'bourguignonne', 'champenoise', 'alsace', 'clavelin', 'magnum'])
        for (const labelShape of ['classique', 'ecusson', 'arche', 'moderne']) {
            const svg = domWineSvg({ family: 'red', bottle, labelShape, classic: true, year: 14 }, 'md');
            const [, y] = svg.match(/<g transform="translate\([\d.]+ ([\d.]+)\) scale\(1\)"><path d="M-5 4/);
            assert.ok(+y + 16 < 145, `${bottle} ${labelShape} ${y}`);
        }
});
