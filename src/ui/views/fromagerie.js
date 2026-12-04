// 1.195 : Atelier › Créations | La Fromagerie d’Artisan.
// Studio SVG sur mesure en temps réel : 6 moules, 11 laits des 6 terroirs, 6 croûtes/affinages,
// 20 cœurs de terroir, 5 supports (dont Cloche en verre et Plateau d'or), 5 sceaux héraldiques,
// claies d'affinage en bois avec geste gratuit « Retourner & Brosser », Plateau, Commandes et Carnet (18 Grands Classiques).

import { toast } from '../../core/bus.js';
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import {
    FROMAGE_LVL,
    FROMAGE_SHAPES,
    FROMAGE_BOARDS,
    FROMAGE_SEALS,
    FROMAGE_MILKS,
    FROMAGE_RINDS,
    FROMAGE_HEARTS,
    FROMAGE_MILK_BY_ID,
    FROMAGE_RIND_BY_ID,
    FROMAGE_HEART_BY_ID,
    FROMAGE_CLASSICS,
    FROMAGE_BOOK_TIERS,
} from '../../data/fromagerie.js';
import { fromageSvg } from '../../art/fromagerie.js';
import * as G from '../../systems/index.js';
import { blocks, actions, esc, QUIET } from '../dom.js';
import { ico, art, qStar } from '../icons.js';
import { btn, bar, timer, empty, hint } from '../kit.js';
import { defineView, defineLive, ui } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { listBar, queryOf, matchQ } from '../pager.js';
import { renameBtn } from '../sheets/rename.js';
import { innerTabs } from '../innertabs.js';

