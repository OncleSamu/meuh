// 1.200 : Interface du Grand Domaine Viticole (Vignoble, Chai & Studio Bouteille, Caveau & Carnet).
// Alignée à 100 % sur la direction artistique et l'ergonomie des autres ateliers de création de Meuh
// (Fromagerie d'Artisan & Haute Pâtisserie) : cuves actives en tête (.fm-shelves), studio unifié (.fm-studio)
// avec piédestal double vue Bouteille / Étiquette zoomée, grilles visuelles SVG en direct,
// vignoble interactif avec arrachage/replantation et Caveau structuré en 3 sous-onglets.
import { toast } from '../../core/bus.js';
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration } from '../../core/format.js';
import { ITEMS } from '../../data/items.js';
import { VILLAGERS } from '../../data/village.js';
import {
    DOMWINE_LVL,
    VINE_TERROIRS,
    VINE_TERROIR_BY_ID,
    HARVEST_STAGES,
    HARVEST_STAGE_BY_ID,
    WINE_FAMILIES,
    WINE_FAMILY_BY_ID,
    WINE_TOUCHES,
    WINE_TOUCH_BY_ID,
    WINE_METHODS,
    WINE_METHOD_BY_ID,
    WINE_VESSELS,
    WINE_VESSEL_BY_ID,
    WINE_TOASTS,
    WINE_TOAST_BY_ID,
    BOTTLE_SHAPES,
    BOTTLE_SHAPE_BY_ID,
    BOTTLE_GLASSES,
    BOTTLE_GLASS_BY_ID,
    BOTTLE_SEALS,
    BOTTLE_SEAL_BY_ID,
    LABEL_SHAPES,
    LABEL_SHAPE_BY_ID,
    LABEL_PAPERS,
    LABEL_PAPER_BY_ID,
    LABEL_CRESTS,
    LABEL_CREST_BY_ID,
    YEAR_FORMATS,
    DOMWINE_CLASSICS,
    DOMWINE_BOOK_TIERS,
} from '../../data/domwine.js';
import {
    domWineSvg,
    domWineLabelSvg,
    crestMiniSvg,
    vinePlotSvg,
    vignobleScene,
    formatWineYear,
} from '../../art/domwine.js';
import * as G from '../../systems/index.js';
import { actions, esc, QUIET } from '../dom.js';
import { ico, art, qStar } from '../icons.js';
import { btn, bar, timer, empty, hint, section } from '../kit.js';
import { defineLive, ui } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { listBar, queryOf, matchQ } from '../pager.js';
import { renameBtn } from '../sheets/rename.js';
import { innerTabs } from '../innertabs.js';
import { chateauCard } from './chateau.js';

