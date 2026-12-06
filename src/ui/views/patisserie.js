// 1.200 : Interface de La Haute Pâtisserie (6e atelier de Atelier | Créations, niv. 42)
// Studio 7 couches avec double vue Vitrine / En coupe, Vitrines de dressage, Vitrine du Salon,
// Commandes de Cérémonie, Livre de recettes et Carnet des 18 Grands Classiques.
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import { QUALITY } from '../../data/farm.js';
import {
    PAT_LVL,
    PAT_SHAPES,
    PAT_BASES,
    PAT_CREAMS,
    PAT_INSERTS,
    PAT_GLAZE_STYLES,
    PAT_GLAZE_COLORS,
    PAT_DECORS,
    PAT_STANDS,
    PAT_CLASSICS,
    PAT_BOOK_TIERS,
} from '../../data/patisserie.js';
import { patisserieSvg } from '../../art/patisserie.js';
import * as G from '../../systems/index.js';
import { blocks, actions, esc } from '../dom.js';
import { ico, artImg, qStar } from '../icons.js';
import { btn, bar, timer, section, empty } from '../kit.js';
import { defineLive, ui } from '../app.js';
import { innerTabs } from '../innertabs.js';

const COIN = () => ico(['ui', 'coin']);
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

function costRowHtml(cost) {
    return `<div class="pat-cost-row">${Object.entries(cost || {})
        .map(([id, n]) => {
            const have = state.inventory[id] || 0;
            const name = ITEMS[id] ? ITEMS[id].name : id;
            return `<span class="pat-cost-pill${have >= n ? ' ok' : ' miss'}">${ico(['item', id])}${name} ${have}/${n}</span>`;
        })
        .join('')}</div>`;
}

