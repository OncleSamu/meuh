// 1.287.1 : une barre vivante (data-live) se remplit par transform: scaleX sur toute sa largeur.
// Une règle qui fixe la largeur de son <i> la rend invisible : c'est ce qui était arrivé à la pousse des plantes et des petits.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
import './helpers.mjs';
import { state } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { bar } from '../../src/ui/kit.js';
import { sprite } from '../../src/art/index.js';
import { DOMAINE } from '../../src/data/domaine.js';

const root = path.resolve(import.meta.dirname, '../..');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

test('aucun style ne fixe la largeur d’une barre vivante', () => {
    // les classes données aux barres vivantes dans les écrans : bar(0, 'pbar', `plot:…`)
    const cls = new Set(['bar']);
    for (const f of walk(path.join(root, 'src/ui')))
        for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bbar\(0, ['`]([^'`]*)['`], /g)) for (const c of m[1].replace(/\$\{[^}]*\}/g, ' ').split(/\s+/)) if (c) cls.add(c);
    assert.ok(cls.has('pbar') && cls.has('gbar'));
    const bad = [];
    for (const f of walk(path.join(root, 'src/styles')))
        postcss.parse(fs.readFileSync(f, 'utf8')).walkRules(r => {
            const hit = r.selectors.some(s => {
                const m = s.match(/([^\s>]+)\s*>?\s*i$/);
                return m && (m[1].match(/\.[\w-]+/g) || []).some(c => cls.has(c.slice(1)));
            });
            if (hit) r.walkDecls(/^(width|max-width)$/, d => bad.push(`${path.basename(f)} ${r.selector} { ${d} }`));
        });
    assert.deepEqual(bad, []);
    assert.match(bar(0, 'pbar', 'plot:0'), /data-live="plot:0"/);
});

test('les icônes écrites dans les écrans ont toutes un dessin', () => {
    const missing = [];
    for (const f of walk(path.join(root, 'src/ui')).filter(f => f.endsWith('.js')))
        for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:\[|\bart\(|artImg\()'(ui|item)', ?'(\w+)'[\],)]/g)) {
            let ok = false;
            try {
                ok = !!sprite(m[1], m[2]);
            } catch {
                // dessin introuvable
            }
            if (!ok) missing.push(`${path.basename(f)} ${m[1]}/${m[2]}`);
        }
    assert.deepEqual(missing, []);
    for (const r of G.RIBBON_SHOP) assert.ok(sprite(r.icon[0], r.icon[1]), r.name);
    for (const d of Object.values(DOMAINE)) assert.ok(sprite(d.icon[0], d.icon[1]), d.name);
});

test('récolter une case ensablée la dégage, et la neige ne compte pas comme prête', () => {
    G.loadGame();
    state.barn.lvl = 30;
    const p = state.oasis.plots[0];
    Object.assign(p, { open: true, id: 'cumin', prog: 9999, ready: true, sand: true });
    assert.ok(G.harvestOasis(0, null, true));
    assert.equal(p.id, null);
    assert.equal(!!p.sand, false);
    const n = state.nord.plots[0];
    Object.assign(n, { open: true, id: 'rye', prog: 9999, ready: true, snow: true });
    assert.equal(G.nordToPick(), 0);
    n.snow = false;
    assert.equal(G.nordToPick(), 1);
});
