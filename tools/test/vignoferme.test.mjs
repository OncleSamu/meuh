// La ferme du vigneron : le millésime, les visites de cave, le foudre du siècle, le classement et l'appellation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, setState, newState, fromSave, serializeState, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { VILLAGERS } from '../../src/data/village.js';
import { WINE_FAMILY_BY_ID, WINE_FAMILIES, HARVEST_STAGES, WINE_METHODS, WINE_VESSELS } from '../../src/data/domwine.js';
import { VIGNO_TEMPS, VIGNO_TRAITS, VIGNO_COUCHES, VIGNO_COUCHE, VIGNO_ENVIES, VIGNO_VISITES, VIGNO_MAISONS, VIGNO_LIVRE } from '../../src/data/vignoferme.js';
import { vignoFoudreScene, vignoTempsScene } from '../../src/art/verger/vignoferme.js';
import { SPR } from '../../src/art/index.js';
import { setClock } from '../../src/core/clock.js';
import { memStore } from './helpers.mjs';

let decale = 0;
const JOUR = 86400000;
setClock(() => Date.UTC(2026, 9, 19, 12) + decale);
const ferme = (id, lvl) => {
    setStore(memStore());
    setState(newState());
    G.poserFerme();
    G.loadGame();
    G.choisirFerme(id);
    state.level = lvl;
    state.money = 1e9;
    G.ensureDomWine();
    return state;
};
// une bouteille au caveau, par le vrai chemin : raisins, cuve, mise en bouteille
function vin(patch = {}, n = 4) {
    const D = G.ensureDomWine();
    D.plots.calcaire.unlocked = true;
    D.grapes.calcaire = 99;
    D.lots = {};
    for (const k of ['argile', 'galets', 'altitude', 'volcan']) (D.plots[k].unlocked = true), (D.grapes[k] = 99);
    D.vats = D.vats.map(() => null);
    G.setDomWineDraft({ family: 'red', blend: [{ src: 't:calcaire', pct: 100 }], harvest: 'maturite', touch: null, name: '', ...patch });
    assert.ok(G.startDomWineVat());
    const id = D.vats[0].cid;
    D.vats[0].endAt = 0;
    G.collectDomWineVat(0);
    D.q[id] = [n, 0, 0, 0, 0];
    D.stock[id] = n;
    return D.creations[id];
}
const baptise = marques => {
    G.vigno().jours = [...marques];
    assert.ok(G.vignoBaptiser());
};
const grand = t => baptise(Array(5).fill(t));
test.afterEach(() => {
    decale = 0;
    setState(newState());
    G.poserFerme();
});

test('ailleurs, rien de tout cela n’existe et le vin garde son prix', () => {
    for (const id of [null, 'arbo']) {
        ferme(id, 100);
        for (const f of ['vignoMilOpen', 'vignoVisitesOpen', 'vignoFoudreOpen', 'vignoRangOpen', 'vignoAocOpen', 'vignoAttend', 'vignoBapteme', 'vignoCouchePrete', 'vignoSieclePret', 'vignoRangPret', 'vignoLivrePret', 'vignoGrandePrete']) assert.equal(!!G[f](), false, f);
        assert.equal(G.vignoMult({ family: 'red' }), 1);
        assert.equal(G.vignoAnnee(), null);
        assert.equal(state.vigno, null);
        assert.ok(!G.unlocksAt(50).some(u => /foudre du siècle/.test(u.name)));
    }
});

test('un geste par jour, cinq jours, puis le baptême', () => {
    ferme('vigneron', 6);
    state.inventory.wood = state.inventory.plank = 50;
    for (let d = 0; d < 5; d++) {
        assert.ok(G.vignoAttend());
        assert.equal(G.vignoBaptiser(), false);
        assert.ok(G.vignoGeste(0));
        assert.equal(G.vignoGeste(1), false, 'un seul geste par jour');
        decale += JOUR;
    }
    assert.equal(G.vignoAttend(), false);
    assert.equal(G.vignoGeste(0), false);
    const avant = state.money;
    assert.ok(G.vignoBaptiser());
    assert.ok(state.money > avant);
    assert.equal(G.vignoMil().n, 1);
    const s = fromSave(JSON.parse(serializeState(state)));
    assert.equal(s.vigno.mils.length, 1);
});

