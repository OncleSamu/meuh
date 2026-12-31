// La ferme du cuisinier : l'ardoise, le restaurant, les habitués, le critique, la brigade et le banquet de la vallée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, setState, newState, fromSave, serializeState, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { RECIPES, MACHINES } from '../../src/data/machines.js';
import { ANIMALS } from '../../src/data/animals.js';
import { VILLAGERS } from '../../src/data/village.js';
import { ARDOISE, BRIGADE, CAHIER, CUISI, ENVIES_CUISINE, HABITUE, HABITUES, RESTO, TABLEES } from '../../src/data/cuisiferme.js';
import { setClock } from '../../src/core/clock.js';
import { SPR } from '../../src/art/index.js';
import { banquetScene, cuisineScene } from '../../src/art/cuisine/cuisiferme.js';
import { memStore } from './helpers.mjs';

// un mercredi à midi, pour que la semaine ne tourne pas au milieu d'un essai
const T0 = new Date(2026, 5, 3, 12).getTime();
let t = T0;
setClock(() => t);
const JOUR = 86400000;
const ferme = (id, lvl) => {
    t = T0;
    setStore(memStore());
    setState(newState());
    G.poserFerme();
    G.loadGame();
    G.choisirFerme(id);
    state.level = lvl;
    state.money = 1e9;
    for (const m of Object.values(MACHINES)) if (m.reqLvl <= lvl) state.machines.push(G.newMachine(m.id));
    return state;
};
const remplir = (n = 60) => G.cuPlatsConnus().forEach(id => (state.inventory[id] = n));
const ouvrir = (lvl = 40, n = 60) => {
    ferme('cuisinier', lvl);
    remplir(n);
    assert.equal(G.cuMeilleureCarte(), G.cuPlaces().length);
    assert.ok(G.cuOuvrir());
    return G.cuisi().resto;
};
test.after(() => {
    setState(newState());
    G.poserFerme();
});

test('ailleurs, rien de tout cela n’existe', () => {
    for (const id of [null, 'arbo']) {
        ferme(id, 100);
        for (const f of ['cuArdoiseOpen', 'cuRestoOpen', 'cuHabituesOpen', 'cuBanquetOpen', 'cuCritiqueOpen', 'cuBrigadeOpen', 'cuArdoiseAttend', 'cuAFaire', 'cuArticleNeuf', 'cuTableePrete', 'cuPanierPret']) assert.equal(!!G[f](), false, f);
        assert.equal(G.cuTick(), false);
        assert.equal(G.cuPresse() + G.cuCaisse(), 0);
        assert.equal(state.cuisi, null);
        assert.equal(G.cuVolet(), MACHINES.counter.reqLvl);
        assert.ok(!G.unlocksAt(40).some(u => /restaurant :/.test(u.name)));
    }
});

test('chaque plat a son service et au moins un goût, et chaque envie a des plats', () => {
    ferme('cuisinier', 100);
    const l = G.cuPlatsConnus();
    assert.ok(l.length > 250, `${l.length} plats`);
    for (const id of l) {
        assert.ok(['starter', 'main', 'dessert'].includes(G.cuService(id)), id);
        assert.ok(G.cuGouts(id).length, `${id} sans goût`);
    }
    for (const k of Object.keys(ENVIES_CUISINE)) assert.ok(l.filter(id => G.cuGouts(id).includes(k)).length >= 5, k);
    assert.ok(G.cuGouts('potAuFeu').includes('viande') && G.cuGouts('potAuFeu').includes('mijote'));
    assert.ok(G.cuGouts('pie').includes('fruits') && G.cuGouts('pie').includes('sucre'));
    assert.ok(G.cuGouts('salad').includes('jardin') && !G.cuGouts('salad').includes('viande'));
    for (const id of ['flour', 'thymeTea', 'jam']) assert.ok(!G.cuEstPlat(id), id);
});

