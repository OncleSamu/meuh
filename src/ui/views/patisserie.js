// 1.200 : Atelier › Créations | La Haute Pâtisserie (niv. 42)
// Même esprit & UX que La Fromagerie d’Artisan : vitrines de dressage actives en tête,
// studio SVG unifié à 7 couches (3 architectures emblématiques, 8 bases, 11 crèmes, 0-2 inserts,
// glaçage style×teinte, 0-2 décors, 6 présentoirs) avec double vue Vitrine / En coupe,
// Vitrine & Salon, Commandes de Cérémonie et Carnet illustré des 18 Grands Classiques.

import { toast } from '../../core/bus.js';
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import {
    PAT_LVL,
    PAT_SHAPES,
    PAT_SHAPE_BY_ID,
    PAT_BASES,
    PAT_BASE_BY_ID,
    PAT_CREAMS,
    PAT_CREAM_BY_ID,
    PAT_INSERTS,
    PAT_INSERT_BY_ID,
    PAT_GLAZE_STYLES,
    PAT_GLAZE_STYLE_BY_ID,
    PAT_GLAZE_COLORS,
    PAT_GLAZE_COLOR_BY_ID,
    PAT_DECORS,
    PAT_STANDS,
    PAT_STAND_BY_ID,
    PAT_CLASSICS,
    PAT_BOOK_TIERS,
} from '../../data/patisserie.js';
import { patisserieSvg } from '../../art/patisserie.js';
import * as G from '../../systems/index.js';
import { blocks, actions, esc, QUIET } from '../dom.js';
import { ico, art, qStar } from '../icons.js';
import { emptyGo, btn, bar, timer, empty, hint, section, nextAsk } from '../kit.js';
import { defineView, defineLive, ui } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { listBar, queryOf, matchQ, noHit } from '../pager.js';
import { renameBtn } from '../sheets/rename.js';
import { innerTabs } from '../innertabs.js';
import { sec, chips, studioSteps, classicRow, tierRows, orgFold, NO_BEST } from '../studio.js';