test('le temps change chaque jour, et chaque caractère reste à portée', () => {
    const vus = new Set();
    const suite = { soleil: 0, fruit: 0, frais: 0 };
    for (let d = 20000; d < 20365; d++) {
        const T = G.vignoTemps(d);
        assert.notEqual(T.id, G.vignoTemps(d + 1).id);
        vus.add(T.id);
        for (const g of T.gestes) suite[g.trait]++;
    }
    assert.equal(vus.size, VIGNO_TEMPS.length);
    for (const t in suite) assert.ok(suite[t] > 150, `${t} : ${suite[t]} jours sur 365`);
    for (const T of VIGNO_TEMPS) {
        assert.equal(new Set(T.gestes.map(g => g.trait)).size, 2);
        assert.ok(T.gestes.some(g => !g.cost), `${T.id} : un geste gratuit`);
        for (const g of T.gestes) for (const k in g.cost || {}) assert.ok(ITEMS[k]);
        assert.ok(!/NaN|undefined/.test(vignoTempsScene(T.id, 5)));
    }
});

test('le millésime change le prix des vins mis en cuve ensuite, et deux millésimes ne se mêlent pas', () => {
    ferme('vigneron', 60);
    const v0 = vin({ name: 'Essai' });
    assert.equal(v0.mil, undefined);
    grand('soleil');
    assert.deepEqual(G.vintageWeather().fav, ['red', 'mutated']);
    const v1 = vin({ name: 'Essai' });
    assert.notEqual(v1.id, v0.id);
    assert.equal(v1.mil.n, 1);
    baptise(['soleil', 'soleil', 'frais', 'frais', 'fruit']);
    const v2 = vin({ name: 'Essai' });
    assert.notEqual(v2.id, v1.id);
    assert.ok(v1.unitPrice > v2.unitPrice);
    assert.equal(G.vignoMil().fav.length, 6);
    // une cuve en boucle prend le millésime du moment
    const D = G.ensureDomWine();
    D.vats[0] = { cid: v1.id, startedAt: 0, endAt: 1, dur: 1, q: 0, cared: false, loop: true };
    G.domWineTick();
    assert.equal(D.creations[D.vats[0].cid].mil.n, 2);
});

test('une visite : l’ordre, l’envie, la variété, et le livre d’or', () => {
    ferme('vigneron', 90);
    grand('frais');
    const a = vin({ family: 'rose' }),
        b = vin({ family: 'red', method: 'maceration', vessel: 'oak' }),
        c = vin({ family: 'champagne' });
    a.axes = { body: 1, fruit: 4, fresh: 4, oak: 1 };
    b.axes = { body: 5, fruit: 3, fresh: 2, oak: 4 };
    c.axes = { body: 2, fruit: 3, fresh: 4, oak: 2 };
    const l = G.vignoGroupes();
    assert.equal(l.length, 1);
    l[0].envie = 'robes';
    const id = String(l[0].id);
    assert.equal(G.vignoDeguster(id, [a.id, a.id, b.id]), null, 'trois cuvées différentes');
    const bien = G.vignoDeguster(id, [a.id, c.id, b.id]),
        mal = G.vignoDeguster(id, [b.id, c.id, a.id]);
    assert.equal(bien.coeurs, bien.max);
    assert.equal(mal.ordre, 0);
    assert.ok(bien.paie > mal.paie);
    const avant = state.money;
    assert.ok(G.vignoServir(id, [a.id, c.id, b.id]));
    assert.ok(state.money >= avant + bien.paie);
    assert.equal(G.domWineStock(a.id), 3);
    assert.equal(G.vigno().vis.livre, 5);
    assert.equal(G.vignoServir(id, [a.id, c.id, b.id]), false);
    decale += JOUR;
    assert.equal(G.vignoGroupes().length, VIGNO_VISITES.max);
    G.vigno().vis.livre = 1000;
    for (let i = 0; i < VIGNO_LIVRE.length; i++) assert.ok(G.vignoLivre());
    assert.equal(G.vignoLivre(), false);
    // la grande dégustation, une fois par semaine
    const d = vin({ family: 'sweet' }),
        e = vin({ family: 'mutated' });
    const cinq = [a, c, d, e, b].map(x => x.id);
    assert.ok(G.vignoGrandePrete());
    assert.ok(G.vignoServir('grande', cinq));
    assert.equal(G.vignoServir('grande', cinq), false);
    decale += 7 * JOUR;
    assert.ok(G.vignoGrandePrete());
});

