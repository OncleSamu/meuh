// 1.311 : la carte blanche, suite : la grotte, les reliques, la malle, les travaux, le retour, les tournées, le feu de camp, les missions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, writeSave } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { BLANCHE, EVENTS, NEW_WEEK, REGIONS, WILD, WONDERS } from '../../src/data/blanche.js';
import { BETS, CARTE, DOORS, FINDS, GEAR, JOURNAL, MISSIONS, RELICS, SKIES, SKYMAP, TALE_STEPS, TOURS, WORKS, WORLD } from '../../src/data/carte.js';
import { WEATHER } from '../../src/data/world.js';
import { DECOS } from '../../src/data/farm.js';
import { ITEMS } from '../../src/data/items.js';
import { SPR } from '../../src/art/index.js';
import { clock } from './helpers.mjs';

const DAY = 86400000,
    HOUR = 3600000;
const fresh = (seed = 'x', k = NEW_WEEK) => {
    G.loadGame();
    state.level = 60;
    state.money = 1e7;
    delete state.blanche;
    state.animals = [];
    state.dog.owned = false;
    state.decorInv = {};
    state.weather = 'cloudy';
    state.gameTimeMinutes = 720;
    for (const id in ITEMS) if (['material', 'ingot', 'gem', 'artisan', 'product'].includes(ITEMS[id].type)) state.inventory[id] = 500;
    G.newLand(seed, undefined, k);
    return G.mapGame();
};
const at = c => {
    const { D } = G.mapGame();
    D.at = c;
    if (!D.seen.includes(c)) D.seen.push(c);
};
const walkAll = () => {
    for (let i = 0; i < 300; i++) {
        const c = G.mapEdge().find(k => G.mapCost(k));
        if (c === undefined) break;
        assert.ok(!G.mapStep(c).why);
    }
};