const COIN = () => ico(['ui', 'coin']);
const stars = n => `<span class="brew-stars">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}">★</i>`).join('')}</span>`;

const AXES_META = [
    ['crisp', 'Croquant'],
    ['melt', 'Fondant'],
    ['fresh', 'Fraîcheur'],
    ['rich', 'Intensité'],
];

defineLive('patSlot', i => G.patSlotPct(+i));

function axesBarsHtml(axes) {
    return `<div class="pat-axes">${AXES_META.map(([k, lbl]) => {
        const v = (axes && axes[k]) || 1;
        return `<div class="pat-axis"><span>${lbl}</span><div class="pat-axis-bar"><i style="width:${(v / 5) * 100}%"></i></div><b>${v}/5</b></div>`;
    }).join('')}</div>`;
}

// ---------------- Fermé avant niveau 42 ----------------
function closedCard() {
    const hero = patisserieSvg(
        {
            shape: 'pieceMontee',
            base: 'almond',
            cream: 'champagne',
            inserts: ['strawberry', 'raspberry'],
            glazeStyle: 'miroir',
            glazeCol: 'rubis',
            decors: ['macarons', 'feuilleOr'],
            stand: 'cloche',
            classic: true,
        },
        'lg',
    );
    return `<div class="card island-closed fm-closed">
        <div class="fm-closed-art">${hero}</div>
        <div class="card-title">La Haute Pâtisserie</div>
        <p class="card-sub">Au niveau ${PAT_LVL}, créez vos chefs-d’œuvre sucrés couche par couche : 3 architectures emblématiques (Entremets, Tarte haute couture, Pièce montée 3 étages), 8 bases, 11 crèmes, jusqu’à 2 inserts fruités, glaçage sur mesure, décors et présentoirs.</p>
    </div>`;
}

// ---------------- Vitrines de dressage actives (en tête, comme les claies de la Fromagerie) ----------------
function slotsHtml() {
    const P = G.ensurePatisserie();
    const nReady = G.patReadyCount();
    const allBtn = nReady > 1 ? btn(`Tout récolter (${nReady})`, { act: 'patCollectAll', kind: 'green', wide: true }) : '';
    const activeCards = [];
    let emptyCount = 0;
    const tNow = now();

    P.slots.forEach((s, i) => {
        if (!s) {
            emptyCount++;
            return;
        }
        const c = G.patOf(s.cid);
        if (!c) {
            emptyCount++;
            return;
        }
        const ready = tNow >= s.endAt;
        const canCare = !ready && !s.cared;
        const shName = PAT_SHAPE_BY_ID[c.shape]?.short || 'Pâtisserie';
        const sub = ready
            ? `${c.batch || 3} prêts${s.cared ? ' · Glaçage Maître' : ''}`
            : `${shName} · ×${c.batch || 3}${s.cared ? ' · Maître' : ''}`;
        activeCards.push(`<div class="fm-shelf${ready ? ' ready' : canCare ? ' care' : ''}">
            <span class="fm-sh-art">${patisserieSvg({ ...c, cared: !!s.cared }, 'sm')}</span>
            <div class="fm-sh-main">
                <b>${esc(c.name)}</b>
                <div class="card-sub">${sub}</div>
                ${ready ? '' : `${bar(G.patSlotPct(i), 'thin', `patSlot:${i}`)}<small>${timer(s.endAt)}</small>`}
            </div>
            <div class="fm-sh-btns">${
                ready
                    ? btn('Récolter', { act: 'patCollect', data: { i }, kind: 'green', size: 'sm' })
                    : canCare
                      ? btn('Glacer', {
                            act: 'patCare',
                            data: { i },
                            kind: 'gold',
                            size: 'sm',
                            title: 'Gratuit : −15 % temps, +25 % valeur et +1 qualité (Glaçage Maître)',
                        })
                      : '<span class="chip ok">Maître</span>'
            }${btn('Boucle', {
                act: 'patLoop',
                data: { i },
                kind: s.loop ? 'blue' : '',
                size: 'sm',
                icon: ['ui', 'loop'],
                title: 'Récolter et relancer cette création automatiquement',
            })}</div>
        </div>`);
    });

    const emptyBar =
        emptyCount > 0
            ? `<div class="brew-vat empty free-line">${ico(['ui', 'patisserie'])}<span>${emptyCount} vitrine${emptyCount > 1 ? 's' : ''} libre${emptyCount > 1 ? 's' : ''}</span></div>`
            : '';

    return `${allBtn}<div class="fm-shelves">${activeCards.join('')}${emptyBar}</div>`;
}

// ---------------- Studio SVG unifié à 7 couches (exact esprit Fromagerie) ----------------
function composerHtml() {
    const P = G.ensurePatisserie();
    const d = P.draft;
    const pv = G.previewPat(d);
    const cut = !!ui.sel.patCut;
    const isPiece = d.shape === 'pieceMontee';
    const needIng = isPiece ? 4 : 2;

    const heroSvg = patisserieSvg({ ...pv, classic: !!pv.classic }, 'lg', { cut });

    const costParts = Object.entries(pv.cost).map(([id, n]) => {
        const have = state.inventory[id] || 0;
        const ok = have >= n;
        const itName = ITEMS[id]?.name || id;
        return `<span class="fm-cost-pill ${ok ? 'ok' : 'short'}" title="${esc(itName)}">${ico(['item', id])}${have}/${n}</span>`;
    });

    const badges = [
        pv.classic ? `<span class="chip gold">Grand Classique +30 %</span>` : '',
        d.inserts.length === 2 ? `<span class="chip ok">Double insert +12 %</span>` : '',
    ]
        .filter(Boolean)
        .join('');

    const baseDef = PAT_BASE_BY_ID[d.base] || PAT_BASES[0];
    const creamDef = PAT_CREAM_BY_ID[d.cream] || PAT_CREAMS[0];
    const glzStDef = PAT_GLAZE_STYLE_BY_ID[d.glazeStyle] || PAT_GLAZE_STYLES[0];
    const glzColDef = PAT_GLAZE_COLOR_BY_ID[d.glazeCol] || PAT_GLAZE_COLORS[0];
    const standDef = PAT_STAND_BY_ID[d.stand] || PAT_STANDS[0];
    const shapeDef = PAT_SHAPE_BY_ID[d.shape] || PAT_SHAPES[0];
    const insNames = d.inserts.map(id => PAT_INSERT_BY_ID[id]?.short).filter(Boolean);

    // 1. Architecture (3 boutons visuels SVG en direct !)
    const shapesHtml = PAT_SHAPES.map(sh => {
        const ok = G.patShapeUnlocked(sh.id);
        const mini = patisserieSvg({ ...d, shape: sh.id }, 'sm', { cut });
        return `<button class="fm-visual-btn${d.shape === sh.id ? ' on' : ''}${ok ? '' : ' locked'}" data-act="patSet" data-k="shape" data-v="${sh.id}"${ok ? '' : ' disabled'}>
            <span class="fm-vb-svg">${mini}</span>
            <b>${esc(sh.short)}</b>
            <small>${ok ? `×${sh.batch}` : `Niv. ${sh.lvl}`}</small>
        </button>`;
    }).join('');

    // 2. Base & Biscuit
    const basesHtml = PAT_BASES.map(b => {
        const have = state.inventory[b.id] || 0;
        const ok = have >= needIng;
        return `<button class="fm-chip${d.base === b.id ? ' on' : ''}${ok ? '' : ' short'}" data-act="patSet" data-k="base" data-v="${b.id}" title="${esc(b.name)}">
            ${ico(['item', b.id])}
            <span>${esc(b.short)}</span>
            <small>${have}/${needIng}</small>
        </button>`;
    }).join('');

    // 3. Crème & Mousse
    const creamsHtml = PAT_CREAMS.map(c => {
        const have = state.inventory[c.id] || 0;
        const ok = have >= needIng;
        return `<button class="fm-chip${d.cream === c.id ? ' on' : ''}${ok ? '' : ' short'}" data-act="patSet" data-k="cream" data-v="${c.id}" title="${esc(c.name)}">
            ${ico(['item', c.id])}
            <span>${esc(c.short)}</span>
            <small>${have}/${needIng}</small>
        </button>`;
    }).join('');

    // 4. Inserts fruités empilables (0 à 2)
    const insertsHtml = PAT_INSERTS.map(ins => {
        const idx = d.inserts.indexOf(ins.id);
        const have = state.inventory[ins.id] || 0;
        const ok = have >= needIng;
        return `<button class="fm-chip${idx >= 0 ? ' on' : ''}${ok ? '' : ' short'}" data-act="patIns" data-v="${ins.id}" title="${esc(ins.name)}">
            ${ico(['item', ins.id])}
            <span>${esc(ins.short)}</span>
            <small>${idx >= 0 ? `#${idx + 1} · ` : ''}${have}/${needIng}</small>
        </button>`;
    }).join('');

    // 5. Glaçage (5 styles + 9 teintes)
    const glazeStylesHtml = PAT_GLAZE_STYLES.map(s => {
        return `<button class="fm-chip${d.glazeStyle === s.id ? ' on' : ''}" data-act="patSet" data-k="glazeStyle" data-v="${s.id}" title="${esc(s.desc)}">
            <span>${esc(s.short)}</span>
        </button>`;
    }).join('');

    const glazeColsHtml = PAT_GLAZE_COLORS.map(c => {
        return `<button class="fm-chip${d.glazeCol === c.id ? ' on' : ''}" data-act="patSet" data-k="glazeCol" data-v="${c.id}">
            <i class="fm-dot" style="background:${c.fill};border-color:${c.dark}"></i>
            <span>${esc(c.name)}</span>
        </button>`;
    }).join('');

    // 6. Décors du dessus (0 à 2)
    const decorsHtml = PAT_DECORS.map(dc => {
        const on = d.decors.includes(dc.id);
        const have = dc.item ? state.inventory[dc.item] || 0 : 99;
        const ok = !dc.item || have >= 1;
        return `<button class="fm-chip${on ? ' on' : ''}${ok ? '' : ' short'}" data-act="patDec" data-v="${dc.id}" title="${esc(dc.name)}">
            ${dc.item ? ico(['item', dc.item]) : `<i class="fm-dot" style="background:${dc.col};border-color:${dc.col2}"></i>`}
            <span>${esc(dc.short)}</span>
            ${dc.item ? `<small>${have}/1</small>` : ''}
        </button>`;
    }).join('');

    // 7. Présentoir (6 boutons visuels SVG en direct comme la Fromagerie !)
    const standsHtml = PAT_STANDS.map(st => {
        const mini = patisserieSvg({ ...d, stand: st.id }, 'sm', { cut: false });
        return `<button class="fm-visual-btn board${d.stand === st.id ? ' on' : ''}" data-act="patSet" data-k="stand" data-v="${st.id}">
            <span class="fm-vb-svg">${mini}</span>
            <b>${esc(st.short)}</b>
        </button>`;
    }).join('');

    const canLaunch = pv.canCraft && pv.freeSlot >= 0;
    const launchLabel =
        pv.freeSlot < 0
            ? 'Toutes les vitrines occupées'
            : !pv.canCraft
              ? 'Ingrédients manquants'
              : `Dresser ×${pv.batch} (${formatDuration(pv.timeSec)})`;

    const steps = studioSteps('patisserie', [
        ['forme', 'Forme', () => sec('Forme', esc(shapeDef.sub), `<div class="fm-visual-grid n3">${shapesHtml}</div>`)],
        ['biscuit', 'Biscuit', () => sec('Biscuit', `${esc(baseDef.name)} · ×${needIng}`, chips(basesHtml))],
        [
            'creme',
            'Crème',
            () =>
                sec('Crème', `${esc(creamDef.name)} · ×${needIng}`, chips(creamsHtml)) +
                sec(`Fruits (${d.inserts.length}/2)`, insNames.length ? esc(insNames.join(' + ')) : 'Facultatif, deux fruits : +12 %', chips(insertsHtml)),
        ],
        ['glacage', 'Glaçage', () => sec('Glaçage', esc(glzStDef.name), chips(glazeStylesHtml)) + sec('Teinte', esc(glzColDef.name), chips(glazeColsHtml))],
        [
            'decor',
            'Décor',
            () => sec(`Décors (${d.decors.length}/2)`, 'Deux au plus', chips(decorsHtml)) + sec('Présentoir', esc(standDef.name), `<div class="fm-visual-grid n6">${standsHtml}</div>`),
        ],
    ]);

    return `<div class="card fm-studio">
        <div class="fm-stage-top">
            <div>
                <div class="fm-stage-kicker">Atelier de création</div>
                <div class="fm-stage-name">${esc(pv.name)}</div>
            </div>
            ${btn('Meilleur accord', { act: 'patBest', kind: 'gold', size: 'sm', icon: ['ui', 'sparkle'] })}
        </div>

        <div class="fm-pedestal side${pv.classic ? ' classic' : ''}">
            <div class="fm-pedestal-art pat-pedestal-art">
                <div id="pat-live-stage">${heroSvg}</div>
                <div class="pat-view-switch">
                    <button class="pat-view-btn${!cut ? ' on' : ''}" data-act="patView" data-v="0">Vitrine</button>
                    <button class="pat-view-btn${cut ? ' on' : ''}" data-act="patView" data-v="1">En coupe</button>
                </div>
            </div>
            <div class="fm-pedestal-meta">
                <div class="fm-stars-row">${stars(pv.stars)} ${badges}</div>
                <div class="fm-price-row">
                    <b>${COIN()}${fmt(pv.unitPrice)}</b><small>l’unité · ${COIN()}${fmt(pv.unitPrice * pv.batch)} la fournée</small>
                </div>
                <div class="fm-meta-sub">${esc(baseDef.short)} · ${esc(creamDef.short)}${insNames.length ? ` · ${esc(insNames.join(' + '))}` : ''}</div>
                ${axesBarsHtml(pv.axes)}
                <div class="fm-reasons">${pv.reasons.map(r => `<small>${esc(r)}</small>`).join('')}</div>
            </div>
        </div>

        ${steps}

        <div class="fm-cost-bar">
            <span class="fm-cost-lbl">Il faut :</span>
            <div class="fm-cost-pills">${costParts.join('')}</div>
        </div>

        <div class="fm-launch-row dw-launch-row">
            <input id="pat-custom-name" class="fm-name-input" type="text" maxlength="28" value="${esc(d.name || '')}" placeholder="${esc(pv.name)}" aria-label="Nom personnalisé de la pâtisserie">
            ${btn(launchLabel, { act: 'patStart', kind: 'green', disabled: !canLaunch })}
            ${btn('', { act: 'patStartLoop', icon: ['ui', 'loop'], kind: 'blue', size: 'sm', disabled: !canLaunch, title: 'Dresser et relancer en boucle' })}
            ${btn('Sauver', { act: 'patSave', kind: 'ghost', size: 'sm', title: 'Enregistrer dans le Livre de recettes' })}
        </div>
    </div>`;
}

// ---------------- Onglet Vitrine (Stock, Vitrine du Salon & Livre de recettes) ----------------
function vitrineHtml() {
    const P = G.ensurePatisserie();
    const list = G.myPatisseries();
    const showcase = G.salonPatShowcase();
    const bonusPct = Math.round((G.salonPatBonus() - 1) * 100);

    const showcaseCard = `<div class="card pat-salon-card">
        <div class="card-head">
            ${ico(['machine', 'counter'], 'ico big')}
            <div class="card-main">
                <div class="card-title">Vitrine du Salon (${showcase.filter(Boolean).length}/3)</div>
                <div class="card-sub">Les Pauses gourmandes rapportent <b>+${bonusPct} %</b> (+12 % / +22 % / +32 % avec 3 créations variées).</div>
            </div>
        </div>
        <div class="pat-show-grid">${[0, 1, 2]
            .map(i => {
                const c = showcase[i];
                if (!c) {
                    return `<div class="pat-show-slot"><span>Emplacement ${i + 1} : libre</span></div>`;
                }
                return `<div class="pat-show-slot on">
                    ${patisserieSvg(c, 'sm')}
                    <b>${esc(c.name)}</b>
                    <button class="pat-show-rm" data-act="patSalonRem" data-i="${i}" title="Retirer de la vitrine">×</button>
                </div>`;
            })
            .join('')}</div>
    </div>`;

    let stockBlock = '';
    if (!list.length) {
        stockBlock = emptyGo('Votre vitrine est encore vide. Dressez une première pâtisserie : elle viendra ici.', 'Dresser une pâtisserie', 'machines/patisserie#make');
    } else {
        const q = queryOf('patisseries');
        const filtered = list
            .filter(c => {
                const sh = PAT_SHAPE_BY_ID[c.shape]?.name || '';
                const b = PAT_BASE_BY_ID[c.base]?.name || '';
                const cr = PAT_CREAM_BY_ID[c.cream]?.name || '';
                const ins = (c.inserts || []).map(id => PAT_INSERT_BY_ID[id]?.name || '').join(' ');
                return matchQ(q, c.name, sh, b, cr, ins);
            })
            .sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || G.patStock(b.id) - G.patStock(a.id) || G.patPrice(b.id) - G.patPrice(a.id));

        if (!filtered.length) {
            stockBlock = noHit('patisseries');
        } else {
            const freeShow = P.salonShowcase.findIndex(x => !x || !G.patOf(x) || G.patStock(x) < 1);
            stockBlock = `<div class="fm-plateau">${filtered
                .map(c => {
                    const st = G.patStock(c.id);
                    const price = G.patPrice(c.id);
                    const qArr = (P.q && P.q[c.id]) || [0, 0, 0, 0, 0];
                    const qBadges = [
                        qArr[4] ? `${qStar(4)}${qArr[4]}` : '',
                        qArr[3] ? `${qStar(3)}${qArr[3]}` : '',
                        qArr[2] ? `${qStar(2)}${qArr[2]}` : '',
                        qArr[1] ? `${qStar(1)}${qArr[1]}` : '',
                    ]
                        .filter(Boolean)
                        .join(' ');
                    const shName = PAT_SHAPE_BY_ID[c.shape]?.short || '';
                    const bName = PAT_BASE_BY_ID[c.base]?.short || '';
                    const crName = PAT_CREAM_BY_ID[c.cream]?.short || '';
                    const insTxt = (c.inserts || []).map(id => PAT_INSERT_BY_ID[id]?.short).filter(Boolean).join(' + ');
                    const inShow = P.salonShowcase.includes(c.id);
                    const canRemake = G.canCraftPat(c) && P.slots.some(s => !s);
                    return `<div class="card fm-item${c.classic ? ' classic' : ''}">
                        <div class="fm-item-top">
                            <div class="fm-item-art">${patisserieSvg({ ...c, classic: !!c.classic }, 'md')}</div>
                            <div class="fm-item-info">
                                <div class="fm-item-title">
                                    <b>${esc(c.name)}</b>
                                    ${renameBtn('patisserie', c.id, 'Renommer la pâtisserie')}
                                    <button class="fm-fav-btn${c.fav ? ' on' : ''}" data-act="patFav" data-id="${c.id}" title="Favori" aria-label="Favori">★</button>
                                </div>
                                <div class="fm-item-tags">
                                    ${stars(c.stars || (c.classic ? 3 : 2))}
                                    ${c.classic ? '<span class="chip gold">Classique</span>' : ''}
                                    ${c.cared ? '<span class="chip ok">Glaçage Maître</span>' : ''}
                                    ${inShow ? '<span class="chip ok">Au Salon</span>' : ''}
                                </div>
                                <div class="card-sub">${esc(shName)} · ${esc(bName)} · ${esc(crName)}${insTxt ? ` · ${esc(insTxt)}` : ''}</div>
                                <div class="fm-item-stats">
                                    <span><b>×${st}</b> en vitrine</span>
                                    <span>${COIN()}${fmt(price)}</span>
                                    ${qBadges ? `<span class="fm-qbadges">${qBadges}</span>` : ''}
                                </div>
                            </div>
                        </div>
                        <div class="fm-item-acts">
                            ${st ? btn(st > 1 ? 'Vendre ×1' : 'Vendre', { act: 'patSell', data: { id: c.id, n: 1 }, kind: 'gold', size: 'sm' }) : ''}
                            ${st > 1 ? btn(`Tout (${st})`, { act: 'patSell', data: { id: c.id, n: st }, size: 'sm' }) : ''}
                            ${btn('Refaire', { act: 'patRestart', data: { id: c.id }, kind: 'green', size: 'sm', disabled: !canRemake, title: canRemake ? 'Refaire cette pâtisserie' : 'Refaire : il manque un ingrédient ou une vitrine libre' })}
                            ${btn(ui.sel.patMore === c.id ? 'Moins' : 'Plus', { act: 'patMore', data: { id: c.id }, kind: 'ghost', size: 'sm' })}
                        </div>
                        ${
                            ui.sel.patMore === c.id
                                ? `<div class="fm-item-acts more">
                            ${!inShow && freeShow >= 0 && st ? btn('Exposer', { act: 'patSalonAdd', data: { slot: freeShow, id: c.id }, size: 'sm' }) : ''}
                            ${st ? btn('Offrir', { act: 'patGiftOpen', data: { id: c.id }, size: 'sm' }) : ''}
                            ${btn('Modifier', { act: 'patLoad', data: { id: c.id }, size: 'sm' })}
                            ${btn('Supprimer', { act: 'patDel', data: { id: c.id }, kind: 'ghost', size: 'sm' })}
                        </div>`
                                : ''
                        }
                    </div>`;
                })
                .join('')}</div>`;
        }
    }

    const savedBlock = P.saved.length
        ? `${section(`Livre de recettes sauvegardées (${P.saved.length}/24)`)}
           <div class="pat-saved-grid">${P.saved
               .map(
                   r => `<div class="pat-saved-card">
                       ${patisserieSvg(r, 'sm')}
                       <b>${esc(r.name)}</b>
                       <div class="pat-saved-acts">
                           ${btn('Charger', { act: 'patLoadSaved', data: { rid: r.rid }, kind: 'green', size: 'sm' })}
                           ${btn('', { act: 'patDelSaved', data: { rid: r.rid }, icon: ['ui', 'cross'], kind: 'ghost', size: 'sm', title: 'Supprimer' })}
                       </div>
                   </div>`,
               )
               .join('')}</div>`
        : '';

    return `${showcaseCard}${stockBlock}${savedBlock}`;
}

// ---------------- Onglet Commandes de Cérémonie (exact esprit Fromagerie) ----------------
function ordersHtml() {
    const P = G.ensurePatisserie();
    if (!P.orders.length) {
        return `<div class="card">${empty('Les villageois préparent leurs prochaines commandes de cérémonie…')}</div>`;
    }
    return `<div class="list">${P.orders
        .map(o => {
            const v = VILLAGERS[o.vid] || { name: 'Habitant' };
            const matches = G.patOrderMatches(o);
            const reqChips = (o.reqs || []).map(r => `<span class="chip">${esc(r.text)}</span>`).join('');
            const multStr = String(o.mult || 1.9).replace('.', ',');
            const matchRows = matches.length
                ? `<div class="fm-ord-matches">${matches
                      .slice(0, 4)
                      .map(c => {
                          const pay = G.patOrderPay(o, c.id);
                          return `<div class="fm-ord-match">
                              <span class="fm-om-svg">${patisserieSvg(c, 'sm')}</span>
                              <div class="fm-om-txt"><b>${esc(c.name)}</b><small>Stock : ${G.patStock(c.id)}</small></div>
                              ${btn(`Livrer · ${fmt(pay)}${COIN()}`, { act: 'patOrder', data: { oid: o.id, cid: c.id }, kind: 'green', size: 'sm' })}
                          </div>`;
                      })
                      .join('')}</div>`
                : `<div class="card-sub">Aucune pâtisserie en stock ne remplit encore tous ces critères.</div>`;

            return `<div class="card fm-order${matches.length ? ' ready' : ''}">
                <div class="card-head">
                    <div class="card-art">${art('villager', o.vid)}</div>
                    <div class="card-main">
                        <div class="card-title">${esc(o.title)} · ${esc(v.name)} <small>(×${o.qty})</small></div>
                        <div class="fm-item-tags">${reqChips}</div>
                        <small class="fm-ord-bonus">Paiement ×${multStr} · +${o.renom || 1} de renom · +3 amitié</small>
                    </div>
                    <div class="card-side">${btn('Préparer', { act: 'patOrderPrep', data: { oid: o.id }, kind: 'ghost', size: 'sm' })}</div>
                </div>
                ${matchRows}
            </div>`;
        })
        .join('')}</div>`;
}

// ---------------- Onglet Carnet (EXACT modèle Carnet du Maître Fromager !) ----------------
function carnetHtml() {
    const P = G.ensurePatisserie();
    const got = G.patBookCount();
    const total = PAT_CLASSICS.length;
    const prog = G.patIngredientProgress();

    const tiers = tierRows(
        PAT_BOOK_TIERS.map(t => {
            const done = !!(P.claimed && (P.claimed[t.n] || P.claimed[t.id]));
            return {
                name: t.name,
                have: Math.min(got, t.n),
                need: t.n,
                done,
                can: !done && got >= t.n,
                reward: `${fmt(t.coins)}${COIN()} · +${t.renom} de renom${t.rubans ? ` · +${t.rubans}${ico(['ui', 'ribbon'])}` : ''}`,
                action: btn('Réclamer', { act: 'patClaimTier', data: { n: t.n }, kind: 'gold', size: 'sm' }),
            };
        }),
    );

    const basesGrid = PAT_BASES.map(b => {
        const ok = !!P.usedBases[b.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(b.name)}">${ico(['item', b.id])}<span>${esc(b.short)}</span></span>`;
    }).join('');

    const creamsGrid = PAT_CREAMS.map(c => {
        const ok = !!P.usedCreams[c.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(c.name)}">${ico(['item', c.id])}<span>${esc(c.short)}</span></span>`;
    }).join('');

    const insertsGrid = PAT_INSERTS.map(ins => {
        const ok = !!P.usedInserts[ins.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(ins.name)}">${ico(['item', ins.id])}<span>${esc(ins.short)}</span></span>`;
    }).join('');

    const shapesGrid = PAT_SHAPES.map(sh => {
        const ok = !!P.usedShapes[sh.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(sh.name)}"><span>${esc(sh.name)}</span></span>`;
    }).join('');

    const rows = PAT_CLASSICS.map(cl => {
        const found = !!P.book[cl.id];
        const locked = !G.patShapeUnlocked(cl.shape);
        return classicRow({
            art: patisserieSvg({ ...cl, inserts: cl.insert ? [cl.insert] : [], classic: found }, 'sm'),
            name: cl.name,
            rec: [
                PAT_SHAPE_BY_ID[cl.shape]?.short || cl.shape,
                PAT_BASE_BY_ID[cl.base]?.short || cl.base,
                PAT_CREAM_BY_ID[cl.cream]?.short || cl.cream,
                cl.insert ? PAT_INSERT_BY_ID[cl.insert]?.short : '',
            ]
                .filter(Boolean)
                .join(' · '),
            desc: cl.desc,
            found,
            action: btn(locked ? `Niv. ${PAT_SHAPE_BY_ID[cl.shape]?.lvl || 50}` : 'Préparer', {
                act: 'patLoadClassic',
                data: { id: cl.id },
                size: 'sm',
                kind: found ? '' : 'green',
                disabled: locked,
            }),
        });
    }).join('');
    const grid = cells => `<div class="pf-org-grid">${cells}</div>`;

    return `<div class="card">
        <div class="card-head">
            ${ico(['ui', 'patisserie'], 'ico big')}
            <div class="card-main">
                <div class="card-title">Carnet du Maître Pâtissier (${got}/${total})</div>
                <div class="card-sub">Chaque Grand Classique découvert vaut +30 % et rapporte 2 rubans.</div>
            </div>
        </div>
        ${bar(got / Math.max(1, total), 'gold')}
        ${tiers}
    </div>
    ${section('Grands Classiques')}
    <div class="card cl-list">${rows}</div>
    ${section(`Ingrédients travaillés (${prog.totalDone}/${prog.totalAll})`)}
    <div class="card org-list">
        ${orgFold('patBases', 'Biscuits', prog.basesDone, prog.basesTotal, grid(basesGrid))}
        ${orgFold('patCreams', 'Crèmes', prog.creamsDone, prog.creamsTotal, grid(creamsGrid))}
        ${orgFold('patInserts', 'Fruits', prog.insertsDone, prog.insertsTotal, grid(insertsGrid))}
        ${orgFold('patShapes', 'Formes', prog.shapesDone, prog.shapesTotal, grid(shapesGrid))}
    </div>`;
}

