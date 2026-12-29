// 1.287 : les cartes MeuhCG se lisent en entier, et les textes du jeu gardent la taille minimale du guide UX.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { TCG_VARIANTS } from '../../src/data/tcg.js';

const read = f => fs.readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8');

test('1.287 : aucun texte sous 0.68 rem dans les styles MeuhCG', () => {
    for (const f of ['95-tcg.css', '95-tcg2.css', '95-tcg3.css'])
        for (const [, n] of read(`styles/${f}`).matchAll(/font-size: (0?\.\d+)rem/g)) assert.ok(+n >= 0.68, `${f} : ${n}rem`);
});

test('1.287 : une édition se nomme par un mot entier, sans abréviation', () => {
    for (const v of Object.values(TCG_VARIANTS)) assert.ok(!v.short.includes('.') && v.name.toLowerCase().startsWith(v.short.toLowerCase()), v.id);
});

test('1.287 : la liste « Vos autres cartes » du Classique ne reprend pas celles du deck, et les listes ont des pages', () => {
    const src = read('ui/sheets/tcg.js');
    assert.match(src, /if \(T\.deck\.includes\(c\.id\)\) return false;/);
    for (const k of ['tcgBinder', 'tcgDeck5', 'tcgDeck8']) assert.ok(src.includes(`page('${k}'`), k);
    assert.ok(!/binderLimit|deckLimit|tcgMore/.test(src));
});
