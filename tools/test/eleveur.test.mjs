// La ferme de l'éleveur : le chien de berger, le caractère des troupeaux, les bêtes demandées et le livre des lignées.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, setState, newState, fromSave, serializeState, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { ANIMALS } from '../../src/data/animals.js';
import { ELV, ELV_RANGS, ELV_CARACTERES, ELV_CA_IDS, ELV_CONCOURS, ELV_ETAPES, ELV_LIVRE, ELV_ENVIES } from '../../src/data/eleveur.js';
import { FERMES } from '../../src/data/fermes.js';
import { setClock } from '../../src/core/clock.js';
import { SPR } from '../../src/art/index.js';
import { elvCadre, elvPre, elvScene } from '../../src/art/eleveur.js';
import { memStore } from './helpers.mjs';

let decale = 0;
setClock(() => Date.now() + decale);
const JOUR = 86400000;
const saute = ms => (decale += ms);
const ferme = (id, lvl) => {
    setStore(memStore());
    setState(newState());
    G.poserFerme();
    G.loadGame();
    G.choisirFerme(id);
    state.level = lvl;
    state.money = 1e9;
    state.dog.owned = true;
    return state;
};
const bete = (type, plus = {}) => {
    const a = { ...G.newAnimal(type), adult: true, age: 1e6, p: 0, ...plus };
    state.animals.push(a);
    return a;
};
// le plus court chemin d'une grille, en suite de pas
function solution(g) {
    const vu = new Set();
    let bord = [{ p: { dog: g.dog, betes: g.betes }, t: '' }];
    while (bord.length) {
        const n = [];
        for (const { p, t } of bord)
            for (const d of G.CONDUITE_DIRS) {
                const q = G.conduitePas(g, p, d);
                if (!q) continue;
                const k = [q.dog, ...[...q.betes].sort((a, b) => a - b)].join();
                if (vu.has(k)) continue;
                vu.add(k);
                if (G.conduiteFinie(g, q)) return t + d;
                n.push({ p: q, t: t + d });
            }
        bord = n;
    }
    return null;
}
test.afterEach(() => {
    decale = 0;
    setState(newState());
    G.poserFerme();
});

test('ailleurs, rien de tout cela n’existe et les bêtes vont à leur vitesse', () => {
    for (const id of [null, 'arbo']) {
        ferme(id, 100);
        const a = bete('cow', { love: 5, lg: 3 });
        for (const f of ['elvChienOpen', 'elvCaOpen', 'elvLivreOpen', 'elvDemOpen', 'elvConcoursOpen', 'elvSecondOpen', 'elvRace']) assert.equal(!!G[f](), false, f);
        assert.equal(G.elvMult(a), 1);
        assert.equal(G.elvNaissance(0), 1);
        assert.equal(G.elvPlus(a) + G.elvQualite(a, 0), 0);
        assert.equal(G.elvJourReste() + G.elvDemPretes() + G.elvAEcrire().length, 0);
        G.elvNe(bete('cow'), a, a);
        assert.equal(state.eleveur, null);
        assert.ok(!G.unlocksAt(40).some(u => /lignées/.test(u.name)));
    }
});

test('chaque grille se rentre, au nombre de pas annoncé', () => {
    for (const jeu of [...ELV_RANGS.map(r => r.jeu), ELV_CONCOURS.jeu])
        for (let k = 0; k < 6; k++) {
            const g = G.conduiteGrille(k * 131 + 9, jeu),
                t = solution(g);
            assert.equal(g.betes.length, jeu[0]);
            assert.equal(t.length, g.court);
            assert.ok(G.conduiteFinie(g, G.conduiteRejoue(g, t)));
            assert.deepEqual(G.conduiteGrille(k * 131 + 9, jeu), g, 'la même grille toute la journée');
        }
});

test('un troupeau par jour, des étoiles, des rangs, puis le second chien', () => {
    ferme('eleveur', 100);
    for (let i = 0; i < 6; i++) bete('sheep');
    const c = G.elvEtat().chien;
    let jours = 0;
    while (G.elvRangNext()) {
        const j = G.elvJeu();
        for (const d of solution(j.g)) assert.ok(G.elvPas('jour', d));
        assert.equal(j.etoiles, 3);
        assert.equal(G.elvJourReste(), 0, 'un seul troupeau par jour');
        assert.equal(G.elvJeu().fini, true);
        G.elvMonter();
        saute(JOUR);
        jours++;
    }
    assert.equal(c.rang, ELV_RANGS.length - 1);
    assert.ok(jours > 35 && jours < 60, `${jours} jours`);
    assert.ok(Math.abs(G.elvMult(state.animals[0]) - 1.15) < 1e-9);
    assert.ok(state.animals.every(a => a.love === 5), 'les bêtes ont pris confiance');
    assert.ok(G.elvAdopter());
    assert.equal(G.elvAdopter(), false);
    assert.equal(G.elvJourReste(), 2);
    for (const d of solution(G.elvJeu().g)) G.elvPas('jour', d);
    assert.equal(G.elvAuTravail(), 'Réglisse');
    assert.equal(G.elvJeu().fini, false);
    assert.equal(fromSave(JSON.parse(serializeState(state))).eleveur.chien.rang, c.rang);
});

