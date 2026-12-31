// Atelier | Machines : chaque machine en vignette, et son tiroir de recettes.
import { searchBox, queryOf, matchQ, page, noHit } from '../pager.js';
import { planCard } from '../sheets/plan.js';
import { state } from '../../core/state.js';
import { fmt, formatDuration } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { MACHINES, RECIPES } from '../../data/machines.js';
import { QUALITY } from '../../data/farm.js';
import * as G from '../../systems/index.js';
import { blocks, actions, byId, esc } from '../dom.js';
import { ico, artImg, qStar } from '../icons.js';
import { emptyGo, btn, bar, toggle, tip15, card, timer } from '../kit.js';
import { NIGHT_BATCH, MACH_CHAR } from '../../data/progress.js';
import { defineView, defineLive, defineLiveText, ui, refresh } from '../app.js';
import { longPress } from '../longpress.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { pinBar } from './common.js';
import { now } from '../../core/clock.js';
import { bldRow } from '../sheets/upgrades.js';
import { renameBtn } from '../sheets/rename.js';
import { askBuy } from '../sheets/askbuy.js';
import { afBlocs, afOnglets, setupArtisanFerme } from './artisanferme.js';
import { levainCall, levainRow } from '../sheets/levain.js';

// 1.234 : la plaque de caractère, posée au pied de la machine
const plaque = m => {
    const k = G.charOf(m);
    return k ? `<span class="m-plaque" title="${MACH_CHAR.kinds[k].name}">${ico(['ui', MACH_CHAR.kinds[k].icon])}</span>` : '';
};
// 1.272 : le bocal de levain, à côté du four à pain
const levainPot = m => (m.type === 'bakery' && G.levainOpen() && G.levain() ? `<span class="m-levain">${ico(G.levainArt())}</span>` : '');
const puffs = m => (G.machineBusy(m) ? '<i class="puff"></i><i class="puff p2"></i><i class="puff p3"></i>' : '');
defineLive('mac', i => G.machinePct(state.machines[i] || { queue: [] }));
defineLive('mac2', i => G.machinePct2(state.machines[i] || { queue: [] }));
defineLiveText('macLeft', i => G.machineLeft(state.machines[i] || { queue: [] }));

function machineWantedCount(m, wanted) {
    let n = 0;
    for (const r of G.recipesOf(m.type)) if (G.recipeUnlocked(r.id) && wanted.has(r.id)) n++;
    return n;
}

function tile(m, i, wanted) {
    const cur = m.queue[0];
    const ready = Object.entries(m.out).filter(([, n]) => n > 0);
    const needN = machineWantedCount(m, wanted);
    const status = cur
        ? `<div class="m-now">${ico(['item', cur])}<span>${ITEMS[cur].name}</span></div>${bar(0, 'm-bar', `mac:${i}`)}<div class="m-time"><span data-live-t="macLeft:${i}"></span>${m.queue.length > 1 ? ` · +${m.queue.length - 1} en file` : ''}</div>`
        : m.loop
          ? '<div class="m-idle">En boucle : ingrédients manquants</div>'
          : '';
    return `<div class="mtile${G.machineBusy(m) ? ' working' : ''}${ready.length ? ' has-out' : ''}${m.fav ? ' is-fav' : ''}${needN ? ' wanted' : ''}" data-anchor="machine:${i}">
        <button class="mtile-fav${m.fav ? ' on' : ''}" data-act="toggleMachineFav" data-i="${i}" aria-label="${m.fav ? 'Retirer des favoris' : 'Épingler en favori'}" title="${m.fav ? 'Retirer des favoris' : 'Épingler en favori'}">${ico(['ui', 'star'])}</button>
        ${needN ? `<span class="mtile-need" title="${needN} recette${needN > 1 ? 's' : ''} demandée${needN > 1 ? 's' : ''}">Demandé</span>` : ''}
        <button class="mtile-main" data-act="open" data-sheet="machine" data-i="${i}" data-from="workshop">
            <span class="m-art">${artImg('machine', m.type)}${puffs(m)}${plaque(m)}${levainPot(m)}</span>
            <span class="m-name">${esc(G.machineName(m))}${m.loop ? ico(['ui', 'loop'], 'ico m-loop') : ''}</span>
            ${status}
        </button>
        ${ready.length ? `<button class="m-collect" data-act="collectMachine" data-i="${i}">${ready.map(([id, n]) => `<span>${ico(['item', id])}×${n * (RECIPES[id].outQty || 1)}</span>`).join('')}<b>Récupérer</b></button>` : ''}
    </div>`;
}

