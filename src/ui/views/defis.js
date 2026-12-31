// Les grands défis (1.1) : la carte du volet Commandes, la fiche du défi, le choix d'une création à présenter,
// et la salle des trophées.
import { lieuLa } from '../../core/ferme.js';
import { state } from '../../core/state.js';
import { fmt } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { ANIMALS } from '../../data/animals.js';
import { DECOS } from '../../data/farm.js';
import { VILLAGERS } from '../../data/village.js';
import { DEFI, DEFIS } from '../../data/defis.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { ico, art } from '../icons.js';
import { emptyGo, btn, bar, timer, section, hint, empty, toggle } from '../kit.js';
import { CUP_POINTS } from '../../data/cup.js';
import { now } from '../../core/clock.js';
import { defineSheet, closeSheet } from '../sheets.js';
import { animalArt } from '../genlook.js';
import { varArt } from './lab.js';
import { legendCell } from './cave.js';
import { CAVE_FAMILIES } from '../../data/cave.js';
import { perfumeSvg } from '../../art/perfume.js';

const CUPS = ['cupNone', 'cupBronze', 'cupSilver', 'cupGold', 'cupPlat', 'cupDiamond'];
const QNAME = ['', 'argent ou or', 'or'];
const medalRow = n => `<span class="defi-cups">${[1, 2, 3].map(m => `<i class="${n >= m + 1 ? 'on' : ''}">${art('ui', CUPS[m])}</i>`).join('')}</span>`;
const medalLabel = n => (n >= 4 ? 'Or' : n === 3 ? 'Argent' : n === 2 ? 'Bronze' : n === 1 ? 'Encore 1 étape pour le bronze' : '2 étapes pour le bronze');

function stepIcon(st) {
    if (st.done) return ['ui', 'check'];
    if (st.kind === 'give') return ['item', st.items[0].id];
    if (st.kind === 'count') return st.icon || ['ui', 'trophy'];
    return st.kind === 'animal' ? ['animal', 'cow'] : st.kind === 'beer' ? ['ui', 'beer'] : st.kind === 'perfume' ? ['ui', 'perfume'] : ['ui', 'packet'];
}

// une ligne d'étape (carte et fiche)
function stepRow(st, k, full) {
    const f = G.stepFrac(st);
    const act = !st.done && (G.canGive(st) || G.canPresent(st));
    const sub = st.done ? (st.who ? `Présenté : ${esc(st.who)}` : 'Réussi') : G.stepText(st);
    const side = st.done
        ? ''
        : st.kind === 'give'
          ? btn('Livrer', { act: 'giveDefi', data: { k }, size: 'sm', kind: act ? 'green' : '', disabled: !act })
          : st.kind === 'count'
            ? `<small class="defi-num">${fmt(G.stepCount(st))} / ${fmt(st.n)}</small>`
            : btn('Présenter', { act: 'open', data: { sheet: 'defiPick', k }, size: 'sm', kind: act ? 'green' : '' });
    let detail = '';
    if (full && st.kind === 'give' && !st.done)
        detail = `<div class="defi-items">${st.items
            .map(x => {
                const have = G.haveQ(x.id, st.q);
                return `<button class="defi-item${x.got >= x.n ? ' ok' : ''}" data-act="produce" data-id="${x.id}">${ico(['item', x.id])}<span>${ITEMS[x.id].name}</span><b>${fmt(x.got)} / ${fmt(x.n)}</b><small>${x.got >= x.n ? 'livré' : `${fmt(have)} en stock${st.q ? ` (${QNAME[st.q]})` : ''}`}</small></button>`;
            })
            .join('')}</div>`;
    return `<div class="defi-step${st.done ? ' done' : ''}${act ? ' ready' : ''}">${ico(stepIcon(st), 'ico')}<div class="defi-main"><b>${st.name}</b><small>${sub}</small>${st.done ? '' : bar(f)}</div><div class="defi-side">${side}</div>${detail}</div>`;
}

