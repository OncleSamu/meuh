// La ferme du maraîcher : la rotation, le jardin conservatoire, les graines anciennes, les paniers et les visites.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, setState, newState, fromSave, serializeState, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { MARA, MARA_ABONNES, MARA_ANCIENNES, MARA_CARRES, MARA_GROUPES, MARA_LUNES, MARA_PALIERS, MARA_PANIER, MARA_SUITE, maraGroupe } from '../../src/data/maraicher.js';
import { VILLAGERS } from '../../src/data/village.js';
import { SPR } from '../../src/art/index.js';
import { MARA_SCENE } from '../../src/art/champ/maraicher.js';
import { now, setClock } from '../../src/core/clock.js';
import { memStore } from './helpers.mjs';

let decale = 0;
setClock(() => Date.now() + decale);
const JOUR = 86400000;
const hasard = Math.random;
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
test.afterEach(() => {
    decale = 0;
    Math.random = hasard;
    setState(newState());
    G.poserFerme();
});
// fait pousser et récolte une culture sur la première parcelle
const recolte = id => {
    const p = state.grid[0];
    Object.assign(p, { isUnlocked: true, terrain: 'plowed', itemId: id, v: null, isReady: true });
    return G.harvestPlot(p);
};

test('ailleurs, rien de tout cela n’existe et le champ va à sa vitesse', () => {
    for (const id of [null, 'arbo']) {
        ferme(id, 100);
        for (const f of ['maraJardinOpen', 'maraTerreOpen', 'maraPlanOpen', 'maraPanierOpen', 'maraGrainesOpen', 'maraVisiteOpen', 'maraAPlanter', 'maraVisiteLa', 'maraCadeau', 'maraTourneePrete']) assert.equal(!!G[f](), false, f);
        assert.equal(G.maraVitesse(0), 1);
        assert.equal(G.maraQualite('carrot'), 0);
        state.settings.autoReplant = true;
        recolte('carrot');
        recolte('carrot');
        assert.equal(state.grid[0].itemId, 'carrot');
        assert.equal(state.grid[0].te, undefined);
        assert.equal(state.mara, null);
        assert.ok(!G.unlocksAt(40).some(u => /paniers de saison/.test(u.name)));
    }
});

test('chaque culture a une famille, une seule', () => {
    ferme('maraicher', 100);
    const l = Object.values(MARA_GROUPES).flatMap(g => g.ids);
    assert.equal(new Set(l).size, l.length);
    for (const i of Object.values(ITEMS)) if (i.type === 'crop') assert.ok(maraGroupe(i.id), i.id);
    for (const id of l) assert.ok(ITEMS[id], id);
});

test('la terre : la même famille la fatigue, une autre l’enrichit, la bonne suite la rend noire', () => {
    ferme('maraicher', MARA.terre);
    recolte('carrot');
    assert.equal(G.maraTerre(0), 2);
    recolte('radish');
    recolte('carrot');
    recolte('radish');
    assert.equal(G.maraTerre(0), 0);
    assert.ok(G.maraVitesse(0) < 1);
    for (const id of ['tomato', 'wheat', 'tomato', 'wheat', 'tomato', 'wheat']) recolte(id);
    assert.equal(G.maraTerre(0), 3, 'riche, jamais noire sans la suite');
    for (const id of ['peas', 'lettuce']) recolte(id);
    assert.equal(G.maraTerre(0), 4);
    recolte('wheat');
    assert.equal(G.maraTerre(0), 3);
    const s = fromSave(JSON.parse(serializeState(state)));
    assert.equal(s.grid[0].te, 3);
    assert.equal(s.grid[0].fa, 'grain');
    state.grid[0].te = 0;
    state.inventory.fertilizer = 1;
    state.grid[0].itemId = 'carrot';
    assert.ok(G.applyCompost(0));
    assert.equal(G.maraTerre(0), 1);
});

test('le plan de rotation fait tourner les quatre cultures, et laisse les autres tranquilles', () => {
    ferme('maraicher', MARA.plan);
    const ids = ['peas', 'lettuce', 'tomato', 'carrot'];
    assert.equal(G.maraPlanBascule(), false);
    assert.equal(G.maraPlanChoix(0, 'carrot'), false);
    ids.forEach((id, k) => assert.ok(G.maraPlanChoix(k, id)));
    state.settings.autoReplant = false;
    assert.ok(G.maraPlanBascule());
    recolte('peas');
    for (const id of ['lettuce', 'tomato', 'carrot', 'peas']) {
        assert.equal(state.grid[0].itemId, id);
        state.grid[0].isReady = true;
        G.harvestPlot(state.grid[0]);
    }
    assert.equal(G.maraTerre(0), 4);
    recolte('wheat');
    assert.equal(state.grid[0].itemId, 'wheat');
});