// 1.38 : un filtre en haut de l'atelier ; les machines prêtes passent devant, les machines oubliées depuis 7 jours derrière
// 1.145 : le comptoir a son propre onglet Atelier › Comptoir et ne figure plus dans la grille Production
// 1.190 : Production 2.0 — favoris épinglés, filtres Demandées / En boucle et familles de machines
const WEEK = 7 * 864e5;
const isProdMachine = m => m && m.type !== 'counter';
const mState = m => (G.outCount(m) > 0 ? 'ready' : G.machineBusy(m) ? 'busy' : 'idle');
export const MACHINE_CATS = {
    base: new Set(['mill', 'dairy', 'alpineDairy', 'sawmill', 'oilmill', 'sugarmill', 'malthouse', 'dryer', 'saloir']),
    cook: new Set(['bakery', 'kitchen', 'smokehouse', 'pastaworks', 'cannery', 'deli', 'fishmonger', 'stove', 'crepery', 'marmite', 'pizzeria']),
    sweet: new Set(['press', 'confectionery', 'icecream', 'brewery', 'chocolatier', 'winery', 'still', 'pastry']),
    craft: new Set(['loom', 'tailor', 'soapworks', 'forge', 'pottery', 'dyeworks', 'jewelry', 'perfumery', 'saddlery', 'emballerie']),
    world: new Set(['juiceBar', 'islandBakery', 'rumDistillery', 'earthOven', 'tajine', 'orientalSweets', 'tiledStove', 'taigaPot', 'berryKettle', 'wok', 'steamer', 'wagashi']),
};
const MCAT_LABELS = [
    ['all', 'Toutes familles'],
    ['base', 'Base'],
    ['cook', 'Cuisine'],
    ['sweet', 'Douceurs'],
    ['craft', 'Artisanat'],
    ['world', 'Contrées'],
];
const MFILTERS = [
    ['all', 'Toutes'],
    ['fav', 'Favoris'],
    ['char', 'Caractère à choisir'],
    ['wanted', 'Demandées'],
    ['ready', 'Prêtes'],
    ['busy', 'En marche'],
    ['loop', 'En boucle'],
    ['idle', 'À l’arrêt'],
];
function machineMatches(m, q) {
    if (!q) return true;
    const d = MACHINES[m.type];
    if (d && matchQ(q, d.name, G.machineName(m))) return true;
    return G.recipesOf(m.type).some(r => G.recipeUnlocked(r.id) && matchQ(q, ITEMS[r.id]?.name || ''));
}
function machineList(wanted) {
    const f = ui.sel.mfilter || 'all',
        cat = ui.sel.mcat || 'all',
        q = queryOf('workshop'),
        rank = { ready: 0, busy: 1, idle: 2 },
        t = now();
    return state.machines
        .map((m, i) => [m, i])
        .filter(([m]) => {
            if (!isProdMachine(m)) return false;
            if (cat !== 'all' && MACHINE_CATS[cat] && !MACHINE_CATS[cat].has(m.type)) return false;
            if (f === 'fav' && !m.fav) return false;
            else if (f === 'wanted' && !machineWantedCount(m, wanted)) return false;
            else if (f === 'loop' && !m.loop) return false;
            else if (f === 'char' && !G.charReady(m)) return false;
            else if (f !== 'all' && f !== 'fav' && f !== 'wanted' && f !== 'loop' && f !== 'char' && mState(m) !== f) return false;
            return machineMatches(m, q);
        })
        .sort(([a, i], [b, j]) => {
            const ra = rank[mState(a)],
                rb = rank[mState(b)];
            if (ra === 0 || rb === 0) if (ra !== rb) return ra - rb;
            if (!!b.fav !== !!a.fav) return (b.fav ? 1 : 0) - (a.fav ? 1 : 0);
            if (ra !== rb) return ra - rb;
            return (t - (a.used || 0) > WEEK) - (t - (b.used || 0) > WEEK) || i - j;
        });
}
function machineFilter(wanted) {
    const prod = state.machines.filter(isProdMachine);
    if (prod.length < 6) return '';
    const f = ui.sel.mfilter || 'all';
    const cat = ui.sel.mcat || 'all';
    const countOf = k =>
        k === 'all'
            ? prod.length
            : k === 'fav'
              ? prod.filter(m => m.fav).length
              : k === 'wanted'
                ? prod.filter(m => machineWantedCount(m, wanted) > 0).length
                : k === 'loop'
                  ? prod.filter(m => m.loop).length
                  : k === 'char'
                    ? prod.filter(G.charReady).length
                    : prod.filter(m => mState(m) === k).length;
    const statusChips = MFILTERS.filter(([k]) => k === 'all' || k === 'ready' || k === 'busy' || k === 'idle' || k === f || countOf(k) > 0)
        .map(([k, label]) => `<button class="pick-chip${f === k ? ' on' : ''}" data-act="mfilter" data-f="${k}">${label} · ${countOf(k)}</button>`)
        .join('');
    const catChips =
        prod.length >= 12
            ? `<div class="chips-row mcat">${MCAT_LABELS.filter(([k]) => k === 'all' || k === cat || prod.some(m => MACHINE_CATS[k].has(m.type)))
                  .map(([k, label]) => `<button class="pick-chip sm${cat === k ? ' on' : ''}" data-act="mcat" data-c="${k}">${label}</button>`)
                  .join('')}</div>`
            : '';
    return `<div class="chips-row mfilter">${statusChips}</div>${catChips}`;
}

