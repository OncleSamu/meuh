// 1.192 : Atelier | Comptoir › Table — La Table d'hôtes (menus gastronomiques complets, tablées, Livre d'Or aux 5 Toques).
import { maFerme } from '../../core/ferme.js';
import { fmt, formatDuration } from '../../core/format.js';
import { VILLAGERS } from '../../data/village.js';
import { TABLE_LVL, TABLE_SLOTS, TABLE_TOQUES, TABLE_THEMES, TABLE_REGION_NAMES } from '../../data/table.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { ico, art } from '../icons.js';
import { btn, bar, hint, section, timer } from '../kit.js';
import { defineLive } from '../app.js';
import { filterChips, filterOf, matchQ, page, queryOf, searchBox, noHit } from '../pager.js';
import { openSheet, closeSheet, defineSheet } from '../sheets.js';

const COIN = () => ico(['ui', 'coin']);

defineLive('tableSvc', () => G.tableActivePct());

const toquesHtml = n => {
    let s = '';
    for (let k = 0; k < 5; k++) s += `<span class="th-tq${k < n ? ' on' : ''}">${ico(['ui', 'toque'])}</span>`;
    return `<span class="th-toques" aria-label="${n} Toques sur 5">${s}</span>`;
};

const guestStrip = vids =>
    `<div class="th-guests">${(vids || [])
        .filter(v => VILLAGERS[v])
        .map(v => `<span class="th-guest"><i>${art('villager', v)}</i><small>${VILLAGERS[v].name.split(' ').pop()}</small></span>`)
        .join('')}</div>`;

defineSheet('tablePick', {
    title: d => {
        const sl = TABLE_SLOTS.find(x => x.id === (d && d.slot));
        return sl ? `Choisir : ${sl.name}` : 'Choisir un plat';
    },
    render(d) {
        const slotId = d && d.slot;
        const sl = TABLE_SLOTS.find(x => x.id === slotId);
        if (!sl) return '';
        const T = G.ensureTable();
        const cur = T.draft[slotId] || '';
        const list = G.tableCandidates(slotId);
        if (!list.length) {
            return `<p class="empty">Aucun produit disponible en stock pour « ${sl.name} ».<br><small>${sl.hint}</small></p>`;
        }
        const clearBtn = cur ? btn('Retirer de ce service', { act: 'tablePickSet', data: { slot: slotId, ref: '' }, kind: 'ghost', size: 'sm', wide: true }) : '';
        // 1.278 : la contrée de chaque plat, et toute la liste, page par page
        const key = 'tablePick:' + slotId;
        const opts = [
            ['all', 'Tout', list.length],
            ...Object.entries(TABLE_REGION_NAMES).map(([r, name]) => [r, name, list.filter(c => c.region === r).length]),
            ['sea', 'Mer', list.filter(c => c.sea).length],
        ];
        const many = opts.filter(o => o[2] > 0).length > 2;
        const f = many ? filterOf(key, opts) : 'all';
        const q = queryOf(key);
        const shown = list.filter(c => (f === 'all' || (f === 'sea' ? c.sea : c.region === f)) && matchQ(q, c.name));
        const pg = page(key, shown, 15, { foot: true });
        const cells = pg.items
            .map(
                c =>
                    `<button class="pick-cell${cur === c.ref ? ' on' : ''}" data-act="tablePickSet" data-slot="${slotId}" data-ref="${esc(c.ref)}">${ico(c.icon, 'ico big')}<b>${esc(c.name)}</b><small>${fmt(c.value)}${COIN()} · ${TABLE_REGION_NAMES[c.region]} · ${esc(c.sub)}</small></button>`,
            )
            .join('');
        return [
            ['hint', `${hint(sl.hint)}${clearBtn}`],
            ['search', list.length > 12 ? searchBox(key, 'Chercher un produit') : ''],
            ['chips', many ? filterChips(key, opts, f) : ''],
            ['cells', shown.length ? `${pg.top}<div class="pick-grid th-pick-grid">${cells}</div>${pg.more}` : noHit(key, 'Aucun produit dans ce filtre.')],
        ];
    },
});

