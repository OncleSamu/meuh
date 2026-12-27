// Ce que partagent les deux tables du salon des cartes (1.281) : une carte posée, une mise, le rythme de la donne.
import { fmt } from '../../core/format.js';
import { CHIPS } from '../../data/casino.js';
import * as G from '../../systems/index.js';
import { CARD_BACK, cardFace, cardMini } from '../../art/casino/cartes.js';
import { chipAt } from '../../art/casino/plaques.js';
import { reduceMotion } from '../fx.js';
import { markDirty, refresh } from '../app.js';
import { topSheet } from '../sheets.js';
import { art, ico } from '../icons.js';

// à la table, on lit les plaques à l'unité près
export const exact = n => (n < 1e6 ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f') : fmt(n));
export const pickLine = list => list[Math.floor(Math.random() * list.length)];

// une carte sur le tapis. Ce qui change en cours de main (éclairée, éteinte) va sur le bloc : la carte n'est pas redonnée.
// c : son numéro, ou -1 de dos ; pos : ses variables CSS
export const cardHtml = (c, pos, { mini = false, flip = false } = {}) =>
    `<div class="pc" style="${pos}"><div class="pc-in${flip ? ' flip' : ''}">${c < 0 ? CARD_BACK : mini ? cardMini(c) : cardFace(c)}</div></div>`;

// une pile de plaques et sa valeur
export function pileHtml(v) {
    const n = Math.min(5, 1 + Math.floor(Math.log2(1 + v / G.chipFor(v).v)));
    let s = '';
    for (let i = 0; i < n; i++) s += chipAt(16, 21 + (n - 1) * 1.5 - i * 3, 11, G.chipFor(v));
    return `<svg class="ct-pile" viewBox="0 0 32 42" aria-hidden="true">${s}</svg><b>${exact(v)}</b>`;
}
export const rackHtml = (act, cur, purse) =>
    `<div class="rl-rack" role="radiogroup" aria-label="Valeur de la plaque">${CHIPS.map(
        c => `<button role="radio" aria-checked="${c.v === cur}" class="${c.v === cur ? 'on' : ''}" data-act="${act}" data-v="${c.v}" aria-label="${c.v} plaques"${c.v > purse ? ' data-short' : ''}>${art('ui', 'casChip' + c.v)}</button>`,
    ).join('')}</div>`;
export const purseHtml = n => `<button class="rl-purse" data-act="casTab" data-v="caisse" aria-label="Aller à la caisse">${ico(['ui', 'casPlaques'])}<b>${exact(n)}</b></button>`;

// Le rythme : une étape du jeu, un dessin, une pause. La partie s'arrête quand la table est fermée et reprend à la réouverture.
export function dealer(name, step) {
    const D = { timer: 0, fast: false };
    const run = () => {
        D.timer = 0;
        const top = topSheet();
        if (!top || top.name !== name) return;
        const wait = step();
        if (wait < 0) {
            D.fast = false;
            markDirty();
            return refresh();
        }
        refresh();
        D.go(wait);
    };
    D.go = wait => {
        if (D.timer) return;
        D.timer = setTimeout(run, D.fast ? 70 : reduceMotion() ? Math.min(wait, 220) : wait);
    };
    D.stop = () => {
        clearTimeout(D.timer);
        D.timer = 0;
        D.fast = false;
    };
    return D;
}
