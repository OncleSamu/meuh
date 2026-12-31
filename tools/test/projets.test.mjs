import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { state, fromSave, serializeState } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import { ALL_LIEUX } from '../../src/data/lieux.js';
import { PROJETS, PROJET_SPOTS, VALLEE } from '../../src/data/projets.js';
import { BLESS } from '../../src/data/blanche.js';
import { PROJECTS, VILLAGERS } from '../../src/data/village.js';
import { PUZZLE_SIZES } from '../../src/data/puzzles.js';
import { MAP_BG } from '../../src/art/maps.js';
import { SPR } from '../../src/art/index.js';
import './helpers.mjs';

const DAY = 86400000;
let t = 0;
const farm = (lvl, story = true) => {
    t = new Date(2027, 0, 4, 10).getTime();
    setClock(() => t);
    G.loadGame();
    state.level = lvl;
    state.projets = undefined;
    state.faits = {};
    if (story) for (const p of Object.values(PROJECTS)) state.projects[p.id] = { given: {}, done: true };
};
const steps = Object.values(PROJETS).flatMap(p => p.steps);

test('projets : lieux, dessins, décors et bienfaits existent', () => {
    const ids = new Set(ALL_LIEUX.map(l => l.id));
    for (const p of Object.values(PROJETS)) {
        assert.equal(p.steps.length, PROJET_SPOTS.length, p.id);
        assert.equal(new Set(p.steps.map(s => s.lieu)).size, 8, p.id);
        assert.ok(VILLAGERS[p.vid] && MAP_BG[p.map] && BLESS[p.bless], p.id);
        assert.match(SPR.ui(p.center), /^<svg/);
        for (const s of p.steps) {
            assert.ok(ids.has(s.lieu), s.lieu);
            assert.match(SPR[s.icon[0]](s.icon[1]), /^<svg/, s.icon[1]);
            assert.equal(s.act.includes('{n}'), s.n > 1, s.act);
        }
    }
});

test('projets : tous les lieux servent, sauf ceux qu’on finit un jour', () => {
    const used = new Set(steps.map(s => s.lieu));
    assert.deepEqual(
        ALL_LIEUX.filter(l => !used.has(l.id)).map(l => l.id),
        ['maison', 'ronde', 'rucher', 'histoire', 'casino', 'coupe'],
    );
});

test('projets : chaque étape est comptée par une règle du jeu', () => {
    const src = readdirSync('src/systems')
        .filter(f => f !== 'projets.js')
        .map(f => readFileSync('src/systems/' + f, 'utf8'))
        .join('\n');
    for (const s of steps) {
        const line = sys.match(new RegExp(`^    ${s.lieu}: \\(\\) => (.*),$`, 'm'));
        if (new RegExp(`fait\\([^)]*'${s.lieu}'`).test(src) || s.lieu.startsWith('pz_') || s.lieu === 'jour') continue;
        assert.ok(line, s.lieu);
        for (const [, k] of line[1].matchAll(/st\('(\w+)'\)/g)) assert.match(src, new RegExp(`stats\\.${k}(\\+\\+| \\+?=)`), s.lieu + ' ' + k);
    }
});

const bump = (p, c) => {
    for (const s of p.steps) {
        for (let k = 0; k < 200 && G.stepGot(s, c) < c.need[s.lieu]; k++) {
            G.fait(s.lieu);
            for (const m of USED_STATS[s.lieu] || []) state.stats[m] = (state.stats[m] || 0) + 1;
            if (s.lieu.startsWith('pz_')) G.puzzleData(s.lieu.slice(3)).n++;
            if (s.lieu === 'jour') state.jour = { ...state.jour, n: ((state.jour && state.jour.n) || 0) + 1 };
            if (s.lieu === 'levain') state.levain = { ...state.levain, n: ((state.levain && state.levain.n) || 0) + 1 };
            if (s.lieu === 'mamie') state.mamie = { ...state.mamie, n: ((state.mamie && state.mamie.n) || 0) + 1 };
            if (s.lieu === 'table') state.table = { ...state.table, total: ((state.table && state.table.total) || 0) + 1 };
            if (s.lieu === 'patisserie') state.patisserie = { ...state.patisserie, total: ((state.patisserie && state.patisserie.total) || 0) + 1 };
            if (s.lieu === 'vignoble') state.domWine = { ...state.domWine, plots: { a: { harvests: k + 1 } } };
        }
        G.projetTick();
    }
};
const sys = readFileSync('src/systems/projets.js', 'utf8');
const USED_STATS = Object.fromEntries([...sys.matchAll(/^ {4}(\w+): \(\) => (.*),$/gm)].reverse().map(([, id, l]) => [id, [...l.matchAll(/st\('(\w+)'\)/g)].map(m => m[1])]));