const COIN = () => ico(['ui', 'coin']);
const stars = n => `<span class="brew-stars">${[0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}">★</i>`).join('')}</span>`;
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

// ---------------- Onglet 1 : Le Vignoble (scène interactive, vignettes terroirs, arrachage & replantation) ----------------
function plotCostText(tr) {
    const matsTxt = tr.mats
        ? Object.entries(tr.mats)
              .map(([k, n]) => `${n} ${ITEMS[k] ? ITEMS[k].name.toLowerCase() : k}`)
              .join(', ')
        : '';
    const lvlLock = state.level < tr.lvl ? ` · Niv. ${tr.lvl} requis` : '';
    const coinTxt = tr.cost > 0 ? `${fmt(tr.cost)}${COIN()}` : 'Offert';
    return `${coinTxt}${matsTxt ? ` · ${matsTxt}` : ''}${lvlLock}`;
}

export function domWineVignobleHtml() {
    if (!G.domWineOpen()) {
        return `<div class="card island-closed fm-closed">
            <div class="fm-closed-art">${domWineSvg({ family: 'red', bottle: 'bordelaise', seal: 'cireRouge', paper: 'dore', name: 'Clos du Domaine' }, 'lg')}</div>
            <div class="card-title">Le Grand Domaine Viticole</div>
            <p class="card-sub">Au niveau ${DOMWINE_LVL}, plantez jusqu’à 5 terroirs viticoles, vendangez au stade idéal (précoce, maturité ou tardive) et élevez vos propres grands crus sur mesure.</p>
        </div>`;
    }
    const D = G.ensureDomWine();
    const wx = G.vintageWeather();
    const seasonId = (G.season && G.season().id) || 'ete';
    const stages = {};
    for (const tr of VINE_TERROIRS) stages[tr.id] = G.vinePlotStage(tr.id);
    const readyCount = VINE_TERROIRS.filter(tr => stages[tr.id]).length;
    const totalGrapes = Object.values(D.grapes || {}).reduce((a, b) => a + (b || 0), 0);
    const selectedId = VINE_TERROIR_BY_ID[ui.sel.dwPlot] ? ui.sel.dwPlot : VINE_TERROIRS[0].id;

    // Inspecteur rapide du coteau sélectionné sur la scène SVG
    const selTr = VINE_TERROIR_BY_ID[selectedId] || VINE_TERROIRS[0];
    const selPl = D.plots[selTr.id] || { unlocked: false, harvests: 0 };
    const selPlanted = G.vinePlotPlanted(selTr.id);
    const selStage = stages[selTr.id];
    const selAge = G.vineAgeOf(selPl.harvests || 0);
    const selLeft = G.vinePlotLeftSec(selTr.id);
    const selStock = D.grapes[selTr.id] || 0;

    let focusSub = '';
    let focusActs = '';
    if (!selPl.unlocked) {
        const can = G.canBuyVinePlot(selTr.id);
        focusSub = `${selTr.desc} · ${plotCostText(selTr)}`;
        focusActs = btn('Aménager & Planter', { act: 'dwBuyPlot', data: { id: selTr.id }, kind: can ? 'green' : '', size: 'sm', disabled: !can });
    } else if (!selPlanted) {
        focusSub = `Parcelle en jachère · Stock au chai : ${selStock} ${selTr.grapeName.toLowerCase()}`;
        focusActs = btn('Replanter les ceps', { act: 'dwReplant', data: { id: selTr.id }, kind: 'green', size: 'sm' });
    } else {
        const stTxt = selStage ? HARVEST_STAGE_BY_ID[selStage].name : 'Ceps en maturation';
        focusSub = `${selAge.name} (×${String(selAge.mult).replace('.', ',')}) · ${stTxt}${selLeft > 0 ? ` · palier suivant dans ${formatDuration(selLeft)}` : ' · concentration maximale'} · Stock : ${selStock}`;
        focusActs =
            btn(selStage ? `Vendanger (${HARVEST_STAGE_BY_ID[selStage].short})` : 'En pousse', {
                act: 'dwHarvest',
                data: { id: selTr.id },
                kind: selStage === 'tardive' ? 'gold' : selStage ? 'green' : '',
                size: 'sm',
                disabled: !selStage,
            }) +
            btn('Arracher', {
                act: 'dwUproot',
                data: { id: selTr.id },
                kind: 'ghost',
                size: 'sm',
                title: 'Retirer les ceps de cette parcelle pour la mettre en jachère',
            });
    }

    const focusBar = `<div class="card dw-plot-focus">
        <div class="dw-focus-head">
            <span class="dw-dot" style="background:${selTr.grapeCol}"></span>
            <div class="dw-focus-main">
                <div class="dw-focus-title"><b>${esc(selTr.name)}</b> <small>· Coteau sélectionné</small></div>
                <div class="card-sub">${focusSub}</div>
            </div>
            <div class="dw-focus-btns">${focusActs}</div>
        </div>
    </div>`;

    const plotsHtml = VINE_TERROIRS.map(tr => {
        const pl = D.plots[tr.id] || { unlocked: false, harvests: 0 };
        const planted = G.vinePlotPlanted(tr.id);
        const stage = stages[tr.id];
        const isSel = tr.id === selectedId;
        const thumb = `<div class="dw-plot-thumb" data-act="dwSelectPlot" data-id="${tr.id}">${vinePlotSvg(tr.id, { ...pl, stage }, seasonId)}</div>`;

        if (!pl.unlocked) {
            const can = G.canBuyVinePlot(tr.id);
            return `<div class="card dw-plot locked${isSel ? ' sel' : ''}">
                <div class="dw-plot-row">
                    ${thumb}
                    <div class="dw-plot-body">
                        <div class="dw-plot-top">
                            <div class="card-title">${esc(tr.name)} <span class="chip">Niv. ${tr.lvl}</span></div>
                        </div>
                        <div class="card-sub">${esc(tr.desc)}</div>
                        <div class="dw-plot-foot">
                            <small>${plotCostText(tr)}</small>
                            ${btn('Planter', { act: 'dwBuyPlot', data: { id: tr.id }, kind: can ? 'green' : '', size: 'sm', disabled: !can })}
                        </div>
                    </div>
                </div>
            </div>`;
        }

        if (!planted) {
            const stock = D.grapes[tr.id] || 0;
            return `<div class="card dw-plot fallow${isSel ? ' sel' : ''}">
                <div class="dw-plot-row">
                    ${thumb}
                    <div class="dw-plot-body">
                        <div class="dw-plot-top">
                            <div class="card-title">${esc(tr.name)} <span class="chip">En jachère</span></div>
                        </div>
                        <div class="card-sub">Les ceps ont été arrachés : le sol se repose. Stock au chai : <b>${stock}</b> ${esc(tr.grapeName.toLowerCase())}.</div>
                        <div class="dw-plot-foot">
                            <small>Replantation gratuite de jeunes vignes palissées</small>
                            ${btn('Replanter', { act: 'dwReplant', data: { id: tr.id }, kind: 'green', size: 'sm' })}
                        </div>
                    </div>
                </div>
            </div>`;
        }

        const pct = G.vinePlotPct(tr.id);
        const age = G.vineAgeOf(pl.harvests || 0);
        const leftSec = G.vinePlotLeftSec(tr.id);
        const stock = D.grapes[tr.id] || 0;
        const barPct = Math.min(1, pct / 1.38);
        const stageLabel = stage ? HARVEST_STAGE_BY_ID[stage].short : 'Maturation';

        return `<div class="card dw-plot${stage ? ' ready' : ''}${isSel ? ' sel' : ''}">
            <div class="dw-plot-row">
                ${thumb}
                <div class="dw-plot-body">
                    <div class="dw-plot-top">
                        <div class="card-title">${esc(tr.name)} <span class="dw-age-chip">${esc(age.name)}</span></div>
                    </div>
                    <div class="card-sub">${esc(tr.grapeName)} · en stock : <b>${stock}</b> · ${pl.harvests || 0} vendange${(pl.harvests || 0) > 1 ? 's' : ''} (×${String(age.mult).replace('.', ',')})</div>
                    <div class="dw-vine-bar-wrap">
                        <div class="dw-vine-bar">
                            <i style="width:${Math.round(barPct * 100)}%;background:${tr.grapeCol}"></i>
                            <span class="dw-mark" style="left:52%" title="Vendange précoce (72 %)"></span>
                            <span class="dw-mark m2" style="left:72.5%" title="Pleine maturité (100 %)"></span>
                            <span class="dw-mark m3" style="left:100%" title="Vendanges tardives (138 %)"></span>
                        </div>
                        <div class="dw-vine-scale">
                            <span>Précoce</span>
                            <span>Maturité</span>
                            <span>Tardive</span>
                        </div>
                    </div>
                    <div class="dw-plot-foot">
                        <small><b>${esc(stageLabel)}</b>${leftSec > 0 ? ` · suite ${formatDuration(leftSec)}` : ' · max'}</small>
                        <div class="dw-plot-btns">
                            ${btn(stage ? `Vendanger (${stageLabel})` : 'En pousse', {
                                act: 'dwHarvest',
                                data: { id: tr.id },
                                kind: stage === 'tardive' ? 'gold' : stage ? 'green' : '',
                                size: 'sm',
                                disabled: !stage,
                            })}
                            ${btn('Arracher', {
                                act: 'dwUproot',
                                data: { id: tr.id },
                                kind: 'ghost',
                                size: 'sm',
                                title: 'Retirer les vignes de cette parcelle',
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
    }).join('');

    return `<div class="dw-vignoble">
        <div class="card dw-wx-card">
            <div class="card-head">
                ${ico(['ui', 'domWine'], 'ico big')}
                <div class="card-main">
                    <div class="card-title">Millésime · ${esc(wx.name)}</div>
                    <div class="card-sub">${esc(wx.desc)} · <b>${totalGrapes}</b> raisin${totalGrapes > 1 ? 's' : ''} de terroir au chai</div>
                </div>
            </div>
            ${readyCount ? btn(`Tout vendanger (${readyCount})`, { act: 'dwHarvestAll', kind: 'gold', size: 'sm', wide: true }) : ''}
        </div>
        <div class="dw-scene-box">${vignobleScene(D.plots, seasonId, { stages, selectedId, level: state.level })}</div>
        ${focusBar}
        ${hint('Touchez directement un rang sur le coteau pour l’inspecter. Récoltez tôt pour un vin vif et tendu, à pleine maturité pour l’équilibre, ou patientez jusqu’aux Vendanges tardives. Vous pouvez arracher une parcelle à tout moment pour la mettre en jachère.')}
        <div class="list">${plotsHtml}</div>
    </div>`;
}

