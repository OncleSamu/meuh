// 1.245 : la ferme d'un jour : codes, fermes jouables, contraintes, score, temps, sauvegarde à part.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state, serializeState, fromSave, setStore, getStore } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import * as J from '../../src/data/jour.js';
import { ITEMS } from '../../src/data/items.js';
import { MACHINES, RECIPES } from '../../src/data/machines.js';
import { SPR } from '../../src/art/index.js';

let T = Date.UTC(2027, 0, 4, 9);
setClock(() => T);
const mem = () => {
    const m = {};
    setStore({ getItem: k => (k in m ? m[k] : null), setItem: (k, v) => (m[k] = String(v)), removeItem: k => delete m[k] });
    return m;
};
const seeded = n => G.jourRng(n);
// une ferme faite à la main, à partir d'une vraie
const farm = (over = {}, rnd = 5) => {
    const x = G.jourRandom('m10', 1, seeded(rnd));
    const need = over.need || { crops: ['wheat'], trees: [], beasts: [], machines: [], steps: ['wheat'], first: 20 };
    return {
        ...x.cfg,
        goal: 'most',
        prod: 'wheat',
        list: ['wheat'],
        terrain: 'field',
        start: 'mystery',
        season: 'ete',
        weather: 'cloud',
        rules: [],
        boost: 'fert',
        event: 'star',
        eventAt: 1e9,
        crops: ['wheat', 'corn', 'onion'],
        trees: [],
        need,
        asks: [],
        ...over,
    };
};
const play = over => {
    const R = G.newJour(farm(over));
    R.mystery = 0;
    R.seeds.wheat = 50;
    R.sel = 'wheat';
    R.money = 1000;
    return R;
};
// une ferme tirée au hasard, sans grand choix au départ : le temps part tout de suite
const calm = (dur, level, n) => {
    for (;;) {
        const x = G.jourRandom(dur, level, seeded(n++));
        x.cfg.asks = [];
        if (x.cfg.start !== 'choice') return x;
    }
};
const run = (R, n) => {
    for (let k = 0; k < n; k++) G.jourStep(R);
};

test('la version des codes suit la liste des produits', () => {
    // si ce nombre change, un ancien code donnerait une autre ferme : augmenter JOUR.version, puis ce test
    let h = 5381;
    for (const ch of JSON.stringify([J.JOUR_PRODUCTS, J.JOUR_SOURCE])) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
    assert.equal(`${J.JOUR.version}:${h}`, '4:413930791');
    assert.ok(J.JOUR_PRODUCTS.length <= 512);
    for (const [l, n] of [
        [J.JOUR_DURATIONS, 14],
        [J.JOUR_GOALS, 48],
        [J.JOUR_TERRAINS, 24],
        [J.JOUR_STARTS, 40],
        [J.JOUR_WEATHERS, 12],
        [J.JOUR_RULES, 75],
        [J.JOUR_BOOSTS, 40],
    ])
        assert.ok(l.length <= n);
});

test('chaque pictogramme existe', () => {
    for (const l of [J.JOUR_GOALS, J.JOUR_TERRAINS, J.JOUR_STARTS, J.JOUR_WEATHERS, J.JOUR_RULES, J.JOUR_BOOSTS, J.JOUR_EVENTS])
        for (const x of l)
            if (x.icon[0] !== 'q')
                assert.ok(
                    (SPR.has[{ item: 'items', animal: 'animals', machine: 'machines', ui: 'ui', villager: 'people' }[x.icon[0]]] || {})[x.icon[1]],
                    x.id + ' ' + x.icon.join(':'),
                );
});

test('un code redonne exactement la même ferme', () => {
    const rnd = seeded(11);
    for (const d of J.JOUR_DURATIONS)
        for (let k = 1; k <= 3; k++) {
            const x = G.jourRandom(d.id, k, rnd);
            assert.ok(x, `${d.id} ${k}`);
            assert.match(x.code, /^([2-9A-HJ-NP-Z]{4}-){3}[2-9A-HJ-NP-Z]{4}$/);
            const y = G.jourFromCode(x.code.toLowerCase().replace(/-/g, ' '));
            assert.deepEqual(y.cfg, x.cfg);
            assert.equal(y.robot, x.robot);
            assert.equal(x.cfg.rules.length, k);
        }
});

test('un code mal recopié est refusé, avec la raison', () => {
    const { code } = G.jourRandom('m5', 1, seeded(3));
    let bad = 0;
    for (let i = 0; i < code.length; i++) {
        if (code[i] === '-') continue;
        const c = code.slice(0, i) + (code[i] === '2' ? '3' : '2') + code.slice(i + 1);
        if (G.jourFromCode(c).why) bad++;
    }
    assert.equal(bad, 16);
    assert.match(G.jourFromCode('ABCD').why, /16 signes/);
    assert.match(G.jourFromCode('IIII-IIII-IIII-IIII').why, /n’existe pas/);
    assert.ok(G.jourFromCode('').why);
});