// 1.219 : la fournée de nuit, une carte sous les outils
function nightCard() {
    if (!G.nbOpen() || !G.nbRecipes().length) return '';
    const b = state.nbatch;
    if (!b)
        return card({
            icon: ['ui', 'lantern'],
            title: 'Fournée de nuit',
            sub: 'Une grande quantité, prête à votre retour',
            side: btn('Préparer', { act: 'open', data: { sheet: 'night' }, size: 'sm' }),
        });
    return card({
        icon: ['item', b.id],
        title: 'Fournée de nuit',
        sub: `${ITEMS[b.id].name} · ${b.n + G.nbExtra(b.n)} lots${G.nbReady() ? '' : ` · ${timer(b.until)}`}`,
        side: G.nbReady() ? btn('Récupérer', { act: 'nbCollect', kind: 'gold', size: 'sm' }) : '',
    });
}

// 1.219 : la première ouverture montre d'abord les machines visibles, puis les autres juste après
const FIRST_TILES = 12;
let allShown = false;
function showRest() {
    if (allShown || showRest.t) return;
    showRest.t = setTimeout(() => {
        allShown = true;
        refresh();
    }, 80);
}
// les dessins des machines se préparent un par un quand le téléphone ne fait rien
function warmMachines() {
    if (typeof requestIdleCallback !== 'function') return;
    const todo = [...new Set(state.machines.filter(isProdMachine).map(m => m.type))];
    const step = () => {
        const type = todo.shift();
        if (!type) return;
        artImg('machine', type);
        requestIdleCallback(step);
    };
    setTimeout(() => requestIdleCallback(step), 1500);
}

function renderWorkshop(el) {
    // la ferme de l'artisan a son établi, son horloge et sa boutique ; ailleurs, un seul volet
    const T = afOnglets();
    if (T && T.cur !== 'machines') return blocks(el, [['tabs', T.html], ...afBlocs(T.cur)]);
    const prod = state.machines.filter(isProdMachine);
    const any = prod.some(m => G.outCount(m) > 0);
    const restN = G.restartableCount();
    const wanted = G.wantedCounts();
    const list = machineList(wanted);
    const tiles = allShown ? list : list.slice(0, FIRST_TILES);
    if (tiles.length < list.length) showRest();
    blocks(el, [
        ...(T ? [['tabs', T.html]] : []),
        [
            'top',
            `<div class="view-top end"><div class="actions">${btn(restN ? `Relancer (${restN})` : 'Relancer', { act: 'restartMachines', kind: restN ? 'green' : '', size: 'sm', icon: ['ui', 'loop'], disabled: !restN })}${btn('Tout récupérer', { act: 'collectMachines', kind: any ? 'gold' : '', size: 'sm', icon: ['ui', 'basket'], disabled: !any })}</div></div>`,
        ],
        // 1.137 : un plan en cours garde sa carte ; sinon, plan et programmes tiennent sur une ligne, et seulement quand il y a assez de machines
        [
            'plan',
            G.planOf()
                ? planCard()
                : prod.length >= 4
                  ? `<div class="ws-tools">${btn('Plan de production', { act: 'open', data: { sheet: 'plan' }, size: 'sm', icon: ['ui', 'loop'] })}${btn('Programmes', { act: 'open', data: { sheet: 'presets' }, size: 'sm' })}</div>`
                  : '',
        ],
        ['night', nightCard()],
        ['levain', levainCall()],
        ['pin', pinBar()],
        ['wsearch', prod.length >= 12 ? searchBox('workshop', 'Chercher un atelier ou une recette…') : ''],
        [
            'grid',
            prod.length
                ? `${machineFilter(wanted)}${list.length ? `<div class="mgrid">${tiles.map(([m, i]) => tile(m, i, wanted)).join('')}</div>` : noHit('workshop', 'Aucun atelier dans ce filtre.')}`
                : emptyGo('Aucune machine pour le moment. Le moulin s’achète au marché dès le niveau 3.', 'Voir les machines', 'market/shop#machines'),
        ],
        ['hint', tip15('Touchez l’étoile d’une machine pour l’épingler en favori. Dans son tiroir, choisissez ×1, ×3 ou Max pour remplir la file d’un geste.')],
    ]);
}
defineView('machines/workshop', renderWorkshop);

