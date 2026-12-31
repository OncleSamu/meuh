// 1.114 : le métier de la ferme. Le tableau de bord (rang, leçons, bonus), le choix d'un métier et le changement.
import { state } from '../../core/state.js';
import { fmt } from '../../core/format.js';
import * as G from '../../systems/index.js';
import { METIERS, METIER_IDS, METIER_RANKS, METIER_CLIENT, METIER_SIGN, METIER_CHANGE } from '../../data/metiers.js';
import { maFerme } from '../../core/ferme.js';
import { ITEMS } from '../../data/items.js';
import { randomId } from '../../art/habitants.js';
import { actions } from '../dom.js';
import { ui } from '../app.js';
import { ico, art } from '../icons.js';
import { btn, bar, hint, timer } from '../kit.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { foldCard } from '../fold.js';
import { askBuy } from './askbuy.js';

const pips = n => `<span class="pips">${Array.from({ length: METIER_RANKS }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>`;
// une carte de métier dans la liste (pour choisir ou changer)
export function metierPickCard(id, { act = 'metierPick', sel = null } = {}) {
    const d = METIERS[id],
        r = G.metierRankOf(id),
        cur = G.metierId() === id;
    return `<button class="card metier-pick${sel === id ? ' on' : ''}${cur ? ' cur' : ''}" data-act="${act}" data-id="${id}"${cur ? ' disabled' : ''}>
        <span class="card-head">${ico(d.icon, 'ico big')}<span class="card-main"><span class="card-title">${d.name}${cur ? ' · votre métier' : r ? ` · rang ${r} (endormi)` : ''}</span><span class="card-sub">${d.desc}</span></span></span></button>`;
}
function lessonRow(l) {
    const got = G.lessonDone(l);
    return `<div class="metier-lesson${got >= l.n ? ' done' : ''}"><div class="cut-row"><span>${got >= l.n ? '✓ ' : ''}${l.text}</span><b>${fmt(got)} / ${fmt(l.n)}</b></div>${bar(got / l.n)}</div>`;
}
// 1.115 : le client attitré
function clientHtml() {
    const id = G.metierId(),
        c = G.clientOf(id);
    if (!G.clientOpen()) return `<div class="card metier-soon"><div class="card-title">Au rang ${METIER_CLIENT.rank} : ${c.name}</div><div class="card-sub">${c.who}, passera une commande par jour.</div></div>`;
    const o = G.metierClient();
    const face = `<span class="avatar">${art('villager', randomId(c.seed, c.female ? { female: true } : c.male ? { male: true } : {}))}</span>`;
    if (!o) return `<div class="card"><div class="card-head">${face}<div class="card-main"><div class="card-title">${c.name}</div><div class="card-sub">Rien à vous demander pour l’instant : produisez d’abord des produits du métier.</div></div></div></div>`;
    const items = o.items.map(x => `<span class="metier-need${(state.inventory[x.id] || 0) >= x.qty ? ' ok' : ''}">${ico(['item', x.id])}${fmt(Math.min(state.inventory[x.id] || 0, x.qty))}/${fmt(x.qty)}</span>`).join('');
    return `<div class="card metier-client"><div class="card-head">${face}<div class="card-main"><div class="card-title">${c.name} · ${c.who}</div><div class="card-sub">« ${c.say} »</div></div></div>
        ${o.done ? '<div class="card-sub center">Commande du jour livrée. Elle revient demain.</div>' : `<div class="metier-needs">${items}</div><div class="cut-row"><span class="card-sub">${fmt(o.gold)} pièces · ${fmt(o.xp)} d’expérience</span>${btn('Livrer', { act: 'clientDeliver', kind: G.hasAll(o.items) ? 'green' : '', size: 'sm', disabled: !G.hasAll(o.items) })}</div>`}</div>`;
}
// 1.115 : le produit signature
function signatureHtml() {
    const id = G.metierId();
    if (G.metierRank() < METIER_SIGN.rank) return `<div class="card metier-soon"><div class="card-title">Au rang ${METIER_SIGN.rank} : votre produit signature</div><div class="card-sub">Un produit du métier que vous maîtrisez, vendu ${Math.round(METIER_SIGN.pay * 100)} % plus cher, et que ${G.clientOf(id).name} demande à chaque fois.</div></div>`;
    const sig = G.signature(),
        wait = G.signatureWait();
    const sigUntil = state.metier && state.metier.sigAt && state.metier.sigAt[id] ? state.metier.sigAt[id] + METIER_SIGN.change : 0;
    const cands = Object.keys(state.mastery || {})
        .filter(k => ITEMS[k] && G.metierOf(k) === id && G.masteryStars(k) >= 1)
        .sort((a, b) => ITEMS[b].sell - ITEMS[a].sell)
        .slice(0, 24);
    const head = `<div class="card-title">Votre produit signature</div><div class="card-sub">${sig ? `${ITEMS[sig].name} : vendu ${Math.round(METIER_SIGN.pay * 100)} % plus cher.` : 'Choisissez-le parmi les produits du métier que vous maîtrisez (une étoile au moins).'}${sig && wait > 0 ? ` Changer dans ${timer(sigUntil)}.` : sig ? ' Il se change une fois par semaine.' : ''}</div>`;
    if (ui.sel.sigOpen || !sig)
        return `<div class="card">${head}${
            cands.length
                ? `<div class="pick-grid">${cands.map(k => `<button class="pick-cell${k === sig ? ' locked' : ''}" data-act="sigPick" data-id="${k}"${k === sig || (sig && wait > 0) ? ' disabled' : ''}>${ico(['item', k], 'ico big')}<b>${ITEMS[k].name}</b></button>`).join('')}</div>`
                : '<p class="empty">Aucun produit du métier n’a encore sa première étoile de maîtrise.</p>'
        }</div>`;
    return `<div class="card"><div class="card-head">${ico(['item', sig], 'ico big')}<div class="card-main">${head}</div></div><div class="od-foot">${btn('Changer', { act: 'sigOpen', size: 'sm', disabled: wait > 0 })}</div></div>`;
}
function dashboard() {
    const id = G.metierId(),
        d = METIERS[id],
        r = G.metierRank();
    const lessons = G.metierLessons();
    const perks = G.metierPerks()
        .map(p => `<div class="metier-perk${r >= p.rank ? ' on' : ''}"><b>Rang ${p.rank}</b><span>${p.text}</span></div>`)
        .join('');
    const rate = Math.round(G.metierPriceRate() * 100);
    const asleep = METIER_IDS.filter(k => k !== id && G.metierRankOf(k) > 0);
    const cost = G.metierChangeCost(),
        wait = G.metierChangeWait();
    const changeUntil = state.metier && state.metier.at ? state.metier.at + METIER_CHANGE.wait : 0;
    return `<div class="card metier-main"><div class="card-head">${ico(d.icon, 'ico big')}<div class="card-main"><div class="card-title">${G.metierTitle()}</div><div class="card-sub">${d.desc}</div>${pips(r)}</div></div>
        <div class="card-sub">${r ? `Aujourd’hui : le marché et l’étal paient ${d.what} ${rate} % de plus.` : 'Réussissez les deux leçons pour gagner le premier rang et son bonus.'}</div></div>
        ${
            r >= METIER_RANKS
                ? '<div class="card"><div class="card-title center">Vous êtes au sommet du métier.</div></div>'
                : `<div class="card"><div class="card-title">Les leçons du rang ${r + 1}</div>${lessons.map(lessonRow).join('')}
                   <div class="od-foot">${btn(`Passer au rang ${r + 1}`, { act: 'metierRankUp', kind: G.metierCanRank() ? 'green' : '', wide: true, disabled: !G.metierCanRank() })}</div></div>`
        }
        ${clientHtml()}
        ${signatureHtml()}
        ${foldCard('metierPerks', ['ui', 'star'], 'Les bonus du métier', r ? `Rang ${r} sur ${METIER_RANKS}` : 'Dès le rang 1', perks)}
        ${asleep.length ? `<div class="card"><div class="card-title">Métiers endormis</div><div class="card-sub">${asleep.map(k => `${METIERS[k].name} (rang ${G.metierRankOf(k)})`).join(', ')}. Leurs rangs sont gardés, leurs bonus dorment.</div></div>` : ''}
        ${maFerme() ? '' : `<div class="card"><div class="card-title">Changer de métier</div><div class="card-sub">${
            wait > 0
                ? `Encore ${timer(changeUntil)} avant de pouvoir changer.`
                : cost
                  ? `Changer coûte ${fmt(cost)} pièces, puis il faut attendre 7 jours avant de changer encore.`
                  : 'Le premier changement est gratuit : vous avez choisi sans connaître le jeu.'
        } Le métier quitté garde ses rangs.</div><div class="od-foot">${btn('Voir les autres métiers', { act: 'metierOther', size: 'sm', disabled: wait > 0 })}</div></div>`}`;
}
defineSheet('metier', {
    cls: 'metier-sheet',
    title: () => 'Le métier de la ferme',
    open() {
        ui.sel.metierList = false;
        ui.sel.sigOpen = false;
    },
    render() {
        if (!G.metierId())
            return (
                hint('Choisissez la spécialité de votre ferme. Elle se gagne rang par rang, en réussissant des leçons, et fait mieux payer ses produits. Rien d’autre n’est fermé : tout le reste du jeu reste jouable comme avant. Le premier changement de métier est gratuit.') +
                METIER_IDS.map(id => metierPickCard(id)).join('')
            );
        if (ui.sel.metierList)
            return `${hint('Le métier que vous quittez garde ses rangs, mais ses bonus dorment tant qu’il n’est pas votre métier.')}${METIER_IDS.map(id => metierPickCard(id)).join('')}<div class="center">${btn('Retour', { act: 'metierBack', size: 'sm' })}</div>`;
        return dashboard();
    },
});

