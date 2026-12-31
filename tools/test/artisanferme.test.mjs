// La ferme de l'artisan : les réparations, l'établi, les commandes, la boutique, l'élève, le Salon et la grande horloge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, setState, newState, fromSave, serializeState, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { RECIPES } from '../../src/data/machines.js';
import { AF, AF_CASSES, AF_FINITIONS, AF_FORMES, AF_HORLOGE, AF_MAINS, AF_MATIERES, AF_SOINS } from '../../src/data/artisanferme.js';
import { FERMES } from '../../src/data/fermes.js';
import { MINE_STRATA } from '../../src/data/mine.js';
import { VILLAGERS } from '../../src/data/village.js';
import { setClock } from '../../src/core/clock.js';
import '../../src/art/index.js';
import { horlogeScene, pieceSvg } from '../../src/art/artisanferme.js';
import { memStore } from './helpers.mjs';

let decale = 0;
setClock(() => Date.now() + decale);
const saute = ms => (decale += ms);
const ferme = (id, lvl) => {
    setStore(memStore());
    setState(newState());
    G.poserFerme();
    G.loadGame();
    G.choisirFerme(id);
    state.level = lvl;
    state.money = 1e9;
    return state;
};
const riche = () => {
    for (const k of Object.keys(ITEMS)) state.inventory[k] = 5000;
};
const faire = (f, m, x, s = 'patience') => {
    const k = AF_FORMES[f].main;
    Object.assign(G.afEtat().draft, { f, m, x, s });
    assert.equal(G.afBloque(), '', `${k} ${f}`);
    assert.ok(G.afFabriquer());
    saute(AF_SOINS[s].time * 1000 + 1);
    assert.ok(G.afRecuperer(0));
};
test.afterEach(() => {
    decale = 0;
    setState(newState());
    G.poserFerme();
});

test('ailleurs, rien de tout cela n’existe et les machines vont à leur vitesse', () => {
    for (const id of [null, 'vigneron', 'arbo']) {
        ferme(id, 100);
        for (const f of ['afRepareOuverte', 'afEtabliOuvert', 'afBoutiqueOuverte', 'afHorlogeOuverte', 'afEleveOuvert', 'afEnsembleOuvert', 'afSalonOuvert', 'afAtelierOuvert']) assert.equal(!!G[f](), false, f);
        assert.equal(G.afRythme(), 1);
        assert.equal(state.artisan, null);
        assert.ok(!G.unlocksAt(40).some(u => /vitrine/.test(u.name)));
    }
});

test('une réparation par jour, au choix, dès le niveau 6', () => {
    ferme('artisan', 5);
    assert.equal(G.afReparer('chaise'), false);
    state.level = 6;
    state.inventory.plank = state.inventory.stone = 100;
    const l = G.afCasses();
    assert.equal(l.length, 3);
    assert.deepEqual(G.afCasses(), l, 'les mêmes toute la journée');
    assert.ok(new Set(l.map(c => c.main)).size >= 2, 'un vrai choix');
    assert.ok(G.afReparer(l[0].id));
    assert.equal(G.afMainPts(l[0].main), 2);
    assert.equal(G.afReparer(l[1].id), false);
    saute(86400000);
    assert.ok(G.afRepareAttend());
    for (const c of AF_CASSES) assert.ok(VILLAGERS[c.who] && AF_MAINS[c.main], c.id);
});

test('tout ce que demandent l’établi et l’horloge existe dans cette ferme à temps', () => {
    ferme('artisan', 1);
    const mine = Object.fromEntries(MINE_STRATA.flatMap(z => [...z.ores, ...z.gems].map(([id]) => [id, z.lvl])).reverse());
    const niveau = id => (RECIPES[id] ? Math.max(RECIPES[id].lvl, ...Object.keys(RECIPES[id].ing).map(niveau)) : mine[id] || ITEMS[id].reqLvl || 1);
    const voir = (need, lvl, qui) => {
        for (const id of Object.keys(need)) {
            assert.ok(ITEMS[id] && !G.produitHors(id), id);
            assert.ok(niveau(id) <= lvl, `${qui} : ${id} arrive au niveau ${niveau(id)}, pour le niveau ${lvl}`);
        }
    };
    for (const m of Object.values(AF_MATIERES)) voir(m.need, Math.max(m.lvl, AF_MAINS[m.main].lvl), m.name);
    for (const x of Object.values(AF_FINITIONS)) voir(x.need, x.lvl, x.name);
    for (const m of Object.values(AF_MAINS)) voir(m.cost, m.repare, m.name);
    for (const h of AF_HORLOGE.slice(1)) {
        voir(h.need, h.lvl, h.name);
        for (const k of Object.keys(h.pieces)) assert.ok(AF_MAINS[k].lvl <= h.lvl - 5, `${h.name} ${k}`);
    }
});