test('projets : chacun s’ouvre à son niveau, pas avant, et ses huit étapes mènent à l’inauguration', () => {
    for (const p of Object.values(PROJETS)) {
        farm(p.lvl - 1);
        assert.ok(!G.projetOpen(p), p.id);
        farm(p.lvl);
        assert.ok(G.projetOpen(p) && G.startProjet(p.id), p.id);
        assert.ok(!G.openProjet());
        bump(p, G.projetCur().c);
        assert.deepEqual(G.stepsLeft(G.projetCur()).map(s => s.lieu), [], p.id);
        state.level = p.lvl;
        assert.ok(G.openProjet(), p.id);
    }
    farm(VALLEE.lvl - 1);
    assert.ok(!G.projetsOn());
});

test('projets : les huit étapes, un lieu délaissé paie double, et on peut mettre de côté', () => {
    farm(14);
    state.stats.chopped = 40;
    G.projetTick();
    assert.ok(!G.lieuAway('foret') && G.lieuAway('pz_ruches'));
    assert.ok(G.startProjet('jardin') && !G.startProjet('sentier'));
    const p = G.projetCur();
    const [foret, , , , ruches] = p.steps;
    assert.equal(G.stepPay(ruches, p.c).coins, 2 * G.stepPay(foret, p.c).coins);
    state.stats.chopped += G.stepNeed(foret) - 1;
    assert.ok(!G.projetTick());
    state.stats.chopped++;
    assert.ok(G.projetTick());
    assert.equal(G.stepAt('foret'), null);
    G.puzzleWin('ruches', Object.keys(PUZZLE_SIZES)[0]);
    state.inventory.carrot = 5;
    for (const v of ['rose', 'gaston']) assert.ok(G.giveGift(v, 'carrot'));
    G.projetTick();
    assert.equal(G.projetN(G.projetCur()), 3);
    // de côté : rien n'est perdu
    assert.ok(G.pauseProjet() && !G.projetCur());
    assert.equal(G.projetsIdeas()[0].id, 'jardin');
    assert.ok(G.startProjet('sentier') && G.pauseProjet() && G.startProjet('jardin'));
    assert.equal(G.projetN(G.projetCur()), 3);
    assert.ok(!G.openProjet());
    // une nouvelle ferme remet les compteurs à zéro : l'étape reste faisable
    state.stats.orders = 0;
    G.projetCur().c.base.commandes = 500;
    G.projetTick();
    state.stats.orders = 3;
    G.projetTick();
    assert.equal(G.projetN(G.projetCur()), 4);
    bump(p, G.projetCur().c);
    const before = G.blessing('crop');
    assert.ok(G.openProjet());
    assert.ok(Math.abs(G.blessing('crop') - before - 0.02) < 1e-9);
    const s = fromSave(JSON.parse(serializeState()));
    assert.equal(s.projets.fini.jardin, 1);
    state.projets.fini.jardin = VALLEE.max;
    assert.ok(!G.startProjet('jardin') && !G.projetsIdeas().some(x => x.id === 'jardin'));
});

test('projets : au prestige, ils restent ouverts avec leur bonus', () => {
    const src = readFileSync('src/systems/prestige.js', 'utf8');
    for (const k of ['projets', 'faits', 'lieux']) assert.ok(src.includes(`${k}: state.${k},`), k);
});

test('projets : un lieu oublié une semaine redevient délaissé', () => {
    farm(30);
    state.stats.chopped = 5;
    G.projetTick();
    assert.ok(!G.lieuAway('foret'));
    t += 8 * DAY;
    G.projetTick();
    assert.ok(G.lieuAway('foret'));
    state.stats.chopped++;
    G.projetTick();
    assert.ok(!G.lieuAway('foret'));
});
