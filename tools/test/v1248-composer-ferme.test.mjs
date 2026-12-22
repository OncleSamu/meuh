// 1.248 : la ferme d'un jour : composer sa ferme, cartes gagnées, noms et fermes gardées.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import * as J from '../../src/data/jour.js';

const T = new Date(2027, 0, 5, 10).getTime();
setClock(() => T);
const seeded = n => G.jourRng(n);
const fresh = () => {
    const m = {};
    setStore({ getItem: k => (k in m ? m[k] : null), setItem: (k, v) => (m[k] = String(v)), removeItem: k => delete m[k] });
    G.loadGame();
    state.level = 40;
    state.jour = null;
    G.jourForget();
};
const allCards = () => (G.ensureJour().cards = Object.fromEntries(Object.entries(G.JOUR_CARDS).map(([k, l]) => [k, l.map(x => x.id)])));

test('composer : les choix sont tenus, le reste change, le code redonne la ferme', () => {
    const rnd = seeded(8);
    const cases = [
        [{ dur: 'm10', goal: 'fortune', terrain: 'orchard' }, 1],
        [{ goal: 'most', prod: 'bread', terrain: 'glass', event: 'goldMach' }, 2],
        [{ dur: 'h8', start: 'loan', r2: 'swing', boost: 'post' }, 3],
        [{ goal: 'happy', season: 'hiver', weather: 'snow', r1: 'night' }, 1],
        [{ dur: 'd3', goal: 'flock', r1: 'nap', event: 'peddler' }, 2],
        [{ goal: 'fortune', r1: 'debt', r2: 'toll', r3: 'kinds' }, 3],
    ];
    for (const [lock, level] of cases) {
        const got = [1, 2].map(() => G.jourCompose(lock, level, { rnd }));
        for (const x of got) {
            assert.ok(x.code, JSON.stringify(lock) + x.why);
            assert.equal(x.cfg.rules.length, level);
            for (const [k, id] of Object.entries(lock)) assert.equal(G.jourValue(x.cfg, k), id, k);
            assert.equal(G.jourWhyNot(x.cfg), null);
            assert.ok(x.robot > 0);
            assert.deepEqual(G.jourFromCode(x.code).cfg, x.cfg);
        }
        assert.notEqual(got[0].code, got[1].code);
    }
});

test('un nouveau choix ne change que ce qu’il faut', () => {
    const rnd = seeded(3);
    let same = 0;
    for (let k = 0; k < 10; k++) {
        const a = G.jourCompose({ dur: 'm10', terrain: 'field', goal: 'variety' }, 1, { rnd });
        const b = G.jourCompose({ dur: 'm20', terrain: 'field', goal: 'variety' }, 1, { rnd, base: a.code });
        same += ['start', 'season', 'weather', 'r1', 'boost'].filter(f => G.jourValue(a.cfg, f) === G.jourValue(b.cfg, f)).length;
    }
    assert.ok(same > 40, `${same} réglages gardés sur 50`);
});

test('les choix impossibles sont grisés, avec la raison', () => {
    fresh();
    allCards();
    const rnd = seeded(5);
    const lock = { dur: 'm10', goal: 'fortune', terrain: 'orchard' };
    const { code } = G.jourCompose(lock, 1, { rnd });
    const start = G.jourChoices('start', lock, 1, code, { rnd });
    assert.equal(start.herd, 'un troupeau sans pré');
    assert.equal(start.mystery, 'des graines sans champ');
    assert.equal(start.full, null);
    const rule = G.jourChoices('r1', lock, 1, code, { rnd });
    assert.ok(rule.noSell && rule.byRow && !rule.tax && !rule.night);
    assert.ok(G.jourCompose({ ...lock, r1: 'noSell' }, 1, { rnd }).why);
    // sans rien d'autre de choisi, presque tout est possible
    const free = G.jourChoices('r1', { dur: 'm10' }, 1, code, { rnd });
    assert.ok(Object.values(free).filter(Boolean).length <= 3);
});

test('une carte se gagne avec la première médaille d’une ferme du jour', () => {
    fresh();
    assert.equal(G.jourCardCount(), 0);
    assert.equal(G.JOUR_CARD_MAX, 24 + 10 + 20 + 48 + 30 + 30);
    const x = G.jourToday('short');
    const end = (o, medal) => {
        const p = G.jourStart(o);
        // le résultat est posé à la main : seule la médaille compte ici
        Object.assign(p.R, { choose: null, t: p.R.dur, done: true, doneAt: 1 });
        p.robot = medal ? 1e-9 : 1e9;
        Object.assign(p.R, { money: 999, pts: 999, served: 999, relay: 999, hearts: 999, top: 999, best: 999, sold: 1e6, stock: {} });
        for (const id of J.JOUR_PRODUCTS) p.R.made[id] = 999;
        G.jourSettle();
        return p;
    };
    // une ferme tirée au hasard ne donne rien
    let other;
    for (let k = 1; !other; k++) {
        const y = G.jourRandom('m5', 1, seeded(k));
        if (y.cfg.goal === 'most') other = y;
    }
    assert.equal(end(other, true).cards, undefined);
    assert.equal(G.jourCardCount(), 0);
    // ferme du jour : on la ramène à un but simple, son code reste
    const day = { ...x, cfg: { ...x.cfg, goal: 'most', prod: 'wheat', list: ['wheat'], rules: ['tax'], event: 'star', events: undefined } };
    end(day, false);
    assert.equal(G.jourCardCount(), 0, 'pas de médaille, pas de carte');
    const p = end(day, true);
    assert.equal(p.cards.length, 6);
    for (const [k, id] of [
        ['goal', 'most'],
        ['rule', 'tax'],
        ['event', 'star'],
        ['terrain', x.cfg.terrain],
    ])
        assert.ok(G.jourHasCard(k, id), k);
    assert.equal(end(day, true).cards.length, 0, 'une carte ne se gagne qu’une fois');
    assert.equal(G.jourCompOpen(), false);
    G.ensureJour().gifts = J.JOUR.comp;
    assert.ok(G.jourCompOpen());
    // une carte pas encore gagnée ne se choisit pas
    const c = G.jourChoices('goal', {}, 1, other.code, { rnd: seeded(1) });
    assert.equal(c.most, null);
    assert.equal(c.bingo, 'card');
});

test('vingt fermes gardées au plus, et un nom qui vient du code', () => {
    fresh();
    const codes = Array.from({ length: 21 }, (_, k) =>
        G.jourEncode({ v: 2, dur: 1, goal: 4, prod: 0, terrain: 1, start: 0, season: 0, weather: 0, r1: 1, r2: 0, r3: 0, boost: 0, seed: k }),
    );
    for (const c of codes.slice(0, 20)) assert.ok(G.jourFav(c, 'Fortune', 'm10'));
    assert.equal(G.jourFav(codes[20], 'Fortune', 'm10'), false);
    assert.equal(G.jourFavs().length, 20);
    assert.ok(G.jourFav(codes[3], 'Fortune', 'm10'), 'toucher encore relâche');
    assert.equal(G.jourIsFav(codes[3]), false);
    assert.ok(G.jourFav(codes[20], 'Fortune', 'm10'));
    assert.equal(G.jourFavs()[0].goal, 'fortune');
    const names = codes.map(G.jourName);
    assert.deepEqual(codes.map(G.jourName), names);
    assert.ok(new Set(names).size > 15);
});