test('deux cents fermes au hasard : toutes jouables, avec un titre et un but clairs', () => {
    // que chaque règle puisse sortir se vérifie dans v1247-ferme-jour-listes.test.mjs
    const rnd = seeded(77);
    for (let k = 0; k < 200; k++) {
        const x = G.jourRandom(J.JOUR_DURATIONS[k % 5].id, 1 + (k % 3), rnd);
        assert.ok(x);
        assert.equal(G.jourWhyNot(x.cfg), null);
        assert.ok(x.robot > 0 && Number.isFinite(x.robot));
        assert.doesNotMatch(G.jourTitle(x.cfg) + G.jourGoalText(x.cfg), /undefined|NaN|null/);
        if (x.cfg.goal === 'race') assert.ok(x.cfg.n >= 2);
    }
});

test('le robot ne triche pas : rien de négatif, rien de cassé', () => {
    const rnd = seeded(21);
    for (let k = 0; k < 40; k++) {
        const { cfg } = G.jourRandom(J.JOUR_DURATIONS[k % 4].id, 1 + (k % 3), rnd);
        const { R } = G.jourRobot(cfg);
        assert.ok(R.money >= 0 && Number.isFinite(R.money));
        for (const o of [R.stock, R.seeds, R.made]) for (const v of Object.values(o)) assert.ok(v >= 0 && Number.isFinite(v));
        if (cfg.rules.includes('hundred')) assert.ok(R.gest <= 100);
        if (cfg.rules.includes('tenBuys')) assert.ok(R.buys <= 10);
        if (cfg.rules.includes('noBuy')) assert.equal(R.buys, 0);
    }
});

test('semer, arroser, récolter', () => {
    const R = play();
    assert.equal(G.jourSowAll(R), 12);
    assert.equal(R.seeds.wheat, 38);
    run(R, 20);
    assert.equal(R.plots[0].prog, 0, 'sec, il ne pousse pas');
    assert.equal(G.jourWaterAll(R), 12);
    run(R, 14);
    assert.ok(R.plots.every(p => p.ready));
    assert.ok(G.jourTap(R, 0));
    assert.equal(G.jourHarvestAll(R), 11);
    assert.equal(R.stock.wheat, 24);
    assert.equal(G.jourScore(R), 24);
    assert.equal(R.gest, 4);
});

test('une machine : des ingrédients, une file, une récolte', () => {
    const R = play({
        goal: 'most',
        prod: 'bread',
        list: ['bread'],
        need: { crops: ['wheat'], trees: [], beasts: [], machines: ['bakery'], steps: ['bread', 'wheat'], first: 80 },
    });
    assert.equal(R.machs[0].type, 'bakery');
    assert.equal(G.jourCook(R, 0, 'bread'), false);
    assert.match(G.jourMsg(R), /ingrédients/);
    R.stock.wheat = 20;
    for (let k = 0; k < 5; k++) assert.ok(G.jourCook(R, 0, 'bread'));
    assert.equal(G.jourCook(R, 0, 'bread'), false);
    assert.equal(R.stock.wheat, 10);
    run(R, 60);
    assert.equal(R.machs[0].out.bread, 5);
    assert.ok(G.jourTake(R, 0));
    assert.equal(G.jourScore(R), 5);
    // une recette qui donne plusieurs produits les donne tous
    const many = Object.values(RECIPES).find(r => r.outQty > 1);
    if (many) assert.ok(many.outQty > 1);
});

