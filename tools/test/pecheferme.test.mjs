// 1.299 : la ferme du pêcheur : le bateau, les sorties au large, la marée, les légendes et la criée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { state, setState, newState, fromSave, serializeState, setStore } from '../../src/core/state.js';
import * as G from '../../src/systems/index.js';
import { ITEMS } from '../../src/data/items.js';
import { VILLAGERS } from '../../src/data/village.js';
import { PCH, BATEAUX, SORTIE, MERS, EQUIPAGE, CARTE, LEGENDES, LEG_INDICES, COMBAT, GESTES_MER, MAREE, PIED, CRIEE } from '../../src/data/pecheferme.js';
import { now, setClock } from '../../src/core/clock.js';
import { SPR } from '../../src/art/index.js';
import { bateauScene, LEGENDES_ART } from '../../src/art/peche/pecheferme.js';
import { memStore } from './helpers.mjs';

let decale = 0;
setClock(() => Date.now() + decale);
const ferme = (id, lvl, age = 0) => {
    setStore(memStore());
    setState(newState());
    G.poserFerme();
    G.loadGame();
    G.choisirFerme(id);
    state.level = lvl;
    state.money = 1e9;
    G.ensurePond();
    if (id === 'pecheur') G.pch().bateau.age = age;
    return state;
};
// avancer l'horloge jusqu'à une phase de la marée (0 : pleine mer, 0,5 : basse mer)
const phase = p => (decale += (((p - (now() % MAREE.cycle) / MAREE.cycle) % 1) + 1) % 1 * MAREE.cycle + 1000);
// une sortie dont on choisit la carte
const carte = cases => {
    assert.ok(G.pchPartir());
    const S = G.pch().sortie;
    S.t = S.t.map(() => '.');
    for (const [i, c] of Object.entries(cases)) S.t[i] = c;
    return S;
};
const devant = G.PCH_DEPART - SORTIE.cols;
test.afterEach(() => {
    decale = 0;
    setState(newState());
    G.poserFerme();
});

test('ailleurs, rien de tout cela n’existe', () => {
    for (const id of [null, 'arbo']) {
        ferme(id, 100);
        for (const f of ['pchBateauOpen', 'pchSortieOpen', 'pchMareeOpen', 'pchPiedPret', 'pchLegOpen', 'pchCrieeOpen', 'pchCrieePrete', 'pchEquipageOpen', 'pchBateauPret', 'pchSortiePrete', 'pchAuLarge', 'pchPret', 'pchVues']) assert.equal(!!G[f](), false, f);
        assert.equal(G.pchPrix('tuna'), 1);
        G.sellPrice('tuna');
        assert.equal(state.peche, null);
        assert.ok(!G.unlocksAt(48).some(u => /criée/.test(u.name)));
    }
    ferme('pecheur', 48);
    assert.ok(G.unlocksAt(48).some(u => /criée/.test(u.name)));
});

test('les données se tiennent', () => {
    for (const B of BATEAUX.slice(1)) for (const id in B.need) assert.ok(ITEMS[id], id);
    for (const M of MERS) {
        for (const [id] of M.fish) assert.ok(ITEMS[id], id);
        assert.ok(M.lvl >= BATEAUX[M.bat].lvl, `${M.name} s'ouvre avec son bateau`);
    }
    for (const l of LEGENDES) {
        const M = MERS.find(m => m.id === l.mer);
        assert.ok(M && l.lvl >= M.lvl && l.clues.length === LEG_INDICES, l.id);
        assert.ok(LEGENDES_ART[l.id](), l.id);
    }
    for (const id in CARTE.gems) assert.ok(ITEMS[id]);
    for (const v of CRIEE.buyers) assert.ok(VILLAGERS[v] && SPR.villager(v), v);
    BATEAUX.forEach((_, i) => assert.ok(!/NaN|undefined/.test(bateauScene(i, 0.3))));
    const F = G.unlocksAt;
    ferme('pecheur', 100);
    for (const n of [PCH.bateau, PCH.sortie, PCH.maree, PCH.legendes, PCH.criee, PCH.equipage, PCH.carte, 100]) assert.ok(F(n).length, n);
});

