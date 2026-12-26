// 1.276 : les avantages, l'établi, les rencontres, le rival, les défis, le Tour de la vallée et les sept fermes d'affilée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { setClock } from '../../src/core/clock.js';
import './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import '../../src/art/index.js';
import { ui } from '../../src/art/kit.js';
import { ITEMS } from '../../src/data/items.js';
import { ANIMALS } from '../../src/data/animals.js';
import { MACHINES } from '../../src/data/machines.js';
import { VILLAGERS } from '../../src/data/village.js';
import { JOUR_BENCH, JOUR_FAMS, JOUR_FEATS, JOUR_MEETS, JOUR_PERKS, JOUR_RANKS, JOUR_RIVALS, JOUR_RUN, JOUR_STARS } from '../../src/data/jour3.js';
import { JOUR_TOUR } from '../../src/data/jourtour.js';
import { JOUR_TOUR_CODES } from '../../src/data/jourtourcodes.js';

let now = Date.UTC(2026, 11, 26, 10);
setClock(() => now);
const fresh = () => {
    const m = {};
    setStore({ getItem: k => (k in m ? m[k] : null), setItem: (k, v) => (m[k] = String(v)), removeItem: k => delete m[k] });
    G.loadGame();
    state.jour = null;
    state.level = 30;
    G.jourForget();
    return G.ensureJour();
};
const farm = (seed, dur = 'm10', level = 1) => G.jourRandom(dur, level, G.jourRng(seed));
const has = ([kind, id]) => !!{ ui, item: ITEMS, animal: ANIMALS, machine: MACHINES, villager: VILLAGERS }[kind][id];
// passe les choix, puis finit la partie avec ce score de robot
const finish = p => {
    p.R.asks = [];
    p.R.t = p.R.dur - 1;
    now += 3000;
    G.jourSync(true);
};