function studioHtml() {
    const P = G.ensurePatisserie();
    const d = P.draft;
    const pv = G.previewPat(d);
    const cut = !!ui.sel.patCut;
    const sub = ui.sel.patSub || 'layers';
    const freeSlot = P.slots.findIndex(s => !s);

    const headCard = `<div class="card pat-studio-card">
        <div class="pat-studio-top">
            <div class="pat-stage-wrap">
                <div class="pat-stage" id="pat-live-svg">${patisserieSvg(pv, 'xl', { cut })}</div>
                <div class="pat-view-toggle">
                    <button class="pick-chip sm${!cut ? ' on' : ''}" data-act="patCut" data-v="0">Vitrine</button>
                    <button class="pick-chip sm${cut ? ' on' : ''}" data-act="patCut" data-v="1">En coupe</button>
                </div>
            </div>
            <div class="pat-studio-info">
                <div class="pat-studio-title" id="pat-live-title">${esc(pv.name)}</div>
                <div class="pat-studio-sub">${pv.batch} part${pv.batch > 1 ? 's' : ''} · ${formatDuration(pv.timeSec)}</div>
                <div class="pat-studio-price">${fmt(pv.unitPrice)}${COIN()} <small>/ u. · Équilibre ${pv.balance} %</small></div>
                ${axesBarsHtml(pv.axes)}
                <div class="pat-badges">
                    ${pv.classic ? `<span class="pat-tag gold">Grand Classique : ${esc(pv.classic.name)} (+30 %)</span>` : ''}
                    ${pv.inserts.length === 2 ? '<span class="pat-tag ok">Double insert (+12 %)</span>' : ''}
                </div>
            </div>
        </div>
        ${costRowHtml(pv.cost)}
        <div class="pat-studio-actions">
            ${btn('Meilleure', { act: 'patBest', size: 'sm', kind: 'ghost' })}
            ${btn('Sauvegarder', { act: 'patSave', size: 'sm', kind: 'ghost' })}
            ${btn(freeSlot >= 0 ? `Dresser (Vitrine ${freeSlot + 1})` : 'Vitrines pleines', { act: 'patStart', kind: pv.canCraft && freeSlot >= 0 ? 'green' : '', size: 'sm', disabled: !pv.canCraft || freeSlot < 0 })}
        </div>
    </div>`;

    const subBar = `<div class="pat-subtabs">
        <button class="pick-chip${sub === 'layers' ? ' on' : ''}" data-act="patSub" data-v="layers">1. Strates</button>
        <button class="pick-chip${sub === 'glaze' ? ' on' : ''}" data-act="patSub" data-v="glaze">2. Glaçage</button>
        <button class="pick-chip${sub === 'finish' ? ' on' : ''}" data-act="patSub" data-v="finish">3. Finition</button>
    </div>`;

    let panelHtml = '';
    if (sub === 'layers') {
        const shapeChips = PAT_SHAPES.map(sh => {
            const ok = G.patShapeUnlocked(sh.id);
            return `<button class="pick-chip sm${d.shape === sh.id ? ' on' : ''}${ok ? '' : ' locked'}" data-act="patSet" data-k="shape" data-v="${sh.id}"${ok ? '' : ' disabled'}>${sh.short}${ok ? '' : ` (N.${sh.lvl})`}</button>`;
        }).join('');
        const baseChips = PAT_BASES.map(b => {
            const have = state.inventory[b.id] || 0;
            return `<button class="pick-chip sm${d.base === b.id ? ' on' : ''}${have < 2 ? ' dim' : ''}" data-act="patSet" data-k="base" data-v="${b.id}"><i class="pat-swatch" style="background:${b.col}"></i>${b.short} (${have})</button>`;
        }).join('');
        const creamChips = PAT_CREAMS.map(c => {
            const have = state.inventory[c.id] || 0;
            return `<button class="pick-chip sm${d.cream === c.id ? ' on' : ''}${have < 2 ? ' dim' : ''}" data-act="patSet" data-k="cream" data-v="${c.id}"><i class="pat-swatch" style="background:${c.col}"></i>${c.short} (${have})</button>`;
        }).join('');
        const insChips = PAT_INSERTS.map(ins => {
            const idx = d.inserts.indexOf(ins.id);
            const have = state.inventory[ins.id] || 0;
            return `<button class="pick-chip sm${idx >= 0 ? ' on' : ''}${have < 2 ? ' dim' : ''}" data-act="patIns" data-v="${ins.id}"><i class="pat-swatch" style="background:${ins.col}"></i>${ins.short}${idx >= 0 ? ` #${idx + 1}` : ''} (${have})</button>`;
        }).join('');
        panelHtml = `<div class="card pat-panel">
            <div class="pat-field"><span>Architecture</span><div class="pat-chips">${shapeChips}</div></div>
            <div class="pat-field"><span>Base / Biscuit (×2)</span><div class="pat-chips">${baseChips}</div></div>
            <div class="pat-field"><span>Crème / Mousse (×2)</span><div class="pat-chips">${creamChips}</div></div>
            <div class="pat-field"><span>Inserts empilables (0 à 2 couches · visibles en coupe)</span><div class="pat-chips">${insChips}</div></div>
        </div>`;
    } else if (sub === 'glaze') {
        const styleChips = PAT_GLAZE_STYLES.map(
            s => `<button class="pick-chip sm${d.glazeStyle === s.id ? ' on' : ''}" data-act="patSet" data-k="glazeStyle" data-v="${s.id}">${s.short}</button>`,
        ).join('');
        const colChips = PAT_GLAZE_COLORS.map(
            c => `<button class="pick-chip sm${d.glazeCol === c.id ? ' on' : ''}" data-act="patSet" data-k="glazeCol" data-v="${c.id}"><i class="pat-swatch" style="background:${c.fill}"></i>${c.name}</button>`,
        ).join('');
        const decChips = PAT_DECORS.map(dc => {
            const on = d.decors.includes(dc.id);
            const have = dc.item ? state.inventory[dc.item] || 0 : 99;
            return `<button class="pick-chip sm${on ? ' on' : ''}${have < 1 ? ' dim' : ''}" data-act="patDec" data-v="${dc.id}">${dc.short}${dc.item ? ` (${have})` : ''}</button>`;
        }).join('');
        panelHtml = `<div class="card pat-panel">
            <div class="pat-field"><span>Style de glaçage</span><div class="pat-chips">${styleChips}</div></div>
            <div class="pat-field"><span>Teinte de glaçage</span><div class="pat-chips">${colChips}</div></div>
            <div class="pat-field"><span>Décors du dessus (0 à 2)</span><div class="pat-chips">${decChips}</div></div>
        </div>`;
    } else {
        const standChips = PAT_STANDS.map(
            st => `<button class="pick-chip sm${d.stand === st.id ? ' on' : ''}" data-act="patSet" data-k="stand" data-v="${st.id}">${st.short}</button>`,
        ).join('');
        panelHtml = `<div class="card pat-panel">
            <div class="pat-field"><span>Présentoir de vitrine</span><div class="pat-chips">${standChips}</div></div>
            <label class="pat-field"><span>Nom de votre création</span>
                <div class="pat-inrow">
                    <input type="text" class="pat-input" id="pat-name-in" maxlength="28" value="${esc(d.name || '')}" placeholder="Ex. L’Étoile de la Vallée">
                    ${btn('Auto', { act: 'patClearName', size: 'sm', kind: 'ghost' })}
                </div>
            </label>
        </div>`;
    }

    const slotsHtml = P.slots
        .map((s, i) => {
            if (!s) {
                return `<div class="card pat-slot empty">
                    <div class="card-main"><b>Vitrine ${i + 1} · Libre</b><small>Composez votre entremets et lancez le dressage.</small></div>
                    ${btn('Dresser', { act: 'patStart', data: { i }, kind: pv.canCraft ? 'green' : '', size: 'sm', disabled: !pv.canCraft })}
                </div>`;
            }
            const c = G.patOf(s.cid);
            const done = now() >= s.endAt;
            return `<div class="card pat-slot${done ? ' ready' : ''}">
                <div class="pat-slot-art">${c ? patisserieSvg(c, 'sm') : ico(['ui', 'patisserie'])}</div>
                <div class="card-main">
                    <div class="card-title">${esc(c ? c.name : 'Pâtisserie')} <small>×${c ? c.batch : 3}${s.q ? ` ${qStar(s.q)}` : ''}</small></div>
                    ${done ? '<div class="card-sub">Prête à exposer ou vendre !</div>' : `<div class="cs-timer">${bar(G.patSlotPct(i), '', `patSlot:${i}`)}${timer(s.endAt)}</div>`}
                </div>
                <div class="pat-slot-acts">
                    ${!done && !s.cared ? btn('Glacer', { act: 'patCare', data: { i }, kind: 'gold', size: 'sm', title: '−15 % temps, +25 % valeur, +1 qualité' }) : ''}
                    ${btn(s.loop ? 'Boucle ON' : 'Boucle', { act: 'patLoop', data: { i }, kind: s.loop ? 'blue' : 'ghost', size: 'sm' })}
                    ${done ? btn('Récolter', { act: 'patCollect', data: { i }, kind: 'green', size: 'sm' }) : ''}
                </div>
            </div>`;
        })
        .join('');

    return `${headCard}${subBar}${panelHtml}${section(`Vitrines de dressage (${P.slots.length})`)}<div class="list">${slotsHtml}</div>`;
}