// ---------------- Onglet 2 : Le Chai & Studio Bouteille (exact modèle Fromagerie / Haute Pâtisserie) ----------------
function vatsHtml() {
    const D = G.ensureDomWine();
    const nReady = G.domWineReadyCount();
    const allBtn = nReady > 1 ? btn(`Tout embouteiller (${nReady})`, { act: 'dwCollectAll', kind: 'green', wide: true }) : '';
    const activeCards = [];
    let emptyCount = 0;
    const tNow = now();

    D.vats.forEach((v, i) => {
        if (!v) {
            emptyCount++;
            return;
        }
        const c = G.domWineOf(v.cid);
        if (!c) {
            emptyCount++;
            return;
        }
        const ready = tNow >= v.endAt;
        const canCare = !ready && !v.cared;
        const famName = WINE_FAMILY_BY_ID[c.family]?.short || 'Cuvée';
        const vesName = WINE_VESSEL_BY_ID[c.vessel]?.short || 'Chai';
        const sub = ready
            ? `${c.batch || 4} bout. prêtes${v.cared ? ' · Soutirage Maître' : ''}`
            : `${famName} · ${vesName} · ×${c.batch || 4}${v.q ? ` ${qStar(v.q)}` : ''}${v.cared ? ' · Maître' : ''}`;

        activeCards.push(`<div class="fm-shelf${ready ? ' ready' : canCare ? ' care' : ''}">
            <span class="fm-sh-art">${domWineSvg(c, 'sm')}</span>
            <div class="fm-sh-main">
                <b>${esc(c.name)}</b>
                <div class="card-sub">${sub}</div>
                ${ready ? '' : `${bar(G.domWineVatPct(i), 'thin', `dwVat:${i}`)}<small>${timer(v.endAt)}</small>`}
            </div>
            <div class="fm-sh-btns">${
                ready
                    ? btn('Récolter', { act: 'dwCollect', data: { i }, kind: 'green', size: 'sm' })
                    : canCare
                      ? btn('Soutirer', {
                            act: 'dwCare',
                            data: { i },
                            kind: 'gold',
                            size: 'sm',
                            title: 'Gratuit : −15 % temps, +25 % valeur et +1 qualité',
                        })
                      : '<span class="chip ok">Maître</span>'
            }${btn('Boucle', {
                act: 'dwLoop',
                data: { i },
                kind: v.loop ? 'blue' : '',
                size: 'sm',
                icon: ['ui', 'loop'],
                title: 'Embouteiller et relancer cette cuvée automatiquement',
            })}</div>
        </div>`);
    });

    const emptyBar =
        emptyCount > 0
            ? `<div class="fm-empty-strip">${ico(['ui', 'domWine'])}<span>${emptyCount} cuve${emptyCount > 1 ? 's' : ''} d’élevage libre${emptyCount > 1 ? 's' : ''} sur ${D.vats.length}</span></div>`
            : '';

    return `${allBtn}<div class="fm-shelves">${activeCards.join('')}${emptyBar}</div>`;
}