test('le bateau traverse ses dix âges', () => {
    ferme('pecheur', 100);
    assert.equal(G.pchSortieOpen(), false, 'une épave ne part pas');
    for (const B of BATEAUX.slice(1)) {
        assert.equal(G.pchConstruire(), false);
        for (const [id, n] of Object.entries(B.need)) {
            state.inventory[id] = n - 1;
            assert.ok(G.pchApporter(id));
            assert.equal(G.pchApporter(id), false);
            state.inventory[id] = 5;
            assert.ok(G.pchApporter(id));
            assert.equal(state.inventory[id], 4, 'juste ce qu’il faut');
        }
        const avant = state.money;
        assert.ok(G.pchConstruire());
        assert.equal(avant - state.money, B.coins);
        assert.equal(G.pchBateau().name, B.name);
    }
    assert.equal(G.pchBateauNext(), null);
    assert.equal(G.pchBateauPret(), false);
    ferme('pecheur', 10);
    for (const [id, n] of Object.entries(BATEAUX[1].need)) (state.inventory[id] = n), G.pchApporter(id);
    assert.equal(G.pchBateauPret(), false, 'on prépare avant, on met à l’eau au bon niveau');
});

test('une sortie : la carte est complète, sans écueil devant le port', () => {
    ferme('pecheur', 60, 5);
    for (let k = 0; k < 40; k++) {
        assert.ok(G.pchPartir());
        const S = G.pch().sortie,
            n = c => S.t.filter(x => x === c).length;
        assert.deepEqual([n('b'), n('r'), n('c'), n('e'), n('p'), n('o')], [SORTIE.bancs, SORTIE.recifs, SORTIE.courants, SORTIE.epaves, SORTIE.phares, SORTIE.bouteilles]);
        assert.equal(S.t[G.PCH_DEPART], '.');
        assert.ok(G.pchVoisins(G.PCH_DEPART).every(i => S.t[i] !== 'r'));
        assert.equal(G.pchPartir(), false);
        assert.ok(G.pchRentrer());
        assert.equal(G.pchPartir(), false, 'il faut se reposer');
        decale += SORTIE.every + 1000;
    }
});

test('au large : bancs, écueil, courant, épave, phare', () => {
    ferme('pecheur', 60, 5);
    phase(0.25);
    const a = devant,
        S = carte({ [a]: 'b', [a - 1]: 'r', [a - 7]: 'c', [a - 6]: 'e', [a - 5]: 'p', 0: 'b', 5: 'r' });
    const pas = S.left;
    assert.equal(G.pchBancsAutour(G.PCH_DEPART), 1);
    assert.equal(G.pchAller(0), false, 'trop loin');
    assert.ok(G.pchAller(a));
    assert.ok(G.pchCale() > 0);
    assert.equal(G.pchBancsAutour(G.PCH_DEPART), 1, 'un banc pêché compte encore');
    assert.ok(G.pchAller(a - 1));
    assert.equal(S.left, pas - 2 - SORTIE.recifPas);
    assert.ok(G.pchAller(a - 7));
    assert.equal(S.left, pas - 2 - SORTIE.recifPas + SORTIE.courantPas);
    assert.ok(G.pchAller(a - 6));
    assert.ok(S.coins > 0);
    assert.ok(G.pchAller(a - 5));
    assert.deepEqual([...S.sait].sort(), [0, 5]);
    const got = { ...S.got },
        c = state.money;
    assert.ok(G.pchRentrer());
    assert.equal(state.money - c, S.coins);
    for (const id in got) assert.equal(state.inventory[id], got[id]);
    assert.equal(G.pch().sortie, null);
});

