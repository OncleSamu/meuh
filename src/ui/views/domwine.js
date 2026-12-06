// 1.200 : Interface du Grand Domaine Viticole (Vignoble, Chai & Studio Bouteille, Caveau & Prestige)
// Intégrée dans la feuille « Le domaine » (Village & raccourci depuis Atelier | Cave).
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import { QUALITY } from '../../data/farm.js';
import {
    DOMWINE_LVL,
    VINE_TERROIRS,
    VINE_TERROIR_BY_ID,
    HARVEST_STAGES,
    HARVEST_STAGE_BY_ID,
    WINE_FAMILIES,
    WINE_TOUCHES,
    WINE_METHODS,
    WINE_VESSELS,
    WINE_TOASTS,
    BOTTLE_SHAPES,
    BOTTLE_GLASSES,
    BOTTLE_SEALS,
    LABEL_SHAPES,
    LABEL_PAPERS,
    LABEL_CRESTS,
    YEAR_FORMATS,
    DOMWINE_CLASSICS,
    DOMWINE_BOOK_TIERS,
} from '../../data/domwine.js';
import { domWineSvg, vignobleScene, formatWineYear } from '../../art/domwine.js';
import * as G from '../../systems/index.js';
import { actions, esc } from '../dom.js';
import { ico, artImg, qStar } from '../icons.js';
import { btn, bar, timer, section, empty, hint } from '../kit.js';
import { defineLive, ui } from '../app.js';
import { openSheet } from '../sheets.js';
import { chateauCard } from './chateau.js';

const COIN = () => ico(['ui', 'coin']);
const AXES_META = [
    ['body', 'Corps'],
    ['fruit', 'Fruit'],
    ['fresh', 'Fraîcheur'],
    ['oak', 'Boisé'],
];

defineLive('dwVat', i => G.domWineVatPct(+i));

function axesBarsHtml(axes) {
    return `<div class="dw-axes">${AXES_META.map(([k, lbl]) => {
        const v = (axes && axes[k]) || 1;
        return `<div class="dw-axis"><span>${lbl}</span><div class="dw-axis-bar"><i style="width:${(v / 5) * 100}%"></i></div><b>${v}/5</b></div>`;
    }).join('')}</div>`;
}