export function setupMetier() {
    actions({
        metierOpen: () => openSheet('metier', {}),
        metierOther: () => {
            ui.sel.metierList = true;
        },
        metierBack: () => {
            ui.sel.metierList = false;
        },
        metierRankUp: () => G.metierRankUp(),
        clientDeliver: el => G.deliverClient(el),
        sigOpen: () => {
            ui.sel.sigOpen = true;
        },
        sigPick: (el, d) => {
            if (G.setSignature(d.id, k => G.masteryStars(k) >= 1)) ui.sel.sigOpen = false;
        },
        metierPick: (el, d) => {
            const id = d.id;
            if (!G.metierId()) return void G.chooseMetier(id);
            const cost = G.metierChangeCost();
            askBuy(
                {
                    title: `Devenir ${METIERS[id].name.toLowerCase()}`,
                    icon: METIERS[id].icon,
                    text: `${METIERS[G.metierId()].name} garde ses rangs, mais ses bonus dormiront.${cost ? ' Il faudra attendre 7 jours avant de changer encore.' : ' Ce premier changement est gratuit.'}`,
                    cost,
                    run: () => {
                        if (G.chooseMetier(id)) ui.sel.metierList = false;
                    },
                },
                el,
            );
        },
        // sur la page d'accueil : on retient le métier choisi, il est pris en compte à l'enregistrement
        meMetier: (el, d) => {
            if (ui.sel.me) ui.sel.me.metier = d.id;
        },
    });
    return { closeSheet, state };
}
