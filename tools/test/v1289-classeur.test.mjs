// 1.289 : le classeur MeuhCG en albums.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { TCG_CARDS, TCG_SET_IDS } from '../../src/data/tcg.js';
import * as G from '../../src/systems/index.js';

test('1.289 : chaque album annonce le souvenir que sa série offre vraiment', () => {
    const T = G.ensureTcg();
    T.cards = Object.fromEntries(TCG_CARDS.map(c => [c.id, 1]));
    T.seriesDecos = {};
    G.tcgCheckSeriesRewards();
    for (const id of TCG_SET_IDS) assert.equal(G.tcgSeriesDeco(id).id, T.seriesDecos[id], id);
});

test('1.289 : les styles du classeur gardent la taille minimale du texte', () => {
    const css = fs.readFileSync(new URL('../../src/styles/95-tcg5-classeur.css', import.meta.url), 'utf8');
    for (const [, n] of css.matchAll(/font-size: (0?\.\d+)rem/g)) assert.ok(+n >= 0.68, `${n}rem`);
});