// ---------------- Onglet 1 : Le Vignoble ----------------
export function domWineVignobleHtml() {
    if (!G.domWineOpen()) {
        return empty(`Le Grand Domaine Viticole s’ouvre au niveau ${DOMWINE_LVL} : plantez jusqu’à 5 terroirs, vendangez au stade idéal et assemblez vos propres grands crus.`);
    }
    const D = G.ensureDomWine();
    const wx = G.vintageWeather();
    const seasonId = (G.season && G.season().id) || 'printemps';
    const readyCount = VINE_TERROIRS.filter(tr => G.vinePlotStage(tr.id)).length;
    const totalGrapes = Object.values(D.grapes || {}).reduce((a, b) => a + (b || 0), 0);

    const plotsHtml = VINE_TERROIRS.map(tr => {
        const pl = D.plots[tr.id] || { unlocked: false, harvests: 0 };
        if (!pl.unlocked) {
            const can = G.canBuyVinePlot(tr.id);
            const matsTxt = tr.mats
                ? Object.entries(tr.mats)
                      .map(([k, n]) => `${n} ${ITEMS[k] ? ITEMS[k].name.toLowerCase() : k}`)
                      .join(', ')
                : '';
            const lvlLock = state.level < tr.lvl;
            return `<div class="card dw-plot locked">
                <div class="card-head">
                    <span class="dw-dot" style="background:${tr.grapeCol}"></span>
                    <div class="card-main">
                        <div class="card-title">${tr.name} <small>· Niv. ${tr.lvl}</small></div>
                        <div class="card-sub">${tr.desc}</div>
                    </div>
                </div>
                <div class="dw-plot-foot">
                    <small>${fmt(tr.cost)}${COIN()}${matsTxt ? ` · ${matsTxt}` : ''}${lvlLock ? ` · requis niv. ${tr.lvl}` : ''}</small>
                    ${btn('Planter', { act: 'dwBuyPlot', data: { id: tr.id }, kind: can ? 'green' : '', size: 'sm', disabled: !can })}
                </div>
            </div>`;
        }
        const pct = G.vinePlotPct(tr.id);
        const stage = G.vinePlotStage(tr.id);
        const age = G.vineAgeOf(pl.harvests || 0);
        const leftSec = G.vinePlotLeftSec(tr.id);
        const stock = D.grapes[tr.id] || 0;
        const barPct = Math.min(1, pct / 1.5);
        const stageLabel = stage ? HARVEST_STAGE_BY_ID[stage].short : 'En maturation';
        return `<div class="card dw-plot${stage ? ' ready' : ''}">
            <div class="card-head">
                <span class="dw-dot" style="background:${tr.grapeCol}"></span>
                <div class="card-main">
                    <div class="card-title">${tr.name} <span class="dw-age-chip">${age.name}</span></div>
                    <div class="card-sub">${tr.grapeName} · en stock : <b>${stock}</b> · ${pl.harvests || 0} vendange${(pl.harvests || 0) > 1 ? 's' : ''} (×${String(age.mult).replace('.', ',')})</div>
                </div>
            </div>
            <div class="dw-vine-bar-wrap">
                <div class="dw-vine-bar">
                    <i style="width:${Math.round(barPct * 100)}%;background:${tr.grapeCol}"></i>
                    <span class="dw-mark" style="left:43%" title="Vendange précoce (65 %)"></span>
                    <span class="dw-mark m2" style="left:67%" title="Maturité optimale (100 %)"></span>
                    <span class="dw-mark m3" style="left:100%" title="Vendanges tardives (150 %)"></span>
                </div>
                <div class="dw-vine-meta">
                    <span><b>${stageLabel}</b>${leftSec > 0 ? ` · palier suivant dans ${formatDuration(leftSec)}` : ' · concentration maximale'}</span>
                    ${btn(stage ? `Vendanger (${stageLabel})` : 'Pas prêt', { act: 'dwHarvest', data: { id: tr.id }, kind: stage === 'tardive' ? 'gold' : stage ? 'green' : '', size: 'sm', disabled: !stage })}
                </div>
            </div>
        </div>`;
    }).join('');

    return `<div class="dw-vignoble">
        <div class="dw-scene-box">${vignobleScene(D.plots, seasonId)}</div>
        <div class="card dw-wx-card">
            <div class="card-head">
                ${ico(['ui', 'domWine'], 'ico big')}
                <div class="card-main">
                    <div class="card-title">Millésime · ${wx.name}</div>
                    <div class="card-sub">${wx.desc} · ${totalGrapes} raisin${totalGrapes > 1 ? 's' : ''} de terroir au chai</div>
                </div>
                ${readyCount ? btn(`Tout vendanger (${readyCount})`, { act: 'dwHarvestAll', kind: 'gold', size: 'sm' }) : ''}
            </div>
        </div>
        ${hint('Laissez vos vignes mûrir au-delà de 100 % pour des Vendanges tardives ultra-concentrées, ou récoltez dès 65 % pour un vin vif et tendu. Chaque vendange fait vieillir vos ceps jusqu’aux Vignes centenaires.')}
        <div class="list">${plotsHtml}</div>
    </div>`;
}

// ---------------- Onglet 2 : Le Chai & Studio Bouteille ----------------
function costSummaryHtml(cost) {
    const D = G.ensureDomWine();
    const parts = [];
    for (const [tid, n] of Object.entries(cost.grapes || {})) {
        const tr = VINE_TERROIR_BY_ID[tid];
        const have = D.grapes[tid] || 0;
        parts.push(`<span class="dw-cost-pill${have >= n ? ' ok' : ' miss'}">${tr ? tr.short : tid} ${have}/${n}</span>`);
    }
    for (const [id, n] of Object.entries(cost.items || {})) {
        const have = state.inventory[id] || 0;
        parts.push(`<span class="dw-cost-pill${have >= n ? ' ok' : ' miss'}">${ico(['item', id])}${ITEMS[id] ? ITEMS[id].name : id} ${have}/${n}</span>`);
    }
    for (const [vid, n] of Object.entries(cost.vars || {})) {
        const have = (state.genetics && state.genetics.stock && state.genetics.stock[vid]) || 0;
        parts.push(`<span class="dw-cost-pill${have >= n ? ' ok' : ' miss'}">Cépage labo ${have}/${n}</span>`);
    }
    return `<div class="dw-cost-row">${parts.join('')}</div>`;
}