// ---------------- Rendu principal ----------------
export function renderPatisserie(el) {
    if (!G.patisserieOpen()) {
        blocks(el, [['closed', closedCard()]]);
        return;
    }
    const P = G.ensurePatisserie();
    const ready = G.patReadyCount();
    const care = G.patCareCount();
    const ord = G.patOrdersReady();
    const claim = G.patBookClaimable();
    const T = innerTabs(
        'patisserie',
        [
            ['make', 'Dresser', null, ready + care],
            ['vitrine', 'Stock', null, 0],
            ['orders', 'Commandes', null, ord],
            ['carnet', 'Carnet', null, claim],
        ],
        'make',
    );
    const t = T.cur;
    const count = P.creations ? Object.keys(P.creations).length : 0;
    blocks(el, [
        ['tabs', T.html],
        ['slots', t === 'make' ? slotsHtml() : ''],
        ['compose', t === 'make' ? composerHtml() : ''],
        ['hint', t === 'make' ? hint('Astuce : pendant le dressage, touchez « Glacer » (gratuit) pour −15 % de temps, +25 % de valeur et +1 qualité ! Basculez sur « En coupe » pour admirer vos strates internes.') : ''],
        ['stockSearch', t === 'vitrine' && count > 4 ? listBar('patisseries', { search: 'Chercher une pâtisserie, une base ou une crème' }) : ''],
        ['vitrine', t === 'vitrine' ? vitrineHtml() : ''],
        ['orders', t === 'orders' ? ordersHtml() + (state.patisserie.orders.length < 3 ? nextAsk(state.patisserie.nextOrderAt) : '') : ''],
        ['carnet', t === 'carnet' ? carnetHtml() : ''],
    ]);
}
defineView('machines/patisserie', renderPatisserie);