test('carte : les données se tiennent', () => {
    const ids = REGIONS.map(r => r.id).sort();
    for (const t of [RELICS, JOURNAL, SKYMAP, WORLD.at]) assert.deepEqual(Object.keys(t).sort(), ids);
    for (const r of ids) {
        assert.ok(DECOS['bl_r_' + r], r);
        assert.ok(SPR.ui('bl_r_' + r).includes('<path'), r);
    }
    for (const id in GEAR) {
        assert.ok(SPR.ui('bl_g_' + id).includes('<path'), id);
        assert.equal(GEAR[id].fx.length, 3);
        for (const m of GEAR[id].mat) for (const k in m) assert.ok(ITEMS[k], k);
    }
    for (const id in WORKS) assert.ok(SPR.ui('bl_w_' + id).includes('<path') && Object.keys(WORKS[id].mat).every(k => ITEMS[k]), id);
    for (const d in DOORS) {
        assert.equal(
            Object.values(DOORS[d].odds).reduce((a, b) => a + b, 0),
            100,
            d,
        );
        for (const k in DOORS[d].odds) assert.ok(FINDS[k]);
    }
    assert.deepEqual(Object.keys(SKIES).sort(), Object.keys(WEATHER).sort());
    assert.equal(TALE_STEPS.at(-1).at, EVENTS.length);
    for (const l of [BETS, MISSIONS]) assert.equal(new Set(l.map(x => x.id)).size, l.length);
});
test('carte : la grotte et la page sont sur chaque terre, toujours au même endroit, à l’écart du reste', () => {
    for (let i = 0; i < 120; i++) {
        const { land } = fresh('g' + i, NEW_WEEK + i),
            c = G.caveAt(land),
            p = G.pageAt(land);
        assert.ok(c >= 0 && p >= 0 && c !== p);
        for (const x of [c, p]) assert.ok(!land.obj[x] && !'WG'.includes(land.t[x]) && x !== land.treasure && x !== land.start);
        assert.ok(G.pageHint());
    }
});
test('carte : la grotte, salle après salle ; un éboulis garde la moitié ; une visite par expédition', () => {
    const seen = {};
    for (let i = 0; i < 300; i++) {
        const { D, land } = fresh('c' + i, NEW_WEEK + (i % 24));
        G.mapGo();
        D.trip.steps = 20;
        at(G.caveAt(land));
        assert.ok(G.caveHere());
        assert.ok(G.caveEnter().in);
        assert.equal(D.trip.steps, 20 - CARTE.cave);
        const gems = id => state.inventory[id];
        for (let r = 1; D.trip.cave; r++) {
            assert.equal(D.trip.cave.room, r);
            assert.equal(new Set(D.trip.cave.doors).size, 3);
            const held = { ...D.trip.cave.items },
                was = Object.fromEntries(Object.keys(held).map(id => [id, gems(id)])),
                relic = D.trip.cave.relic,
                x = G.caveDoor(i % 3);
            seen[x.what] = (seen[x.what] || 0) + 1;
            if (x.what === 'eboulis') {
                for (const id in held) assert.equal(gems(id) - was[id], Math.floor(held[id] / 2));
                assert.ok(!x.relic && !D.trip.cave);
            } else if (x.end) {
                assert.ok(r === CARTE.rooms && x.coins > 0);
                if (relic) assert.equal(x.relic.n, 1);
            }
        }
        assert.ok(!G.caveHere());
        assert.equal(G.caveEnter(), null);
    }
    for (const k in FINDS) assert.ok(seen[k] > 5, `${k} ${seen[k]}`);
});
test('carte : trois morceaux font une relique, un point d’explorateur et une décoration', () => {
    const { D } = fresh(),
        was = G.mapRank().n;
    for (let n = 1; n < 400 && G.relicParts('banquise') < 3; n++) {
        D.day = '';
        G.mapGo();
        D.trip.steps = 20;
        at(G.caveAt(G.mapGame().land));
        G.caveEnter();
        while (D.trip.cave && !D.trip.cave.relic)
            G.caveDoor(
                Math.max(
                    0,
                    D.trip.cave.doors.findIndex(d => d === 'gravure' || d === 'noir'),
                ),
            );
        G.caveLeave();
        G.mapBack();
    }
    assert.equal(G.relicParts('banquise'), 3);
    assert.equal(state.decorInv.bl_r_banquise, 1);
    assert.equal(G.mapRank().n, was + 1);
});
test('carte : la malle, ses prix et ce que chaque objet change', () => {
    const { D, land } = fresh();
    const steps = G.startSteps(),
        boire = G.bagAdd('juice') && G.bagSteps();
    for (const id in GEAR)
        for (let l = 1; l <= 3; l++) {
            const c = G.gearCost(id),
                m = state.money;
            assert.equal(G.gearBuy(id), l);
            assert.equal(m - state.money, c.coins);
        }
    assert.equal(G.gearCost('bottes'), null);
    assert.equal(G.gearBuy('bottes'), 0);
    assert.equal(G.startSteps(), steps + 3);
    assert.equal(G.bagSteps(), boire + 6);
    assert.equal(G.digCost(), 0);
    assert.equal(G.caveKeep(), 1);
    G.mapGo();
    D.trip.herbs = ['a', 'b', 'c'];
    assert.equal(G.herbRoom(), 0);
    state.money = 0;
    state.blanche.more.gear = {};
    assert.equal(G.gearBuy('vue'), 0);
    assert.ok(land);
});
test('carte : on retourne sur une terre de l’atlas pour la finir, et celle de la semaine revient', () => {
    const { D } = fresh('premiere', NEW_WEEK);
    G.mapGo();
    D.trip.steps = 999;
    // la merveille seulement
    const goal = G.mapGame().land.goal;
    while (!D.won) {
        const c = G.mapEdge()
            .filter(k => G.mapCost(k))
            .sort((a, b) => G.mapDist(a, goal) - G.mapDist(b, goal))[0];
        G.mapStep(c);
    }
    G.nameLand('La première');
    G.mapBack();
    const part = G.mapPart();
    clock.t += 7 * DAY;
    const week = G.mapGame().land.seed;
    assert.equal(G.mapLands().length, 1);
    assert.equal(G.mapLands()[0].stars, 1);
    const rank = G.mapRank().n;
    assert.ok(G.mapReturn(0));
    assert.equal(G.mapGame().land.seed, 'premiere');
    assert.equal(G.mapPart(), part);
    assert.equal(G.mapRank().n, rank);
    // on peut changer d'avis
    G.mapStay();
    assert.equal(G.mapGame().land.seed, week);
    const before = JSON.stringify(G.mapGame().D.seen);
    assert.ok(G.mapReturn(0));
    assert.ok(writeSave());
    G.loadGame();
    assert.ok(G.mapGo());
    const E = G.mapGame().D;
    E.trip.steps = 999;
    walkAll();
    assert.ok(E.full);
    E.at = G.mapGame().land.treasure;
    assert.ok(G.mapDig().deco);
    assert.equal(G.mapRank().n, rank + 2);
    assert.equal(G.mapLands()[0].stars, 3);
    const r = G.mapBack();
    assert.ok(r && E.log.view.full && E.log.view.back);
    assert.equal(G.mapGame().land.seed, week);
    assert.equal(JSON.stringify(G.mapGame().D.seen), before);
    assert.equal(G.mapLands()[0].stars, 3);
    assert.equal(G.mapLands()[0].name, 'La première');
    assert.ok(!G.mapReturn(0)); // une seule expédition par jour
    // la semaine tourne pendant un retour : rien ne se perd
    clock.t += DAY;
    assert.ok(G.mapReturn(0));
    clock.t += 7 * DAY;
    assert.ok(!G.mapGame().D.home);
    assert.equal(G.mapLands().length, 1);
    assert.equal(G.mapLands()[0].stars, 3);
});
test('carte : une terre rangée avant la 1.311 se rouvre aussi', () => {
    const { D } = fresh('vieille', NEW_WEEK + 3),
        land = G.makeLand('ancienne', NEW_WEEK);
    const seen = land.t.map((k, c) => c).filter(c => land.t[c] !== 'W');
    D.atlas = [
        {
            wk: '2026-12-28',
            seed: 'ancienne',
            k: NEW_WEEK,
            seen: seen.slice(0, 40).concat(land.goal),
            day: '',
            name: 'Vieille',
            id: land.wonder,
            stars: 2,
            with: null,
        },
        { wk: '2026-12-21', seed: 'ancienne', k: NEW_WEEK, seen, day: '', name: 'Entière', id: land.wonder, stars: 2, with: null },
    ];
    assert.ok(G.mapReturn(0));
    assert.ok(D.treasure && !D.full && D.won === land.wonder);
    G.mapStay();
    assert.ok(G.mapReturn(1));
    assert.ok(!D.treasure && D.full);
    G.mapStay();
    assert.ok(G.renameLand(0, '  Autre   nom '));
    assert.equal(G.mapLands()[0].name, 'Autre nom');
});
test('carte : les travaux doublent le panier, ajoutent un brin et des pas au retour', () => {
    const { D } = fresh('w', NEW_WEEK + 4);
    D.atlas = [{ seed: 'val', k: NEW_WEEK + 9, seen: [1], name: 'Val', id: 'chene', stars: 1 }];
    const one = G.mapBasket().items.hardwood;
    for (const id in WORKS) assert.ok(G.workBuild(0, id));
    assert.ok(!G.workBuild(0, 'sentier'));
    assert.equal(G.mapBasket().items.hardwood, one * 2);
    D.herbier.got = { [Object.keys(D.herbier.got || {})[0] || 'perle']: 1 };
    const steps = G.startSteps(),
        airy = G.mapGame().land.region.rule.id === 'airvif' ? 2 : 0;
    assert.ok(G.mapReturn(0));
    assert.equal(G.startSteps(), steps - airy + WORKS.refuge.steps);
});
test('carte : le feu de camp, une fois par expédition, avec ses trois façons de passer la nuit', () => {
    for (const how of ['cuisiner', 'veiller', 'raconter']) {
        const { D } = fresh();
        state.dog.owned = true;
        G.bagAdd('bread');
        G.mapGo();
        const was = D.trip.steps,
            wood = state.inventory.wood,
            r = G.campDo(how, 'bread');
        assert.equal(r.sky, 'banquise');
        assert.equal(wood - state.inventory.wood, CARTE.camp);
        if (how === 'cuisiner') assert.equal(D.trip.steps, was + G.foodSteps('bread') + CARTE.cook);
        if (how === 'veiller') assert.ok(r.saw > 0);
        if (how === 'raconter') assert.ok(D.trip.steps === was + CARTE.talk && G.bondOf(D.trip.comp) === 1);
        assert.equal(G.campDo('veiller'), null);
    }
});
test('carte : un pont par terre, des fanions, et marcher d’un trait au meilleur prix', () => {
    const { D, land } = fresh('pont', NEW_WEEK + 9);
    G.mapGo();
    D.trip.steps = 200;
    at(land.t.findIndex((k, c) => k !== 'W' && G.mapNear(c).some(n => land.t[n] === 'W' && !D.seen.includes(n))));
    const w = G.mapNear(D.at).find(n => land.t[n] === 'W');
    assert.equal(G.mapStep(w).why, 'water');
    assert.ok(G.bridgeBuild(w));
    assert.equal(G.mapStep(w).cost, 1);
    assert.ok(!G.bridgeBuild(G.mapEdge().find(c => land.t[c] === 'W')));
    const far = land.t.findIndex((k, c) => !D.seen.includes(c) && !G.mapEdge().includes(c));
    assert.ok(G.mapFlag(far) && D.flags.includes(far) && G.mapFlag(far) && !D.flags.length);
    assert.ok(!G.mapFlag(D.at));
    for (let i = 0; i < 40; i++) {
        const g = fresh('route' + i, NEW_WEEK + 9 + (i % 8));
        G.mapGo();
        g.D.trip.steps = 200;
        G.mapPeek(g.D.at, 5);
        const to = g.D.peek.find(c => g.land.t[c] !== 'W' && G.mapDist(c, g.D.at) === 4),
            R = to !== undefined && G.mapRoute(to);
        if (!R) continue;
        assert.equal(R.path.at(-1), to);
        const was = g.D.trip.steps,
            x = G.mapWalk(to);
        assert.ok((x.n >= 1 && g.D.at === x.c) || x.r.slid);
        if (g.D.at === to && !x.r.boost && !['glisse', 'geyser'].includes(g.land.region.rule.id)) assert.equal(was - g.D.trip.steps, R.cost);
    }
});
test('carte : les missions de la semaine paient, et les trois donnent un morceau de relique', () => {
    fresh();
    const l = G.mapMissions();
    assert.equal(new Set(l.map(m => m.id)).size, 3);
    assert.ok(l.every(m => state.villagers[m.vid] && !m.ready));
    assert.equal(G.missionTake(0), null);
    for (const m of l) G.tick(m.key, m.n);
    const pts = state.villagers[l[0].vid].pts;
    assert.ok(G.missionTake(0).coins > 0);
    assert.ok(state.villagers[l[0].vid].pts > pts);
    assert.equal(G.missionTake(0), null);
    G.missionTake(1);
    const r = G.missionTake(2);
    assert.ok(r.relic && G.relicParts(r.relic.region) === 1);
    clock.t += 7 * DAY;
    assert.ok(G.mapMissions().every(m => !m.got && !m.done));
});
test('carte : le pari du jour se règle au retour', () => {
    let won = 0;
    for (let i = 0; i < 30; i++) {
        clock.t += DAY;
        const { D } = fresh('pari' + i, NEW_WEEK + i);
        const b = G.mapBet();
        G.mapGo();
        assert.equal(G.mapBet().id, b.id);
        if (b.key === 'kept') D.trip.bag = ['bread', 'bread'];
        else G.tick(b.key, b.n);
        assert.equal(G.betGot(), b.n);
        const r = G.mapBack();
        if (r.bet.won && r.bet.coins > 0) won++;
    }
    assert.equal(won, 30);
});
test('carte : les tournées partent, reviennent à l’heure et rapportent', () => {
    const { D } = fresh();
    assert.equal(G.tourMax(), 0);
    D.friends = { cerf: 1 };
    assert.equal(G.tourMax(), 1);
    assert.ok(!G.tourGo('lion', 'court'));
    assert.ok(G.tourGo('cerf', 'loin'));
    assert.ok(!G.tourGo('cerf', 'loin'));
    assert.equal(G.tourTake(0), null);
    clock.t += TOURS[2].h * HOUR;
    assert.equal(G.tourHome().length, 1);
    const r = G.tourTake(0);
    assert.ok(Object.values(r.items).reduce((a, b) => a + b, 0) >= 9);
    assert.equal(G.tourList().length, 0);
    for (const k of Object.keys(WILD)) D.friends[k] = 1;
    assert.equal(G.tourMax(), 3);
});
test('carte : le journal d’Odile, les histoires, les cartes postales et les sacs', () => {
    const { D, land } = fresh();
    G.mapGo();
    const p = G.pageAt(land);
    D.trip.steps = 99;
    at(G.mapNear(p).find(n => land.t[n] !== 'W'));
    assert.equal(G.mapStep(p).page.region, 'banquise');
    assert.equal(G.pageAt(land), -1);
    G.mapBack();
    const steps = G.startSteps();
    state.blanche.more.pages = Object.keys(JOURNAL);
    assert.equal(G.startSteps(), steps + CARTE.pages);
    assert.equal(G.taleStepTake(), null);
    for (const e of EVENTS) G.taleSeen(e.id, 0);
    for (const s of TALE_STEPS) assert.ok(G.taleStepTake().coins > 0 && s);
    assert.equal(G.taleStepTake(), null);
    assert.ok(!G.postSend('odette'));
    D.atlas = [{ seed: 'val', k: NEW_WEEK + 9, seen: [1], name: 'Val', id: 'chene', stars: 1 }];
    assert.ok(G.postSend('odette') && !G.postSend('odette'));
    D.day = '';
    for (const id of ['bread', 'juice', 'ratatouille']) G.bagAdd(id);
    assert.ok(G.bagKeep(0));
    D.bag = [];
    assert.equal(G.bagLoad(0), 0);
    assert.deepEqual(D.bag, ['bread', 'juice', 'ratatouille']);
    state.inventory.bread = 0;
    assert.equal(G.bagLoad(0), 0);
    assert.equal(G.foodKind(D.bag[0]), 'pain');
});
test('carte : tout reste d’une semaine à l’autre et après un prestige', () => {
    const { D } = fresh();
    G.gearBuy('bottes');
    state.blanche.more.relics.val = 3;
    clock.t += 7 * DAY;
    assert.equal(G.gearLvl('bottes'), 1);
    state.level = 100;
    state.stats.earnedRun = 1e9;
    assert.ok(G.doPrestige());
    assert.equal(G.gearLvl('bottes'), 1);
    assert.equal(G.relicParts('val'), 3);
    assert.ok(D && Object.keys(WONDERS).length === 24 && BLANCHE.N === 9);
    assert.ok(writeSave());
});