test('l’ardoise : dès le niveau 6, un plat par jour, et l’envie du jour paie mieux', () => {
    ferme('cuisinier', CUISI.ardoise);
    assert.equal(G.cuVolet(), 6);
    // chaque jour, l'envie peut être contentée avec ce que la cuisine sait faire
    for (let k = 0; k < 30; k++, t += JOUR) assert.ok(G.cuPlatsConnus().some(id => G.cuGouts(id).includes(G.cuEnvie())));
    state.inventory.bread = 20;
    const e = G.cuArdoiseEssai('bread'),
        m = state.money;
    assert.equal(e.n, ARDOISE.plates);
    const gain = G.cuEcrire('bread');
    assert.ok(gain > 0 && state.money - m >= gain);
    assert.equal(state.inventory.bread, 15);
    assert.equal(G.cuEloges(), e.eloges);
    assert.equal(G.cuEcrire('bread'), false, 'une fois par jour');
    t += JOUR;
    assert.ok(G.cuEcrire('bread'));
    assert.equal(G.cuPages(), 1, 'le même plat ne compte qu’une fois au cahier');
});

test('l’ardoise ne touche pas à ce qui est verrouillé', () => {
    ferme('cuisinier', 10);
    state.inventory.bread = 20;
    G.toggleLock('bread');
    assert.equal(G.cuEcrire('bread'), false);
    assert.equal(state.inventory.bread, 20);
});

test('le cahier : ses paliers se réclament dans l’ordre', () => {
    ferme('cuisinier', 30);
    G.cuPlatsConnus().slice(0, CAHIER[0].n).forEach(id => (G.cuisi().ardoise.pages[id] = 1));
    assert.ok(G.cuCahierPret());
    assert.ok(G.cuCahierPrendre());
    assert.equal(G.cuCahierPay(), CAHIER[0].pay);
    assert.equal(G.cuCahierPrendre(), false);
});

test('la carte : pleine pour ouvrir, fixe jusqu’au lundi', () => {
    ferme('cuisinier', 40);
    remplir();
    assert.equal(G.cuOuvrir(), false);
    const p = G.cuPourPlace('starter')[0];
    assert.equal(G.cuChoisir(2, p), false, 'une entrée ne va pas à la place d’un plat');
    assert.ok(G.cuChoisir(0, p));
    assert.equal(G.cuChoisir(1, p), false, 'pas deux fois le même');
    G.cuMeilleureCarte();
    assert.ok(G.cuOuvrir());
    const r = G.cuisi().resto;
    assert.equal(r.plats.length, 6);
    assert.ok(r.plats.every(x => x.n === RESTO.portions));
    assert.ok(G.cuCarteFixe());
    assert.equal(G.cuChoisir(0, p), false);
    const n = G.cuEtoiles().filter(x => x.ok).length;
    t += 5 * JOUR;
    assert.ok(G.cuCartePerime(), 'lundi');
    G.cuTick();
    G.cuGarnirTout();
    assert.equal(G.cuEtoiles().filter(x => x.ok).length, n - 1, 'la même carte perd l’étoile des nouveautés');
});

test('le restaurant sert sans vous, à l’heure, puis s’arrête quand la cuisine est vide', () => {
    const r = ouvrir();
    t += 10 * RESTO.every * 1000;
    G.cuTick();
    assert.equal(r.clients, 10);
    assert.equal(G.cuPortions(), 62);
    assert.ok(r.caisse > 0);
    t += 3 * JOUR;
    G.cuTick();
    assert.equal(r.clients, 72);
    assert.equal(G.cuPortions(), 0);
    assert.equal(r.clients + r.rates, 10 + (3 * JOUR) / (RESTO.every * 1000));
    const m = state.money,
        c = r.caisse;
    assert.equal(G.cuEncaisser(), c);
    assert.ok(state.money - m >= c);
    assert.equal(G.cuEncaisser(), false);
    assert.ok(G.cuGarnirTout() > 0);
    t += RESTO.every * 1000;
    G.cuTick();
    assert.equal(r.clients, 1, 'le service reprend');
});

test('garnir laisse ce qui est verrouillé, et prend les plus belles assiettes d’abord', () => {
    const r = ouvrir();
    const p = r.plats[0];
    p.n = 0;
    state.inventory[p.id] = 30;
    state.quality[p.id] = { s: 0, g: 10, p: 0, d: 0 };
    G.toggleLock(p.id);
    assert.equal(G.cuGarnir(p.id), false);
    G.toggleLock(p.id);
    assert.ok(G.cuGarnir(p.id));
    assert.equal(state.quality[p.id].g, 0);
    assert.ok(p.b > 0.8 && p.v > G.sellPrice(p.id));
    assert.equal(state.inventory[p.id], 18);
});