function stockHtml() {
    const P = G.ensurePatisserie();
    const stocked = G.myPatisseries()
        .filter(c => G.patStock(c.id) > 0)
        .sort((a, b) => G.patPrice(b.id) - G.patPrice(a.id));

    // Vitrine du Salon (3 emplacements)
    const bonusPct = Math.round((G.salonPatBonus() - 1) * 100);
    const showcaseSlots = P.salonShowcase
        .map((cid, idx) => {
            const c = cid && G.patOf(cid) && G.patStock(cid) > 0 ? G.patOf(cid) : null;
            return `<div class="pat-show-slot${c ? ' on' : ''}">
                ${c ? `${patisserieSvg(c, 'sm')}<b>${esc(c.name)}</b><button class="pat-show-rm" data-act="patShowClear" data-i="${idx}" title="Retirer">×</button>` : `<small>Emplacement ${idx + 1}</small><span>Vide</span>`}
            </div>`;
        })
        .join('');
    const showcaseCard = `<div class="card pat-show-card">
        <div class="card-title">Vitrine du Salon ${bonusPct ? `<span class="pat-tag ok">+${bonusPct} % Pauses gourmandes</span>` : ''}</div>
        <div class="card-sub">Exposez jusqu’à 3 créations en stock dans la vitrine du Salon pour augmenter les gains et pourboires de chaque Pause gourmande.</div>
        <div class="pat-show-grid">${showcaseSlots}</div>
    </div>`;

    const listHtml = stocked.length
        ? `<div class="list">${stocked
              .map(c => {
                  const n = G.patStock(c.id);
                  const pr = G.patPrice(c.id);
                  const q = G.patQual(c.id);
                  const inSalon = P.salonShowcase.includes(c.id);
                  const freeShow = P.salonShowcase.findIndex(x => !x || !G.patStock(x));
                  return `<div class="card pat-stock-row">
                      <div class="pat-stock-art">${patisserieSvg(c, 'sm')}</div>
                      <div class="card-main">
                          <div class="card-title">${esc(c.name)} <small>×${n}${q ? ` ${qStar(q)}` : ''}</small></div>
                          <div class="card-sub">${fmt(pr)}${COIN()}/u. · Équilibre ${c.balance} %${q ? ` · ${QUALITY[q].name}` : ''}</div>
                      </div>
                      <div class="pat-slot-acts">
                          ${btn(`Vendre ${fmt(pr)}${COIN()}`, { act: 'patSell', data: { id: c.id, n: 1 }, kind: 'gold', size: 'sm' })}
                          ${n > 1 ? btn(`Tout (×${n})`, { act: 'patSell', data: { id: c.id, n }, size: 'sm' }) : ''}
                          ${!inSalon && freeShow >= 0 ? btn('Salon', { act: 'patShowAdd', data: { i: freeShow, id: c.id }, kind: 'green', size: 'sm' }) : ''}
                          ${btn('Recharger', { act: 'patLoad', data: { id: c.id }, size: 'sm', kind: 'ghost' })}
                      </div>
                  </div>`;
              })
              .join('')}</div>`
        : empty('Aucune pâtisserie en stock : lancez votre premier entremets dans l’onglet Atelier.');

    const savedHtml = P.saved.length
        ? `<div class="pat-saved-grid">${P.saved
              .map(
                  r => `<div class="pat-saved-card">
                      ${patisserieSvg(r, 'sm')}
                      <b>${esc(r.name)}</b>
                      <div class="pat-saved-acts">
                          ${btn('Charger', { act: 'patLoadSaved', data: { rid: r.rid }, size: 'sm', kind: 'green' })}
                          <button class="btn sm ghost" data-act="patDelSaved" data-rid="${r.rid}" title="Supprimer">×</button>
                      </div>
                  </div>`,
              )
              .join('')}</div>`
        : empty('Utilisez « Sauvegarder » dans le Studio pour garder vos meilleures créations dans votre livre de recettes.');

    return `${showcaseCard}${section(`En vitrine (${stocked.reduce((s, c) => s + G.patStock(c.id), 0)})`)}${listHtml}${section(`Livre de recettes (${P.saved.length}/24)`)}${savedHtml}`;
}