test('la cale a un fond, et les milles s’arrêtent à zéro', () => {
    ferme('pecheur', 60, 5);
    const S = carte(Object.fromEntries(Array.from({ length: 36 }, (_, i) => [i, 'b'])));
    S.left = 99;
    for (let i = 0; i < 35; i++) {
        const v = G.pchVoisins(S.pos).find(j => !S.vu.includes(j)) ?? G.pchVoisins(S.pos)[0];
        G.pchAller(v);
        assert.ok(G.pchCale() <= G.pchBateau().cale);
    }
    S.left = 1;
    const v = G.pchVoisins(S.pos).find(j => !S.vu.includes(j)) ?? G.pchVoisins(S.pos)[0];
    S.vu = [];
    S.t[v] = 'r';
    G.pchAller(v);
    assert.equal(S.left, 0);
    assert.equal(G.pchAller(G.pchVoisins(S.pos)[0]), false);
});

test('trois bouteilles, une rencontre, et la légende rejoint le mur', () => {
    ferme('pecheur', 60, 5);
    const l = LEGENDES[0];
    G.pch().leg[l.id] = { ind: 2, kg: 0 };
    let S = carte({ [devant]: 'o' });
    G.pchAller(devant);
    assert.equal(G.pch().leg[l.id].ind, 3);
    G.pchRentrer();
    assert.equal(G.pchLegendePrete('baie').id, l.id);
    decale += SORTIE.every + 1000;
    // trois erreurs : elle s'échappe, et reste à chercher
    S = carte({ [devant]: 'L' });
    G.pchAller(devant);
    assert.equal(G.pchRentrer(), false, 'pas pendant le combat');
    const faux = () => Object.keys(GESTES_MER).find(g => g !== G.pchCombat().g);
    for (let i = 0; i <= COMBAT.max; i++) assert.ok(G.pchGeste(faux()));
    assert.equal(G.pchCombat(), null);
    assert.equal(G.pchVues(), 0);
    G.pchRentrer();
    decale += SORTIE.every + 1000;
    assert.ok(G.pchPartir());
    S = G.pch().sortie;
    assert.equal(S.t.filter(x => x === 'L').length, 1, 'elle est sur la carte suivante');
    S.t[devant] = 'L';
    G.pchAller(devant);
    const prix = G.sellPrice('tuna'),
        c = state.money;
    for (let i = 0; i < COMBAT.need; i++) assert.ok(G.pchGeste(G.pchCombat().g));
    assert.equal(state.money - c, l.coins);
    assert.equal(G.pchVues(), 1);
    assert.equal(G.pchPrix('tuna'), 1.01);
    assert.equal(G.pchPrix('wheat'), 1);
    assert.ok(G.sellPrice('tuna') >= prix);
    assert.notEqual((G.pchLegendePrete('baie') || {}).id, l.id);
});

test('la Grande Dame attend la Belle Marée et les onze autres', () => {
    ferme('pecheur', 100, 9);
    for (const l of LEGENDES) G.pch().leg[l.id] = { ind: 3, kg: l.id === 'baleine' ? 0 : 5 };
    assert.equal(G.pchLegendePrete('bout').id, 'baleine');
    G.pch().bateau.age = 8;
    assert.equal(G.pchLegendePrete('bout'), null);
    G.pch().bateau.age = 9;
    G.pch().leg.homard.kg = 0;
    assert.equal(G.pchLegendePrete('bout'), null);
});

test('le trésor : quatre morceaux, un coffre, et la carte repart à zéro', () => {
    ferme('pecheur', 80, 7);
    G.pch().carte = CARTE.parts;
    assert.ok(G.pchPartir());
    const S = G.pch().sortie;
    assert.equal(S.t.filter(x => x === 'T').length, 1);
    S.t[devant] = 'T';
    G.pchAller(devant);
    assert.equal(G.pch().carte, 0);
    assert.equal(S.coins, CARTE.coins(80));
    assert.equal(state.inventory.ruby, 2);
});