test('les belles assiettes promises à une commande restent en grange', () => {
    ferme('cuisinier', 40);
    state.tutorial.done = true;
    state.settings.reserve = true;
    state.inventory.pizza = 40;
    state.quality.pizza = { s: 0, g: 3, p: 0, d: 0 };
    state.quests = [{ status: 'open', from: 'odette', items: [{ id: 'pizza', qty: 3, q: 2 }] }];
    assert.equal(G.heldRanks('pizza')[2], 3);
    assert.ok(G.cuEcrire('pizza'));
    assert.equal(state.quality.pizza.g, 3);
});

test('un plat servi au restaurant entre aussi au cahier', () => {
    const r = ouvrir();
    assert.equal(G.cuPages(), 0);
    t += JOUR;
    G.cuTick();
    assert.equal(G.cuPages(), Object.keys(r.servis).length);
    assert.ok(G.cuPages() > 0);
    assert.ok(G.cuTient() < RESTO.every * RESTO.portions * RESTO.carte.length);
});

test('la carte proposée garde quatre nouveautés et cherche les goûts qui manquent', () => {
    ouvrir(60);
    t += 7 * JOUR;
    remplir();
    G.cuMeilleureCarte();
    const r = G.cuisi().resto;
    assert.ok(r.draft.filter(id => !r.avant.includes(id)).length >= RESTO.neufs);
    assert.ok(G.cuAttires(r.draft).length >= HABITUES.length - 2);
});

test('l’ardoise remercie selon les éloges et le niveau', () => {
    ferme('cuisinier', 20);
    state.inventory.bread = 20;
    const e = G.cuArdoiseEssai('bread');
    assert.equal(e.merci, e.eloges * 20 * ARDOISE.merci);
    assert.ok(G.cuEcrire('bread') > e.merci);
});

test('changer de carte rend les portions non servies', () => {
    const r = ouvrir(60);
    const id = r.plats[0].id,
        av = state.inventory[id];
    t += 5 * JOUR;
    r.next = t + 1e6; // personne n'est venu
    r.critique = t + JOUR;
    G.cuMeilleureCarte();
    r.draft[0] = G.cuPourPlace('starter').find(x => x !== id);
    assert.ok(G.cuOuvrir());
    assert.equal(state.inventory[id], av + RESTO.portions);
});

test('les habitués viennent pour leur goût, une fois par jour au plus', () => {
    for (const h of HABITUES) assert.ok(VILLAGERS[h.id] && ENVIES_CUISINE[h.gout], h.id);
    const r = ouvrir(CUISI.habitues, 5000);
    for (let k = 0; k < 40; k++) {
        t += JOUR / 2;
        G.cuTick();
        G.cuGarnirTout();
    }
    const n = HABITUES.map(h => G.cuVisites(h.id));
    assert.ok(n.some(x => x >= HABITUE.rond), n.join());
    assert.ok(n.every(x => x <= 21), n.join());
    assert.ok(G.cuRonds() > 0);
    for (const h of HABITUES) if (G.cuVisites(h.id)) assert.ok(r.plats.some(p => G.cuGouts(p.id).includes(h.gout)), h.id);
});

test('le critique passe sans prévenir, même jeu fermé, et revient si la cuisine est vide', () => {
    let r = ouvrir(CUISI.critique, 5000);
    const quand = r.critique;
    assert.ok(quand >= T0 + 4 * JOUR && quand <= T0 + 7 * JOUR);
    r.critique = t + 5 * 3600000;
    t += 8 * 3600000;
    G.cuTick();
    assert.equal(r.articles.length, 1);
    const a = r.articles[0];
    assert.ok(a.note >= 8 && a.note <= 20 && a.eloges > 0 && !a.lu);
    assert.ok(G.cuArticleNeuf());
    G.cuLire();
    assert.equal(G.cuArticleNeuf(), false);
    r = ouvrir(CUISI.critique, 12);
    r.critique = t + 2 * JOUR; // tout est mangé en un jour
    t += 2.1 * JOUR;
    G.cuTick();
    assert.ok(r.articles[0].ferme);
    assert.ok(r.critique > t && r.critique <= t + 2 * JOUR);
});

