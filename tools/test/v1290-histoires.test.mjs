// 1.290 : les fermes à histoire, la ferme à l'envers et l'atelier.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/systems/index.js';
import { state } from '../../src/core/state.js';
import { HISTOIRES, HIST_GIFT } from '../../src/data/histoires.js';
import { ENVERS } from '../../src/data/envers.js';
import { DECOS } from '../../src/data/farm.js';
import { JOUR_SOURCE } from '../../src/data/jour.js';
import { SPR } from '../../src/art/index.js';

const ALL = [...HISTOIRES, ...ENVERS];
// un choix au hasard, toujours le même d'un essai à l'autre
const dice = q => list => list[Math.floor(((q = (q * 48271) % 2147483647) / 2147483647) * list.length)];

test('chaque histoire est complète : dessins, produits, choix et fins', () => {
    for (const h of ALL) {
        assert.ok(DECOS[h.deco], `${h.id} : souvenir`);
        assert.ok(SPR.ui(h.deco).includes('<svg') && SPR.cover(h.id) !== SPR.cover('ami'), `${h.id} : dessins`);
        const said = new Set(h.ch.flatMap(c => (c.then ? c.then.opts.map(o => o.id) : [])));
        for (const c of h.ch) {
            for (const id of Object.keys(c.ask || {})) assert.ok(JOUR_SOURCE[id], `${h.id} : ${id}`);
            for (const f of [c.when, c.not].filter(Boolean)) assert.ok(said.has(f), `${h.id} : ${f}`);
        }
        for (const e of h.ends) for (const f of [...(e.has || []), ...(e.not || [])]) assert.ok(said.has(f), `${h.id} : fin ${e.id}, ${f}`);
        const last = h.ends.at(-1);
        assert.ok(!last.has && !last.ok && !last.keep && !last.kept, `${h.id} : la dernière fin est sans condition`);
    }
});

test('toutes les histoires se gagnent, et arrivent toujours à une fin', () => {
    for (const h of ALL) {
        let best = 0;
        for (let k = 1; k <= 6; k++) {
            const r = G.histRobot(h, { turn: [8, 12, 60][k % 3], seed: k, pick: dice(k * 977) });
            assert.ok(r.R.done && h.ends.some(e => e.id === r.end), `${h.id} : ${r.end}`);
            best = Math.max(best, r.ok / r.times.length);
        }
        assert.equal(best, 1, `${h.id} : tous les chapitres tenus au moins une fois`);
    }
});

test('le temps s’arrête pendant une scène, et le choix change la suite', () => {
    const R = G.histBegin(G.histTale('orage'), false, 3);
    assert.equal(G.histScene(R).k, 'open');
    assert.ok(G.jourHeld(R));
    G.histGo(R);
    assert.ok(!G.jourHeld(R));
    R.stock.wheat = 500;
    G.histGive(R);
    assert.equal(G.histScene(R).res, 'win');
    assert.equal(G.histGo(R), false, 'il faut choisir');
    G.histChoose(R, 'prevenir');
    assert.equal(R.hist.due - R.hist.from, 150);
    G.histGo(R);
    G.jourStep(R, 1);
    while (!G.histScene(R)) G.jourStep(R, 1);
    assert.equal(G.histScene(R).res, 'lose');
});

test('à l’envers : vendre, payer, et la saisie quand l’heure est passée', () => {
    const R = G.histBegin(G.histTale('tilleuls'), false, 3);
    G.histGo(R);
    assert.equal(G.histKept(R), 1);
    const money = R.money,
        plots = R.plots.length;
    assert.ok(G.histSell(R, 'row'));
    assert.equal(R.plots.length, plots - 6);
    assert.equal(R.money, money + 260);
    assert.ok(G.histKept(R) < 1);
    while (!G.histScene(R)) G.jourStep(R, 1);
    const s = G.histScene(R);
    assert.equal(s.res, 'lose');
    assert.ok(s.took.length > 0);
    assert.ok(R.plots.length >= 6, 'il reste toujours une rangée');
});

test('la première fin laisse un souvenir, et de quoi démarrer à une ferme neuve', () => {
    state.level = 1;
    state.hist = null;
    const had = state.money,
        wheat = state.seeds.wheat || 0;
    const h = G.histTale('orage');
    const p = G.histStart(h);
    p.R = G.histRobot(h, { turn: 10 }).R;
    delete p.R.hist.tale;
    G.jourGo('hist');
    G.jourSettle();
    assert.equal(state.decorInv[h.deco], 1);
    assert.equal(state.money, had + HIST_GIFT.coins);
    assert.equal(state.seeds.wheat, wheat + HIST_GIFT.seeds);
    assert.equal(G.histSeen('orage').length, 1);
    G.jourSettle();
    assert.equal(state.decorInv[h.deco], 1, 'une seule fois');
    assert.ok(!G.jourPlays().includes('hist'), 'à part de la Ferme d’un jour');
    G.jourQuit('hist');
});

test('l’atelier : un code aller et retour, abîmé ou malveillant', () => {
    const d = Object.assign(G.histDraft(), { name: 'Le four « à » Mémé', beasts: ['chicken'], machs: ['mill', 'bakery'], good: 'Bravo.' });
    d.ch = [
        { say: 'Du pain !', sec: 240, ask: { bread: 4, egg: 2 }, coins: 0 },
        { say: '', sec: 300, ask: {}, coins: 200 },
    ];
    const code = G.histEncode(d, 'La ferme test');
    const x = G.histDecode(`Tiens : ${G.histLink(code)} !`);
    assert.equal(x.by, 'La ferme test');
    assert.deepEqual(x.draft, G.histClean(d));
    assert.ok(G.histTry(d).ok);
    assert.equal(G.histDecode(code.replace('MH1.W', 'MH1.X')), null);
    assert.equal(G.histDecode('bonjour'), null);
    const dirty = G.histClean({
        name: 'x'.repeat(900),
        who: '__proto__',
        land: '<b>',
        ch: [{ ask: { constructor: 4, wheat: 9999, carrot: 8 }, sec: -5 }],
        beasts: ['dragon'],
        money: 1e9,
        rules: 'crows',
    });
    assert.equal(dirty.name.length, G.ECRIT.text.name);
    assert.deepEqual(dirty.ch[0].ask, { carrot: 8 });
    assert.deepEqual([dirty.who, dirty.money, dirty.beasts.length, dirty.rules.length], [G.ECRIT_WHO[0], 150, 0, 0]);
});

test('l’atelier dit quel chapitre ne se finit pas', () => {
    const d = Object.assign(G.histDraft(), { name: 'Trop vite' });
    d.ch = [
        { say: '', sec: 180, ask: { wheat: 12 }, coins: 0 },
        { say: '', sec: 120, ask: { onion: 80, corn: 80 }, coins: 0 },
    ];
    assert.deepEqual(G.histTry(d), { ok: false, stuck: 1 });
    assert.match(G.histMissing({ ...G.histClean(d), name: '' }), /nom/);
    assert.match(G.histMissing(G.histClean({ ...d, ch: [{ sec: 180, ask: { egg: 2 } }] })), /n’en produit pas/);
});