// ---------------- Feuille d'offrande aux villageois ----------------
defineSheet('patGift', {
    title: o => {
        const c = G.patOf(o.id);
        return c ? `Offrir : ${esc(c.name)}` : 'Offrir une pâtisserie';
    },
    render(o) {
        const c = G.patOf(o.id);
        if (!c || G.patStock(c.id) < 1) return empty('Plus de stock disponible.');
        const P = G.ensurePatisserie();
        const rows = Object.values(VILLAGERS)
            .sort((a, b) => G.patGiftPts(b.id, c.id) - G.patGiftPts(a.id, c.id) || a.name.localeCompare(b.name, 'fr'))
            .map(v => {
                const given = !!(P.gifts && P.gifts.given && P.gifts.given[v.id]);
                const pts = G.patGiftPts(v.id, c.id);
                return `<div class="card cf-gift-row">
                    <div class="card-art">${art('villager', v.id)}</div>
                    <div class="card-main">
                        <div class="card-title">${esc(v.name)}${pts >= 8 ? ' <span class="chip ok">Adore</span>' : ''}</div>
                        <div class="card-sub">+${pts} amitié</div>
                    </div>
                    <div class="card-side">${btn(given ? 'Offert' : 'Offrir', { act: 'patGiftDo', data: { vid: v.id, cid: c.id }, kind: 'green', size: 'sm', disabled: given })}</div>
                </div>`;
            })
            .join('');
        return `<div class="list">${rows}</div>`;
    },
});