function lockedCard() {
    return `<div class="card island-closed">
        <div class="ic-art">${ico(['ui', 'tableHotes'], 'ico huge')}</div>
        <div class="card-title">La Table d’hôtes</div>
        <p class="card-sub">Au niveau ${TABLE_LVL}, dressez de vrais repas gastronomiques (Entrée, Plat, Dessert${maFerme() ? ' et une boisson en accord' : ', accord Cave ou Brasserie et touche d’Épicerie fine'}) pour les tablées du village. Le Salon, à côté, garde les boissons rapides.</p>
    </div>`;
}

function readyCard(svc) {
    const courses = (svc.courses || [])
        .map(c => `<span class="th-course-chip">${ico(c.icon)}<span>${esc(c.name)}</span></span>`)
        .join('');
    return `<div class="card th-ready"><div class="card-main">
        <div class="th-head-row"><div class="card-title">${ico(['ui', 'tableHotes'])}Service terminé !</div>${toquesHtml(svc.toques)}</div>
        <div class="card-sub">La tablée s’est régalée${svc.themeHit ? ` · Thème « ${svc.themeName} » réussi` : ''}${svc.wishHit ? ' · Souhait d’honneur comblé !' : ''}</div>
        ${guestStrip(svc.guests)}
        <div class="th-courses">${courses}</div>
        <div class="th-rew-line"><b>+${fmt(svc.coins)}${COIN()}</b> · +${svc.renom} de renom · +${svc.friendPts} d’amitié par convive · +${svc.bookPts} points Livre d’Or</div>
        ${btn('Encaisser le service', { act: 'tableCollect', kind: 'gold', wide: true, icon: ['ui', 'coin'] })}
    </div></div>`;
}

function activeCard(svc) {
    const courses = (svc.courses || [])
        .map(c => `<span class="th-course-chip">${ico(c.icon)}<span>${esc(c.name)}</span></span>`)
        .join('');
    return `<div class="card th-active"><div class="card-main">
        <div class="th-head-row"><div class="card-title">${ico(['ui', 'tableHotes'])}Service en cours</div>${toquesHtml(svc.toques)}</div>
        <div class="card-sub">Fin du service dans ${timer(svc.until)} · gain prévu : ${fmt(svc.coins)}${COIN()}</div>
        ${bar(G.tableActivePct(), 'thin good', 'tableSvc')}
        ${guestStrip(svc.guests)}
        <div class="th-courses">${courses}</div>
        ${hint('Le service continue même hors-ligne. Revenez encaisser dès que la cloche sonne !')}
    </div></div>`;
}

