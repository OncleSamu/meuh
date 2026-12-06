// 1.15.3 & 1.200 : la bouteille en grand (millésime, cuvée, étiquette), ouverte en touchant la bouteille en cave.
// Pour les cuvées du Grand Domaine Viticole (1.200), rendu HD SVG + édition directe du nom, de l'année et de l'habillage.
import * as G from '../../systems/index.js';
import { fmt } from '../../core/format.js';
import { wineBottle, LABEL_STYLES } from '../../art/items2.js';
import { domWineSvg, formatWineYear } from '../../art/domwine.js';
import { LABEL_SHAPES, LABEL_PAPERS, LABEL_CRESTS, BOTTLE_SEALS, YEAR_FORMATS } from '../../data/domwine.js';
import { esc, actions } from '../dom.js';
import { btn, empty } from '../kit.js';
import { defineSheet } from '../sheets.js';
import { renameBtn } from './rename.js';

export const bottleSvg = (l, size = 200) => {
    if (l.id === 'domWine') {
        const snap = l.dwSnap || G.domWineOf(l.dwId) || { name: l.name || 'Cuvée du Domaine', year: l.vy };
        return domWineSvg(snap, 'xl', { className: G.className(l.cl) || '' });
    }
    return `<svg class="bottle-big" viewBox="14 0 44 64" width="${size * 0.69}" height="${size}">${wineBottle(l.id, { year: l.vy, vq: l.vq, ls: l.ls, zoom: true })}</svg>`;
};

function domWineEditor(l) {
    const snap = l.dwSnap || G.domWineOf(l.dwId) || { name: l.name || 'Cuvée du Domaine', year: l.vy };
    const yr = formatWineYear(snap);
    const chipRow = (field, list, cur) =>
        `<div class="dw-chips">${list
            .map(
                x =>
                    `<button class="pick-chip sm${cur === x.id ? ' on' : ''}" data-act="bottleDwPatch" data-uid="${l.uid}" data-k="${field}" data-v="${x.id}">${esc(x.name)}</button>`,
            )
            .join('')}</div>`;
    return `<div class="dw-bottle-sheet">
        <div class="dw-bottle-stage">${domWineSvg(snap, 'xl', { className: G.className(l.cl) || '' })}</div>
        <div class="dw-bottle-meta">
            <div class="bottle-year">${esc(yr)}</div>
            <div class="card-sub">${G.rankName(l)}${l.cl ? ` · ${G.className(l.cl)}` : ''}</div>
            <div class="card-sub">${l.n} bouteille${l.n > 1 ? 's' : ''} · vaut ${fmt(G.lotValue(l))} pièces</div>
        </div>
        <div class="dw-bottle-edit">
            <label class="dw-field"><span>Nom sur l’étiquette</span>
                <div class="dw-inrow">
                    <input type="text" class="dw-input" id="btl-dw-name" maxlength="26" value="${esc(snap.name || l.name || '')}" placeholder="Ex. Clos des Étoiles">
                    ${btn('Appliquer', { act: 'bottleDwText', data: { uid: l.uid }, size: 'sm', kind: 'green' })}
                </div>
            </label>
            <label class="dw-field"><span>Année personnalisée (vide = ${esc(formatWineYear({ ...snap, customYear: '' }))})</span>
                <div class="dw-inrow">
                    <input type="text" class="dw-input" id="btl-dw-year" maxlength="10" value="${esc(snap.customYear || '')}" placeholder="Ex. 2026 ou XIV">
                    ${btn('Valider', { act: 'bottleDwText', data: { uid: l.uid }, size: 'sm' })}
                </div>
            </label>
            <div class="dw-field"><span>Format d’année</span>${chipRow('yearFmt', YEAR_FORMATS, snap.yearFmt || 'an')}</div>
            <div class="dw-field"><span>Forme d’étiquette</span>${chipRow('labelShape', LABEL_SHAPES, snap.labelShape || 'classique')}</div>
            <div class="dw-field"><span>Papier</span>${chipRow('paper', LABEL_PAPERS, snap.paper || 'creme')}</div>
            <div class="dw-field"><span>Blason</span>${chipRow('crest', LABEL_CRESTS, snap.crest || 'grappe')}</div>
            <div class="dw-field"><span>Cire & capsule</span>${chipRow('seal', BOTTLE_SEALS, snap.seal || 'capsule')}</div>
        </div>
    </div>`;
}

defineSheet('bottle', {
    title: o => {
        const l = G.findLot(o.uid);
        return l ? esc(G.lotName(l)) : 'Bouteille';
    },
    render(o) {
        const l = G.findLot(o.uid);
        if (!l) return empty('Cette bouteille n’est plus là.');
        if (l.id === 'domWine') return domWineEditor(l);
        const v = G.vintageOf(l);
        const st = LABEL_STYLES[l.ls || 0].name;
        return `<div class="bottle-view">
            ${bottleSvg(l)}
            <div class="bottle-info">
                <div class="bottle-year">${v ? `An ${l.vy}` : ''}</div>
                <div class="card-sub">${v ? v.name : ''} · ${G.rankName(l)}</div>
                <div class="card-sub">${l.n} bouteille${l.n > 1 ? 's' : ''} · vaut ${fmt(G.lotValue(l))}</div>
                <div class="card-sub">Étiquette : ${st}</div>
                <div class="row-btns">${btn('Changer l’étiquette', { act: 'cycleLabel', data: { uid: l.uid }, size: 'sm' })}${renameBtn('lot', l.uid, 'Nommer la cuvée')}</div>
            </div>
        </div>`;
    },
});

actions({
    bottleDwPatch: (el, d) => G.updateCaveDomWineLabel(+d.uid, { [d.k]: d.v }),
    bottleDwText: (el, d) => {
        const nameEl = document.getElementById('btl-dw-name');
        const yearEl = document.getElementById('btl-dw-year');
        G.updateCaveDomWineLabel(+d.uid, {
            name: nameEl ? nameEl.value : undefined,
            customYear: yearEl ? yearEl.value : undefined,
        });
    },
});