// ---------------- la carte du volet Commandes ----------------
function mainCard() {
    if (state.level < DEFI.lvl - 2) return null;
    if (!G.defiOpen())
        return `<div class="card locked defi-card">${ico(['ui', 'cupGold'], 'ico big')}<div class="card-main"><div class="card-title">Les grands défis</div><div class="card-sub">Au niveau ${DEFI.lvl}, un villageois vous confiera un grand défi de deux semaines : médailles, rubans et décorations uniques.</div></div></div>`;
    const d = G.curDefi();
    if (!d) return offerCard();
    const def = DEFIS[d.id],
        n = G.stepsDone(d);
    const head = `<div class="card-head">${ico(['villager', def.who], 'ico big')}<div class="card-main"><div class="card-title">${def.name}</div><div class="card-sub">Grand défi · ${medalLabel(n)}</div></div><span class="timer-pill">${ico(['ui', 'clock'])}${timer(d.end)}</span></div>`;
    if (d.awarded)
        return `<div class="card defi-card won">${head}<p class="card-sub center">${ico(['ui', CUPS[d.awarded]], 'ico big')} Médaille ${DEFI.medals[d.awarded - 1].name.toLowerCase()} ! Choisissez dès maintenant le prochain défi.</p>${offerList()}</div>`;
    return `<div class="card defi-card">${head}${medalRow(n)}<div class="defi-steps">${d.steps.map((st, k) => stepRow(st, k, false)).join('')}</div>
        ${btn('Voir le défi', { act: 'open', data: { sheet: 'defi' }, size: 'sm', wide: true })}</div>`;
}

// 1.96 : le défi éclair, sous le grand défi
function miniCard() {
    if (!G.defiOpen()) return '';
    const m = G.curMini();
    if (!m) {
        if (!G.miniList().length) return '';
        return `<div class="card defi-card mini">${ico(['ui', 'star'], 'ico big')}<div class="card-main"><div class="card-title">Défi éclair</div><div class="card-sub">Une seule étape, trois jours. ${G.miniLog().length ? `${G.miniLog().length} réussi${G.miniLog().length > 1 ? 's' : ''}.` : 'Des pièces et de l’expérience, sans toucher au grand défi.'}</div></div>${btn('Lancer', { act: 'startMini', kind: 'gold', size: 'sm' })}</div>`;
    }
    const done = G.miniDone(m);
    return `<div class="card defi-card mini${done ? ' won' : ''}"><div class="card-head">${ico(m.icon, 'ico big')}<div class="card-main"><div class="card-title">Défi éclair</div><div class="card-sub">${m.text.replace('{n}', fmt(m.n))}</div></div><span class="timer-pill">${ico(['ui', 'clock'])}${timer(m.end)}</span></div>${bar(G.miniCount(m) / m.n)}
        <div class="defi-side"><small class="defi-num">${fmt(G.miniCount(m))} / ${fmt(m.n)}</small>${done ? btn('Récupérer', { act: 'claimMini', kind: 'gold', size: 'sm' }) : ''}</div></div>`;
}
export function defiCard() {
    const c = mainCard();
    return c ? c + miniCard() : c;
}