function composerCard(T) {
    const pv = G.tablePreview(T.draft);
    const left = G.tableDailyLeft();
    const wish = pv.wish;
    const wishBox = wish && VILLAGERS[wish.vid]
        ? `<div class="th-wish${pv.wishHit ? ' hit' : ''}">
            <span class="th-wish-art">${art('villager', wish.vid)}</span>
            <div><b>Souhait d’honneur · ${VILLAGERS[wish.vid].name}</b><small>${wish.label} ${pv.wishHit ? '<em class="ok">· Comblé !</em>' : `· optionnel (+${Math.round((wish.mult - 1) * 100)} % et +1 de renom)`}</small></div>
        </div>`
        : '';

    const slotsHtml = TABLE_SLOTS.map(sl => {
        const picked = pv.items[sl.id];
        const nCand = G.tableCandidates(sl.id).length;
        return `<div class="th-slot${picked ? ' on' : sl.req ? ' req' : ''}">
            <button class="th-slot-btn" data-act="tablePickOpen" data-slot="${sl.id}">
                <span class="th-slot-ico">${picked ? ico(picked.icon, 'ico big') : ico(['ui', sl.id === 'spice' ? 'epicerie' : sl.id === 'drink' ? 'cave' : 'tableHotes'], 'ico big')}</span>
                <span class="th-slot-main">
                    <b>${sl.name}${!picked && !sl.req ? ' <span class="th-opt">opt.</span>' : ''}</b>
                    <small>${picked ? `${esc(picked.name)} · <span class="th-val">${fmt(picked.value)}${COIN()}</span>` : nCand ? `Choisir parmi ${nCand} en stock` : 'Aucun produit en stock'}</small>
                </span>
                <span class="th-slot-go">${picked ? 'Changer' : 'Choisir ›'}</span>
            </button>
            ${picked ? btn('', { act: 'tablePickClear', data: { slot: sl.id }, size: 'sm', kind: 'ghost', icon: ['ui', 'cross'], title: 'Retirer' }) : ''}
        </div>`;
    }).join('');

    const hasAny = Object.keys(T.draft || {}).length > 0;
    const tagsHtml = pv.tags.length
        ? `<div class="th-tags">${pv.tags.map(t => `<span class="chip ${t.kind === 'gold' ? 'gold' : 'ok'}">${t.label}</span>`).join('')}</div>`
        : '';

    const previewBox = pv.ready
        ? `<div class="th-preview">
            <div class="th-head-row"><b>Note du menu</b>${toquesHtml(pv.toques)}</div>
            ${tagsHtml}
            <div class="th-rew-line"><b class="th-val">${fmt(pv.coins)}${COIN()}</b> · +${pv.renom} de renom · +${pv.friendPts} d’amitié par convive · +${pv.bookPts} points</div>
        </div>`
        : `<div class="th-preview empty">Sélectionnez une <b>Entrée</b>, un <b>Plat principal</b> et un <b>Dessert</b> pour voir la note en Toques et lancer le service (1 unité consommée par choix).</div>`;

    const durTxt = formatDuration(G.tableDuration());
    return `<div class="card"><div class="card-main">
        <div class="card-title">Tablée réservée · ${pv.nGuests} convives</div>
        ${guestStrip(T.guests)}
        ${wishBox}
    </div></div>
    <div class="card"><div class="card-main">
        <div class="cut-row">
            <div><div class="card-title">Composer le menu</div><div class="card-sub">Consomme 1 unité de chaque choix · durée ${durTxt}</div></div>
            <div class="actions">${btn('Meilleur accord', { act: 'tableAuto', kind: 'gold', size: 'sm', icon: ['ui', 'sparkle'] })}${hasAny ? btn('Vider', { act: 'tableClear', kind: 'ghost', size: 'sm' }) : ''}</div>
        </div>
        <div class="th-slots">${slotsHtml}</div>
        ${previewBox}
        ${
            left <= 0
                ? '<p class="state-line">Tous les services du jour sont terminés. Rendez-vous demain pour une nouvelle tablée !</p>'
                : btn(`Dresser la table (${durTxt})`, { act: 'tableStart', kind: 'gold', wide: true, disabled: !pv.ready, icon: ['ui', 'tableHotes'] })
        }
    </div></div>`;
}

