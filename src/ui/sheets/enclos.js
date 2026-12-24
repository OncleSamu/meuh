// 1.257 : Les Enclos, dans leur tiroir. On glisse le doigt d'un coin à l'autre pour poser un enclos, on le touche pour l'enlever.
import { fmt, s } from '../../core/format.js';
import { sfx, buzz } from '../../core/bus.js';
import { PEN_BEASTS, PEN_SIZES } from '../../data/enclos.js';
import { penBoardArt, pondArt, saladArt } from '../../art/enclos.js';
import * as G from '../../systems/index.js';
import { actions, byId } from '../dom.js';
import { art, COIN, ico } from '../icons.js';
import { btn, segmented } from '../kit.js';
import { defineSheet, render as renderSheets, topSheet } from '../sheets.js';
import { save, ui } from '../app.js';

const START = 'Glissez le doigt d’un coin à l’autre d’un enclos.';
const size = () => (PEN_SIZES[ui.sel.pens] ? ui.sel.pens : (ui.sel.pens = Object.keys(PEN_SIZES).find(k => !G.enclosDone(k)) || 'petite'));
let note = null, // { t, bad } : la dernière remarque
    drag = null;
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

function board(p, g) {
    const pct = v => `${(v / g.N) * 100}%`,
        home = new Set(p.pens.flatMap(r => G.penCells(r, g.N)));
    const thing = (c, html, cls = '') => `<span class="pen-it${cls}" style="left:${pct(c % g.N)};top:${pct(Math.floor(c / g.N))}">${html}</span>`;
    return `<div class="pen-board${p.won ? ' won' : ''}" style="--n:${g.N}"><div class="pen-in" id="penin">${penBoardArt(g, p.pens)}${g.ponds.map(c => thing(c, pondArt())).join('')}${g.salads.map(c => thing(c, saladArt())).join('')}${g.beasts
        .map((b, i) =>
            thing(b.c, `<i style="animation-delay:${(i % 5) * 0.09}s">${art('animal', b.type)}</i><b>${PEN_BEASTS[b.type].n}</b>`, ` beast${home.has(b.c) ? ' home' : ''}`),
        )
        .join('')}<div id="penghost" hidden><b></b></div></div></div>`;
}
const legend = g =>
    `<div class="pen-who">${Object.entries(PEN_BEASTS)
        .filter(([t]) => g.beasts.some(b => b.type === t))
        .map(
            ([t, d]) =>
                `<span>${ico(['animal', t])}<b>${d.n}</b>${d.pond ? `<span class="pen-sm">${pondArt()}</span>` : d.noSalad ? `<span class="pen-sm no">${saladArt()}</span>` : ''}</span>`,
        )
        .join('')}</div>`;

defineSheet('enclos', {
    title: 'Les Enclos',
    cls: 'pen-sheet',
    open() {
        note = null;
        drag = null;
    },
    render() {
        const k = size(),
            { p, g } = G.penGame(k),
            left = G.penLeft(k),
            pay = G.penPay(k),
            streak = G.enclosStreak();
        const line = note ? note.t : p.pens.length ? `Encore ${cases(left)} à clôturer.` : START;
        const gain = ({ coins, xp }) => `<span class="pen-gain">${fmt(coins)} ${COIN()}</span><span class="pen-gain">${fmt(xp)} ${ico(['ui', 'star'])}</span>`;
        return [
            [
                'size',
                segmented(
                    Object.entries(PEN_SIZES).map(([id, d]) => [id, d.name, G.enclosDone(id) ? ['ui', 'check'] : null]),
                    k,
                    'penSize',
                ),
            ],
            [
                'rule',
                `<div class="card pen-rule"><p>Partagez tout le pré en enclos rectangulaires, <b>une seule bête dans chacun</b>. Le chiffre dit combien de cases elle veut.</p>${legend(g)}<p>Le canard veut une mare. La chèvre, elle, ne doit pas avoir de salades.</p></div>`,
            ],
            ['board', board(p, g)],
            [
                'foot',
                p.won
                    ? `<div class="card pen-win"><b>Chacun est chez soi</b><p>${g.beasts.length} bêtes installées, ${p.hints ? `avec ${p.hints} indice${s(p.hints)}` : 'sans aucun indice'}.</p>${p.got ? `<p>${gain(p.got)}</p>` : ''}${streak > 1 ? `<p>${streak} jours de suite</p>` : ''}${btn('Une autre grille', { act: 'penNext', kind: 'green', wide: true })}</div>`
                    : `<div class="pen-say${note && note.bad ? ' bad' : ''}" role="status">${line}</div><div class="pen-two">${btn('Tout effacer', { act: 'penClear', disabled: !p.pens.length })}${btn('Un indice', { act: 'penHint', kind: 'gold' })}</div><p class="card-sub center">${p.k ? 'Grille en plus, pour le plaisir.' : `Grille du jour : ${gain(pay)}, un quart de moins par indice`}</p>`,
            ],
        ];
    },
});