// 1.40 : on choisit son grand défi parmi trois
function offerList() {
    const offer = G.defiOffer();
    if (!offer) return '';
    const T = (state.defis && state.defis.trophies) || {};
    return `<div class="defi-offer">${offer
        .map(id => {
            const def = DEFIS[id],
                t = T[id];
            const steps = def.steps.map(x => x.name).join(' · ');
            const tag =
                t && t.best
                    ? `${ico(['ui', CUPS[t.best]])}meilleure médaille : ${DEFI.medals[t.best - 1].name.toLowerCase()}`
                    : 'Jamais gagné en or : un monument à la clé';
            return `<div class="offer-row">${ico(['villager', def.who], 'ico big')}<div class="card-main"><div class="card-title">${def.name}</div><div class="card-sub">${steps}</div><small class="offer-tag">${tag}</small></div>${btn('Choisir', { act: 'pickDefi', data: { id }, kind: 'gold', size: 'sm' })}</div>`;
        })
        .join('')}</div>`;
}
function offerCard() {
    if (!G.defiOffer()) return null;
    return `<div class="card defi-card offer"><div class="card-head">${ico(['ui', 'cupGold'], 'ico big')}<div class="card-main"><div class="card-title">Choisissez votre grand défi</div><div class="card-sub">Deux semaines pour quatre étapes. L’or construit son monument ; le platine et le diamant rapportent plus de points à la Coupe de la vallée.</div></div></div>${offerList()}
        ${btn('La Coupe de la vallée', { act: 'open', data: { sheet: 'cup' }, size: 'sm', wide: true, icon: ['ui', 'cupRank' + G.cupRank()] })}</div>`;
}

// ---------------- la fiche du défi ----------------
defineSheet('defi', {
    title: () => (G.curDefi() ? DEFIS[G.curDefi().id].name : 'Grand défi'),
    render() {
        const d = G.curDefi();
        if (!d) return empty('Pas de grand défi en cours.');
        const def = DEFIS[d.id],
            n = G.stepsDone(d);
        const deco = DECOS[def.deco];
        const t = (state.defis.trophies || {})[d.id];
        return `<div class="defi-intro">${art('villager', def.who)}<div><b>${VILLAGERS[def.who].name}</b><p>« ${def.intro} »</p></div></div>
            <div class="defi-medals">${medalRow(n)}<span>${d.awarded ? `Médaille ${DEFI.medals[d.awarded - 1].name.toLowerCase()} gagnée` : medalLabel(n)} · encore ${timer(d.end, 'b')}</span></div>
            ${d.awarded ? '' : aimRow(d)}
            ${section('Les 4 étapes')}<div class="defi-steps full">${d.steps.map((st, k) => stepRow(st, k, true)).join('')}</div>
            ${section('Les médailles')}
            <div class="defi-rewards">${DEFI.medals
                .map((M, k) => {
                    const coins = Math.round(M.coins * G.defiScale());
                    const star =
                        M.star >= 2 ? '2 étoiles' : M.star >= 1.5 ? '1,5 étoile' : M.star >= 1 ? '1 étoile' : M.star >= 0.5 ? '½ étoile' : '¼ d’étoile';
                    const how = k < 3 ? `${k + 2} étapes` : k === 3 ? '4 étapes, tout livré en or ou mieux' : `platine en ${DEFI.diamondDays} jours`;
                    return `<div class="defi-reward">${art('ui', CUPS[k + 1])}<b>${M.name}</b><small>${how} · ${CUP_POINTS[k + 1]} point${CUP_POINTS[k + 1] > 1 ? 's' : ''} de Coupe</small><small>${fmt(coins)} pièces · ${star}${M.rubans ? ` · ${M.rubans} ruban${M.rubans > 1 ? 's' : ''}` : ''}</small></div>`;
                })
                .join('')}</div>
            <div class="card defi-deco">${art('ui', def.deco)}<div class="card-main"><div class="card-title">${deco.name}</div><div class="card-sub">${t && t.gold ? 'Déjà gagnée : elle est dans vos décorations.' : 'Décoration unique, la première fois que vous gagnez l’or sur ce défi.'}</div></div></div>
            ${hint('Livrer garde ce qui est déjà donné : vous pouvez apporter les produits en plusieurs fois. Le marché ne vend pas ce que le défi attend.')}`;
    },
});