const COIN = () => ico(['ui', 'coin']);
const stars = n => `<span class="brew-stars">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}">★</i>`).join('')}</span>`;

const REGION_LABEL = {
    ferme: 'Vallée',
    alpage: 'Alpage',
    oasis: 'Oasis',
    nord: 'Nord',
    asie: 'Asie',
};

// ---------------- Fermé avant niveau 36 ----------------
function closedCard() {
    const hero = fromageSvg(
        { milk: 'alpineMilk', rind: 'pressee', heart: 'truffle', shape: 'meule', board: 'cloche', seal: 'royal', classic: true },
        'lg',
    );
    return `<div class="card island-closed fm-closed">
        <div class="fm-closed-art">${hero}</div>
        <div class="card-title">La Fromagerie d’Artisan</div>
        <p class="card-sub">Au niveau ${FROMAGE_LVL}, façonnez vos fromages sur mesure en associant 11 laits des contrées, 6 croûtes d’affinage, 20 cœurs de terroir, 6 moules, 5 supports et 5 sceaux d’artisan.</p>
    </div>`;
}

// ---------------- Live progress des claies ----------------
defineLive('fmsh', i => {
    const sh = state.fromagerie && state.fromagerie.shelves && state.fromagerie.shelves[i];
    if (!sh) return 0;
    if (G.fromageShelfReady(sh)) return 1;
    const tot = Math.max(1, sh.until - sh.start);
    return Math.max(0, Math.min(1, 1 - Math.max(0, sh.until - now()) / tot));
});

function shelvesHtml() {
    const F = G.ensureFromagerie();
    const nReady = G.fromageReadyCount();
    const allBtn = nReady > 1 ? btn(`Tout récolter (${nReady})`, { act: 'fmCollectAll', kind: 'green', wide: true }) : '';
    const activeCards = [];
    let emptyCount = 0;
    F.shelves.forEach((sh, i) => {
        if (!sh) {
            emptyCount++;
            return;
        }
        const ready = G.fromageShelfReady(sh);
        const canCare = G.fromageShelfCanCare(sh);
        const pv = sh.pv;
        const artHtml = fromageSvg({ ...pv, cared: !!sh.cared }, 'sm');
        const sub = ready
            ? `${pv.batch} prêts${sh.cared ? ' · Affinage Maître' : ''}`
            : `${FROMAGE_RIND_BY_ID[pv.rind]?.short || 'Affinage'} · ×${pv.batch}${sh.cared ? ' · Maître' : ''}`;
        activeCards.push(`<div class="fm-shelf${ready ? ' ready' : canCare ? ' care' : ''}">
            <span class="fm-sh-art">${artHtml}</span>
            <div class="fm-sh-main">
                <b>${esc(pv.name)}</b>
                <div class="card-sub">${sub}</div>
                ${ready ? '' : `${bar(0, 'thin', `fmsh:${i}`)}<small>${timer(sh.until)}</small>`}
            </div>
            <div class="fm-sh-btns">${
                ready
                    ? btn('Récolter', { act: 'fmCollect', data: { i }, kind: 'green', size: 'sm' })
                    : canCare
                      ? btn('Retourner', {
                            act: 'fmCare',
                            data: { i },
                            kind: 'gold',
                            size: 'sm',
                            title: 'Gratuit : −15 % temps, +25 % valeur et +1 qualité (Affinage Maître)',
                        })
                      : '<span class="chip ok">Maître</span>'
            }${btn('Boucle', {
                act: 'fmLoop',
                data: { i },
                kind: sh.loop ? 'blue' : '',
                size: 'sm',
                icon: ['ui', 'loop'],
                title: 'Récolter et relancer cette meule automatiquement',
            })}</div>
        </div>`);
    });
    const emptyBar =
        emptyCount > 0
            ? `<div class="fm-empty-strip">${ico(['ui', 'fromagerie'])}<span>${emptyCount} claie${emptyCount > 1 ? 's' : ''} en bois libre${emptyCount > 1 ? 's' : ''} sur ${F.shelves.length}</span></div>`
            : '';
    return `${allBtn}<div class="fm-shelves">${activeCards.join('')}${emptyBar}</div>`;
}

// ---------------- Studio SVG & Compositeur sur mesure ----------------
function composerHtml() {
    const pv = G.fromagePreview();
    const d = G.fromageDraft();
    const heroSvg = fromageSvg(
        {
            milk: pv.milk,
            rind: pv.rind,
            heart: pv.heart,
            shape: pv.shape,
            board: pv.board,
            seal: pv.seal,
            classic: !!pv.classic,
            cared: false,
        },
        'lg',
    );

    const costParts = Object.entries(pv.cost).map(([id, n]) => {
        const have = state.inventory[id] || 0;
        const ok = have >= n;
        const itName = ITEMS[id]?.name || id;
        return `<span class="fm-cost-pill ${ok ? 'ok' : 'short'}" title="${esc(itName)}">${ico(['item', id])}${have}/${n}</span>`;
    });

    const badges = [
        pv.classic ? `<span class="chip gold">Grand Classique +30 %</span>` : '',
        pv.crossTerroir ? `<span class="chip ok">Terroirs croisés +20 %</span>` : '',
        pv.known ? `<span class="chip">Déjà au plateau</span>` : '',
    ]
        .filter(Boolean)
        .join('');

    const SHAPE_SHORT = { meule: 'Meule', tomme: 'Tomme', buche: 'Bûche', pyramide: 'Pyramide', coeur: 'Cœur', etoile: 'Étoile' };
    const BOARD_SHORT = { planche: 'Chêne', ardoise: 'Ardoise', feuille: 'Feuille', cloche: 'Cloche', or: 'Or' };

    const shapesHtml = FROMAGE_SHAPES.map(sh => {
        const mini = fromageSvg(
            { milk: d.milk, rind: d.rind, heart: d.heart, shape: sh.id, board: d.board, seal: d.seal },
            'sm',
        );
        return `<button class="fm-visual-btn${d.shape === sh.id ? ' on' : ''}" data-act="fmShape" data-v="${sh.id}">
            <span class="fm-vb-svg">${mini}</span>
            <b>${esc(SHAPE_SHORT[sh.id] || sh.name)}</b>
            <small>+${Math.round((sh.bonus - 1) * 100)} %</small>
        </button>`;
    }).join('');

    const milksHtml = FROMAGE_MILKS.map(m => {
        const have = state.inventory[m.id] || 0;
        const need = m.qty || 2;
        const ok = have >= need;
        return `<button class="fm-chip${d.milk === m.id ? ' on' : ''}${ok ? '' : ' short'}" data-act="fmMilk" data-v="${m.id}">
            <i class="fm-dot" style="background:${m.paste};border-color:${m.pasteShade}"></i>
            <span>${esc(m.short)}</span>
            <small>${have}/${need}</small>
        </button>`;
    }).join('');

    const rindsHtml = FROMAGE_RINDS.map(r => {
        const needOk = !r.need || (state.inventory[r.need] || 0) >= 1;
        const needTxt = r.need ? `${state.inventory[r.need] || 0}/1 ${ITEMS[r.need]?.name?.split(' ')[0] || ''}` : 'Nature';
        return `<button class="fm-chip${d.rind === r.id ? ' on' : ''}${needOk ? '' : ' short'}" data-act="fmRind" data-v="${r.id}" title="${esc(r.desc)}">
            <i class="fm-dot" style="background:${r.col};border-color:${r.colDark}"></i>
            <span>${esc(r.short)}</span>
            <small>${esc(needTxt)}</small>
        </button>`;
    }).join('');

    const heartsHtml = [
        `<button class="fm-chip${!d.heart ? ' on' : ''}" data-act="fmHeart" data-v="">
            <i class="fm-dot" style="background:#fffdf4;border-color:#d4c49e"></i>
            <span>Pur lait</span>
            <small>Nature</small>
        </button>`,
        ...FROMAGE_HEARTS.map(h => {
            const have = state.inventory[h.id] || 0;
            const ok = have >= 1;
            const cross = h.region !== pv.milkDef.region;
            return `<button class="fm-chip${d.heart === h.id ? ' on' : ''}${ok ? '' : ' short'}" data-act="fmHeart" data-v="${h.id}" title="${esc(h.name)} (${REGION_LABEL[h.region] || ''})">
                <i class="fm-dot" style="background:${h.col};border-color:${h.col2}"></i>
                <span>${esc(h.short)}</span>
                <small>${have}${cross ? ' · +' : ''}</small>
            </button>`;
        }),
    ].join('');

    const boardsHtml = FROMAGE_BOARDS.map(b => {
        const mini = fromageSvg(
            { milk: d.milk, rind: d.rind, heart: d.heart, shape: d.shape, board: b.id, seal: d.seal },
            'sm',
        );
        return `<button class="fm-visual-btn board${d.board === b.id ? ' on' : ''}" data-act="fmBoard" data-v="${b.id}">
            <span class="fm-vb-svg">${mini}</span>
            <b>${esc(BOARD_SHORT[b.id] || b.name)}</b>
        </button>`;
    }).join('');

    const sealsHtml = FROMAGE_SEALS.map(sl => {
        return `<button class="fm-chip seal${d.seal === sl.id ? ' on' : ''}" data-act="fmSeal" data-v="${sl.id}">
            <i class="fm-dot" style="background:${sl.col};border-color:${sl.accent}"></i>
            <span>${esc(sl.name)}</span>
        </button>`;
    }).join('');

    const canLaunch = pv.can && pv.freeShelf >= 0;
    const launchLabel =
        pv.freeShelf < 0
            ? 'Toutes les claies occupées'
            : pv.atCap
              ? 'Plateau plein (32 max)'
              : pv.missItems.length
                ? 'Ingrédients manquants'
                : `Affiner ×${pv.batch} (${formatDuration(pv.time)})`;

    return `<div class="card fm-studio">
        <div class="fm-stage-top">
            <div>
                <div class="fm-stage-kicker">Atelier de création</div>
                <div class="fm-stage-name">${esc(pv.name)}</div>
            </div>
            ${btn('Meilleur accord', { act: 'fmBest', kind: 'gold', size: 'sm', icon: ['ui', 'sparkle'] })}
        </div>

        <div class="fm-pedestal${pv.classic ? ' classic' : ''}">
            <div class="fm-pedestal-art">${heroSvg}</div>
            <div class="fm-pedestal-meta">
                <div class="fm-stars-row">${stars(pv.stars)} ${badges}</div>
                <div class="fm-price-row">
                    <b>${COIN()}${fmt(pv.value)}</b><small>/u. · ${fmt(pv.value * pv.batch)} p. la claie</small>
                </div>
                <div class="fm-meta-sub">${esc(pv.milkDef.name)} · ${esc(pv.rindDef.name)}${pv.heartDef ? ` · ${esc(pv.heartDef.name)}` : ' · Pur lait'}</div>
                <div class="fm-reasons">${pv.reasons.map(r => `<small>${esc(r)}</small>`).join('')}</div>
            </div>
        </div>

        <div class="fm-cost-bar">
            <span class="fm-cost-lbl">Recette :</span>
            <div class="fm-cost-pills">${costParts.join('')}</div>
        </div>

        <div class="fm-launch-row">
            <input id="fm-custom-name" class="fm-name-input" type="text" maxlength="36" placeholder="${esc(pv.name)}" aria-label="Nom personnalisé du fromage">
            ${btn(launchLabel, { act: 'fmStart', kind: 'green', disabled: !canLaunch })}
            ${btn('', { act: 'fmStartLoop', icon: ['ui', 'loop'], kind: 'blue', size: 'sm', disabled: !canLaunch, title: 'Lancer et relancer en boucle' })}
        </div>

        <div class="fm-sec">
            <div class="fm-sec-h"><b>1. Moule & Silhouette</b><small>${esc(pv.shapeDef.sub)}</small></div>
            <div class="fm-visual-grid n6">${shapesHtml}</div>
        </div>

        <div class="fm-sec">
            <div class="fm-sec-h"><b>2. Lait de terroir</b><small>${REGION_LABEL[pv.milkDef.region] || ''} · ×${pv.milkDef.qty}</small></div>
            <div class="fm-chips">${milksHtml}</div>
        </div>

        <div class="fm-sec">
            <div class="fm-sec-h"><b>3. Croûte & Affinage</b><small>${esc(pv.rindDef.desc)}</small></div>
            <div class="fm-chips">${rindsHtml}</div>
        </div>

        <div class="fm-sec">
            <div class="fm-sec-h"><b>4. Cœur & Garniture</b><small>${pv.heartDef ? esc(pv.heartDef.name) : 'Pur lait nature'} · « + » = Terroirs croisés (+20 %)</small></div>
            <div class="fm-chips hearts">${heartsHtml}</div>
        </div>

        <div class="fm-sec">
            <div class="fm-sec-h"><b>5. Plateau de présentation</b><small>${esc(pv.boardDef.name)}</small></div>
            <div class="fm-visual-grid n5">${boardsHtml}</div>
        </div>

        <div class="fm-sec">
            <div class="fm-sec-h"><b>6. Sceau du Maître Fromager</b><small>${esc(pv.sealDef.name)}</small></div>
            <div class="fm-chips">${sealsHtml}</div>
        </div>
    </div>`;
}

// ---------------- Onglet Plateau (Stock & Collection) ----------------
function stockHtml() {
    const list = G.myFromages();
    if (!list.length) {
        return empty('Votre plateau d’artisan est encore vide. Façonnez et affinez votre premier fromage sur mesure !');
    }
    const q = queryOf('fromages');
    const filtered = list
        .filter(c => {
            const m = FROMAGE_MILK_BY_ID[c.milk]?.name || '';
            const r = FROMAGE_RIND_BY_ID[c.rind]?.name || '';
            const h = c.heart ? FROMAGE_HEART_BY_ID[c.heart]?.name || '' : '';
            return matchQ(q, c.name, m, r, h);
        })
        .sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || G.fromageStock(b.id) - G.fromageStock(a.id) || G.fromagePrice(b.id) - G.fromagePrice(a.id));

    if (!filtered.length) return empty('Aucun fromage ne correspond à votre recherche.');

    return `<div class="fm-plateau">${filtered
        .map(c => {
            const st = G.fromageStock(c.id);
            const price = G.fromagePrice(c.id);
            const qualObj = G.fromageQual(c.id);
            const qBadges = [
                qualObj.d ? `${qStar(4)}${qualObj.d}` : '',
                qualObj.p ? `${qStar(3)}${qualObj.p}` : '',
                qualObj.g ? `${qStar(2)}${qualObj.g}` : '',
                qualObj.s ? `${qStar(1)}${qualObj.s}` : '',
            ]
                .filter(Boolean)
                .join(' ');
            const mName = FROMAGE_MILK_BY_ID[c.milk]?.short || '';
            const rName = FROMAGE_RIND_BY_ID[c.rind]?.short || '';
            const hName = c.heart ? FROMAGE_HEART_BY_ID[c.heart]?.short : 'Pur lait';
            const canRemake = G.fromagePreview(c).can && G.fromagePreview(c).freeShelf >= 0;
            return `<div class="card fm-item${c.classic ? ' classic' : ''}">
                <div class="fm-item-top">
                    <div class="fm-item-art">${fromageSvg({ ...c, classic: !!c.classic }, 'md')}</div>
                    <div class="fm-item-info">
                        <div class="fm-item-title">
                            <b>${esc(c.name)}</b>
                            ${renameBtn('fromagerie', c.id, 'Renommer le fromage')}
                            <button class="fm-fav-btn${c.fav ? ' on' : ''}" data-act="fmFav" data-id="${c.id}" title="Favori" aria-label="Favori">★</button>
                        </div>
                        <div class="fm-item-tags">
                            ${stars(c.stars || 1)}
                            ${c.classic ? '<span class="chip gold">Classique</span>' : ''}
                            ${c.cared ? '<span class="chip ok">Affinage Maître</span>' : ''}
                            ${c.crossTerroir ? '<span class="chip">Terroirs croisés</span>' : ''}
                        </div>
                        <div class="card-sub">${esc(mName)} · ${esc(rName)} · ${esc(hName)}</div>
                        <div class="fm-item-stats">
                            <span><b>×${st}</b> en cave</span>
                            <span>${COIN()}${fmt(price)}/u.</span>
                            ${qBadges ? `<span class="fm-qbadges">${qBadges}</span>` : ''}
                        </div>
                    </div>
                </div>
                <div class="fm-item-acts">
                    ${btn('Refaire', { act: 'fmRestart', data: { id: c.id }, kind: 'green', size: 'sm', disabled: !canRemake })}
                    ${btn('Vendre ×1', { act: 'fmSell', data: { id: c.id, n: 1 }, kind: 'gold', size: 'sm', disabled: st < 1 })}
                    ${st > 1 ? btn(`Tout (${st})`, { act: 'fmSell', data: { id: c.id, n: st }, size: 'sm' }) : ''}
                    ${btn('Offrir', { act: 'fmGiftOpen', data: { id: c.id }, size: 'sm', disabled: st < 1 })}
                    ${btn('Éditer', { act: 'fmEdit', data: { id: c.id }, kind: 'ghost', size: 'sm' })}
                    ${btn('', { act: 'fmDel', data: { id: c.id }, icon: ['ui', 'cross'], kind: 'ghost', size: 'sm', title: 'Retirer ce fromage' })}
                </div>
            </div>`;
        })
        .join('')}</div>`;
}

// ---------------- Onglet Commandes ----------------
function ordersHtml() {
    const F = G.ensureFromagerie();
    if (!F.orders.length) {
        return `<div class="card">${empty('Les villageois préparent leurs prochaines commandes de fromages… (une nouvelle demande arrive toutes les 15 min).')}</div>`;
    }
    return `<div class="list">${F.orders
        .map(o => {
            const v = VILLAGERS[o.vid] || { name: 'Habitant' };
            const matches = G.fromageOrderMatches(o);
            const matchRows = matches.length
                ? `<div class="fm-ord-matches">${matches
                      .slice(0, 4)
                      .map(c => {
                          const pay = G.fromageOrderPay(o, c.id);
                          return `<div class="fm-ord-match">
                              <span class="fm-om-svg">${fromageSvg(c, 'sm')}</span>
                              <div class="fm-om-txt"><b>${esc(c.name)}</b><small>Stock : ${G.fromageStock(c.id)}</small></div>
                              ${btn(`Livrer (${fmt(pay)} p.)`, { act: 'fmOrder', data: { oid: o.id, cid: c.id }, kind: 'green', size: 'sm' })}
                          </div>`;
                      })
                      .join('')}</div>`
                : `<div class="card-sub">Aucun fromage en stock ne remplit encore cette demande.</div>`;
            return `<div class="card fm-order${matches.length ? ' ready' : ''}">
                <div class="card-head">
                    <div class="card-art">${art('villager', o.vid)}</div>
                    <div class="card-main">
                        <div class="card-title">${esc(v.name)}</div>
                        <div class="card-sub">${esc(G.fromageOrderText(o))}</div>
                        <small class="fm-ord-bonus">Paiement ×1,75 · +1 Renom · +4 amitié</small>
                    </div>
                </div>
                ${matchRows}
            </div>`;
        })
        .join('')}</div>`;
}

// ---------------- Onglet Carnet (18 Grands Classiques + Ingrédients travaillés + 5 paliers) ----------------
function carnetHtml() {
    const F = G.ensureFromagerie();
    const got = G.fromageBookCount();
    const total = FROMAGE_CLASSICS.length;
    const prog = G.fromageIngredientProgress();

    const tiers = FROMAGE_BOOK_TIERS.map(t => {
        const done = !!F.claimed[t.id];
        const can = !done && got >= t.need;
        const rewardTxt = `${fmt(t.coins)} p. · +${t.renom} Renom${t.rubans ? ` · +${t.rubans} Ruban` : ''}`;
        return `<div class="fm-tier${done ? ' done' : can ? ' can' : ''}">
            <div class="fm-tier-main">
                <b>${esc(t.name)} <small>(${Math.min(got, t.need)}/${t.need})</small></b>
                <small>${esc(rewardTxt)}</small>
            </div>
            <div>${
                done
                    ? '<span class="chip ok">Acquis</span>'
                    : can
                      ? btn('Réclamer', { act: 'fmClaim', data: { id: t.id }, kind: 'gold', size: 'sm' })
                      : `<span class="chip">${t.need} requis</span>`
            }</div>
        </div>`;
    }).join('');

    const milksGrid = FROMAGE_MILKS.map(m => {
        const ok = !!F.usedMilks[m.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(m.name)}">${ico(['item', m.id])}<span>${esc(m.short)}</span></span>`;
    }).join('');

    const rindsGrid = FROMAGE_RINDS.map(r => {
        const ok = !!F.usedRinds[r.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(r.name)}"><i class="fm-dot" style="background:${r.col};border-color:${r.colDark}"></i><span>${esc(r.short)}</span></span>`;
    }).join('');

    const heartsGrid = FROMAGE_HEARTS.map(h => {
        const ok = !!F.usedHearts[h.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(h.name)}">${ico(['item', h.id])}<span>${esc(h.short)}</span></span>`;
    }).join('');

    const shapesGrid = FROMAGE_SHAPES.map(sh => {
        const ok = !!F.usedShapes[sh.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(sh.name)}"><span>${esc(sh.name)}</span></span>`;
    }).join('');

    const cards = FROMAGE_CLASSICS.map(cl => {
        const found = !!F.book[cl.id];
        const milkName = FROMAGE_MILK_BY_ID[cl.milk]?.short || cl.milk;
        const rindName = FROMAGE_RIND_BY_ID[cl.rind]?.short || cl.rind;
        const heartName = cl.heart ? FROMAGE_HEART_BY_ID[cl.heart]?.short : 'Pur lait';
        const svg = fromageSvg({ ...cl, classic: found }, 'md');
        return `<div class="fm-cl-card${found ? ' found' : ''}">
            <div class="fm-cl-art">${svg}</div>
            <b>${esc(cl.name)}</b>
            <small class="fm-cl-rec">${esc(milkName)} · ${esc(rindName)} · ${esc(heartName)}</small>
            <small class="fm-cl-desc">${esc(cl.desc)}</small>
            <div class="fm-cl-foot">
                ${found ? '<span class="chip gold">Découvert</span>' : '<span class="chip">À découvrir</span>'}
                ${btn('Préparer', { act: 'fmLoadClassic', data: { id: cl.id }, size: 'sm', kind: found ? '' : 'green' })}
            </div>
        </div>`;
    }).join('');

    return `<div class="card">
        <div class="card-head">
            ${ico(['ui', 'fromagerie'], 'ico big')}
            <div class="card-main">
                <div class="card-title">Carnet du Maître Fromager (${got}/${total})</div>
                <div class="card-sub">Les 18 Grands Classiques (+30 % valeur, +2 Rubans) · ${prog.milksDone}/${prog.milksTotal} laits · ${prog.rindsDone}/${prog.rindsTotal} croûtes · ${prog.heartsDone}/${prog.heartsTotal} cœurs travaillés.</div>
            </div>
        </div>
        ${bar(got / Math.max(1, total), 'gold')}
        <div class="fm-tiers">${tiers}</div>
    </div>
    <div class="card fm-ing-book">
        <div class="card-title">Ingrédients &amp; Savoir-faire travaillés (${prog.totalDone}/${prog.totalAll})</div>
        <div class="pf-org-sec">
            <h4>Laits de terroir (${prog.milksDone}/${prog.milksTotal})</h4>
            <div class="pf-org-grid">${milksGrid}</div>
        </div>
        <div class="pf-org-sec">
            <h4>Croûtes &amp; Affinages (${prog.rindsDone}/${prog.rindsTotal})</h4>
            <div class="pf-org-grid">${rindsGrid}</div>
        </div>
        <div class="pf-org-sec">
            <h4>Cœurs de terroir (${prog.heartsDone}/${prog.heartsTotal})</h4>
            <div class="pf-org-grid">${heartsGrid}</div>
        </div>
        <div class="pf-org-sec">
            <h4>Moules façonnés (${prog.shapesDone}/${prog.shapesTotal})</h4>
            <div class="pf-org-grid">${shapesGrid}</div>
        </div>
    </div>
    <div class="fm-cl-grid">${cards}</div>`;
}

