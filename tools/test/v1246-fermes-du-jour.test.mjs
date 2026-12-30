// 1.246 : la ferme d'un jour : durées longues, trois parties à la fois, fermes du jour et cadeaux.
import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { state, setStore } from '../../src/core/state.js';
import { setClock } from '../../src/core/clock.js';
import * as G from '../../src/systems/index.js';
import * as J from '../../src/data/jour.js';
import { RARE } from '../../src/data/commerce.js';
import { todoList } from '../../src/ui/todo.js';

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
    return m;
};
const OLD = [
    ['VVJN-MVRQ-RNU6-SE24', 8, 'Deux plateaux : confitures fraise-rhubarbe et fraises', 'star@218'],
    ['2Q7M-5WNF-KJD3-JL4E', 470, 'Belle qualité', 'thieves@166'],
    ['QHTN-T4JB-VY2J-ZPEF', 7, 'Deux plateaux : cabas en chanvre et pastèques', 'wings@444'],
    ['ZVQ7-7VFT-MPXT-P85A', 9, 'La chaîne', 'star@358'],
    ['4QZS-PCB6-9BXL-XAGA', 2220, 'Fortune', 'strike@650'],
    ['6L9F-L8VZ-WSBY-4TU2', 8, 'Le plus de fougasses aux échalotes', 'strike@314'],
    ['22XA-FHYD-55PM-ZTMB', 1539, 'La course : 4 vins de table', 'broken@640'],
    ['MJS8-LSUE-9X2M-YM9N', 12, 'Le bingo', 'chest@600'],
    ['TSFX-XCC8-FQ7C-MLPG', 40, 'Variété', 'craze@4035'],
    ['BW5G-6GAQ-CKKP-A4VD', 90138, 'Fortune', 'strike@4992'],
    ['94H8-HCWG-3QRV-GG8M', 4258, 'Fortune', 'strike@4932'],
    ['JSLD-Z6JC-GGZK-ZKJA', 49, 'Deux plateaux : haricots verts en bocal et carottes', 'broken@2075'],
];
const LONG = J.JOUR_DURATIONS.filter(d => d.turns);

test('les codes de la 1.245 donnent toujours la même ferme', () => {
    // relevés avec la 1.245 publiée
    for (const [code, robot, title, event] of OLD) {
        const x = G.jourFromCode(code);
        assert.equal(x.robot, robot, code);
        assert.equal(G.jourTitle(x.cfg), title);
        assert.equal(`${x.cfg.event}@${x.cfg.eventAt}`, event);
        assert.equal(x.cfg.events, undefined);
    }
});

test('les durées longues : jouables, plusieurs événements, une contrainte par jour', () => {
    const rnd = seeded(31);
    for (const d of LONG)
        for (let k = 0; k < 18; k++) {
            const x = G.jourRandom(d.id, 1 + (k % 3), rnd);
            assert.ok(x && x.robot > 0, d.id);
            const c = x.cfg;
            assert.ok(c.events.length >= 1 && c.events.length <= d.events);
            assert.equal(new Set(c.events.map(e => e.id)).size, c.events.length);
            c.events.forEach((e, i) => assert.ok(e.at < d.sec && (!i || e.at > c.events[i - 1].at)));
            assert.equal(!!c.daily, !!d.days);
            if (c.daily)
                for (const id of c.daily) {
                    assert.ok(!c.rules.includes(id));
                    assert.equal(G.jourWhyNot({ ...c, rules: [...c.rules, id] }), null);
                }
            assert.deepEqual(G.jourFromCode(x.code).cfg, c);
        }
});

test('avancer à grands pas donne presque la même partie que seconde par seconde', () => {
    const { cfg } = G.jourRandom('h8', 1, seeded(4));
    const play = dt => {
        const R = G.newJour({
            ...cfg,
            goal: 'most',
            terrain: 'glass',
            weather: 'cloud',
            rules: [],
            events: [{ id: 'star', at: 9e9 }],
            event: 'star',
            eventAt: 9e9,
            start: 'mystery',
        });
        Object.assign(R, { mystery: 0, sel: 'wheat', money: 1e6 });
        R.machs = [{ type: 'bakery', q: ['bread', 'bread', 'bread', 'bread'], prog: 0, out: {}, broken: false }];
        G.jourSowAll(R);
        for (let t = 0; t < 1200; t += dt) G.jourStep(R, dt);
        return R;
    };
    const a = play(1),
        b = play(60);
    assert.equal(a.t, b.t);
    assert.ok(b.plots.every(p => p.ready));
    assert.deepEqual(a.machs[0].out, { bread: 4 });
    assert.deepEqual(b.machs[0], a.machs[0]);
});

test('la contrainte du jour change à minuit de la partie', () => {
    const { cfg } = G.jourRandom('d3', 1, seeded(6));
    const R = G.newJour({ ...cfg, rules: [], daily: ['tax', 'rise', 'crows'] });
    const seen = [];
    while (!R.done) {
        const now = ['tax', 'rise', 'crows'].filter(id => G.jourHas(R, id));
        assert.equal(now.length, 1);
        if (seen.at(-1) !== now[0]) seen.push(now[0]);
        G.jourStep(R, 600);
    }
    assert.deepEqual(seen, ['tax', 'rise', 'crows']);
});

test('les événements se suivent, chacun à son heure', () => {
    const { cfg } = G.jourRandom('h24', 1, seeded(8));
    const R = G.newJour({
        ...cfg,
        terrain: 'field',
        rules: [],
        event: 'strike',
        eventAt: 100,
        events: [
            { id: 'strike', at: 100 },
            { id: 'wings', at: 40000 },
            { id: 'chest', at: 70000 },
        ],
    });
    const got = [];
    while (!R.done) {
        G.jourStep(R, 10);
        if (R.ev.seen && got.at(-1) !== R.ev.id) got.push(R.ev.id);
    }
    assert.deepEqual(got, ['strike', 'wings', 'chest']);
});

