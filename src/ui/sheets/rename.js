// Renommer (1.2) : un pré, une variété ou une race. Une seule fenêtre, ouverte avec { kind, id }.
import { state } from '../../core/state.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { btn, empty } from '../kit.js';
import { defineSheet, closeSheet, sheetOpts } from '../sheets.js';

const WHAT = {
    pasture: { title: 'Renommer le pré', get: id => state.pastures[+id], name: o => o.name, set: (id, n) => G.renamePasture(+id, n) },
    variety: {
        title: 'Renommer la variété',
        get: id => state.genetics && state.genetics.vars[id],
        name: o => G.varName(o),
        set: (id, n) => G.renameVariety(id, n),
    },
    lot: { title: 'Nommer la cuvée', get: id => G.findLot(id), name: o => o.name || '', set: (id, n) => G.renameLot(id, n) },
    beer: { title: 'Renommer la bière', get: id => G.beerOf(id), name: o => o.name, set: (id, n) => G.renameBeer(id, n) },
    perfume: { title: 'Renommer le parfum', get: id => G.perfumeOf(id), name: o => o.name, set: (id, n) => G.renamePerfume(id, n) },
    candle: { title: 'Renommer la bougie', get: id => G.candleOf(id), name: o => o.name, set: (id, n) => G.renameCandle(id, n) },
    giant: { title: 'Nommer la lignée', max: 24, get: id => G.giantBook().lines[id], name: o => o.name, set: (id, n) => G.renameGiantLine(id, n) },
    confiserie: { title: 'Renommer la confiserie', max: 36, get: id => G.confOf(id), name: o => o.name, set: (id, n) => G.renameConf(id, n) },
    epicerie: { title: 'Renommer la création', max: 36, get: id => G.epicerieOf(id), name: o => o.name, set: (id, n) => G.renameEpicerie(id, n) },
    fromagerie: { title: 'Renommer le fromage', max: 36, get: id => G.fromageOf(id), name: o => o.name, set: (id, n) => G.fromageRename(id, n) },
    patisserie: { title: 'Renommer la pâtisserie', max: 32, get: id => G.patOf(id), name: o => o.name, set: (id, n) => G.renamePat(id, n) },
    domwine: { title: 'Renommer la cuvée', max: 26, get: id => G.domWineOf(id), name: o => o.name, set: (id, n) => G.updateDomWineLabel(id, { name: n }) },
    cuMaison: { title: 'Nommer le plat de la maison', max: 28, where: 'Il s’écrit en bas de votre carte.', get: () => (G.cuNomMaison() ? { name: G.cuNomMaison() } : null), name: o => o.name, set: (id, n) => G.cuRenommerMaison(n) },
    vignoaoc: { title: 'Nommer l’appellation', max: 24, where: 'Vos vins la portent quand ils suivent sa règle.', get: () => G.vigno().aoc, name: () => G.vignoAocNom(), set: (id, n) => G.vignoAocRenommer(n) },
    levain: { title: 'Nommer le levain', max: 18, get: () => state.levain, name: o => o.name, set: (id, n) => G.renameLevain(n) },
    reine: { title: 'Renommer la reine', max: 18, get: id => G.reineById(id), name: o => o.name, set: (id, n) => G.renameReine(id, n) },
    stud: { title: 'Nom d’élevage', get: () => state.haras && state.haras.stud, name: o => o.name, set: (id, n) => G.setStudName(n) },
    plan: { title: 'Nommer le plan', get: id => G.planAt(+id), name: o => o.name, set: (id, n) => G.renamePlan(+id, n) },
    clashdeck: { title: 'Nommer le deck', max: 14, where: 'Il s’affiche sur vos onglets de decks.', get: id => ({ name: G.tcgClashDeckName(+id) }), name: o => o.name, set: (id, n) => G.tcgRenameClashDeck(+id, n) },
    machine: { title: 'Graver son nom', max: 18, get: id => state.machines[+id], name: o => G.machineName(o), set: (id, n) => G.renameMachine(+id, n) },
    maison: { title: 'Nommer la Maison', get: () => state.maison, name: o => o.name, set: (id, n) => G.renameBrand(id, n) },
    paquet: { title: 'Nommer le paquet', max: 30, get: () => sheetOpts('paquet'), name: o => o.name || '', set: (id, n) => ((sheetOpts('paquet').name = String(n).trim().slice(0, 30)), !!String(n).trim()) },
    recette: { title: 'Nommer le paquet', max: 30, get: id => G.recipeAt(+id), name: o => o.name, set: (id, n) => G.renameRecipe(id, n) },
    kid: { title: 'Renommer l’enfant', max: 16, get: id => G.kidById(id), name: o => o.name, set: (id, n) => G.renameKid(id, n) },
    elvrace: { title: 'Renommer la race', get: () => G.elvRace(), name: o => o.name, set: (id, n) => G.elvRenameRace(n) },
    elvchien: { title: 'Renommer le chien', max: 16, get: () => G.elvSecond(), name: o => o.name, set: (id, n) => G.elvRenameSecond(n) },
    race: { title: 'Renommer la race', get: id => state.genetics && state.genetics.races[id], name: o => o.name, set: (id, n) => G.renameRace(id, n) },
};

defineSheet('rename', {
    title: o => (WHAT[o.kind] || WHAT.pasture).title,
    render(o) {
        const W = WHAT[o.kind],
            x = W && W.get(o.id);
        if (!x) return empty('Introuvable.');
        return `<p class="card-sub">Un nouveau nom, ${W.max || 22} lettres au plus. ${W.where || 'Il apparaîtra partout dans la ferme.'}</p>
            <div class="rename big"><input type="text" maxlength="${W.max || 22}" id="rename-any" value="${esc(W.name(x))}" aria-label="Nouveau nom">${btn('Renommer', { act: 'renameAny', data: { kind: o.kind, id: o.id }, kind: 'gold' })}</div>`;
    },
    focus: '#rename-any',
});

// un petit bouton crayon, à poser à côté d'un nom
export const renameBtn = (kind, id, label = 'Renommer') =>
    `<button class="rename-btn" data-act="open" data-sheet="rename" data-kind="${kind}" data-id="${id}" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24"><path d="M4 20 L5 15 L16 4 L20 8 L9 19Z" fill="#ffd23f" stroke="#3a2618" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 6 L18 10" stroke="#3a2618" stroke-width="1.6"/><path d="M4 20 L5 15 L9 19Z" fill="#f5deb3" stroke="#3a2618" stroke-width="1.4" stroke-linejoin="round"/></svg></button>`;

export function setupRename() {
    actions({
        renameAny: (el, d) => {
            const input = document.getElementById('rename-any');
            const W = WHAT[d.kind];
            if (W && W.set(d.id, input ? input.value : '')) closeSheet('rename');
        },
    });
}