export function domWineChaiHtml() {
    if (!G.domWineOpen()) {
        return empty(`Le Chai du Domaine s’ouvre au niveau ${DOMWINE_LVL}.`);
    }
    const D = G.ensureDomWine();
    const d = D.draft;
    const pv = G.previewDomWine(d);
    const sources = G.domWineSources();
    const usesWood = ['oak', 'acacia', 'foudre'].includes(d.vessel);
    const freeVat = D.vats.findIndex(v => !v);
    const sub = ui.sel.dwSub || 'blend';

    const studioHead = `<div class="card dw-studio-card">
        <div class="dw-studio-top">
            <div class="dw-stage" id="dw-live-bottle">${domWineSvg(pv, 'xl')}</div>
            <div class="dw-studio-info">
                <div class="dw-studio-title">${esc(pv.name)}</div>
                <div class="dw-studio-yr">${esc(formatWineYear(pv))} · ${pv.batch} bout. · ${formatDuration(pv.timeSec)}</div>
                <div class="dw-studio-price">${fmt(pv.unitPrice)}${COIN()} <small>/ bout. · Harmonie ${pv.harmony} %</small></div>
                ${axesBarsHtml(pv.axes)}
                <div class="dw-badges">
                    ${pv.classic ? `<span class="dw-tag gold">Grand Cru : ${esc(pv.classic.name)} (+30 %)</span>` : ''}
                    ${pv.crossBlend ? '<span class="dw-tag ok">Assemblage multi-terroirs (+18 %)</span>' : ''}
                    ${pv.wxFav ? `<span class="dw-tag ok">Millésime favorable (×${String(pv.wx.mult).replace('.', ',')})</span>` : ''}
                </div>
            </div>
        </div>
        ${costSummaryHtml(pv.cost)}
        <div class="dw-studio-actions">
            ${btn('Meilleur assemblage', { act: 'dwBest', size: 'sm', kind: 'ghost' })}
            ${btn(freeVat >= 0 ? `Mettre en élevage (Cuve ${freeVat + 1})` : 'Cuves pleines', { act: 'dwStart', kind: pv.canCraft && freeVat >= 0 ? 'green' : '', size: 'sm', disabled: !pv.canCraft || freeVat < 0 })}
        </div>
    </div>`;

    // Sous-onglets compacts du studio pour éviter un mur de choix
    const subTabs = `<div class="dw-subtabs">
        <button class="pick-chip${sub === 'blend' ? ' on' : ''}" data-act="dwSub" data-v="blend">1. Assemblage</button>
        <button class="pick-chip${sub === 'cellar' ? ' on' : ''}" data-act="dwSub" data-v="cellar">2. Élevage</button>
        <button class="pick-chip${sub === 'label' ? ' on' : ''}" data-act="dwSub" data-v="label">3. Étiquette</button>
    </div>`;

    let panelHtml = '';
    if (sub === 'blend') {
        const famRow = `<div class="dw-chips">${WINE_FAMILIES.map(f => `<button class="pick-chip sm${d.family === f.id ? ' on' : ''}" data-act="dwSet" data-k="family" data-v="${f.id}">${f.short}</button>`).join('')}</div>`;
        const blendRows = d.blend
            .map((b, idx) => {
                const info = sources.find(s => s.src === b.src) || { name: b.src, have: 0, col: '#7a2540' };
                return `<div class="dw-blend-row">
                    <span class="dw-dot sm" style="background:${info.col}"></span>
                    <div class="dw-blend-name"><b>${esc(info.name)}</b><small>Stock : ${info.have}</small></div>
                    <div class="dw-blend-ctrl">
                        ${d.blend.length > 1 ? `<button class="btn sm" data-act="dwPct" data-i="${idx}" data-d="-10">−</button>` : ''}
                        <span class="dw-pct">${b.pct} %</span>
                        ${d.blend.length > 1 ? `<button class="btn sm" data-act="dwPct" data-i="${idx}" data-d="10">+</button>` : ''}
                        ${d.blend.length > 1 ? `<button class="btn sm ghost" data-act="dwRemBlend" data-i="${idx}" title="Retirer">×</button>` : ''}
                    </div>
                </div>`;
            })
            .join('');
        const usedSrcs = new Set(d.blend.map(b => b.src));
        const addBtns =
            d.blend.length < 3
                ? `<div class="dw-chips">${sources
                      .filter(s => !usedSrcs.has(s.src))
                      .map(s => `<button class="pick-chip sm" data-act="dwAddBlend" data-v="${esc(s.src)}">+ ${esc(s.name)} (${s.have})</button>`)
                      .join('')}</div>`
                : '';
        const harvRow = `<div class="dw-chips">${HARVEST_STAGES.map(h => `<button class="pick-chip sm${d.harvest === h.id ? ' on' : ''}" data-act="dwSet" data-k="harvest" data-v="${h.id}">${h.short}</button>`).join('')}</div>`;
        const touchRow = `<div class="dw-chips">
            <button class="pick-chip sm${!d.touch ? ' on' : ''}" data-act="dwSet" data-k="touch" data-v="">Aucune</button>
            ${WINE_TOUCHES.map(t => {
                const have = state.inventory[t.id] || 0;
                return `<button class="pick-chip sm${d.touch === t.id ? ' on' : ''}${have < 2 ? ' dim' : ''}" data-act="dwSet" data-k="touch" data-v="${t.id}">${ico(['item', t.id])}${t.name} (${have})</button>`;
            }).join('')}
        </div>`;
        panelHtml = `<div class="card dw-panel">
            <div class="dw-field"><span>Famille de vin</span>${famRow}</div>
            <div class="dw-field"><span>Assemblage (${d.blend.length}/3 cépages · 100 %)</span>${blendRows}${addBtns}</div>
            <div class="dw-field"><span>Profil de vendange</span>${harvRow}</div>
            <div class="dw-field"><span>Touche de terroir (optionnelle · ×2)</span>${touchRow}</div>
        </div>`;
    } else if (sub === 'cellar') {
        const methRow = `<div class="dw-chips">${WINE_METHODS.map(m => `<button class="pick-chip sm${d.method === m.id ? ' on' : ''}" data-act="dwSet" data-k="method" data-v="${m.id}">${m.name}</button>`).join('')}</div>`;
        const vesRow = `<div class="dw-chips">${WINE_VESSELS.map(v => {
            const ok = G.domWineVesselUnlocked(v.id);
            return `<button class="pick-chip sm${d.vessel === v.id ? ' on' : ''}${ok ? '' : ' locked'}" data-act="dwSet" data-k="vessel" data-v="${v.id}"${ok ? '' : ' disabled'}>${v.name}${ok ? '' : ` (Tonnellerie ${v.needWork})`}</button>`;
        }).join('')}</div>`;
        const toastRow = usesWood
            ? `<div class="dw-field"><span>Chauffe du bois</span><div class="dw-chips">${WINE_TOASTS.map(t => `<button class="pick-chip sm${d.toast === t.id ? ' on' : ''}" data-act="dwSet" data-k="toast" data-v="${t.id}">${t.name}</button>`).join('')}</div></div>`
            : '';
        panelHtml = `<div class="card dw-panel">
            <div class="dw-field"><span>Méthode de vinification</span>${methRow}</div>
            <div class="dw-field"><span>Contenant d’élevage</span>${vesRow}</div>
            ${toastRow}
        </div>`;
    } else {
        const chipPick = (k, list, cur) =>
            `<div class="dw-chips">${list.map(x => `<button class="pick-chip sm${cur === x.id ? ' on' : ''}" data-act="dwSet" data-k="${k}" data-v="${x.id}">${x.name}${x.id === 'magnum' ? ' (×2,25)' : ''}</button>`).join('')}</div>`;
        panelHtml = `<div class="card dw-panel">
            <label class="dw-field"><span>Nom de la cuvée sur l’étiquette</span>
                <div class="dw-inrow">
                    <input type="text" class="dw-input" id="dw-name-in" maxlength="26" value="${esc(d.name || '')}" placeholder="Ex. Clos des Collines">
                    ${btn('Effacer', { act: 'dwClearName', size: 'sm', kind: 'ghost' })}
                </div>
            </label>
            <div class="dw-field"><span>Format d’année sur l’étiquette</span>${chipPick('yearFmt', YEAR_FORMATS, d.yearFmt)}</div>
            <label class="dw-field"><span>Année personnalisée (optionnelle · vide = millésime réel)</span>
                <div class="dw-inrow">
                    <input type="text" class="dw-input" id="dw-year-in" maxlength="10" value="${esc(d.customYear || '')}" placeholder="Ex. 2026 ou XIV">
                    ${btn('Auto', { act: 'dwClearYear', size: 'sm', kind: 'ghost' })}
                </div>
            </label>
            <div class="dw-field"><span>Forme de bouteille</span>${chipPick('bottle', BOTTLE_SHAPES, d.bottle)}</div>
            <div class="dw-field"><span>Teinte du verre</span>${chipPick('glass', BOTTLE_GLASSES, d.glass)}</div>
            <div class="dw-field"><span>Cire & coiffe</span>${chipPick('seal', BOTTLE_SEALS, d.seal)}</div>
            <div class="dw-field"><span>Forme d’étiquette</span>${chipPick('labelShape', LABEL_SHAPES, d.labelShape)}</div>
            <div class="dw-field"><span>Papier</span>${chipPick('paper', LABEL_PAPERS, d.paper)}</div>
            <div class="dw-field"><span>Blason</span>${chipPick('crest', LABEL_CRESTS, d.crest)}</div>
        </div>`;
    }

    // Cuves du chai
    const vatsHtml = D.vats
        .map((v, i) => {
            if (!v) {
                return `<div class="card dw-vat empty">
                    <div class="card-main"><b>Cuve ${i + 1} · Libre</b><small>Configurez un assemblage ci-dessus et lancez l’élevage.</small></div>
                    ${btn('Lancer', { act: 'dwStart', data: { i }, kind: pv.canCraft ? 'green' : '', size: 'sm', disabled: !pv.canCraft })}
                </div>`;
            }
            const c = G.domWineOf(v.cid);
            const done = now() >= v.endAt;
            return `<div class="card dw-vat${done ? ' ready' : ''}">
                <div class="dw-vat-ico">${c ? domWineSvg(c, 'sm') : ico(['ui', 'domWine'])}</div>
                <div class="card-main">
                    <div class="card-title">${esc(c ? c.name : 'Cuvée')} <small>×${c ? c.batch : 4}${v.q ? ` ${qStar(v.q)}` : ''}</small></div>
                    ${done ? '<div class="card-sub">Prête à mettre en bouteille !</div>' : `<div class="cs-timer">${bar(G.domWineVatPct(i), '', `dwVat:${i}`)}${timer(v.endAt)}</div>`}
                </div>
                <div class="dw-vat-acts">
                    ${!done && !v.cared ? btn('Soutirer', { act: 'dwCare', data: { i }, kind: 'gold', size: 'sm', title: '−15 % temps, +25 % valeur, +1 qualité' }) : ''}
                    ${btn(v.loop ? 'Boucle ON' : 'Boucle', { act: 'dwLoop', data: { i }, kind: v.loop ? 'blue' : 'ghost', size: 'sm' })}
                    ${done ? btn('Récolter', { act: 'dwCollect', data: { i }, kind: 'green', size: 'sm' }) : ''}
                </div>
            </div>`;
        })
        .join('');

    // Stock des cuvées embouteillées
    const stocked = G.myDomWines()
        .filter(c => G.domWineStock(c.id) > 0)
        .sort((a, b) => G.domWinePrice(b.id) - G.domWinePrice(a.id));
    const freeCaveSlot = G.caveOpen() && state.cave && state.cave.slots ? state.cave.slots.findIndex(l => !l) : -1;
    const stockHtml = stocked.length
        ? `<div class="list">${stocked
              .map(c => {
                  const n = G.domWineStock(c.id);
                  const pr = G.domWinePrice(c.id);
                  const q = G.domWineQual(c.id);
                  return `<div class="card dw-stock-row">
                      <div class="dw-stock-art">${domWineSvg(c, 'sm')}</div>
                      <div class="card-main">
                          <div class="card-title">${esc(c.name)} <small>×${n}${q ? ` ${qStar(q)}` : ''}</small></div>
                          <div class="card-sub">${esc(formatWineYear(c))} · ${fmt(pr)}${COIN()}/bout.${q ? ` · ${QUALITY[q].name}` : ''}</div>
                      </div>
                      <div class="dw-stock-acts">
                          ${btn(`Vendre ${fmt(pr)}${COIN()}`, { act: 'dwSell', data: { id: c.id, n: 1 }, kind: 'gold', size: 'sm' })}
                          ${n > 1 ? btn(`Tout (×${n})`, { act: 'dwSell', data: { id: c.id, n }, size: 'sm' }) : ''}
                          ${freeCaveSlot >= 0 ? btn('En cave', { act: 'dwToCave', data: { id: c.id, slot: freeCaveSlot }, kind: 'green', size: 'sm' }) : ''}
                          ${btn('Œnothèque', { act: 'dwOenoAdd', data: { id: c.id }, size: 'sm', kind: 'ghost' })}
                          ${btn('Recharger', { act: 'dwLoad', data: { id: c.id }, size: 'sm', kind: 'ghost' })}
                      </div>
                  </div>`;
              })
              .join('')}</div>`
        : empty('Aucune cuvée en stock pour le moment : lancez votre premier élevage au chai.');

    return `<div class="dw-chai">
        ${studioHead}
        ${subTabs}
        ${panelHtml}
        ${section(`Cuves du chai (${D.vats.length})`)}
        <div class="list">${vatsHtml}</div>
        ${section(`Bouteilles prêtes (${stocked.reduce((s, c) => s + G.domWineStock(c.id), 0)})`)}
        ${stockHtml}
    </div>`;
}