// ---------------- Rendu principal ----------------
export function renderFromagerie(el) {
    if (!G.fromageOpen()) {
        blocks(el, [['closed', closedCard()]]);
        return;
    }
    const F = G.ensureFromagerie();
    const ready = G.fromageReadyCount();
    const care = G.fromageCareCount();
    const ord = G.fromageOrdersReady();
    const claim = G.fromageBookClaimable();
    const T = innerTabs(
        'fromagerie',
        [
            ['make', 'Affiner', null, ready + care],
            ['stock', 'Plateau', null, 0],
            ['orders', 'Commandes', null, ord],
            ['carnet', 'Carnet', null, claim],
        ],
        'make',
    );
    const t = T.cur;
    const count = F.creations ? Object.keys(F.creations).length : 0;
    const head =
        t === 'make'
            ? `<div class="card fm-banner"><div class="card-head">${ico(['ui', 'fromagerie'], 'ico big')}<div class="card-main"><div class="card-title">La Fromagerie d’Artisan</div><div class="card-sub">${F.shelves.length} claies d’affinage · 11 laits, 6 croûtes, 20 cœurs · utilisables à la Table d’hôtes et aux Coffrets Prestige</div></div></div></div>`
            : '';

    blocks(el, [
        ['tabs', T.html],
        ['head', head],
        ['shelves', t === 'make' ? shelvesHtml() : ''],
        ['compose', t === 'make' ? composerHtml() : ''],
        ['hint', t === 'make' ? hint('fromagerie', 'Astuce : pendant l’affinage, touchez « Retourner » (gratuit) pour gagner −15 % de temps, +25 % de valeur et +1 qualité ! Vos fromages s’accordent aussi avec les vins de la Cave à la Table d’hôtes (+20 %).') : ''],
        ['stockSearch', t === 'stock' && count > 4 ? listBar('fromages', { search: 'Chercher un fromage, un lait ou un cœur' }) : ''],
        ['stock', t === 'stock' ? stockHtml() : ''],
        ['orders', t === 'orders' ? ordersHtml() : ''],
        ['carnet', t === 'carnet' ? carnetHtml() : ''],
    ]);
}
defineView('machines/fromagerie', renderFromagerie);