function renderStageArt(pv) {
    const zoomLabel = ui.sel.dwView === 'label';
    return zoomLabel ? domWineLabelSvg(pv) : domWineSvg(pv, 'lg');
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
    const zoomLabel = ui.sel.dwView === 'label';

    const famDef = WINE_FAMILY_BY_ID[d.family] || WINE_FAMILIES[0];
    const harvDef = HARVEST_STAGE_BY_ID[d.harvest] || HARVEST_STAGES[1];
    const methDef = WINE_METHOD_BY_ID[d.method] || WINE_METHODS[0];
    const vesDef = WINE_VESSEL_BY_ID[d.vessel] || WINE_VESSELS[0];
    const toastDef = WINE_TOAST_BY_ID[d.toast] || WINE_TOASTS[1];
    const botDef = BOTTLE_SHAPE_BY_ID[d.bottle] || BOTTLE_SHAPES[0];
    const glsDef = BOTTLE_GLASS_BY_ID[d.glass] || BOTTLE_GLASSES[0];
    const sealDef = BOTTLE_SEAL_BY_ID[d.seal] || BOTTLE_SEALS[0];
    const lblDef = LABEL_SHAPE_BY_ID[d.labelShape] || LABEL_SHAPES[0];
    const papDef = LABEL_PAPER_BY_ID[d.paper] || LABEL_PAPERS[0];
    const crDef = LABEL_CREST_BY_ID[d.crest] || LABEL_CRESTS[0];

    // Pilules de coût (.fm-cost-pill identiques aux autres créations Meuh)
    const costPills = [];
    for (const [tid, n] of Object.entries(pv.cost.grapes || {})) {
        const tr = VINE_TERROIR_BY_ID[tid];
        const have = D.grapes[tid] || 0;
        costPills.push(
            `<span class="fm-cost-pill ${have >= n ? 'ok' : 'short'}" title="${esc(tr ? tr.grapeName : tid)}"><i class="fm-dot" style="background:${tr ? tr.grapeCol : '#7a2540'}"></i>${esc(tr ? tr.short : tid)} ${have}/${n}</span>`,
        );
    }
    for (const [id, n] of Object.entries(pv.cost.items || {})) {
        const have = state.inventory[id] || 0;
        const nm = ITEMS[id] ? ITEMS[id].name : id;
        costPills.push(`<span class="fm-cost-pill ${have >= n ? 'ok' : 'short'}" title="${esc(nm)}">${ico(['item', id])}${have}/${n}</span>`);
    }
    for (const [vid, n] of Object.entries(pv.cost.vars || {})) {
        const have = (state.genetics && state.genetics.stock && state.genetics.stock[vid]) || 0;
        const srcInfo = sources.find(s => s.src === 'v:' + vid);
        costPills.push(
            `<span class="fm-cost-pill ${have >= n ? 'ok' : 'short'}"><i class="fm-dot" style="background:#7b2d8e"></i>${esc(srcInfo ? srcInfo.name : 'Cépage labo')} ${have}/${n}</span>`,
        );
    }

    const badges = [
        pv.classic ? `<span class="chip gold">Grand Cru +30 %</span>` : '',
        pv.crossBlend ? `<span class="chip ok">Multi-terroirs +18 %</span>` : '',
        pv.wxFav ? `<span class="chip ok">Millésime ×${String(pv.wx.mult).replace('.', ',')}</span>` : '',
    ]
        .filter(Boolean)
        .join('');

    const canLaunch = pv.canCraft && pv.freeVat >= 0;
    const launchLabel =
        pv.freeVat < 0
            ? 'Cuves occupées'
            : !pv.canCraft
              ? 'Ingrédients manquants'
              : `Élever ×${pv.batch} (${formatDuration(pv.timeSec)})`;

    // 1. Robe & Style (6 familles de vins)
    const familiesHtml = WINE_FAMILIES.map(f => {
        return `<button class="fm-chip${d.family === f.id ? ' on' : ''}" data-act="dwSet" data-k="family" data-v="${f.id}" title="${esc(f.name)}">
            <i class="fm-dot" style="background:${f.wineCol};border-color:${f.wineHi}"></i>
            <span>${esc(f.short)}</span>
        </button>`;
    }).join('');

    // 2. Assemblage des cépages (1 à 3 sources, bascule tactile + dosage %)
    const usedMap = new Map(d.blend.map((b, idx) => [b.src, { ...b, idx }]));
    const sourcesChips = sources
        .map(s => {
            const entry = usedMap.get(s.src);
            const on = !!entry;
            const ok = s.have >= 2;
            return `<button class="fm-chip${on ? ' on' : ''}${ok ? '' : ' short'}" data-act="dwToggleSrc" data-v="${esc(s.src)}" title="${esc(s.name)}">
                <i class="fm-dot" style="background:${s.col}"></i>
                <span>${esc(s.name)}</span>
                <small>${on ? `${entry.pct} % · ` : ''}${s.have}</small>
            </button>`;
        })
        .join('');

    const blendSliders =
        d.blend.length > 1
            ? `<div class="dw-blend-box">${d.blend
                  .map((b, idx) => {
                      const info = sources.find(s => s.src === b.src) || { name: b.src, have: 0, col: '#7a2540' };
                      return `<div class="dw-blend-row">
                          <span class="dw-dot sm" style="background:${info.col}"></span>
                          <div class="dw-blend-name"><b>${esc(info.name)}</b><small>Stock : ${info.have}</small></div>
                          <div class="dw-blend-ctrl">
                              <button class="btn sm" data-act="dwPct" data-i="${idx}" data-d="-10" aria-label="Moins 10 pourcent">−</button>
                              <span class="dw-pct">${b.pct} %</span>
                              <button class="btn sm" data-act="dwPct" data-i="${idx}" data-d="10" aria-label="Plus 10 pourcent">+</button>
                              <button class="btn sm ghost" data-act="dwRemBlend" data-i="${idx}" title="Retirer">×</button>
                          </div>
                      </div>`;
                  })
                  .join('')}</div>`
            : '';

    const harvestChips = HARVEST_STAGES.map(h => {
        return `<button class="fm-chip${d.harvest === h.id ? ' on' : ''}" data-act="dwSet" data-k="harvest" data-v="${h.id}" title="${esc(h.desc)}">
            <span>${esc(h.name)}</span>
        </button>`;
    }).join('');

    const touchChips =
        `<button class="fm-chip${!d.touch ? ' on' : ''}" data-act="dwSet" data-k="touch" data-v=""><span>Aucune</span></button>` +
        WINE_TOUCHES.map(t => {
            const have = state.inventory[t.id] || 0;
            const ok = have >= 2;
            return `<button class="fm-chip${d.touch === t.id ? ' on' : ''}${ok ? '' : ' short'}" data-act="dwSet" data-k="touch" data-v="${t.id}" title="${esc(t.name)}">
                ${ico(['item', t.id])}
                <span>${esc(t.name)}</span>
                <small>${have}/2</small>
            </button>`;
        }).join('');

    // 3. Vinification & Fût
    const methodsHtml = WINE_METHODS.map(m => {
        return `<button class="fm-chip${d.method === m.id ? ' on' : ''}" data-act="dwSet" data-k="method" data-v="${m.id}" title="${esc(m.desc)}">
            <span>${esc(m.name)}</span>
        </button>`;
    }).join('');

    const vesselsHtml = WINE_VESSELS.map(v => {
        const ok = G.domWineVesselUnlocked(v.id);
        return `<button class="fm-chip${d.vessel === v.id ? ' on' : ''}${ok ? '' : ' short'}" data-act="dwSet" data-k="vessel" data-v="${v.id}"${ok ? '' : ' disabled'} title="${esc(v.desc)}">
            <span>${esc(v.name)}</span>
            ${ok ? '' : `<small>Tonn. ${v.needWork}</small>`}
        </button>`;
    }).join('');

    const toastsHtml = usesWood
        ? `<div class="fm-chips dw-sub-chips">${WINE_TOASTS.map(t => `<button class="fm-chip${d.toast === t.id ? ' on' : ''}" data-act="dwSet" data-k="toast" data-v="${t.id}"><span>${esc(t.name)}</span></button>`).join('')}</div>`
        : '';

    // 4. Flacon (grille visuelle SVG en direct des 6 silhouettes !), Verre & Cire
    const bottlesHtml = BOTTLE_SHAPES.map(sh => {
        const mini = domWineSvg({ ...pv, bottle: sh.id }, 'sm');
        return `<button class="fm-visual-btn${d.bottle === sh.id ? ' on' : ''}" data-act="dwSet" data-k="bottle" data-v="${sh.id}">
            <span class="fm-vb-svg">${mini}</span>
            <b>${esc(sh.name)}</b>
            <small>×${sh.batch} bout.</small>
        </button>`;
    }).join('');

    const glassesHtml = BOTTLE_GLASSES.map(g => {
        return `<button class="fm-chip${d.glass === g.id ? ' on' : ''}" data-act="dwSet" data-k="glass" data-v="${g.id}">
            <i class="fm-dot" style="background:${g.fill};border-color:${g.shade}"></i>
            <span>${esc(g.name)}</span>
        </button>`;
    }).join('');

    const sealsHtml = BOTTLE_SEALS.map(s => {
        return `<button class="fm-chip${d.seal === s.id ? ' on' : ''}" data-act="dwSet" data-k="seal" data-v="${s.id}">
            <i class="fm-dot" style="background:${s.col};border-color:${s.dark}"></i>
            <span>${esc(s.name)}</span>
        </button>`;
    }).join('');

    // 5. Étiquette héraldique, Blason & Millésime
    const labelShapesHtml = LABEL_SHAPES.map(l => {
        return `<button class="fm-chip${d.labelShape === l.id ? ' on' : ''}" data-act="dwSet" data-k="labelShape" data-v="${l.id}">
            <span>${esc(l.name)}</span>
        </button>`;
    }).join('');

    const papersHtml = LABEL_PAPERS.map(p => {
        return `<button class="fm-chip${d.paper === p.id ? ' on' : ''}" data-act="dwSet" data-k="paper" data-v="${p.id}">
            <i class="fm-dot" style="background:${p.bg};border-color:${p.border}"></i>
            <span>${esc(p.name)}</span>
        </button>`;
    }).join('');

    const crestsHtml = LABEL_CRESTS.map(c => {
        return `<button class="fm-chip dw-crest-chip${d.crest === c.id ? ' on' : ''}" data-act="dwSet" data-k="crest" data-v="${c.id}">
            <span class="dw-crest-ico">${crestMiniSvg(c.id)}</span>
            <span>${esc(c.name)}</span>
        </button>`;
    }).join('');

    const yearFmtsHtml = YEAR_FORMATS.map(y => {
        return `<button class="fm-chip${d.yearFmt === y.id ? ' on' : ''}" data-act="dwSet" data-k="yearFmt" data-v="${y.id}">
            <span>${esc(y.name)}</span>
            <small>${esc(y.ex)}</small>
        </button>`;
    }).join('');

    return `<div class="dw-chai">
        ${vatsHtml()}
        <div class="card fm-studio">
            <div class="fm-stage-top">
                <div>
                    <div class="fm-stage-kicker">Chai du Grand Domaine</div>
                    <div class="fm-stage-name" id="dw-live-title">${esc(pv.name)}</div>
                </div>
                ${btn('Meilleur accord', { act: 'dwBest', kind: 'gold', size: 'sm', icon: ['ui', 'sparkle'] })}
            </div>

            <div class="fm-pedestal${pv.classic ? ' classic' : ''}">
                <div class="fm-pedestal-art pat-pedestal-art dw-pedestal-art">
                    <div id="dw-live-bottle">${renderStageArt(pv)}</div>
                    <div class="pat-view-switch">
                        <button class="pat-view-btn${!zoomLabel ? ' on' : ''}" data-act="dwView" data-v="bottle">Bouteille</button>
                        <button class="pat-view-btn${zoomLabel ? ' on' : ''}" data-act="dwView" data-v="label">Étiquette</button>
                    </div>
                </div>
                <div class="fm-pedestal-meta">
                    <div class="fm-stars-row">${stars(pv.stars || 1)} ${badges}</div>
                    <div class="fm-price-row">
                        <b>${COIN()}${fmt(pv.unitPrice)}</b><small>/bout. · ${fmt(pv.unitPrice * pv.batch)} p. la cuvée</small>
                    </div>
                    <div class="fm-meta-sub" id="dw-live-sub">${esc(famDef.name)} · <span id="dw-live-yr">${esc(formatWineYear(pv))}</span> · Harmonie ${pv.harmony} %</div>
                    ${axesBarsHtml(pv.axes)}
                    <div class="fm-reasons">${(pv.reasons || []).map(r => `<small>${esc(r)}</small>`).join('')}</div>
                </div>
            </div>

            <div class="fm-cost-bar">
                <span class="fm-cost-lbl">Recette :</span>
                <div class="fm-cost-pills">${costPills.join('')}</div>
            </div>

            <div class="fm-launch-row dw-launch-row">
                <input id="dw-name-in" class="fm-name-input" type="text" maxlength="26" value="${esc(d.name || '')}" placeholder="${esc(pv.name)}" aria-label="Nom de la cuvée sur l’étiquette">
                ${btn(launchLabel, { act: 'dwStart', kind: 'green', disabled: !canLaunch })}
                ${btn('', { act: 'dwStartLoop', icon: ['ui', 'loop'], kind: 'blue', size: 'sm', disabled: !canLaunch, title: 'Élever et relancer en boucle' })}
            </div>

            <div class="fm-sec">
                <div class="fm-sec-h"><b>1. Robe &amp; Style</b><small>${esc(famDef.name)}</small></div>
                <div class="fm-chips">${familiesHtml}</div>
            </div>

            <div class="fm-sec">
                <div class="fm-sec-h"><b>2. Cépages (${d.blend.length}/3) &amp; Vendange</b><small>${esc(harvDef.name)}${d.blend.length > 1 ? ' · Multi-terroirs +18 %' : ''}</small></div>
                <div class="fm-chips">${sourcesChips}</div>
                ${blendSliders}
                <div class="fm-chips dw-sub-chips">${harvestChips}</div>
            </div>

            <div class="fm-sec">
                <div class="fm-sec-h"><b>3. Touche aromatique</b><small>${d.touch ? esc(WINE_TOUCH_BY_ID[d.touch]?.name || '') : 'Optionnelle · ×2 unités'}</small></div>
                <div class="fm-chips">${touchChips}</div>
            </div>

            <div class="fm-sec">
                <div class="fm-sec-h"><b>4. Vinification &amp; Fût</b><small>${esc(methDef.short)} · ${esc(vesDef.name)}${usesWood ? ` (${esc(toastDef.short)})` : ''}</small></div>
                <div class="fm-chips">${methodsHtml}</div>
                <div class="fm-chips dw-sub-chips">${vesselsHtml}</div>
                ${toastsHtml}
            </div>

            <div class="fm-sec">
                <div class="fm-sec-h"><b>5. Flacon, Verre &amp; Cire</b><small>${esc(botDef.name)} · ${esc(glsDef.name)} · ${esc(sealDef.name)}</small></div>
                <div class="fm-visual-grid n3">${bottlesHtml}</div>
                <div class="fm-chips dw-sub-chips">${glassesHtml}</div>
                <div class="fm-chips dw-sub-chips">${sealsHtml}</div>
            </div>

            <div class="fm-sec">
                <div class="fm-sec-h"><b>6. Étiquette, Blason &amp; Millésime</b><small>${esc(lblDef.name)} · ${esc(papDef.name)} · ${esc(crDef.name)}</small></div>
                <div class="fm-chips">${labelShapesHtml}</div>
                <div class="fm-chips dw-sub-chips">${papersHtml}</div>
                <div class="fm-chips dw-sub-chips">${crestsHtml}</div>
                <div class="fm-chips dw-sub-chips">${yearFmtsHtml}</div>
                <div class="dw-year-row">
                    <input type="text" class="fm-name-input" id="dw-year-in" maxlength="10" value="${esc(d.customYear || '')}" placeholder="Millésime libre (ex. 2026 ou XIV)" aria-label="Millésime personnalisé">
                    ${d.customYear ? btn('Auto', { act: 'dwClearYear', size: 'sm', kind: 'ghost' }) : ''}
                </div>
            </div>
        </div>
        ${hint('Astuce : pendant l’élevage en cuve, touchez « Soutirer » (gratuit) pour −15 % de temps, +25 % de valeur et +1 qualité ! Basculez sur « Étiquette » pour inspecter votre blason et votre typographie de près.')}
    </div>`;
}