test('chaque dessin nommé par les listes de la 1.276 existe', () => {
    const icons = [...Object.values(JOUR_FAMS), ...JOUR_PERKS, ...JOUR_BENCH, ...JOUR_STARS, ...JOUR_FEATS, ...JOUR_TOUR].map(x => x.icon);
    for (const i of icons) assert.ok(has(i), String(i));
    for (const id of ['medalP', 'jTourVal', 'jSept', 'jEtabli', 'jDon', 'jSansMontre']) assert.ok(ui[id], id);
    for (const id of [...JOUR_RIVALS, ...JOUR_MEETS.map(m => m.who), ...JOUR_TOUR.map(c => c.host)]) assert.ok(VILLAGERS[id], id);
});
test('aucun identifiant en double, aucun texte vide', () => {
    for (const list of [JOUR_PERKS, JOUR_BENCH, JOUR_MEETS, JOUR_STARS, JOUR_FEATS, JOUR_TOUR]) assert.equal(new Set(list.map(x => x.id)).size, list.length);
    for (const p of JOUR_PERKS) assert.ok(p.name && p.desc && JOUR_FAMS[p.fam] && (p.fx || p.now), p.id);
    for (const m of JOUR_MEETS) assert.ok(m.text && m.a.t && m.a.sub && m.b.t && m.b.sub, m.id);
});
test('un avantage se prend une fois, et trois d’une famille donnent le sien', () => {
    fresh();
    const R = G.jourBegin(farm(4).cfg);
    R.asks = ['huile', 'fournee', 'file'].map((id, k) => ({ at: 0, k: 'perk', ids: [id, 'epi'], alt: k ? null : ['epi'] }));
    assert.equal(G.jourTakePerk(R, 'absent'), false);
    for (const id of ['huile', 'fournee', 'file']) assert.ok(G.jourTakePerk(R, id));
    assert.deepEqual(R.fams, ['feu']);
    assert.ok(G.jourFx(R, 'mach') >= 0.44, 'le quart de l’avantage et le cinquième de la famille');
    assert.equal(G.jourAsk(R), null);
});
test('« En voir trois autres » ne sert qu’une fois par ferme', () => {
    const R = G.jourBegin(farm(4).cfg);
    R.asks = [0, 1].map(() => ({ at: 0, k: 'perk', ids: ['huile'], alt: ['epi'] }));
    assert.ok(G.jourFlip(R));
    assert.deepEqual(G.jourAsk(R).ids, ['epi']);
    G.jourTakePerk(R, 'epi');
    assert.equal(G.jourFlip(R), false);
});
test('chaque rencontre a toujours une réponse possible, même sans une pièce', () => {
    const cfg = farm(9).cfg;
    for (const m of JOUR_MEETS) {
        const R = G.jourBegin(cfg);
        R.money = 0;
        R.stock = {};
        R.asks = [{ at: 0, k: 'meet', id: m.id }];
        assert.ok(G.jourAnswer(R, 'a') || G.jourAnswer(R, 'b') || G.jourAnswer(R, 'no'), m.id);
        assert.ok(R.money >= 0, m.id);
    }
});
test('chaque avantage se prend sans casser la partie', () => {
    const cfg = farm(12, 'm10', 2).cfg;
    for (const p of JOUR_PERKS) {
        const R = G.jourBegin(cfg);
        R.asks = [{ at: 0, k: 'perk', ids: [p.id], alt: null }];
        assert.ok(G.jourTakePerk(R, p.id), p.id);
        R.asks = [];
        for (let k = 0; k < 30; k++) G.jourStep(R, 1);
        assert.ok(Number.isFinite(R.money) && Number.isFinite(G.jourScore(R)), p.id);
    }
});
test('l’établi coûte des pièces, monte en prix et s’arrête au mieux', () => {
    const { cfg } = farm(4),
        R = G.jourBegin({ ...cfg, rules: [] });
    R.asks = [];
    const b = G.jourBenchList(R).find(x => x.max > 1 && !x.now);
    const first = G.jourBenchPrice(R, b);
    R.money = first;
    assert.ok(G.jourBenchBuy(R, b.id));
    assert.equal(R.money, 0);
    assert.ok(G.jourBenchPrice(R, b) > first);
    assert.equal(G.jourBenchBuy(R, b.id), false);
    R.money = 1e6;
    for (let k = 0; k < 20; k++) G.jourBenchBuy(R, b.id);
    assert.equal(G.jourBenchLvl(R, b.id), b.max);
});
test('le temps attend une réponse dans une partie courte, pas dans une longue', () => {
    fresh();
    for (const dur of ['m10', 'h8']) {
        const p = G.jourStart(farm(2, dur));
        p.R.choose = null;
        p.R.asks = [{ at: 0, k: 'perk', ids: ['epi'], alt: null }];
        now += 2000;
        G.jourSync(true);
        assert.equal(p.R.t > 0, dur === 'h8', dur);
    }
});
test('un même code donne les mêmes propositions, le même rival et les mêmes défis', () => {
    const x = farm(21, 'm20', 3),
        y = G.jourFromCode(x.code);
    for (const k of ['asks', 'more', 'rival', 'trace', 'stars']) assert.deepEqual(y.cfg[k], x.cfg[k], k);
    assert.equal(y.robot, x.robot);
});
test('les soixante fermes du Tour se lisent, avec leur but et leur durée', () => {
    for (const c of JOUR_TOUR) {
        assert.equal(c.steps.length, 6);
        c.steps.forEach(([goal, dur], k) => {
            const x = G.jourFromCode(JOUR_TOUR_CODES[c.id][k]);
            assert.ok(x.cfg, `${c.id} ${k}`);
            assert.equal(x.cfg.goal, goal);
            assert.equal(x.cfg.dur, dur);
        });
    }
});
test('le Tour : une médaille ouvre l’étape suivante, quatre le lieu suivant, six le cadeau', () => {
    fresh();
    assert.ok(G.jourTourStepOpen(0, 0) && !G.jourTourStepOpen(0, 1) && !G.jourTourOpen(1));
    const id = JOUR_TOUR[0].id;
    for (let k = 0; k < 6; k++) {
        const won = G.jourTourWin(JOUR_TOUR_CODES[id][k], 1);
        assert.equal(!!won.done, k === 5);
        if (k === 3) assert.ok(G.jourTourOpen(1));
    }
    assert.equal(G.jourTourWin(JOUR_TOUR_CODES[id][0], 4).done, undefined, 'le cadeau ne vient qu’une fois');
    assert.equal(G.jourTourMedal(id, 0), 4);
});
test('sept fermes d’affilée : un avantage gardé, un cœur perdu, puis la fin', () => {
    const J = fresh();
    G.jourRunStart('m5', 77);
    G.jourRunPlay(0);
    assert.ok(G.jourPlay('short').run);
    let r = G.jourRunEnd(1);
    assert.ok(r.ok && J.run.step === 'perk' && J.run.ids.length === 3);
    assert.equal(G.jourRunKeep('heart'), false, 'pas de quatrième cœur');
    const kept = J.run.ids[0];
    assert.ok(G.jourRunKeep(kept));
    assert.deepEqual(J.run.perks, [kept]);
    G.jourRunPlay(1);
    assert.deepEqual(G.jourPlay('short').R.perks, [kept], 'il est là dès le début');
    G.jourQuit('short');
    assert.equal(J.run.lives, JOUR_RUN.lives - 1, 'abandonner coûte un cœur');
    for (let k = 0; k < 2; k++) {
        G.jourRunPlay(0);
        r = G.jourRunEnd(0);
    }
    assert.ok(r.over && J.run.step === 'lost');
    assert.equal(J.runBest, 1);
});
test('la série complète donne son cadeau une fois par semaine', () => {
    const J = fresh();
    const win = seed => {
        G.jourRunStart('m5', seed);
        let r;
        for (let k = 0; k < JOUR_RUN.farms; k++) {
            G.jourRunPlay(0);
            r = G.jourRunEnd(4);
            if (k < JOUR_RUN.farms - 1) G.jourRunKeep(J.run.ids[0]);
        }
        return r;
    };
    assert.ok(win(3).gift.length > 0);
    assert.equal(win(4).gift.length, 0);
    assert.equal(J.stats.runs, 2);
});
test('rejouer la même ferme ne donne des points que si on fait mieux', () => {
    const J = fresh(),
        x = farm(33);
    const play = () => {
        const p = G.jourStart({ ...x, cfg: { ...x.cfg, goal: 'fortune', rules: [], stars: [] }, robot: 200 });
        p.R.money = 100;
        finish(p);
        return p.report;
    };
    J.rank = JOUR_RANKS.length;
    play();
    const pts = J.pts;
    assert.ok(pts > 0);
    const again = play();
    assert.equal(again.pts, 0);
    assert.equal(J.pts, pts);
});
test('une sauvegarde d’avant la 1.276 garde son carnet', () => {
    fresh();
    state.jour = { hist: [], n: 4, medals: [2, 1, 1], days: {}, gifts: 2 };
    const J = G.ensureJour();
    assert.deepEqual(J.medals, [2, 1, 1, 0]);
    assert.equal(J.n, 4);
    assert.ok(J.pts >= 0 && Array.isArray(J.feats));
});
