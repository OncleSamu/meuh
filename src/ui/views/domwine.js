// 1.200 : Interface du Grand Domaine Viticole (Vignoble, Chai & Studio Bouteille, Caveau & Carnet).
// Alignée à 100 % sur la direction artistique et l'ergonomie des autres ateliers de création de Meuh
// (Fromagerie d'Artisan & Haute Pâtisserie) : cuves actives en tête (.fm-shelves), studio unifié (.fm-studio)
// avec piédestal double vue Bouteille / Étiquette zoomée, grilles visuelles SVG en direct,
// vignoble interactif avec arrachage/replantation et Caveau structuré en 3 sous-onglets.
import { toast } from '../../core/bus.js';
import { state } from '../../core/state.js';
import { now } from '../../core/clock.js';
import { fmt, formatDuration, qtyName } from '../../core/format.js';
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
    DOMWINE_CLASSICS,
    classicLook,
    VINE_AGES,
    DOMWINE_BOOK_TIERS,
} from '../../data/domwine.js';
import {
    domWineSvg,
    domWineLabelSvg,
    vinePlotSvg,
    vignobleScene,
    formatWineYear,
} from '../../art/domwine.js';
import * as G from '../../systems/index.js';
import { actions, esc, QUIET } from '../dom.js';
import { ico, art, qStar } from '../icons.js';
import { emptyGo, btn, bar, timer, empty, hint, section, costRow, nextAsk } from '../kit.js';
import { defineLive, ui } from '../app.js';
import { defineSheet, openSheet, closeSheet } from '../sheets.js';
import { confirmTap } from '../confirm.js';
import { listBar, queryOf, matchQ, noHit } from '../pager.js';
import { renameBtn } from '../sheets/rename.js';
import { innerTabs } from '../innertabs.js';
import { labelPickers } from '../winepick.js';
import { chateauCard } from './chateau.js';
import { setupVignoFerme, vignoMilCard, vignoMilTxt } from './vignoferme.js';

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
              .map(([k, n]) => qtyName(n, ITEMS[k].name))
              .join(', ')
        : '';
    const coinTxt = tr.cost > 0 ? `${fmt(tr.cost)}${COIN()}` : 'Offert';
    return `${coinTxt}${matsTxt ? ` · ${matsTxt}` : ''}`;
}

const dec = n => String(n).replace('.', ',');
// l'heure exacte du prochain palier : la minuterie tourne seule, sans redessiner l'écran
function nextStageAt(tid, pl) {
    const next = HARVEST_STAGES.find(h => G.vinePlotPct(tid) < h.pct);
    return next ? { stage: next, at: pl.plantedAt + G.vineGrowSec(tid) * next.pct * 1000 } : null;
}
const harvestBtn = (tid, stage, long) =>
    btn(stage ? (long ? `Vendanger · ${G.vineYield(tid, stage)} raisins` : 'Vendanger') : 'En pousse', {
        act: 'dwHarvest',
        data: { id: tid },
        kind: stage === 'tardive' ? 'gold' : stage ? 'green' : '',
        size: long ? '' : 'sm',
        disabled: !stage,
        wide: long,
    });

// Ce que l'attente change : le vin gagne en valeur, la vendange tardive perd un raisin
function waitTxt(tid, stage, next) {
    if (!stage || !next) return '';
    const up = Math.round((next.stage.mult / HARVEST_STAGE_BY_ID[stage].mult - 1) * 100);
    const less = G.vineYield(tid, stage) - G.vineYield(tid, next.stage.id);
    return `<br>Attendre : valeur +${up}\u00a0%${less > 0 ? `, ${less} raisin de moins` : ''}`;
}
// Le raisin au chai, trié par stade de vendange
const GRAPE_IS = { precoce: 'précoce', maturite: 'mûr', tardive: 'tardif' };
const lotsTxt = tid =>
    HARVEST_STAGES.map(h => [G.vineGrapes(tid, h.id), GRAPE_IS[h.id]])
        .filter(([n]) => n > 0)
        .map(([n, name]) => `${n}\u00a0${name}${n > 1 ? 's' : ''}`)
        .join(', ') || 'aucun raisin';

