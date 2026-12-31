// 1.295 : la ronde de la ferme. Une feuille de route des arrêts, le chien qui passe de l'un à l'autre, puis un seul bilan.
import { state } from '../../core/state.js';
import { emit } from '../../core/bus.js';
import { fmt } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import * as G from '../../systems/index.js';
import { actions, esc, QUIET } from '../dom.js';
import { ico, artImg } from '../icons.js';
import { btn } from '../kit.js';
import { foldCard } from '../fold.js';
import { reduceMotion } from '../fx.js';
import { go, refresh, save } from '../app.js';
import { closeAll, defineSheet, sheetOpts } from '../sheets.js';

const STEP = 280; // un pas du chien, d'un arrêt au suivant
const COIN = () => ico(['ui', 'coin']);
const s = n => (n > 1 ? 's' : '');
const count = (stop, n) => `${fmt(n)} ${stop.unit[n > 1 ? 1 : 0]}`;
let timer = null;

// le chemin : un arrêt par dessin, le chien sous celui où il se trouve
function path(list, k) {
    const p = list.length > 1 ? Math.max(0, Math.min(1, k / (list.length - 1))) : 0;
    return `<div class="rd-path${list.length > 10 ? ' many' : ''}" style="--n:${list.length}"><div class="rd-stops">${list
        .map((x, i) => `<i class="rd-dot${i < k ? ' done' : i === k ? ' now' : ''}">${ico(x.stop.icon)}</i>`)
        .join('')}</div><div class="rd-dog" style="--p:${p.toFixed(3)}">${artImg('ui', 'dog')}</div></div>`;
}

const stopRow = (stop, side, sub, cls = '') =>
    `<div class="rd-row ${cls}">${ico(stop.icon)}<span class="row-main"><span>${stop.name}</span><small>${sub}</small></span>${side}</div>`;

// les arrêts à garder ou à sauter : le choix reste d'une ronde à l'autre
function prefsHtml() {
    const row = x =>
        `<button class="rd-row pick" data-act="rondeStop" data-id="${x.id}" role="switch" aria-checked="${G.rondeOn(x)}">${ico(x.icon)}<span class="row-main"><span>${x.name}</span></span><span class="switch${G.rondeOn(x) ? ' on' : ''}"><i></i></span></button>`;
    const part = (id, title, note) =>
        `<div class="set-sub">${title}</div>${note ? `<p class="card-sub">${note}</p>` : ''}${G.RONDE_STOPS.filter(x => x.part === id).map(row).join('')}`;
    const on = G.RONDE_STOPS.filter(G.rondeOn).length;
    return foldCard(
        'rondePrefs',
        ['ui', 'gear'],
        'Choisir les arrêts',
        `${on} sur ${G.RONDE_STOPS.length}`,
        `${part('pick', 'Ramasser')}${part('care', 'Remettre en route', 'Les poêles prennent du bois, replanter prend des graines ou des pièces, relancer prend des ingrédients.')}`,
    );
}

function idle() {
    const plan = G.rondePlan();
    const st = state.stats;
    const past = st.rondes ? `<p class="card-sub center">${st.rondes} ronde${s(st.rondes)} faite${s(st.rondes)} · la plus belle : ${fmt(st.rondeBest || 0)} produits</p>` : '';
    if (!plan.length) return [['none', '<p class="empty">Rien n’attend pour l’instant. Revenez quand une récolte, un panier ou une machine sera prêt.</p>'], ['prefs', prefsHtml()], ['past', past]];
    return [
        ['path', path(plan, 0)],
        ['full', G.barnSpace() <= 0 ? `<p class="state-line">La grange est pleine : seuls les arrêts qui n’y rangent rien se feront.</p>` : ''],
        ['list', `<div class="rd-list">${plan.map(x => stopRow(x.stop, '', count(x.stop, x.n))).join('')}</div>`],
        ['prefs', prefsHtml()],
        ['past', past],
    ];
}

function running(o) {
    return [
        ['path', path(o.plan, o.k)],
        [
            'list',
            `<div class="rd-list">${o.plan
                .map((x, i) => {
                    const r = o.res[i];
                    if (!r) return stopRow(x.stop, '', count(x.stop, x.n), i === o.k ? 'now' : 'wait');
                    return stopRow(x.stop, r.full ? '' : ico(['ui', 'check']), gotLine(r) || count(x.stop, x.n), r.full ? 'full' : 'done');
                })
                .join('')}</div>`,
        ],
    ];
}

// « +12 [blé] +3 [œuf] » : les trois plus gros gains d'un arrêt
function gotLine(r) {
    if (r.full && !r.done) return 'Grange pleine';
    const top = Object.entries(r.got).sort((a, b) => b[1] - a[1]);
    const parts = top.slice(0, 3).map(([id, n]) => `<span class="rd-got">+${fmt(n)}${ico(['item', id])}</span>`);
    if (top.length > 3) parts.push(`<span class="rd-got">et ${top.length - 3} autre${s(top.length - 3)}</span>`);
    if (r.coins > 0) parts.push(`<span class="rd-got">+${fmt(r.coins)}${COIN()}</span>`);
    return parts.join('');
}

