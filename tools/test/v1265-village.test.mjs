// 1.265 : le terrain du camping, la maison en coupe et le concours avec ses portraits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SPRITES } from '../../src/art/camping.js';
import { sceneBg } from '../../src/art/camping.js';
import { houseSvg, ROOMS, HOUSE_W, HOUSE_H } from '../../src/art/foyer.js';
import { PROFILES } from '../../src/data/camping.js';
import { FOYER } from '../../src/data/family.js';

const clean = s => !/NaN|undefined|null|Infinity/.test(s);

test('chaque type de campeur a sa propre tente', () => {
    const arts = Object.keys(PROFILES).map(p => SPRITES.tent('#e2582f', p));
    assert.equal(new Set(arts).size, arts.length);
    assert.ok(arts.every(clean));
    assert.ok(clean(SPRITES.tent('#e2582f', 'inconnu')), 'un profil inconnu garde une tente');
});

test('les huit aménagements ont un dessin', () => {
    for (const id of ['well', 'toilets', 'pavilion', 'swing', 'shop', 'chalets', 'brasero', 'terroirs']) assert.ok(clean(SPRITES[id]()), id);
});

test('le terrain se dessine à toutes les tailles', () => {
    for (const [cabins, pitches] of [[[136], [230]], [[136, 198], [292, 364, 436]]]) {
        const brook = cabins.at(-1) + 50,
            place = pitches.at(-1) + 54;
        assert.ok(clean(sceneBg({ h: place + 118, amen: 70, cabins, brook, pitches, place })));
    }
});

test('chaque pièce du foyer a sa place dans la maison, à tous les niveaux', () => {
    for (const r of FOYER) {
        const b = ROOMS[r.id];
        assert.ok(b, r.id);
        assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= HOUSE_W && b.y + b.h <= HOUSE_H, r.id);
        const seen = new Set();
        for (let l = 0; l <= r.lv.length; l++) {
            const s = houseSvg({ [r.id]: l });
            assert.ok(clean(s), `${r.id} ${l}`);
            seen.add(s);
        }
        assert.equal(seen.size, r.lv.length + 1, `${r.id} change à chaque niveau`);
    }
});