test('le jardin : tout y pousse à temps, et se remplit en deux mois environ', () => {
    ferme('maraicher', 100);
    const vu = new Set();
    for (const c of MARA_CARRES)
        for (const id of c.ids) {
            assert.ok(!vu.has(id), id);
            vu.add(id);
            assert.ok(ITEMS[id].reqLvl <= c.lvl, `${id} : niveau ${ITEMS[id].reqLvl}, carré du niveau ${c.lvl}`);
        }
    let jours = 0;
    while (MARA_CARRES.some(c => c.ids.length && !G.maraCarrePlein(c)) && jours < 200) {
        for (let k = 0; k < 2 && G.maraReste(); k++) {
            const l = [...vu].filter(id => G.maraPlantable(id));
            const id = l.find(x => G.maraLune().groupes.includes(maraGroupe(x))) || l[0];
            if (!id) break;
            assert.equal(G.maraPlanter(id), false, 'sans la récolte');
            state.inventory[id] = 60;
            assert.ok(G.maraPlanter(id));
        }
        assert.equal(G.maraReste(), 0);
        decale += JOUR;
        jours++;
    }
    assert.ok(jours > 25 && jours < 60, `${jours} jours`);
    for (const c of MARA_CARRES) if (c.ids.length) assert.ok(G.maraInaugurer(c.id), c.id);
    assert.equal(G.maraRate(), 21);
    assert.equal(G.maraFini(), false);
    // le dernier carré : cinq variétés du labo, de cinq plantes
    const g = state.genetics;
    ['carrot', 'tomato', 'peas', 'lettuce', 'wheat', 'carrot'].forEach((base, k) => {
        g.vars['t' + k] = { id: 't' + k, base, gen: 1, name: 'Essai ' + k, g: G.wildPlant(base) };
        g.stock['t' + k] = 30;
        state.inventory[base] = 60;
    });
    for (let k = 0; k < 5; k++) {
        decale += JOUR;
        assert.ok(G.maraPlanterVar('t' + k), 't' + k);
    }
    decale += JOUR;
    assert.equal(G.maraPlanterVar('t5'), false);
    assert.equal(g.stock.t0, 10);
    assert.ok(G.maraInaugurer('votres'));
    assert.ok(G.maraFini());
    assert.equal(G.maraRate(), 25);
    assert.equal(G.maraPrendreCadeau(), false);
    decale += 7 * JOUR;
    assert.ok(G.maraPrendreCadeau());
    const s = fromSave(JSON.parse(serializeState(state)));
    assert.equal(s.mara.jardin.vars.length, 5);
});

test('un carré ne s’ouvre pas avant son niveau, et la lune donne une seconde plante, pas une troisième', () => {
    ferme('maraicher', 14);
    for (const id of ['carrot', 'radish', 'onion', 'beet', 'peas']) state.inventory[id] = 99;
    assert.equal(G.maraPlanter('peas'), false);
    while (G.maraLune().id !== 'racine') decale += JOUR;
    assert.ok(G.maraPlanter('carrot'));
    assert.ok(G.maraPlanter('radish'));
    assert.equal(G.maraPlanter('onion'), false);
    decale += JOUR;
    assert.ok(G.maraPlanter('onion'));
    assert.equal(G.maraPlanter('beet'), false, 'pas son jour');
    assert.equal(MARA_LUNES.flatMap(l => l.groupes).length, Object.keys(MARA_GROUPES).length);
});

test('les graines anciennes sortent d’une terre riche, au bon moment', () => {
    ferme('maraicher', MARA.graines);
    Math.random = () => 0.01;
    const jours = { printemps: 1, ete: 13, automne: 25, hiver: 37 };
    for (const v of MARA_ANCIENNES) {
        assert.ok(ITEMS[v.base].reqLvl <= MARA.graines, v.id);
        assert.ok(ITEMS[v.base].seasons.includes(v.saison), `${v.id} hors saison`);
        assert.notEqual(maraGroupe(v.base), v.apres);
        state.day = jours[v.saison];
        assert.equal(G.season().id, v.saison);
        Object.assign(state.grid[0], { te: 2, fa: v.apres });
        recolte(v.base);
        assert.ok(!G.maraTrouvee(v.id), 'terre trop maigre');
        Object.assign(state.grid[0], { te: 3, fa: v.apres });
        recolte(v.base);
        assert.ok(G.maraTrouvee(v.id), v.id);
        assert.match(SPR.ui(`mara_${v.id}`), /<svg/);
        assert.notEqual(SPR.ui(`mara_${v.id}`), SPR.item(v.base));
    }
    for (let i = 0; i < MARA_PALIERS.length; i++) assert.ok(G.maraReclamer());
    assert.equal(G.maraReclamer(), false);
});

