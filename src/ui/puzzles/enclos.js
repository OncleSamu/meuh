// Les Enclos : on glisse le doigt d'un coin à l'autre pour poser un enclos, on le touche pour l'enlever.
import { s } from '../../core/format.js';
import { PEN_BEASTS } from '../../data/enclos.js';
import { penBoardArt, pondArt, saladArt } from '../../art/enclos.js';
import * as G from '../../systems/index.js';
import { byId } from '../dom.js';
import { art, ico } from '../icons.js';
import { thing } from './thing.js';

const START = 'Glissez le doigt d’un coin à l’autre d’un enclos.';
const cases = n => `${n} case${s(n)}`;

function reason(f, r) {
    const b = f.beast && PEN_BEASTS[f.beast.type];
    return {
        empty: () => 'Il faut une bête dans l’enclos.',
        many: () => 'Une seule bête par enclos.',
        size: () => `${b.name} veut ${cases(b.n)}, pas ${r.w * r.h}.`,
        noPond: () => 'Le canard veut une mare dans son enclos.',
        pond: () => `La mare est pour le canard, pas pour ${b.name.replace(/^L/, 'l')}.`,
        salad: () => 'La chèvre mangerait les salades.',
    }[f.why]();
}

const legend = g =>
    `<div class="pen-who">${Object.entries(PEN_BEASTS)
        .filter(([t]) => g.beasts.some(b => b.type === t))
        .map(
            ([t, d]) =>
                `<span>${ico(['animal', t])}<b>${d.n}</b>${d.pond ? `<span class="pen-sm">${pondArt()}</span>` : d.noSalad ? `<span class="pen-sm no">${saladArt()}</span>` : ''}</span>`,
        )
        .join('')}</div>`;

const rectOf = (a, b, N) => {
    const [x0, y0, x1, y1] = [a % N, Math.floor(a / N), b % N, Math.floor(b / N)];
    return { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0) + 1, h: Math.abs(y1 - y0) + 1 };
};
// l'enclos en train d'être tracé
function ghost(m) {
    const el = byId('penghost');
    if (!el) return;
    const { g } = G.puzzleGame('enclos', m.size),
        r = rectOf(m.from, m.at, g.N),
        pct = v => `${(v / g.N) * 100}%`;
    el.hidden = false;
    Object.assign(el.style, { left: pct(r.x), top: pct(r.y), width: pct(r.w), height: pct(r.h) });
    el.classList.toggle('ok', !G.penFault(g, r));
    el.classList.toggle('low', r.y === 0);
    el.firstChild.textContent = cases(r.w * r.h);
}

export const enclosUi = {
    rule: ({ g }) =>
        `<p>Partagez tout le pré en enclos rectangulaires, <b>une seule bête dans chacun</b>. Le chiffre dit combien de cases elle veut.</p>${legend(g)}<p>Le canard veut une mare. La chèvre, elle, ne doit pas avoir de salades.</p>`,
    board({ p, g }) {
        const home = new Set(p.pens.flatMap(r => G.penCells(r, g.N)));
        const beast = (b, i) =>
            thing(
                g,
                b.c,
                `<i style="animation-delay:${(i % 5) * 0.09}s">${art('animal', b.type)}</i><b>${PEN_BEASTS[b.type].n}</b>`,
                `beast${home.has(b.c) ? ' home' : ''}`,
            );
        return (
            penBoardArt(g, p.pens) +
            g.ponds.map(c => thing(g, c, pondArt())).join('') +
            g.salads.map(c => thing(g, c, saladArt())).join('') +
            g.beasts.map(beast).join('') +
            '<div id="penghost" hidden><b></b></div>'
        );
    },
    line: ({ p }, size) => ({ t: p.pens.length ? `Encore ${cases(G.penLeft(size))} à clôturer.` : START }),
    blank: ({ p }) => !p.pens.length,
    won: ({ g }) => ({ t: 'Chacun est chez soi', sub: `${g.beasts.length} bêtes installées` }),
    hint(size, at) {
        const r = G.penHint(size, at);
        if (!r) return null;
        const t = r.bad
            ? r.bad > 1
                ? `${r.bad} enclos bloquaient les autres : ils sont retirés.`
                : 'Un enclos bloquait les autres : il est retiré.'
            : `${PEN_BEASTS[r.type].name} n’avait qu’un enclos possible.`;
        return { note: { t }, won: r.won };
    },
    down: ghost,
    move: ghost,
    up(m) {
        const { g } = G.puzzleGame('enclos', m.size),
            r = rectOf(m.from, m.at, g.N);
        if (r.w * r.h === 1) return G.removePen(m.size, r.x, r.y) ? { changed: true } : { note: { t: START } };
        const res = G.placePen(m.size, r, byId('penin'));
        return res.fault ? { note: { t: reason(res.fault, r), bad: true } } : { changed: true, won: res.won };
    },
};