function bilan(o) {
    const t = o.sum;
    const goods = Object.entries(t.got).sort((a, b) => b[1] - a[1]);
    const used = Object.entries(t.used);
    const shown = goods.slice(0, 23);
    const left = o.plan.filter((x, i) => o.res[i].full);
    return [
        ['path', path(o.plan, o.plan.length)],
        [
            'sum',
            `<div class="rd-sum"><b>${t.items ? `${fmt(t.items)} produit${s(t.items)} ramassé${s(t.items)}` : 'La ferme est en ordre'}</b><span>${[
                `${t.stops} arrêt${s(t.stops)}`,
                t.xp ? `+${fmt(t.xp)} ${ico(['ui', 'xp'])}` : '',
                t.coins > 0 ? `+${fmt(t.coins)} ${COIN()}` : '',
            ]
                .filter(Boolean)
                .join(' · ')}</span>${o.best ? `<small>Votre plus belle ronde</small>` : ''}</div>`,
        ],
        [
            'goods',
            goods.length
                ? `<div class="barn-goods rd-goods">${shown
                      .map(([id, n]) => `<button class="bgood" data-act="open" data-sheet="item" data-id="${id}" title="${esc(ITEMS[id].name)}" aria-label="${esc(ITEMS[id].name)}, ${n}">${ico(['item', id])}<b>${fmt(n)}</b></button>`)
                      .join('')}${goods.length > shown.length ? `<span class="bgood more">+${goods.length - shown.length}</span>` : ''}</div>`
                : '',
        ],
        [
            'full',
            left.length
                ? `<div class="card rd-full"><div class="card-title">La grange est pleine</div><div class="card-sub">Il reste à ramasser : ${left.map(x => x.stop.name.toLowerCase()).join(', ')}.</div><div class="row-btns">${btn('Ouvrir la grange', { act: 'open', data: { sheet: 'barn' }, size: 'sm', icon: ['ui', 'barn'] })}${btn('Aller vendre', { act: 'rondeGo', data: { path: 'market/sell' }, kind: 'gold', size: 'sm' })}</div></div>`
                : '',
        ],
        ['used', used.length ? `<p class="card-sub center rd-used">Utilisé : ${used.map(([id, n]) => `${fmt(n)} ${ico(['item', id])}`).join(' · ')}</p>` : ''],
    ];
}

function step(o) {
    timer = null;
    if (sheetOpts('ronde') !== o || o.sum) return;
    o.res.push(G.rondeRun(o.plan[o.k].stop.id));
    o.k++;
    if (o.k >= o.plan.length) return finish(o);
    emit('sfx', 'click');
    refresh();
    timer = setTimeout(() => step(o), STEP);
}
function finish(o) {
    const best = state.stats.rondeBest || 0;
    o.sum = G.rondeEnd(o.res);
    o.best = best > 0 && o.sum.items > best;
    emit('sfx', o.sum.items ? 'harvest' : 'click');
    refresh();
    save();
}

defineSheet('ronde', {
    title: 'La ronde de la ferme',
    cls: 'rd-sheet',
    close(o) {
        // fermée en route : ce qui est ramassé l'est, le reste attend
        clearTimeout(timer);
        timer = null;
        if (o.plan && !o.sum && o.res.length) {
            o.sum = G.rondeEnd(o.res);
            save();
        }
    },
    render: o => (o.sum ? bilan(o) : o.plan ? running(o) : idle()),
    foot(o) {
        if (o.sum) return btn('Terminé', { act: 'sheetClose', wide: true });
        if (o.plan) return btn('En route…', { wide: true, disabled: true });
        const n = G.rondeTodo();
        return btn(n ? `Faire la ronde (${n})` : 'Rien à ramasser', { act: 'rondeStart', kind: n ? 'green' : '', wide: true, disabled: !n });
    },
});

export function setupRonde() {
    actions({
        rondeStart: () => {
            const o = sheetOpts('ronde');
            if (!o || o.plan) return QUIET;
            const plan = G.rondePlan();
            if (!plan.length) return;
            Object.assign(o, { plan, res: [], k: 0 });
            if (reduceMotion()) {
                while (o.k < plan.length) o.res.push(G.rondeRun(plan[o.k++].stop.id));
                return finish(o);
            }
            timer = setTimeout(() => step(o), STEP);
        },
        rondeStop: (el, d) => G.rondeToggle(d.id),
        rondeGo: (el, d) => {
            closeAll();
            go(d.path);
        },
    });
}
