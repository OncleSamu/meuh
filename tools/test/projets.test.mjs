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
        ['maison', 'histoire', 'coupe'],
    );
});

test('projets : chaque étape est comptée par une règle du jeu', () => {
    const src = readdirSync('src/systems')
        .filter(f => f !== 'projets.js')
        .map(f => readFileSync('src/systems/' + f, 'utf8'))
        .join('\n');
    const sys = readFileSync('src/systems/projets.js', 'utf8');
    for (const s of steps) {
        const line = sys.match(new RegExp(`^    ${s.lieu}: \\(\\) => (.*),$`, 'm'));
        if (new RegExp(`fait\\([^)]*'${s.lieu}'`).test(src) || s.lieu.startsWith('pz_') || s.lieu === 'jour') continue;
        assert.ok(line, s.lieu);
        for (const [, k] of line[1].matchAll(/st\('(\w+)'\)/g)) assert.match(src, new RegExp(`stats\\.${k}(\\+\\+| \\+?=)`), s.lieu + ' ' + k);
    }
});

test('projets : chaque projet s’ouvre à son niveau, même sans l’histoire, et peut se finir ce jour-là', () => {
    for (const p of Object.values(PROJETS)) {
        farm(p.lvl, p.lvl > 20);
        assert.ok(G.projetOpen(p), p.id);
        farm(p.lvl - 1);
        assert.ok(!G.projetOpen(p), p.id);
    }
    farm(VALLEE.lvl - 1);
    assert.ok(!G.projetsOn());
});

test('projets : du début à l’inauguration, un lieu délaissé compte double', () => {
    farm(12, false);
    state.stats.chopped = 40;
    G.projetTick();
    assert.ok(!G.lieuAway('foret') && G.lieuAway('pz_ruches'));
    assert.ok(G.startProjet('jardin') && !G.startProjet('sentier'));
    let p = G.projetCur();
    assert.equal(G.stepPts(p.steps[0], p.c), 1);
    const money = state.money;
    state.stats.chopped += G.stepNeed(p.steps[0]) - 1;
    assert.ok(!G.projetTick() && !G.openProjet());
    state.stats.chopped++;
    assert.ok(G.projetTick());
    assert.ok(state.money > money);
    assert.equal(G.projetPts(G.projetCur()), 1);
    assert.equal(G.stepAt('foret'), null);
    // la grille d'un casse-tête, un cadeau : par les vraies règles
    G.puzzleWin('ruches', Object.keys(PUZZLE_SIZES)[0]);
    state.inventory.carrot = 5;
    for (const v of ['rose', 'gaston']) assert.ok(G.giveGift(v, 'carrot'));
    G.projetTick();
    assert.equal(G.projetPts(G.projetCur()), 5);
    state.stats.orders = (state.stats.orders || 0) + 3;
    G.projetTick();
    p = G.projetCur();
    assert.ok(G.projetReady() && G.projetPts(p) >= p.c.goal);
    const before = G.blessing('crop');
    assert.ok(G.openProjet());
    assert.ok(Math.abs(G.blessing('crop') - before - 0.02) < 1e-9);
    assert.equal(G.projetCur(), null);
    // il est gardé, et peut être refait trois fois en tout
    const s = fromSave(JSON.parse(serializeState()));
    assert.equal(s.projets.fini.jardin, 1);
    state.projets.fini.jardin = VALLEE.max;
    assert.ok(!G.startProjet('jardin') && !G.projetsIdeas().some(x => x.id === 'jardin'));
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