test('une très longue absence se rattrape sans se bloquer', () => {
    const r = ouvrir(100, 5000);
    t += 400 * JOUR;
    G.cuTick();
    assert.ok(r.next > t && r.next <= t + RESTO.every * 1000);
    assert.ok(r.articles.length <= 8);
    assert.ok(r.critique > t);
});

test('le plat de la maison, la brigade et la terrasse', () => {
    const r = ouvrir(CUISI.terrasse, 5000);
    const libre = G.cuPourPlace('main').find(id => !r.plats.some(p => p.id === id));
    assert.equal(G.cuMaison(libre), false, 'pas encore assez servi');
    r.servis[libre] = 20;
    assert.ok(G.cuMaison(libre));
    assert.equal(r.plats.length, 7);
    assert.ok(G.cuRenommerMaison('Le ragoût de Samuel'));
    assert.equal(G.cuNomMaison(), 'Le ragoût de Samuel');
    const av = G.cuRythme(),
        max = G.cuPortionsMax();
    for (const k of Object.keys(BRIGADE)) while (G.cuPostePrix(k)) assert.ok(G.cuEmbaucher(k));
    assert.ok(G.cuRythme() < av && G.cuPortionsMax() === max + 12);
    Object.assign(state.inventory, { plank: 100, stone: 100, cloth: 100 });
    assert.ok(G.cuTerrasse());
    assert.equal(r.plats.length, 9);
    assert.equal(new Set(r.plats.map(p => p.id)).size, 9);
    assert.equal(r.plats[8].slot, 'maison');
    // le second garnit tout seul
    t += JOUR;
    G.cuTick();
    assert.ok(r.plats.every(p => p.n === G.cuPortionsMax()));
    t += 5 * JOUR;
    G.cuMeilleureCarte();
    assert.ok(G.cuOuvrir());
    assert.equal(r.plats.length, 9, 'le plat de la maison reste');
});

test('le banquet : chaque tablée ne demande que ce que l’on sait faire à son niveau', () => {
    ferme('cuisinier', 100);
    for (const T of TABLEES)
        for (const id of Object.keys(T.need)) {
            assert.ok(RECIPES[id].lvl <= T.lvl, `${T.name} : ${id} au niveau ${RECIPES[id].lvl}`);
            const brut = k => (RECIPES[k] ? Object.keys(RECIPES[k].ing).forEach(brut) : assert.ok((ITEMS[k].reqLvl || Math.min(...Object.values(ANIMALS).filter(a => a.prodId === k || a.extra === k).map(a => a.reqLvl), 1)) <= T.lvl, `${id} : ${k}`));
            brut(id);
        }
    for (const T of TABLEES) {
        G.cuisi().eloges = T.eloges - 1;
        for (const [id, n] of Object.entries(T.need)) {
            state.inventory[id] = n;
            assert.ok(G.cuDonner(id));
            assert.equal(state.inventory[id], 0);
        }
        assert.equal(G.cuDresser(), false, 'il manque un éloge');
        G.cuisi().eloges++;
        assert.ok(G.cuDresser());
    }
    assert.equal(G.cuTablee(), null);
    assert.equal(G.cuPanierPret(), false);
    t += 7 * JOUR;
    assert.ok(G.cuPanier());
    assert.equal(G.cuPanier(), false);
});

test('tout se garde à la sauvegarde', () => {
    ouvrir(CUISI.terrasse, 100);
    t += JOUR;
    G.cuTick();
    const s = fromSave(JSON.parse(serializeState(state)));
    assert.deepEqual(s.cuisi, state.cuisi);
});

test('les dessins sont sains à chaque étape', () => {
    const l = [0, 1, 2].flatMap(e => ['printemps', 'ete', 'automne', 'hiver'].map(saison => cuisineScene(e, { saison, nuit: e === 2 })));
    for (let n = 0; n <= TABLEES.length; n++) l.push(banquetScene(n));
    for (const k of ['cuArdoise', 'cuCarte', 'cuResto', 'cuRond', 'cuCritique', 'cuCahier', 'cuCasserole', 'cuPlateau', 'cuLouche', 'cuRouleau', 'cuBanquet']) l.push(SPR.ui(k));
    for (const x of l) assert.ok(x.length > 200 && !/NaN|undefined/.test(x));
});