test('un pas repris ne compte pas au pré, mais compte au concours', () => {
    ferme('eleveur', 60);
    bete('cow');
    for (const [quoi, reste] of [['jour', 0], ['concours', 1]]) {
        const j = G.elvJeu(quoi);
        assert.ok(G.elvPas(quoi, solution(j.g)[0]));
        assert.ok(G.elvRetour(quoi));
        assert.equal(G.elvGestes(j), reste);
        assert.equal(G.elvRetour(quoi), false);
    }
    for (const d of solution(G.elvJeu('concours').g)) G.elvPas('concours', d);
    assert.ok(G.elvConcoursFait());
    assert.ok(G.elvEtat().concours.note > 85);
    assert.equal(G.elvPas('concours', 'h'), false);
    state.day += 12;
    assert.equal(G.elvConcoursPret(), false, 'une saison ne dure qu’une heure : elle ne rouvre pas le concours');
    saute(7 * JOUR);
    assert.ok(G.elvConcoursPret(), 'un concours par semaine');
});

test('la meneuse donne son caractère au pré, plus fort quand on lui ressemble', () => {
    ferme('eleveur', 20);
    const m = bete('cow', { ca: 'vive', love: 2 }),
        b = bete('cow', { ca: 'calme' });
    assert.equal(G.elvNommer(m.uid), false, 'trois cœurs d’abord');
    m.love = 3;
    assert.ok(G.elvNommer(m.uid));
    assert.equal(G.elvHumeur(0).pct, 11);
    b.ca = 'vive';
    saute(1100);
    assert.equal(G.elvHumeur(0).pct, 15);
    assert.ok(Math.abs(G.elvMult(b) - 1.15) < 1e-9);
    for (const ca of ELV_CA_IDS) assert.ok(ELV_CARACTERES[ca].max > 0 && ELV_ENVIES[ca] && SPR.ui(ELV_CARACTERES[ca].icon[1]));
    b.ca = m.ca = 'tendre';
    saute(1100);
    assert.ok(Math.abs(G.elvNaissance(0) - 0.7) < 1e-9);
    // une meneuse partie, le pré n'a plus de caractère
    m.p = 1;
    saute(1100);
    assert.equal(G.elvHumeur(0), null);
    // sans caractère noté, il ne change pas d'une lecture à l'autre
    const x = bete('goat');
    assert.equal(G.elvCaDe(x), G.elvCaDe({ ...x }));
});

test('les bêtes demandées : ni meneuse, ni bête du livre, et c’est le joueur qui choisit', () => {
    ferme('eleveur', ELV.demandes);
    const D = G.elvEtat().dem;
    const [m, l, x] = [bete('cow', { ca: 'calme', love: 4 }), bete('cow', { ca: 'calme', lg: 1 }), bete('cow', { ca: 'calme' })];
    G.elvNommer(m.uid);
    D.list = [{ type: 'cow', ca: 'calme', who: 'rose', pay: 5000 }];
    assert.deepEqual(G.elvPourDemande(D.list[0]).map(a => a.uid), [x.uid]);
    assert.equal(G.elvConfier(0, l.uid), false);
    const avant = state.money;
    assert.ok(G.elvConfier(0, x.uid));
    assert.ok(state.money >= avant + 5000);
    assert.ok(!state.animals.includes(x));
    saute(JOUR);
    assert.equal(G.elvDemandes().length, 3);
    assert.equal(new Set(D.list.map(o => o.type)).size, 3);
    for (const o of D.list) assert.ok(ANIMALS[o.type].reqLvl <= state.level && o.pay >= 1500);
});