// ---------------- le tiroir d'une machine ----------------
const teacherBadge = r =>
    r.teacher
        ? `<span class="rt-who">${artImg('villager', r.teacher)}</span>`
        : G.isMamieDish(r.id)
          ? `<span class="rt-who">${artImg('villager', 'odette')}</span>`
          : '';

function queueSlots(m, i) {
    return `<div class="mslots">${Array.from({ length: G.machineSlots(m.type) }, (_, k) => {
        const id = m.queue[k];
        if (!id) return '<span class="mslot empty"></span>';
        if (k === 0) return `<span class="mslot now">${artImg('item', id)}${bar(G.machinePct(m), 'slot-bar', `mac:${i}`)}</span>`;
        if (k === 1 && m.lane2)
            return `<button class="mslot now can-cancel" data-act="cancelQueued" data-i="${i}" data-k="${k}" aria-label="Annuler">${artImg('item', id)}${bar(G.machinePct2(m), 'slot-bar', `mac2:${i}`)}</button>`;
        return `<button class="mslot can-cancel" data-act="cancelQueued" data-i="${i}" data-k="${k}" aria-label="Annuler">${artImg('item', id)}<b>×</b></button>`;
    }).join('')}</div>`;
}

function lane2Row(m, i) {
    if (m.lane2) return `<div class="card-sub center">${ico(['ui', 'check'])} Deuxième poste en service : deux lots tournent en même temps.</div>`;
    if (!G.lane2Open()) return '';
    const c = G.lane2Cost(m.type);
    return `<div class="card lane2-card"><div class="card-main"><div class="card-title">Deuxième poste</div>
        <div class="card-sub">Faire tourner deux plats à la fois dans la file de cette machine.</div></div>
        ${btn(`${fmt(c)}${ico(['ui', 'coin'])}`, { act: 'buyLane2', data: { i }, kind: state.money >= c ? 'gold' : '', size: 'sm' })}</div>`;
}

// 1.234 : le caractère de la machine. Une ligne fine ; les trois choix se déplient quand il faut choisir ou changer.
function charRow(m, i) {
    if (!G.charOpen() || !G.charAllowed(m)) return '';
    const n = G.charLots(m),
        t = G.charTier(m),
        cur = G.charOf(m),
        [first, second] = MACH_CHAR.lots;
    if (!t)
        return card({
            icon: ['ui', 'star'],
            title: 'Caractère',
            sub: `${fmt(n)} lot${n > 1 ? 's' : ''} sur ${first} avant de le choisir`,
            body: bar(n / first),
            cls: 'char-card',
        });
    const cost = G.charCost(m);
    const choices = G.charKinds(m)
        .filter(k => k !== cur)
        .map(
            k => `<div class="char-line">${ico(['ui', MACH_CHAR.kinds[k].icon], 'ico big')}<div class="card-main"><b>${MACH_CHAR.kinds[k].name}</b><small>${G.charText(k, t)}</small></div>
            ${btn(cost ? `${fmt(cost)}${ico(['ui', 'coin'])}` : 'Choisir', { act: 'setChar', data: { i, k }, kind: state.money >= cost ? 'green' : '', size: 'sm', title: `Choisir ${MACH_CHAR.kinds[k].name}` })}</div>`,
        )
        .join('');
    if (!cur)
        return `<div class="card char-card pick"><div class="card-title">Son caractère</div>
            <div class="card-sub">${fmt(n)} lots finis : elle a pris ses habitudes. Le premier choix est offert.</div>${choices}</div>`;
    const gain = m.gain || 0;
    const did = !gain ? '' : cur === 'econome' ? ` · ${fmt(gain)} lot${gain > 1 ? 's' : ''} épargné${gain > 1 ? 's' : ''}` : cur === 'soignee' ? ` · ${fmt(gain)} lot${gain > 1 ? 's' : ''} embelli${gain > 1 ? 's' : ''}` : '';
    const open = ui.sel.charEdit === m.type;
    return `<div class="card char-card"><div class="char-line">${ico(['ui', MACH_CHAR.kinds[cur].icon], 'ico big')}<div class="card-main"><b>${MACH_CHAR.kinds[cur].name}</b><small>${G.charText(cur, t)}${did}</small></div>
        ${btn(open ? 'Fermer' : 'Changer', { act: 'charEdit', data: { t: m.type }, size: 'sm' })}</div>
        ${open ? choices : ''}
        ${open && t < 2 ? `<div class="card-sub">Encore ${fmt(second - n)} lots avant sa plaque et un effet renforcé</div>${bar(n / second)}` : ''}</div>`;
}

