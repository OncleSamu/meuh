// 1.236 : la lanterne du champ, accrochée à la clôture : la vraie bougie y fond, et sa fiche dit l'effet en cours.
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { formatDuration } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { AMBIANCES } from '../../data/candles.js';
import { candleSvg, lanternSvg } from '../../art/candles.js';
import * as G from '../../systems/index.js';
import { actions, byId, esc, patch } from '../dom.js';
import { ico } from '../icons.js';
import { btn, empty, timer, toggle } from '../kit.js';
import { defineSheet, closeSheet } from '../sheets.js';
import { go } from '../app.js';
import { fxLine, stars } from './candles.js';

// la cire baisse par quarantièmes : le dessin ne change que lorsqu'on peut le voir
const leftOf = l => Math.ceil((G.lampLeft() / l.total) * 40) / 40;
const flameCol = l => l.layers[G.layerAt(l, G.lampLeft())].col;

export const LANTERN = '<button id="lantern" class="lantern" data-act="open" data-sheet="lantern" hidden></button>';
export function renderLantern() {
    const el = byId('lantern');
    if (!el) return;
    el.hidden = !G.perfumeOpen();
    if (el.hidden) return;
    const l = G.lamp(),
        on = G.lampOn();
    el.classList.toggle('lit', on);
    const label = !l ? 'Lanterne du champ, vide' : on ? `Lanterne du champ : ${l.name} brûle` : `Lanterne du champ : ${l.name}, éteinte`;
    if (el.getAttribute('aria-label') !== label) el.setAttribute('aria-label', label);
    patch(el, l ? lanternSvg(l, { left: leftOf(l), lit: on ? flameCol(l) : null }) : lanternSvg());
}

function burning(l) {
    const on = l.on,
        left = G.lampLeft(),
        k = G.layerAt(l, left),
        step = l.total / l.layers.length;
    const nextAt = left - (l.total - (k + 1) * step);
    const amb = l.amb && AMBIANCES.find(a => a.id === l.amb);
    const plain = !l.cid;
    return `<div class="card cd-lamp${on ? ' on' : ''}">
        <div class="cd-lamp-pic">${lanternSvg(l, { left: leftOf(l), lit: on ? flameCol(l) : null })}</div>
        <div class="card-main"><div class="card-title">${esc(l.name)}${plain ? '' : ` ${stars(l.stars)}`}</div>
            ${plain ? '<div class="card-sub">Une bougie de la Savonnerie : elle éclaire la clôture, sans autre effet.</div>' : `<div class="cd-now">${fxLine(l.layers[k].fam, l.stars, l.power, on ? 'now' : '')}</div>`}
            ${amb ? `<div class="card-sub">${esc(amb.name)} : ${amb.fx}</div>` : ''}
            <div class="card-sub">${on ? `S’éteint dans ${timer(l.since + l.left)}` : `Éteinte, il reste ${formatDuration(left / 1000)}`}</div>
            ${!plain && l.layers[k + 1] ? `<div class="card-sub cd-next">Ensuite${on ? `, dans ${timer(now() + nextAt)}` : ''} : ${fxLine(l.layers[k + 1].fam, l.stars, l.power)}</div>` : ''}
        </div></div>
        ${plain ? '' : `<div class="rows">${toggle('Rallumer la même', l.again, 'lampAgain', {}, `Tant qu’il en reste (${G.candleStock(l.cid)} en stock)`)}</div>`}
        <div class="row-btns cd-lamp-btns">${on ? btn('Éteindre', { act: 'lampOff' }) : btn('Rallumer', { act: 'lampOn', kind: 'green' })}${btn('Retirer', { act: 'lampOut', kind: 'ghost' })}</div>`;
}

defineSheet('lantern', {
    title: 'La lanterne du champ',
    render() {
        G.ensureCandles();
        const l = G.lamp();
        const mine = G.lampChoices().sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name, 'fr'));
        const plain = G.plainCandles();
        const cells = [
            ...mine.map(c => {
                const open = G.candleOpened(c.id),
                    n = G.candleStock(c.id);
                return `<button class="pick-cell cd-pickc" data-act="lampPick" data-id="${c.id}"><span class="pc-art">${candleSvg(c, { left: open ? open / c.ms : 1 })}</span><b>${esc(c.name)}</b><small>${stars(c.stars)}</small><small>${open ? `Entamée, ${formatDuration(open / 1000)}` : `×${n} · ${formatDuration(c.ms / 1000)}`}</small></button>`;
            }),
            ...plain.map(id => `<button class="pick-cell cd-pickc" data-act="lampPlain" data-id="${id}"><span class="pc-art">${ico(['item', id], 'ico big')}</span><b>${ITEMS[id].name}</b><small>×${state.inventory[id]}</small><small>Décor seulement</small></button>`),
        ];
        return [
            ['now', l ? burning(l) : '<p class="card-sub center">La lanterne est vide. La bougie que vous y mettez parfume toute la ferme, même jeu fermé.</p>'],
            ['h', cells.length ? `<h4 class="vf-h">${l ? 'La remplacer' : 'Choisir une bougie'}</h4>` : ''],
            ['cells', cells.length ? `<div class="pick-grid">${cells.join('')}</div>` : l ? '' : empty('Aucune bougie en stock.')],
            ['go', btn('Couler une bougie', { act: 'lampMake', wide: true, kind: cells.length ? '' : 'green', icon: ['ui', 'senteurs'] })],
        ];
    },
});

export function setupLantern() {
    actions({
        lampPick: (el, d) => G.lightCandle(d.id, el),
        lampPlain: (el, d) => G.lightPlain(d.id, el),
        lampOff: () => G.lampSwitch(false),
        lampOn: () => G.lampSwitch(true),
        lampOut: () => G.lampRemove(),
        lampAgain: () => G.lampAgain(),
        lampMake: () => {
            closeSheet('lantern');
            go('machines/perfume#candles');
        },
    });
}