// une race menée par un éleveur attentif : au pré, puis à l'étable de sélection, en gardant les meilleures
test('le livre : de deux bêtes jusqu’au grand Salon', () => {
    ferme('eleveur', 100);
    const [a, b] = [bete('cow'), bete('cow')];
    assert.equal(G.elvFonder({ type: 'cow', name: '', vise: 'rich', uids: [a.uid, b.uid] }), false);
    assert.equal(G.elvFonder({ type: 'cow', name: 'Bleue du Val', vise: 'rich', uids: [a.uid] }), false);
    assert.ok(G.elvFonder({ type: 'cow', name: 'Bleue du Val', vise: 'rich', uids: [a.uid, b.uid] }));
    const R = G.elvRace();
    let tours = 0,
        gen = 0;
    while (G.elvEtapeNext() && tours < 60) {
        tours++;
        const l = G.elvTroupeau().sort((x, y) => G.elvNote(y).score + y.lg * 3 - G.elvNote(x).score - x.lg * 3);
        for (let k = 0; k < 10; k++) {
            const [x, y] = [l[k % 2], l[2 + (k % Math.max(1, Math.min(3, l.length - 2)))] || l[(k + 1) % 2]];
            const petit = G.newAnimal('cow');
            petit.g = G.crossGenomes(x.g, y.g, 0.12, 'rich').g;
            petit.adult = true;
            petit.love = 5;
            G.elvNe(petit, x, y);
            state.animals.push(petit);
        }
        state.animals = G.elvTroupeau().sort((x, y) => G.elvNote(y).score + y.lg * 3 - G.elvNote(x).score - x.lg * 3).slice(0, 14);
        state.animals[0].prize = 1;
        for (const g of G.elvAEcrire()) assert.ok(G.elvEcrire(G.elvCandidates(g)[0].uid));
        gen = G.elvGenEcrite();
        const nat = G.elvRobes()[0];
        if (R.robe === null || !G.elvRobes().includes(R.robe)) assert.ok(G.elvChoisirRobe(nat));
        while (G.elvFranchir());
    }
    assert.ok(G.elvReconnue(), `étape ${R.etape}, génération ${gen}, ${JSON.stringify(G.elvConditions())}`);
    assert.ok(gen >= 12 && tours >= 11, `${tours} tours`);
    assert.equal(G.elvRaceRate(state.animals[0]), 50);
    assert.equal(G.elvPrendreCadeau(), false);
    saute(8 * JOUR);
    const c = G.ensureComice().cocardes;
    assert.ok(G.elvPrendreCadeau());
    assert.equal(G.ensureComice().cocardes, c + ELV_LIVRE.cadeauCocardes);
});

test('au livre : la moyenne des parents plus une, et les deux parents du livre', () => {
    ferme('eleveur', 40);
    const [a, b, c] = [bete('cow'), bete('cow'), bete('cow')];
    G.elvFonder({ type: 'cow', name: 'Test', vise: 'speed', uids: [a.uid, b.uid] });
    const ne = (x, y) => {
        const p = G.newAnimal('cow');
        G.elvNe(p, x, y);
        return p.lg;
    };
    assert.equal(ne(a, b), 2);
    assert.equal(ne(a, c), undefined);
    assert.equal(ne({ ...a, lg: 5 }, b), 4);
    assert.equal(ne({ ...a, lg: 7 }, { ...b, lg: 6 }), 8, 'arrondie au-dessus : la lignée ne piétine pas');
    // le livre a douze pages : au-delà, plus rien à écrire ni à gagner
    const vieille = bete('cow', { lg: 13 });
    assert.ok(!G.elvAEcrire().includes(13));
    state.animals.splice(state.animals.indexOf(vieille), 1);
    assert.equal(G.elvChoisirRobe(0), false, 'la robe attend son niveau');
    // une étape ne vient pas avant son niveau
    G.elvRace().pages = [{ gen: 9 }];
    for (let i = 0; i < 6; i++) bete('cow', { lg: 9 });
    assert.equal(G.elvFranchir(), false);
    state.level = 50;
    assert.ok(G.elvFranchir());
    // une race éteinte se relance
    state.animals = [bete('cow')];
    assert.equal(G.elvTroupeau().length, 0);
    assert.ok(G.elvEntrer(state.animals[0].uid));
});

test('les dessins se font à chaque rang et à chaque étape', () => {
    for (const s of ['printemps', 'ete', 'automne', 'hiver']) {
        ELV_RANGS.forEach((_, i) => [true, false].forEach(x => assert.doesNotMatch(elvScene(i, x, s), /NaN|undefined/)));
        ELV_ETAPES.forEach((_, i) => assert.doesNotMatch(elvCadre(i, s), /NaN|undefined/));
    }
    assert.doesNotMatch(elvPre(G.conduiteGrille(3, ELV_CONCOURS.jeu), 5, 6), /NaN|undefined/);
});

test('l’histoire finit avec la race : pas de chapitre du casino, une nouveauté à chaque dizaine', () => {
    const F = FERMES.eleveur;
    assert.ok(!F.chapitres.some(([n]) => n >= 27));
    for (const n of [40, 50, 60, 70, 80, 90, 100]) assert.ok(F.annonces[n], n);
    ferme('eleveur', 54);
    G.fermeTick();
    assert.ok(state.projects[Object.keys(state.projects)[0]]);
});

test('au pré, un petit du livre garde les bons gènes de ses parents', () => {
    ferme('eleveur', 60);
    const [a, b, c] = [bete('cow'), bete('cow'), bete('cow')];
    assert.ok(!G.elvGarde(a, b));
    G.elvFonder({ type: 'cow', name: 'Test', vise: 'rich', uids: [a.uid, b.uid] });
    assert.ok(G.elvGarde(a, b));
    assert.ok(!G.elvGarde(a, c));
    for (const x of [a, b]) for (const k in x.g.t) x.g.t[k] = [[5, 1], [5, 1]];
    for (let i = 0; i < 30; i++) {
        const g = G.naturalGenome(a, b, 'cow', G.elvGarde(a, b));
        assert.ok(Object.values(g.t).every(t => t.every(([v]) => v === 5)));
    }
});
