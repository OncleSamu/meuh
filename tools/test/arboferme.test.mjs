// 1.298 : la ferme de l'arboriculteur : le vieil arbre, la forme des arbres, la cidrerie et les plants à livrer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, setState, newState, fromSave, serializeState, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { AGES, ARBO, CIDRE_FRUITS, CUVEES, CUVEE_TIERS, ENVIES, FERMENTS, FORMES, MAUX, GESTES } from '../../src/data/arboferme.js';
import { now, setClock } from '../../src/core/clock.js';
import { SPR } from '../../src/art/index.js';
import { vieilArbreScene } from '../../src/art/verger/arboferme.js';
import { memStore } from './helpers.mjs';

let decale = 0;
setClock(() => Date.now() + decale);
const ferme = (id, lvl) => {
    setStore(memStore());
    setState(newState());
    G.poserFerme();
    G.loadGame();
    G.choisirFerme(id);
    state.level = lvl;
    state.money = 1e9;
    G.ensureOrchard();
    return state;
};
const arbre = (id, plus = {}) => ({ id, age: 1e9, drops: 60, ground: 0, prog: 0, gq: 0, ...plus });
const saute = ms => (decale += ms);
test.afterEach(() => {
    decale = 0;
    setState(newState());
    G.poserFerme();
});

test('ailleurs, rien de tout cela n’existe et le verger va à sa vitesse', () => {
    for (const id of [null, 'vigneron']) {
        ferme(id, 100);
        for (const f of ['formeOpen', 'arbreOpen', 'cidreOpen', 'cidreClientsOpen', 'plantsOpen', 'coupeOpen', 'gardeOpen']) assert.equal(!!G[f](), false, f);
        assert.equal(G.arbreRate(), 1);
        assert.equal(G.formeOf(arbre('apple', { fo: 'gobelet' })), null);
        assert.equal(G.tonneauxPrets() + G.clientsPrets() + G.plantsPrets(), 0);
        assert.equal(state.arbo, null);
        assert.ok(!G.unlocksAt(40).some(u => /cidrerie/.test(u.name)));
    }
});

test('le vieil arbre traverse ses dix âges, un soin par jour', () => {
    ferme('arbo', 100);
    let jours = 0;
    for (const N of AGES.slice(1)) {
        assert.equal(G.grandirArbre(), false);
        while (G.arbo().arbre.pts < N.soins) {
            for (const g of Object.values(GESTES)) for (const k in g.cost || {}) state.inventory[k] = 50;
            assert.ok(G.soignerArbre(G.arbreMal()[0]));
            assert.equal(G.soignerArbre('arroser'), false, 'un seul soin par jour');
            saute(86400000);
            jours++;
        }
        for (const [id, n] of Object.entries(N.need)) {
            state.inventory[id] = n;
            assert.ok(G.donnerArbre(id));
        }
        assert.ok(G.arbrePret());
        assert.ok(G.grandirArbre());
    }
    assert.equal(G.arbreAge(), AGES.length - 1);
    assert.equal(G.arbreRate(), 1.25);
    assert.ok(jours > 50 && jours < 90, `${jours} jours`);
    assert.equal(G.prendreCadeau(), false);
    saute(8 * 86400000);
    assert.ok(G.prendreCadeau());
    // il survit à la sauvegarde
    const s = fromSave(JSON.parse(serializeState(state)));
    assert.equal(s.arbo.arbre.age, AGES.length - 1);
});

test('un âge ne vient pas avant son niveau, et le mauvais geste compte pour un', () => {
    ferme('arbo', 6);
    state.inventory.wood = 100;
    assert.equal(G.donnerArbre('wood'), false);
    state.inventory.fertilizer = state.inventory.resin = 9;
    assert.ok(G.soignerArbre(Object.keys(GESTES).find(g => g !== G.arbreMal()[0])));
    assert.equal(G.arbo().arbre.pts, 1);
    for (const [g] of MAUX) assert.ok(GESTES[g]);
});

test('ce que demande le vieil arbre pousse dans cette ferme à temps', () => {
    ferme('arbo', 1);
    for (const N of AGES.slice(1))
        for (const id of Object.keys(N.need)) {
            assert.ok(ITEMS[id], id);
            assert.ok(!G.produitHors(id), id);
            assert.ok((ITEMS[id].reqLvl || 1) <= N.lvl, `${id} arrive au niveau ${ITEMS[id].reqLvl}, pour l’âge du niveau ${N.lvl}`);
        }
});

test('la forme : un seul choix, la première offerte, et ses effets', () => {
    ferme('arbo', 20);
    const sl = state.orchard.slots[0];
    sl.open = true;
    sl.tree = arbre('apple');
    const vie = G.lifeMax(sl.tree);
    assert.ok(G.donnerForme(0, 'pleinvent'));
    assert.ok(G.lifeMax(sl.tree) > vie * 1.2);
    state.inventory.resin = 0;
    assert.equal(G.donnerForme(0, 'gobelet'), false);
    state.inventory.resin = 2;
    sl.tree.drops = Math.ceil(vie) + 1;
    assert.equal(G.donnerForme(0, 'gobelet'), false, 'trop vieux pour changer');
    sl.tree.drops = 60;
    assert.ok(G.donnerForme(0, 'gobelet'));
    assert.equal(state.inventory.resin, 0);
    sl.tree = arbre('grape');
    assert.equal(G.donnerForme(0, 'gobelet'), false, 'une treille ne se conduit pas');
    for (const f in FORMES) for (const st of [0, 1, 2, 3, 4]) assert.match(SPR.plant(`apple+pear-@${f}`, st), /<svg/);
    for (let a = 0; a < AGES.length; a++) for (const s of ['printemps', 'ete', 'automne', 'hiver']) assert.doesNotMatch(vieilArbreScene(a, s), /NaN|undefined/);
});