test('chaque pièce se fabrique, se dessine et vaut plus que ses matériaux', () => {
    ferme('artisan', 100);
    riche();
    for (const f of Object.keys(AF_FORMES))
        for (const m of G.afMatieres(AF_FORMES[f].main))
            for (const x of G.afFinitions(AF_FORMES[f].main)) {
                assert.doesNotMatch(pieceSvg(f, m, x), /NaN|undefined/);
                const p = { f, m, x, stars: 1 };
                const cout = Object.entries(G.afBesoin(p)).reduce((a, [id, n]) => a + (ITEMS[id].sell || 0) * n, 0);
                assert.ok(G.afValeur(p) > cout * 1.2, `${f} ${m} ${x}`);
            }
    for (const f of Object.keys(AF_FORMES)) faire(f, G.afMatieres(AF_FORMES[f].main)[0], 'simple');
    assert.equal(G.afStock().length, 15);
    assert.equal(G.afModeles(), 15);
});

test('le savoir-faire fait les étoiles', () => {
    ferme('artisan', 20);
    assert.deepEqual(['vite', 'soin', 'patience'].map(s => G.afEtoiles('bois', s)), [1, 1, 1]);
    G.afEtat().mains.bois = 12;
    assert.deepEqual(['vite', 'soin', 'patience'].map(s => G.afEtoiles('bois', s)), [1, 2, 2]);
    G.afEtat().mains.bois = 65;
    assert.deepEqual(['vite', 'soin', 'patience'].map(s => G.afEtoiles('bois', s)), [2, 3, 3]);
});

test('les commandes : juste, presque, ou rien', () => {
    ferme('artisan', 20);
    riche();
    const C = G.afEtat().cl;
    const o = { who: 'rose', f: 'coffret', m: 'sapin', x: 'verni' };
    C.list = [o];
    C.next = Date.now() + 1e9;
    faire('tabouret', 'sapin', 'verni');
    assert.equal(G.afPourClient(o), null, 'une autre forme ne va jamais');
    faire('coffret', 'chene', 'verni');
    assert.equal(G.afPourClient(o).n, 2);
    assert.equal(G.afClientsPrets(), 0);
    faire('coffret', 'sapin', 'verni');
    assert.equal(G.afPourClient(o).n, 3);
    const m = state.money,
        paie = G.afServir(0);
    assert.ok(paie > 0 && state.money - m >= paie);
    assert.equal(C.list.length, 0);
    for (const lvl of [10, 17, 34, 62]) {
        ferme('artisan', lvl);
        saute(9e7);
        for (let i = 0; i < 60; i++) {
            G.afEtat().cl.next = 1;
            for (const q of G.afClients()) {
                assert.ok(AF_MATIERES[q.m].lvl <= lvl && AF_FINITIONS[q.x].lvl <= lvl && AF_MAINS[AF_FORMES[q.f].main].lvl <= lvl);
                assert.doesNotMatch(G.afDemande(q), /undefined/);
                assert.ok(!(AF_FINITIONS[q.x].pas || []).includes(AF_FORMES[q.f].main));
            }
            G.afPasser(0);
        }
    }
});

test('la boutique vend jeu fermé, et l’accord paie mieux', () => {
    ferme('artisan', 60);
    const A = G.afEtat();
    for (const k of ['tabouret.sapin.verni.2', 'coffret.chene.verni.2', 'sac.lin.verni.2']) A.stock[k] = 2;
    assert.ok(G.afExposer('tabouret.sapin.verni.2'));
    const seul = G.afPrixVitrine('tabouret.sapin.verni.2');
    assert.ok(G.afExposer('coffret.chene.verni.2'));
    assert.ok(G.afExposer('sac.lin.verni.2'));
    assert.equal(A.vit.accord, 'finition');
    assert.ok(G.afPrixVitrine('tabouret.sapin.verni.2') > seul);
    assert.ok(G.afExposer('tabouret.sapin.verni.2'));
    assert.equal(G.afExposer('sac.lin.verni.2'), false, 'quatre places sans la Maison');
    const total = A.vit.list.reduce((a, k) => a + G.afPrixVitrine(k), 0);
    saute(7200000 * 5);
    assert.equal(G.afPassants().caisse, total);
    assert.equal(G.afEncaisser(), total);
    assert.equal(G.afPassants().caisse, 0);
    assert.equal(G.afAccordDe(['tabouret.sapin.simple.1', 'sac.lin.simple.1', 'cloche.fer.simple.1', 'pichet.gres.simple.1']), 'tour');
    assert.equal(G.afAccordDe(['tabouret.sapin.simple.1', 'sac.lin.simple.1', 'cloche.fer.simple.1']), null);
});