// 1.62 : choisir le cépage (une variété de raisin ou de pomme) pour les vins et les cidres de cette machine
function cepRow(m, i) {
    const fruits = G.machineCepFruits(m.type);
    if (!fruits.length) return '';
    const vars = G.cepVarieties(fruits);
    if (!vars.length) return '';
    if (m.cep && !vars.some(v => v.id === m.cep)) m.cep = null;
    const chip = (vid, label, sub) =>
        `<button class="pick-chip${(m.cep || null) === vid ? ' on' : ''}" data-act="setCep" data-i="${i}" data-v="${vid || ''}">${label}${sub ? `<small>${sub}</small>` : ''}</button>`;
    const race = G.machineCepRace(m.type);
    return `<div class="card cep-card"><div class="card-title">${ico(['item', fruits[0]])}${race ? 'Race' : 'Cépage'}</div>
        <div class="card-sub">${
            race
                ? 'Faites le fromage du lait d’une seule de vos races : il garde son nom, sa valeur et son rang jusqu’en cave.'
                : 'Faites le vin ou le cidre d’une seule de vos variétés : il garde son nom, son goût et son rang jusqu’en cave.'
        }</div>
        <div class="chips-row">${chip(null, race ? 'Lait ordinaire' : 'Sans cépage')}${vars.map(v => chip(v.id, esc(G.varName(v)), `×${G.varRanks(v.id).reduce((a, b) => a + b, 0)}`)).join('')}</div></div>`;
}