export function setupPatisserie() {
    document.addEventListener('input', e => {
        if (e.target && e.target.id === 'pat-custom-name') {
            G.setPatDraft({ name: e.target.value });
        }
    });
    actions({
        patView: (el, d) => (ui.sel.patCut = d.v === '1'),
        patSet: (el, d) => G.setPatDraft({ [d.k]: d.v }),
        patIns: (el, d) => G.togglePatInsert(d.v),
        patDec: (el, d) => G.togglePatDecor(d.v),
        patBest: () => {
            if (G.bestPatDraft()) toast('Voici votre meilleure recette avec ce stock', ['ui', 'sparkle']);
            else toast(NO_BEST, ['ui', 'patisserie']);
        },
        patSave: () => G.saveCurrentPatRecipe(),
        patStart: (el, d) => {
            const inp = document.getElementById('pat-custom-name');
            if (inp) G.setPatDraft({ name: inp.value });
            if (G.startPatSlot(d.i !== undefined ? +d.i : -1, el, false) && inp) {
                G.setPatDraft({ name: '' });
                inp.value = '';
            }
        },
        patStartLoop: el => {
            const inp = document.getElementById('pat-custom-name');
            if (inp) G.setPatDraft({ name: inp.value });
            if (G.startPatSlot(-1, el, true) && inp) {
                G.setPatDraft({ name: '' });
                inp.value = '';
            }
        },
        patCare: (el, d) => G.carePatSlot(+d.i, el),
        patLoop: (el, d) => G.togglePatLoop(+d.i),
        patCollect: (el, d) => G.collectPatSlot(+d.i, el),
        patCollectAll: el => G.collectAllPatSlots(el),
        patRestart: (el, d) => G.restartPatCreation(d.id, el),
        patSell: (el, d) => G.sellPat(d.id, +(d.n || 1), el),
        patMore: (el, d) => (ui.sel.patMore = ui.sel.patMore === d.id ? null : d.id),
        patFav: (el, d) => G.togglePatFav(d.id),
        patLoad: (el, d) => {
            if (G.loadPatIntoDraft(d.id)) {
                ui.sel['it:patisserie'] = 'make';
            }
        },
        patLoadClassic: (el, d) => {
            if (G.loadPatClassic(d.id)) {
                ui.sel['it:patisserie'] = 'make';
                toast('Recette du Grand Classique chargée dans l’atelier !', ['ui', 'patisserie']);
            }
        },
        patDel: (el, d) => {
            if (!confirmTap('delPat' + d.id, el, 'Touchez encore pour supprimer')) return QUIET;
            G.deletePat(d.id);
        },
        patGiftOpen: (el, d) => openSheet('patGift', { id: d.id }),
        patGiftDo: (el, d) => {
            if (G.giftPat(d.vid, d.cid, el)) closeSheet('patGift');
        },
        patLoadSaved: (el, d) => {
            if (G.loadSavedPatRecipe(d.rid)) {
                ui.sel['it:patisserie'] = 'make';
            }
        },
        patDelSaved: (el, d) => G.deleteSavedPatRecipe(d.rid),
        patSalonAdd: (el, d) => G.setSalonPatSlot(+d.slot, d.id),
        patSalonRem: (el, d) => G.setSalonPatSlot(+d.i, null),
        patOrder: (el, d) => G.deliverPatOrder(d.oid, d.cid, el),
        patOrderPrep: (el, d) => {
            const P = G.ensurePatisserie();
            const o = P.orders.find(x => x.id === d.oid);
            if (!o) return;
            const patch = {};
            const ins = [];
            for (const r of o.reqs || []) {
                if (r.kind === 'shape') patch.shape = r.val;
                else if (r.kind === 'glazeCol') patch.glazeCol = r.val;
                else if (r.kind === 'glazeStyle') patch.glazeStyle = r.val;
                else if (r.kind === 'insert') ins.push(r.val);
            }
            if (ins.length) patch.inserts = ins;
            G.setPatDraft(patch);
            ui.sel['it:patisserie'] = 'make';
            toast('Critères de la cérémonie chargés dans l’atelier !', ['ui', 'patisserie']);
        },
        patClaimTier: (el, d) => G.claimPatBookTier(+d.n, el),
    });
}