test('Lucie refait ce que l’on sait faire', () => {
    ferme('artisan', 60);
    riche();
    assert.equal(G.afEleveConfier('coffret.sapin.simple'), false);
    for (let i = 0; i < 3; i++) faire('coffret', 'sapin', 'simple');
    const avant = state.inventory.plank;
    assert.ok(G.afEleveConfier('coffret.sapin.simple'));
    assert.equal(state.inventory.plank, avant - 12);
    assert.equal(G.afEleveRendre(), false);
    saute(58e6);
    const n = G.afStock().reduce((a, p) => a + p.n, 0);
    assert.ok(G.afEleveRendre());
    assert.equal(G.afStock().reduce((a, p) => a + p.n, 0), n + 4);
});

test('les ensembles et le Salon', () => {
    ferme('artisan', 80);
    const A = G.afEtat();
    A.ens.o = { qui: 'La mairie', but: 'pour la salle des mariages', k: 'bois', par: 'm', v: 'chene' };
    A.stock['tabouret.chene.simple.2'] = A.stock['coffret.chene.verni.3'] = A.stock['cheval.chene.simple.1'] = 1;
    assert.equal(G.afEnsemblePret(), false, 'deux étoiles au moins');
    A.stock['cheval.chene.simple.2'] = 1;
    assert.ok(G.afEnsembleLivrer() > 0);
    assert.equal(G.afEnsemble(), null);
    saute(2e8);
    assert.ok(G.afEnsemble());
    A.stock = { 'tabouret.chene.simple.3': 1, 'sac.lin.verni.3': 1, 'cloche.fer.or.3': 1 };
    assert.equal(G.afSalonNote(G.afSalonStand()), 100);
    assert.equal(G.afSalonPresenter(), 1);
    assert.equal(G.afStock().length, 3, 'les pièces sont rendues');
    assert.equal(G.afSalonPresenter(), false);
    state.day += 12;
    assert.ok(G.afSalonPret());
});

test('la grande horloge se bâtit jusqu’au bout, et accélère les machines', () => {
    ferme('artisan', 100);
    riche();
    const t = G.recipeTime('bread');
    const A = G.afEtat();
    for (const N of AF_HORLOGE.slice(1)) {
        assert.equal(G.afHorlogeBatir(), false);
        for (const id of Object.keys(N.need)) assert.ok(G.afHorlogeDonner(id));
        for (const [k, e] of Object.entries(N.pieces)) {
            const cle = q => `${G.afFormes(k)[0]}.${G.afMatieres(k)[0]}.simple.${q}`;
            A.stock[cle(e - 1)] = 1;
            assert.equal(G.afHorlogePoser(cle(e - 1)), false, 'pas assez belle');
            A.stock[cle(e)] = 1;
            assert.ok(G.afHorlogePoser(cle(e)));
        }
        if (N.senteur) {
            const P = G.ensurePerfume();
            P.creations.essai = { id: 'essai', name: 'Essai' };
            P.stock.essai = 1;
            assert.ok(G.afHorlogeParfumer('essai'));
            assert.equal(P.stock.essai, 0);
        }
        assert.ok(G.afHorlogeBatir(), N.name);
    }
    assert.ok(Math.abs(G.recipeTime('bread') * 1.25 - t) < 1e-6);
    assert.equal(G.afCadeau(), false);
    saute(8 * 86400000);
    assert.ok(G.afCadeau());
    const s2 = fromSave(JSON.parse(serializeState(state)));
    assert.equal(s2.artisan.hor.age, AF_HORLOGE.length - 1);
    for (let a = 0; a < AF_HORLOGE.length; a++) for (const s of ['printemps', 'ete', 'automne', 'hiver']) assert.doesNotMatch(horlogeScene(a, s), /NaN|undefined/);
});

test('l’histoire finit avec l’horloge, et le casino reste ouvert au niveau 36', () => {
    ferme('artisan', 36);
    assert.ok(!FERMES.artisan.chapitres.some(c => c[0] === 27));
    G.fermeTick();
    assert.ok(state.projects[Object.keys(state.projects).find(id => state.projects[id].done)]);
    for (const l of Object.keys(FERMES.artisan.annonces)) assert.ok(G.unlocksAt(+l).some(u => FERMES.artisan.annonces[l].some(a => a[2] === u.name)), `niveau ${l}`);
    assert.ok(Object.values(AF).every(l => FERMES.artisan.annonces[l]));
});