// La fiche de la parcelle choisie : maturité, âge des ceps, gestes
function plotFocusHtml(tr, D, stage, seasonId) {
    const pl = D.plots[tr.id] || { unlocked: false, harvests: 0 };
    const planted = G.vinePlotPlanted(tr.id);
    const pct = G.vinePlotPct(tr.id);
    const age = G.vineAgeOf(pl.harvests || 0);
    const art = `<div class="dw-focus-art">${vinePlotSvg(tr.id, { ...pl, stage, pct }, seasonId)}</div>`;
    const head = (chip, sub) => `<div class="dw-focus-title"><i class="dw-dot" style="background:${tr.grapeCol}"></i><b>${esc(tr.name)}</b>${chip}</div><div class="card-sub">${sub}</div>`;
    if (!pl.unlocked) {
        const can = G.canBuyVinePlot(tr.id);
        return `<div class="card dw-focus">${art}${head('', esc(tr.desc))}
            ${costRow(G.costParts({ ...(tr.cost ? { coins: tr.cost } : {}), ...(tr.mats || {}) }))}
            ${btn(state.level < tr.lvl ? `Planter · niv. ${tr.lvl}` : 'Planter', { act: 'dwBuyPlot', data: { id: tr.id }, kind: can ? 'green' : '', disabled: !can, wide: true })}</div>`;
    }
    if (!planted) {
        return `<div class="card dw-focus">${art}${head('<span class="chip">En jachère</span>', 'Le sol se repose. Les jeunes ceps sont offerts.')}
            ${btn('Replanter', { act: 'dwReplant', data: { id: tr.id }, kind: 'green', wide: true })}</div>`;
    }
    const next = nextStageAt(tr.id, pl);
    const max = HARVEST_STAGES[2].pct;
    const older = VINE_AGES.find(a => a.min > (pl.harvests || 0));
    const steps = HARVEST_STAGES.map(
        h => `<span class="dw-step${stage === h.id ? ' on' : ''}${pct >= h.pct ? ' past' : ''}" style="left:${((h.pct / max) * 100).toFixed(1)}%"><i></i>${esc(h.short)}</span>`,
    ).join('');
    return `<div class="card dw-focus">${art}
        ${head(`<span class="dw-age-chip">${esc(age.name)} ×${dec(age.mult)}</span>`, esc(tr.desc))}
        <div class="dw-ripe"><div class="dw-ripe-bar"><i style="width:${Math.min(100, (pct / max) * 100).toFixed(1)}%;background:${tr.grapeCol}"></i></div>${steps}</div>
        ${harvestBtn(tr.id, stage, true)}
        <div class="dw-focus-foot"><span>${next ? `${esc(next.stage.name)} dans ${timer(next.at)}${waitTxt(tr.id, stage, next)}` : 'Raisin concentré : le meilleur moment pour le vin'}<br>Au chai : ${lotsTxt(tr.id)}<br>${older ? `${esc(older.name)} dans ${older.min - pl.harvests} vendange${older.min - pl.harvests > 1 ? 's' : ''}` : `${pl.harvests} vendanges, l’âge d’or`}</span>
            ${btn('Arracher', { act: 'dwUproot', data: { id: tr.id }, kind: 'ghost', size: 'sm', title: 'Arracher les ceps : la parcelle passe en jachère et son âge repart de zéro' })}</div>
    </div>`;
}

// Une ligne par parcelle : où elle en est, ce qu'il y a au chai, un seul bouton
function plotRowHtml(tr, D, stage) {
    const pl = D.plots[tr.id] || { unlocked: false, harvests: 0 };
    const planted = G.vinePlotPlanted(tr.id);
    let sub, side;
    if (!pl.unlocked) {
        sub = state.level < tr.lvl ? `S’ouvre au niveau ${tr.lvl}` : plotCostText(tr);
        side = state.level < tr.lvl ? `<span class="chip">Niv. ${tr.lvl}</span>` : btn('Planter', { act: 'dwBuyPlot', data: { id: tr.id }, kind: G.canBuyVinePlot(tr.id) ? 'green' : '', size: 'sm', disabled: !G.canBuyVinePlot(tr.id) });
    } else if (!planted) {
        sub = 'En jachère';
        side = btn('Replanter', { act: 'dwReplant', data: { id: tr.id }, size: 'sm' });
    } else {
        const next = nextStageAt(tr.id, pl);
        sub = `${stage ? `<b>${esc(HARVEST_STAGE_BY_ID[stage].short)}</b>` : 'En pousse'}${next ? ` · ${esc(next.stage.short.toLowerCase())} dans ${timer(next.at)}` : ''}`;
        side = stage ? harvestBtn(tr.id, stage, false) : '';
    }
    return `<div class="dw-row${pl.unlocked ? '' : ' locked'}">
        <button class="dw-row-main" data-act="dwSelectPlot" data-id="${tr.id}" aria-label="Ouvrir la fiche : ${esc(tr.name)}">
            <i class="dw-dot" style="background:${tr.grapeCol}"></i>
            <span class="dw-row-txt"><b>${esc(tr.name)}</b><small>${sub}</small></span>
            ${pl.unlocked ? `<span class="dw-row-stock"><b>${D.grapes[tr.id] || 0}</b><small>au chai</small></span>` : ''}
        </button>${side}
    </div>`;
}