// viser le platine : ne livrer que de l'or ou mieux ; le diamant, en moins de 7 jours
function aimRow(d) {
    const left = d.start + DEFI.diamondDays * 864e5;
    const txt = d.mixed
        ? 'Des produits ordinaires ont déjà été livrés : le platine n’est plus possible sur ce défi.'
        : d.aimGold
          ? `Platine en vue${now() < left ? `, et diamant si tout est fini dans ${timer(left, 'b')}` : ''}.`
          : 'Activez pour ne livrer que de l’or ou mieux, et viser le platine.';
    return `<div class="card aim-card">${toggle('Viser le platine (livrer en or)', d.aimGold, 'aimGold', {})}<p class="card-sub">${txt}</p></div>`;
}

// ---------------- présenter une bête ou une variété ----------------
defineSheet('defiPick', {
    title: 'Présenter au jury',
    render(o) {
        const d = G.curDefi();
        const st = d && d.steps[+o.k];
        if (!st || st.done) return empty('Cette étape est déjà réussie.');
        if (st.kind === 'animal') {
            const list = G.animalCandidates().sort((a, b) => b.score - a.score);
            if (!list.length) return empty('Aucune bête à présenter.');
            return `<p class="card-sub">Le jury veut une bête qui dépasse son espèce d’au moins <b>${st.n} points</b> de gènes (élevez, croisez les meilleures).</p>
                <div class="pick-grid">${list
                    .slice(0, 24)
                    .map(
                        c =>
                            `<button class="pick-cell${c.score >= st.n ? ' ok' : ' short'}" data-act="presentDefi" data-k="${o.k}" data-id="${c.a.uid}"><span class="pc-art">${animalArt(c.a.type, c.a.g)}</span><b>${esc(c.a.name)}</b><span class="pc-cost">${ANIMALS[c.a.type].name} · ${c.score} pt${c.score > 1 ? 's' : ''}</span></button>`,
                    )
                    .join('')}</div>`;
        }
        if (st.kind === 'beer') {
            const list = G.beerCandidates().sort((a, b) => b.score - a.score);
            if (!list.length) return emptyGo('Aucune bière maison à présenter.', 'Aller à la brasserie', 'machines/brew#make');
            return `<p class="card-sub">Le jury veut une bière maison d’au moins <b>${st.n} étoile${st.n > 1 ? 's' : ''}</b> (accordez bien le malt, le houblon et les ingrédients).</p>
                <div class="pick-grid">${list
                    .map(
                        c =>
                            `<button class="pick-cell${c.score >= st.n ? ' ok' : ' short'}" data-act="presentDefi" data-k="${o.k}" data-id="${c.b.id}"><span class="pc-art">${ico(['ui', 'beer'], 'ico big')}</span><b>${esc(c.b.name)}</b><small>${'★'.repeat(c.score)}</small></button>`,
                    )
                    .join('')}</div>`;
        }
        if (st.kind === 'perfume') {
            const list = G.perfumeCandidates().sort((a, b) => b.score - a.score);
            if (!list.length) return emptyGo('Aucun parfum maison à présenter.', 'Aller aux Senteurs', 'machines/perfume#compose');
            return `<p class="card-sub">Le jury veut un parfum maison d’au moins <b>${st.n} étoile${st.n > 1 ? 's' : ''}</b> (accordez bien la pyramide et la méthode d’extraction).</p>
                <div class="pick-grid">${list
                    .map(
                        c =>
                            `<button class="pick-cell${c.score >= st.n ? ' ok' : ' short'}" data-act="presentDefi" data-k="${o.k}" data-id="${c.p.id}"><span class="pc-art">${perfumeSvg(c.p)}</span><b>${esc(c.p.name)}</b><small>${'★'.repeat(c.score)}</small></button>`,
                    )
                    .join('')}</div>`;
        }
        const list = G.varietyCandidates().sort((a, b) => b.score - a.score);
        if (!list.length) return emptyGo('Aucune variété à présenter.', 'Croiser au labo', 'machines/lab#cross');
        return `<p class="card-sub">Le jury veut une variété qui gagne au moins <b>${st.n} points</b> de saveur sur son espèce.</p>
            <div class="pick-grid">${list
                .slice(0, 24)
                .map(
                    c =>
                        `<button class="pick-cell${c.score >= st.n ? ' ok' : ' short'}" data-act="presentDefi" data-k="${o.k}" data-id="${c.v.id}"><span class="pc-art">${varArt(c.v)}</span><b>${esc(G.varName(c.v))}</b><span class="pc-cost">${String(c.score).replace('.', ',')} points</span></button>`,
                )
                .join('')}</div>`;
    },
});

