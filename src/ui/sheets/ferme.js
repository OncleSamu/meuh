// Choisir sa ferme, au tout début de la partie : la ferme entière, ou une ferme de métier (data/fermes.js).
import * as G from '../../systems/index.js';
import { FERMES, FERME_IDS } from '../../data/fermes.js';
import { LIEUX } from '../../data/lieux.js';
import { actions } from '../dom.js';
import { ui, save, refresh } from '../app.js';
import { ico } from '../icons.js';
import { btn } from '../kit.js';
import { toast } from '../../core/bus.js';
import { defineSheet, closeSheet } from '../sheets.js';

const lieu = id =>
    Object.values(LIEUX)
        .flatMap(rows => rows.flatMap(([, list]) => list))
        .find(l => l.id === id);
const BASE = [
    ['Le champ', ['item', 'wheat']],
    ['Le verger', ['item', 'apple']],
    ['Les bêtes', ['animal', 'cow']],
    ['Les machines', ['machine', 'mill']],
];
const PLUS = [
    ['Tous les métiers', ['ui', 'star']],
    ['Les voyages', ['ui', 'schooner']],
    ['Les ateliers', ['ui', 'sparkle']],
    ['Les concours', ['ui', 'ribbon']],
];
const place = ([name, icon]) => `<span class="ferme-lieu">${ico(icon)}<span>${name}</span></span>`;
const choice = (id, icon, name, text, places, foot) => {
    const on = ui.sel.ferme === id;
    return `<button type="button" class="card ferme-pick${on ? ' on' : ''}" data-act="fermePick" data-id="${id}" aria-pressed="${on}">
        <span class="card-head">${ico(icon, 'ico big')}<span class="card-main"><span class="card-title">${name}</span><span class="card-sub">${text}</span></span></span>
        <span class="ferme-lieux">${places.map(place).join('')}</span><span class="card-sub">${foot}</span></button>`;
};

defineSheet('ferme', {
    cls: 'ferme-sheet',
    title: 'Quelle ferme voulez-vous tenir ?',
    open() {
        ui.sel.ferme = null;
    },
    render() {
        return `<p class="card-sub center">Votre choix vaut pour toute la partie.</p>
            ${choice('entiere', ['ui', 'village'], 'La ferme entière', 'Tout ce que Meuh sait faire, lieu après lieu.', [...BASE, ...PLUS], 'Pour qui aime avoir beaucoup de choses à mener.')}
            <p class="card-sub center ferme-note">Ou une ferme de métier. Champ, verger, bêtes et machines y restent ; de tout le reste, elle ne garde que ces lieux :</p>
            ${FERME_IDS.map(id => {
                const F = FERMES[id];
                return choice(id, F.icon, F.name, F.text, F.lieux.map(lieu).filter(Boolean).map(l => [l.name, l.icon]), F.goal);
            }).join('')}`;
    },
    foot: () => btn('Commencer', { act: 'fermeOk', kind: ui.sel.ferme ? 'green' : '', wide: true, disabled: !ui.sel.ferme }),
});

export function setupFerme() {
    actions({
        fermePick: (el, d) => {
            ui.sel.ferme = d.id;
        },
        fermeOk: () => {
            const id = ui.sel.ferme === 'entiere' ? null : ui.sel.ferme;
            if (!ui.sel.ferme || !G.choisirFerme(id)) return;
            closeSheet('ferme');
            save();
            refresh();
            toast(`Bienvenue à ${G.farmName()} !`, id ? FERMES[id].icon : ['ui', 'house']);
        },
    });
}
