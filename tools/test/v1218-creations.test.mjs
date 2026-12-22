// 1.218 : Créations — la pâtisserie ne se vend jamais à perte, et les dessins changent avec chaque ingrédient.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memStore } from './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setView } from '../../src/core/view.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { PAT_CLASSICS } from '../../src/data/patisserie.js';
import '../../src/art/index.js';
import { confSvg } from '../../src/art/confiserie.js';
import { epicerieSvg } from '../../src/art/epicerie.js';
import { CONF_KINDS, CONF_KIND_IDS } from '../../src/data/confiserie.js';
import { EPICERIE_KINDS, EPICERIE_KIND_IDS } from '../../src/data/epicerie.js';

const ING = ['orange', 'mint', 'cinnamon'];

test('1.218 : aucun Grand Classique de pâtisserie ne se vend moins cher que ses ingrédients', () => {
    setStore(memStore());
    G.loadGame();
    setView({ started: false, tab: 'machines' });
    state.level = 80;
    G.ensurePatisserie();
    for (const cl of PAT_CLASSICS) {
        G.loadPatClassic(cl.id);
        const pv = G.previewPat();
        const cost = Object.entries(pv.cost).reduce((n, [id, q]) => n + (ITEMS[id] ? ITEMS[id].sell : 0) * q, 0);
        assert.ok(pv.unitPrice * pv.batch >= cost, `${cl.name} : ${pv.unitPrice} × ${pv.batch} < ${cost}`);
    }
});

test('1.218 : chaque ingrédient ajouté change le dessin des confiseries et de l’épicerie', () => {
    const check = (svg, kind, base, shape, extra, max) => {
        let last = null;
        for (let n = 0; n <= Math.min(3, max); n++) {
            const s = svg({ id: 'x', kind, base, ...extra(shape), ings: ING.slice(0, n), stars: 2 });
            assert.ok(s.startsWith('<svg') && s.endsWith('</svg>') && !/undefined|NaN/.test(s), `${kind}/${shape}/${n}`);
            assert.notEqual(s, last, `${kind}/${shape} : ingrédient ${n} sans effet`);
            last = s;
        }
    };
    for (const k of CONF_KIND_IDS)
        for (const sh of CONF_KINDS[k].shapes) check(confSvg, k, CONF_KINDS[k].bases?.[0]?.id || 'milk', sh.id || sh, s => ({ shape: s }), CONF_KINDS[k].maxIngs);
    for (const k of EPICERIE_KIND_IDS)
        for (const v of EPICERIE_KINDS[k].vessels) check(epicerieSvg, k, EPICERIE_KINDS[k].bases[0].id, v.id || v, s => ({ vessel: s }), EPICERIE_KINDS[k].maxIngs);
});
