// 1.236 : Senteurs, côté bougies : le choix « Parfum ou Bougie », les moules, le compositeur en cinq étapes, le stock,
// les moments demandés et les douze ambiances. La vue principale reste celle de perfume.js.
import { toast } from '../../core/bus.js';
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import { VILLAGERS } from '../../data/village.js';
import { FAMILIES, FAMILY_IDS, ALL_NOTE_IDS } from '../../data/perfume.js';
import { CANDLE, MOULDS, MOULD_IDS, WAXES, WAX_IDS, WICKS, WICK_IDS, SCENT_FX, AMBIANCES } from '../../data/candles.js';
import { candleSvg } from '../../art/candles.js';
import * as G from '../../systems/index.js';
import { actions, esc, QUIET } from '../dom.js';
import { ico, art } from '../icons.js';
import { btn, bar, timer, empty, hint, segmented } from '../kit.js';
import { freeSlots } from './common.js';
import { defineLive, ui } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { page, filterOf, filterChips, filterSelect, listBar, queryOf, matchQ, noHit } from '../pager.js';
import { renameBtn } from '../sheets/rename.js';
import { row, studioTop, studioHero, studioCost, studioSteps, NO_BEST } from '../studio.js';

const COIN = () => ico(['ui', 'coin']);
export const stars = n => `<span class="brew-stars">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}">★</i>`).join('')}</span>`;
export const famBadge = f => {
    const d = FAMILIES[f] || FAMILIES.floral;
    return `<span class="pf-fam" style="background:color-mix(in srgb, ${d.col} 22%, var(--paper-l));border-color:${d.col}">${d.name}</span>`;
};
const srcIco = src => (src[0] === 'p' ? ico(['ui', 'perfume']) : ico(['item', src.slice(2)]));
const num = n => String(n).replace('.', ',');
// « 4 % de machines plus rapides », avec son dessin
export const fxLine = (fam, st, power, cls = '') =>
    `<span class="cd-fx ${cls}">${ico(SCENT_FX[fam].icon)}<span>${SCENT_FX[fam].text(num(G.scentPower(fam, st, power)))}</span></span>`;

// ---------------- parfum ou bougie ----------------
export const scentKind = () => (ui.sel.scent === 'candle' ? 'candle' : 'perfume');
export const kindSwitch = (perf, cand) =>
    `<div class="cd-kind">${segmented(
        [
            ['perfume', 'Parfum', ['ui', 'perfume'], perf],
            ['candle', 'Bougie', ['ui', 'bougie'], cand],
        ],
        scentKind(),
        'scentKind',
    )}</div>`;

// ---------------- les moules ----------------
defineLive('mould', i => {
    const m = G.ensureCandles().moulds[i];
    if (!m) return 0;
    if (G.mouldPouring(m)) return Math.min(1, (now() - m.t) / m.set);
    return m.until > m.t ? Math.min(1, (now() - m.t) / (m.until - m.t)) : 1;
});
const PHASE = {
    mix: 'La couche est encore liquide : les couleurs se mêleraient.',
    net: 'La couche a pris : c’est le bon moment.',
    line: 'La couche est froide : un trait se verra.',
};
export function mouldsHtml() {
    const C = G.ensureCandles();
    return `<div class="pf-vats">${C.moulds
        .map((m, i) => {
            if (!m) return '';
            const c = C.made[m.cid],
                ready = G.mouldReady(m),
                ph = G.pourPhase(m);
            const pic = candleSvg({ ...c, joints: m.joints }, { left: m.k / m.of });
            return `<div class="brew-vat pf-vat${ready ? ' ready' : ph && ph !== 'mix' ? ' care' : ''}">
                <span class="pf-vat-art">${pic}</span>
                <div class="bv-main"><b>${esc(c.name)}</b>
                    <small>${ready ? `${CANDLE.n} bougies prêtes` : ph ? `Couche ${m.k} sur ${m.of}. ${PHASE[ph]}` : 'Toutes les couches sont coulées, la cire prend.'}</small>
                    ${ready || (ph && ph !== 'mix') ? '' : bar(0, 'thin', `mould:${i}`)}
                    ${ready || (ph && ph !== 'mix') ? '' : `<small>${timer(ph ? m.t + m.set * CANDLE.early : m.until)}</small>`}
                </div>
                <div class="bv-btns">${
                    ready
                        ? btn('Démouler', { act: 'cdUnmould', data: { i }, kind: 'green', size: 'sm' })
                        : ph
                          ? btn('Verser la suite', { act: 'cdPour', data: { i }, kind: ph === 'mix' ? '' : 'green', size: 'sm' })
                          : ''
                }</div>
            </div>`;
        })
        .join('')}${freeSlots(['ui', 'bougie'], C.moulds.filter(x => !x).length, '1 moule libre', 'moules libres')}</div>`;
}

// ---------------- composer ----------------
const LAYER_NAME = [['Toute la bougie'], ['Couche du haut', 'Couche du bas'], ['Couche du haut', 'Couche du milieu', 'Couche du bas']];
export function candleComposer() {
    const d = G.ensureCandles().draft,
        pv = G.candlePreview();
    const seg = (part, ids, defs) =>
        `<div class="seg n3">${ids.map(id => `<button class="${d[part] === id ? 'on' : ''}" data-act="cdPart" data-p="${part}" data-v="${id}"><span>${defs[id].name}</span><small>${defs[id].short}</small></button>`).join('')}</div><small class="pf-hint">${defs[d[part]].desc}</small>`;
    const M = MOULDS[d.mould];
    const look = { ...d, layers: pv.layers.map(l => l || { col: '#efe3c6' }), joints: pv.layers.slice(1).map(() => 'net') };
    const steps = studioSteps('candle', [
        [
            'moule',
            'Moule',
            () =>
                row(
                    'Moule',
                    `<div class="cd-moulds">${MOULD_IDS.map(
                        id => `<button class="pick-cell${d.mould === id ? ' cd-on' : ''}" aria-pressed="${d.mould === id}" data-act="cdPart" data-p="mould" data-v="${id}"><span class="cd-pic">${candleSvg({ ...look, mould: id })}</span><b>${MOULDS[id].name}</b></button>`,
                    ).join('')}</div>`,
                    `${M.desc}. Va bien avec une couche du haut de la famille ${M.like.map(f => FAMILIES[f].name).join(' ou ')}.`,
                ),
        ],
        [
            'couches',
            'Couches',
            () =>
                row(
                    'Nombre de couches',
                    `<div class="seg n3">${[1, 2, 3].map(n => `<button class="${d.layers.length === n ? 'on' : ''}" data-act="cdCount" data-n="${n}"><span>${n} couche${n > 1 ? 's' : ''}</span></button>`).join('')}</div>`,
                    'La flamme brûle les couches de haut en bas, chacune à son tour : l’effet change avec elles.',
                ),
        ],
        [
            'parfum',
            'Parfum',
            () =>
                row(
                    'Une senteur par couche',
                    `<div class="pf-pyramid">${pv.layers
                        .map((l, k) => {
                            const label = LAYER_NAME[d.layers.length - 1][k];
                            return `<button class="pf-tier cd-layer${l ? '' : ' empty'}"${l ? ` style="border-left-color:${l.col}"` : ''} data-act="cdPick" data-k="${k}"><span class="pf-t-tag">${label}</span>${
                                l
                                    ? `<span class="pf-t-val">${l.perfume ? ico(['ui', 'perfume'], 'ico big') : ico(['item', l.src.slice(2)], 'ico big')}<span><b>${esc(l.name)}</b><small class="${l.have >= (pv.cost[l.src] || l.need) ? 'ok' : 'short'}">${l.have}/${pv.cost[l.src]} en stock</small></span></span>`
                                    : '<span class="pf-t-val"><b>+ Choisir</b></span>'
                            }</button>`;
                        })
                        .join('')}</div>`,
                ),
        ],
        ['cire', 'Cire', () => row('Cire', seg('wax', WAX_IDS, WAXES))],
        ['meche', 'Mèche', () => row('Mèche', seg('wick', WICK_IDS, WICKS))],
    ]);
    const knownAmb = pv.amb && G.ensureCandles().amb[pv.amb.id];
    const reasons = pv.secret ? pv.reasons.filter(r => !r.startsWith('Une ambiance') || knownAmb) : pv.reasons;
    const fx = pv.ok ? pv.layers.map(l => fxLine(l.fam, pv.stars, pv.power)).join('') : '';
    const cost = Object.entries(pv.cost)
        .map(([src, n]) => `<span class="${G.srcHave(src) >= n ? 'ok' : 'short'}">${srcIco(src)}${G.srcHave(src)}/${n}</span>`)
        .join('');
    const why =
        pv.free < 0
            ? 'Tous les moules sont pris : démoulez une bougie d’abord.'
            : !pv.ok
              ? 'Choisissez la senteur de chaque couche (étape Parfum).'
              : pv.miss.length
                ? `Il manque : ${pv.miss.map(([src, n]) => `${n - G.srcHave(src)} ${esc(G.srcName(src).toLowerCase())}`).join(', ')}.`
                : '';
    return `<div class="card pf-compose">
        ${studioTop('Atelier des bougies', pv.ok ? pv.name : 'Nouvelle bougie', { act: 'cdBest' })}
        ${studioHero({
            art: candleSvg(look),
            classic: !!knownAmb,
            meta: `<div class="fm-stars-row">${
                !pv.ok ? '<small>À composer</small>' : pv.secret ? '<b class="brew-secret">? ? ?</b><small>Accord à découvrir</small>' : stars(pv.stars)
            }${knownAmb ? ' <span class="chip ok">Ambiance</span>' : ''}${pv.known ? ' <span class="chip">Déjà coulée</span>' : ''}</div>
                ${pv.ok && !pv.secret ? `<div class="fm-price-row"><b>${COIN()}${fmt(pv.value)}</b><small>la bougie, au moins</small></div>` : ''}
                <div class="cd-fxs">${pv.secret && pv.ok ? `<small>Au moins, selon les étoiles :</small>${pv.layers.map(l => fxLine(l.fam, 1, pv.power)).join('')}` : fx}</div>`,
            reasons: reasons.map(esc),
        })}
        ${steps}
        ${studioCost(cost)}
        <div class="card-sub pf-sum">${CANDLE.n} bougies · chacune brûle ${formatDuration(pv.ms / 1000)}${knownAmb ? ` · ${pv.amb.fx}` : ''}</div>
        ${why ? `<p class="state-line">${why}</p>` : btn('Verser la première couche', { act: 'cdStart', kind: 'green', wide: true, size: 'lg', icon: ['ui', 'bougie'] })}
    </div>`;
}

// ---------------- le stock ----------------
export function candleStockHtml() {
    const all = G.myCandles();
    if (!all.length) return empty('Vos bougies apparaîtront ici, avec leurs couches et leurs effets.');
    const have = all.filter(c => G.candleStock(c.id) > 0),
        favs = all.filter(c => c.fav),
        ambs = all.filter(c => c.amb && c.made);
    const opts = [
        ['stock', 'En stock', have.length],
        ['fav', 'Carnet', favs.length],
        ['amb', 'Ambiances', ambs.length],
        ['all', 'Toutes', all.length],
    ];
    const f = filterOf('candles', opts),
        q = queryOf('candles');
    const list = (f === 'stock' ? have : f === 'fav' ? favs : f === 'amb' ? ambs : [...all])
        .filter(c => matchQ(q, c.name, ...c.layers.map(l => l.name), ...c.layers.map(l => FAMILIES[l.fam].name)))
        .sort((a, b) => G.candleStock(b.id) - G.candleStock(a.id) || b.stars - a.stars || b.value - a.value);
    const pg = page('candles:' + f, list, 10);
    return `${all.length > 5 ? listBar('candles', { search: 'Chercher une bougie ou une senteur' }) : ''}${filterChips('candles', opts, f)}${list.length ? '' : noHit('candles', 'Aucune bougie dans ce filtre.')}${pg.top}<div class="list">${pg.items
        .map(c => {
            const n = G.candleStock(c.id),
                price = G.candlePrice(c.id),
                low = price < c.value,
                duo = G.candleDuo(c.id);
            const side = `<b class="bb-n">×${n}</b><small class="${low ? 'bb-low' : ''}">${fmt(price)}${COIN()}${low ? ' ↓' : ''}</small>${n ? btn('Vendre', { act: 'cdSell', data: { id: c.id, n: 1 }, size: 'sm' }) : ''}${n > 1 ? btn('Tout vendre', { act: 'cdSell', data: { id: c.id, n }, kind: 'gold', size: 'sm' }) : ''}`;
            return `<div class="card brew-beer${n ? '' : ' none'}"><div class="card-art">${candleSvg(c)}</div><div class="card-main"><div class="card-title">${esc(c.name)} ${renameBtn('candle', c.id, 'Renommer la bougie')}</div>
                <div class="card-sub">${stars(c.stars)} ${c.amb && c.made ? '<span class="chip ok">Ambiance</span> ' : ''}<span class="chip">${formatDuration(c.ms / 1000)}</span>
                <div class="cd-fxs">${c.layers.map(l => fxLine(l.fam, c.stars, c.power)).join('')}</div></div>
                <div class="bb-again">${n ? btn('Allumer', { act: 'cdLight', data: { id: c.id }, kind: 'green', size: 'sm', icon: ['ui', 'bougie'] }) : ''}${btn('Recomposer', { act: 'cdLoad', data: { id: c.id }, size: 'sm', icon: ['ui', 'loop'] })}${duo ? btn(`Coffret, +${fmt(duo.bonus)}`, { act: 'cdDuo', data: { id: c.id }, size: 'sm', icon: ['ui', 'senteurs'], title: `Vendre avec ${esc(duo.perfume.name)}` }) : ''}<button class="fav-star${c.fav ? ' on' : ''}" data-act="cdFav" data-id="${c.id}" aria-label="Favori">${c.fav ? '★' : '☆'}</button>${btn('Supprimer', { act: 'cdDel', data: { id: c.id }, kind: 'red', size: 'sm' })}</div></div><div class="card-side">${side}</div></div>`;
        })
        .join('')}</div>${pg.more}${have.length ? hint('Un coffret réunit une bougie et un parfum de la même famille : les deux se vendent 20 % plus cher.') : ''}`;
}

// ---------------- les commandes : un moment à parfumer ----------------
export function candleOrdersHtml() {
    const list = G.candleOrders();
    if (!list.length) return '';
    return `<div class="list">${list
        .map(o => {
            const best = G.candleOrderMatches(o)[0],
                M = G.momentOf(o);
            return `<div class="card brew-order${best ? ' ready' : ''}"><div class="card-art">${art('villager', o.vid)}</div><div class="card-main"><div class="card-title">${VILLAGERS[o.vid].name} ${M.fams.map(famBadge).join(' ')}</div>
                <div class="card-sub">« Il me faudrait ${o.qty > 1 ? `${o.qty} bougies` : 'une bougie'} pour ${M.text}${o.minStars > 1 ? `, d’au moins ${o.minStars} étoiles` : ''}. »</div>
                <div class="card-sub">${best ? `Avec : <b>${esc(best.name)}</b> · ${fmt(G.candleOrderPay(o, best.id))}${COIN()}` : 'Une même bougie doit porter les deux familles.'}</div></div>
                <div class="card-side">${btn('Livrer', { act: 'cdOrder', data: { id: o.id }, kind: 'green', size: 'sm', disabled: !best })}${btn('', { act: 'cdDrop', data: { id: o.id }, icon: ['ui', 'cross'], kind: 'ghost', size: 'sm', title: 'Refuser' })}</div></div>`;
        })
        .join('')}</div>`;
}

// ---------------- les douze ambiances ----------------
export function ambiancesHtml() {
    const C = G.ensureCandles(),
        T = G.ambTier();
    const gift = T && `${fmt(T.coins)}${COIN()}${T.rare ? ` · ${T.rare} objets rares` : ''}${T.ruban ? ` · ${T.ruban}${ico(['ui', 'ribbon'])}` : ''}`;
    return `<div class="card">
        <div class="card-head">${ico(['ui', 'bougie'], 'ico big')}<div class="card-main"><div class="card-title">Les ambiances · ${G.ambCount()} / ${AMBIANCES.length}</div><div class="card-sub">Trois familles dans le bon ordre, de la couche du haut à celle du bas, donnent un effet de plus à toute la bougie.</div></div></div>
        ${T ? `<div class="cp-tier"><span>Prochaine récompense à <b>${T.n}</b> ambiances : ${gift}</span>${btn('Réclamer', { act: 'cdClaim', kind: 'gold', size: 'sm', disabled: !G.ambTierReady() })}</div>` : '<div class="cp-tier"><span>Toutes les ambiances sont trouvées : bravo !</span></div>'}
        <div class="cd-ambs">${AMBIANCES.map(a => {
            const ok = C.amb[a.id];
            const pic = candleSvg({ mould: 'pilier', wax: 'abeille', wick: 'coton', layers: a.fams.map(f => ({ col: ok ? FAMILIES[f].col : '#d8cbb0' })), joints: ['net', 'net'] });
            return `<div class="cd-amb${ok ? ' ok' : ''}"><i>${pic}</i><div><b>${ok ? esc(a.name) : '? ? ?'}</b><small>${ok ? `${a.fams.map(f => FAMILIES[f].name).join(', ')}` : `« ${esc(a.hint)} »`}</small>${ok ? `<small class="cd-amb-fx">${a.fx}</small>` : ''}</div></div>`;
        }).join('')}</div>
    </div>`;
}

// ---------------- choisir la senteur d'une couche ----------------
defineSheet('candlePick', {
    title: 'Choisir une senteur',
    render(o) {
        const all = ALL_NOTE_IDS.map(id => G.layerInfo('n:' + id)).filter(Boolean);
        const perfs = G.myPerfumes()
            .filter(p => G.perfumeStock(p.id) > 0)
            .map(p => G.layerInfo('p:' + p.id));
        const opts = [
            ['stock', 'En stock', all.filter(l => l.have > 0).length],
            ['perf', 'Mes parfums', perfs.length],
            ['all', 'Toutes', all.length],
        ];
        const f = filterOf('candleNote', opts),
            q = queryOf('candleNote');
        const base = f === 'perf' ? perfs : f === 'stock' ? all.filter(l => l.have > 0) : all;
        const fams = [['any', 'Toutes', base.length], ...FAMILY_IDS.map(x => [x, FAMILIES[x].name, base.filter(l => l.fam === x).length])];
        const fam = filterOf('candleFam', fams);
        const list = base
            .filter(l => (fam === 'any' || l.fam === fam) && matchQ(q, l.name, FAMILIES[l.fam].name))
            .sort((a, b) => b.have - a.have || a.name.localeCompare(b.name, 'fr'));
        const cur = G.ensureCandles().draft.layers[+o.k];
        return [
            ['search', listBar('candleNote', { search: 'Chercher une senteur' })],
            ['fam', filterSelect('candleFam', fams, fam, 'Famille')],
            ['chips', filterChips('candleNote', opts, f)],
            fam === 'any' ? ['fx', ''] : ['fx', `<p class="card-sub cd-famfx">${fxLine(fam, 1, 1)}<span>par étoile, le temps de la couche</span></p>`],
            [
                'cells',
                list.length
                    ? `<div class="pick-grid">${list.map(l => `<button class="pick-cell${l.src === cur ? ' locked' : ''}" data-act="cdSet" data-k="${o.k}" data-src="${l.src}">${l.perfume ? ico(['ui', 'perfume'], 'ico big') : ico(['item', l.src.slice(2)], 'ico big')}<b>${esc(l.name)}</b><small>×${l.have} · ${FAMILIES[l.fam].name}</small></button>`).join('')}</div>`
                    : noHit('candleNote', 'Aucune senteur dans ce filtre.'),
            ],
        ];
    },
});

export function setupCandles() {
    actions({
        scentKind: (el, d) => {
            ui.sel.scent = d.v;
        },
        cdPart: (el, d) => G.setCandlePart(d.p, d.v),
        cdCount: (el, d) => G.setCandleCount(+d.n),
        cdPick: (el, d) => openSheet('candlePick', { k: d.k }),
        cdSet: (el, d) => {
            if (G.setCandleLayer(+d.k, d.src)) closeSheet('candlePick');
        },
        cdBest: () => {
            if (G.applyBestCandle()) toast('Voici votre meilleure bougie avec ce stock', ['ui', 'sparkle']);
            else toast(NO_BEST, ['ui', 'bougie']);
        },
        cdStart: el => G.startCandle(el),
        cdPour: (el, d) => {
            const m = state.perfume.candles.moulds[+d.i];
            // verser trop tôt mêle les couleurs : un second appui le confirme
            if (G.pourPhase(m) === 'mix' && !confirmTap('cdPour' + d.i, el, 'Mêler les couleurs ?')) return QUIET;
            G.pourLayer(+d.i, el);
        },
        cdUnmould: (el, d) => G.unmould(+d.i, el),
        cdSell: (el, d) => G.sellCandle(d.id, +d.n, el),
        cdDuo: (el, d) => G.sellDuo(d.id, el),
        cdFav: (el, d) => G.toggleCandleFav(d.id),
        cdDel: (el, d) => {
            if (!confirmTap('cdDel' + d.id, el, 'Touchez encore pour supprimer')) return QUIET;
            G.deleteCandle(d.id);
        },
        cdLoad: (el, d) => {
            if (G.loadCandleDraft(d.id)) ui.sel['it:perfume'] = 'compose';
        },
        cdLight: (el, d) => G.lightCandle(d.id, el),
        cdOrder: (el, d) => G.deliverCandleOrder(d.id, el),
        cdDrop: (el, d) => G.dismissCandleOrder(d.id),
        cdClaim: el => G.claimAmbTier(el),
    });
}