test('les paniers : un bon panier paie et attire, un mauvais fait fuir', () => {
    ferme('maraicher', MARA.paniers);
    const P = G.maraEnsurePanier();
    assert.equal(P.abos.length, MARA_PANIER.debut);
    assert.equal(P.mot, null);
    const met = l => l.forEach((id, k) => ((state.inventory[id] = 200), assert.ok(G.maraMettre(k, id), id)));
    state.day = 1; // le printemps
    met(['carrot', 'lettuce', 'peas', 'strawberry', 'garlic']);
    assert.equal(G.maraMettre(0, 'lettuce'), false, 'pas deux fois le même');
    assert.equal(G.maraPanierBloque(), '');
    const vaut = ['carrot', 'lettuce', 'peas', 'strawberry', 'garlic'].reduce((a, id) => a + ITEMS[id].sell * 6, 0);
    const m = state.money;
    assert.ok(G.maraLivrer());
    const gain = state.money - m;
    assert.ok(gain > vaut * 1.2 && gain < vaut * 2.2, `${gain} pour ${vaut}`);
    assert.equal(state.inventory.carrot, 194);
    assert.equal(P.abos.length, 4);
    assert.equal(G.maraLivrer(), false, 'une seule tournée');
    // toujours les mêmes, hors saison et sans variété : tout le monde s'en va, puis de nouveaux viennent
    for (let k = 0; k < 4; k++) {
        decale += MARA_PANIER.every * 1000 + 1;
        P.avant = ['tomato', 'cucumber', 'pepper', 'eggplant', 'zucchini'];
        met(P.avant);
        assert.ok(G.maraLivrer());
    }
    assert.ok(P.bilan.partis.length || P.abos.length <= 4);
    assert.ok(P.abos.length >= MARA_PANIER.debut);
    for (const [v, a, b] of MARA_ABONNES) assert.ok(VILLAGERS[v] && MARA_GROUPES[a] && MARA_GROUPES[b] && a !== b, v);
    assert.equal(MARA_ABONNES.length, MARA_PANIER.charrette);
});

test('les petits mots, le grand panier et la charrette', () => {
    ferme('maraicher', 80);
    const P = G.maraEnsurePanier();
    assert.ok(P.mot && ITEMS[P.mot.id]);
    const abo = P.abos.find(a => a.v === P.mot.v),
        l = [P.mot.id, null, null, null, null];
    const avec = G.maraPaie(abo, l);
    P.mot = { ...P.mot, v: 'personne' };
    assert.ok(avec > G.maraPaie(abo, l) * 1.4);
    for (const k of ['grand', 'char']) {
        assert.equal(G.maraAcheter(k), false);
        for (const id in MARA_PANIER[k]) if (id !== 'coins') (assert.ok(!G.produitHors(id), id), (state.inventory[id] = 99));
        assert.ok(G.maraAcheter(k));
    }
    assert.equal(P.cases.length, 6);
    assert.equal(G.maraPlaces(), 12);
});

test('les visites : une seule bonne réponse parmi quatre', () => {
    ferme('maraicher', 100);
    assert.equal(G.maraVisiteLa(), false);
    for (const c of MARA_CARRES) for (const id of c.ids) G.mara().jardin.la[id] = 1;
    const genres = new Set();
    for (let tour = 0; tour < 60; tour++) {
        for (let i = 0; i < 3; i++) {
            const V = G.maraVisite();
            assert.ok(V.q, 'une question');
            assert.equal(new Set(V.q.choix).size, 4);
            genres.add(V.q.t.split(' ').slice(0, 2).join(' '));
            const faux = V.q.choix.find(x => x !== V.q.bonne);
            assert.ok(G.maraRepondre(i ? V.q.bonne : faux));
            assert.equal(G.maraRepondre(V.q.bonne), false);
            assert.ok(G.maraSuiteVisite());
        }
        assert.equal(G.mara().visite.fin.bon, 2);
        assert.equal(G.maraVisiteLa(), false);
        decale += 9 * 3600000;
    }
    assert.equal(genres.size, 2, [...genres].join());
});

test('les dessins', () => {
    for (const s of ['printemps', 'ete', 'automne', 'hiver']) for (let n = 0; n <= MARA_CARRES.length; n++) assert.doesNotMatch(MARA_SCENE(s, n), /NaN|undefined/);
    assert.equal(MARA_SUITE.every(g => MARA_GROUPES[g]), true);
    assert.ok(now() > 0);
});
