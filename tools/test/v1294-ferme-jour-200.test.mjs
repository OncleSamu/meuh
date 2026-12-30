// 1.294 : la ferme d'un jour : élan, nouveaux buts, ferme sans fin, mois, mur, cartes postales, codes v4.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import * as J from '../../src/data/jour.js';
import * as J3 from '../../src/data/jour3.js';
import * as J4 from '../../src/data/jour4.js';
import { SPR } from '../../src/art/index.js';
import { goalMissing } from '../codex-jour.js';

let T = new Date(2027, 0, 5, 10).getTime();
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
const need = { crops: ['wheat'], trees: [], beasts: [], machines: [], steps: ['wheat'], first: 20 };
const base = { goal: 'most', prod: 'wheat', list: ['wheat'], terrain: 'field', start: 'mystery', season: 'ete', weather: 'cloud', rules: [], boost: 'fert', event: 'star', eventAt: 1e9, events: null };
const play = (over = {}) => {
    const x = G.jourRandom('m10', 1, seeded(5));
    const R = G.newJour({ ...x.cfg, ...base, crops: ['wheat', 'corn', 'onion'], trees: [], need, asks: [], ...over });
    Object.assign(R, { mystery: 0, sel: 'wheat', money: 1000 });
    R.seeds.wheat = 50;
    return R;
};
// une ferme de la version 4, avec ce qu'on lui impose
const make = (lock, level = 1, n = 1) => {
    for (let k = n; k < n + 60; k++) {
        const x = G.jourCompose({ dur: 'm10', ...lock }, level, { rnd: seeded(k) });
        if (x.code && x.cfg.start !== 'choice') return x;
    }
    throw new Error('aucune ferme : ' + JSON.stringify(lock));
};

test('les nouveautés sont là, avec leur dessin et leur texte', () => {
    const all = [J4.GOALS4, J4.TERRAINS4, J4.STARTS4, J4.RULES4, J4.BOOSTS4, J4.EVENTS4, J4.WEATHERS4, J4.PERKS4, J4.LEGENDS, J4.BENCH4, J4.STARS4];
    assert.deepEqual(
        all.map(l => l.length),
        [8, 6, 6, 10, 5, 12, 3, 13, 12, 3, 6],
    );
    const book = { item: 'items', animal: 'animals', machine: 'machines', ui: 'ui', villager: 'people' };
    for (const l of all) for (const x of l) if (x.icon && x.icon[0] !== 'q') assert.ok(SPR.has[book[x.icon[0]]][x.icon[1]], x.id);
    for (const l of [J3.JOUR_PERKS, J3.JOUR_MEETS, J3.JOUR_BENCH, J3.JOUR_STARS, J.JOUR_GOALS, J.JOUR_RULES]) assert.equal(new Set(l.map(x => x.id)).size, l.length);
    assert.deepEqual(goalMissing(), []);
    for (const m of J4.MONTHS) for (const g of m.goals) assert.ok(J.JOUR_GOALS.some(x => x.id === g), g);
    for (const id of J3.JOUR_RIVALS) assert.ok(J4.TEMPERS[J4.RIVAL_TEMPER[id]], id);
});

test('un code v4 redonne la même ferme, et ses propositions', () => {
    const rnd = seeded(94);
    for (const d of ['m3', 'm10', 'h2', 'd3'])
        for (let k = 0; k < 6; k++) {
            const a = G.jourRandom(d, 1 + (k % 3), rnd),
                b = G.jourFromCode(a.code);
            assert.equal(b.cfg.v4, a.cfg.v4);
            assert.equal(b.robot, a.robot, a.code);
            assert.deepEqual(b.cfg.asks, a.cfg.asks);
        }
});

test('l’élan plein ouvre l’heure dorée, qui double la récolte', () => {
    const R = play();
    G.jourElanUp(R, 5);
    assert.ok(R.elan > 0);
    for (let k = 0; k < 4000 && !G.jourHour(R); k++) G.jourElanUp(R, 1);
    assert.ok(G.jourHour(R));
    assert.equal(R.elan, 0);
    const take = hour => {
        const r = play();
        if (hour) G.jourHourStart(r);
        G.jourSowAll(r);
        r.plots.forEach(p => (p.ready = true));
        G.jourHarvestAll(r);
        return r.made.wheat;
    };
    assert.equal(take(true), 2 * take(false));
});