function ordersHtml() {
    const P = G.ensurePatisserie();
    const stocked = G.myPatisseries().filter(c => G.patStock(c.id) > 0);
    if (!P.orders.length) return empty('Aucune commande de cérémonie en attente pour le moment.');
    return `<div class="list">${P.orders
        .map(o => {
            const v = VILLAGERS[o.vid];
            const match = stocked.find(c => G.patStock(c.id) >= o.qty && G.patMatchesOrder(c, o));
            const draftChk = G.patOrderChecklist(P.draft, o);
            const chips = draftChk
                .map(r => `<span class="pat-tag${r.ok ? ' ok' : ''}">${r.ok ? 'OK · ' : ''}${esc(r.text)}</span>`)
                .join('');
            return `<div class="card pat-order${match ? ' ready' : ''}">
                <div class="card-head">
                    <div class="avatar sm">${artImg('villager', o.vid)}</div>
                    <div class="card-main">
                        <div class="card-title">${esc(o.title)} <small>· ${v ? v.name : 'Villageois'} · ×${o.qty}</small></div>
                        <div class="pat-badges">${chips}</div>
                        <div class="card-sub">${match ? `Prêt avec « ${esc(match.name)} » · ${fmt(Math.round(G.patPrice(match.id) * o.qty * (o.mult || 1.9)))}${COIN()} + ${o.renom || 1} Renom` : 'Configurez le Studio selon ces critères puis dressez la commande.'}</div>
                    </div>
                </div>
                <div class="pat-order-foot">
                    ${btn('Préparer dans le Studio', { act: 'patApplyOrder', data: { oid: o.id }, size: 'sm', kind: 'ghost' })}
                    ${btn('Livrer', { act: 'patDeliver', data: { oid: o.id, cid: match ? match.id : '' }, kind: match ? 'green' : '', size: 'sm', disabled: !match })}
                </div>
            </div>`;
        })
        .join('')}</div>`;
}

function bookHtml() {
    const P = G.ensurePatisserie();
    const n = G.patBookCount();
    const tiers = `<div class="pat-tiers">${PAT_BOOK_TIERS.map(t => {
        const done = !!(P.claimed && P.claimed[t.n]);
        const ready = !done && n >= t.n;
        return done
            ? `<span class="pat-tier done">${ico(['ui', 'check'])} ${t.n}</span>`
            : ready
              ? btn(`${t.n} · ${t.rubans ? `+${t.rubans} Ruban` : fmt(t.coins)}`, { act: 'patClaimTier', data: { n: t.n }, kind: 'gold', size: 'sm' })
              : `<span class="pat-tier">${t.n}</span>`;
    }).join('')}</div>`;
    const grid = `<div class="pat-classics">${PAT_CLASSICS.map(cl => {
        const got = !!(P.book && P.book[cl.id]);
        return `<div class="pat-classic${got ? ' got' : ''}">
            <b>${got ? esc(cl.name) : 'Classique inconnu'}</b>
            <small>${got ? 'Découvert (+30 %)' : esc(cl.hint)}</small>
        </div>`;
    }).join('')}</div>`;
    return `<div class="card">
        <div class="card-title">Carnet des 18 Grands Classiques (${n}/18)</div>
        ${bar(n / 18)}
        ${tiers}
        ${grid}
    </div>`;
}