test('une courte, une longue et une grande tournent ensemble', () => {
    const m = fresh();
    const go = d => G.jourStart(G.jourRandom(d, 1, seeded(d.length + 40)));
    go('d3');
    go('h8');
    go('m10');
    assert.deepEqual(G.jourPlays(), ['short', 'long', 'week']);
    assert.equal(G.jourCur(), 'short');
    assert.equal(G.jourBusy({ dur: 'h24' }), true);
    T += 3600e3;
    G.jourSync(false);
    assert.equal(G.jourPlay('short').R.t, 0, 'la courte attend');
    assert.equal(G.jourPlay('long').R.t, 3600);
    assert.equal(G.jourPlay('week').R.t, 3600);
    G.jourWrite();
    G.jourForget();
    assert.equal(G.jourPlay('long').R.t, 3600, 'relues après un rechargement');
    assert.ok(m.meuhJour && m.meuhJourL && m.meuhJourS);
    G.jourQuit('short');
    assert.equal(m.meuhJour, undefined);
    assert.ok(m.meuhJourL);
    // la longue finit pendant l'absence : elle s'annonce sans qu'on l'ouvre
    assert.equal(G.jourEnded().length, 0);
    T += 8 * 3600e3;
    assert.deepEqual(G.jourEnded(), ['long']);
    assert.ok(todoList().some(t => t.go === 'sheet:jour'));
    assert.equal(G.jourSub().text, 'Partie finie');
    G.jourSync(false);
    assert.ok(G.jourPlay('long').R.done);
    G.jourPlay('long').seen = true;
    assert.equal(G.jourEnded().length, 0);
    assert.equal(G.jourSub().slot, 'week');
});

test('sept jours d’absence se rattrapent vite', () => {
    fresh();
    // un départ au choix attend une réponse : on en prend un autre
    let x;
    for (let k = 3; !x || x.cfg.start === 'choice'; k++) x = G.jourRandom('d7', 3, seeded(k));
    G.jourStart(x);
    T += 8 * 864e5;
    const t0 = performance.now();
    G.jourSync(false);
    assert.ok(G.jourPlay('week').R.done);
    assert.ok(performance.now() - t0 < 1500);
});

test('les fermes du jour : les mêmes toute la journée, une autre le lendemain', () => {
    fresh();
    const day = () => J.JOUR.today.map(t => G.jourToday(t.id));
    const a = day();
    a.forEach((x, k) => {
        assert.ok(J.JOUR.today[k].durs.includes(x.cfg.dur));
        assert.equal(G.jourFromCode(x.code).robot, x.robot);
    });
    T += 3600e3;
    assert.deepEqual(
        day().map(x => x.code),
        a.map(x => x.code),
    );
    T += 864e5;
    const b = day();
    for (const k of [0, 1, 2]) assert.notEqual(b[k].code, a[k].code);
    assert.equal(b[3].code, a[3].code, 'la grande dure la semaine');
    T += 7 * 864e5;
    assert.notEqual(day()[3].code, a[3].code);
});

test('soixante jours de fermes du jour, toutes jouables', () => {
    fresh();
    const from = T;
    for (let k = 0; k < 60; k++, T += 864e5) for (const t of J.JOUR.today) assert.ok(G.jourToday(t.id).robot > 0);
    T = from;
});

test('le cadeau vient une seule fois, avec la première médaille', () => {
    fresh();
    G.ensureJour().rank = 99; // les rangs et le mois ont leurs propres cadeaux
    G.jourMonth();
    G.ensureJour().month.step = 99;
    const rare = () => RARE.reduce((a, id) => a + (state.inventory[id] || 0), 0),
        decos = () => Object.values(state.decorInv).reduce((a, b) => a + b, 0);
    const end = (kind, medal) => {
        const x = G.jourToday(kind),
            p = G.jourStart({ ...x, day: x.day, cfg: { ...x.cfg, start: 'poor', goal: 'most', prod: 'wheat', list: ['wheat'], rules: [], asks: [] }, robot: 100 });
        p.R.made = { wheat: [0, 40, 70, 100][medal] };
        p.R.t = p.R.dur - 1;
        T += 1000;
        G.jourSync(true);
        assert.ok(p.R.done);
        return p;
    };
    for (const t of J.JOUR.today) {
        const n = rare(),
            d = decos();
        assert.equal(end(t.id, 0).gift, undefined);
        assert.equal(rare(), n);
        const p = end(t.id, 1);
        assert.equal(rare(), n + t.gift);
        assert.equal(decos(), d + (t.deco ? 1 : 0));
        assert.ok(p.gift.every(g => g.n > 0 && g.name));
        assert.equal(end(t.id, 1).gift, undefined, 'pas deux fois');
        assert.equal(rare(), n + t.gift);
        // l'or donne la différence, une seule fois lui aussi
        end(t.id, 3);
        assert.equal(rare(), n + G.jourGiftSize(t, 3));
        assert.equal(end(t.id, 3).gift, undefined);
        assert.equal(rare(), n + G.jourGiftSize(t, 3));
        assert.equal(G.jourDayMedal(G.jourTodayKey(t.id)), 3);
    }
    assert.equal(state.jour.gifts, J.JOUR.today.length);
    // une ferme tirée au hasard ne donne rien, un code du jour rejoué si
    const n = rare(),
        x = G.jourRandom('m5', 1, seeded(2));
    assert.equal(G.jourStart(x).day, null);
    assert.equal(G.jourStart(G.jourFromCode(G.jourToday('short').code)).day, G.jourTodayKey('short'));
    assert.equal(rare(), n);
});