// ---------------- le doigt ----------------
const cellAt = e => {
    const b = byId('penin').getBoundingClientRect(),
        N = G.penGame(size()).g.N,
        k = v => Math.max(0, Math.min(N - 1, Math.floor(v * N)));
    return [k((e.clientX - b.left) / b.width), k((e.clientY - b.top) / b.height)];
};
const rectOf = d => ({ x: Math.min(d.x0, d.x1), y: Math.min(d.y0, d.y1), w: Math.abs(d.x1 - d.x0) + 1, h: Math.abs(d.y1 - d.y0) + 1 });
function ghost() {
    const el = byId('penghost');
    if (!el) return;
    el.hidden = !drag;
    if (!drag) return;
    const { g } = G.penGame(size()),
        r = rectOf(drag),
        pct = v => `${(v / g.N) * 100}%`;
    Object.assign(el.style, { left: pct(r.x), top: pct(r.y), width: pct(r.w), height: pct(r.h) });
    el.classList.toggle('ok', !G.penFault(g, r));
    el.classList.toggle('low', r.y === 0);
    el.firstChild.textContent = cases(r.w * r.h);
}
function after(res) {
    if (res.won) {
        sfx('level');
        buzz(30);
    } else sfx('click');
    save();
}
function drop() {
    const r = rectOf(drag),
        k = size();
    drag = null;
    ghost();
    if (r.w * r.h === 1) {
        note = null;
        if (G.removePen(k, r.x, r.y)) after({});
        else note = { t: START };
    } else {
        const res = G.placePen(k, r, byId('penin'));
        note = res.fault ? { t: reason(res.fault, r), bad: true } : null;
        if (!res.fault) after(res);
    }
    renderSheets();
}

export function setupEnclos() {
    actions({
        penSize: (el, d) => {
            ui.sel.pens = d.v;
            note = null;
        },
        penClear: () => {
            G.clearPens(size());
            note = null;
            save();
        },
        penHint: el => {
            const res = G.penHint(size(), el);
            if (!res) return;
            note = {
                t: res.bad
                    ? res.bad > 1
                        ? `${res.bad} enclos bloquaient les autres : ils sont retirés.`
                        : 'Un enclos bloquait les autres : il est retiré.'
                    : `${PEN_BEASTS[res.type].name} n’avait qu’un enclos possible.`,
            };
            after(res);
        },
        penNext: () => {
            G.nextPens(size());
            note = null;
            save();
        },
    });
    // écoutés sur le document : le pré est redessiné à chaque enclos posé
    document.addEventListener('pointerdown', e => {
        if (drag || !e.isPrimary || !e.target.closest || !e.target.closest('.pen-board') || G.penGame(size()).p.won) return;
        const [x, y] = cellAt(e);
        drag = { x0: x, y0: y, x1: x, y1: y };
        ghost();
    });
    document.addEventListener('pointermove', e => {
        if (!drag || !e.isPrimary || !byId('penin')) return;
        const [x, y] = cellAt(e);
        if (x === drag.x1 && y === drag.y1) return;
        drag.x1 = x;
        drag.y1 = y;
        ghost();
    });
    document.addEventListener('pointerup', e => {
        if (!drag || !e.isPrimary) return;
        const top = topSheet();
        if (top && top.name === 'enclos' && byId('penin')) drop();
        else drag = null;
    });
    document.addEventListener('pointercancel', () => {
        drag = null;
        ghost();
    });
}