// ---------------- Onglet 3 : Caveau, Œnothèque & Grands Crus ----------------
export function domWineCaveauHtml() {
    if (!G.domWineOpen()) {
        return empty(`Le Caveau & l’Œnothèque s’ouvrent au niveau ${DOMWINE_LVL}.`);
    }
    const D = G.ensureDomWine();
    const wines = G.myDomWines().filter(c => G.domWineStock(c.id) > 0);

    // 1. Commandes de Sommelier
    const ordersHtml = D.orders.length
        ? `<div class="list">${D.orders
              .map(o => {
                  const v = VILLAGERS[o.vid];
                  const match = wines.find(c => G.domWineStock(c.id) >= o.qty && G.domWineMatchesOrder(c, o));
                  const reqChips = (o.reqs || []).map(r => `<span class="dw-tag">${esc(r.text)}</span>`).join('');
                  return `<div class="card dw-order${match ? ' ready' : ''}">
                      <div class="card-head">
                          <div class="avatar sm">${artImg('villager', o.vid)}</div>
                          <div class="card-main">
                              <div class="card-title">${v ? v.name : 'Sommelier'} <small>· ×${o.qty}</small></div>
                              <div class="dw-badges">${reqChips}</div>
                              <div class="card-sub">${match ? `Avec « ${esc(match.name)} » · ${fmt(Math.round(G.domWinePrice(match.id) * o.qty * 1.85))}${COIN()} + 1 Renom` : 'Aucune cuvée en stock ne répond à tous les critères.'}</div>
                          </div>
                          ${btn('Livrer', { act: 'dwOrder', data: { oid: o.id, cid: match ? match.id : '' }, kind: match ? 'green' : '', size: 'sm', disabled: !match })}
                      </div>
                  </div>`;
              })
              .join('')}</div>`
        : empty('Les sommeliers préparent leurs prochaines demandes.');

    // 2. Œnothèque permanente
    const cap = G.oenothequeCap();
    const oenoGrid = D.oenotheque.length
        ? `<div class="dw-oeno-grid">${D.oenotheque
              .map(
                  b => `<div class="dw-oeno-slot">
                      ${domWineSvg(b, 'md')}
                      <b>${esc(b.name)}</b>
                      <small>${esc(formatWineYear(b))} · ${fmt(b.val || b.unitPrice)}${COIN()}</small>
                      <button class="dw-oeno-rm" data-act="dwOenoRem" data-oid="${b.oid}" title="Retirer">×</button>
                  </div>`,
              )
              .join('')}</div>`
        : empty('Exposez une bouteille souvenir depuis le Chai : votre Œnothèque est conservée même après un Prestige.');

    // 3. Carnet des 18 Grands Crus (même esprit illustré que les autres Carnets de Meuh)
    const bookN = G.domWineBookCount();
    const tiersHtml = `<div class="fm-tiers">${DOMWINE_BOOK_TIERS.map(t => {
        const done = !!(D.claimed && D.claimed[t.n]);
        const ready = !done && bookN >= t.n;
        const rewardTxt = `${fmt(t.coins)} p. · +${t.renom} Renom${t.rubans ? ` · +${t.rubans} Ruban` : ''}`;
        return `<div class="fm-tier${done ? ' done' : ready ? ' can' : ''}">
            <div class="fm-tier-main">
                <b>${esc(t.title)} <small>(${Math.min(bookN, t.n)}/${t.n})</small></b>
                <small>${esc(rewardTxt)}</small>
            </div>
            <div>${
                done
                    ? '<span class="chip ok">Acquis</span>'
                    : ready
                      ? btn('Réclamer', { act: 'dwClaimTier', data: { n: t.n }, kind: 'gold', size: 'sm' })
                      : `<span class="chip">${t.n} requis</span>`
            }</div>
        </div>`;
    }).join('')}</div>`;

    const classicsGrid = `<div class="fm-cl-grid">${DOMWINE_CLASSICS.map(cl => {
        const got = !!(D.book && D.book[cl.id]);
        const fam = WINE_FAMILIES.find(f => f.id === (cl.family || 'red')) || WINE_FAMILIES[0];
        const recParts = [
            fam.short,
            cl.terroir ? VINE_TERROIR_BY_ID[cl.terroir]?.short : '',
            cl.vessel ? WINE_VESSELS.find(v => v.id === cl.vessel)?.short : '',
            cl.method ? WINE_METHODS.find(m => m.id === cl.method)?.short : '',
            cl.harvest ? HARVEST_STAGE_BY_ID[cl.harvest]?.short : '',
            cl.touch ? WINE_TOUCHES.find(t => t.id === cl.touch)?.name : '',
            cl.bottle === 'magnum' ? 'Magnum' : '',
        ].filter(Boolean);
        const bottleCfg = {
            family: fam.id,
            bottle: cl.bottle || fam.defaultBottle,
            glass: fam.defaultGlass,
            seal: fam.defaultSeal,
            labelShape: got ? 'ecusson' : 'classique',
            paper: got ? 'dore' : 'creme',
            crest: 'grappe',
            name: cl.name,
            year: state.year || 1,
            yearFmt: 'an',
        };
        return `<div class="fm-cl-card${got ? ' found' : ''}">
            <div class="fm-cl-art">${domWineSvg(bottleCfg, 'sm')}</div>
            <b>${esc(cl.name)}</b>
            <small class="fm-cl-rec">${esc(recParts.join(' · '))}</small>
            <small class="fm-cl-desc">${esc(cl.desc)}</small>
            <div class="fm-cl-foot">
                ${got ? '<span class="chip gold">Découvert</span>' : '<span class="chip">À découvrir</span>'}
                ${btn('Préparer', { act: 'dwLoadClassic', data: { id: cl.id }, size: 'sm', kind: got ? '' : 'green' })}
            </div>
        </div>`;
    }).join('')}</div>`;

    const chHtml = chateauCard();

    return `<div class="dw-caveau">
        ${section(`Commandes de sommelier (${D.orders.length}/${G.domWineOrdersMax()})`)}
        ${ordersHtml}
        ${section(`Œnothèque permanente (${D.oenotheque.length}/${cap})`)}
        ${oenoGrid}
        <div class="card">
            <div class="card-head">
                ${ico(['ui', 'domWine'], 'ico big')}
                <div class="card-main">
                    <div class="card-title">Carnet des Grands Crus (${bookN}/18)</div>
                    <div class="card-sub">Les 18 Grands Crus du Domaine (+30 % valeur, +2 Rubans) · conservés même après un Prestige.</div>
                </div>
            </div>
            ${bar(bookN / 18, 'gold')}
            ${tiersHtml}
        </div>
        ${classicsGrid}
        ${chHtml ? section('Château de Margaux') + chHtml : ''}
    </div>`;
}