test('la cidrerie : presser, tirer, trouver chaque cuvée', () => {
    ferme('arbo', 100);
    const C = G.arbo().cidre;
    for (const c of CUVEES) {
        const l = Object.entries(c.mix).flatMap(([id, n]) => Array(n).fill(id));
        assert.equal(l.length, 4, c.id);
        assert.ok(l.filter(id => CIDRE_FRUITS[id].base).length >= 2, c.id);
        for (const id of l) state.inventory[id] = 40;
        l.forEach((id, i) => G.choisirCaisse(i, id));
        G.choisirFerment(c.ferm);
        assert.equal(G.cidreBloque(), '', c.id);
        const avant = state.inventory[l[0]];
        assert.ok(G.presser());
        assert.equal(state.inventory[l[0]], avant - 10 * c.mix[l[0]]);
        assert.equal(G.tirer(0), false, 'pas encore prêt');
        saute(FERMENTS[c.ferm].time * 1000 + 1);
        assert.ok(G.tirer(0));
        assert.ok(C.found[c.id], c.id);
    }
    assert.equal(G.cuveesTrouvees(), CUVEES.length);
    for (let i = 0; i < CUVEE_TIERS.length; i++) assert.ok(G.claimCuvees());
    assert.equal(G.claimCuvees(), false);
    // chaque envie des clients a au moins une cuvée qui lui va
    for (const e of ENVIES) assert.ok(G.cidreStock().some(([, s]) => G.convient(s, e.id)), e.id);
});

test('le prix baisse quand on vend beaucoup, remonte, et reste au-dessus de celui des fruits', () => {
    ferme('arbo', 45);
    state.inventory.apple = 40;
    for (let i = 0; i < 4; i++) G.choisirCaisse(i, 'apple');
    G.choisirFerment('brut');
    G.presser();
    saute(4e7);
    G.tirer(0);
    const [k, s] = G.cidreStock()[0],
        p = G.cidrePrix(s);
    assert.ok(p * 12 > ITEMS.apple.sell * 40);
    assert.ok(G.vendreCidre(k, 6) > 0);
    assert.ok(G.cidrePrix(s) < p);
    saute(20 * 86400000);
    assert.equal(G.cidrePrix(s), p);
});

test('les plus beaux fruits font un meilleur cidre', () => {
    const note = best => {
        ferme('arbo', 45);
        state.inventory.apple = 80;
        state.quality.apple = { s: 0, g: 40, p: 0, d: 0 };
        for (let i = 0; i < 4; i++) G.choisirCaisse(i, 'apple');
        G.choisirFerment('brut');
        if (best) G.basculerBeaux();
        G.presser();
        return [G.arbo().cidre.barrels[0].score, state.quality.apple.g];
    };
    const [a, ga] = note(false),
        [b, gb] = note(true);
    assert.ok(b > a);
    assert.equal(ga, 40);
    assert.equal(gb, 0);
});

test('les clients, la garde et la coupe', () => {
    ferme('arbo', 80);
    const C = G.arbo().cidre;
    C.stock.x = { crates: ['pear', 'pear', 'apple', 'quince'], ferm: 'brut', cuvee: null, score: 0.99, value: 400, n: 60, sold: 0, at: 0 };
    C.orders = [{ envie: 'poire', who: 'rose', n: 3 }];
    const m = state.money;
    assert.ok(G.servirClient(0));
    assert.equal(state.money - m, 2100);
    assert.ok(C.next > now());
    saute(9e6);
    G.ensureClients();
    assert.ok(C.orders.length >= 1);
    saute(9e7);
    assert.equal(G.ensureClients().length, 3);
    assert.ok(G.garder('x'));
    assert.equal(G.gardesMures(), 0);
    saute(7 * 86400000);
    assert.equal(G.gardesMures(), 1);
    assert.equal(G.vendreGarde(0), Math.round((400 * 1.6 * 18) / 5) * 5);
    assert.equal(G.concourir('x'), 1);
    assert.equal(G.concourir('x'), false, 'une fois par saison');
    state.day += 12;
    assert.ok(G.coupePrete());
});

test('les plants à livrer prennent une bouture simple, la moins mûre qui convient', () => {
    ferme('arbo', ARBO.plants);
    const P = G.arbo().plants;
    P.list = [{ id: 'apple', mat: 20, who: 'rose', pay: 1000 }];
    P.done = 9;
    state.orchard.cuttings = [{ id: 'apple', mat: 33 }, { id: 'apple', mat: 25, g: 'gold' }, { id: 'apple', mat: 21 }, { id: 'apple', mat: 16 }];
    assert.equal(G.pourPlant(P.list[0]), 2);
    assert.ok(G.livrerPlant(0));
    assert.equal(state.orchard.cuttings.length, 3);
    assert.equal(P.done, 10);
    saute(4e7);
    assert.equal(G.ensurePlants().length, 3);
    assert.equal(new Set(P.list.map(x => x.id)).size, 3);
});
