// 1.205 : les bâtiments du domaine (plan, fiche, dessins par palier).
import test from 'node:test';
import assert from 'node:assert/strict';
import { DOMAINE_IDS, WORK_IDS } from '../../src/data/domaine.js';
import { domPiece, domThumb, domaineScene, workPiece, worksScene } from '../../src/art/village/domaine.js';

test('1.205 : chaque palier change le dessin de sa branche', () => {
    for (const b of DOMAINE_IDS) {
        const seen = new Set(Array.from({ length: 9 }, (_, l) => domPiece(b, l)));
        assert.equal(seen.size, 9, `${b} : un dessin par palier`);
    }
    assert.equal(new Set([0, 1, 2, 3, 4].map(l => domPiece('plan', l))).size, 5);
    for (const w of WORK_IDS) assert.equal(new Set([0, 1, 2, 3].map(l => workPiece(w, l))).size, 4, w);
});

test('1.205 : chaque terrain à bâtir se reconnaît', () => {
    assert.equal(new Set(DOMAINE_IDS.map(b => domPiece(b, 0))).size, DOMAINE_IDS.length);
    assert.equal(new Set(WORK_IDS.map(w => workPiece(w, 0))).size, WORK_IDS.length);
});

test('1.205 : les plans montrent tous les bâtiments, sans identifiant SVG ni valeur cassée', () => {
    const lv = Object.fromEntries(DOMAINE_IDS.map((b, k) => [b, k % 9]));
    const d = domaineScene(lv, { plan: 3, sel: 'barn', ready: ['quay'] });
    const w = worksScene(Object.fromEntries(WORK_IDS.map((x, k) => [x, k % 4])));
    for (const b of [...DOMAINE_IDS, 'plan']) assert.ok(d.includes(`data-id="${b}"`), b);
    for (const x of WORK_IDS) assert.ok(w.includes(`data-id="${x}"`), x);
    for (const s of [d, w, domThumb('barn', 8)]) assert.ok(!/ id="|undefined|NaN/.test(s));
    assert.equal(d, domaineScene(lv, { plan: 3, sel: 'barn', ready: ['quay'] }), 'le même domaine donne le même dessin');
    assert.ok(d.includes('dom-night') && d.includes('dom-glow'));
});
