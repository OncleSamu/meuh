import test from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { BLANCHE, EVENTS, LANDS, NEW_WEEK, ORDER12, RANKS, REGIONS, TALENTS, WILD, WONDERS } from '../../src/data/blanche.js';
import { ANIMALS } from '../../src/data/animals.js';
import { DECOS } from '../../src/data/farm.js';
import { ITEMS } from '../../src/data/items.js';
import { clock } from './helpers.mjs';

const DAY = 86400000;
const fresh = () => {
    G.loadGame();
    state.level = 60;
    delete state.blanche;
    state.animals = [];
    state.dog.owned = false;
    state.decorInv = {};
    Object.assign(state.inventory, { bread: 30, ratatouille: 30, juice: 30 });
};
const bag = (...ids) => ids.forEach(id => assert.ok(G.bagAdd(id), id));

test('carte blanche : 150 terres, toutes finissables à pied et la même pour une même semaine', () => {
    for (let i = 0; i < 150; i++) {
        const l = G.makeLand('t' + i, i),
            got = new Set([l.start]);
        for (const c of got) for (const n of G.mapNear(c)) if (l.t[n] !== 'W') got.add(n);
        assert.equal(got.size, l.t.filter(k => k !== 'W').length);
        const n = k => Object.values(l.obj).filter(o => o.k === k).length;
        assert.deepEqual(['merveille', 'borne', 'coffre', 'berger', 'passeuse', 'vue', 'parchemin', 'histoire'].map(n), [1, 3, 3, 1, 1, 1, 1, 5]);
        assert.ok(Object.values(l.obj).every(o => o.k !== 'cueille' || o.id));
        assert.ok(!l.obj[l.treasure] && l.riddle.length >= 2 && l.riddle.length <= 4);
        assert.deepEqual(l, G.makeLand('t' + i, i));
    }
});
test('carte blanche : le sac se prend dans la grange, le reste y retourne, une expédition par jour', () => {
    fresh();
    G.newLand('sac', undefined, 0);
    bag('bread', 'juice', 'ratatouille');
    assert.equal(state.inventory.bread, 30);
    assert.ok(G.mapGo());
    assert.equal(state.inventory.bread, 29);
    const r = G.mapEat(0);
    assert.equal(r.k, 'pain');
    assert.equal(G.mapGame().D.trip.steps, BLANCHE.walk + r.steps);
    assert.ok(writeSave());
    G.loadGame();
    assert.equal(G.mapGame().D.trip.bag.length, 2);
    assert.equal(G.mapBack().left, 2);
    assert.equal(state.inventory.juice, 30);
    assert.ok(!G.mapGo());
    clock.t += DAY;
    assert.ok(G.mapGo());
});
test('carte blanche : les pas, la rivière, les bornes et la merveille', () => {
    fresh();
    G.newLand('pas', undefined, 0);
    G.mapGo();
    const { D, land } = G.mapGame();
    D.trip.steps = 500;
    let won = 0,
        guard = 0;
    while (guard++ < 200) {
        const c = G.mapEdge().find(k => G.mapCost(k));
        if (c === undefined) break;
        const before = D.trip.steps,
            r = G.mapStep(c);
        assert.equal(before - D.trip.steps, LANDS[land.t[c]].cost);
        if (r.obj && r.obj.k === 'borne') assert.equal(r.dist, G.mapDist(c, land.goal));
        if (!D.won) assert.ok(!G.mapGuess().length || G.mapGuess().includes(land.goal));
        if (r.obj && r.obj.k === 'merveille') won++;
    }
    assert.equal(won, 1);
    assert.ok(D.full);
    assert.ok(G.nameLand('  Le   val  '));
    assert.equal(D.name, 'Le val');
    clock.t += 7 * DAY;
    assert.equal(G.mapGame().D.atlas[0].name, 'Le val');
    assert.equal(G.mapGame().D.road.length, 0);
});
test('carte blanche : la passeuse prête sa barque contre un pain, pas contre autre chose', () => {
    fresh();
    G.newLand('barque', undefined, 0);
    bag('juice', 'bread');
    G.mapGo();
    const { D, land } = G.mapGame();
    D.at = +Object.keys(land.obj).find(c => land.obj[c].k === 'passeuse');
    D.seen.push(D.at);
    const w = G.mapNear(D.at).find(c => land.t[c] === 'W');
    assert.equal(G.mapStep(w).why, 'water');
    assert.equal(G.mapGive(0), null);
    assert.equal(G.mapGive(1).who, 'passeuse');
    assert.equal(G.mapStep(w).cost, 1);
});
const adult = (type, love = 0) => ({ uid: type + 1, type, name: 'Test', love, born: 1, age: 999, g: null });
test('carte blanche : les données se tiennent', () => {
    for (const k in TALENTS) for (const a of TALENTS[k].by) assert.ok(a === 'dog' || ANIMALS[a], a);
    for (const e of EVENTS) {
        assert.ok(e.opts.length === 2 && e.opts.some(o => !o.need), e.id);
        for (const o of e.opts) for (const x of o.out) assert.ok(x.t && (!x.item || ITEMS[x.item]), e.id);
    }
    assert.equal(new Set(Array.from({ length: 12 }, (_, k) => G.makeLand('w' + k, k).wonder)).size, 12);
    // depuis les douze contrées : vingt-quatre semaines, vingt-quatre merveilles
    assert.deepEqual(Array.from({ length: 24 }, (_, k) => G.makeLand('w' + k, NEW_WEEK + k).wonder).sort(), Object.keys(WONDERS).sort());
    assert.ok(ORDER12.every((r, i) => r !== ORDER12[(i + 1) % 24]));
    for (const r of REGIONS) assert.ok(Object.keys(r.daily).every(id => ITEMS[id]) && r.wonders.every(w => WONDERS[w]));
});
test('carte blanche : les terres d’avant les douze contrées n’ont pas bougé', () => {
    const cut = (seed, k) => {
        const l = G.makeLand(seed, k);
        return createHash('md5')
            .update(JSON.stringify([l.t, l.obj, l.start, l.treasure, l.riddle, l.region.id, l.wonder]))
            .digest('hex')
            .slice(0, 10);
    };
    const was = { '2026-12-21': [2972, '3aeeee3a23'], a: [0, '32a7d042f3'], b: [5, 'd139d4bf3d'], c: [11, 'af1913ca19'], d: [2971, 'f31f234cba'] };
    for (const s in was) assert.equal(cut(s, was[s][0]), was[s][1], s);
});
test('carte blanche : chaque contrée a sa règle', () => {
    const go = id => {
        fresh();
        const n = REGIONS.findIndex(r => r.id === id);
        G.newLand('regle', undefined, NEW_WEEK + ORDER12.indexOf(n));
        const g = G.mapGame();
        assert.equal(g.land.region.id, id);
        g.D.bag = ['bread', 'juice'];
        G.mapGo();
        g.D.trip.steps = 50;
        return g;
    };
    // une case du terrain voulu, atteinte depuis une voisine
    const reach = ({ D, land }, k, ok = () => true) => {
        const c = land.t.findIndex((t, n) => t === k && !D.seen.includes(n) && ok(n));
        assert.ok(c >= 0, k);
        D.at = G.mapNear(c).find(n => land.t[n] !== 'W');
        D.seen.push(D.at);
        return c;
    };
    const cost = (id, k) => G.mapCost(go(id).land.t.indexOf(k));
    assert.deepEqual([cost('cote', 'W'), cost('val', 'W'), cost('lande', 'S'), cost('ciel', 'M'), cost('ciel', 'P')], [3, 0, 2, 2, 1]);
    let g = go('jungle');
    const wood = g.land.t.findIndex((t, c) => t === 'F' && G.mapNear(c).some(n => g.land.t[n] === 'F'));
    g.D.at = G.mapNear(wood).find(n => g.land.t[n] === 'F');
    assert.equal(G.mapCost(wood), 1);
    g = go('volcan');
    assert.equal(G.mapStep(reach(g, 'S')).boost, 5);
    assert.equal(g.D.trip.steps, 50 - LANDS.S.cost + 5);
    g = go('cristal');
    assert.ok(G.mapStep(reach(g, 'M')).lit > 0);
    g = go('savane');
    const c = reach(g, 'P');
    G.mapStep(c);
    assert.ok(G.mapNear(c).every(n => g.D.peek.includes(n)));
    g = go('ocre');
    assert.equal(G.mapEat(1).steps, G.foodSteps('juice') + 3);
    fresh();
    const airy = REGIONS.findIndex(r => r.id === 'cimes');
    G.newLand('regle', undefined, NEW_WEEK + ORDER12.indexOf(airy));
    G.mapGo();
    assert.equal(G.mapGame().D.trip.steps, BLANCHE.walk + 2);
    // la glisse : deux cases pour le prix d'une, jamais sur une trouvaille ni dans l'eau
    let slid = 0;
    for (let i = 0; i < 12 && !slid; i++) {
        fresh();
        G.newLand('glace' + i, undefined, NEW_WEEK + ORDER12.indexOf(REGIONS.findIndex(r => r.id === 'banquise')));
        G.mapGo();
        const { D } = G.mapGame();
        D.trip.steps = 200;
        for (let j = 0; j < 60; j++) {
            const e = G.mapEdge().find(k => G.mapCost(k));
            if (e === undefined) break;
            const n = D.seen.length,
                before = D.trip.steps,
                r = G.mapStep(e);
            assert.equal(D.seen.length, n + (r.slid ? 2 : 1));
            if (r.slid) {
                slid++;
                assert.equal(before - D.trip.steps, 1);
            }
        }
    }
    assert.ok(slid);
});
test('carte blanche : chaque histoire se choisit une fois, le même choix donne la même chose', () => {
    for (const e of EVENTS)
        for (let k = 0; k < 2; k++) {
            const run = () => {
                fresh();
                bag('bread', 'juice', 'ratatouille');
                G.newLand('h');
                Object.assign(G.mapGame().D, { bag: ['bread', 'juice', 'ratatouille'] });
                G.mapGo();
                const { D, land } = G.mapGame(),
                    c = +Object.keys(land.obj).find(n => land.obj[n].k === 'histoire');
                const was = land.obj[c].id;
                land.obj[c].id = e.id;
                D.at = c;
                D.seen.push(c);
                D.trip.steps = 20;
                const food = e.opts[k].need && G.taleFood(e.opts[k].need)[0],
                    r = G.mapChoose(k, food);
                assert.ok(r && r.t && D.trip.steps >= 0, e.id + k);
                assert.equal(G.mapTale(), null);
                land.obj[c].id = was;
                return JSON.stringify(r);
            };
            assert.equal(run(), run());
        }
});
test('carte blanche : les talents de la bête', () => {
    const go = type => {
        fresh();
        if (type === 'dog') state.dog.owned = true;
        else state.animals = [adult(type)];
        G.newLand('c');
        assert.equal(G.mapComp().type, type);
        G.mapGo();
        return G.mapGame();
    };
    assert.equal(go('horse').D.trip.steps, BLANCHE.walk + TALENTS.galop.steps);
    let g = go('goat');
    assert.equal(G.mapCost(g.land.t.indexOf('H')), 1);
    g = go('duck');
    assert.equal(G.mapCost(g.land.t.indexOf('W')), 2);
    go('pigeon');
    const n = G.mapGame().D.peek.length;
    assert.ok(G.mapScout().saw > 0 && G.mapGame().D.peek.length > n);
    G.mapScout();
    assert.equal(G.mapScout(), null);
    go('dog');
    fresh();
    state.animals = [adult('donkey')];
    assert.equal(G.bagSize(), 6);
});
test('carte blanche : le trésor, les trois étoiles, la décoration, le bienfait et le panier', () => {
    fresh();
    const before = G.speedMult ? G.speedMult() : 1;
    G.newLand('z', undefined, 7); // le moulin : la vitesse
    G.mapGo();
    const { D, land } = G.mapGame();
    assert.equal(land.wonder, 'moulin');
    assert.equal(G.mapDig(), null);
    D.trip.steps = 999;
    for (let i = 0; i < 200; i++) {
        const c = G.mapEdge().find(k => G.mapCost(k));
        if (c === undefined) break;
        G.mapStep(c);
    }
    assert.ok(D.full && D.won === 'moulin' && G.hasRiddle());
    assert.equal(G.mapStars(), 2);
    D.at = land.treasure === 0 ? 1 : 0;
    if (land.t[D.at] !== 'W') assert.ok(G.mapDig().no);
    D.at = land.treasure;
    assert.equal(G.mapDig().deco, 'bl_moulin');
    assert.equal(state.decorInv.bl_moulin, 1);
    assert.equal(G.mapStars(), 3);
    assert.equal(G.blessing('speed'), 0.01);
    if (G.speedMult) assert.ok(G.speedMult() > before);
    assert.equal(G.mapBasketTake(), null);
    clock.t += DAY * 9;
    const b = G.mapBasket();
    assert.equal(b.days, BLANCHE.basketDays);
    const h = state.inventory.hardwood || 0;
    G.mapBasketTake();
    assert.equal(state.inventory.hardwood, h + 6);
    assert.equal(G.mapLands()[0].stars, 3);
});
test('carte blanche : la bête sauvage se piste, s’apprivoise une fois par terre et devient une décoration', () => {
    assert.deepEqual(REGIONS.map(r => G.wildOf(r)).sort(), Object.keys(WILD).sort());
    for (const k of [...Object.keys(WILD), ...Object.keys(WONDERS)]) assert.ok(DECOS['bl_' + k], k);
    for (let i = 0; i < 24; i++) {
        fresh();
        G.newLand('s' + i, undefined, NEW_WEEK + i);
        const { D, land } = G.mapGame();
        D.bag = ['bread', 'juice', 'ratatouille'];
        G.mapGo();
        const w = G.mapWild();
        assert.ok(w && w.dist > 2 && w.dist < 6 && !'WG'.includes(land.t[w.at]));
        assert.equal(G.mapTame('bread'), null);
        D.at = w.at;
        const food = D.trip.bag.find(id => G.foodKind(id) === WILD[w.id].likes),
            r = G.mapTame(food);
        assert.ok(r.first && !D.trip.bag.includes(food));
        assert.equal(state.decorInv['bl_' + w.id], 1);
        assert.equal(G.mapWild(), null);
        G.mapBack();
        assert.equal(D.log.friend, w.id);
        D.day = '';
        G.mapGo();
        assert.equal(G.mapWild(), null);
        G.newLand('u' + i, undefined, NEW_WEEK + i);
        assert.equal(G.mapGame().D.friends[w.id], 1);
    }
});
test('carte blanche : les rangs ajoutent des pas, une place et la barque ; l’atlas rouvre chaque terre', () => {
    fresh();
    const { D } = G.mapGame();
    assert.equal(G.mapRank().i, 0);
    for (const r of RANKS) {
        D.atlas = Array.from({ length: Math.ceil(r.at / 3) }, () => ({ id: 'chene', stars: 3, seed: 'a', k: 0, seen: [1], name: 'x' }));
        assert.ok(G.mapRank().n >= r.at);
    }
    assert.equal(G.mapRank().next, null);
    assert.equal(G.bagSize(), BLANCHE.bag + 2);
    assert.equal(G.mapPage(0).land.wonder, 'chene');
    G.mapGo();
    assert.equal(D.trip.steps, BLANCHE.walk + 5 + (G.mapGame().land.region.rule.id === 'airvif' ? 2 : 0));
    G.newLand('v');
    assert.ok(G.mapGame().D.boat);
});
test('carte blanche : le prestige garde les terres, les bienfaits, les bêtes et le rang', () => {
    fresh();
    const { D } = G.mapGame();
    Object.assign(D, { bless: { moulin: 2 }, friends: { cerf: 1 }, atlas: [{ id: 'moulin', stars: 3, seed: 'a', k: 0, seen: [1], name: 'x' }], comp: 'a1' });
    bag('bread');
    G.mapGo();
    state.level = 100;
    state.stats.earnedRun = 1e9;
    assert.ok(G.doPrestige());
    const E = G.mapGame().D;
    assert.equal(E.trip, null);
    assert.deepEqual([E.bless.moulin, E.friends.cerf, E.atlas.length, E.bag.length], [2, 1, 1, 0]);
    assert.equal(G.mapRank().n, 4);
    assert.equal(G.blessing('speed'), 0.02);
    assert.ok(writeSave());
    G.loadGame();
    assert.equal(G.mapGame().D.friends.cerf, 1);
});
// combien de jours pour un joueur qui suit les bornes ?
test('carte blanche : la merveille demande plusieurs jours, la semaine suffit', () => {
    const days = [],
        full = [],
        by = {};
    for (let i = 0; i < 192; i++) {
        fresh();
        const type = ['horse', 'goat', 'duck', 'pigeon', 'donkey', 'pig', 'rabbit', ''][i % 8];
        if (type) state.animals = [adult(type)];
        else state.dog.owned = i % 16 === 7;
        G.newLand('r' + i, undefined, NEW_WEEK + Math.floor(i / 8));
        let d = 0,
            w = 0;
        while (!G.mapGame().D.full && d < 14) {
            d++;
            clock.t += 60000;
            const { D, land } = G.mapGame();
            D.day = '';
            bag('bread', 'bread', 'ratatouille', 'juice');
            G.mapGo();
            for (;;) {
                const give = D.trip.bag.findIndex((_, k) => G.mapGive(k));
                if (give >= 0) continue;
                const e = G.mapTale();
                if (e) {
                    const k = e.opts.findIndex(o => !o.need && (o.pas || 0) <= D.trip.steps);
                    if (k >= 0) G.mapChoose(k);
                }
                if (D.trip.uses) G.mapScout();
                const goal = G.mapGuess();
                const c = G.mapEdge()
                    .filter(k => G.mapCost(k) && G.mapCost(k) <= D.trip.steps)
                    .map(k => [
                        k,
                        G.mapCost(k) -
                            (land.obj[k] ? 2 : 0) +
                            (goal.length ? Math.min(...goal.map(g => G.mapDist(g, k))) * 1.2 : -G.mapDist(k, land.start) * 0.3),
                    ])
                    .sort((a, b) => a[1] - b[1])[0];
                if (c) G.mapStep(c[0]);
                else if (!G.mapEat(0)) break;
                if (D.won && !w) w = d;
            }
            G.mapBack();
        }
        days.push(w);
        full.push(d);
        (by[G.mapGame().land.region.id] ||= []).push([w, d]);
    }
    const avg = l => l.reduce((a, b) => a + b, 0) / l.length;
    if (process.env.BILAN) console.log('merveille', avg(days), Math.max(...days), 'carte', avg(full), Math.max(...full));
    if (process.env.BILAN) for (const k in by) console.log(k, avg(by[k].map(l => l[0])).toFixed(2), avg(by[k].map(l => l[1])).toFixed(2));
    assert.ok(avg(days) >= 1.5 && avg(days) <= 4);
    assert.ok(Math.max(...full) <= 7);
});