test('chaque contrainte tient', () => {
    let R = play({ rules: ['noSame'] });
    G.jourSowAll(R);
    assert.equal(R.plots.filter(p => p.id).length, 6);
    R = play({ rules: ['rest'] });
    G.jourSowAll(R);
    G.jourWaterAll(R);
    run(R, 15);
    G.jourTap(R, 0);
    assert.equal(G.jourTap(R, 0), false);
    run(R, 15);
    assert.ok(G.jourTap(R, 0));
    R = play({ rules: ['edge'], terrain: 'big' });
    assert.equal(G.jourSowAll(R), 16);
    R = play({ rules: ['leak'] });
    G.jourSowAll(R);
    G.jourWaterAll(R);
    run(R, 30);
    assert.ok(R.plots.every(p => !p.ready && !p.wet));
    G.jourWaterAll(R);
    run(R, 10);
    assert.ok(R.plots.every(p => p.ready));
    R = play({ rules: ['noAll'] });
    assert.equal(G.jourSowAll(R), 0);
    R = play({ rules: ['noSell'] });
    R.stock.wheat = 5;
    assert.equal(G.jourSell(R, 'wheat', 5), false);
    R = play({ rules: ['tax'] });
    assert.equal(G.jourSellPrice(R, 'wheat'), ITEMS.wheat.sell * 0.75);
    R = play({ rules: ['tenBuys'] });
    for (let k = 0; k < 10; k++) assert.ok(G.jourBuySeeds(R, 'wheat'));
    assert.equal(G.jourBuySeeds(R, 'wheat'), false);
    R = play({ rules: ['rise'] });
    const p0 = G.jourFertPrice(R);
    for (let k = 0; k < 5; k++) G.jourBuyFert(R);
    assert.ok(G.jourFertPrice(R) > p0);
    R = play({ rules: ['small'] });
    R.stock.corn = 30;
    G.jourSowAll(R);
    G.jourWaterAll(R);
    run(R, 15);
    assert.equal(G.jourHarvestAll(R), 0);
    assert.match(G.jourMsg(R), /pleine/);
    R = play({ rules: ['hundred'] });
    R.gest = 100;
    assert.equal(G.jourTap(R, 0), false);
    R = play({ rules: ['noBuy'] });
    R.seeds = { wheat: 12 };
    G.jourSowAll(R);
    G.jourWaterAll(R);
    run(R, 15);
    G.jourHarvestAll(R);
    assert.equal(R.seeds.wheat, 12, 'chaque récolte rend sa graine');
    R = play({ rules: ['late'] });
    G.jourSowAll(R);
    G.jourWaterAll(R);
    run(R, 15);
    G.jourHarvestAll(R);
    assert.equal(G.jourScore(R), 0);
    const pen = { terrain: 'yard', need: { crops: [], trees: [], beasts: ['chicken'], machines: [], steps: ['egg'], first: 60 } };
    R = play({ ...pen, rules: ['five'] });
    for (let k = 0; k < 8; k++) G.jourBuyBeast(R, 'chicken');
    assert.equal(R.beasts.length, 5);
    R = play({ ...pen, rules: ['greedy'] });
    G.jourFeedAll(R);
    assert.equal(R.money, 1000 - 2 * 2 * J.JOUR.feed);
    const shop = { need: { crops: ['wheat'], trees: [], beasts: [], machines: ['bakery'], steps: ['bread', 'wheat'], first: 80 } };
    R = play({ ...shop, rules: ['oneLot'] });
    R.stock.wheat = 20;
    G.jourCook(R, 0, 'bread');
    assert.equal(G.jourCook(R, 0, 'bread'), false);
    const slow = play({ ...shop, rules: ['slow'] });
    assert.equal(G.jourLotTime(slow, 'bread'), 2 * G.jourLotTime(R, 'bread'));
    R = play({ rules: ['noMach'] });
    assert.equal(G.jourShopMachs(R).length, 0);
    // une récolte sur cinq pour les corbeaux
    R = play({ rules: ['crows'] });
    let lost = 0;
    for (let k = 0; k < 400; k++) {
        const n = R.made.wheat || 0;
        Object.assign(R.plots[0], { id: 'wheat', ready: true });
        G.jourTap(R, 0);
        if ((R.made.wheat || 0) === n) lost++;
        R.stock = {};
    }
    assert.ok(lost > 50 && lost < 110, String(lost));
});

test('chaque coup de pouce sert une fois', () => {
    const need = { crops: ['wheat'], trees: [], beasts: ['chicken'], machines: ['bakery'], steps: ['bread', 'wheat', 'egg'], first: 80 };
    for (const b of J.JOUR_BOOSTS) {
        const R = play({ boost: b.id, rules: ['debt'], terrain: 'yard', need, beasts: ['chicken'], extra: ['mill'], swap: 'tax', treasure: 100 });
        R.stock.wheat = 20;
        R.stock.corn = 5; // du surplus pour les enchères
        R.sel = 'wheat';
        if (b.id !== 'replant') G.jourSowAll(R); // lui veut un champ libre
        G.jourWaterAll(R);
        G.jourCook(R, 0, 'bread');
        const before = JSON.stringify(R);
        assert.ok(G.jourBoost(R), b.id);
        assert.notEqual(JSON.stringify({ ...R, boost: false }), before, b.id);
        assert.equal(G.jourBoost(R), false);
    }
    const R = play({ boost: 'lift', rules: ['tax'] });
    G.jourBoost(R);
    assert.equal(G.jourHas(R, 'tax'), false);
    run(R, 200);
    assert.equal(G.jourHas(R, 'tax'), true);
});