test('la marée : le sable à marée basse, deux milles de plus à marée haute', () => {
    ferme('pecheur', 30, 2);
    phase(0);
    assert.equal(G.pchMaree().id, 'haute');
    assert.equal(G.pchPied(), null);
    assert.equal(G.pchCreuser(0), false);
    const haut = G.pchAutonomie();
    assert.ok(Math.abs(((G.pchBasseDans() % MAREE.cycle) / MAREE.cycle) - 1 / 3) < 1e-6);
    phase(0.5);
    assert.equal(G.pchMaree().id, 'basse');
    assert.equal(haut - G.pchAutonomie(), SORTIE.hautePas);
    const P = G.pchPied();
    assert.equal(P.sol.filter(x => x[0] === '*').length, PIED.trous);
    P.sol.map((x, i) => i).sort((a, b) => (P.sol[b][0] === '*') - (P.sol[a][0] === '*')).slice(0, PIED.coups).forEach(i => assert.ok(G.pchCreuser(i)));
    assert.equal(G.pchPiedPret(), false);
    assert.ok((state.inventory.shrimp || 0) + (state.inventory.crayfish || 0) > 0);
    decale += MAREE.cycle;
    assert.equal(G.pchPied().vu.length, 0, 'la marée suivante refait la plage');
});

test('l’équipage aide pour de bon', () => {
    ferme('pecheur', 100, 9);
    phase(0.5);
    const pas = G.pchAutonomie();
    for (const id in EQUIPAGE) {
        assert.ok(G.pchEmbaucher(id));
        assert.equal(G.pchEmbaucher(id), false);
    }
    assert.equal(G.pchAutonomie(), pas + 3);
    const S = carte({ [devant - 6]: 'r' });
    G.pchAller(devant);
    assert.ok(S.sait.includes(devant - 6));
});

test('la criée : trois lots, le prix monte ou tout le monde part', () => {
    ferme('pecheur', 50, 4);
    state.inventory.tuna = 100;
    assert.ok(G.pchPresenter('tuna'));
    assert.equal(G.pchPresenter('tuna'), false, 'un lot à la fois');
    assert.equal(state.inventory.tuna, 90);
    const p = G.pchLotPrix(),
        c = state.money;
    assert.equal(G.pchVendreLot(), p);
    assert.equal(state.money - c, p);
    G.pchPresenter('tuna');
    const L = G.pchCriee().lot;
    for (let i = 0; i < 200 && G.pchCriee().lot; i++) {
        G.pchAttendre();
        assert.ok(L.mult <= CRIEE.max);
    }
    assert.equal(G.pchCriee().lot, null);
    assert.equal(L.mult, CRIEE.floor);
    G.pchPresenter('tuna');
    G.pchVendreLot();
    assert.equal(G.pchPresenter('tuna'), false, 'trois lots par jour');
    decale += 86400000;
    assert.ok(G.pchPresenter('tuna'));
});

test('la criée rapporte un peu plus que le marché, sans excès', () => {
    ferme('pecheur', 50, 4);
    // la meilleure règle simple : adjuger au bout de n attentes
    const moy = n => {
        let t = 0;
        for (let k = 0; k < 1500; k++) {
            state.inventory.tuna = 10;
            G.pch().criee = { day: 0, left: 0, lot: null };
            G.pchPresenter('tuna');
            const L = G.pchCriee().lot;
            for (let i = 0; i < n && G.pchCriee().lot; i++) G.pchAttendre();
            if (G.pchCriee().lot) G.pchVendreLot();
            t += L.mult;
        }
        return t / 1500;
    };
    const best = Math.max(...[1, 2, 3, 4, 5, 6].map(moy));
    assert.ok(best > 1.15 && best < 1.9, `meilleure moyenne ${best}`);
});

test('la sauvegarde garde tout', () => {
    ferme('pecheur', 60, 5);
    G.pchPartir();
    G.pchAller(devant);
    const avant = JSON.stringify(G.pch());
    setState(fromSave(JSON.parse(serializeState(state))));
    assert.equal(JSON.stringify(G.pch()), avant);
});
