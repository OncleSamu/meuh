// Le Codex (tools/codex.*) : ses calculs de la Pâtisserie et du Vignoble sont ceux du jeu, et sa page n'a pas d'emoji.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newState, setState } from '../../src/core/state.js';
import { ITEMS } from '../../src/data/items.js';
import * as DW from '../../src/data/domwine.js';
import * as PAT from '../../src/data/patisserie.js';
import * as G from '../../src/systems/index.js';
import { evalPat, evalWine } from '../codex-art.js';
import * as FJ from '../codex-jour.js';

const sell = id => ITEMS[id]?.sell || 0;
// tirage répétable
let seed = 7;
const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
const pick = list => list[rnd(list.length)].id;
const some = (list, max) => [...new Set(Array.from({ length: rnd(max + 1) }, () => pick(list)))];

function boot() {
    const s = newState();
    s.level = 100;
    setState(s);
    G.ensurePatisserie();
    G.ensureDomWine();
}

test('Pâtisserie : le Codex calcule comme l’atelier', () => {
    boot();
    const same = d => {
        const game = G.previewPat({ ...d, name: '' });
        const codex = evalPat(d, sell);
        assert.deepEqual(
            [codex.name, codex.value, codex.batch, codex.time, codex.stars, codex.balance, codex.axes, codex.cost],
            [game.name, game.unitPrice, game.batch, game.timeSec, game.stars, game.balance, game.axes, game.cost],
            JSON.stringify(d),
        );
    };
    for (const c of PAT.PAT_CLASSICS) same({ ...c, inserts: c.insert ? [c.insert] : [] });
    for (let i = 0; i < 400; i++)
        same({
            shape: pick(PAT.PAT_SHAPES),
            base: pick(PAT.PAT_BASES),
            cream: pick(PAT.PAT_CREAMS),
            inserts: some(PAT.PAT_INSERTS, 2),
            glazeStyle: pick(PAT.PAT_GLAZE_STYLES),
            glazeCol: pick(PAT.PAT_GLAZE_COLORS),
            decors: some(PAT.PAT_DECORS, 2),
            stand: pick(PAT.PAT_STANDS),
        });
});

test('Vignoble : le Codex calcule comme le chai', () => {
    boot();
    const D = G.ensureDomWine();
    let grandsCrus = 0;
    for (let i = 0; i < 600; i++) {
        const age = rnd(DW.VINE_AGES.length);
        for (const t of DW.VINE_TERROIRS) D.plots[t.id] = { ...D.plots[t.id], unlocked: true, harvests: DW.VINE_AGES[age].min };
        const srcs = [...new Set(Array.from({ length: 1 + rnd(3) }, () => (rnd(6) ? 't:' + pick(DW.VINE_TERROIRS) : 'g:grape')))];
        const own = srcs.some(s => s !== 'g:grape');
        const d = {
            family: pick(DW.WINE_FAMILIES),
            blend: srcs.map((src, k) => ({ src, pct: { 1: [100], 2: [60, 40], 3: [50, 30, 20] }[srcs.length][k] })),
            harvest: own ? pick(DW.HARVEST_STAGES) : 'maturite',
            method: pick(DW.WINE_METHODS),
            vessel: pick(DW.WINE_VESSELS.filter(v => !v.needWork)),
            toast: pick(DW.WINE_TOASTS),
            touch: rnd(3) ? pick(DW.WINE_TOUCHES) : null,
            bottle: pick(DW.BOTTLE_SHAPES),
        };
        const game = G.previewDomWine({ ...d, name: '' });
        const codex = evalWine({ ...d, age, weather: game.wx.id });
        if (codex.classic) grandsCrus++;
        assert.deepEqual(
            [codex.name, codex.value, codex.batch, codex.time, codex.stars, codex.harmony, codex.axes, codex.classic?.id],
            [game.name, game.unitPrice, game.batch, game.timeSec, game.stars, game.harmony, game.axes, game.classic?.id],
            JSON.stringify({ ...d, age }),
        );
    }
    assert.ok(grandsCrus > 20, 'des Grands Crus doivent sortir du tirage');
});

test('Le Codex n’a pas d’emoji', () => {
    const page = readFileSync(new URL('../codex.template.html', import.meta.url), 'utf8');
    assert.deepEqual(page.match(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{2604}\u{2607}-\u{27BF}]|\u{FE0F}/gu), null);
});

test('Ferme d’un jour : le Codex explique chaque but et chaque condition', () => {
    assert.deepEqual(FJ.goalMissing(), []);
    const page = readFileSync(new URL('../codex.template.html', import.meta.url), 'utf8');
    const needs = page.slice(page.indexOf('const FJ_NEEDS'), page.indexOf('const FJ_RAR'));
    for (const x of [...FJ.JOUR_PERKS, ...FJ.JOUR_BENCH, ...FJ.JOUR_MEETS]) if (x.need) assert.match(needs, new RegExp(`\\b${x.need}: '`), x.need);
    const doms = page.slice(page.indexOf('const FJ_DOMS'), page.indexOf('const FJ_NEEDS'));
    for (const r of FJ.JOUR_RULES) assert.match(doms, new RegExp(`\\b${r.dom}: '`), r.id);
});
