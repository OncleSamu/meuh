// 1.11 : le chantier de la ferme — les améliorations de bâtiments en trois niveaux.
import { state } from '../../core/state.js';
import { fmt } from '../../core/format.js';
import { MACHINES } from '../../data/machines.js';
import { BUILDINGS, BLD_IDS, BLD_MAX, TIER_NAMES } from '../../data/buildings.js';
import * as G from '../../systems/index.js';
import { actions } from '../dom.js';
import { ico } from '../icons.js';
import { btn, pips, hint, empty } from '../kit.js';
import { page, listBar, queryOf, matchQ } from '../pager.js';
import { innerTabs } from '../innertabs.js';
import { defineSheet, openSheet } from '../sheets.js';

const costHtml = c =>
    G.costParts(c)
        .map(x => `<span class="${x.ok ? 'ok' : 'short'}">${ico(x.icon)}${fmt(x.n)}</span>`)
        .join('');
const machLines = ['+1 place dans la file, 8\u00a0% plus vite', '+2 places, 16\u00a0% plus vite', '+3 places, 24\u00a0% plus vite, un lot en plus une fois sur cinq'];

// une ligne : le bâtiment, son niveau, l'effet actuel et l'étape suivante
export function bldRow(kind, id) {
    const m = kind === 'm',
        cur = m ? G.machLvl(id) : G.bldLvl(id),
        n = G.bldNext(kind, id),
        info = m ? { name: MACHINES[id].name, icon: ['machine', id], lines: machLines, desc: '' } : BUILDINGS[id];
    const now = cur ? info.lines[cur - 1] : 'Pas encore amélioré';
    const next = n
        ? `<div class="up-next"><span>Niveau ${cur + 1} · ${TIER_NAMES[cur]} : ${info.lines[cur]}</span>${
              state.level < n.lvl
                  ? btn(`Niveau ${n.lvl}`, { size: 'sm', disabled: true, icon: ['ui', 'lock'] })
                  : btn(`<span class="cost">${costHtml(n.cost)}</span>`, {
                        act: 'upgradeBld',
                        data: { kind, id },
                        kind: G.hasCost(n.cost) ? 'green' : '',
                        size: 'sm',
                        title: 'Améliorer',
                    })
          }</div>`
        : '';
    return `<div class="up-row${n && G.bldCan(kind, id) ? ' can' : ''}">
        <div class="up-top">${ico(info.icon, 'ico big')}<div class="card-main"><div class="card-title">${info.name} ${pips(cur, BLD_MAX)}</div><div class="card-sub">${now}</div></div></div>${next}</div>`;
}

// 1.207 : dans le tiroir, une ligne par bâtiment : ce que l'étape apporte, et son prix
function bldLine(kind, id) {
    const m = kind === 'm',
        cur = m ? G.machLvl(id) : G.bldLvl(id),
        n = G.bldNext(kind, id),
        info = m ? { name: MACHINES[id].name, icon: ['machine', id], lines: machLines } : BUILDINGS[id];
    const locked = n && state.level < n.lvl;
    const side = !n
        ? '<span class="chip ok">Terminé</span>'
        : locked
          ? btn(`Niv. ${n.lvl}`, { size: 'sm', disabled: true, icon: ['ui', 'lock'] })
          : btn(`<span class="cost">${costHtml(n.cost)}</span>`, { act: 'upgradeBld', data: { kind, id }, kind: G.hasCost(n.cost) ? 'green' : '', size: 'sm', title: 'Améliorer' });
    return `<div class="up-line${n && G.bldCan(kind, id) ? ' can' : ''}">${ico(info.icon, 'ico big')}
        <div class="card-main"><b>${info.name} ${pips(cur, BLD_MAX)}</b><small>${n ? info.lines[cur] : info.lines[cur - 1]}</small></div>${side}</div>`;
}

defineSheet('upgrades', {
    title: 'Chantier de la ferme',
    render() {
        const open = BLD_IDS.filter(G.bldOpen);
        const machines = state.machines.map(m => m.type).filter((t, k, a) => a.indexOf(t) === k);
        const T = innerTabs(
            'upgrades',
            [
                ['b', 'Bâtiments', null, open.filter(id => G.bldCan('b', id)).length ? 1 : 0],
                ['m', 'Machines', null, 0],
            ],
            'b',
        );
        const bld = T.cur === 'b' || !machines.length;
        const q = queryOf('upm');
        // celles qu'on peut améliorer d'abord, les terminées en dernier
        const rank = id => (!G.bldNext('m', id) ? 2 : G.bldCan('m', id) ? 0 : 1);
        const list = machines.filter(id => matchQ(q, MACHINES[id].name)).sort((a, b) => rank(a) - rank(b));
        const pg = page('upm', list, 12);
        return [
            ['hint', hint('Trois niveaux par bâtiment et par machine. Il faut des planches, de la pierre taillée, des lingots, du chêne massif et des pierres précieuses : tout vient de la Nature.')],
            ['tabs', machines.length ? T.html : ''],
            ['bld', bld ? `<div class="card up-list">${open.map(id => bldLine('b', id)).join('')}</div>` : ''],
            ['search', !bld && machines.length > 12 ? listBar('upm', { search: 'Chercher une machine' }) : ''],
            ['mach', bld ? '' : `${pg.top}${list.length ? `<div class="card up-list">${pg.items.map(id => bldLine('m', id)).join('')}</div>` : empty('Aucune machine de ce nom.')}${pg.more}`],
        ];
    },
});

export function setupUpgrades() {
    actions({
        upgradeBld: (el, d) => G.upgradeBld(d.kind, d.id, el),
        openUpgrades: () => openSheet('upgrades'),
    });
}
