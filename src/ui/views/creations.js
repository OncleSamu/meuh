// Atelier | Créations : regroupe les 6 ateliers de création sur mesure, dans l'ordre des niveaux
// (Brasserie, Fromagerie, Pâtisserie, Épicerie fine, Confiserie, Senteurs) sous un onglet commun clair et compact.
import { state } from '../../core/state.js';
import { emit } from '../../core/bus.js';
import { ABBEY } from '../../data/abbey.js';
import { FROMAGE_LVL } from '../../data/fromagerie.js';
import { EPICERIE_LVL } from '../../data/epicerie.js';
import { CONF_LVL } from '../../data/confiserie.js';
import { PERFUME_LVL } from '../../data/perfume.js';
import { PAT_LVL } from '../../data/patisserie.js';
import { estHors } from '../../core/ferme.js';
import * as G from '../../systems/index.js';
import { blocks, actions } from '../dom.js';
import { ico } from '../icons.js';
import { defineView, ui } from '../app.js';
import { renderBrew } from './brewery.js';
import { renderFromagerie } from './fromagerie.js';
import { renderEpicerie } from './epicerie.js';
import { renderConfiserie } from './confiserie.js';
import { renderPerfume } from './perfume.js';
import { renderPatisserie } from './patisserie.js';

const ATELIERS = [
    {
        id: 'brew',
        name: 'Brasserie',
        icon: ['ui', 'beer'],
        lvl: () => ABBEY.lvl,
        badge: () =>
            G.brewOpen() && state.brew
                ? state.brew.vats.filter(v => G.vatReady(v) && !v.loop).length + G.beerOrdersReady() + (G.beerBookClaimable() ? 1 : 0)
                : 0,
        render: renderBrew,
    },
    {
        id: 'fromagerie',
        name: 'Fromagerie',
        icon: ['ui', 'fromagerie'],
        lvl: () => FROMAGE_LVL,
        badge: () => G.fromageBadge(),
        render: renderFromagerie,
    },
    {
        id: 'patisserie',
        name: 'Pâtisserie',
        icon: ['ui', 'patisserie'],
        lvl: () => PAT_LVL,
        badge: () => G.patisserieBadge(),
        render: renderPatisserie,
    },
    {
        id: 'epicerie',
        name: 'Épicerie',
        icon: ['ui', 'epicerie'],
        lvl: () => EPICERIE_LVL,
        badge: () => G.epicerieBadge(),
        render: renderEpicerie,
    },
    {
        id: 'confiserie',
        name: 'Confiserie',
        icon: ['ui', 'confiserie'],
        lvl: () => CONF_LVL,
        badge: () => G.confBadge(),
        render: renderConfiserie,
    },
    {
        id: 'perfume',
        name: 'Senteurs',
        icon: ['ui', 'senteurs'],
        lvl: () => PERFUME_LVL,
        badge: () =>
            G.perfumeOpen() && state.perfume
                ? G.perfumeReadyCount() + G.perfumeCareCount() + G.perfumeOrdersReady() + (G.organClaimable() ? 1 : 0) + G.candleBadge()
                : 0,
        render: renderPerfume,
    },
];

function renderCreations(el) {
    // sans choix fait : le premier atelier ouvert
    const def = ATELIERS.find(a => a.id === ui.sel.creations) || ATELIERS.find(a => state.level >= a.lvl()) || ATELIERS[0];
    const cur = def.id;
    const mine = ATELIERS.filter(a => !estHors(a.lvl()));
    const tiles = mine.map(a => {
        const req = a.lvl();
        const locked = state.level < req;
        const n = locked ? 0 : a.badge();
        return `<button class="crea-tile${cur === a.id ? ' on' : ''}${locked ? ' locked' : ''}" data-act="creationPick" data-v="${a.id}" aria-pressed="${cur === a.id}">
            <span class="crea-ico">${ico(locked ? ['ui', 'lock'] : a.icon)}</span>
            <span class="crea-lbl">${a.name}</span>
            ${locked ? `<small class="crea-lvl">niv. ${req}</small>` : n > 0 ? `<em class="crea-dot">${n > 9 ? '9+' : n}</em>` : ''}
        </button>`;
    }).join('');

    blocks(el, [
        ['cpick', mine.length < 2 ? '' : `<div class="crea-pick" role="tablist" aria-label="Ateliers de création">${tiles}</div>`],
        ['cbody-' + cur, '<div class="crea-body"></div>'],
    ]);
    def.render(el.querySelector('.crea-body'));
}

defineView('machines/creations', renderCreations);

export function setupCreations() {
    actions({
        creationPick: (el, d) => {
            const a = ATELIERS.find(x => x.id === d.v);
            if (!a) return;
            const req = a.lvl();
            if (state.level < req) {
                emit('toast', { text: `${a.name} : s’ouvre au niveau ${req}`, icon: ['ui', 'lock'] });
                emit('sfx', 'error');
                return;
            }
            ui.sel.creations = a.id;
            const v = el && el.closest && el.closest('.view');
            if (v) v.scrollTop = 0;
        },
    });
}