// ---------------- Feuille d'offrande aux villageois ----------------
defineSheet('fromageGift', {
    title: o => {
        const c = G.fromageOf(o.id);
        return c ? `Offrir : ${esc(c.name)}` : 'Offrir un fromage';
    },
    render(o) {
        const c = G.fromageOf(o.id);
        if (!c || G.fromageStock(c.id) < 1) return empty('Plus de stock disponible.');
        const F = G.ensureFromagerie();
        const rows = Object.values(VILLAGERS)
            .sort((a, b) => G.fromageGiftPts(b.id, c.id) - G.fromageGiftPts(a.id, c.id) || a.name.localeCompare(b.name, 'fr'))
            .map(v => {
                const given = !!(F.gifts && F.gifts.given && F.gifts.given[v.id]);
                const pts = G.fromageGiftPts(v.id, c.id);
                return `<div class="card cf-gift-row">
                    <div class="card-art">${art('villager', v.id)}</div>
                    <div class="card-main">
                        <div class="card-title">${esc(v.name)}${pts >= 8 ? ' <span class="chip ok">Adore</span>' : ''}</div>
                        <div class="card-sub">+${pts} amitié</div>
                    </div>
                    <div class="card-side">${btn(given ? 'Offert' : 'Offrir', { act: 'fmGiftDo', data: { vid: v.id, cid: c.id }, kind: 'green', size: 'sm', disabled: given })}</div>
                </div>`;
            })
            .join('');
        return `<div class="list">${rows}</div>`;
    },
});

