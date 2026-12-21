// 1.188 : Atelier | Épicerie (L'Épicerie fine).
// Quatre métiers (Épices, Sels, Vinaigres, Huiles), 60 ingrédients des 6 terroirs (+ variétés du Labo),
// Terroirs croisés (+15 % / +30 %), bocaux d'infusion actifs avec geste gratuit « Agiter »,
// Comptoir de commandes, cadeaux aux villageois et Carnet de l'Épicier (24 Grands Classiques).

import { toast } from '../../core/bus.js';
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import { QUALITY } from '../../data/farm.js';
import { VILLAGERS } from '../../data/village.js';
import {
    EPICERIE_LVL,
    EPICERIE_NOTES,
    EPICERIE_NOTE_COL,
    EPICERIE_TERROIRS,
    EPICERIE_TERROIR_IDS,
    EPICERIE_KINDS,
    EPICERIE_KIND_IDS,
    EPICERIE_VESSELS,
    EPICERIE_INGS,
    EPICERIE_ING_IDS,
    EPICERIE_CLASSICS,
    EPICERIE_CARNET,
    EPICERIE_PREFS,
} from '../../data/epicerie.js';
import { epicerieSvg } from '../../art/epicerie.js';
import * as G from '../../systems/index.js';
import { blocks, actions, esc, QUIET } from '../dom.js';
import { ico, art, qStar } from '../icons.js';
import { btn, bar, timer, empty, hint, section } from '../kit.js';
import { freeSlots } from './common.js';
import { defineView, defineLive, ui, go } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { page, filterOf, filterChips, listBar, sortOf, queryOf, matchQ } from '../pager.js';
import { renameBtn } from '../sheets/rename.js';
import { genWrap } from '../genlook.js';
import { innerTabs } from '../innertabs.js';
import { orgFold } from '../studio.js';

