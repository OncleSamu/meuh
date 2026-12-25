// 1.208 : au salon les clients passent avant les réglages, et chaque façon de servir affiche son prix.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../../src/ui/views/counter.js', import.meta.url), 'utf8');

test('1.208 : les clients du salon sont au-dessus des cartes repliées', () => {
    const body = src.slice(src.indexOf('function salonBlocks()'), src.indexOf("// ---------------- l'atelier (Percolateur"));
    const seats = body.indexOf('seatCard(seats[picked]');
    assert.ok(seats > 0);
    for (const id of ['slDaily', 'slCarte', 'slSpice', 'slVitrine']) assert.ok(body.indexOf(`'${id}'`) > seats, id);
});

test('1.208 : les trois façons de servir portent leur prix', () => {
    for (const [label, price] of [
        ['Formule', 'priceFormula'],
        ['Du stock', 'priceStock'],
        ['À la main', 'priceHand'],
    ])
        assert.ok(src.includes(`serveLbl('${label}', ${price})`), label);
});