export function setupFromagerie() {
    actions({
        fmMilk: (el, d) => G.setFromageMilk(d.v),
        fmRind: (el, d) => G.setFromageRind(d.v),
        fmHeart: (el, d) => G.setFromageHeart(d.v || null),
        fmShape: (el, d) => G.setFromageShape(d.v),
        fmBoard: (el, d) => G.setFromageBoard(d.v),
        fmSeal: (el, d) => G.setFromageSeal(d.v),
        fmBest: () => {
            if (G.fromageBestAccord()) toast('Meilleur accord fromager composé avec votre stock !', ['ui', 'sparkle']);
        },
        fmStart: () => {
            const inp = document.getElementById('fm-custom-name');
            const name = inp ? inp.value : '';
            if (G.fromageStart(null, name, false) && inp) inp.value = '';
        },
        fmStartLoop: () => {
            const inp = document.getElementById('fm-custom-name');
            const name = inp ? inp.value : '';
            if (G.fromageStart(null, name, true) && inp) inp.value = '';
        },
        fmCare: (el, d) => G.fromageCare(+d.i),
        fmLoop: (el, d) => G.fromageToggleLoop(+d.i),
        fmCollect: (el, d) => G.fromageCollect(+d.i),
        fmCollectAll: () => G.fromageCollectAll(),
        fmRestart: (el, d) => G.fromageRestart(d.id, false),
        fmSell: (el, d) => G.fromageSell(d.id, +d.n, el),
        fmFav: (el, d) => G.fromageToggleFav(d.id),
        fmEdit: (el, d) => {
            if (G.fromageLoadCreation(d.id)) {
                ui.sel['it:fromagerie'] = 'make';
            }
        },
        fmLoadClassic: (el, d) => {
            if (G.fromageLoadClassic(d.id)) {
                ui.sel['it:fromagerie'] = 'make';
                toast('Recette du Grand Classique chargée dans l’atelier !', ['ui', 'fromagerie']);
            }
        },
        fmDel: (el, d) => {
            if (!confirmTap('delFm' + d.id, el, 'Toucher encore pour retirer')) return QUIET;
            G.fromageDelete(d.id);
        },
        fmGiftOpen: (el, d) => openSheet('fromageGift', { id: d.id }),
        fmGiftDo: (el, d) => {
            if (G.fromageGift(d.vid, d.cid)) closeSheet('fromageGift');
        },
        fmOrder: (el, d) => G.fromageDeliverOrder(d.oid, d.cid, el),
        fmClaim: (el, d) => G.fromageBookClaim(d.id, el),
    });
}