export function domWineVignobleHtml() {
    if (!G.domWineOpen()) {
        return `<div class="card island-closed fm-closed">
            <div class="fm-closed-art">${domWineSvg({ family: 'red', bottle: 'bordelaise', seal: 'cireRouge', paper: 'creme', crest: 'chateau', name: 'Clos du Domaine' }, 'lg')}</div>
            <div class="card-title">Le Grand Domaine Viticole</div>
            <p class="card-sub">Au niveau ${DOMWINE_LVL}, plantez jusqu’à 5 terroirs viticoles, vendangez au stade idéal (précoce, maturité ou tardive) et élevez vos propres grands crus sur mesure.</p>
        </div>`;
    }
    const D = G.ensureDomWine();
    const wx = G.vintageWeather();
    const seasonId = (G.season && G.season().id) || 'ete';
    const stages = {};
    for (const tr of VINE_TERROIRS) stages[tr.id] = G.vinePlotStage(tr.id);
    const readyCount = VINE_TERROIRS.filter(tr => G.vinePlotRipe(tr.id)).length;
    const selectedId = VINE_TERROIR_BY_ID[ui.sel.dwPlot] ? ui.sel.dwPlot : VINE_TERROIRS[0].id;

    const pcts = {};
    for (const tr of VINE_TERROIRS) pcts[tr.id] = G.vinePlotPct(tr.id);
    const freeTxt = readyCount ? btn(`Tout vendanger (${readyCount})`, { act: 'dwHarvestAll', kind: 'gold', size: 'sm' }) : '';

    return `<div class="dw-vignoble">
        <div class="dw-scene-box">${vignobleScene(D.plots, seasonId, { stages, pcts, selectedId, level: state.level })}</div>
        ${plotFocusHtml(VINE_TERROIR_BY_ID[selectedId], D, stages[selectedId], seasonId)}
        ${G.vignoMilOpen() ? vignoMilCard() : `<div class="card dw-wx">
            <div class="dw-wx-main"><b>${esc(wx.name)}</b><small>${esc(wx.desc)}</small></div>
            <div class="dw-wx-fav">${WINE_FAMILIES.filter(f => wx.fav.includes(f.id))
                .map(f => `<span><i class="fm-dot" style="background:${f.wineCol}"></i>${esc(f.short)}</span>`)
                .join('')}<b>×${dec(wx.mult)}</b></div>
        </div>`}
        ${section('Les autres parcelles', freeTxt)}
        <div class="card dw-rows">${VINE_TERROIRS.filter(tr => tr.id !== selectedId)
            .map(tr => plotRowHtml(tr, D, stages[tr.id]))
            .join('')}</div>
        ${hint('Touchez une terrasse pour ouvrir sa fiche. Le moment de la vendange décide du vin : attendre donne un raisin plus précieux. Une vigne gagne de la valeur à chaque vendange, et l’arracher remet son âge à zéro.')}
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
            ? `<div class="brew-vat empty free-line">${ico(['ui', 'domWine'])}<span>${emptyCount} cuve${emptyCount > 1 ? 's' : ''} libre${emptyCount > 1 ? 's' : ''}</span></div>`
            : '';

    return `${allBtn}<div class="fm-shelves">${activeCards.join('')}${emptyBar}</div>`;
}

function renderStageArt(pv) {
    const zoomLabel = ui.sel.dwView === 'label';
    return zoomLabel ? domWineLabelSvg(pv) : domWineSvg(pv, 'lg');
}

// 1.203 : le studio en cinq étapes, la bouteille reste sous les yeux pendant qu'on la compose
const STEPS = [
    ['vin', 'Vin'],
    ['cepages', 'Raisins'],
    ['elevage', 'Élevage'],
    ['flacon', 'Flacon'],
    ['etiquette', 'Étiquette'],
];

export function domWineChaiHtml() {
    if (!G.domWineOpen()) {
        return empty(`Le Chai du Domaine s’ouvre au niveau ${DOMWINE_LVL}.`);
    }
    const D = G.ensureDomWine();
    const d = D.draft;
    const pv = G.previewDomWine(d);
    // le raisin d'une parcelle se compte au stade de vendange choisi
    const sources = G.domWineSources().map(s => (s.terroir ? { ...s, have: G.vineGrapes(s.terroir, d.harvest) } : s));
    const usesWood = ['oak', 'acacia', 'foudre'].includes(d.vessel);
    const zoomLabel = ui.sel.dwView === 'label';

    const famDef = WINE_FAMILY_BY_ID[d.family] || WINE_FAMILIES[0];
    const methDef = WINE_METHOD_BY_ID[d.method] || WINE_METHODS[0];
    const vesDef = WINE_VESSEL_BY_ID[d.vessel] || WINE_VESSELS[0];
    const toastDef = WINE_TOAST_BY_ID[d.toast] || WINE_TOASTS[1];
    const botDef = BOTTLE_SHAPE_BY_ID[d.bottle] || BOTTLE_SHAPES[0];
    const glsDef = BOTTLE_GLASS_BY_ID[d.glass] || BOTTLE_GLASSES[0];
    const sealDef = BOTTLE_SEAL_BY_ID[d.seal] || BOTTLE_SEALS[0];

    // Pilules de coût (.fm-cost-pill identiques aux autres créations Meuh)
    const costPills = [];
    for (const [tid, n] of Object.entries(pv.cost.grapes || {})) {
        const tr = VINE_TERROIR_BY_ID[tid];
        const have = G.vineGrapes(tid, d.harvest);
        costPills.push(
            `<span class="fm-cost-pill ${have >= n ? 'ok' : 'short'}" title="${esc(tr ? tr.grapeName : tid)}"><i class="fm-dot" style="background:${tr ? tr.grapeCol : '#7a2540'}"></i>${esc(tr ? tr.short : tid)}${d.harvest === 'maturite' ? '' : ` ${GRAPE_IS[d.harvest]}`} ${have}/${n}</span>`,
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

    const blendPlots = d.blend.filter(b => b.src.startsWith('t:')).map(b => b.src.slice(2));
    const harvestChips = HARVEST_STAGES.map(h => {
        const have = blendPlots.reduce((n, tid) => n + G.vineGrapes(tid, h.id), 0);
        const locked = !blendPlots.length && h.id !== 'maturite';
        return `<button class="fm-chip${d.harvest === h.id ? ' on' : ''}${blendPlots.length && !have ? ' short' : ''}" data-act="dwSet" data-k="harvest" data-v="${h.id}"${locked ? ' disabled' : ''} title="${esc(h.desc)}">
            <span>${esc(h.name)}</span>
            ${blendPlots.length ? `<small>${have}</small>` : ''}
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
    const seg = STEPS.some(x => x[0] === ui.sel.dwStep) ? ui.sel.dwStep : 'vin';
    const sec = (title, sub, body) => `<div class="fm-sec"><div class="fm-sec-h"><b>${title}</b><small>${sub}</small></div>${body}</div>`;
    const chips = (x, sub) => `<div class="fm-chips${sub ? ' dw-sub-chips' : ''}">${x}</div>`;
    const panels = {
        vin: () =>
            sec('Robe', esc(famDef.name), chips(familiesHtml)) + sec('Touche aromatique', d.touch ? esc(WINE_TOUCH_BY_ID[d.touch]?.name || '') : 'Facultative, 2 unités par cuvée', chips(touchChips)),
        cepages: () =>
            sec(`Raisins (${d.blend.length}/3)`, d.blend.length > 1 ? 'Plusieurs terroirs : +18 %' : 'Mariez jusqu’à trois raisins', chips(sourcesChips) + blendSliders) +
            sec('Vendange', blendPlots.length ? 'Le stade des raisins cueillis' : 'Le verger et le labo donnent du raisin mûr', chips(harvestChips)),
        elevage: () =>
            sec('Vinification', esc(methDef.name), chips(methodsHtml)) + sec('Contenant', esc(vesDef.name), chips(vesselsHtml)) + (usesWood ? sec('Chauffe du bois', esc(toastDef.name), toastsHtml) : ''),
        flacon: () => sec('Forme', esc(botDef.name), `<div class="fm-visual-grid n3 dw-shapes">${bottlesHtml}</div>`) + sec('Verre', esc(glsDef.name), chips(glassesHtml)) + sec('Bouchage', esc(sealDef.name), chips(sealsHtml)),
        etiquette: () =>
            labelPickers(pv, { act: 'dwSet' }) +
            `<div class="dw-year-row">
                <input type="text" class="fm-name-input" id="dw-year-in" maxlength="10" value="${esc(d.customYear || '')}" placeholder="Autre année (ex. 1989)" aria-label="Millésime personnalisé">
                ${d.customYear ? btn('Effacer', { act: 'dwClearYear', size: 'sm', kind: 'ghost' }) : ''}
            </div>`,
    };
    const at = STEPS.findIndex(x => x[0] === seg);
    const nextStep = STEPS[at + 1];
    const stepBar = `<div class="dw-steps" role="tablist">${STEPS.map(
        ([id, name], k) => `<button class="dw-stp${id === seg ? ' on' : ''}" role="tab" aria-selected="${id === seg}" data-act="dwStep" data-v="${id}"><i>${k + 1}</i><span>${name}</span></button>`,
    ).join('')}</div>`;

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

            <div class="fm-pedestal dw-pedestal${pv.classic ? ' classic' : ''}">
                <div class="fm-pedestal-art pat-pedestal-art dw-pedestal-art">
                    <div id="dw-live-bottle">${renderStageArt(pv)}</div>
                    <div class="pat-view-switch">
                        <button class="pat-view-btn${!zoomLabel ? ' on' : ''}" data-act="dwView" data-v="bottle">Bouteille</button>
                        <button class="pat-view-btn${zoomLabel ? ' on' : ''}" data-act="dwView" data-v="label">Étiquette</button>
                    </div>
                </div>
                <div class="fm-pedestal-meta">
                    <div class="fm-stars-row">${stars(pv.stars || 1)}</div>
                    <div class="fm-price-row">
                        <b>${COIN()}${fmt(pv.unitPrice)}</b><small>la bouteille · ${COIN()}${fmt(pv.unitPrice * pv.batch)} la cuvée</small>
                    </div>
                    <div class="fm-meta-sub" id="dw-live-sub">${esc(famDef.name)} · <span id="dw-live-yr">${esc(formatWineYear(pv))}</span> · Harmonie ${pv.harmony}\u00a0%</div>
                    ${axesBarsHtml(pv.axes)}
                </div>
                ${badges ? `<div class="dw-badges">${badges}</div>` : ''}
            </div>

            ${stepBar}
            <div class="dw-panel">${panels[seg]()}</div>
            ${nextStep ? `<div class="dw-next">${btn(`Suite : ${nextStep[1].toLowerCase()}`, { act: 'dwStep', data: { v: nextStep[0] }, size: 'sm' })}</div>` : ''}

            <div class="fm-cost-bar">
                <span class="fm-cost-lbl">Il faut :</span>
                <div class="fm-cost-pills">${costPills.join('')}</div>
            </div>
            <div class="fm-launch-row dw-launch-row">
                <input id="dw-name-in" class="fm-name-input" type="text" maxlength="26" value="${esc(d.name || '')}" placeholder="${esc(pv.name)}" aria-label="Nom de la cuvée sur l’étiquette">
                ${btn(launchLabel, { act: 'dwStart', kind: 'green', disabled: !canLaunch })}
                ${btn('', { act: 'dwStartLoop', icon: ['ui', 'loop'], kind: 'blue', size: 'sm', disabled: !canLaunch, title: 'Élever et relancer en boucle' })}
            </div>
        </div>
        ${hint('Astuce : pendant l’élevage en cuve, touchez « Soutirer » (gratuit) pour −15 % de temps, +25 % de valeur et +1 qualité ! Le nom écrit ici est celui de l’étiquette.')}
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
                <div class="card-sub">Vos plus belles bouteilles, gardées ${state.ferme ? 'pour toujours' : 'même après un Prestige'}.</div>
            </div>
        </div>
        ${
            D.oenotheque.length
                ? `<div class="dw-shelf-grid">${D.oenotheque
                      .map(
                          b => `<div class="dw-shelf-slot">
                              <button class="dw-shelf-btl" data-act="open" data-sheet="dwBottle" data-oid="${b.oid}" aria-label="Voir ${esc(b.name)} en grand">${domWineSvg(b, 'md')}</button>
                              <b>${esc(b.name)}</b>
                              <small>${esc(formatWineYear(b))}</small>
                          </div>`,
                      )
                      .join('')}</div>`
                : `<div class="dw-oeno-empty">Exposez vos plus belles bouteilles depuis votre réserve ci-dessous.</div>`
        }
    </div>`;

    let stockBlock = '';
    if (!allWines.length) {
        stockBlock = emptyGo('Votre caveau est encore vide. Le vin s’élève au chai avant de descendre ici.', 'Aller au chai', 'village/domaine#chai');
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
            stockBlock = `${searchBar}${noHit('domwines')}`;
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
                    const more = ui.sel.dwMore === c.id;
                    const canRemake = !c.siecle && G.canCraftDomWine(c) && D.vats.some(v => !v);

                    return `<div class="card fm-item${c.classic ? ' classic' : ''}">
                        <div class="fm-item-top">
                            <button class="fm-item-art dw-zoomable" data-act="open" data-sheet="dwBottle" data-id="${c.id}" aria-label="Voir ${esc(c.name)} en grand">${domWineSvg(c, 'md')}</button>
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
                                <div class="card-sub">${esc(formatWineYear(c))} · ${esc(famName)} · ${esc(vesName)} · ${esc(botName)}${c.mil ? `<br>${vignoMilTxt(c)}` : ''}${G.vignoSuit(c) ? ` · ${esc(G.vignoAocNom())}` : ''}</div>
                                <div class="fm-item-stats">
                                    <span>${st ? `<b>×${st}</b> en caveau` : '<b>Épuisée</b>'}</span>
                                    <span>${COIN()}${fmt(pr)}</span>
                                    ${qBadges ? `<span class="fm-qbadges">${qBadges}</span>` : ''}
                                </div>
                            </div>
                        </div>
                        <div class="fm-item-acts dw-acts">
                            ${
                                st
                                    ? btn('Vendre', { act: 'dwSell', data: { id: c.id, n: 1 }, kind: 'gold', size: 'sm' }) + (st > 1 ? btn(`Tout (${st})`, { act: 'dwSell', data: { id: c.id, n: st }, size: 'sm' }) : '')
                                    : ''
                            }
                            ${btn('Relancer', { act: 'dwRestart', data: { id: c.id }, kind: 'green', size: 'sm', disabled: !canRemake, title: canRemake ? 'Relancer cette cuvée' : 'Relancer : il manque des raisins ou une cuve libre' })}
                            ${btn(more ? 'Moins' : 'Plus', { act: 'dwMore', data: { id: c.id }, kind: 'ghost', size: 'sm' })}
                        </div>
                        ${
                            more
                                ? `<div class="fm-item-acts dw-acts more">
                            ${freeCaveSlot >= 0 && st ? btn('Mettre en cave', { act: 'dwToCave', data: { id: c.id, slot: freeCaveSlot }, size: 'sm' }) : ''}
                            ${canOenoMore && st ? btn('Exposer', { act: 'dwOenoAdd', data: { id: c.id }, size: 'sm' }) : ''}
                            ${st ? btn('Offrir', { act: 'dwGiftOpen', data: { id: c.id }, size: 'sm' }) : ''}
                            ${c.siecle ? '' : btn('Modifier', { act: 'dwLoad', data: { id: c.id }, size: 'sm' })}
                            ${st ? '' : btn('Supprimer', { act: 'dwDel', data: { id: c.id }, kind: 'ghost', size: 'sm' })}
                        </div>`
                                : ''
                        }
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
        return `<div class="card">${empty('Les sommeliers de la vallée préparent leurs prochaines sélections…')}</div>`;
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
                              ${btn(`Livrer · ${fmt(pay)}${COIN()}`, { act: 'dwOrder', data: { oid: o.id, cid: c.id }, kind: 'green', size: 'sm' })}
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
                        <small class="fm-ord-bonus">Paiement majoré ×1,85 · +1 de renom · +2 amitié</small>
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
        const rewardTxt = `${fmt(t.coins)}${COIN()} · +${t.renom} de renom${t.rubans ? ` · +${t.rubans}${ico(['ui', 'ribbon'])}` : ''}`;
        return `<div class="fm-tier${done ? ' done' : ready ? ' can' : ''}">
            <div class="fm-tier-main">
                <b>${esc(t.title)} <small>(${Math.min(bookN, t.n)}/${t.n})</small></b>
                <small class="tier-rew">${rewardTxt}</small>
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
            ...classicLook(cl.id),
            classic: got,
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
            <h4>Robes et Styles (${prog.familiesDone}/${prog.familiesTotal})</h4>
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
        return empty(`Le Caveau et l’Œnothèque s’ouvrent au niveau ${DOMWINE_LVL}.`);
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
            ? caveauOrdersHtml(D) + (D.orders.length < G.domWineOrdersMax() ? nextAsk(D.nextOrderAt) : '')
            : T.cur === 'book'
              ? caveauBookHtml(D)
              : caveauReserveHtml(D);
    return `<div class="dw-caveau">${T.html}${body}</div>`;
}

// ---------------- Une bouteille en grand, avec son étiquette ----------------
const wineOfSheet = o => (o.oid ? G.ensureDomWine().oenotheque.find(b => b.oid === o.oid) : G.domWineOf(o.id));
defineSheet('dwBottle', {
    title: o => {
        const c = wineOfSheet(o);
        return c ? esc(c.name) : 'Bouteille';
    },
    render(o) {
        const c = wineOfSheet(o);
        if (!c) return empty('Cette bouteille n’est plus là.');
        const blend = (c.blend || []).map(b => `${esc(VINE_TERROIR_BY_ID[b.src.slice(2)]?.grapeName || (b.src === 'g:grape' ? 'Raisin de la ferme' : 'Cépage du labo'))} ${b.pct}\u00a0%`).join(', ');
        const cl = DOMWINE_CLASSICS.find(x => x.id === c.classic);
        return `<div class="dw-bottle-sheet">
            <div class="dw-bottle-stage">${domWineSvg(c, 'xl')}${domWineLabelSvg(c)}</div>
            <div class="dw-bottle-meta">
                <div class="bottle-year">${esc(formatWineYear(c))}</div>
                ${stars(c.stars || 1)}
                <div class="card-sub">${[WINE_FAMILY_BY_ID[c.family]?.name, WINE_VESSEL_BY_ID[c.vessel]?.name, BOTTLE_SHAPE_BY_ID[c.bottle]?.name].filter(Boolean).map(esc).join(' · ')}</div>
                <div class="card-sub">${blend}</div>
                ${c.mil ? `<div class="card-sub">${vignoMilTxt(c)}</div>` : ''}
                ${cl ? `<div class="card-sub"><b>Grand Cru : ${esc(cl.name)}</b></div>` : ''}
            </div>
            ${axesBarsHtml(c.axes)}
            ${o.oid ? btn('Retirer de l’œnothèque', { act: 'dwOenoRem', data: { oid: o.oid }, kind: 'ghost', size: 'sm' }) : ''}
        </div>`;
    },
});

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
    setupVignoFerme();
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
        dwStep: (el, d) => {
            ui.sel.dwStep = d.v;
            // l'étape de l'étiquette la montre en grand, les autres montrent la bouteille
            ui.sel.dwView = d.v === 'etiquette' ? 'label' : 'bottle';
        },
        dwMore: (el, d) => (ui.sel.dwMore = ui.sel.dwMore === d.id ? null : d.id),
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
        dwOenoRem: (el, d) => {
            if (!confirmTap('dwOeno:' + d.oid, el, 'Retirer ?')) return QUIET;
            G.removeFromOenotheque(d.oid);
        },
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
            if (!patch.harvest) G.fitDomWineHarvest();
            ui.sel.domTab = 'chai';
            toast('Critères du sommelier chargés dans le Chai !', ['ui', 'domWine']);
        },
        dwClaimTier: (el, d) => G.claimDomWineBookTier(+d.n, el),
    });
}