test('chaque envie peut être comblée, et ses visiteurs existent', () => {
    const v = (family, o = {}) => ({ family, blend: [{ src: 't:argile', pct: 100 }], axes: { body: 3, fruit: 3, fresh: 3, oak: 3 }, classic: 'x', mil: { n: o.n || 1 } });
    const l = [v('rose'), v('white', { n: 2 }), v('champagne')];
    for (const e of VIGNO_ENVIES) assert.ok(G.vignoCombler(e.id, e.id === 'doux' ? [l[0], l[1], v('sweet')] : l), e.id);
    for (const w of VIGNO_VISITES.who) assert.ok(VILLAGERS[w], w);
});

test('le foudre du siècle : dix couches, puis la Cuvée du siècle', () => {
    ferme('vigneron', 100);
    const vieux = vin({}, 20);
    assert.equal(G.vignoVerser(vieux.id), false, 'sans millésime');
    VIGNO_COUCHES.forEach((N, k) => {
        k === 9 ? grand('soleil') : baptise(['soleil', 'soleil', 'soleil', 'frais', 'fruit']);
        const c = vin({}, 30);
        c.stars = 3;
        if (k === 9) {
            c.mil.force = 4;
            assert.equal(G.vignoVerser(c.id), false, 'il faut un Grand millésime');
            c.mil.force = 5;
        }
        assert.ok(G.vignoVerser(c.id), `couche ${k + 1}`);
        assert.equal(G.domWineStock(c.id), 30 - VIGNO_COUCHE);
        assert.equal(G.vignoVerser(c.id), false, 'jamais deux fois le même millésime');
    });
    assert.equal(G.vignoCouche(), null);
    assert.equal(G.vignoFoudreVal(), 0.25);
    assert.ok(G.vignoTirer());
    assert.equal(G.domWineStock('siecle'), 6);
    assert.equal(G.vignoTirer(), false);
    assert.equal(G.loadDomWineIntoDraft('siecle'), false, 'elle ne se refait pas au chai');
    decale += 7 * JOUR;
    assert.ok(G.vignoTirer());
    assert.ok(G.domWinePrice('siecle') > 9000);
    assert.ok(G.addToOenotheque('siecle'));
    assert.ok(!/NaN|undefined/.test(vignoFoudreScene(G.vigno().foudre.l)));
});

test('une couche ne vient pas avant son niveau', () => {
    ferme('vigneron', 52);
    baptise(['soleil', 'soleil', 'soleil', 'frais', 'fruit']);
    assert.ok(G.vignoVerser(vin({}, 12).id));
    baptise(['soleil', 'soleil', 'soleil', 'frais', 'fruit']);
    assert.equal(G.vignoVerser(vin({}, 12).id), false);
});

