import test from 'node:test';
import assert from 'node:assert/strict';
import { state } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { ANIMALS } from '../../src/data/animals.js';
import { BERGER, FIELD, LIEUX, TEMPERS, TEMPER_OF, DOG_RANKS, LESSONS, LESSON_MAX } from '../../src/data/berger.js';
import { dogPose, fieldArt } from '../../src/art/berger.js';
import { clock } from './helpers.mjs';

const farm = (types = ['sheep', 'cow', 'duck', 'chicken', 'goat', 'ewe'], lvl = 30) => {
    G.loadGame();
    state.level = lvl;
    state.dog.owned = true;
    delete state.dog.berger;
    state.animals = types.map((t, i) => Object.assign(G.newAnimal(t), { adult: true, uid: 'b' + i }));
    G.ensurePastures();
};
const playStage = (run, k = 0, skill = 0.6) => {
    const s = G.startBergerStage(run, k);
    let n = 0;
    while (!s.done && n++ < 9000) {
        G.bergerBot(s, skill);
        G.stepBerger(s, 1 / 30);
        s.ev.length = 0;
    }
    assert.ok(s.done);
    return s;
};
const whole = () => {
    const run = G.newBergerRun(G.bergerPick(), G.bergerRand(12));
    while (!run.over) {
        playStage(run, run.paths.length - 1);
        G.endBergerStage(run);
    }
    return run;
};