defineSheet('machine', {
    cls: 'machine-sheet',
    title: o => {
        const m = state.machines[o.i];
        return m ? `${ico(['machine', m.type])}${esc(G.machineName(m))}${G.charOf(m) && G.charTier(m) > 1 ? renameBtn('machine', o.i, 'Graver son nom') : ''}` : '';
    },
    render(o) {
        const i = +o.i,
            m = state.machines[i];
        if (!m) return '';
        const full = m.queue.length >= G.machineSlots(m.type);
        const ready = Object.entries(m.out).filter(([, n]) => n > 0);
        const f = ui.sel.recipeFilter || 'all',
            batch = +(ui.sel.mBatch || 1),
            wanted = G.wantedCounts();
        // 1.136 : une recherche par nom de recette ou d'ingrédient
        const allRecs = G.recipesOf(m.type);
        const q = queryOf('rec');
        const list = allRecs
            .filter(r => f === 'all' || (f === 'can' ? G.recipeUnlocked(r.id) && G.canCook(r.id) : wanted.has(r.id)))
            .filter(r => matchQ(q, ITEMS[r.id].name, ...Object.keys(r.ing).map(k => ITEMS[k].name)))
            .sort((a, b) => (wanted.has(b.id) ? 1 : 0) - (wanted.has(a.id) ? 1 : 0) || G.recipeUnlocked(b.id) - G.recipeUnlocked(a.id) || a.lvl - b.lvl);
        const tiles = list
            .map(r => {
                const it = ITEMS[r.id],
                    open = G.recipeUnlocked(r.id),
                    ok = open && G.canCook(r.id),
                    have = state.inventory[r.id] || 0,
                    needN = wanted.get(r.id) || 0;
                const ings = Object.entries(r.ing)
                    .map(
                        ([k, n]) =>
                            `<span class="ing${state.inventory[k] >= n ? ' ok' : ''}">${ico(['item', k])}${Math.min(state.inventory[k], n)}/${n}</span>`,
                    )
                    .join('');
                // 1.62 : le cépage choisi à la machine fait ce vin-là
                const cep = ok && m.cep && G.isCepRecipe(r.id) && G.cepVarOk(r.id, m.cep) ? m.cep : null;
                const pick = cep ? { [G.cepFruit(r.id)]: cep } : null;
                const pv = ok && state.genetics && (state.genetics.bestFirst || pick) ? G.previewBatch(r.id, pick) : null;
                const qb = pv && pv.q ? `<span class="rt-q" title="Sortira en ${QUALITY[pv.q].name}">${qStar(pv.q)}</span>` : '';
                const qtxt = pv && pv.q ? `<small class="rt-qtxt">sortira en ${QUALITY[pv.q].name}</small>` : '';
                const price = it.sell ? `${fmt(G.sellPrice(r.id))}${ico(['ui', 'coin'])}` : r.outQty ? `${r.outQty} sacs` : 'pour les chantiers';
                const stockMeta = open ? `<span class="rt-meta"><small class="rt-have">Stock : ${fmt(have)}</small>${needN ? `<small class="rt-need">Besoin : ${needN}</small>` : ''}</span>` : '';
                return `<button class="rtile${open ? (ok ? ' ok' : ' short') : ' locked'}${needN ? ' wanted' : ''}${o.focus === r.id ? ' focus' : ''}" data-act="queue" data-i="${i}" data-id="${r.id}" data-anchor="recipe:${r.id}">
                    <span class="rt-art">${artImg('item', r.id)}${r.outQty ? `<em>×${r.outQty}</em>` : ''}${teacherBadge(r)}${qb}</span>
                    <b>${it.name}</b>${cep ? `<small class="rt-cep">« ${esc(G.varName(G.vdef(cep)))} »</small>` : ''}
                    ${stockMeta}
                    ${open ? `<span class="ings">${ings}</span>${qtxt}<small>${ico(['ui', 'clock'])}${formatDuration(G.recipeTime(r.id))} · ${price}</small>` : `<small class="lock-txt">${ico(['ui', 'lock'])}${G.recipeLockText(r)}</small>`}
                </button>`;
            })
            .join('');
        const filters = [
            ['all', 'Toutes'],
            ['can', 'Faisables'],
            ['wanted', 'Demandées'],
        ];
        const batches = [
            [1, '×1'],
            [3, '×3'],
            [99, 'Max'],
        ];
        return [
            [
                'head',
                `<div class="machine-head"><span class="m-art big">${artImg('machine', m.type)}${puffs(m)}${plaque(m)}${levainPot(m)}</span><div class="card-main"><div class="card-sub">${G.machineName(m) !== MACHINES[m.type].name ? `${MACHINES[m.type].name}. ` : ''}${MACHINES[m.type].desc}</div>
                ${queueSlots(m, i)}<div class="card-sub">${full ? 'La file est pleine : attendez la fin du lot en cours.' : m.queue.length > 1 ? 'Touchez un lot en attente pour l’annuler (ingrédients rendus).' : 'Touchez une recette pour la lancer ou l’ajouter à la file.'}</div></div></div>`,
            ],
            [
                'out',
                `<div class="row-btns">${ready.length ? btn(`Récupérer ${ready.map(([id, n]) => `${ico(['item', id])}×${n * (RECIPES[id].outQty || 1)}`).join(' ')}`, { act: 'collectMachine', data: { i }, kind: 'gold' }) : ''}
                ${btn(m.loop ? 'En boucle' : 'Boucle', { act: 'toggleLoop', data: { i }, icon: ['ui', 'loop'], cls: m.loop ? 'on' : '', title: 'Relancer automatiquement la dernière recette' })}
                ${btn(m.fav ? 'Favori' : 'Épingler', { act: 'toggleMachineFav', data: { i }, icon: ['ui', 'star'], cls: m.fav ? 'on' : '', title: 'Garder cette machine en tête de la grille Production' })}</div>`,
            ],
            ['levain', m.type === 'bakery' ? levainRow() : ''],
            ['cep', cepRow(m, i)],
            ['lane2', lane2Row(m, i)],
            ['up', bldRow('m', m.type)],
            ['char', charRow(m, i)],
            [
                'best',
                state.genetics && G.geneticsOpen()
                    ? toggle(
                          'Meilleurs ingrédients d’abord',
                          state.genetics.bestFirst,
                          'toggleBest',
                          null,
                          'Variétés savoureuses et produits de qualité : le plat sort en argent, or, platine ou diamant',
                      )
                    : '',
            ],
            ['search', allRecs.length > 12 || q ? searchBox('rec', 'Chercher une recette ou un ingrédient') : ''],
            [
                'filters',
                `<div class="ws-filter-bar"><div class="chips-row">${filters.map(([k, t]) => `<button class="pick-chip${f === k ? ' on' : ''}" data-act="recipeFilter" data-f="${k}">${t}</button>`).join('')}</div><div class="ws-batch" role="group" aria-label="Quantité par appui">${batches.map(([k, t]) => `<button class="pick-chip sm${batch === k ? ' on' : ''}" data-act="mBatch" data-n="${k}">${t}</button>`).join('')}</div></div>`,
            ],
            [
                'grid',
                list.length
                    ? `<div class="recipe-grid">${tiles}</div>`
                    : noHit('rec', f === 'can' ? 'Aucune recette faisable avec votre stock.' : 'Aucune commande ne demande un produit de cette machine.'),
            ],
        ];
    },
    open(o) {
        const mm = state.machines[o.i];
        if (mm && G.machineCepFruits(mm.type).length && G.cepVarieties(G.machineCepFruits(mm.type)).length)
            G.tip(G.machineCepRace(mm.type) ? 'raceCheese' : 'cepageMachine');
        ui.sel.q = ui.sel.q || {};
        if (o.focus) {
            ui.sel.q.rec = '';
            ui.sel.recipeFilter = 'all';
            setTimeout(() => {
                const t = byId('sheets').querySelector(`[data-anchor="recipe:${o.focus}"]`);
                if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }, 120);
        } else {
            // Reporter la recherche active de Production si on ouvre l'atelier depuis Production et qu'elle correspond à une recette
            const rawWq = o.from === 'workshop' ? ui.sel.q.workshop || '' : '';
            const wq = o.from === 'workshop' ? queryOf('workshop') : '';
            const matchesRec =
                !!wq &&
                !!mm &&
                G.recipesOf(mm.type).some(r =>
                    matchQ(wq, ITEMS[r.id]?.name || '', ...Object.keys(r.ing).map(k => ITEMS[k]?.name || '')),
                );
            ui.sel.q.rec = matchesRec ? rawWq : '';
            if (matchesRec) ui.sel.recipeFilter = 'all';
        }
    },
});