// ---------------- Onglet 3 : Le Caveau (Réserve & Œnothèque, Sommeliers, Carnet des 18 Grands Crus) ----------------
function caveauReserveHtml(D) {
    const cap = G.oenothequeCap();
    const allWines = G.myDomWines();
    const oenoIds = new Set(D.oenotheque.map(x => x.id));

    const oenoCard = `<div class="card pat-salon-card dw-oeno-card">
        <div class="card-head">
            ${ico(['ui', 'domWine'], 'ico big')}
            <div class="card-main">
                <div class="card-title">Œnothèque du Domaine (${D.oenotheque.length}/${cap})</div>
                <div class="card-sub">Vos flacons de prestige exposés sous verrière · <b>conservés intacts même après un Prestige</b>.</div>
            </div>
        </div>
        ${
            D.oenotheque.length
                ? `<div class="dw-oeno-grid">${D.oenotheque
                      .map(
                          b => `<div class="dw-oeno-slot">
                              ${domWineSvg(b, 'md')}
                              <b>${esc(b.name)}</b>
                              <small>${esc(formatWineYear(b))} · ${fmt(b.val || b.unitPrice)}${COIN()}</small>
                              <button class="dw-oeno-rm" data-act="dwOenoRem" data-oid="${b.oid}" title="Retirer de l’œnothèque">×</button>
                          </div>`,
                      )
                      .join('')}</div>`
                : `<div class="dw-oeno-empty">Exposez vos plus belles bouteilles depuis votre réserve ci-dessous.</div>`
        }
    </div>`;

    let stockBlock = '';
    if (!allWines.length) {
        stockBlock = empty('Votre caveau est encore vide. Lancez votre premier élevage dans l’onglet Chai !');
    } else {
        const searchBar = allWines.length > 4 ? listBar('domwines', { search: 'Chercher une cuvée, une robe ou un fût' }) : '';
        const q = queryOf('domwines');
        const filtered = allWines
            .filter(c => {
                const fam = WINE_FAMILY_BY_ID[c.family]?.name || '';
                const ves = WINE_VESSEL_BY_ID[c.vessel]?.name || '';
                const bot = BOTTLE_SHAPE_BY_ID[c.bottle]?.name || '';
                return matchQ(q, c.name, fam, ves, bot, formatWineYear(c));
            })
            .sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || G.domWineStock(b.id) - G.domWineStock(a.id) || G.domWinePrice(b.id) - G.domWinePrice(a.id));

        if (!filtered.length) {
            stockBlock = `${searchBar}${empty('Aucune cuvée ne correspond à votre recherche.')}`;
        } else {
            const freeCaveSlot = G.caveOpen() && state.cave && state.cave.slots ? state.cave.slots.findIndex(l => !l) : -1;
            const canOenoMore = D.oenotheque.length < cap;
            stockBlock = `${searchBar}<div class="fm-plateau">${filtered
                .map(c => {
                    const st = G.domWineStock(c.id);
                    const pr = G.domWinePrice(c.id);
                    const qArr = (D.q && D.q[c.id]) || [0, 0, 0, 0, 0];
                    const qBadges = [
                        qArr[4] ? `${qStar(4)}${qArr[4]}` : '',
                        qArr[3] ? `${qStar(3)}${qArr[3]}` : '',
                        qArr[2] ? `${qStar(2)}${qArr[2]}` : '',
                        qArr[1] ? `${qStar(1)}${qArr[1]}` : '',
                    ]
                        .filter(Boolean)
                        .join(' ');
                    const famName = WINE_FAMILY_BY_ID[c.family]?.short || 'Cuvée';
                    const vesName = WINE_VESSEL_BY_ID[c.vessel]?.short || 'Chai';
                    const botName = BOTTLE_SHAPE_BY_ID[c.bottle]?.name || '';
                    const inOeno = oenoIds.has(c.id);
                    const canRemake = G.canCraftDomWine(c) && D.vats.some(v => !v);

                    return `<div class="card fm-item${c.classic ? ' classic' : ''}">
                        <div class="fm-item-top">
                            <div class="fm-item-art">${domWineSvg(c, 'md')}</div>
                            <div class="fm-item-info">
                                <div class="fm-item-title">
                                    <b>${esc(c.name)}</b>
                                    ${renameBtn('domwine', c.id, 'Renommer la cuvée')}
                                    <button class="fm-fav-btn${c.fav ? ' on' : ''}" data-act="dwFav" data-id="${c.id}" title="Favori" aria-label="Favori">★</button>
                                </div>
                                <div class="fm-item-tags">
                                    ${stars(c.stars || (c.classic ? 3 : 2))}
                                    ${c.classic ? '<span class="chip gold">Grand Cru</span>' : ''}
                                    ${inOeno ? '<span class="chip ok">Œnothèque</span>' : ''}
                                </div>
                                <div class="card-sub">${esc(formatWineYear(c))} · ${esc(famName)} · ${esc(vesName)} · ${esc(botName)}</div>
                                <div class="fm-item-stats">
                                    <span><b>×${st}</b> en caveau</span>
                                    <span>${COIN()}${fmt(pr)}/bout.</span>
                                    ${qBadges ? `<span class="fm-qbadges">${qBadges}</span>` : ''}
                                </div>
                            </div>
                        </div>
                        <div class="fm-item-acts">
                            ${btn('Relancer', { act: 'dwRestart', data: { id: c.id }, kind: 'green', size: 'sm', disabled: !canRemake })}
                            ${btn('Vendre ×1', { act: 'dwSell', data: { id: c.id, n: 1 }, kind: 'gold', size: 'sm', disabled: st < 1 })}
                            ${st > 1 ? btn(`Tout (${st})`, { act: 'dwSell', data: { id: c.id, n: st }, size: 'sm' }) : ''}
                            ${freeCaveSlot >= 0 && st >= 1 ? btn('En cave', { act: 'dwToCave', data: { id: c.id, slot: freeCaveSlot }, size: 'sm' }) : ''}
                            ${canOenoMore && st >= 1 ? btn('Œnothèque', { act: 'dwOenoAdd', data: { id: c.id }, size: 'sm' }) : ''}
                            ${btn('Offrir', { act: 'dwGiftOpen', data: { id: c.id }, size: 'sm', disabled: st < 1 })}
                            ${btn('Éditer', { act: 'dwLoad', data: { id: c.id }, kind: 'ghost', size: 'sm' })}
                            ${btn('', { act: 'dwDel', data: { id: c.id }, icon: ['ui', 'cross'], kind: 'ghost', size: 'sm', title: 'Supprimer cette fiche si stock à zéro' })}
                        </div>
                    </div>`;
                })
                .join('')}</div>`;
        }
    }

    const chHtml = chateauCard();
    return `${oenoCard}${stockBlock}${chHtml ? section('Château de Margaux') + chHtml : ''}`;
}