// Mise à jour live de la bouteille SVG pendant la saisie du nom ou de l'année sans perdre le focus
function syncLiveBottle() {
    const stage = document.getElementById('dw-live-bottle');
    if (!stage) return;
    const pv = G.previewDomWine();
    stage.innerHTML = domWineSvg(pv, 'xl');
}

export function setupDomWine() {
    document.addEventListener('input', e => {
        const t = e.target;
        if (!t) return;
        if (t.id === 'dw-name-in') {
            G.setDomWineDraft({ name: t.value });
            syncLiveBottle();
        } else if (t.id === 'dw-year-in') {
            G.setDomWineDraft({ customYear: t.value });
            syncLiveBottle();
        }
    });
    actions({
        dwSub: (el, d) => (ui.sel.dwSub = d.v),
        dwBuyPlot: (el, d) => G.buyVinePlot(d.id, el),
        dwHarvest: (el, d) => G.harvestVinePlot(d.id, el),
        dwHarvestAll: el => G.harvestAllVinePlots(el),
        dwSet: (el, d) => G.setDomWineDraft({ [d.k]: d.v || null }),
        dwClearName: () => G.setDomWineDraft({ name: '' }),
        dwClearYear: () => G.setDomWineDraft({ customYear: '' }),
        dwAddBlend: (el, d) => G.addDomWineBlend(d.v),
        dwRemBlend: (el, d) => G.removeDomWineBlend(+d.i),
        dwPct: (el, d) => {
            const D = G.ensureDomWine();
            const cur = (D.draft.blend[+d.i] && D.draft.blend[+d.i].pct) || 50;
            G.setDomWineBlendPct(+d.i, cur + +d.d);
        },
        dwBest: () => G.bestDomWineDraft(),
        dwStart: (el, d) => G.startDomWineVat(d.i !== undefined ? +d.i : -1, el),
        dwCare: (el, d) => G.careDomWineVat(+d.i, el),
        dwLoop: (el, d) => G.toggleDomWineLoop(+d.i),
        dwCollect: (el, d) => G.collectDomWineVat(+d.i, el),
        dwSell: (el, d) => G.sellDomWine(d.id, +(d.n || 1), el),
        dwToCave: (el, d) => openSheet('cavePut', { slot: +d.slot, id: 'domw:' + d.id }),
        dwOenoAdd: (el, d) => G.addToOenotheque(d.id, el),
        dwOenoRem: (el, d) => G.removeFromOenotheque(d.oid),
        dwLoad: (el, d) => {
            G.loadDomWineIntoDraft(d.id);
            ui.sel.dwSub = 'blend';
        },
        dwLoadClassic: (el, d) => {
            if (G.loadDomWineClassic(d.id)) {
                ui.sel.domTab = 'chai';
                ui.sel.dwSub = 'blend';
            }
        },
        dwOrder: (el, d) => G.deliverDomWineOrder(d.oid, d.cid, el),
        dwClaimTier: (el, d) => G.claimDomWineBookTier(+d.n, el),
    });
}