// 1.136 : les programmes. Trois jeux de files enregistrés, relancés d'un geste.
defineSheet('presets', {
    title: `${ico(['ui', 'loop'])}Programmes de l’atelier`,
    render() {
        const list = G.presets();
        const rows = Array.from({ length: G.PRESET_MAX }, (_, k) => {
            const p = list[k];
            if (!p)
                return `<div class="card preset empty"><div class="card-main"><div class="card-title">Programme ${k + 1}</div><div class="card-sub">Libre.</div></div>${btn('Enregistrer', { act: 'presetSave', data: { k }, size: 'sm', kind: 'gold', disabled: !G.presetCanSave() })}</div>`;
            const jobs = p.jobs
                .map(j => {
                    const by = {};
                    j.ids.forEach(id => (by[id] = (by[id] || 0) + 1));
                    return `<span class="preset-job">${artImg('machine', j.type)}${Object.entries(by)
                        .map(([id, n]) => `<span class="preset-it${state.inventory && G.canCook(id) ? '' : ' no'}">${ico(['item', id])}${n > 1 ? `<b>×${n}</b>` : ''}</span>`)
                        .join('')}</span>`;
                })
                .join('');
            return `<div class="card preset"><div class="card-main"><div class="card-title">Programme ${k + 1} <small>${G.presetSize(k)} lots · ${p.jobs.length} machine${p.jobs.length > 1 ? 's' : ''}</small></div>
                <div class="preset-jobs">${jobs}</div></div>
                <div class="preset-btns">${btn('Lancer', { act: 'presetRun', data: { k }, kind: 'green', size: 'sm' })}${btn('Remplacer', { act: 'presetSave', data: { k }, size: 'sm', disabled: !G.presetCanSave() })}${btn('Effacer', { act: 'presetDrop', data: { k }, size: 'sm' })}</div></div>`;
        }).join('');
        return `<p class="card-sub">Remplissez les files de vos machines comme vous aimez, puis enregistrez : le programme retient tout. Plus tard, « Lancer » remet les mêmes recettes dans les mêmes machines, selon la place et les ingrédients.</p>${rows}`;
    },
});