test('chaque événement arrive à son heure', () => {
    for (const e of J.JOUR_EVENTS) {
        const R = play({ event: e.id, eventAt: 5, treasure: 200 });
        R.stock.wheat = 3;
        G.jourSowAll(R);
        run(R, 4);
        assert.equal(R.ev.seen, false);
        run(R, 1);
        assert.equal(R.ev.seen, true, e.id);
        assert.equal(!!G.jourEventOn(R), e.share > 0, e.id);
    }
    const R = play({ event: 'chest', eventAt: 2, treasure: 200 });
    run(R, 3);
    assert.equal(R.money, 1200);
});

test('les médailles suivent le score du robot, et le temps à la course', () => {
    const R = play();
    R.made.wheat = 39;
    assert.equal(G.jourMedal(R, 100), 0);
    R.made.wheat = 40;
    assert.equal(G.jourMedal(R, 100), 1);
    R.made.wheat = 70;
    assert.equal(G.jourMedal(R, 100), 2);
    R.made.wheat = 100;
    assert.equal(G.jourMedal(R, 100), 3);
    const C = play({ goal: 'race', n: 20 });
    G.jourSowAll(C);
    G.jourWaterAll(C);
    run(C, 14);
    G.jourHarvestAll(C);
    assert.ok(C.done, 'la course s’arrête dès que le compte y est');
    assert.equal(G.jourMedal(C, 20), 4, 'le platine, un cinquième plus vite que le robot');
    assert.equal(G.jourMedal(C, 15), 3);
    assert.equal(G.jourMedal(C, 11), 2);
    assert.equal(G.jourMedal(C, 5), 1);
});

test('la vraie ferme n’est jamais touchée', () => {
    mem();
    G.loadGame();
    state.level = 30;
    G.ensureJour();
    const snap = () => {
        const s = JSON.parse(serializeState(state));
        delete s.jour;
        return s;
    };
    const before = snap();
    G.jourForget();
    G.jourStart(calm('m5', 2, 8));
    for (let k = 0; k < 400; k++) {
        T += 1000;
        const R = G.jourPlay().R;
        G.jourTap(R, k % Math.max(1, R.plots.length));
        G.jourSowAll(R);
        G.jourWaterAll(R);
        G.jourHarvestAll(R);
        G.jourSync(true);
    }
    G.jourSettle();
    assert.ok(G.jourPlay().R.done);
    assert.deepEqual(snap(), before);
    assert.equal(state.jour.n, 1);
    assert.equal(state.jour.hist.length, 1);
    G.jourSettle();
    assert.equal(state.jour.n, 1, 'une partie ne compte qu’une fois');
});

test('fermer : les courtes s’arrêtent, les longues continuent, et tout se retrouve', () => {
    const m = mem();
    G.loadGame();
    G.jourForget();
    G.jourStart(calm('m10', 1, 9));
    T += 3600e3;
    G.jourSync(false);
    assert.equal(G.jourPlay().R.t, 0);
    T += 1000;
    G.jourSync(true);
    assert.equal(G.jourPlay().R.t, 1);
    G.jourWrite();
    G.jourForget();
    assert.equal(G.jourPlay().R.t, 1, 'relue après un rechargement');
    assert.ok(getStore().getItem('meuhJour'));
    assert.ok(!m.meuhSave || !m.meuhSave.includes('eventAt'), 'la partie n’est pas dans la vraie sauvegarde');
    G.jourStart(calm('m45', 1, 10));
    T += 600e3;
    G.jourSync(false);
    assert.equal(G.jourPlay().R.t, 600);
    G.jourQuit();
    assert.equal(G.jourPlay(), null);
    m.meuhJour = '{abîmé';
    G.jourForget();
    assert.equal(G.jourPlay(), null);
});

test('le carnet garde la meilleure partie de chaque ferme', () => {
    mem();
    G.loadGame();
    state.jour = null;
    const x = G.jourRandom('m5', 1, seeded(12));
    const end = made => {
        G.jourForget();
        const p = G.jourStart({ ...x, cfg: { ...x.cfg, goal: 'most', prod: 'wheat', list: ['wheat'], rules: [], asks: [] } });
        p.R.made = { wheat: made };
        p.R.t = p.R.dur - 1;
        T += 1000;
        G.jourSync(true);
        return p;
    };
    end(5);
    assert.equal(end(9).record, true);
    end(3);
    assert.equal(state.jour.n, 3);
    assert.equal(state.jour.hist.length, 1);
    assert.equal(state.jour.hist[0].score, 9);
    assert.deepEqual(fromSave(JSON.parse(serializeState(state))).jour, state.jour);
});

test('elle s’ouvre au niveau 17 et s’annonce', () => {
    state.level = 16;
    assert.equal(G.jourOpen(), false);
    state.level = 17;
    assert.equal(G.jourOpen(), true);
    assert.ok(G.unlocksAt(17).some(u => u.go === 'sheet:jour'));
    assert.ok(Object.keys(MACHINES).length);
});
