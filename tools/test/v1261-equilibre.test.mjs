// 1.261 : MeuhCG remis d'aplomb. Des adversaires qui peuvent jouer leur deck, un niveau qui suit son étiquette, des Secrètes dessinées une par une.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TCG_CARD_BY_ID, TCG_CARDS, TCG_VILLAGER_DUELS } from '../../src/data/tcg.js';
import { tcgCardClashStats } from '../../src/data/tcg-clash.js';
import { tcgOppClashDeck } from '../../src/systems/tcg-clash.js';
import { SPR } from '../../src/art/index.js';
import { SECRET_SCENES } from '../../src/art/tcg-secrets-bg.js';
import { rateAgainst, seeded } from '../dev/check-tcg.mjs';

const real = Math.random;
test.afterEach(() => (Math.random = real));

test('chaque adversaire a un deck de 8 cartes différentes et de quoi jouer dès le premier tour', () => {
    Math.random = seeded(7);
    for (const o of TCG_VILLAGER_DUELS)
        for (let k = 0; k < 20; k++) {
            const deck = tcgOppClashDeck(o);
            assert.equal(new Set(deck).size, 8, `${o.name} : 8 cartes différentes`);
            const energy = deck.map(id => tcgCardClashStats(TCG_CARD_BY_ID[id]).energy);
            assert.ok(energy.filter(e => e <= 2).length >= 5, `${o.name} : au moins 5 cartes à 1 ou 2 énergies (${energy})`);
            assert.ok(energy.filter(e => e === 4).length <= 2, `${o.name} : au plus 2 cartes à 4 énergies (${energy})`);
        }
});

test('le niveau suit l’étiquette, de Facile à Maître', () => {
    Math.random = seeded(3);
    const mean = d => {
        const l = TCG_VILLAGER_DUELS.filter(o => o.diff === d);
        return l.reduce((s, o) => s + rateAgainst(o, 15, 48, 0.15, 6), 0) / l.length;
    };
    const [facile, moyen, , maitre] = [1, 2, 3, 4].map(mean);
    assert.ok(facile > moyen && moyen > maitre, `Facile ${facile}, Moyen ${moyen}, Maître ${maitre}`);
    assert.ok(facile > 0.65, 'un joueur modeste bat souvent les Faciles');
    assert.ok(maitre > 0.2 && maitre < 0.7, 'un Maître résiste sans être imbattable');
});

test('chaque Secrète a son dessin et sa scène, visibles partout sans teinte', () => {
    const secrets = TCG_CARDS.filter(c => c.rarity === 'S');
    assert.equal(Object.keys(SECRET_SCENES).length, secrets.length);
    const seen = new Set();
    for (const c of secrets) {
        assert.deepEqual(c.spr, ['ui', `tcg_${c.id}`]);
        assert.equal(c.look, null, `${c.name} : pas de filtre de couleur`);
        const svg = SPR.ui(`tcg_${c.id}`);
        assert.ok(svg.length > 800 && !/undefined|NaN/.test(svg + SECRET_SCENES[c.id]), `${c.name} : dessin valide`);
        seen.add(svg);
    }
    assert.equal(seen.size, secrets.length, 'tous différents');
});