test('1.255 : chaque caractère existe, et seules des bêtes du jeu en ont un', () => {
    for (const [t, k] of Object.entries(TEMPER_OF)) assert.ok(ANIMALS[t] && TEMPERS[k], t);
});
test('1.255 : il faut le niveau, le chien et trois bêtes adultes en forme', () => {
    farm();
    assert.ok(G.bergerReady());
    state.dog.owned = false;
    assert.ok(!G.bergerReady());
    farm(['sheep', 'sheep', 'bees']);
    assert.ok(!G.bergerReady());
    assert.equal(G.newBergerRun(['b0', 'b1', 'b2']), null);
    farm();
    state.animals[0].sick = true;
    state.animals[1].away = true;
    state.animals[2].adult = false;
    assert.deepEqual(G.bergerHerd().map(a => a.uid), ['b3', 'b4', 'b5']);
    state.level = BERGER.lvl - 1;
    assert.ok(!G.bergerReady());
});
test('1.255 : la même graine donne la même carte, et chaque lieu peut être fini', () => {
    for (const id of Object.keys(LIEUX)) {
        assert.deepEqual(G.bergerMap(id, 77), G.bergerMap(id, 77));
        assert.ok(fieldArt(G.bergerMap(id, 77)).startsWith('<svg'));
        let home = 0;
        for (let k = 0; k < 4; k++) {
            const types = ['sheep', 'cow', 'duck', 'chicken', 'goat'];
            const s = G.newBergerStage(
                G.bergerMap(id, k * 913 + 5),
                types.map((t, i) => ({ uid: 'x' + i, type: t, temper: TEMPER_OF[t] })),
                { rand: G.bergerRand(k) },
            );
            while (!s.done) {
                G.bergerBot(s, 0.6);
                G.stepBerger(s, 1 / 30);
                s.ev.length = 0;
                for (const b of s.beasts) assert.ok(b.x >= 0 && b.x <= FIELD.w && b.y >= -20 && b.y <= FIELD.h, id);
            }
            home += G.bergerIn(s);
        }
        assert.ok(home >= 18, `${id} : ${home} sur 20`);
    }
});
test('1.255 : une bête qui ne nage pas ne traverse pas la rivière, et on ne force pas la mauvaise barrière', () => {
    const s = G.newBergerStage(G.bergerMap('gue', 3), [{ uid: 'a', type: 'sheep', temper: 'gregaire' }], { rand: G.bergerRand(1) });
    const [w] = s.map.way,
        b = s.beasts[0];
    b.x = w.x > 180 ? 60 : 300;
    b.y = w.y1 + 20;
    for (let i = 0; i < 300; i++) {
        G.bergerPoint(s, b.x, b.y + 30);
        G.stepBerger(s, 1 / 30);
        assert.ok(!(b.y > w.y0 + 8 && b.y < w.y1 - 8 && Math.abs(b.x - w.x) > w.w / 2 + 8));
    }
    const t = G.newBergerStage(G.bergerMap('tri', 4), ['sheep', 'cow'].map((x, i) => ({ uid: 'u' + i, type: x, temper: TEMPER_OF[x] })), { rand: G.bergerRand(2) });
    const c = t.beasts[0],
        wrong = t.map.gates[1 - c.gate];
    Object.assign(c, { x: wrong.x, y: FIELD.fence + 12, bolt: 0.7, bx: 0, by: -1 });
    for (let i = 0; i < 30; i++) G.stepBerger(t, 1 / 30);
    assert.ok(!c.in);
});
test('1.255 : une sortie paie une seule fois, donne cloches et production, et le chien progresse', () => {
    farm();
    const money = state.money;
    const run = whole();
    assert.equal(run.notes.length, BERGER.stages);
    const r = G.finishBerger(run);
    assert.equal(G.finishBerger(run), null);
    assert.equal(state.money, money + r.coins + r.found);
    assert.ok(r.home >= 3 && r.coins > 0);
    const a = state.animals.find(x => x.uid === run.herd[0].uid);
    assert.equal(a.outs, 1);
    assert.equal(G.bellOf(a).id, 'belliron');
    assert.equal(G.walkMult(a), BERGER.walk);
    const slow = G.animalMult({ ...a, walk: 0 });
    assert.ok(Math.abs(G.animalMult(a) / slow - BERGER.walk) < 1e-9);
    clock.t += BERGER.walkMs + 1000;
    assert.equal(G.walkMult(a), 1);
    assert.equal(state.stats.herded, r.home);
    assert.ok(G.bergerRank() > 1 && G.lessonPoints() > 0);
    assert.ok(G.learnLesson('foulee'));
    assert.ok(!G.learnLesson('rien'));
});
test('1.255 : trois sorties bien payées par jour, puis un cinquième, et tout revient le lendemain', () => {
    farm();
    const pay = [];
    for (let i = 0; i < 4; i++) pay.push(G.finishBerger(whole()));
    assert.deepEqual(pay.map(r => r.full), [true, true, true, false]);
    assert.ok(pay[3].coins < pay[2].coins * 0.45);
    assert.equal(G.bergerLeft(), 0);
    clock.t += 24 * 3600e3;
    assert.equal(G.bergerLeft(), BERGER.perDay);
});
test('1.255 : souffler calme les bêtes et raccourcit l’étape ; les retardataires quittent la sortie', () => {
    farm();
    const run = G.newBergerRun(G.bergerPick(), G.bergerRand(5));
    assert.ok(!G.bergerRest(run));
    const s = G.startBergerStage(run);
    s.beasts.forEach((b, i) => (b.in = i < 2));
    s.calm = 40;
    s.left = 0.01;
    G.stepBerger(s, 0.02);
    const note = G.endBergerStage(run);
    assert.equal(note.n, 2);
    assert.equal(run.herd.length, 2);
    assert.ok(G.bergerRest(run) && !G.bergerRest(run));
    assert.ok(run.calm > 70);
    const id = run.paths[0].id;
    assert.equal(G.startBergerStage(run).limit, LIEUX[id].secs - BERGER.rest.secs);
    assert.ok(state.animals.length === 6);
});
test('1.255 : assez de rangs pour toutes les leçons, et le chien les garde avec lui', () => {
    assert.equal(DOG_RANKS.length - 1, Object.keys(LESSONS).length * LESSON_MAX);
    for (const p of ['stand', 'run1', 'run2', 'lie', 'bark', 'swim']) assert.ok(dogPose(p).includes('<path'));
    farm();
    G.finishBerger(whole());
    assert.ok(state.dog.berger.n === 1);
});