test('les nouveaux buts se jouent, et leurs médailles montent', () => {
    for (const g of J4.GOALS4) {
        const x = make({ goal: g.id });
        assert.ok(x.robot > 0, g.id);
        const steps = G.jourSteps(x.cfg, x.robot);
        for (let k = 1; k < steps.length; k++) if (steps[k - 1] !== null) assert.ok(G.jourTimed(x.cfg) ? steps[k] <= steps[k - 1] || !steps[k - 1] : steps[k] >= steps[k - 1], g.id);
        assert.ok(G.jourTitle(x.cfg) && G.jourGoalText(x.cfg), g.id);
    }
});

test('la surenchère ne compte que les ventes qui montent de moitié', () => {
    const R = play({ goal: 'raise' });
    R.stock.wheat = 200;
    G.jourSell(R, 'wheat', 4);
    const one = G.jourScore(R);
    assert.equal(one, 1);
    G.jourSell(R, 'wheat', 4);
    assert.equal(G.jourScore(R), 1);
    G.jourSell(R, 'wheat', 20);
    assert.equal(G.jourScore(R), 2);
});

test('vendre le surplus laisse ce qui sert au but', () => {
    const R = play();
    Object.assign(R.stock, { wheat: 10, corn: 8 });
    assert.deepEqual(G.jourSurplus(R), ['corn']);
    assert.ok(G.jourSellSurplus(R));
    assert.equal(R.stock.wheat, 10);
    assert.ok(!R.stock.corn);
});

test('un pari tenu donne des points, un pari perdu non', () => {
    const R = play({ asks: [{ at: 0, k: 'bet' }] });
    G.jourStep(R);
    assert.equal(G.jourAsk(R).k, 'bet');
    assert.ok(G.jourBetTake(R, 1));
    assert.equal(G.jourAsk(R), null);
    assert.equal(G.jourBetEnd(R, 3).ok, true);
    assert.equal(G.jourBetEnd(R, 2).ok, false);
});

test('changer un seul réglage garde les autres', () => {
    const o = make({}, 2, 7);
    const x = G.jourSwap(o, 'terrain', seeded(3));
    assert.notEqual(x.cfg.terrain, o.cfg.terrain);
    assert.equal(x.cfg.goal, o.cfg.goal);
    assert.equal(x.cfg.dur, o.cfg.dur);
});

test('la ferme sans fin : un but réussi rend du temps, puis de moins en moins', () => {
    assert.ok(J4.ENDLESS.back(0) > J4.ENDLESS.back(20));
    assert.equal(J4.ENDLESS.back(500), 0);
    const x = G.jourEndless(seeded(4));
    assert.ok(x.cfg.endless && x.cfg.stages.length);
});

test('le mois : points doublés, paliers, et un mois neuf repart de zéro', () => {
    fresh();
    const M = G.jourMonth();
    assert.equal(G.jourMonthUp('bingo', 0), null);
    const a = G.jourMonthUp(M.goals[0], 5);
    assert.equal(a.pts, 10);
    assert.ok(a.gift.length);
    assert.equal(G.jourMonth().step, 2);
    T += 31 * 864e5;
    assert.equal(G.jourMonth().pts, 0);
});

test('le champion ne vient que le samedi et le dimanche, le même les deux jours', () => {
    fresh();
    const at = d => {
        T = new Date(2027, 2, d, 10).getTime();
        return G.jourTodayList().some(t => t.id === 'champ');
    };
    assert.deepEqual([1, 5, 6, 7, 8].map(at), [false, false, true, true, false]);
    T = new Date(2027, 2, 6, 10).getTime();
    const a = G.jourToday('champ');
    T += 864e5;
    assert.equal(G.jourToday('champ').code, a.code);
    assert.equal(a.cfg.rules.length, 3);
});

test('une carte postale se garde une fois, et se retire', () => {
    fresh();
    const p = G.jourStart(make({ goal: 'most' }));
    p.R.done = true;
    G.jourPostKeep(p, 2);
    assert.equal(G.jourPosts().length, 1);
    assert.ok(G.jourHasPost(p.code));
    G.jourPostDrop(p.code);
    assert.equal(G.jourPosts().length, 0);
});

test('le Tour compte douze lieux de six étapes, et chaque code se lit', async () => {
    const { JOUR_TOUR } = await import('../../src/data/jourtour.js');
    const { JOUR_TOUR_CODES } = await import('../../src/data/jourtourcodes.js');
    assert.equal(JOUR_TOUR.length, 12);
    for (const c of JOUR_TOUR.slice(-2)) for (const [k, code] of JOUR_TOUR_CODES[c.id].entries()) assert.equal(G.jourFromCode(code).cfg.goal, c.steps[k][0]);
});