const COIN = () => ico(['ui', 'coin']);
const stars = n => `<span class="brew-stars">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}">★</i>`).join('')}</span>`;
const varOf = id => state.genetics && state.genetics.vars && state.genetics.vars[id];

function ingIco(id, cls = 'ico') {
    const v = varOf(id);
    if (v && v.g) return `<i class="${cls}">${genWrap(art('item', v.g.form), v.g)}</i>`;
    return ico(['item', id], cls);
}

function terroirChip(tid) {
    const t = EPICERIE_TERROIRS[tid];
    if (!t) return '';
    return `<span class="ep-terroir" style="--tc:${t.col}"><i></i>${esc(t.name)}</span>`;
}

const currentKind = () => (EPICERIE_KIND_IDS.includes(ui.sel.epicerieKind) ? ui.sel.epicerieKind : 'spices');

// ---------------- Fermé avant niveau 46 ----------------
function closedCard() {
    return `<div class="card island-closed">
        <div class="ic-art">${epicerieSvg({ kind: 'oils', base: 'oliveOil', vessel: 'oilCruet', ings: ['truffle', 'cepe'], cuvee: true, stars: 3 })}</div>
        <div class="card-title">L’Épicerie fine</div>
        <p class="card-sub">Au niveau ${EPICERIE_LVL}, composez vos propres mélanges d’épices, sels aromatisés, vinaigres et huiles parfumées avec les ingrédients de toutes vos contrées.</p>
    </div>`;
}

// ---------------- Bocaux d'infusion actifs ----------------
defineLive('epj', i => {
    const j = state.epicerie && state.epicerie.jars && state.epicerie.jars[i];
    if (!j) return 0;
    if (G.epicerieJarReady(j)) return 1;
    const tot = Math.max(1, j.until - j.start);
    return Math.max(0, Math.min(1, 1 - Math.max(0, j.until - now()) / tot));
});

function jarsHtml() {
    const E = state.epicerie;
    const nReady = G.epicerieReadyCount();
    const allBtn = nReady > 1 ? btn(`Tout récolter (${nReady})`, { act: 'epCollectAll', kind: 'green', wide: true }) : '';
    return `${allBtn}<div class="ep-jars">${E.jars
        .map((j, i) => {
            if (!j) return '';
            const ready = G.epicerieJarReady(j);
            const canCare = G.epicerieJarCanCare(j);
            const p = j.pv;
            const artHtml = epicerieSvg({ ...p, cuvee: !!j.cared });
            return `<div class="brew-vat ep-jar${ready ? ' ready' : canCare ? ' care' : ''}">
                <span class="ep-j-art">${artHtml}</span>
                <div class="bv-main"><b>${esc(p.name)}</b>
                    <div class="card-sub">${ready ? `${p.batch} unités prêtes${j.cared ? ' · Cuvée d’épicier' : ''}` : `${EPICERIE_KINDS[j.kind]?.full || 'Infusion'} · ${p.batch} unités${j.cared ? ' · Cuvée' : ''}`}</div>
                    ${ready ? '' : `${bar(0, 'thin', `epj:${i}`)}<small>${timer(j.until)}</small>`}
                </div>
                <div class="bv-btns">${
                    ready
                        ? btn('Récolter', { act: 'epCollect', data: { i }, kind: 'green', size: 'sm' })
                        : canCare
                          ? btn('Agiter', { act: 'epCare', data: { i }, kind: 'gold', size: 'sm', title: 'Gratuit : −15 % temps, +25 % valeur et +1 qualité' })
                          : '<span class="chip ok">Cuvée</span>'
                }${btn(j.loop ? 'En boucle' : 'Boucle', { act: 'epLoop', data: { i }, kind: j.loop ? 'blue' : '', size: 'sm', icon: ['ui', 'loop'], title: 'Récolter et relancer cette recette automatiquement' })}</div>
            </div>`;
        })
        .join('')}${freeSlots(['ui', 'epicerie'], E.jars.filter(x => !x).length, '1 bocal libre', 'bocaux libres')}</div>`;
}

// ---------------- Compositeur (Épices / Sels / Vinaigres / Huiles) ----------------
function composerHtml(kind) {
    const d = G.epicerieDraft(kind);
    const kDef = EPICERIE_KINDS[kind];
    const pv = G.epiceriePreview(kind);

    const kindSeg = `<div class="bc-row">
        <span class="bc-label">Métier d’épicerie</span>
        <div class="seg n4 ep-kind-seg">${EPICERIE_KIND_IDS.map(
            id => `<button class="${id === kind ? 'on' : ''}" data-act="epKind" data-k="${id}">${esc(EPICERIE_KINDS[id].name)}</button>`,
        ).join('')}</div>
        <small class="pf-hint">${esc(kDef.desc)}</small>
    </div>`;

    const basesHtml = kDef.bases
        .map(b => {
            const locked = !G.epicerieBaseUnlocked(b);
            const noteLbl = EPICERIE_NOTES[b.note] || '';
            const priceTag = b.coins ? `${fmt(b.coins)} p.` : `×${b.qty || 1}`;
            return `<button class="pick-chip${d.base === b.id ? ' on' : ''}${locked ? ' ep-locked' : ''}" data-act="epBase" data-k="${kind}" data-b="${b.id}" ${locked ? 'disabled' : ''}>
                <i class="swatch" style="background:${b.col}"></i>${esc(b.name)}${locked ? ` <small>niv. ${b.lvl}</small>` : ` <small>${priceTag} · ${noteLbl}</small>`}
            </button>`;
        })
        .join('');

    const vesselsHtml = kDef.vessels
        .map(vId => {
            const v = EPICERIE_VESSELS[vId];
            const mini = epicerieSvg({ kind, base: d.base, vessel: vId, ings: pv.ings, bases: pv.bases });
            return `<button class="cf-shape-btn${d.vessel === vId ? ' on' : ''}" data-act="epVessel" data-k="${kind}" data-v="${vId}">
                <span class="cf-sh-ico">${mini}</span><span>${esc(v.name)}</span>
            </button>`;
        })
        .join('');

    const ingSlots = Array.from({ length: kDef.maxIngs }, (_, idx) => {
        const id = d.ings[idx];
        if (!id) {
            return `<button class="brew-slot empty" data-act="epPick" data-k="${kind}"><b>+</b><span>Aromate</span></button>`;
        }
        const m = G.epicerieIngMeta(id);
        const need = (m && m.qty) || 1;
        const have = G.epicerieIngHave(id);
        const tName = EPICERIE_TERROIRS[m?.terroir]?.name || '';
        const noteName = EPICERIE_NOTES[m?.note] || '';
        return `<div class="brew-slot">
            <button class="bs-pick" data-act="epPick" data-k="${kind}">
                ${ingIco(id, 'ico big')}
                <span>${esc(G.epicerieIngName(id))}${varOf(id) ? ' <small class="chip ok">variété</small>' : ''}</span>
                <small class="${have >= need ? '' : 'short'}">${have}/${need} · ${esc(tName)} · ${esc(noteName)}</small>
            </button>
            ${btn('', { act: 'epToggleIng', data: { k: kind, id }, icon: ['ui', 'cross'], kind: 'ghost', size: 'sm', title: 'Retirer' })}
        </div>`;
    }).join('');

    const costParts = [];
    if (pv.cost.coins > 0) {
        costParts.push(`<span class="${state.money >= pv.cost.coins ? 'ok' : 'short'}">${COIN()}${fmt(pv.cost.coins)}</span>`);
    }
    for (const [id, n] of Object.entries(pv.cost.items)) {
        const have = G.epicerieIngHave(id);
        costParts.push(`<span class="${have >= n ? 'ok' : 'short'}">${ingIco(id)}${have}/${n}</span>`);
    }

    const fake = {
        kind,
        base: d.base,
        vessel: d.vessel,
        ings: pv.ings,
        bases: pv.bases,
        stars: pv.harmony.stars,
        classic: !!pv.harmony.classic,
    };

    const canStart = pv.can && pv.freeJar >= 0;
    const terroirBadges = pv.harmony.terroirs.map(terroirChip).join('');

    let blockMsg = '';
    if (!d.ings.length) blockMsg = 'Ajoutez 1 à 3 aromates de vos régions pour composer votre création.';
    else if (pv.lockedBase) blockMsg = `Cette base s’ouvre au niveau ${pv.baseDef.lvl}.`;
    else if (pv.missCoins) blockMsg = `Il faut ${fmt(pv.cost.coins)} pièces pour cette base.`;
    else if (pv.missItems.length)
        blockMsg = `Il manque : ${pv.missItems.map(([id, n]) => `${Math.max(1, n - G.epicerieIngHave(id))} ${esc(G.epicerieIngName(id).toLowerCase())}`).join(', ')}.`;
    else if (pv.freeJar < 0) blockMsg = 'Tous les bocaux d’infusion sont occupés : récoltez un bocal prêt.';

    return `<div class="card brew-compose ep-compose">
        ${kindSeg}
        <div class="bc-row">
            <span class="bc-label">Base du mélange</span>
            <div class="chips-row">${basesHtml}</div>
        </div>
        <div class="bc-row">
            <span class="bc-label">Contenant artisanal</span>
            <div class="cf-shapes">${vesselsHtml}</div>
        </div>
        <div class="bc-row">
            <span class="bc-label">Aromates des terroirs (${d.ings.length}/${kDef.maxIngs})</span>
            <div class="brew-slots">${ingSlots}</div>
        </div>
        <div class="center cf-tools">
            ${btn('Meilleur accord avec mon stock', { act: 'epBest', data: { k: kind }, size: 'sm', icon: ['ui', 'sparkle'] })}
            ${d.ings.length ? btn('Vider', { act: 'epClear', data: { k: kind }, size: 'sm', kind: 'ghost' }) : ''}
        </div>
        ${
            d.ings.length
                ? `<div class="brew-preview cf-preview ep-preview">
                    <div class="bp-art">${epicerieSvg(fake)}</div>
                    <div class="bp-main">
                        <div class="bp-name">${esc(pv.name)}${pv.harmony.classic ? ' <span class="chip ok">Grand Classique</span>' : ''}${pv.known ? ' <span class="chip">déjà créée</span>' : ' <span class="chip ok">nouvelle !</span>'}</div>
                        <div class="bp-stars">Accord ${stars(pv.harmony.stars)} ${terroirBadges}</div>
                        <ul class="bp-why">${pv.harmony.reasons.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
                        <div class="cost">${costParts.join('')}</div>
                        <div class="card-sub">${pv.batch} unités · ~${fmt(pv.value)}${COIN()}/unité · infusion ${formatDuration(pv.time)}${pv.q ? ` · ${qStar(pv.q)} ${QUALITY[pv.q].name}` : ''}</div>
                    </div>
                </div>`
                : '<p class="hint">Combinez des aromates de 2 ou 3 régions différentes pour décrocher le bonus Terroirs croisés (+15 % / +30 %).</p>'
        }
        ${
            canStart
                ? btn(`Lancer l’infusion (${formatDuration(pv.time)})`, { act: 'epStart', data: { k: kind }, kind: 'green', wide: true, size: 'lg', icon: ['ui', 'epicerie'] }) +
                  '<p class="pf-hint cf-mini-tip">Pensez à toucher « Agiter » (gratuit) pendant l’infusion : −15 % temps, +25 % valeur et +1 qualité (Cuvée d’épicier).</p>'
                : `<p class="state-line">${blockMsg}</p>`
        }
    </div>${classicsGuideHtml(kind)}`;
}

function classicsGuideHtml(kind) {
    const carnet = (state.epicerie && state.epicerie.carnet) || {};
    const list = EPICERIE_CLASSICS.filter(c => c.kind === kind);
    const nFound = list.filter(c => carnet[c.id]).length;
    return `<details class="card brew-guide ep-guide">
        <summary><b>Grands Classiques · ${esc(EPICERIE_KINDS[kind].name)}</b><small>${nFound}/${list.length} découverts</small></summary>
        <div class="bg-body">
            <ul class="bg-cls">${list
                .map(c => {
                    const ok = !!carnet[c.id];
                    const recipe = c.need.map(id => G.epicerieIngName(id)).join(' + ');
                    return `<li class="${ok ? 'ok' : ''}"><b>${ok ? '✓ ' : ''}${esc(c.name)}</b> · <small>${esc(recipe)}</small></li>`;
                })
                .join('')}</ul>
        </div>
    </details>`;
}

// ---------------- Mes créations (stock) ----------------
function stockHtml() {
    const all = G.myEpiceries();
    if (!all.length) return empty('Vos mélanges d’épices, sels, vinaigres et huiles apparaîtront ici dès votre première récolte.');
    const inStock = all.filter(c => G.epicerieStock(c.id) > 0);
    const favs = all.filter(c => G.isEpicerieFav(c.id));
    const opts = [
        ['stock', 'En stock', inStock.length],
        ['fav', 'Favoris', favs.length],
        ...EPICERIE_KIND_IDS.map(k => [k, EPICERIE_KINDS[k].name, all.filter(c => c.kind === k).length]),
        ['all', 'Toutes', all.length],
    ];
    const f = filterOf('epiceries', opts);
    const q = queryOf('epiceries');
    const src =
        f === 'stock'
            ? inStock
            : f === 'fav'
              ? favs
              : EPICERIE_KIND_IDS.includes(f)
                ? all.filter(c => c.kind === f)
                : [...all];
    const list = src
        .filter(c => matchQ(q, c.name, EPICERIE_KINDS[c.kind]?.full || '', ...(c.ings || []).map(G.epicerieIngName)))
        .sort((a, b) => G.epicerieStock(b.id) - G.epicerieStock(a.id) || b.stars - a.stars || b.value - a.value);
    const pg = page('epiceries:' + f, list, 10);
    return (
        filterChips('epiceries', opts, f) +
        (list.length ? '' : empty('Aucune création ne correspond.')) +
        pg.top +
        `<div class="list">${pg.items
            .map(c => {
                const n = G.epicerieStock(c.id);
                const eq = n ? G.epicerieQual(c.id) : null;
                const chips = eq
                    ? [
                          [4, 'd'],
                          [3, 'p'],
                          [2, 'g'],
                          [1, 's'],
                      ]
                          .map(([r, k]) => (eq[k] ? `<span class="qchip">${qStar(r)}${eq[k]}</span>` : ''))
                          .join('')
                    : '';
                const price = G.epiceriePrice(c.id);
                const low = price < c.value;
                const side =
                    `<b class="bb-n">×${n}</b><small class="${low ? 'bb-low' : ''}">${fmt(price)}${COIN()}${low ? ' ↓' : ''}</small>` +
                    (n
                        ? btn('Vendre', { act: 'sellEp', data: { id: c.id, n: 1 }, size: 'sm' }) +
                          (n > 1 ? btn('Tout vendre', { act: 'sellEp', data: { id: c.id, n }, kind: 'gold', size: 'sm' }) : '')
                        : '');
                const tChips = (c.terroirs || []).map(terroirChip).join('');
                const sub = `<div class="cf-meta">${stars(c.stars)}<span class="chip">${esc(EPICERIE_KINDS[c.kind]?.name || '')}</span>${c.classic ? '<span class="chip ok">Classique</span>' : ''}${c.cuvee ? '<span class="chip ep-cuvee">Cuvée</span>' : ''}${tChips}${chips}</div>
                    <div class="cf-ings-mini">${(c.ings || []).map(id => `<span class="cf-ing-tag">${ingIco(id)}<span>${esc(G.epicerieIngName(id))}</span></span>`).join('<span class="cf-sep">·</span>')}</div>`;
                const again = `<div class="bb-again">
                    ${btn('Recomposer', { act: 'epLoad', data: { id: c.id }, kind: 'green', size: 'sm', icon: ['ui', 'loop'] })}
                    ${btn('Planifier', { act: 'planEpicerie', data: { id: c.id }, kind: 'gold', size: 'sm', title: 'Planifier plusieurs bocaux' })}
                    ${n > 0 ? btn('Offrir', { act: 'epGiftOpen', data: { id: c.id }, size: 'sm', icon: ['ui', 'heart'] }) : ''}
                    ${n > 0 && G.vaultOpen() ? btn('Au coffre', { act: 'vaultEp', data: { id: c.id }, size: 'sm', icon: ['ui', 'vault'] }) : ''}
                    <button class="fav-star${G.isEpicerieFav(c.id) ? ' on' : ''}" data-act="epFav" data-id="${c.id}" aria-label="Favori">${G.isEpicerieFav(c.id) ? '★' : '☆'}</button>
                    ${btn('Supprimer', { act: 'delEp', data: { id: c.id }, kind: 'red', size: 'sm' })}
                </div>`;
                return `<div class="card brew-beer cf-card${n ? '' : ' none'}">
                    <div class="card-art">${epicerieSvg(c)}</div>
                    <div class="card-main">
                        <div class="card-title"><span class="cf-title-txt">${esc(c.name)}</span>${renameBtn('epicerie', c.id, 'Renommer la création')}</div>
                        <div class="card-sub">${sub}</div>
                        ${again}
                    </div>
                    <div class="card-side">${side}</div>
                </div>`;
            })
            .join('')}</div>${pg.more}${
            G.caveOpen()
                ? `<div class="card"><div class="card-head">${ico(['ui', 'cave'], 'ico big')}<div class="card-main"><div class="card-title">Vieillissement balsamique en cave</div><div class="card-sub">Vos vinaigres maison vieillissent en fût à la cave jusqu’au rang « Vénérable » (×10 valeur). ${
                      G.caveVinegars().length ? `${G.caveVinegars().length} recette${G.caveVinegars().length > 1 ? 's' : ''} prête${G.caveVinegars().length > 1 ? 's' : ''} en stock.` : 'Préparez un vinaigre pour l’affiner en fût.'
                  }</div></div><div class="card-side">${btn('Aller à la cave', { act: 'epCave', kind: 'gold', size: 'sm', icon: ['ui', 'cave'] })}</div></div></div>`
                : ''
        }`
    );
}

// ---------------- Comptoir de commandes ----------------
function ordersHtml() {
    const E = state.epicerie;
    if (!E.orders.length) return empty('Aucune commande d’épicerie pour le moment : les clients du village reviennent vite.');
    return `${hint('Livrez vos créations en stock pour un tarif majoré (+75 %), +3 amitié et +1 Renom.')}<div class="list">${E.orders
        .map(o => {
            const matches = G.epicerieOrderMatches(o);
            const best = matches[0];
            const v = VILLAGERS[o.vid];
            return `<div class="card brew-order${best ? ' ready' : ''}">
                <div class="card-art">${art('villager', o.vid)}</div>
                <div class="card-main">
                    <div class="card-title">${v ? esc(v.name) : 'Client'} <span class="chip">${esc(EPICERIE_KINDS[o.kind]?.name || '')}</span></div>
                    <div class="card-sub">« Je cherche ${esc(G.epicerieOrderText(o))}. »</div>
                    ${best ? `<div class="card-sub">Avec : <b>${esc(best.name)}</b> · ${fmt(G.epicerieOrderPay(o, best.id))}${COIN()}</div>` : '<div class="card-sub">Aucune création en stock ne répond encore à cette commande.</div>'}
                </div>
                <div class="card-side">
                    ${btn('Livrer', { act: 'epOrder', data: { oid: o.id, cid: best ? best.id : '' }, kind: 'green', size: 'sm', disabled: !best })}
                    ${btn('', { act: 'epDrop', data: { oid: o.id }, icon: ['ui', 'cross'], kind: 'ghost', size: 'sm', title: 'Refuser' })}
                </div>
            </div>`;
        })
        .join('')}</div>`;
}

// ---------------- Carnet de l'Épicier ----------------
function carnetHtml() {
    const E = state.epicerie;
    const carnet = E.carnet || {};
    const used = E.usedIngs || {};
    const found = G.epicerieCarnetCount();
    const tot = G.epicerieCarnetTotal();
    const claimSteps = G.epicerieCarnetClaimableSteps();

    const stepsRow = EPICERIE_CARNET.steps
        .map(step => {
            const done = (E.claimedSteps || []).includes(step);
            const ready = claimSteps.includes(step);
            const isRib = step === EPICERIE_CARNET.ribbonAt;
            return `<div class="ep-step${done ? ' done' : ready ? ' ready' : ''}">
                <b>${step}/${tot}</b>
                <small>${fmt(EPICERIE_CARNET.coins(step))} p.${isRib ? ' · +1 Ruban' : ` · +${EPICERIE_CARNET.renom(step)} Renom`}</small>
                ${ready ? btn('Prendre', { act: 'epCarnetClaim', data: { step }, kind: 'gold', size: 'sm' }) : done ? '<span class="chip ok">Pris</span>' : ''}
            </div>`;
        })
        .join('');

    const byKind = EPICERIE_KIND_IDS.map(k => {
        const list = EPICERIE_CLASSICS.filter(c => c.kind === k);
        const okN = list.filter(c => carnet[c.id]).length;
        return orgFold(
            'ep-cl-' + k,
            esc(EPICERIE_KINDS[k].name),
            okN,
            list.length,
            `<div class="ep-classics-grid">${list
                .map(c => {
                    const ok = !!carnet[c.id];
                    const ingsTxt = c.need.map(id => G.epicerieIngName(id)).join(' · ');
                    return `<div class="ep-cl-card${ok ? ' ok' : ''}">
                        <b>${ok ? '✓ ' : ''}${esc(c.name)}</b>
                        <small>${esc(ingsTxt)}</small>
                    </div>`;
                })
                .join('')}</div>`,
        );
    }).join('');

    const usedCount = EPICERIE_ING_IDS.filter(id => used[id]).length;
    const byTerroir = EPICERIE_TERROIR_IDS.map(tid => {
        const ids = EPICERIE_ING_IDS.filter(id => EPICERIE_INGS[id].terroir === tid);
        const okN = ids.filter(id => used[id]).length;
        return orgFold(
            'ep-' + tid,
            terroirChip(tid),
            okN,
            ids.length,
            `<div class="pf-org-grid">${ids
                .map(id => {
                    const ok = !!used[id];
                    return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(G.epicerieIngName(id))}">${ingIco(id)}<span>${esc(G.epicerieIngName(id))}</span></span>`;
                })
                .join('')}</div>`,
        );
    }).join('');

    return `<div class="card">
        <div class="card-head">${ico(['ui', 'epicerie'], 'ico big')}<div class="card-main">
            <div class="card-title">Carnet de l’Épicier (${found}/${tot})</div>
            <div class="card-sub">Six paliers de récompenses, dont un ruban à ${EPICERIE_CARNET.ribbonAt} classiques.</div>
        </div></div>
        ${bar(tot ? found / tot : 0)}
        <div class="ep-steps">${stepsRow}</div>
    </div>
    ${section('Grands Classiques')}
    <div class="card org-list">${byKind}</div>
    ${section(`Aromates travaillés (${usedCount}/${EPICERIE_ING_IDS.length})`)}
    <div class="card org-list">${byTerroir}</div>`;
}

// ---------------- Vue principale ----------------
export function renderEpicerie(el) {
    if (!G.epicerieOpen()) return blocks(el, [['closed', closedCard()]]);
    G.ensureEpicerie();
    const E = state.epicerie;
    const ready = G.epicerieReadyCount();
    const care = G.epicerieCareCount();
    const ord = G.epicerieOrdersReadyCount();
    const claim = G.epicerieCarnetClaimable();
    const T = innerTabs(
        'epicerie',
        [
            ['make', 'Composer', null, ready + care],
            ['stock', 'Créations', null, 0],
            ['orders', 'Commandes', null, ord],
            ['carnet', 'Carnet', null, claim],
        ],
        'make',
    );
    const t = T.cur;
    const kind = currentKind();
    const count = E.creations ? Object.keys(E.creations).length : 0;
    const head =
        t === 'make'
            ? `<div class="card"><div class="card-head">${ico(['ui', 'epicerie'], 'ico big')}<div class="card-main"><div class="card-title">L’Épicerie fine</div><div class="card-sub">${E.jars.length} bocaux d’infusion · épices, sels, vinaigres et huiles des 6 terroirs</div></div></div></div>`
            : '';
    blocks(el, [
        ['tabs', T.html],
        ['jars', t === 'make' ? jarsHtml() : ''],
        ['compose', t === 'make' ? composerHtml(kind) : ''],
        ['head', head],
        ['stockSearch', t === 'stock' && count > 4 ? listBar('epiceries', { search: 'Chercher une création ou un aromate' }) : ''],
        ['stock', t === 'stock' ? stockHtml() : ''],
        ['orders', t === 'orders' ? ordersHtml() : ''],
        ['carnet', t === 'carnet' ? carnetHtml() : ''],
    ]);
}
defineView('machines/epicerie', renderEpicerie);

// ---------------- Feuille de choix d'un aromate (filtrable par Terroir + Variétés du Labo) ----------------
const ING_SORTS = [
    ['stock', 'En stock d’abord'],
    ['name', 'Nom (A à Z)'],
];
defineSheet('epiceriePick', {
    title: o => `Choisir un aromate · ${EPICERIE_KINDS[o.kind]?.name || 'Épicerie'}`,
    render(o) {
        const kind = o.kind || 'spices';
        const d = G.epicerieDraft(kind);
        const all = G.epicerieAvailableIngs('all');
        const vars = all.filter(id => !!varOf(id));
        const q = queryOf('epIng');
        const sort = sortOf('epIng', ING_SORTS);
        const opts = [
            ['stock', 'En stock', all.filter(id => G.epicerieIngHave(id) >= ((G.epicerieIngMeta(id)?.qty) || 1)).length],
            ['all', 'Tous', all.length],
            ...EPICERIE_TERROIR_IDS.map(tid => [tid, EPICERIE_TERROIRS[tid].name, all.filter(id => G.epicerieIngMeta(id)?.terroir === tid).length]),
            ...(vars.length ? [['vars', 'Variétés du Labo', vars.length]] : []),
        ];
        const f = filterOf('epIng', opts);
        const src =
            f === 'stock'
                ? all.filter(id => G.epicerieIngHave(id) >= ((G.epicerieIngMeta(id)?.qty) || 1))
                : f === 'vars'
                  ? vars
                  : EPICERIE_TERROIR_IDS.includes(f)
                    ? all.filter(id => G.epicerieIngMeta(id)?.terroir === f)
                    : all;
        const list = src
            .filter(id => matchQ(q, G.epicerieIngName(id), EPICERIE_TERROIRS[G.epicerieIngMeta(id)?.terroir]?.name || '', EPICERIE_NOTES[G.epicerieIngMeta(id)?.note] || ''))
            .sort((a, b) => (sort === 'name' ? 0 : G.epicerieIngHave(b) - G.epicerieIngHave(a)) || G.epicerieIngName(a).localeCompare(G.epicerieIngName(b), 'fr'));
        const cells = list
            .map(id => {
                const m = G.epicerieIngMeta(id);
                const have = G.epicerieIngHave(id);
                const need = (m && m.qty) || 1;
                const noteName = EPICERIE_NOTES[m?.note] || '';
                const col = EPICERIE_NOTE_COL[m?.note] || '#c88438';
                const tName = EPICERIE_TERROIRS[m?.terroir]?.name || '';
                const sel = d.ings.includes(id);
                return `<button class="pick-cell${sel ? ' locked' : ''}" data-act="epPickSet" data-k="${kind}" data-id="${id}">
                    ${ingIco(id, 'ico big')}
                    <b>${esc(G.epicerieIngName(id))}</b>
                    <small><i class="cf-dot" style="background:${col}"></i>${have}/${need} · ${esc(noteName)}</small>
                    <small class="ep-cell-t">${esc(tName)}</small>
                </button>`;
            })
            .join('');
        return [
            ['search', listBar('epIng', { search: 'Chercher un aromate, terroir ou note', sorts: ING_SORTS })],
            ['chips', filterChips('epIng', opts, f)],
            ['cells', list.length ? `<div class="pick-grid">${cells}</div>` : empty('Aucun aromate ne correspond.')],
        ];
    },
});

// ---------------- Feuille d'offrande aux villageois ----------------
defineSheet('epicerieGift', {
    title: o => {
        const c = G.epicerieOf(o.id);
        return c ? `Offrir : ${esc(c.name)}` : 'Offrir une création';
    },
    render(o) {
        const c = G.epicerieOf(o.id);
        if (!c || G.epicerieStock(c.id) < 1) return empty('Plus de stock disponible.');
        const E = G.ensureEpicerie();
        const rows = Object.values(VILLAGERS)
            .sort((a, b) => (EPICERIE_PREFS[b.id] === c.kind ? 1 : 0) - (EPICERIE_PREFS[a.id] === c.kind ? 1 : 0) || a.name.localeCompare(b.name, 'fr'))
            .map(v => {
                const given = !!(E.gifts && E.gifts.given && E.gifts.given[v.id]);
                const fav = EPICERIE_PREFS[v.id] === c.kind;
                const pts = G.epicerieGiftPts(v.id, c.id);
                return `<div class="card cf-gift-row">
                    <div class="card-art">${art('villager', v.id)}</div>
                    <div class="card-main">
                        <div class="card-title">${esc(v.name)}${fav ? ' <span class="chip ok">Adore</span>' : ''}</div>
                        <div class="card-sub">+${pts} amitié</div>
                    </div>
                    <div class="card-side">${btn(given ? 'Offert' : 'Offrir', { act: 'epGiftDo', data: { vid: v.id, cid: c.id }, kind: 'green', size: 'sm', disabled: given })}</div>
                </div>`;
            })
            .join('');
        return `<div class="list">${rows}</div>`;
    },
});

export function setupEpicerie() {
    actions({
        epKind: (el, d) => {
            if (EPICERIE_KIND_IDS.includes(d.k)) ui.sel.epicerieKind = d.k;
        },
        epBase: (el, d) => G.setEpicerieBase(d.k, d.b),
        epVessel: (el, d) => G.setEpicerieVessel(d.k, d.v),
        epPick: (el, d) => openSheet('epiceriePick', { kind: d.k }),
        epPickSet: (el, d) => {
            if (G.toggleEpicerieIng(d.k, d.id)) closeSheet('epiceriePick');
        },
        epToggleIng: (el, d) => G.toggleEpicerieIng(d.k, d.id),
        epClear: (el, d) => G.clearEpicerieIngs(d.k),
        epBest: (el, d) => {
            if (G.epicerieBestAccord(d.k)) toast('Meilleur accord composé avec votre stock !', ['ui', 'sparkle']);
        },
        epStart: (el, d) => G.startEpicerie(d.k),
        epCare: (el, d) => G.careEpicerieJar(+d.i),
        epLoop: (el, d) => G.toggleEpicerieLoop(+d.i),
        epCollect: (el, d) => G.collectEpicerieJar(+d.i),
        epCollectAll: () => G.collectAllEpicerieJars(),
        sellEp: (el, d) => G.sellEpicerie(d.id, +d.n, el),
        vaultEp: (el, d) => {
            if (G.vaultPutEpicerie(d.id)) toast('Création d’épicerie rangée au coffre-fort !', ['ui', 'vault']);
        },
        epCave: () => go('machines/cave'),
        delEp: (el, d) => {
            if (!confirmTap('delEp' + d.id, el, 'Touchez encore pour supprimer')) return QUIET;
            G.deleteEpicerie(d.id);
        },
        epFav: (el, d) => G.toggleEpicerieFav(d.id),
        epLoad: (el, d) => {
            const k = G.loadEpicerieDraft(d.id);
            if (k) {
                ui.sel.epicerieKind = k;
                ui.sel['it:epicerie'] = 'make';
            }
        },
        epGiftOpen: (el, d) => openSheet('epicerieGift', { id: d.id }),
        epGiftDo: (el, d) => {
            if (G.giftEpicerie(d.vid, d.cid)) closeSheet('epicerieGift');
        },
        epOrder: (el, d) => G.deliverEpicerieOrder(d.oid, d.cid, el),
        epDrop: (el, d) => G.dismissEpicerieOrder(d.oid),
        epCarnetClaim: (el, d) => G.claimEpicerieCarnet(+d.step, el),
    });
}