function caveauOrdersHtml(D) {
    if (!D.orders.length) {
        return `<div class="card">${empty('Les sommeliers de la vallée préparent leurs prochaines sélections… (une nouvelle demande arrive régulièrement).')}</div>`;
    }
    const stocked = G.myDomWines().filter(c => G.domWineStock(c.id) > 0);
    return `<div class="list">${D.orders
        .map(o => {
            const v = VILLAGERS[o.vid] || { name: 'Sommelier' };
            const matches = stocked.filter(c => G.domWineStock(c.id) >= o.qty && G.domWineMatchesOrder(c, o));
            const reqChips = (o.reqs || []).map(r => `<span class="chip">${esc(r.text)}</span>`).join('');
            const matchRows = matches.length
                ? `<div class="fm-ord-matches">${matches
                      .slice(0, 4)
                      .map(c => {
                          const pay = G.domWineOrderPay(o, c.id);
                          return `<div class="fm-ord-match">
                              <span class="fm-om-svg">${domWineSvg(c, 'sm')}</span>
                              <div class="fm-om-txt"><b>${esc(c.name)}</b><small>${esc(formatWineYear(c))} · Stock : ${G.domWineStock(c.id)}</small></div>
                              ${btn(`Livrer (${fmt(pay)} p.)`, { act: 'dwOrder', data: { oid: o.id, cid: c.id }, kind: 'green', size: 'sm' })}
                          </div>`;
                      })
                      .join('')}</div>`
                : `<div class="card-sub">Aucune cuvée en stock ne remplit encore tous ces critères.</div>`;

            return `<div class="card fm-order${matches.length ? ' ready' : ''}">
                <div class="card-head">
                    <div class="card-art">${art('villager', o.vid)}</div>
                    <div class="card-main">
                        <div class="card-title">Sélection de ${esc(v.name)} <small>(×${o.qty})</small></div>
                        <div class="fm-item-tags">${reqChips}</div>
                        <small class="fm-ord-bonus">Paiement majoré ×1,85 · +1 Renom · +2 amitié</small>
                    </div>
                    <div class="card-side">${btn('Préparer', { act: 'dwOrderPrep', data: { oid: o.id }, kind: 'ghost', size: 'sm' })}</div>
                </div>
                ${matchRows}
            </div>`;
        })
        .join('')}</div>`;
}