export function renderPatisserie(el) {
    if (!G.patisserieOpen()) {
        return blocks(el, [['lock', empty(`La Haute Pâtisserie s’ouvre au niveau ${PAT_LVL} : créez des entremets, tartes et pièces montées sur mesure avec vue en coupe.`)]]);
    }
    const P = G.ensurePatisserie();
    const tNow = now();
    const readySlots = P.slots.filter(s => s && !s.loop && tNow >= s.endAt).length;
    const readyOrders = P.orders.filter(o => G.myPatisseries().some(c => G.patStock(c.id) >= o.qty && G.patMatchesOrder(c, o))).length;
    const T = innerTabs(
        'patisserie',
        [
            ['studio', 'Atelier', null, readySlots],
            ['stock', 'Vitrine', null, 0],
            ['orders', 'Cérémonies', null, readyOrders],
            ['book', 'Carnet', null, G.patBookClaimable()],
        ],
        'studio',
    );
    const cur = T.cur;
    blocks(el, [
        ['tabs', T.html],
        ['body', cur === 'studio' ? studioHtml() : cur === 'stock' ? stockHtml() : cur === 'orders' ? ordersHtml() : bookHtml()],
    ]);
}

function syncPatNameLive() {
    const titleEl = document.getElementById('pat-live-title');
    if (!titleEl) return;
    const pv = G.previewPat();
    titleEl.textContent = pv.name;
}

export function setupPatisserie() {
    document.addEventListener('input', e => {
        if (e.target && e.target.id === 'pat-name-in') {
            G.setPatDraft({ name: e.target.value });
            syncPatNameLive();
        }
    });
    actions({
        patSub: (el, d) => (ui.sel.patSub = d.v),
        patCut: (el, d) => (ui.sel.patCut = d.v === '1'),
        patSet: (el, d) => G.setPatDraft({ [d.k]: d.v }),
        patIns: (el, d) => G.togglePatInsert(d.v),
        patDec: (el, d) => G.togglePatDecor(d.v),
        patClearName: () => G.setPatDraft({ name: '' }),
        patBest: () => G.bestPatDraft(),
        patSave: () => G.saveCurrentPatRecipe(),
        patStart: (el, d) => G.startPatSlot(d.i !== undefined ? +d.i : -1, el),
        patCare: (el, d) => G.carePatSlot(+d.i, el),
        patLoop: (el, d) => G.togglePatLoop(+d.i),
        patCollect: (el, d) => G.collectPatSlot(+d.i, el),
        patSell: (el, d) => G.sellPat(d.id, +(d.n || 1), el),
        patLoad: (el, d) => {
            G.loadPatIntoDraft(d.id);
            ui.sel['it:patisserie'] = 'studio';
            ui.sel.patSub = 'layers';
        },
        patLoadSaved: (el, d) => {
            G.loadSavedPatRecipe(d.rid);
            ui.sel['it:patisserie'] = 'studio';
        },
        patDelSaved: (el, d) => G.deleteSavedPatRecipe(d.rid),
        patShowAdd: (el, d) => G.setSalonPatSlot(+d.i, d.id),
        patShowClear: (el, d) => G.setSalonPatSlot(+d.i, null),
        patApplyOrder: (el, d) => {
            const P = G.ensurePatisserie();
            const o = P.orders.find(x => x.id === d.oid);
            if (!o) return;
            const patch = {};
            const ins = [...(P.draft.inserts || [])];
            for (const r of o.reqs || []) {
                if (r.kind === 'shape') patch.shape = r.val;
                else if (r.kind === 'glazeCol') patch.glazeCol = r.val;
                else if (r.kind === 'glazeStyle') patch.glazeStyle = r.val;
                else if (r.kind === 'insert' && !ins.includes(r.val)) {
                    if (ins.length >= 2) ins.shift();
                    ins.push(r.val);
                    patch.inserts = ins;
                }
            }
            G.setPatDraft(patch);
            ui.sel['it:patisserie'] = 'studio';
            ui.sel.patSub = 'layers';
        },
        patDeliver: (el, d) => G.deliverPatOrder(d.oid, d.cid, el),
        patClaimTier: (el, d) => G.claimPatBookTier(+d.n, el),
    });
}