function livreDorHtml(T) {
    const domLvl = G.tableDomLvl();
    const milestones = TABLE_TOQUES.map(m => {
        const claimed = G.tableToqueClaimed(m.n);
        const ready = G.tableToqueClaimable(m.n);
        const ord = m.n === 1 ? '1re' : `${m.n}e`;
        const rew = `+${Math.round(m.permBonus * 100)} % prix Table · ${fmt(m.coins)}${COIN()} · +${m.renom} de renom${m.ruban ? ' · +1 Ruban de Prestige' : ''}`;
        return `<div class="fm-ms${claimed ? ' done' : ready ? ' ready' : ''}"><div><b>${ord} Toque · ${m.name}</b><small>${rew}</small></div>${
            claimed
                ? '<span class="chip ok">Obtenue</span>'
                : btn(ready ? 'Réclamer' : `${T.pts}/${m.pts}`, { act: 'tableClaimToque', data: { n: m.n }, kind: ready ? 'gold' : '', size: 'sm', disabled: !ready })
        }</div>`;
    }).join('');

    const hist = (T.history || []).length
        ? `<div class="th-hist-title">Derniers menus servis</div><div class="th-hist">${T.history
              .slice(0, 5)
              .map(
                  h =>
                      `<div class="th-hist-row"><div><b>${h.toques} Toque${h.toques > 1 ? 's' : ''}</b> · ${fmt(h.coins)}${COIN()}${h.theme ? ` · <span class="chip ok">${esc(h.theme)}</span>` : ''}<small>${esc((h.names || []).join(' · '))}</small></div></div>`,
              )
              .join('')}</div>`
        : '';

    const domNote = domLvl
        ? `<div class="card-sub">Dépendance du Domaine « La table d’hôtes » niv. ${domLvl} : +${Math.round((G.tableDomLvl() ? [0, 15, 30, 50][domLvl] : 0))} % prix, −${domLvl * 10} % durée${domLvl >= 2 ? ', +1 service/jour' : ''} et +1 convive.</div>`
        : '<div class="card-sub">Astuce : la dépendance du Domaine « La table d’hôtes » accélère vos services, ajoute +1 convive et +15 % à +50 % de gains !</div>';

    return `${section('Le Livre d’Or · 5 Toques', `<small>${T.pts} points</small>`)}
        <div class="card"><div class="card-main">
            <div class="tiles four">${[
                [fmt(T.total || 0), 'services'],
                [fmt(T.bestPay || 0), 'record pièces'],
                [`${T.bestToques || 0}/5`, 'meilleure note'],
                [`${Object.keys(T.themesDone || {}).length}/${TABLE_THEMES.length}`, 'thèmes réussis'],
            ]
                .map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`)
                .join('')}</div>
            ${domNote}
            <div class="fm-ms-list">${milestones}</div>
            ${hist}
        </div></div>`;
}

export function tableHtml() {
    if (!G.tableOpen()) return lockedCard();
    const T = G.ensureTable();
    const th = G.tableTheme();
    const tLvl = G.tableToqueLevel();
    const left = G.tableDailyLeft();
    const maxD = G.tableDailyMax();
    const mainBlock = T.ready ? readyCard(T.ready) : T.active ? activeCard(T.active) : composerCard(T);

    return `<div class="card"><div class="card-main">
        <div class="th-head-row"><div class="card-title">${ico(['ui', 'tableHotes'])}La Table d’hôtes</div>${toquesHtml(tLvl)}</div>
        <div class="card-sub">Services aujourd’hui : ${maxD - left}/${maxD} · bonus permanent +${Math.round(G.tableToquesPermBonus() * 100)} % · standing ×${G.salonStandingMult().toFixed(2).replace('.', ',')}</div>
        <div class="sl-theme">${ico(['ui', 'sparkle'])}<span><b>Thème du jour : ${th.name}</b> · ${th.txt}</span></div>
    </div></div>
    ${mainBlock}
    ${livreDorHtml(T)}
    ${hint(`Au Comptoir › Salon, servez vite thés et cafés. À la Table d’hôtes, dressez des repas complets avec vos plus beaux plats${maFerme() ? ', vos boissons et vos pâtisseries' : ', vins de Cave, cuvées de Brasserie, Confiseries et Épicerie fine'} !`)}`;
}

export function setupTableActions() {
    actions({
        tablePickOpen: (el, d) => openSheet('tablePick', { slot: d.slot }),
        tablePickSet: (el, d) => {
            G.tableSetSlot(d.slot, d.ref || '');
            closeSheet('tablePick');
        },
        tablePickClear: (el, d) => G.tableSetSlot(d.slot, ''),
        tableAuto: () => G.tableAutoCompose(),
        tableClear: () => G.tableClearDraft(),
        tableStart: el => G.tableStart(el),
        tableCollect: el => G.tableCollect(el),
        tableClaimToque: (el, d) => G.tableClaimToque(+d.n, el),
    });
}