test('le classement se monte d’une place par jour, et la première place se défend chaque semaine', () => {
    ferme('vigneron', 100);
    const D = G.ensureDomWine();
    let jours = 0;
    while (G.vigno().rang.place > 1) {
        const M = G.vignoRival(),
            m = WINE_FAMILY_BY_ID[M.fam];
        grand(Object.keys(VIGNO_TRAITS).find(t => VIGNO_TRAITS[t].fams.includes(M.fam)));
        for (const p of Object.values(D.plots)) p.harvests = 40;
        const c = vin({ family: m.id, vessel: 'inox', blend: [{ src: 't:argile', pct: 60 }, { src: 't:altitude', pct: 40 }] });
        assert.ok(G.vignoNote(c).note < 71, 'un vin sans qualité ne suffit pas partout');
        Object.assign(c, { harmony: 100, cared: true, vessel: 'foudre' });
        D.q[c.id] = [0, 0, 4, 0, 0];
        c.classic = 'x';
        assert.ok(G.vignoNote(c).note >= M.note, `${M.name} : ${G.vignoNote(c).note}`);
        assert.ok(G.vignoConcourir(c.id).gagne);
        assert.equal(G.vignoConcourir(c.id), false, 'une bouteille par jour');
        decale += JOUR;
        jours++;
    }
    assert.equal(jours, VIGNO_MAISONS.length);
    decale += 7 * JOUR;
    assert.equal(G.vignoRangFait(), false);
    const faible = vin({ family: G.vignoRival().fam });
    faible.harmony = 40;
    assert.equal(G.vignoConcourir(faible.id).gagne, false);
    assert.equal(G.vigno().rang.place, 1, 'une défaite ne fait pas perdre la place');
});

test('l’appellation : plus la règle est stricte, plus le vin vaut cher', () => {
    ferme('vigneron', 80);
    const prix = () => G.previewDomWine({ ...G.ensureDomWine().draft, family: 'red', vessel: 'oak', blend: [{ src: 't:calcaire', pct: 100 }], harvest: 'maturite' }).unitPrice;
    const p0 = prix();
    assert.equal(G.vignoAocDeposer({}), false);
    assert.ok(G.vignoAocDeposer({ family: 'red' }));
    const p1 = prix();
    assert.equal(G.vignoAocDeposer({ family: 'white' }), false, 'une fois par semaine');
    decale += 7 * JOUR;
    assert.ok(G.vignoAocDeposer({ family: 'red', vessel: 'oak', terroir: 'calcaire', harvest: 'maturite' }));
    assert.ok(p0 < p1 && p1 < prix());
    decale += 7 * JOUR;
    assert.ok(G.vignoAocDeposer({ family: 'white', vessel: 'oak' }));
    assert.equal(prix(), p0);
});

test('les nouveautés sont annoncées, et leurs icônes existent', () => {
    ferme('vigneron', 1);
    for (const [l, re] of [[6, /millésime/], [40, /visites de cave/], [50, /foudre du siècle/], [62, /classement/], [72, /appellation/], [82, /grande dégustation/], [100, /Cuvée du siècle/]]) assert.ok(G.unlocksAt(l).some(u => re.test(u.name)), `niveau ${l}`);
    for (const id of ['vignoSoleil', 'vignoFruit', 'vignoFrais', 'vignoVerre', 'vignoFoudre', 'vignoSceau']) assert.match(SPR.ui(id), /<svg/);
});

test('chaque maison peut être battue par un vin que le chai sait vraiment faire', () => {
    ferme('vigneron', 100);
    const D = G.ensureDomWine();
    for (const p of Object.values(D.plots)) Object.assign(p, { unlocked: true, plantedAt: 1, harvests: 40 });
    D.q.essai = [0, 0, 1, 0, 0];
    D.stock.essai = 1;
    const T = Object.keys(D.plots),
        max = {};
    for (const f of WINE_FAMILIES)
        for (const a of T)
            for (const b of T.filter(x => x !== a))
                for (const h of HARVEST_STAGES)
                    for (const m of WINE_METHODS)
                        for (const v of WINE_VESSELS) {
                            const pv = G.previewDomWine({ ...D.draft, family: f.id, blend: [{ src: 't:' + a, pct: 60 }, { src: 't:' + b, pct: 40 }], harvest: h.id, method: m.id, vessel: v.id, toast: 'light', touch: null, bottle: f.defaultBottle });
                            const { note } = G.vignoNote({ ...pv, id: 'essai', cared: true, classic: pv.classic && pv.classic.id, mil: { force: 5, fav: [f.id] } });
                            max[f.id] = Math.max(max[f.id] || 0, note);
                        }
    for (const M of VIGNO_MAISONS) assert.ok(max[M.fam] >= M.note, `${M.name} : ${max[M.fam]} contre ${M.note}`);
    console.log('# meilleures notes', JSON.stringify(max));
});