function caveauBookHtml(D) {
    const bookN = G.domWineBookCount();
    const total = DOMWINE_CLASSICS.length;
    const prog = G.domWineProgress();

    const tiersHtml = DOMWINE_BOOK_TIERS.map(t => {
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
    }).join('');

    const terroirsGrid = VINE_TERROIRS.map(tr => {
        const ok = !!D.usedTerroirs[tr.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(tr.name)}"><i class="fm-dot" style="background:${tr.grapeCol}"></i><span>${esc(tr.short)}</span></span>`;
    }).join('');

    const familiesGrid = WINE_FAMILIES.map(f => {
        const ok = !!D.usedFamilies[f.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(f.name)}"><i class="fm-dot" style="background:${f.wineCol}"></i><span>${esc(f.short)}</span></span>`;
    }).join('');

    const vesselsGrid = WINE_VESSELS.map(v => {
        const ok = !!D.usedVessels[v.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(v.name)}"><span>${esc(v.short)}</span></span>`;
    }).join('');

    const bottlesGrid = BOTTLE_SHAPES.map(b => {
        const ok = !!D.usedBottles[b.id];
        return `<span class="pf-org-cell${ok ? ' ok' : ''}" title="${esc(b.name)}"><span>${esc(b.name)}</span></span>`;
    }).join('');

    const classicsGrid = DOMWINE_CLASSICS.map(cl => {
        const got = !!(D.book && D.book[cl.id]);
        const fam = WINE_FAMILY_BY_ID[cl.family || 'red'] || WINE_FAMILIES[0];
        const recParts = [
            fam.short,
            cl.terroir ? VINE_TERROIR_BY_ID[cl.terroir]?.short : '',
            cl.vessel ? WINE_VESSEL_BY_ID[cl.vessel]?.short : '',
            cl.method ? WINE_METHOD_BY_ID[cl.method]?.short : '',
            cl.harvest ? HARVEST_STAGE_BY_ID[cl.harvest]?.short : '',
            cl.touch ? WINE_TOUCH_BY_ID[cl.touch]?.name : '',
            cl.bottle === 'magnum' ? 'Magnum' : '',
        ].filter(Boolean);
        const bottleCfg = {
            family: fam.id,
            bottle: cl.bottle || fam.defaultBottle,
            glass: fam.defaultGlass,
            seal: fam.defaultSeal,
            labelShape: got ? 'ecusson' : 'classique',
            paper: got ? 'dore' : 'creme',
            crest: got ? 'couronne' : 'grappe',
            name: cl.name,
            year: state.year || 1,
            yearFmt: 'an',
        };
        const vesLock = cl.vessel && !G.domWineVesselUnlocked(cl.vessel);
        return `<div class="fm-cl-card${got ? ' found' : ''}">
            <div class="fm-cl-art">${domWineSvg(bottleCfg, 'md')}</div>
            <b>${esc(cl.name)}</b>
            <small class="fm-cl-rec">${esc(recParts.join(' · '))}</small>
            <small class="fm-cl-desc">${esc(cl.desc)}</small>
            <div class="fm-cl-foot">
                ${got ? '<span class="chip gold">Découvert</span>' : '<span class="chip">À découvrir</span>'}
                ${btn(vesLock ? `Tonn. ${WINE_VESSEL_BY_ID[cl.vessel]?.needWork || 1}` : 'Préparer', {
                    act: 'dwLoadClassic',
                    data: { id: cl.id },
                    size: 'sm',
                    kind: got ? '' : 'green',
                    disabled: vesLock,
                })}
            </div>
        </div>`;
    }).join('');

    return `<div class="card">
        <div class="card-head">
            ${ico(['ui', 'domWine'], 'ico big')}
            <div class="card-main">
                <div class="card-title">Carnet du Maître de Chai (${bookN}/${total})</div>
                <div class="card-sub">Les 18 Grands Crus (+30 % valeur, +2 Rubans) · ${prog.terroirsDone}/${prog.terroirsTotal} terroirs · ${prog.familiesDone}/${prog.familiesTotal} robes · ${prog.vesselsDone}/${prog.vesselsTotal} fûts travaillés.</div>
            </div>
        </div>
        ${bar(bookN / Math.max(1, total), 'gold')}
        <div class="fm-tiers">${tiersHtml}</div>
    </div>
    <div class="card fm-ing-book">
        <div class="card-title">Savoir-faire viticole travaillé (${prog.totalDone}/${prog.totalAll})</div>
        <div class="pf-org-sec">
            <h4>Terroirs vinifiés (${prog.terroirsDone}/${prog.terroirsTotal})</h4>
            <div class="pf-org-grid">${terroirsGrid}</div>
        </div>
        <div class="pf-org-sec">
            <h4>Robes &amp; Styles (${prog.familiesDone}/${prog.familiesTotal})</h4>
            <div class="pf-org-grid">${familiesGrid}</div>
        </div>
        <div class="pf-org-sec">
            <h4>Contenants d’élevage (${prog.vesselsDone}/${prog.vesselsTotal})</h4>
            <div class="pf-org-grid">${vesselsGrid}</div>
        </div>
        <div class="pf-org-sec">
            <h4>Flacons maîtrisés (${prog.bottlesDone}/${prog.bottlesTotal})</h4>
            <div class="pf-org-grid">${bottlesGrid}</div>
        </div>
    </div>
    <div class="fm-cl-grid">${classicsGrid}</div>`;
}

export function domWineCaveauHtml() {
    if (!G.domWineOpen()) {
        return empty(`Le Caveau & l’Œnothèque s’ouvrent au niveau ${DOMWINE_LVL}.`);
    }
    const D = G.ensureDomWine();
    const ordReady = G.domWineOrdersReady();
    const claimReady = G.domWineBookClaimable() ? 1 : 0;
    const T = innerTabs(
        'dwCaveau',
        [
            ['reserve', 'Réserve', null, 0],
            ['orders', 'Sommeliers', null, ordReady],
            ['book', 'Carnet', null, claimReady],
        ],
        'reserve',
    );
    const body =
        T.cur === 'orders'
            ? caveauOrdersHtml(D)
            : T.cur === 'book'
              ? caveauBookHtml(D)
              : caveauReserveHtml(D);
    return `<div class="dw-caveau">${T.html}${body}</div>`;
}