// 1.219 : choisir la durée, puis la recette ; un appui la lance
defineSheet('night', {
    title: `${ico(['ui', 'lantern'])}Fournée de nuit`,
    render() {
        if (state.nbatch) return '<p class="card-sub">Une fournée est déjà en cours. Vous la retrouverez en haut de l’atelier.</p>';
        const k = ui.sel.nbLen === undefined ? 1 : +ui.sel.nbLen;
        const L = NIGHT_BATCH.lengths;
        const wanted = G.wantedCounts();
        const q = queryOf('night');
        const all = G.nbRecipes();
        const list = all
            .map(r => ({ r, n: G.nbMax(r.id, k) }))
            .filter(x => x.n > 0 && matchQ(q, ITEMS[x.r.id].name))
            .sort((a, b) => (wanted.has(b.r.id) ? 1 : 0) - (wanted.has(a.r.id) ? 1 : 0) || b.n - a.n || b.r.lvl - a.r.lvl);
        const p = page('night', list, 12, { foot: true });
        const rows = p.items
            .map(({ r, n }) => {
                const extra = G.nbExtra(n);
                return card({
                    icon: ['item', r.id],
                    title: ITEMS[r.id].name,
                    sub: `${n} lot${n > 1 ? 's' : ''}${extra ? `, plus ${extra} offert${extra > 1 ? 's' : ''}` : ''}${wanted.has(r.id) ? ' · demandé' : ''}<br>${Object.entries(r.ing)
                        .map(([x, m]) => `${ico(['item', x])}${m * n}`)
                        .join(' ')}`,
                    side: btn('Lancer', { act: 'nbStart', data: { id: r.id, k }, kind: 'green', size: 'sm' }),
                });
            })
            .join('');
        return [
            ['txt', `<p class="card-sub">Les ingrédients partent tout de suite et vos machines restent libres. Un lot est offert tous les ${NIGHT_BATCH.extraEvery} lots.</p>`],
            [
                'len',
                `<div class="chips-row">${L.map((d, i) => `<button class="pick-chip${i === k ? ' on' : ''}" data-act="nbLen" data-k="${i}">${d.hours} h · ${d.lots} lots au plus</button>`).join('')}</div>`,
            ],
            ['search', all.length > 12 ? searchBox('night', 'Chercher une recette') : ''],
            ['list', rows ? rows + p.more : noHit('night', 'Il manque des ingrédients : récoltez ou ramassez d’abord de quoi remplir le four.')],
        ];
    },
});

export function setupWorkshop() {
    warmMachines();
    setupArtisanFerme();
    // 1.136 : rester appuyé sur une recette remplit toute la file
    longPress(byId('sheets'), '.rtile.ok[data-act="queue"]', el => {
        if (G.fillQueue(+el.dataset.i, el.dataset.id, el)) refresh();
    });
    actions({
        collectMachine: (el, d) => {
            const r = G.collectMachine(+d.i, el.closest('[data-anchor]') || el);
            return r;
        },
        collectMachines: el => G.collectAllMachines(el),
        restartMachines: el => G.restartAllMachines(el),
        queue: (el, d) => {
            // 1.60 : une recette ouverte dont il manque un ingrédient : la liste de ce qu'il faut, avec où le trouver
            if (G.recipeUnlocked(d.id) && !G.canCook(d.id)) return openSheet('needs', { id: d.id });
            return G.queueBatch(+d.i, d.id, +(ui.sel.mBatch || 1), el);
        },
        nbLen: (el, d) => (ui.sel.nbLen = +d.k),
        nbStart: (el, d) => {
            if (G.nbStart(d.id, +d.k)) closeSheet('night');
        },
        nbCollect: el => G.nbCollect(el),
        presetSave: (el, d) => G.savePreset(+d.k),
        presetRun: (el, d) => G.runPreset(+d.k, el),
        presetDrop: (el, d) => G.dropPreset(+d.k),
        buyLane2: (el, d) => G.buyLane2(+d.i, el),
        charEdit: (el, d) => (ui.sel.charEdit = ui.sel.charEdit === d.t ? null : d.t),
        setChar: (el, d) => {
            const m = state.machines[+d.i];
            if (!m) return false;
            const cost = G.charCost(m);
            const run = at => {
                const ok = G.setChar(+d.i, d.k, at);
                if (ok) ui.sel.charEdit = null;
                refresh();
                return ok;
            };
            if (!cost || state.money < cost) return run(el);
            return askBuy({ title: 'Changer de caractère', icon: ['ui', MACH_CHAR.kinds[d.k].icon], text: `${esc(G.machineName(m))} : ${G.charText(d.k, G.charTier(m)).toLowerCase()}. Ses lots finis restent comptés.`, cost, run }, el);
        },
        cancelQueued: (el, d) => G.cancelQueued(+d.i, +d.k),
        toggleLoop: (el, d) => G.toggleLoop(+d.i),
        toggleMachineFav: (el, d) => G.toggleMachineFav(+d.i),
        recipeFilter: (el, d) => (ui.sel.recipeFilter = d.f),
        mBatch: (el, d) => (ui.sel.mBatch = +d.n || 1),
        setCep: (el, d) => {
            const m = state.machines[+d.i];
            if (m) m.cep = d.v || null;
        },
        mfilter: (el, d) => (ui.sel.mfilter = d.f),
        mcat: (el, d) => (ui.sel.mcat = d.c),
        toggleBest: () => (state.genetics.bestFirst = !state.genetics.bestFirst),
    });
}
