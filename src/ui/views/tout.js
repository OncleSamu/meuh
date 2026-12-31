// « Tout Meuh », dans le menu : tous les lieux du jeu d'un coup, ouverts, jamais visités ou à venir.
// Les lieux sont décrits dans data/lieux.js ; un lieu ouvert une fois est retenu dans state.lieux.
import { state } from '../../core/state.js';
import { emit } from '../../core/bus.js';
import { lieuxOf, mesLieux } from '../../data/lieux.js';
import { PROJECTS } from '../../data/village.js';
import * as G from '../../systems/index.js';
import { actions, QUIET } from '../dom.js';
import { ico } from '../icons.js';
import { bar, btn, dot } from '../kit.js';
import { TABS, ui, go } from '../app.js';
import { defineSheet, closeAll } from '../sheets.js';
import { valleeCard, stepLine } from './vallee.js';

const seenMap = () => (state.lieux ||= G.knownLieux());
const ready = l => state.level >= l.lvl && (!l.need || G.projectDone(l.need));
const fresh = l => ready(l) && !seenMap()[l.id];
export const freshLieux = () => mesLieux().filter(fresh).length;

// ce qui attend dans un lieu : les lignes de « À faire » qui mènent au même endroit
const base = p => p.split('#')[0];
function todoOf(l) {
    if (l.go === 'sheet:hub') {
        const r = { train: 'train est', balloon: 'ontgolfière', cargo: 'avion', neighbors: 'voisin', armand: 'Armand', contract: 'Contrat', boat: 'argo' }[
            l.data.id
        ];
        return r ? ui.todo.filter(t => t.go.startsWith('village/orders') && t.text.includes(r)) : [];
    }
    if (l.go === 'village/orders#give') return ui.todo.filter(t => t.go === l.go && /commande/.test(t.text) && !/spéciale/.test(t.text));
    if (l.id === 'serre' || l.id === 'defi' || l.id === 'nuit' || l.id === 'chien' || l.id === 'decos') return [];
    if (l.id === 'zephyr') return ui.todo.filter(t => t.text.startsWith('Zéphyr'));
    if (l.id === 'place') return ui.todo.filter(t => t.go === l.go && /voisins/.test(t.text));
    const [, hash] = l.go.split('#');
    return ui.todo.filter(t => {
        const h = t.go.split('#')[1];
        return base(t.go) === base(l.go) && (!hash || (h ? h === hash || h.startsWith(hash + '-') : false));
    });
}
const lockText = l => (state.level < l.lvl ? `Niveau ${l.lvl}` : `Après « ${PROJECTS[l.need].name} »`);

function tile(l) {
    if (!ready(l))
        return `<button class="menu-tile lieu later" data-act="lieuLock" data-id="${l.id}" aria-label="${l.name}, ${lockText(l)}">${ico(l.icon, 'ico big')}<b>${l.name}</b><small>${lockText(l)}</small></button>`;
    const isNew = fresh(l);
    const todo = todoOf(l);
    const n = todo.filter(t => t.n).length;
    const urgent = todo.some(t => t.urgent);
    const step = G.stepAt(l.id); // le projet de la vallée passe par ici
    const sub = step
        ? `<small class="lieu-step">${stepLine(step)}</small>`
        : isNew
          ? '<small class="lieu-new">À découvrir</small>'
          : todo.length
            ? `<small>${todo[0].text}</small>`
            : '';
    return `<button class="menu-tile lieu${step ? ' wanted' : isNew ? ' fresh' : ''}${n ? ' hot' : ''}" data-act="lieu" data-id="${l.id}" aria-label="${l.name}">${ico(l.icon, 'ico big')}<b>${l.name}</b>${sub}${urgent ? dot(n) : n ? '<span class="dot soft"></span>' : ''}</button>`;
}
defineSheet('tout', {
    title: 'Tout Meuh',
    render() {
        const open = mesLieux().filter(ready).length,
            news = mesLieux().filter(fresh);
        // un lieu jamais ouvert est mis en avant, avec ce qu'on y fait
        const pick = news[0];
        const f = ui.sel.toutF || 'all';
        const keep = l => (f === 'new' ? fresh(l) : f === 'todo' ? ready(l) && todoOf(l).length : f === 'later' ? !ready(l) : true);
        const chips = [
            ['all', 'Tout', mesLieux().length],
            ['new', 'À découvrir', news.length],
            ['todo', 'À faire', mesLieux().filter(l => ready(l) && todoOf(l).length).length],
            ['later', 'Plus tard', mesLieux().length - open],
        ];
        return [
            ['vallee', valleeCard()],
            [
                'count',
                `<div class="lieu-count"><b>${open} lieux ouverts</b><span>sur ${mesLieux().length}</span></div>${bar(open / mesLieux().length)}${
                    pick
                        ? `<div class="lieu-pick">${ico(pick.icon, 'ico big')}<div class="card-main"><div class="card-title">${pick.name}</div><div class="card-sub">${pick.text}</div></div>${btn('Y aller', { act: 'lieu', data: { id: pick.id }, kind: 'green', size: 'sm' })}</div>`
                        : ''
                }`,
            ],
            [
                'chips',
                `<div class="chips-row">${chips.map(([id, t, n]) => `<button class="pick-chip${id === f ? ' on' : ''}" data-act="toutF" data-f="${id}">${t} · ${n}</button>`).join('')}</div>`,
            ],
            [
                'list',
                TABS.map(t => {
                    const list = lieuxOf(t.id).filter(keep);
                    return list.length
                        ? `<h4 class="mgroup">${t.name}</h4><div class="menu-tiles">${[...list.filter(ready), ...list.filter(l => !ready(l))].map(tile).join('')}</div>`
                        : '';
                }).join('') || '<p class="empty">Rien ici pour l’instant.</p>',
            ],
        ];
    },
});

// l'écran affiché compte comme une visite
export function seeLieu(path) {
    const sub = path.split('/')[1];
    for (const l of lieuxOf(ui.tab)) {
        if (seenMap()[l.id] || l.go.startsWith('sheet:') || !ready(l) || base(l.go) !== path || l.build) continue;
        const hash = l.go.split('#')[1];
        const cur = sub === 'nature' ? ui.sel.natTab || 'surface' : sub === 'island' ? ui.sel.island || 'isle' : ui.sel['it:' + sub] || ui.sel[sub];
        if (!hash || cur === hash) seenMap()[l.id] = 1;
    }
}

export function setupTout() {
    actions({
        toutF: (el, d) => (ui.sel.toutF = d.f),
        lieu: (el, d) => {
            const l = mesLieux().find(x => x.id === d.id);
            seenMap()[l.id] = 1;
            closeAll();
            go(l.go, { ...(l.data || {}) });
            return QUIET;
        },
        lieuLock: (el, d) => {
            const l = mesLieux().find(x => x.id === d.id);
            emit('toast', { text: `${l.name}. ${l.text} ${lockText(l)}.`, icon: l.icon });
            return QUIET;
        },
    });
}