// ---------------- Feuille d'offrande d'une bouteille aux habitants ----------------
defineSheet('dwGift', {
    title: o => {
        const c = G.domWineOf(o.id);
        return c ? `Offrir : ${esc(c.name)}` : 'Offrir une bouteille';
    },
    render(o) {
        const c = G.domWineOf(o.id);
        if (!c || G.domWineStock(c.id) < 1) return empty('Plus de bouteilles disponibles.');
        const D = G.ensureDomWine();
        const pts = c.bottle === 'magnum' ? 5 : 3;
        const rows = Object.values(VILLAGERS)
            .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
            .map(v => {
                const given = !!(D.gifts && D.gifts.given && D.gifts.given[v.id]);
                return `<div class="card cf-gift-row">
                    <div class="card-art">${art('villager', v.id)}</div>
                    <div class="card-main">
                        <div class="card-title">${esc(v.name)}${c.bottle === 'magnum' ? ' <span class="chip gold">Magnum</span>' : ''}</div>
                        <div class="card-sub">+${pts} amitié</div>
                    </div>
                    <div class="card-side">${btn(given ? 'Offert' : 'Offrir', { act: 'dwGiftDo', data: { vid: v.id, cid: c.id }, kind: 'green', size: 'sm', disabled: given })}</div>
                </div>`;
            })
            .join('');
        return `<div class="list">${rows}</div>`;
    },
});

// Mise à jour live du piédestal (Bouteille ou Étiquette zoomée) pendant la saisie sans perdre le focus clavier
function syncLiveBottle() {
    const stage = document.getElementById('dw-live-bottle');
    if (!stage) return;
    const pv = G.previewDomWine();
    stage.innerHTML = renderStageArt(pv);
    const titleEl = document.getElementById('dw-live-title');
    if (titleEl) titleEl.textContent = pv.name;
    const yrEl = document.getElementById('dw-live-yr');
    if (yrEl) yrEl.textContent = formatWineYear(pv);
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
        dwSelectPlot: (el, d) => {
            if (VINE_TERROIR_BY_ID[d.id]) ui.sel.dwPlot = d.id;
        },
        dwBuyPlot: (el, d) => {
            ui.sel.dwPlot = d.id;
            G.buyVinePlot(d.id, el);
        },
        dwUproot: (el, d) => {
            if (!confirmTap('dwUproot:' + d.id, el, 'Arracher ?')) return QUIET;
            G.uprootVinePlot(d.id, el);
        },
        dwReplant: (el, d) => G.replantVinePlot(d.id, el),
        dwHarvest: (el, d) => G.harvestVinePlot(d.id, el),
        dwHarvestAll: el => G.harvestAllVinePlots(el),
        dwView: (el, d) => (ui.sel.dwView = d.v === 'label' ? 'label' : 'bottle'),
        dwSet: (el, d) => G.setDomWineDraft({ [d.k]: d.v || null }),
        dwToggleSrc: (el, d) => {
            const D = G.ensureDomWine();
            const idx = D.draft.blend.findIndex(b => b.src === d.v);
            if (idx >= 0) {
                if (D.draft.blend.length > 1) G.removeDomWineBlend(idx);
            } else if (D.draft.blend.length < 3) {
                G.addDomWineBlend(d.v);
            } else {
                // Remplace la dernière composante quand 3 sont déjà actives pour une sélection fluide en 1 tap
                D.draft.blend[2].src = d.v;
                G.setDomWineDraft({});
            }
        },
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
        dwStart: (el, d) => {
            const inp = document.getElementById('dw-name-in');
            if (inp) G.setDomWineDraft({ name: inp.value });
            if (G.startDomWineVat(d.i !== undefined ? +d.i : -1, el, false) && inp) {
                G.setDomWineDraft({ name: '' });
                inp.value = '';
            }
        },
        dwStartLoop: el => {
            const inp = document.getElementById('dw-name-in');
            if (inp) G.setDomWineDraft({ name: inp.value });
            if (G.startDomWineVat(-1, el, true) && inp) {
                G.setDomWineDraft({ name: '' });
                inp.value = '';
            }
        },
        dwCare: (el, d) => G.careDomWineVat(+d.i, el),
        dwLoop: (el, d) => G.toggleDomWineLoop(+d.i),
        dwCollect: (el, d) => G.collectDomWineVat(+d.i, el),
        dwCollectAll: el => G.collectAllDomWineVats(el),
        dwRestart: (el, d) => {
            if (G.loadDomWineIntoDraft(d.id)) {
                G.startDomWineVat(-1, el, false);
            }
        },
        dwFav: (el, d) => G.toggleDomWineFav(d.id),
        dwDel: (el, d) => {
            if (!confirmTap('dwDel:' + d.id, el, 'Retirer ?')) return QUIET;
            G.deleteDomWine(d.id);
        },
        dwSell: (el, d) => G.sellDomWine(d.id, +(d.n || 1), el),
        dwToCave: (el, d) => openSheet('cavePut', { slot: +d.slot, id: 'domw:' + d.id }),
        dwOenoAdd: (el, d) => G.addToOenotheque(d.id, el),
        dwOenoRem: (el, d) => G.removeFromOenotheque(d.oid),
        dwGiftOpen: (el, d) => openSheet('dwGift', { id: d.id }),
        dwGiftDo: (el, d) => {
            if (G.giftDomWine(d.vid, d.cid, el)) closeSheet('dwGift');
        },
        dwLoad: (el, d) => {
            if (G.loadDomWineIntoDraft(d.id)) {
                ui.sel.domTab = 'chai';
                toast('Cuvée chargée dans le Chai !', ['ui', 'domWine']);
            }
        },
        dwLoadClassic: (el, d) => {
            if (G.loadDomWineClassic(d.id)) {
                ui.sel.domTab = 'chai';
                toast('Recette du Grand Cru chargée dans le Chai !', ['ui', 'domWine']);
            }
        },
        dwOrder: (el, d) => G.deliverDomWineOrder(d.oid, d.cid, el),
        dwOrderPrep: (el, d) => {
            const D = G.ensureDomWine();
            const o = D.orders.find(x => x.id === d.oid);
            if (!o) return;
            const patch = {};
            for (const r of o.reqs || []) {
                if (r.kind === 'family') patch.family = r.val;
                else if (r.kind === 'vessel' && G.domWineVesselUnlocked(r.val)) patch.vessel = r.val;
                else if (r.kind === 'harvest') patch.harvest = r.val;
                else if (r.kind === 'bottle') patch.bottle = r.val;
                else if (r.kind === 'terroir') {
                    patch.blend = [{ src: 't:' + r.val, pct: 100 }];
                }
            }
            G.setDomWineDraft(patch);
            ui.sel.domTab = 'chai';
            toast('Critères du sommelier chargés dans le Chai !', ['ui', 'domWine']);
        },
        dwClaimTier: (el, d) => G.claimDomWineBookTier(+d.n, el),
    });
}
