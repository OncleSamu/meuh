// 1.253 : les traits ajoutés ne changent ni les anciens identifiants ni les visages déjà tirés.
import test from 'node:test';
import assert from 'node:assert/strict';
import { habitantArt, idOf, isHabitant, lookOf, randomId } from '../../src/art/habitants.js';

test('1.253 : un identifiant de 12 chiffres reste le même, les nouveaux traits s’écrivent à la suite', () => {
    const old = 'h514012302620';
    assert.equal(idOf(lookOf(old)), old);
    const id = idOf({ ...lookOf(old), mouth: 2, hatColor: 16 });
    assert.equal(id, old + '02g');
    assert.ok(isHabitant(id) && !isHabitant(old + '02'));
    assert.deepEqual([lookOf(id).mouth, lookOf(id).hatColor, lookOf(id).hat], [2, 16, 2]);
});

test('1.253 : les graines du jeu tirent les mêmes visages qu’en 1.252', () => {
    assert.deepEqual(
        [
            randomId(7, { female: true }),
            randomId(41021, { male: true, season: 'ete' }),
            randomId(78932, { female: true, season: 'printemps' }),
            randomId(12345),
        ],
        ['h0a1060700370', 'h8d303363b6a8', 'h5i0034003330', 'h7bb018900c45'],
    );
});

test('1.253 : le tirage de l’éditeur atteint les nouveaux choix et se dessine toujours', () => {
    const seen = { hair: 0, collar: 0, mouth: 0, hatColor: 0 };
    for (let s = 1; s <= 200; s++) {
        const id = randomId(s * 7919, { wide: true, [s % 2 ? 'female' : 'male']: true });
        const k = lookOf(id);
        assert.ok(isHabitant(id) && !/undefined|NaN/.test(habitantArt(id)));
        if (k.hair > 19) seen.hair++;
        if (k.collar > 11) seen.collar++;
        if (k.mouth) seen.mouth++;
        if (k.hatColor) seen.hatColor++;
    }
    for (const t in seen) assert.ok(seen[t] > 5, t);
});