// 1.6.3 : les lots légendaires de la cave, un par famille
function caveTrophies() {
    if (!G.caveOpen()) return '';
    const L = (state.cave && state.cave.legends) || {};
    const fams = Object.keys(CAVE_FAMILIES).filter(f => f !== 'beer' || G.cellarOpen() || L.beer);
    const won = fams.filter(f => L[f]).length;
    return `${section('Lots légendaires de la cave', `<small class="o-count small">${won} / ${fams.length}</small>`)}<p class="card-sub">Le premier lot légendaire de chaque famille rapporte un ruban.</p>
        <div class="trophy-grid">${fams.map(f => (L[f] ? legendCell(f, L[f]) : `<div class="trophy none">${ico(['ui', 'cave'], 'ico big')}<b>${CAVE_FAMILIES[f].name}</b><small>À décrocher</small></div>`)).join('')}</div>`;
}

// ---------------- la salle des trophées ----------------
defineSheet('trophies', {
    title: 'Salle des trophées',
    render() {
        const T = (state.defis && state.defis.trophies) || {};
        const cur = G.curDefi();
        if (!lieuLa('defi')) return caveTrophies();
        const won = Object.values(T).filter(t => t.best).length;
        const left = Object.keys(DEFIS).filter(id => !(T[id] && T[id].n) && !(cur && cur.id === id)).length;
        return `<p class="card-sub">${G.defiOpen() ? `${won} défi${won > 1 ? 's' : ''} sur ${Object.keys(DEFIS).length} médaillé${won > 1 ? 's' : ''}. Un nouveau défi arrive toutes les deux semaines, tiré au hasard.` : `Les grands défis commencent au niveau ${DEFI.lvl}.`}</p>
            <div class="trophy-grid">${Object.entries(DEFIS)
                .filter(([id]) => (T[id] && T[id].n) || (cur && cur.id === id))
                .sort((a, b) => ((T[b[0]] || {}).best || 0) - ((T[a[0]] || {}).best || 0))
                .map(([id, def]) => {
                    const t = T[id] || { best: 0, n: 0 };
                    const now = cur && cur.id === id;
                    return `<div class="trophy${t.gold ? '' : t.best ? ' part' : ' none'}${now ? ' now' : ''}">${art('ui', def.deco)}<b>${def.name}</b><small>${now ? 'En cours' : t.n ? `${t.n} fois · ${DEFI.medals[t.best - 1].name.toLowerCase()}` : 'Pas encore joué'}</small>${t.best ? `<span class="trophy-cup">${art('ui', CUPS[t.best])}</span>` : ''}</div>`;
                })
                .join('')}</div>${left ? `<p class="card-sub center">${left} défi${left > 1 ? 's' : ''} encore à jouer. Leur trophée apparaîtra ici.</p>` : ''}${caveTrophies()}`;
    },
});

export function setupDefis() {
    actions({
        giveDefi: (el, d) => G.giveDefi(+d.k, el),
        presentDefi: (el, d) => G.presentDefi(+d.k, d.id, el) && closeSheet('defiPick'),
        pickDefi: (el, d) => G.pickDefi(d.id),
        aimGold: () => G.toggleAimGold(),
        startMini: () => G.startMini(),
        claimMini: el => G.claimMini(el),
    });
}
