// 1.206 : les paliers et les listes des carnets de Créations (ui/studio.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tierRows, classicRow } from '../../src/ui/studio.js';

test('Carnet : les paliers acquis se comptent, les deux suivants s’affichent', () => {
    const t = (name, done, can) => ({ name, done, can, have: 1, need: 3, reward: '', action: '<b>Réclamer</b>' });
    const html = tierRows([t('Un', true, false), t('Deux', false, true), t('Trois', false, false), t('Quatre', false, false)]);
    assert.ok(!html.includes('Un<') && html.includes('Deux') && html.includes('Trois') && !html.includes('Quatre'));
    assert.ok(html.includes('Réclamer'), 'le palier atteint garde son bouton');
    assert.ok(html.includes('Paliers acquis : 1 sur 4'));
});

test('Carnet : l’histoire d’un classique se lit une fois découvert', () => {
    const c = { art: '', name: 'Brie', rec: 'Vache', desc: 'Un joyau', action: '' };
    assert.ok(!classicRow({ ...c, found: false }).includes('Un joyau'));
    assert.ok(classicRow({ ...c, found: true }).includes('Un joyau'));
});
