// 1.202 : les 17 plats redessinés restent distincts, et la nuit du camping suit l'horloge de la ferme.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPR } from '../../src/art/index.js';

const DISHES =
    'ravioli lambLasagna lotusDimSum monkfishSaffron monkfishTartare grilledSwordfish smokedSwordfish swordfishCarpaccio arcticCharGravlax smokedArcticChar arcticCharBaked bakedArcticCod smokedArcticCod halibutButter kingCrabButter grilledAyu ayuTempura'.split(' ');

test('chaque plat redessiné a son dessin, sans valeur manquante', () => {
    const seen = new Set(DISHES.map(id => SPR.item(id)));
    assert.equal(seen.size, 17);
    for (const s of seen) assert.doesNotMatch(s, /NaN|undefined/);
});

test('le camping ne lit plus l’heure du téléphone', () => {
    assert.doesNotMatch(readFileSync(new URL('../../src/ui/views/campmap.js', import.meta.url), 'utf8'), /getHours/);
});
